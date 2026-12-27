const escapePdfText = (input) => {
  const normalized = String(input ?? "")
    .replace(/৳/g, "BDT ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "|")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return normalized
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
};

const wrapText = (text, maxChars) => {
  const clean = String(text ?? "")
    .replace(/৳/g, "BDT ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!clean) return [""];
  const words = clean.split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      current = word.length > maxChars ? word.slice(0, maxChars) : word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word.length > maxChars ? word.slice(0, maxChars) : word;
    }
  }
  if (current) lines.push(current);
  return lines;
};

const formatMoney = (amount, currency = "BDT") => {
  const num = Number(amount) || 0;
  return `${currency.toUpperCase()} ${num.toLocaleString("en-US", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};

const estimateWidth = (text, size, isMono = false) => {
  const str = String(text ?? "");
  return str.length * size * (isMono ? 0.6 : 0.52);
};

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
  // A4 page dimensions in PDF points
  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN = 48;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const RIGHT_X = PAGE_W - MARGIN;
  const shortId = String(orderId).slice(-8).toUpperCase() || "ORDER";
  const dateLabel = orderDate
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

  const pages = [];
  let cmds = [];
  let y = PAGE_H - MARGIN;

  const pushPage = () => {
    if (cmds.length > 0) {
      pages.push(cmds.join("\n"));
      cmds = [];
    }
    y = PAGE_H - MARGIN;
  };

  const drawText = (text, x, yPos, { font = "F1", size = 10, color = [0.06, 0.07, 0.08], align = "left" } = {}) => {
    const safe = escapePdfText(text);
    const isMono = font === "F3";
    let drawX = x;
    if (align === "right") {
      drawX = x - estimateWidth(text, size, isMono);
    } else if (align === "center") {
      drawX = x - estimateWidth(text, size, isMono) / 2;
    }
    cmds.push(
      `BT /${font} ${size} Tf ${color[0]} ${color[1]} ${color[2]} rg 1 0 0 1 ${drawX.toFixed(2)} ${yPos.toFixed(2)} Tm (${safe}) Tj ET`
    );
  };

  const drawRect = (x, yPos, w, h, color) => {
    cmds.push(
      `${color[0]} ${color[1]} ${color[2]} rg ${x.toFixed(2)} ${yPos.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`
    );
  };

  const drawLine = (x1, y1, x2, y2, color = [0.88, 0.89, 0.91], width = 0.75) => {
    cmds.push(
      `${width} w ${color[0]} ${color[1]} ${color[2]} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`
    );
  };

  const ORANGE = [0.937, 0.455, 0.149];
  const DARK = [0.059, 0.067, 0.078];
  const MUTED = [0.42, 0.45, 0.49];
  const LIGHT_BG = [0.973, 0.976, 0.98];
  const BORDER = [0.88, 0.89, 0.91];

  const drawTableHeader = () => {
    drawRect(MARGIN, y - 22, CONTENT_W, 22, LIGHT_BG);
    drawLine(MARGIN, y, RIGHT_X, y, BORDER, 0.75);
    drawLine(MARGIN, y - 22, RIGHT_X, y - 22, BORDER, 0.75);
    drawText("ITEM", MARGIN + 10, y - 14.5, { font: "F2", size: 8, color: MUTED });
    drawText("QTY", MARGIN + 305, y - 14.5, { font: "F2", size: 8, color: MUTED, align: "center" });
    drawText("UNIT PRICE", MARGIN + 405, y - 14.5, { font: "F2", size: 8, color: MUTED, align: "right" });
    drawText("AMOUNT", RIGHT_X - 10, y - 14.5, { font: "F2", size: 8, color: MUTED, align: "right" });
    y -= 22;
  };

  // Header
  drawText("ORVELLA", MARGIN, y - 22, { font: "F2", size: 22, color: DARK });
  drawText("Fashion & Lifestyle", MARGIN, y - 35, { font: "F1", size: 9, color: MUTED });

  drawText("OFFICIAL RECEIPT", RIGHT_X, y - 14, { font: "F2", size: 9, color: ORANGE, align: "right" });
  drawText(`#${shortId}`, RIGHT_X, y - 29, { font: "F3", size: 11, color: DARK, align: "right" });
  drawText(dateLabel, RIGHT_X, y - 42, { font: "F1", size: 8.5, color: MUTED, align: "right" });

  y -= 56;
  drawLine(MARGIN, y, RIGHT_X, y, ORANGE, 1.5);
  y -= 26;

  // Two-column billing & payment block
  const colRightX = MARGIN + 275;
  drawText("BILLED TO", MARGIN, y, { font: "F2", size: 7.5, color: MUTED });
  drawText("PAYMENT DETAILS", colRightX, y, { font: "F2", size: 7.5, color: MUTED });
  y -= 16;

  let leftY = y;
  drawText(customerName || "Valued Customer", MARGIN, leftY, { font: "F2", size: 10, color: DARK });
  leftY -= 14;
  if (customerEmail) {
    drawText(customerEmail, MARGIN, leftY, { font: "F1", size: 9, color: MUTED });
    leftY -= 13;
  }
  if (phone) {
    drawText(phone, MARGIN, leftY, { font: "F1", size: 9, color: MUTED });
    leftY -= 13;
  }
  if (shippingAddress) {
    const addrLines = wrapText(shippingAddress, 42);
    for (const line of addrLines.slice(0, 3)) {
      drawText(line, MARGIN, leftY, { font: "F1", size: 9, color: MUTED });
      leftY -= 12.5;
    }
  }

  let rightY = y;
  drawText(`Method:  ${paymentMethod}`, colRightX, rightY, { font: "F1", size: 9.2, color: DARK });
  rightY -= 13.5;
  drawText(`Status:  ${String(paymentStatus).toUpperCase()}`, colRightX, rightY, {
    font: "F2",
    size: 9,
    color: String(paymentStatus).toLowerCase() === "paid" ? [0.02, 0.59, 0.41] : ORANGE,
  });
  rightY -= 13.5;
  if (transactionId) {
    const txLines = wrapText(`Ref: ${transactionId}`, 38);
    for (const line of txLines.slice(0, 2)) {
      drawText(line, colRightX, rightY, { font: "F3", size: 7.5, color: MUTED });
      rightY -= 11;
    }
  }

  y = Math.min(leftY, rightY) - 20;

  // Items Table
  drawTableHeader();

  const safeItems = Array.isArray(items) ? items : [];
  for (let i = 0; i < safeItems.length; i++) {
    const item = safeItems[i] || {};
    const titleLines = wrapText(item.title || "Orvella Product", 44);
    const variantParts = [
      item.selectedColor ? `Color: ${item.selectedColor}` : "",
      item.selectedSize ? `Size: ${item.selectedSize}` : "",
    ].filter(Boolean);
    const variantText = variantParts.join("  |  ");
    const rowHeight = 16 + (titleLines.length - 1) * 12 + (variantText ? 12 : 0) + 10;

    if (y - rowHeight < MARGIN + 120) {
      pushPage();
      drawText(`ORVELLA RECEIPT #${shortId} (continued)`, MARGIN, y - 12, { font: "F2", size: 9, color: MUTED });
      y -= 28;
      drawTableHeader();
    }

    if (i % 2 === 1) {
      drawRect(MARGIN, y - rowHeight, CONTENT_W, rowHeight, [0.988, 0.988, 0.99]);
    }

    let textY = y - 15;
    for (const line of titleLines) {
      drawText(line, MARGIN + 10, textY, { font: "F2", size: 9.2, color: DARK });
      textY -= 12;
    }
    if (variantText) {
      drawText(variantText, MARGIN + 10, textY, { font: "F1", size: 8, color: MUTED });
    }

    const qty = Number(item.quantity) || 1;
    const price = Number(item.price) || 0;
    drawText(String(qty), MARGIN + 305, y - 15, { font: "F1", size: 9.2, color: DARK, align: "center" });
    drawText(formatMoney(price, currency), MARGIN + 405, y - 15, { font: "F1", size: 9.2, color: DARK, align: "right" });
    drawText(formatMoney(price * qty, currency), RIGHT_X - 10, y - 15, { font: "F2", size: 9.2, color: DARK, align: "right" });

    y -= rowHeight;
    drawLine(MARGIN, y, RIGHT_X, y, BORDER, 0.5);
  }

  // Totals block
  y -= 22;
  const labelX = MARGIN + 290;
  drawText("Subtotal", labelX, y, { font: "F1", size: 9.5, color: MUTED });
  drawText(formatMoney(subtotal, currency), RIGHT_X - 10, y, { font: "F1", size: 9.5, color: DARK, align: "right" });
  y -= 16;

  drawText("Shipping", labelX, y, { font: "F1", size: 9.5, color: MUTED });
  drawText(
    shippingCost > 0 ? formatMoney(shippingCost, currency) : "Free",
    RIGHT_X - 10,
    y,
    { font: "F1", size: 9.5, color: shippingCost > 0 ? DARK : [0.02, 0.59, 0.41], align: "right" }
  );
  y -= 16;

  if (discount > 0) {
    drawText("Discount", labelX, y, { font: "F1", size: 9.5, color: MUTED });
    drawText(`-${formatMoney(discount, currency)}`, RIGHT_X - 10, y, {
      font: "F1",
      size: 9.5,
      color: [0.02, 0.59, 0.41],
      align: "right",
    });
    y -= 16;
  }

  drawLine(labelX, y + 6, RIGHT_X, y + 6, DARK, 1);
  y -= 10;
  drawText("TOTAL", labelX, y, { font: "F2", size: 11, color: DARK });
  drawText(formatMoney(totalPrice, currency), RIGHT_X - 10, y, {
    font: "F2",
    size: 13,
    color: ORANGE,
    align: "right",
  });

  // Footer
  const footerY = MARGIN + 34;
  drawLine(MARGIN, footerY + 18, RIGHT_X, footerY + 18, BORDER, 0.75);
  drawText("Thank you for shopping with Orvella.", MARGIN, footerY, {
    font: "F2",
    size: 9,
    color: DARK,
  });
  drawText(
    "For assistance, contact support@orvella.com  |  orvella-zeta.vercel.app",
    MARGIN,
    footerY - 13,
    { font: "F1", size: 8, color: MUTED }
  );
  drawText("7-day easy return policy", RIGHT_X, footerY - 13, {
    font: "F1",
    size: 8,
    color: MUTED,
    align: "right",
  });

  pushPage();

  // Assemble PDF 1.4 objects with exact byte-offset xref table
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj("");
  const pagesId = addObj("");
  const fontF1Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const fontF2Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const fontF3Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>");

  const pageIds = [];
  for (const stream of pages) {
    const streamLen = Buffer.byteLength(stream, "utf8");
    const contentId = addObj(`<< /Length ${streamLen} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontF1Id} 0 R /F2 ${fontF2Id} 0 R /F3 ${fontF3Id} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

  const chunks = [Buffer.from("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n", "binary")];
  let offset = chunks[0].length;
  const offsets = [0];

  for (let i = 0; i < objects.length; i++) {
    offsets.push(offset);
    const chunk = Buffer.from(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`, "utf8");
    chunks.push(chunk);
    offset += chunk.length;
  }

  const xrefOffset = offset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, "utf8"));

  return Buffer.concat(chunks);
};
