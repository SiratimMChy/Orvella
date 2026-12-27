const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const adminOrderNotificationTemplate = ({
  orderId = "",
  name = "",
  email = "",
  contact = "",
  address = "",
  instruction = "",
  items = [],
  subtotal,
  shippingCost = 0,
  discount = 0,
  totalPrice = 0,
  currency = "BDT",
  paymentMethod = "Cash on Delivery",
  paymentStatus = "Unpaid",
  transactionId = "",
}) => {
  const shortId = String(orderId).slice(-8).toUpperCase() || "ORDER";
  const orderDate = new Date().toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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
          <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; vertical-align: top;">
            <div style="font-size: 13.5px; font-weight: 600; color: #111827;">${escapeHtml(item.title || "Orvella Product")}</div>
            ${variants ? `<div style="font-size: 12px; color: #6b7280; margin-top: 2px;">${variants}</div>` : ""}
            ${refId ? `<div style="font-size: 11px; color: #9ca3af; font-family: 'Courier New', monospace; margin-top: 2px;">REF ${escapeHtml(refId)}</div>` : ""}
          </td>
          <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb; text-align: center; font-size: 13px; color: #374151;">${qty}</td>
          <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb; text-align: right; font-size: 13px; color: #374151; white-space: nowrap;">${formatAmount(price)}</td>
          <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right; font-size: 13.5px; font-weight: 600; color: #111827; white-space: nowrap;">${formatAmount(price * qty)}</td>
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
      <title>New Order #${escapeHtml(shortId)} - Orvella Admin</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111827;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; padding: 32px 16px;">
        <tr>
          <td align="center">
            <table width="620" cellpadding="0" cellspacing="0" style="max-width: 620px; width: 100%; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
              <tr>
                <td style="background-color: #0f1114; padding: 24px 32px; color: #ffffff;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td>
                        <div style="font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #FB923C;">Admin Order Notice</div>
                        <div style="font-size: 20px; font-weight: 800; margin-top: 4px;">Order #${escapeHtml(shortId)}</div>
                        <div style="font-size: 12px; color: #9ca3af; margin-top: 3px;">${escapeHtml(orderDate)}</div>
                      </td>
                      <td style="text-align: right; vertical-align: middle;">
                        <div style="font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #9ca3af;">Total</div>
                        <div style="font-size: 22px; font-weight: 800; color: #FB923C; margin-top: 2px;">${formatAmount(totalPrice)}</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding: 24px 32px;">
                  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fafafa; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 24px;">
                    <tr>
                      <td width="55%" style="padding: 14px 16px; vertical-align: top;">
                        <div style="font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #6b7280; margin-bottom: 6px;">Customer</div>
                        <div style="font-size: 13.5px; font-weight: 700; color: #111827;">${escapeHtml(name || "Customer")}</div>
                        ${email ? `<div style="font-size: 12.5px; color: #374151; margin-top: 2px;">${escapeHtml(email)}</div>` : ""}
                        ${contact ? `<div style="font-size: 12.5px; color: #374151; margin-top: 2px;">${escapeHtml(contact)}</div>` : ""}
                        ${address ? `<div style="font-size: 12.5px; color: #4b5563; line-height: 1.5; margin-top: 6px;">${escapeHtml(address)}</div>` : ""}
                      </td>
                      <td width="45%" style="padding: 14px 16px; vertical-align: top; border-left: 1px solid #e5e7eb;">
                        <div style="font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #6b7280; margin-bottom: 6px;">Payment</div>
                        <div style="font-size: 13px; font-weight: 600; color: #111827;">${escapeHtml(paymentMethod)}</div>
                        <div style="font-size: 12px; font-weight: 700; color: ${String(paymentStatus).toLowerCase() === "paid" ? "#059669" : "#EA580C"}; text-transform: uppercase; margin-top: 3px;">${escapeHtml(paymentStatus)}</div>
                        ${transactionId ? `<div style="font-size: 11px; font-family: 'Courier New', monospace; color: #6b7280; word-break: break-all; margin-top: 4px;">${escapeHtml(transactionId)}</div>` : ""}
                        ${instruction ? `<div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #4b5563;"><strong>Note:</strong> ${escapeHtml(instruction)}</div>` : ""}
                      </td>
                    </tr>
                  </table>

                  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 20px;">
                    <thead>
                      <tr>
                        <th style="padding-bottom: 8px; border-bottom: 1.5px solid #111827; text-align: left; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #6b7280;">Item</th>
                        <th style="padding-bottom: 8px; border-bottom: 1.5px solid #111827; text-align: center; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #6b7280;">Qty</th>
                        <th style="padding-bottom: 8px; border-bottom: 1.5px solid #111827; text-align: right; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #6b7280;">Price</th>
                        <th style="padding-bottom: 8px; border-bottom: 1.5px solid #111827; text-align: right; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #6b7280;">Total</th>
                      </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                  </table>

                  <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 13px; margin-bottom: 24px;">
                    <tr>
                      <td width="55%"></td>
                      <td width="45%">
                        <table width="100%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td style="padding: 3px 0; color: #6b7280;">Subtotal</td>
                            <td style="padding: 3px 0; text-align: right; color: #111827;">${formatAmount(computedSubtotal)}</td>
                          </tr>
                          <tr>
                            <td style="padding: 3px 0; color: #6b7280;">Shipping</td>
                            <td style="padding: 3px 0; text-align: right; color: #111827;">${shippingCost > 0 ? formatAmount(shippingCost) : "Free"}</td>
                          </tr>
                          ${discount > 0 ? `
                          <tr>
                            <td style="padding: 3px 0; color: #6b7280;">Discount</td>
                            <td style="padding: 3px 0; text-align: right; color: #059669;">-${formatAmount(discount)}</td>
                          </tr>
                          ` : ""}
                          <tr>
                            <td style="padding: 10px 0 0 0; border-top: 1px solid #111827; font-weight: 700;">Total</td>
                            <td style="padding: 10px 0 0 0; border-top: 1px solid #111827; text-align: right; font-size: 16px; font-weight: 800; color: #EA580C;">${formatAmount(totalPrice)}</td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>

                  <table cellpadding="0" cellspacing="0">
                    <tr>
                      ${email ? `<td style="padding-right: 10px;"><a href="mailto:${escapeHtml(email)}" style="display: inline-block; background-color: #EF7426; color: #ffffff; text-decoration: none; font-size: 12.5px; font-weight: 700; padding: 10px 18px; border-radius: 6px;">Email Customer</a></td>` : ""}
                      ${contact ? `<td><a href="tel:${escapeHtml(contact)}" style="display: inline-block; background-color: #ffffff; color: #111827; text-decoration: none; font-size: 12.5px; font-weight: 600; padding: 9px 18px; border: 1px solid #d1d5db; border-radius: 6px;">Call Customer</a></td>` : ""}
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding: 16px 32px; background-color: #fafafa; border-top: 1px solid #e5e7eb; font-size: 11px; color: #6b7280;">
                  Automated order notification from Orvella &middot; &copy; ${new Date().getFullYear()}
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
