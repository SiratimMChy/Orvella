import { NextResponse } from "next/server";
import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { dbConnect, collections } from "@/lib/dbConnect";
import { sendEmail } from "@/lib/sendEmail";
import { orderInvoiceTemplate } from "@/lib/orderInvoice";
import { adminOrderNotificationTemplate } from "@/lib/AdminInvoice";
import { generateReceiptPdf } from "@/lib/receiptPdf";

const formatShippingAddress = (shippingDetails = {}) =>
  [shippingDetails.address, shippingDetails.city, shippingDetails.postalCode]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean)
    .join(", ");

const buildReceiptPayload = (order, fallback = {}) => ({
  orderId: order?._id ? order._id.toString() : fallback.orderId || "",
  transactionId: order?.transactionId || fallback.transactionId || "",
  customerEmail: order?.email || order?.userEmail || fallback.customerEmail || "",
  customerName: order?.userName || fallback.customerName || "",
  phone: order?.phone || fallback.phone || "",
  shippingAddress:
    order?.shippingAddress ||
    formatShippingAddress({
      address: order?.address,
      city: order?.city,
      postalCode: order?.postalCode,
    }),
  items: Array.isArray(order?.items) ? order.items : fallback.items || [],
  subtotal: order?.subtotal ?? fallback.subtotal ?? 0,
  shippingCost: order?.shippingCost ?? fallback.shippingCost ?? 0,
  discount: order?.discount ?? fallback.discount ?? 0,
  totalPrice: order?.totalPrice ?? fallback.totalPrice ?? 0,
  currency: order?.currency || fallback.currency || "BDT",
  paymentMethod: "Stripe Card",
  paymentStatus: "Paid",
  createdAt: order?.createdAt || new Date().toISOString(),
});

export async function POST(request) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "Stripe is not configured" },
        { status: 500 }
      );
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("session_id");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Payment not completed" },
        { status: 400 }
      );
    }

    const userSession = await getServerSession(authOptions);
    const paymentsCollection = dbConnect("payments");
    const ordersCollection = dbConnect(collections.ORDER);

    const existingPayment = await paymentsCollection.findOne({
      transactionId: session.payment_intent,
    });

    if (existingPayment) {
      const existingOrder = await ordersCollection.findOne({
        transactionId: session.payment_intent,
      });

      const receipt = buildReceiptPayload(existingOrder, {
        transactionId: existingPayment.transactionId,
        customerEmail: existingPayment.customerEmail || session.customer_email,
        customerName: existingPayment.customerName || session.metadata?.customerName,
        totalPrice: existingPayment.amount ?? session.amount_total / 100,
        currency: existingPayment.currency || (session.currency || "bdt").toUpperCase(),
      });

      return NextResponse.json({
        success: true,
        message: "Payment already processed",
        transactionId: existingPayment.transactionId,
        orderId: receipt.orderId,
        receipt,
      });
    }

    let orderItems = [];
    let shippingDetails = {};
    let subtotal = session.amount_total / 100;
    let shippingCost = 0;
    let discount = 0;
    let cartOwnerEmail = userSession?.user?.email || session.customer_email;

    const pendingOrdersCollection = dbConnect("pending_orders");
    const pendingOrderId = session.metadata?.pendingOrderId;

    if (pendingOrderId && ObjectId.isValid(pendingOrderId)) {
      const pendingOrder = await pendingOrdersCollection.findOne({
        _id: new ObjectId(pendingOrderId),
      });
      if (pendingOrder) {
        orderItems = pendingOrder.items || [];
        shippingDetails = pendingOrder.shippingDetails || {};
        subtotal = pendingOrder.subtotal ?? subtotal;
        shippingCost = pendingOrder.shippingCost ?? 0;
        discount = pendingOrder.discount ?? 0;
        cartOwnerEmail = pendingOrder.userEmail || cartOwnerEmail;
      }
    }

    if (orderItems.length === 0 && session.metadata?.orderItems) {
      orderItems = JSON.parse(session.metadata.orderItems);
      shippingDetails = JSON.parse(session.metadata.shippingDetails || "{}");
    }

    const currency = (session.currency || "bdt").toUpperCase();
    const orderTotal = session.amount_total / 100;
    const customerName = session.metadata?.customerName || "";
    const createdAt = new Date().toISOString();

    const paymentInfo = {
      customerName,
      customerEmail: session.customer_email,
      amount: orderTotal,
      currency,
      transactionId: session.payment_intent,
      paymentStatus: session.payment_status,
      paidAt: new Date(),
      sessionId: session.id,
    };

    const paymentResult = await paymentsCollection.insertOne(paymentInfo);

    const orderInfo = {
      userId: userSession?.user?.email || session.customer_email,
      userEmail: cartOwnerEmail || session.customer_email,
      userName: customerName,
      firstName: shippingDetails.firstName || "",
      lastName: shippingDetails.lastName || "",
      email: session.customer_email,
      phone: shippingDetails.phone || "",
      address: shippingDetails.address || "",
      city: shippingDetails.city || "",
      postalCode: shippingDetails.postalCode || "",
      specialInstructions: shippingDetails.specialInstructions || "",
      items: orderItems,
      subtotal,
      shippingCost,
      discount,
      totalPrice: orderTotal,
      currency,
      paymentMethod: "stripe",
      paymentStatus: "paid",
      transactionId: session.payment_intent,
      status: "confirmed",
      createdAt,
    };

    const orderResult = await ordersCollection.insertOne(orderInfo);
    const orderIdStr = orderResult.insertedId.toString();
    const shortId = orderIdStr.slice(-8).toUpperCase();

    if (pendingOrderId && ObjectId.isValid(pendingOrderId)) {
      await pendingOrdersCollection.deleteOne({
        _id: new ObjectId(pendingOrderId),
      });
    }

    if (cartOwnerEmail) {
      await dbConnect(collections.CART)
        .deleteMany({ email: cartOwnerEmail })
        .catch((err) => console.error("Cart clear error after payment:", err));
    }

    const formattedAddress = formatShippingAddress(shippingDetails);

    // Build PDF receipt attachment + send confirmation emails
    try {
      const pdfBuffer = generateReceiptPdf({
        orderId: orderIdStr,
        orderDate: createdAt,
        customerName,
        customerEmail: session.customer_email || "",
        phone: shippingDetails.phone || "",
        shippingAddress: formattedAddress,
        items: orderItems,
        subtotal,
        shippingCost,
        discount,
        totalPrice: orderTotal,
        currency,
        paymentMethod: "Stripe Card",
        paymentStatus: "Paid",
        transactionId: session.payment_intent || "",
      });

      if (session.customer_email) {
        await sendEmail({
          to: session.customer_email,
          subject: `Orvella Receipt #${shortId} - Payment Confirmed`,
          html: orderInvoiceTemplate({
            orderId: orderIdStr,
            orderDate: createdAt,
            items: orderItems,
            subtotal,
            shippingCost,
            discount,
            totalPrice: orderTotal,
            currency,
            paymentMethod: "Stripe Card",
            paymentStatus: "Paid",
            transactionId: session.payment_intent || "",
            customerName,
            customerEmail: session.customer_email,
            shippingAddress: formattedAddress,
            phone: shippingDetails.phone || "",
          }),
          attachments: [
            {
              filename: `Orvella-Receipt-${shortId}.pdf`,
              content: pdfBuffer,
              contentType: "application/pdf",
            },
          ],
        });
      }

      if (process.env.ADMIN_EMAIL) {
        await sendEmail({
          to: process.env.ADMIN_EMAIL,
          subject: `New Paid Order #${shortId} - Orvella`,
          html: adminOrderNotificationTemplate({
            orderId: orderIdStr,
            items: orderItems,
            subtotal,
            shippingCost,
            discount,
            totalPrice: orderTotal,
            currency,
            paymentMethod: "Stripe Card",
            paymentStatus: "Paid",
            transactionId: session.payment_intent || "",
            address: formattedAddress,
            contact: shippingDetails.phone || "",
            name: customerName,
            email: session.customer_email || "",
            instruction: shippingDetails.specialInstructions || "",
          }),
        });
      }
    } catch (emailError) {
      console.error("Email/PDF receipt error:", emailError);
    }

    const receipt = buildReceiptPayload({ ...orderInfo, _id: orderResult.insertedId });

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully",
      paymentId: paymentResult.insertedId.toString(),
      orderId: orderIdStr,
      transactionId: session.payment_intent,
      receipt,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment", details: error.message },
      { status: 500 }
    );
  }
}
