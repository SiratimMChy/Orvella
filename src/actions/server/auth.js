"use server";

import { collections, dbConnect } from "@/lib/dbConnect";
import bcrypt from "bcryptjs";
import { sendEmail } from "@/lib/sendEmail";
import { escapeHtml } from "@/lib/invoiceShared";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const postUser = async (payload) => {
  const name = String(payload?.name || "").trim();
  const email = String(payload?.email || "").trim().toLowerCase();
  const password = String(payload?.password || "");

  if (!email || !password || !EMAIL_RE.test(email)) {
    return { success: false, acknowledged: false, message: "Valid email and password required" };
  }

  const isExist = await dbConnect(collections.USERS).findOne({ email });

  if (isExist) {
    return { success: false, acknowledged: false };
  }

  const newUser = {
    provider: "credentials",
    providers: ["credentials"],
    name,
    email,
    password: await bcrypt.hash(password, 14),
    role: "user",
  };

  const result = await dbConnect(collections.USERS).insertOne(newUser);

  if (result.acknowledged) {
    try {
      await sendEmail({
        to: email,
        subject: "Welcome to Orvella!",
        html: `<h1>Welcome ${escapeHtml(name || "there")}!</h1><p>Your account has been created successfully.</p>`,
      });
    } catch (emailError) {
      console.error("Welcome email error:", emailError?.message || emailError);
    }
  }

  return {
    ...result,
    insertedId: result.insertedId?.toString(),
  };
};

export const loginUser = async (payload) => {
  const { email, password } = payload;

  if (!email || !password) return null;

  const user = await dbConnect(collections.USERS).findOne({
    email: email.toLowerCase(),
  });

  if (!user || !user.password) return null;

  const isMatched = await bcrypt.compare(password, user.password);
  return isMatched ? user : null;
};