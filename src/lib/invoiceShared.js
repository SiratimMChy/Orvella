export const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const getCurrencySymbol = (currency = "BDT") =>
  currency.toUpperCase() === "BDT" ? "৳" : `${currency.toUpperCase()} `;

export const formatInvoiceAmount = (amount, currency = "BDT") => {
  const num = Number(amount) || 0;
  return `${getCurrencySymbol(currency)}${num.toLocaleString("en-US", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatInvoiceDate = (dateInput, includeTime = false) => {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (includeTime) {
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const renderInvoiceRows = (items = [], currency = "BDT") =>
  (Array.isArray(items) ? items : [])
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
          <td style="padding: 13px 0; border-bottom: 1px solid #e5e7eb; vertical-align: top;">
            <div style="font-size: 13.5px; font-weight: 600; color: #111827; line-height: 1.4;">${escapeHtml(item.title || "Orvella Product")}</div>
            ${variants ? `<div style="font-size: 12px; color: #6b7280; margin-top: 2px;">${variants}</div>` : ""}
            ${refId ? `<div style="font-size: 11px; color: #9ca3af; font-family: 'Courier New', monospace; margin-top: 2px;">REF ${escapeHtml(refId)}</div>` : ""}
          </td>
          <td style="padding: 13px 8px; border-bottom: 1px solid #e5e7eb; text-align: center; font-size: 13px; color: #374151; vertical-align: top;">${qty}</td>
          <td style="padding: 13px 8px; border-bottom: 1px solid #e5e7eb; text-align: right; font-size: 13px; color: #374151; vertical-align: top; white-space: nowrap;">${formatInvoiceAmount(price, currency)}</td>
          <td style="padding: 13px 0; border-bottom: 1px solid #e5e7eb; text-align: right; font-size: 13.5px; font-weight: 600; color: #111827; vertical-align: top; white-space: nowrap;">${formatInvoiceAmount(price * qty, currency)}</td>
        </tr>
      `;
    })
    .join("");
