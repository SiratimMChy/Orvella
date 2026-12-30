import { ObjectId } from "mongodb";
import { collections, dbConnect } from "@/lib/dbConnect";
import { formatShippingAddress, isValidObjectId } from "./orderServerHelpers";

export const isValidHttpUrl = (value) => {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

export const resolveStripeOrder = async (items = []) => {
  const productsCol = dbConnect(collections.PRODUCTS);
  const sanitizedItems = [];

  for (const item of items) {
    const productId = item.productId ? String(item.productId) : "";
    const quantity = Math.max(1, Math.min(10, Number(item.quantity) || 1));

    if (!isValidObjectId(productId)) {
      return { error: { error: "Invalid product", details: "One or more cart items are invalid." }, status: 400 };
    }

    const dbProduct = await productsCol.findOne({ _id: new ObjectId(productId) });
    if (!dbProduct) {
      return { error: { error: "Product unavailable", details: `"${item.title || "An item"}" is no longer available.` }, status: 400 };
    }

    const rawPrice = Number(dbProduct.price) || 0;
    const discountPct = Math.max(0, Math.min(100, Number(dbProduct.discount) || 0));
    const unitPrice = Math.round(rawPrice - (rawPrice * discountPct) / 100);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return { error: { error: "Invalid price", details: `Invalid price for "${dbProduct.title}".` }, status: 400 };
    }

    sanitizedItems.push({
      productId,
      title: String(dbProduct.title || "Orvella Product").slice(0, 200),
      quantity,
      price: unitPrice,
      image: typeof dbProduct.image === "string" ? dbProduct.image : "",
      selectedColor: typeof item.selectedColor === "string" ? item.selectedColor.trim() : "",
      selectedSize: typeof item.selectedSize === "string" ? item.selectedSize.trim() : "",
    });
  }

  const subtotal = sanitizedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingCost = subtotal >= 5000 ? 0 : 100;
  const discount = subtotal >= 10000 ? Math.floor(subtotal * 0.05) : 0;
  const totalPrice = subtotal + shippingCost - discount;

  if (totalPrice < 100) {
    return { error: { error: "Order total too low", details: "Stripe requires a minimum order total of ৳100." }, status: 400 };
  }

  return { sanitizedItems, subtotal, shippingCost, discount, totalPrice };
};

export const toAbsoluteImageUrl = (value, origin = "") => {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  if (isValidHttpUrl(trimmed)) return trimmed;
  if (trimmed.startsWith("/") && origin) {
    const candidate = `${origin.replace(/\/$/, "")}${trimmed}`;
    return isValidHttpUrl(candidate) ? candidate : "";
  }
  return "";
};

export const buildStripeLineItems = (sanitizedItems, shippingCost, currency, origin = "") => {
  const lineItems = sanitizedItems.map((item) => {
    const desc = [
      `Quantity: ${item.quantity}`,
      item.selectedColor && `Color: ${item.selectedColor}`,
      item.selectedSize && `Size: ${item.selectedSize}`,
    ]
      .filter(Boolean)
      .join(" | ");
    const productData = { name: item.title, description: desc };
    const absImage = toAbsoluteImageUrl(item.image, origin);
    if (absImage) productData.images = [absImage];
    return {
      price_data: { currency, unit_amount: Math.round(item.price * 100), product_data: productData },
      quantity: item.quantity,
    };
  });

  if (shippingCost > 0) {
    lineItems.push({
      price_data: {
        currency,
        unit_amount: Math.round(shippingCost * 100),
        product_data: { name: "Standard Shipping", description: "Free shipping on orders ৳5,000 or more" },
      },
      quantity: 1,
    });
  }
  return lineItems;
};

export const buildReceiptPayload = (order, fallback = {}) => ({
  orderId: order?._id ? order._id.toString() : fallback.orderId || "",
  transactionId: order?.transactionId || fallback.transactionId || "",
  customerEmail: order?.email || order?.userEmail || fallback.customerEmail || "",
  customerName: order?.userName || fallback.customerName || "",
  phone: order?.phone || fallback.phone || "",
  shippingAddress:
    order?.shippingAddress ||
    formatShippingAddress(order?.address, order?.city, order?.postalCode),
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
