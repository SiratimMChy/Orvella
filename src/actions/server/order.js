"use server";

import { authOptions } from "@/lib/authOptions";
import { getServerSession } from "next-auth";
import { clearCart, getCart } from "./cart";
import { sendEmail } from "@/lib/sendEmail";
import { orderInvoiceTemplate } from "@/lib/orderInvoice";
import { ObjectId } from "mongodb";
import { adminOrderNotificationTemplate } from "@/lib/AdminInvoice";
import { generateReceiptPdf } from "@/lib/receiptPdf";

const { dbConnect, collections } = require("@/lib/dbConnect");

const ALLOWED_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const isValidObjectId = (id) =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

const formatShippingAddress = (address, city, postalCode) =>
  [address, city, postalCode]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean)
    .join(", ");

export const createOrder = async (payload = {}) => {
  try {
    const { user } = (await getServerSession(authOptions)) || {};

    if (!user) {
      return { success: false, message: "User not authenticated" };
    }

    const cart = await getCart();

    if (!cart || cart.length === 0) {
      return { success: false, message: "Cart is empty" };
    }

    const firstName = String(payload.firstName || "").trim();
    const lastName = String(payload.lastName || "").trim();
    const email = String(payload.email || user.email || "").trim();
    const phone = String(payload.phone || "").trim();
    const address = String(payload.address || "").trim();
    const city = String(payload.city || "").trim();
    const postalCode = String(payload.postalCode || "").trim();
    const specialInstructions = String(payload.specialInstructions || "").trim();

    if (!firstName || !lastName || !email || !phone || !address || !city) {
      return { success: false, message: "Please fill in all required fields." };
    }

    const subtotal = cart.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
      0
    );
    const shippingCost = subtotal >= 5000 ? 0 : 100;
    const discount = subtotal >= 10000 ? Math.floor(subtotal * 0.05) : 0;
    const totalPrice = subtotal + shippingCost - discount;

    const newOrder = {
      createdAt: new Date().toISOString(),
      items: cart,
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      postalCode,
      specialInstructions,
      paymentMethod: "cod",
      paymentStatus: "unpaid",
      subtotal,
      shippingCost,
      discount,
      totalPrice,
      userId: user.id || user.email,
      userEmail: user.email,
      userName: user.name,
      status: "confirmed",
    };

    const result = await dbConnect(collections.ORDER).insertOne(newOrder);

    if (!result.insertedId) {
      return { success: false, message: "Failed to create order" };
    }

    try {
      await clearCart();
    } catch (clearCartError) {
      console.error("Failed to clear cart:", clearCartError);
    }

    const shippingAddress = formatShippingAddress(address, city, postalCode);
    const orderIdStr = result.insertedId.toString();
    const shortId = orderIdStr.slice(-8).toUpperCase();

    try {
      const pdfBuffer = generateReceiptPdf({
        orderId: orderIdStr,
        orderDate: newOrder.createdAt,
        customerName: user.name || `${firstName} ${lastName}`.trim(),
        customerEmail: email || user.email,
        phone,
        shippingAddress,
        items: cart,
        subtotal,
        shippingCost,
        discount,
        totalPrice,
        currency: "BDT",
        paymentMethod: "Cash on Delivery",
        paymentStatus: "Unpaid",
      });

      await sendEmail({
        to: user.email,
        subject: `Orvella Receipt #${shortId} - Order Confirmed`,
        html: orderInvoiceTemplate({
          orderId: orderIdStr,
          orderDate: newOrder.createdAt,
          items: cart,
          subtotal,
          shippingCost,
          discount,
          totalPrice,
          currency: "BDT",
          paymentMethod: "Cash on Delivery",
          paymentStatus: "Due on Delivery",
          customerName: user.name || `${firstName} ${lastName}`.trim(),
          customerEmail: email || user.email,
          shippingAddress,
          phone,
        }),
        attachments: [
          {
            filename: `Orvella-Receipt-${shortId}.pdf`,
            content: pdfBuffer,
            contentType: "application/pdf",
          },
        ],
      });
    } catch (customerEmailError) {
      console.error("Customer email failed:", customerEmailError);
    }

    if (process.env.ADMIN_EMAIL) {
      try {
        await sendEmail({
          to: process.env.ADMIN_EMAIL,
          subject: `New Order #${shortId} - Orvella`,
          html: adminOrderNotificationTemplate({
            orderId: orderIdStr,
            items: cart,
            subtotal,
            shippingCost,
            discount,
            totalPrice,
            currency: "BDT",
            paymentMethod: "Cash on Delivery",
            paymentStatus: "Unpaid",
            address: shippingAddress,
            contact: phone,
            name: user.name || `${firstName} ${lastName}`.trim(),
            email: email || user.email,
            instruction: specialInstructions,
          }),
        });
      } catch (adminEmailError) {
        console.error("Admin email failed:", adminEmailError);
      }
    }

    return {
      success: true,
      orderId: orderIdStr,
      message: "Order confirmed successfully",
    };
  } catch (error) {
    console.error("Critical error creating order:", error);
    return {
      success: false,
      message: `An error occurred while processing your order: ${error.message}`,
    };
  }
};

export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const { user } = (await getServerSession(authOptions)) || {};
    if (!user || user.role !== "admin") {
      return { success: false, message: "Unauthorized: Admin access required" };
    }

    if (!isValidObjectId(orderId)) {
      return { success: false, message: "Invalid order ID" };
    }

    const normalizedStatus = String(newStatus || "").toLowerCase().trim();
    if (!ALLOWED_ORDER_STATUSES.includes(normalizedStatus)) {
      return { success: false, message: "Invalid order status" };
    }

    const order = await dbConnect(collections.ORDER).findOne({
      _id: new ObjectId(orderId),
    });

    if (!order) {
      return { success: false, message: "Order not found" };
    }

    const result = await dbConnect(collections.ORDER).updateOne(
      { _id: new ObjectId(orderId) },
      {
        $set: {
          status: normalizedStatus,
          updatedAt: new Date().toISOString(),
        },
      }
    );

    if (result.modifiedCount > 0 && order.userEmail) {
      try {
        const statusMessages = {
          confirmed: {
            subject: "Order Confirmed - Orvella",
            message: "Your order has been confirmed and is being prepared.",
          },
          processing: {
            subject: "Order Processing - Orvella",
            message:
              "Your order is now being processed and will be shipped soon.",
          },
          shipped: {
            subject: "Order Shipped - Orvella",
            message:
              "Great news! Your order has been shipped and is on its way to you.",
          },
          delivered: {
            subject: "Order Delivered - Orvella",
            message:
              "Your order has been successfully delivered. Thank you for shopping with us!",
          },
          cancelled: {
            subject: "Order Cancelled - Orvella",
            message:
              "Your order has been cancelled. If you have any questions, please contact our support team.",
          },
        };

        const statusInfo = statusMessages[normalizedStatus] || {
          subject: "Order Status Update - Orvella",
          message: `Your order status has been updated to ${normalizedStatus}.`,
        };

        await sendEmail({
          to: order.userEmail,
          subject: statusInfo.subject,
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8">
              <title>Order Status Update</title>
            </head>
            <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
              <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 12px;">
                <h1 style="color: #111827; text-align: center;">Order Status Update</h1>
                <p>Dear ${order.userName || "Customer"},</p>
                <p>${statusInfo.message}</p>
                <div style="background-color: #fff7ed; border-left: 4px solid #EF7426; padding: 15px; margin: 20px 0;">
                  <p style="margin: 0;"><strong>Order ID:</strong> #${orderId.slice(-8).toUpperCase()}</p>
                  <p style="margin: 5px 0 0 0;"><strong>New Status:</strong> <span style="color: #EA580C; font-weight: bold;">${normalizedStatus.toUpperCase()}</span></p>
                </div>
                <p>You can track your order status anytime by visiting your orders page.</p>
                <div style="text-align: center; margin: 30px 0;">
                  <a href="${process.env.NEXTAUTH_URL || "http://localhost:3000"}/my-orders"
                     style="background: linear-gradient(90deg, #F97316, #EA580C); color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">
                    View My Orders
                  </a>
                </div>
                <p>If you have any questions, please don't hesitate to contact us.</p>
                <p>Thank you for choosing Orvella!</p>
                <hr style="margin: 20px 0; border-color: #e5e7eb;">
                <p style="text-align: center; color: #6b7280; font-size: 12px;">
                  © ${new Date().getFullYear()} Orvella. All rights reserved.
                </p>
              </div>
            </body>
            </html>
          `,
        });
      } catch (emailError) {
        console.error("Status update email failed:", emailError);
      }
    }

    return { success: Boolean(result.modifiedCount) };
  } catch (error) {
    console.error("Update Order Error:", error.message);
    return { success: false, error: error.message };
  }
};

export const getOrders = async () => {
  const { user } = (await getServerSession(authOptions)) || {};

  if (!user) {
    return { success: false, message: "User not authenticated" };
  }

  try {
    const rawOrders = await dbConnect(collections.ORDER)
      .find({ userEmail: user.email })
      .sort({ createdAt: -1 })
      .toArray();

    const orders = rawOrders.map((order) => ({
      ...order,
      _id: order._id.toString(),
      createdAt:
        order.createdAt instanceof Date
          ? order.createdAt.toISOString()
          : order.createdAt,
      updatedAt:
        order.updatedAt instanceof Date
          ? order.updatedAt.toISOString()
          : order.updatedAt,
      items: Array.isArray(order.items)
        ? order.items.map((item, index) => ({
            ...item,
            _id: item._id ? item._id.toString() : `item-${index}`,
            productId: item.productId ? item.productId.toString() : "",
          }))
        : [],
    }));

    return { success: true, orders };
  } catch (error) {
    console.error("Error fetching orders:", error);
    return { success: false, message: "Failed to fetch orders" };
  }
};

export const cancelOrder = async (orderId) => {
  const { user } = (await getServerSession(authOptions)) || {};

  if (!user) {
    return { success: false, message: "User not authenticated" };
  }

  if (!isValidObjectId(orderId)) {
    return { success: false, message: "Invalid order ID" };
  }

  try {
    const order = await dbConnect(collections.ORDER).findOne({
      _id: new ObjectId(orderId),
      userEmail: user.email,
    });

    if (!order) {
      return { success: false, message: "Order not found" };
    }

    if (order.status === "shipped" || order.status === "delivered") {
      return {
        success: false,
        message: "Cannot cancel shipped or delivered orders",
      };
    }

    if (order.status === "cancelled") {
      return { success: false, message: "Order is already cancelled" };
    }

    const result = await dbConnect(collections.ORDER).updateOne(
      { _id: new ObjectId(orderId), userEmail: user.email },
      {
        $set: {
          status: "cancelled",
          cancelledAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }
    );

    if (result.modifiedCount > 0) {
      try {
        await sendEmail({
          to: user.email,
          subject: "Order Cancelled - Orvella",
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8">
              <title>Order Cancelled</title>
            </head>
            <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
              <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 12px;">
                <h1 style="color: #EA580C; text-align: center;">Order Cancelled</h1>
                <p>Dear ${user.name || "Customer"},</p>
                <p>Your order <strong>#${orderId.slice(-8).toUpperCase()}</strong> has been successfully cancelled.</p>
                <p>If you have any questions, please contact our support team.</p>
                <p>Thank you for choosing Orvella.</p>
                <hr style="margin: 20px 0; border-color: #e5e7eb;">
                <p style="text-align: center; color: #6b7280; font-size: 12px;">
                  © ${new Date().getFullYear()} Orvella. All rights reserved.
                </p>
              </div>
            </body>
            </html>
          `,
        });
      } catch (emailError) {
        console.error("Cancellation email failed:", emailError);
      }

      return { success: true, message: "Order cancelled successfully" };
    }

    return { success: false, message: "Failed to cancel order" };
  } catch (error) {
    console.error("Error cancelling order:", error);
    return { success: false, message: "Failed to cancel order" };
  }
};

export const deleteOrder = async (orderId) => {
  const { user } = (await getServerSession(authOptions)) || {};

  if (!user) {
    return { success: false, message: "User not authenticated" };
  }

  if (!isValidObjectId(orderId)) {
    return { success: false, message: "Invalid order ID" };
  }

  try {
    const order = await dbConnect(collections.ORDER).findOne({
      _id: new ObjectId(orderId),
      userEmail: user.email,
    });

    if (!order) {
      return { success: false, message: "Order not found" };
    }

    if (order.status === "shipped" || order.status === "delivered") {
      return {
        success: false,
        message: "Cannot delete shipped or delivered orders",
      };
    }

    const result = await dbConnect(collections.ORDER).deleteOne({
      _id: new ObjectId(orderId),
      userEmail: user.email,
    });

    if (result.deletedCount > 0) {
      return { success: true, message: "Order deleted successfully" };
    }

    return { success: false, message: "Failed to delete order" };
  } catch (error) {
    console.error("Error deleting order:", error);
    return { success: false, message: "Failed to delete order" };
  }
};
