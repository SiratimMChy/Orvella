"use server";

import crypto from "crypto";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { collections, dbConnect } from "@/lib/dbConnect";
import { sendEmail } from "@/lib/sendEmail";
import {
  buildGoogleAccountReminderEmail,
  buildPasswordChangedEmail,
  buildPasswordResetEmail,
} from "@/lib/authEmailTemplates";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_TTL_MS = 30 * 60 * 1000;
const COOLDOWN_MS = 60 * 1000;

const hashToken = (raw) =>
  crypto.createHash("sha256").update(String(raw)).digest("hex");

const resolveBaseUrl = async () => {
  try {
    const hdrs = await headers();
    const origin = hdrs.get("origin");
    if (origin && /^https?:\/\//i.test(origin)) return origin.replace(/\/$/, "");
    const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
    if (host) {
      const proto = hdrs.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch {
    // Fallback below
  }
  return (process.env.NEXTAUTH_URL || "https://orvella-zeta.vercel.app").replace(/\/$/, "");
};

const safeEqualHex = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
};

export const requestPasswordReset = async (rawEmail) => {
  const email = String(rawEmail || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { success: false, message: "Please enter a valid email address." };
  }

  const genericOk = {
    success: true,
    message: "If an account exists for that email, we have sent recovery instructions.",
  };

  try {
    const users = dbConnect(collections.USERS);
    const user = await users.findOne({ email });
    if (!user) return genericOk;

    const lastReq = user.resetRequestedAt ? new Date(user.resetRequestedAt).getTime() : 0;
    if (lastReq && Date.now() - lastReq < COOLDOWN_MS) {
      return genericOk;
    }

    const baseUrl = await resolveBaseUrl();
    if (!user.password) {
      await users.updateOne(
        { _id: user._id },
        { $set: { resetRequestedAt: new Date().toISOString() } }
      );
      const mail = buildGoogleAccountReminderEmail({
        name: user.name,
        loginUrl: `${baseUrl}/login`,
      });
      const sent = await sendEmail({ to: email, ...mail });
      if (!sent?.success) {
        await users.updateOne({ _id: user._id }, { $unset: { resetRequestedAt: "" } });
        console.error("Google reminder email failed:", sent?.error);
        return {
          success: false,
          message: "Email service is temporarily unavailable. Please try again later or contact support.",
        };
      }
      return genericOk;
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MS).toISOString();

    await users.updateOne(
      { _id: user._id },
      {
        $set: {
          resetTokenHash: tokenHash,
          resetTokenExpires: expiresAt,
          resetRequestedAt: new Date().toISOString(),
        },
      }
    );

    const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(rawToken)}&email=${encodeURIComponent(email)}`;
    const mail = buildPasswordResetEmail({ name: user.name, resetUrl });
    const sent = await sendEmail({ to: email, ...mail });
    if (!sent?.success) {
      await users.updateOne(
        { _id: user._id },
        { $unset: { resetTokenHash: "", resetTokenExpires: "", resetRequestedAt: "" } }
      );
      console.error("Password reset email failed:", sent?.error);
      return {
        success: false,
        message: "Email service is temporarily unavailable. Please try again later or contact support.",
      };
    }

    return genericOk;
  } catch (error) {
    console.error("requestPasswordReset error:", error?.message || error);
    return {
      success: false,
      message: "Could not process your request right now. Please try again.",
    };
  }
};

export const resetPasswordWithToken = async ({ email: rawEmail, token, password }) => {
  const email = String(rawEmail || "").trim().toLowerCase();
  const rawToken = String(token || "").trim();
  const nextPassword = String(password || "");

  if (!EMAIL_RE.test(email) || !/^[0-9a-fA-F]{64}$/.test(rawToken)) {
    return { success: false, message: "This reset link is invalid or incomplete." };
  }
  if (nextPassword.length < 6 || !/[A-Z]/.test(nextPassword) || !/[a-z]/.test(nextPassword)) {
    return {
      success: false,
      message: "Password must be at least 6 characters with uppercase and lowercase letters.",
    };
  }

  try {
    const users = dbConnect(collections.USERS);
    const user = await users.findOne({ email });
    if (!user?.resetTokenHash || !user?.resetTokenExpires) {
      return { success: false, message: "This reset link has expired or was already used." };
    }

    const expiresMs = new Date(user.resetTokenExpires).getTime();
    if (!Number.isFinite(expiresMs) || expiresMs < Date.now()) {
      await users.updateOne(
        { _id: user._id },
        { $unset: { resetTokenHash: "", resetTokenExpires: "" } }
      );
      return { success: false, message: "This reset link has expired. Please request a new one." };
    }

    const incomingHash = hashToken(rawToken);
    if (!safeEqualHex(incomingHash, user.resetTokenHash)) {
      return { success: false, message: "This reset link is invalid. Please request a new one." };
    }

    const hashedPassword = await bcrypt.hash(nextPassword, 14);
    await users.updateOne(
      { _id: user._id },
      {
        $set: { password: hashedPassword, passwordUpdatedAt: new Date().toISOString() },
        $unset: { resetTokenHash: "", resetTokenExpires: "", resetRequestedAt: "" },
      }
    );

    const notice = buildPasswordChangedEmail({ name: user.name });
    await sendEmail({ to: email, ...notice }).catch((err) =>
      console.error("Password changed email failed:", err?.message || err)
    );

    return { success: true, message: "Your password has been updated. You can sign in now." };
  } catch (error) {
    console.error("resetPasswordWithToken error:", error?.message || error);
    return { success: false, message: "Unable to reset password right now. Please try again." };
  }
};
