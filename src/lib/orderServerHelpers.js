import { sendEmail } from "@/lib/sendEmail";
import { orderInvoiceTemplate } from "@/lib/orderInvoice";
import { adminOrderNotificationTemplate } from "@/lib/AdminInvoice";
import { generateReceiptPdf } from "@/lib/receiptPdf";

export const ALLOWED_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export const isValidObjectId = (id) =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

export const formatShippingAddress = (address, city, postalCode) =>
  [address, city, postalCode]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean)
    .join(", ");

export const serializeOrder = (order) => ({
  ...order,
  _id: order._id.toString(),
  createdAt: order.createdAt instanceof Date ? order.createdAt.toISOString() : order.createdAt,
  updatedAt: order.updatedAt instanceof Date ? order.updatedAt.toISOString() : order.updatedAt,
  items: Array.isArray(order.items)
    ? order.items.map((item, idx) => ({
        ...item,
        _id: item._id ? item._id.toString() : `item-${idx}`,
        productId: item.productId ? item.productId.toString() : "",
      }))
    : [],
});

const STATUS_EMAIL_MAP = {
  confirmed: { subject: "Order Confirmed - Orvella", message: "Your order has been confirmed and is being prepared." },
  processing: { subject: "Order Processing - Orvella", message: "Your order is now being processed and will be shipped soon." },
  shipped: { subject: "Order Shipped - Orvella", message: "Great news! Your order has been shipped and is on its way." },
  delivered: { subject: "Order Delivered - Orvella", message: "Your order has been successfully delivered. Thank you for shopping with us." },
  cancelled: { subject: "Order Cancelled - Orvella", message: "Your order has been cancelled. Contact support if you have questions." },
};

export const buildStatusEmail = (orderId, status, customerName = "Customer") => {
  const info = STATUS_EMAIL_MAP[status] || {
    subject: "Order Status Update - Orvella",
    message: `Your order status has been updated to ${status}.`,
  };
  return {
    subject: info.subject,
    html: `
      <div style="font-family: -apple-system, Arial, sans-serif; background: #f4f4f5; padding: 28px 16px;">
        <div style="max-width: 560px; margin: 0 auto; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 28px;">
          <div style="font-size: 18px; font-weight: 800; color: #0f1114; margin-bottom: 16px;">ORVELLA</div>
          <p style="margin: 0 0 8px;">Dear ${customerName},</p>
          <p style="margin: 0 0 18px; color: #4b5563;">${info.message}</p>
          <div style="border-left: 3px solid #EF7426; background: #fff7ed; padding: 12px 14px; margin-bottom: 20px; font-size: 13px;">
            <div><strong>Order:</strong> #${orderId.slice(-8).toUpperCase()}</div>
            <div><strong>Status:</strong> <span style="color: #EA580C; font-weight: 700;">${status.toUpperCase()}</span></div>
          </div>
          <a href="${process.env.NEXTAUTH_URL || "http://localhost:3000"}/my-orders" style="display: inline-block; background: #EF7426; color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-size: 13px; font-weight: 700;">View My Orders</a>
          <p style="margin: 22px 0 0; font-size: 11px; color: #6b7280;">&copy; ${new Date().getFullYear()} Orvella</p>
        </div>
      </div>`,
  };
};

export const sendOrderCreatedEmails = async ({
  orderId,
  orderDate,
  customerName,
  customerEmail,
  userEmail,
  phone,
  shippingAddress,
  instruction,
  items,
  subtotal,
  shippingCost,
  discount,
  totalPrice,
  currency = "BDT",
  paymentMethod = "Cash on Delivery",
  paymentStatus = "Unpaid",
  transactionId = "",
}) => {
  const shortId = orderId.slice(-8).toUpperCase();
  const pdfBuffer = generateReceiptPdf({
    orderId, orderDate, customerName, customerEmail, phone, shippingAddress,
    items, subtotal, shippingCost, discount, totalPrice, currency,
    paymentMethod, paymentStatus, transactionId,
  });

  if (userEmail) {
    try {
      await sendEmail({
        to: userEmail,
        subject: `Orvella Receipt #${shortId} - Order Confirmed`,
        html: orderInvoiceTemplate({
          orderId, orderDate, items, subtotal, shippingCost, discount, totalPrice,
          currency, paymentMethod, paymentStatus: paymentStatus === "Paid" ? "Paid" : "Due on Delivery",
          transactionId, customerName, customerEmail, shippingAddress, phone,
        }),
        attachments: [{ filename: `Orvella-Receipt-${shortId}.pdf`, content: pdfBuffer, contentType: "application/pdf" }],
      });
    } catch (err) {
      console.error("Customer email failed:", err);
    }
  }

  if (process.env.ADMIN_EMAIL) {
    try {
      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `New ${paymentStatus === "Paid" ? "Paid " : ""}Order #${shortId} - Orvella`,
        html: adminOrderNotificationTemplate({
          orderId, items, subtotal, shippingCost, discount, totalPrice, currency,
          paymentMethod, paymentStatus, transactionId,
          address: shippingAddress, contact: phone, name: customerName, email: customerEmail, instruction,
        }),
      });
    } catch (err) {
      console.error("Admin email failed:", err);
    }
  }
};
