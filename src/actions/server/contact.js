"use server";

import { collections, dbConnect } from "@/lib/dbConnect";
import { buildContactAdminEmail } from "@/lib/authEmailTemplates";
import { sendEmail } from "@/lib/sendEmail";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TOPICS = new Set([
  "Order Help",
  "Product Question",
  "Return / Exchange",
  "Size Help",
  "Other",
]);

export const submitContactMessage = async (payload = {}) => {
  const name = String(payload.name || "").trim().slice(0, 120);
  const email = String(payload.email || "").trim().toLowerCase().slice(0, 160);
  const rawSubject = String(payload.subject || "Order Help").trim();
  const subject = ALLOWED_TOPICS.has(rawSubject) ? rawSubject : "Other";
  const message = String(payload.message || "").trim().slice(0, 3000);

  if (!name || !EMAIL_RE.test(email) || message.length < 5) {
    return {
      success: false,
      message: "Please provide your name, a valid email, and a short message.",
    };
  }

  try {
    await dbConnect(collections.CONTACTS).insertOne({
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    });

    const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
    if (adminEmail) {
      const mail = buildContactAdminEmail({ name, email, subject, message });
      await sendEmail({ to: adminEmail, ...mail }).catch((err) =>
        console.error("Contact admin email failed:", err?.message || err)
      );
    }

    return {
      success: true,
      message: "Thanks for reaching out. We will reply within 24 hours.",
    };
  } catch (error) {
    console.error("submitContactMessage error:", error?.message || error);
    return {
      success: false,
      message: "Could not send your message right now. Please try again.",
    };
  }
};

export const subscribeNewsletter = async (rawEmail) => {
  const email = String(rawEmail || "").trim().toLowerCase().slice(0, 160);
  if (!EMAIL_RE.test(email)) {
    return { success: false, message: "Please enter a valid email address." };
  }

  try {
    const col = dbConnect(collections.NEWSLETTER);
    const exists = await col.findOne({ email });
    if (exists) {
      return { success: true, alreadySubscribed: true, message: "You're already subscribed!" };
    }

    await col.insertOne({ email, subscribedAt: new Date().toISOString() });
    return { success: true, alreadySubscribed: false, message: "Subscribed!" };
  } catch (error) {
    console.error("subscribeNewsletter error:", error?.message || error);
    return {
      success: false,
      message: "Subscription failed. Please try again.",
    };
  }
};
