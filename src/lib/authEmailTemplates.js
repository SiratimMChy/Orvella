import { escapeHtml } from "./invoiceShared";

const wrapAuthEmail = ({ eyebrow, title, bodyHtml }) => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#F7F7F8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F1114;">
  <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">
    <div style="height:3px;background:linear-gradient(90deg,#F97316,#EF7426,#EA580C);"></div>
    <div style="padding:28px 32px;">
      <p style="margin:0 0 18px;font-size:18px;font-weight:800;letter-spacing:-0.02em;color:#0F1114;">orvella</p>
      <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#EA580C;">${escapeHtml(eyebrow)}</p>
      <h1 style="margin:0 0 14px;font-size:22px;font-weight:800;line-height:1.25;color:#0F1114;">${escapeHtml(title)}</h1>
      ${bodyHtml}
      <hr style="border:none;border-top:1px solid #E5E7EB;margin:24px 0 16px;" />
      <p style="margin:0;font-size:11.5px;color:#6B7280;line-height:1.5;">
        If you did not request this email, you can safely ignore it. Your account remains secure.
      </p>
    </div>
  </div>
</body>
</html>`;

export const buildPasswordResetEmail = ({ name, resetUrl }) => ({
  subject: "Reset your Orvella password",
  html: wrapAuthEmail({
    eyebrow: "Account Recovery",
    title: "Reset your password",
    bodyHtml: `
      <p style="margin:0 0 14px;font-size:14px;color:#374151;line-height:1.6;">
        Hi ${escapeHtml(name || "there")}, we received a request to reset the password for your Orvella account. This link expires in 30 minutes and can only be used once.
      </p>
      <p style="margin:22px 0;">
        <a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:11px 24px;border-radius:8px;background:#EA580C;color:#FFFFFF;font-size:13.5px;font-weight:700;text-decoration:none;">
          Set New Password
        </a>
      </p>
      <p style="margin:0;font-size:12px;color:#6B7280;word-break:break-all;line-height:1.5;">
        Or paste this link into your browser:<br />${escapeHtml(resetUrl)}
      </p>
    `,
  }),
});

export const buildGoogleAccountReminderEmail = ({ name, loginUrl }) => ({
  subject: "Sign in to your Orvella account with Google",
  html: wrapAuthEmail({
    eyebrow: "Account Access",
    title: "Use Google Sign-In",
    bodyHtml: `
      <p style="margin:0 0 14px;font-size:14px;color:#374151;line-height:1.6;">
        Hi ${escapeHtml(name || "there")}, someone requested a password reset for this email. Your Orvella account was created with Google, so it does not use a separate password.
      </p>
      <p style="margin:22px 0;">
        <a href="${escapeHtml(loginUrl)}" style="display:inline-block;padding:11px 24px;border-radius:8px;background:#EA580C;color:#FFFFFF;font-size:13.5px;font-weight:700;text-decoration:none;">
          Go to Sign In
        </a>
      </p>
    `,
  }),
});

export const buildPasswordChangedEmail = ({ name }) => ({
  subject: "Your Orvella password was updated",
  html: wrapAuthEmail({
    eyebrow: "Security Notice",
    title: "Password changed",
    bodyHtml: `
      <p style="margin:0;font-size:14px;color:#374151;line-height:1.6;">
        Hi ${escapeHtml(name || "there")}, your Orvella password has just been updated. You can now sign in with your new password. If you did not make this change, contact our support team immediately.
      </p>
    `,
  }),
});

export const buildContactAdminEmail = ({ name, email, subject, message }) => ({
  subject: `[Contact] ${subject} - ${name}`,
  html: wrapAuthEmail({
    eyebrow: "New Contact Message",
    title: subject || "Customer Inquiry",
    bodyHtml: `
      <p style="margin:0 0 8px;font-size:13.5px;color:#374151;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
      <p style="margin:0 0 16px;font-size:13.5px;color:#374151;"><strong>Topic:</strong> ${escapeHtml(subject)}</p>
      <div style="padding:14px 16px;border-radius:8px;background:#F9FAFB;border:1px solid #E5E7EB;font-size:13.5px;color:#111827;white-space:pre-wrap;line-height:1.6;">${escapeHtml(message)}</div>
    `,
  }),
});
