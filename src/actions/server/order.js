"use server";

import { authOptions } from "@/lib/authOptions";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { clearCart, getCart } from "./cart";
import { sendEmail } from "@/lib/sendEmail";
import {
  ALLOWED_ORDER_STATUSES,
  buildStatusEmail,
  formatShippingAddress,
  isValidObjectId,
  sendOrderCreatedEmails,
  serializeOrder,
} from "@/lib/orderServerHelpers";

const { dbConnect, collections } = require("@/lib/dbConnect");

export const createOrder = async (payload = {}) => {
  try {
    const { user } = (await getServerSession(authOptions)) || {};
    if (!user) return { success: false, message: "User not authenticated" };

    const cart = await getCart();
    if (!cart || cart.length === 0) return { success: false, message: "Cart is empty" };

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

    const subtotal = cart.reduce((sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 0), 0);
    const shippingCost = subtotal >= 5000 ? 0 : 100;
    const discount = subtotal >= 10000 ? Math.floor(subtotal * 0.05) : 0;
    const totalPrice = subtotal + shippingCost - discount;

    const newOrder = {
      createdAt: new Date().toISOString(),
      items: cart, firstName, lastName, email, phone, address, city, postalCode, specialInstructions,
      paymentMethod: "cod", paymentStatus: "unpaid", subtotal, shippingCost, discount, totalPrice,
      userId: user.id || user.email, userEmail: user.email, userName: user.name, status: "confirmed",
    };

    const result = await dbConnect(collections.ORDER).insertOne(newOrder);
    if (!result.insertedId) return { success: false, message: "Failed to create order" };

    await clearCart().catch((err) => console.error("Failed to clear cart:", err));

    const orderId = result.insertedId.toString();
    await sendOrderCreatedEmails({
      orderId, orderDate: newOrder.createdAt,
      customerName: user.name || `${firstName} ${lastName}`.trim(),
      customerEmail: email, userEmail: user.email, phone,
      shippingAddress: formatShippingAddress(address, city, postalCode),
      instruction: specialInstructions, items: cart,
      subtotal, shippingCost, discount, totalPrice,
      currency: "BDT", paymentMethod: "Cash on Delivery", paymentStatus: "Unpaid",
    });

    return { success: true, orderId, message: "Order confirmed successfully" };
  } catch (error) {
    console.error("Critical error creating order:", error);
    return { success: false, message: `An error occurred while processing your order: ${error.message}` };
  }
};

export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const { user } = (await getServerSession(authOptions)) || {};
    if (!user || user.role !== "admin") return { success: false, message: "Unauthorized: Admin access required" };
    if (!isValidObjectId(orderId)) return { success: false, message: "Invalid order ID" };

    const status = String(newStatus || "").toLowerCase().trim();
    if (!ALLOWED_ORDER_STATUSES.includes(status)) return { success: false, message: "Invalid order status" };

    const col = dbConnect(collections.ORDER);
    const order = await col.findOne({ _id: new ObjectId(orderId) });
    if (!order) return { success: false, message: "Order not found" };

    const result = await col.updateOne(
      { _id: new ObjectId(orderId) },
      { $set: { status, updatedAt: new Date().toISOString() } }
    );

    if (result.modifiedCount > 0 && order.userEmail) {
      const mail = buildStatusEmail(orderId, status, order.userName || "Customer");
      await sendEmail({ to: order.userEmail, ...mail }).catch((err) =>
        console.error("Status update email failed:", err)
      );
    }

    return { success: Boolean(result.modifiedCount) };
  } catch (error) {
    console.error("Update Order Error:", error.message);
    return { success: false, error: error.message };
  }
};

export const getOrders = async () => {
  const { user } = (await getServerSession(authOptions)) || {};
  if (!user) return { success: false, message: "User not authenticated" };

  try {
    const raw = await dbConnect(collections.ORDER)
      .find({ userEmail: user.email })
      .sort({ createdAt: -1 })
      .toArray();
    return { success: true, orders: raw.map(serializeOrder) };
  } catch (error) {
    console.error("Error fetching orders:", error);
    return { success: false, message: "Failed to fetch orders" };
  }
};

export const cancelOrder = async (orderId) => {
  const { user } = (await getServerSession(authOptions)) || {};
  if (!user) return { success: false, message: "User not authenticated" };
  if (!isValidObjectId(orderId)) return { success: false, message: "Invalid order ID" };

  try {
    const col = dbConnect(collections.ORDER);
    const order = await col.findOne({ _id: new ObjectId(orderId), userEmail: user.email });
    if (!order) return { success: false, message: "Order not found" };
    if (order.status === "shipped" || order.status === "delivered") {
      return { success: false, message: "Cannot cancel shipped or delivered orders" };
    }
    if (order.status === "cancelled") return { success: false, message: "Order is already cancelled" };

    const result = await col.updateOne(
      { _id: new ObjectId(orderId), userEmail: user.email },
      { $set: { status: "cancelled", cancelledAt: new Date().toISOString(), updatedAt: new Date().toISOString() } }
    );
    if (result.modifiedCount > 0) {
      const mail = buildStatusEmail(orderId, "cancelled", user.name || "Customer");
      await sendEmail({ to: user.email, ...mail }).catch((err) =>
        console.error("Cancellation email failed:", err)
      );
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
  if (!user) return { success: false, message: "User not authenticated" };
  if (!isValidObjectId(orderId)) return { success: false, message: "Invalid order ID" };

  try {
    const col = dbConnect(collections.ORDER);
    const order = await col.findOne({ _id: new ObjectId(orderId), userEmail: user.email });
    if (!order) return { success: false, message: "Order not found" };
    if (order.status === "shipped" || order.status === "delivered") {
      return { success: false, message: "Cannot delete shipped or delivered orders" };
    }
    const result = await col.deleteOne({ _id: new ObjectId(orderId), userEmail: user.email });
    return result.deletedCount > 0
      ? { success: true, message: "Order deleted successfully" }
      : { success: false, message: "Failed to delete order" };
  } catch (error) {
    console.error("Error deleting order:", error);
    return { success: false, message: "Failed to delete order" };
  }
};
