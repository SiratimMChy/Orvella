import { NextResponse } from "next/server";
import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { collections, dbConnect } from "@/lib/dbConnect";

const isValidHttpUrl = (value) => {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const isValidObjectId = (id) =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

export async function POST(request) {
  let pendingOrdersCollection = null;
  let pendingOrderId = null;

  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        {
          error: "Stripe is not configured",
          details: "STRIPE_SECRET_KEY is missing in environment variables.",
        },
        { status: 500 }
      );
    }

    const userSession = await getServerSession(authOptions);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const body = await request.json();
    const { items = [], customerEmail, customerName, shippingDetails } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty", details: "No items provided for checkout." },
        { status: 400 }
      );
    }

    // Re-price items from MongoDB so client-submitted prices are never trusted
    const productsCollection = dbConnect(collections.PRODUCTS);
    const sanitizedItems = [];

    for (const item of items) {
      const productId = item.productId ? String(item.productId) : "";
      const quantity = Math.max(1, Math.min(10, Number(item.quantity) || 1));

      if (!isValidObjectId(productId)) {
        return NextResponse.json(
          { error: "Invalid product", details: "One or more cart items are invalid." },
          { status: 400 }
        );
      }

      const dbProduct = await productsCollection.findOne({
        _id: new ObjectId(productId),
      });

      if (!dbProduct) {
        return NextResponse.json(
          {
            error: "Product unavailable",
            details: `"${item.title || "An item"}" is no longer available.`,
          },
          { status: 400 }
        );
      }

      const rawPrice = Number(dbProduct.price) || 0;
      const discountPct = Math.max(0, Math.min(100, Number(dbProduct.discount) || 0));
      const unitPrice = Math.round(rawPrice - (rawPrice * discountPct) / 100);

      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        return NextResponse.json(
          { error: "Invalid price", details: `Invalid price for "${dbProduct.title}".` },
          { status: 400 }
        );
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

    const subtotal = sanitizedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shippingCost = subtotal >= 5000 ? 0 : 100;
    const discount = subtotal >= 10000 ? Math.floor(subtotal * 0.05) : 0;
    const totalPrice = subtotal + shippingCost - discount;

    if (totalPrice < 100) {
      return NextResponse.json(
        {
          error: "Order total too low",
          details: "Stripe requires a minimum order total of ৳100.",
        },
        { status: 400 }
      );
    }

    const currency = (process.env.STRIPE_CURRENCY || "bdt").toLowerCase();

    const lineItems = sanitizedItems.map((item) => {
      const metaParts = [
        `Quantity: ${item.quantity}`,
        item.selectedColor ? `Color: ${item.selectedColor}` : "",
        item.selectedSize ? `Size: ${item.selectedSize}` : "",
      ].filter(Boolean);

      const productData = {
        name: item.title,
        description: metaParts.join(" | "),
      };

      if (isValidHttpUrl(item.image)) {
        productData.images = [item.image];
      }

      return {
        price_data: {
          currency,
          unit_amount: Math.round(item.price * 100),
          product_data: productData,
        },
        quantity: item.quantity,
      };
    });

    if (shippingCost > 0) {
      lineItems.push({
        price_data: {
          currency,
          unit_amount: Math.round(shippingCost * 100),
          product_data: {
            name: "Standard Shipping",
            description: "Free shipping on orders ৳5,000 or more",
          },
        },
        quantity: 1,
      });
    }

    const discounts = [];
    if (discount > 0) {
      const coupon = await stripe.coupons.create({
        amount_off: Math.round(discount * 100),
        currency,
        duration: "once",
        name: "5% Order Discount (৳10,000+)",
      });
      discounts.push({ coupon: coupon.id });
    }

    const resolvedEmail = customerEmail || userSession?.user?.email || "";
    const resolvedName = customerName || userSession?.user?.name || "";

    pendingOrdersCollection = dbConnect("pending_orders");
    const pendingDoc = await pendingOrdersCollection.insertOne({
      userEmail: userSession?.user?.email || resolvedEmail,
      customerName: resolvedName,
      customerEmail: resolvedEmail,
      shippingDetails: shippingDetails || {},
      items: sanitizedItems,
      subtotal,
      shippingCost,
      discount,
      totalPrice,
      currency: currency.toUpperCase(),
      createdAt: new Date(),
    });
    pendingOrderId = pendingDoc.insertedId;

    const origin =
      request.headers.get("origin") ||
      new URL(request.url).origin ||
      process.env.NEXTAUTH_URL;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      discounts: discounts.length > 0 ? discounts : undefined,
      mode: "payment",
      customer_email: resolvedEmail || undefined,
      metadata: {
        pendingOrderId: pendingOrderId.toString(),
        customerName: String(resolvedName).slice(0, 200),
      },
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment-cancelled`,
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    if (pendingOrdersCollection && pendingOrderId) {
      await pendingOrdersCollection.deleteOne({ _id: pendingOrderId }).catch(() => {});
    }
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      {
        error: "Failed to create checkout session",
        details: error?.message || "Unknown Stripe error",
      },
      { status: 500 }
    );
  }
}
