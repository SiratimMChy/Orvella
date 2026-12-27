import { NextResponse } from "next/server";
import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { collections, dbConnect } from "@/lib/dbConnect";
import { buildReceiptPayload } from "@/lib/stripeHelpers";
import { formatShippingAddress, sendOrderCreatedEmails } from "@/lib/orderServerHelpers";

export async function POST(request) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({ error: "Stripe is not configured" }, { status: 500 });
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const sessionId = new URL(request.url).searchParams.get("session_id");
    if (!sessionId) return NextResponse.json({ error: "Session ID is required" }, { status: 400 });

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      return NextResponse.json({ error: "Payment not completed" }, { status: 400 });
    }

    const userSession = await getServerSession(authOptions);
    const paymentsCol = dbConnect("payments");
    const ordersCol = dbConnect(collections.ORDER);

    const existing = await paymentsCol.findOne({ transactionId: session.payment_intent });
    if (existing) {
      const existingOrder = await ordersCol.findOne({ transactionId: session.payment_intent });
      const receipt = buildReceiptPayload(existingOrder, {
        transactionId: existing.transactionId,
        customerEmail: existing.customerEmail || session.customer_email,
        customerName: existing.customerName || session.metadata?.customerName,
        totalPrice: existing.amount ?? session.amount_total / 100,
        currency: existing.currency || (session.currency || "bdt").toUpperCase(),
      });
      return NextResponse.json({
        success: true,
        message: "Payment already processed",
        transactionId: existing.transactionId,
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

    const pendingCol = dbConnect("pending_orders");
    const pendingId = session.metadata?.pendingOrderId;
    if (pendingId && ObjectId.isValid(pendingId)) {
      const pending = await pendingCol.findOne({ _id: new ObjectId(pendingId) });
      if (pending) {
        orderItems = pending.items || [];
        shippingDetails = pending.shippingDetails || {};
        subtotal = pending.subtotal ?? subtotal;
        shippingCost = pending.shippingCost ?? 0;
        discount = pending.discount ?? 0;
        cartOwnerEmail = pending.userEmail || cartOwnerEmail;
      }
    }
    if (orderItems.length === 0 && session.metadata?.orderItems) {
      orderItems = JSON.parse(session.metadata.orderItems);
      shippingDetails = JSON.parse(session.metadata.shippingDetails || "{}");
    }

    const currency = (session.currency || "bdt").toUpperCase();
    const totalPrice = session.amount_total / 100;
    const customerName = session.metadata?.customerName || "";
    const createdAt = new Date().toISOString();

    const paymentResult = await paymentsCol.insertOne({
      customerName, customerEmail: session.customer_email, amount: totalPrice, currency,
      transactionId: session.payment_intent, paymentStatus: session.payment_status, paidAt: new Date(), sessionId: session.id,
    });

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
      items: orderItems, subtotal, shippingCost, discount, totalPrice, currency,
      paymentMethod: "stripe", paymentStatus: "paid", transactionId: session.payment_intent, status: "confirmed", createdAt,
    };

    const orderResult = await ordersCol.insertOne(orderInfo);
    const orderId = orderResult.insertedId.toString();

    if (pendingId && ObjectId.isValid(pendingId)) {
      await pendingCol.deleteOne({ _id: new ObjectId(pendingId) });
    }
    if (cartOwnerEmail) {
      await dbConnect(collections.CART).deleteMany({ email: cartOwnerEmail }).catch((err) => console.error("Cart clear error:", err));
    }

    await sendOrderCreatedEmails({
      orderId, orderDate: createdAt, customerName,
      customerEmail: session.customer_email || "", userEmail: session.customer_email || "",
      phone: shippingDetails.phone || "",
      shippingAddress: formatShippingAddress(shippingDetails.address, shippingDetails.city, shippingDetails.postalCode),
      instruction: shippingDetails.specialInstructions || "",
      items: orderItems, subtotal, shippingCost, discount, totalPrice, currency,
      paymentMethod: "Stripe Card", paymentStatus: "Paid", transactionId: session.payment_intent || "",
    });

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully",
      paymentId: paymentResult.insertedId.toString(),
      orderId,
      transactionId: session.payment_intent,
      receipt: buildReceiptPayload({ ...orderInfo, _id: orderResult.insertedId }),
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json({ error: "Failed to verify payment", details: error.message }, { status: 500 });
  }
}
