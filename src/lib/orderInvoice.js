const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const orderInvoiceTemplate = ({
  orderId = "",
  items = [],
  subtotal,
  shippingCost = 0,
  discount = 0,
  totalPrice = 0,
  currency = "BDT",
  paymentMethod = "Cash on Delivery",
  paymentStatus = "Unpaid",
  transactionId = "",
  customerName = "",
  customerEmail = "",
  shippingAddress = "",
  phone = "",
  orderDate,
}) => {
  const shortId = String(orderId).slice(-8).toUpperCase() || "ORDER";
  const formattedDate = orderDate
    ? new Date(orderDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

  const safeItems = Array.isArray(items) ? items : [];
  const computedSubtotal =
    typeof subtotal === "number"
      ? subtotal
      : safeItems.reduce(
          (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
          0
        );

  const symbol = currency.toUpperCase() === "BDT" ? "৳" : `${currency.toUpperCase()} `;
  const formatAmount = (amount) =>
    `${symbol}${(Number(amount) || 0).toLocaleString("en-US", {
      minimumFractionDigits: (Number(amount) || 0) % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })}`;

  const isPaid = String(paymentStatus).toLowerCase() === "paid";

  const rowsHtml = safeItems
    .map((item) => {
      const refId = String(item._id || item.productId || "").slice(-8).toUpperCase();
      const variants = [
        item.selectedColor ? `Color: ${escapeHtml(item.selectedColor)}` : "",
        item.selectedSize ? `Size: ${escapeHtml(item.selectedSize)}` : "",
      ]
        .filter(Boolean)
        .join(" / ");
      const qty = Number(item.quantity) || 1;
      const price = Number(item.price) || 0;

      return `
        <tr>
          <td style="padding: 14px 0; border-bottom: 1px solid #e5e7eb; vertical-align: top;">
            <div style="font-size: 14px; font-weight: 600; color: #111827; line-height: 1.4;">${escapeHtml(item.title || "Orvella Product")}</div>
            ${variants ? `<div style="font-size: 12px; color: #6b7280; margin-top: 2px;">${variants}</div>` : ""}
            ${refId ? `<div style="font-size: 11px; color: #9ca3af; font-family: 'Courier New', monospace; margin-top: 2px;">REF ${escapeHtml(refId)}</div>` : ""}
          </td>
          <td style="padding: 14px 8px; border-bottom: 1px solid #e5e7eb; text-align: center; font-size: 13px; color: #374151; vertical-align: top;">${qty}</td>
          <td style="padding: 14px 8px; border-bottom: 1px solid #e5e7eb; text-align: right; font-size: 13px; color: #374151; vertical-align: top; white-space: nowrap;">${formatAmount(price)}</td>
          <td style="padding: 14px 0; border-bottom: 1px solid #e5e7eb; text-align: right; font-size: 14px; font-weight: 600; color: #111827; vertical-align: top; white-space: nowrap;">${formatAmount(price * qty)}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Receipt #${escapeHtml(shortId)} - Orvella</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111827;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; padding: 32px 16px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
              <tr>
                <td style="height: 3px; background-color: #EF7426;"></td>
              </tr>

              <tr>
                <td style="padding: 32px 32px 24px 32px; border-bottom: 1px solid #e5e7eb;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="vertical-align: middle;">
                        <div style="font-size: 22px; font-weight: 800; letter-spacing: -0.03em; color: #0f1114;">ORVELLA</div>
                        <div style="font-size: 11px; color: #6b7280; letter-spacing: 0.08em; text-transform: uppercase; margin-top: 2px;">Fashion &amp; Lifestyle</div>
                      </td>
                      <td style="text-align: right; vertical-align: middle;">
                        <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #EA580C;">Order Receipt</div>
                        <div style="font-size: 13px; font-weight: 700; font-family: 'Courier New', monospace; color: #111827; margin-top: 3px;">#${escapeHtml(shortId)}</div>
                        <div style="font-size: 12px; color: #6b7280; margin-top: 2px;">${escapeHtml(formattedDate)}</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding: 28px 32px 20px 32px;">
                  <h1 style="margin: 0 0 8px 0; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; color: #0f1114;">Thank you for your order.</h1>
                  <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #4b5563;">
                    Hi ${escapeHtml(customerName || "Valued Customer")}, we have received your order and are preparing your pieces for dispatch. A printable PDF copy of this receipt is attached to this email.
                  </p>
                </td>
              </tr>

              <tr>
                <td style="padding: 0 32px 24px 32px;">
                  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fafafa; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px;">
                    <tr>
                      <td width="50%" style="vertical-align: top; padding: 12px 16px;">
                        <div style="font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #6b7280; margin-bottom: 6px;">Shipping To</div>
                        <div style="font-size: 13px; font-weight: 600; color: #111827;">${escapeHtml(customerName || "Customer")}</div>
                        ${shippingAddress ? `<div style="font-size: 12.5px; color: #4b5563; line-height: 1.5; margin-top: 2px;">${escapeHtml(shippingAddress)}</div>` : ""}
                        ${phone ? `<div style="font-size: 12.5px; color: #4b5563; margin-top: 2px;">${escapeHtml(phone)}</div>` : ""}
                      </td>
                      <td width="50%" style="vertical-align: top; padding: 12px 16px; border-left: 1px solid #e5e7eb;">
                        <div style="font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #6b7280; margin-bottom: 6px;">Payment</div>
                        <div style="font-size: 13px; font-weight: 600; color: #111827;">${escapeHtml(paymentMethod)}</div>
                        <div style="font-size: 12px; font-weight: 700; color: ${isPaid ? "#059669" : "#EA580C"}; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 3px;">${escapeHtml(paymentStatus)}</div>
                        ${transactionId ? `<div style="font-size: 11px; color: #6b7280; font-family: 'Courier New', monospace; word-break: break-all; margin-top: 4px;">${escapeHtml(transactionId)}</div>` : ""}
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding: 0 32px 24px 32px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <thead>
                      <tr>
                        <th style="padding-bottom: 10px; border-bottom: 1.5px solid #111827; text-align: left; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #6b7280;">Item</th>
                        <th style="padding-bottom: 10px; border-bottom: 1.5px solid #111827; text-align: center; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #6b7280;">Qty</th>
                        <th style="padding-bottom: 10px; border-bottom: 1.5px solid #111827; text-align: right; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #6b7280;">Price</th>
                        <th style="padding-bottom: 10px; border-bottom: 1.5px solid #111827; text-align: right; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #6b7280;">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${rowsHtml}
                    </tbody>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding: 0 32px 28px 32px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td width="50%"></td>
                      <td width="50%">
                        <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 13px;">
                          <tr>
                            <td style="padding: 4px 0; color: #6b7280;">Subtotal</td>
                            <td style="padding: 4px 0; text-align: right; color: #111827; font-weight: 500;">${formatAmount(computedSubtotal)}</td>
                          </tr>
                          <tr>
                            <td style="padding: 4px 0; color: #6b7280;">Shipping</td>
                            <td style="padding: 4px 0; text-align: right; color: ${shippingCost > 0 ? "#111827" : "#059669"}; font-weight: 500;">${shippingCost > 0 ? formatAmount(shippingCost) : "Free"}</td>
                          </tr>
                          ${discount > 0 ? `
                          <tr>
                            <td style="padding: 4px 0; color: #6b7280;">Discount</td>
                            <td style="padding: 4px 0; text-align: right; color: #059669; font-weight: 600;">-${formatAmount(discount)}</td>
                          </tr>
                          ` : ""}
                          <tr>
                            <td style="padding: 12px 0 0 0; border-top: 1px solid #111827; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #111827;">Total</td>
                            <td style="padding: 12px 0 0 0; border-top: 1px solid #111827; text-align: right; font-size: 18px; font-weight: 800; color: #EA580C;">${formatAmount(totalPrice)}</td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding: 20px 32px; background-color: #0f1114; color: #9ca3af;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="font-size: 12px; line-height: 1.6;">
                        <div style="color: #ffffff; font-weight: 700; margin-bottom: 2px;">ORVELLA</div>
                        Questions about your order? Reply to <a href="mailto:support@orvella.com" style="color: #FB923C; text-decoration: none;">support@orvella.com</a>${customerEmail ? ` &middot; Sent to ${escapeHtml(customerEmail)}` : ""}
                      </td>
                      <td style="text-align: right; font-size: 11px; vertical-align: bottom; white-space: nowrap;">
                        &copy; ${new Date().getFullYear()} Orvella
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};
