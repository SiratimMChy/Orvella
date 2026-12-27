import { NextResponse } from "next/server";
import Stripe from "stripe";
import { dbConnect } from "@/lib/dbConnect";

const isValidHttpUrl = (value) => {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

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

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const body = await request.json();
    const { items = [], customerEmail, customerName, shippingDetails } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty", details: "No items provided for checkout." },
        { status: 400 }
      );
    }

    const sanitizedItems = items.map((item) => ({
      productId: item.productId ? String(item.productId) : "",
      title: String(item.title || "Orvella Product").slice(0, 200),
      quantity: Math.max(1, Number(item.quantity) || 1),
      price: Number(item.price) || 0,
      image: typeof item.image === "string" ? item.image : "",
    }));

    // Build Stripe line items (only include valid http/https image URLs)
    const lineItems = sanitizedItems.map((item) => {
      const unitAmount = Math.round(item.price * 100);
      if (!Number.isFinite(unitAmount) || unitAmount <= 0) {
        throw new Error(`Invalid price for item "${item.title}"`);
      }

      const productData = {
        name: item.title,
        description: `Quantity: ${item.quantity}`,
      };

      if (isValidHttpUrl(item.image)) {
        productData.images = [item.image];
      }

      return {
        price_data: {
          currency: "usd",
          unit_amount: unitAmount,
          product_data: productData,
        },
        quantity: item.quantity,
      };
    });

    // Save full order payload in MongoDB so Stripe metadata stays well under the 500-char limit
    pendingOrdersCollection = dbConnect("pending_orders");
    const pendingDoc = await pendingOrdersCollection.insertOne({
      customerName: customerName || "",
      customerEmail: customerEmail || "",
      shippingDetails: shippingDetails || {},
      items: sanitizedItems,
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
      mode: "payment",
      customer_email: customerEmail || undefined,
      metadata: {
        pendingOrderId: pendingOrderId.toString(),
        customerName: String(customerName || "").slice(0, 200),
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
