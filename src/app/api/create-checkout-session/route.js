import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { dbConnect } from "@/lib/dbConnect";
import { buildStripeLineItems, resolveStripeOrder } from "@/lib/stripeHelpers";

export async function POST(request) {
  let pendingOrdersCollection = null;
  let pendingOrderId = null;

  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "Stripe is not configured", details: "STRIPE_SECRET_KEY is missing in environment variables." },
        { status: 500 }
      );
    }

    const userSession = await getServerSession(authOptions);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const { items = [], customerEmail, customerName, shippingDetails } = await request.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty", details: "No items provided for checkout." }, { status: 400 });
    }

    const resolved = await resolveStripeOrder(items);
    if (resolved.error) {
      return NextResponse.json(resolved.error, { status: resolved.status });
    }

    const { sanitizedItems, subtotal, shippingCost, discount, totalPrice } = resolved;
    const currency = (process.env.STRIPE_CURRENCY || "bdt").toLowerCase();
    const origin =
      request.headers.get("origin") || new URL(request.url).origin || process.env.NEXTAUTH_URL;
    const lineItems = buildStripeLineItems(sanitizedItems, shippingCost, currency, origin);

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
      { error: "Failed to create checkout session", details: error?.message || "Unknown Stripe error" },
      { status: 500 }
    );
  }
}
