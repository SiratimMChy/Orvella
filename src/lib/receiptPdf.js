import {
  assemblePdfBuffer,
  escapePdfText,
  estimatePdfWidth,
  formatPdfMoney,
  wrapPdfText,
} from "./pdfPrimitives.js";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 48;
const CONTENT_W = PAGE_W - MARGIN * 2;
const RIGHT_X = PAGE_W - MARGIN;
const ORANGE = [0.937, 0.455, 0.149];
const DARK = [0.059, 0.067, 0.078];
const MUTED = [0.42, 0.45, 0.49];
const GREEN = [0.02, 0.59, 0.41];
const BORDER = [0.88, 0.89, 0.91];

export const generateReceiptPdf = ({
  orderId = "",
  orderDate,
  customerName = "",
  customerEmail = "",
  phone = "",
  shippingAddress = "",
  items = [],
  subtotal = 0,
  shippingCost = 0,
  discount = 0,
  totalPrice = 0,
  currency = "BDT",
  paymentMethod = "Cash on Delivery",
  paymentStatus = "Unpaid",
  transactionId = "",
}) => {
  const shortId = String(orderId).slice(-8).toUpperCase() || "ORDER";
  const dateLabel = (orderDate ? new Date(orderDate) : new Date()).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const pages = [];
  let cmds = [];
  let y = PAGE_H - MARGIN;
  const pushPage = () => { if (cmds.length) { pages.push(cmds.join("\n")); cmds = []; } y = PAGE_H - MARGIN; };

  const text = (str, x, yPos, { font = "F1", size = 10, color = DARK, align = "left" } = {}) => {
    const w = estimatePdfWidth(str, size, font === "F3");
    const drawX = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    cmds.push(`BT /${font} ${size} Tf ${color.join(" ")} rg 1 0 0 1 ${drawX.toFixed(2)} ${yPos.toFixed(2)} Tm (${escapePdfText(str)}) Tj ET`);
  };
  const rect = (x, yPos, w, h, color) =>
    cmds.push(`${color.join(" ")} rg ${x.toFixed(2)} ${yPos.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const line = (x1, y1, x2, y2, color = BORDER, width = 0.75) =>
    cmds.push(`${width} w ${color.join(" ")} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);

  const drawHeader = () => {
    rect(MARGIN, y - 22, CONTENT_W, 22, [0.973, 0.976, 0.98]);
    line(MARGIN, y, RIGHT_X, y);
    line(MARGIN, y - 22, RIGHT_X, y - 22);
    text("ITEM", MARGIN + 10, y - 14.5, { font: "F2", size: 8, color: MUTED });
    text("QTY", MARGIN + 305, y - 14.5, { font: "F2", size: 8, color: MUTED, align: "center" });
    text("UNIT PRICE", MARGIN + 405, y - 14.5, { font: "F2", size: 8, color: MUTED, align: "right" });
    text("AMOUNT", RIGHT_X - 10, y - 14.5, { font: "F2", size: 8, color: MUTED, align: "right" });
    y -= 22;
  };

  text("ORVELLA", MARGIN, y - 22, { font: "F2", size: 22 });
  text("Fashion & Lifestyle", MARGIN, y - 35, { size: 9, color: MUTED });
  text("OFFICIAL RECEIPT", RIGHT_X, y - 14, { font: "F2", size: 9, color: ORANGE, align: "right" });
  text(`#${shortId}`, RIGHT_X, y - 29, { font: "F3", size: 11, align: "right" });
  text(dateLabel, RIGHT_X, y - 42, { size: 8.5, color: MUTED, align: "right" });
  y -= 56;
  line(MARGIN, y, RIGHT_X, y, ORANGE, 1.5);
  y -= 26;

  const colR = MARGIN + 275;
  text("BILLED TO", MARGIN, y, { font: "F2", size: 7.5, color: MUTED });
  text("PAYMENT DETAILS", colR, y, { font: "F2", size: 7.5, color: MUTED });
  y -= 16;

  let lY = y;
  text(customerName || "Valued Customer", MARGIN, lY, { font: "F2", size: 10 });
  lY -= 14;
  if (customerEmail) { text(customerEmail, MARGIN, lY, { size: 9, color: MUTED }); lY -= 13; }
  if (phone) { text(phone, MARGIN, lY, { size: 9, color: MUTED }); lY -= 13; }
  if (shippingAddress) {
    for (const ln of wrapPdfText(shippingAddress, 42).slice(0, 3)) {
      text(ln, MARGIN, lY, { size: 9, color: MUTED }); lY -= 12.5;
    }
  }

  let rY = y;
  text(`Method:  ${paymentMethod}`, colR, rY, { size: 9.2 }); rY -= 13.5;
  text(`Status:  ${String(paymentStatus).toUpperCase()}`, colR, rY, {
    font: "F2", size: 9, color: String(paymentStatus).toLowerCase() === "paid" ? GREEN : ORANGE,
  });
  rY -= 13.5;
  if (transactionId) {
    for (const ln of wrapPdfText(`Ref: ${transactionId}`, 38).slice(0, 2)) {
      text(ln, colR, rY, { font: "F3", size: 7.5, color: MUTED }); rY -= 11;
    }
  }

  y = Math.min(lY, rY) - 20;
  drawHeader();

  (Array.isArray(items) ? items : []).forEach((item = {}, i) => {
    const titleLines = wrapPdfText(item.title || "Orvella Product", 44);
    const variant = [item.selectedColor && `Color: ${item.selectedColor}`, item.selectedSize && `Size: ${item.selectedSize}`].filter(Boolean).join("  |  ");
    const rowH = 16 + (titleLines.length - 1) * 12 + (variant ? 12 : 0) + 10;
    if (y - rowH < MARGIN + 120) {
      pushPage();
      text(`ORVELLA RECEIPT #${shortId} (continued)`, MARGIN, y - 12, { font: "F2", size: 9, color: MUTED });
      y -= 28;
      drawHeader();
    }
    if (i % 2 === 1) rect(MARGIN, y - rowH, CONTENT_W, rowH, [0.988, 0.988, 0.99]);
    let tY = y - 15;
    for (const ln of titleLines) { text(ln, MARGIN + 10, tY, { font: "F2", size: 9.2 }); tY -= 12; }
    if (variant) text(variant, MARGIN + 10, tY, { size: 8, color: MUTED });

    const qty = Number(item.quantity) || 1;
    const price = Number(item.price) || 0;
    text(String(qty), MARGIN + 305, y - 15, { size: 9.2, align: "center" });
    text(formatPdfMoney(price, currency), MARGIN + 405, y - 15, { size: 9.2, align: "right" });
    text(formatPdfMoney(price * qty, currency), RIGHT_X - 10, y - 15, { font: "F2", size: 9.2, align: "right" });
    y -= rowH;
    line(MARGIN, y, RIGHT_X, y, BORDER, 0.5);
  });

  y -= 22;
  const lblX = MARGIN + 290;
  text("Subtotal", lblX, y, { size: 9.5, color: MUTED });
  text(formatPdfMoney(subtotal, currency), RIGHT_X - 10, y, { size: 9.5, align: "right" }); y -= 16;
  text("Shipping", lblX, y, { size: 9.5, color: MUTED });
  text(shippingCost > 0 ? formatPdfMoney(shippingCost, currency) : "Free", RIGHT_X - 10, y, { size: 9.5, color: shippingCost > 0 ? DARK : GREEN, align: "right" }); y -= 16;
  if (discount > 0) {
    text("Discount", lblX, y, { size: 9.5, color: MUTED });
    text(`-${formatPdfMoney(discount, currency)}`, RIGHT_X - 10, y, { size: 9.5, color: GREEN, align: "right" }); y -= 16;
  }
  line(lblX, y + 6, RIGHT_X, y + 6, DARK, 1); y -= 10;
  text("TOTAL", lblX, y, { font: "F2", size: 11 });
  text(formatPdfMoney(totalPrice, currency), RIGHT_X - 10, y, { font: "F2", size: 13, color: ORANGE, align: "right" });

  const fY = MARGIN + 34;
  line(MARGIN, fY + 18, RIGHT_X, fY + 18);
  text("Thank you for shopping with Orvella.", MARGIN, fY, { font: "F2", size: 9 });
  text("For assistance, contact support@orvella.com  |  orvella-zeta.vercel.app", MARGIN, fY - 13, { size: 8, color: MUTED });
  text("7-day easy return policy", RIGHT_X, fY - 13, { size: 8, color: MUTED, align: "right" });

  pushPage();
  return assemblePdfBuffer(pages, PAGE_W, PAGE_H);
};
