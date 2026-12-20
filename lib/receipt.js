// Draws an order receipt in the browser and saves it as a PDF. Nothing is sent anywhere.
import { art, lineText, money, tint } from "./helpers";

const W = 420; // page width in points (A5 is 420 × 595)
const M = 32; // margin
const S = 3; // pixels per point, for a sharp print
const C = { wine: "#47010b", cream: "#fffbf3", ink: "#2f0509", soft: "#7b5357", gold: "#d9a55a", line: "#47010b26" };

const load = (src) =>
  new Promise((done) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = src;
  });

/** Splits text into lines that fit `width`. */
function wrap(ctx, text, width) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > width) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws `img` to fill the box, cropping the overflow (like CSS object-fit: cover). */
function cover(ctx, img, x, y, w, h) {
  const k = Math.max(w / img.width, h / img.height);
  const sw = w / k;
  const sh = h / k;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

export function paymentText(p) {
  return p.method === "card" ? `Card · ${p.card.brand} •••• ${p.card.last4}` : `Mobile money · ${p.network}, ${p.momo}`;
}

/** The receipt as a canvas. */
export async function drawReceipt(order) {
  await document.fonts.ready;
  const display = getComputedStyle(document.querySelector("h1")).fontFamily;
  const body = getComputedStyle(document.body).fontFamily;
  const [word, gem, ...thumbs] = await Promise.all([load("/brand/wordmark.png"), load("/brand/gem.png"), ...order.lines.map((l) => load(art(l.item, l.colour).src))]);

  const tall = document.createElement("canvas");
  tall.width = W * S;
  tall.height = (900 + order.lines.length * 58) * S;
  const ctx = tall.getContext("2d");
  ctx.scale(S, S);
  ctx.textBaseline = "alphabetic";
  const font = (size, weight = 400, family = body) => (ctx.font = `${weight} ${size}px ${family}`);
  const text = (t, x, y, { size = 9.5, weight = 400, color = C.ink, align = "left", family = body, spacing = 0 } = {}) => {
    font(size, weight, family);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(t, x, y);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  };
  const label = (t, x, y, o = {}) => text(t.toUpperCase(), x, y, { size: 6.8, weight: 500, color: C.soft, spacing: 1.1, ...o });
  const rule = (y, color = C.line, h = 0.75) => { ctx.fillStyle = color; ctx.fillRect(M, y, W - 2 * M, h); };

  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, tall.height / S);

  // Header: the wine band with the logo, and the order number on the right.
  ctx.fillStyle = C.wine;
  ctx.fillRect(0, 0, W, 112);
  ctx.fillStyle = C.gold;
  ctx.fillRect(0, 112, W, 2.5);
  const ww = 150;
  if (word) ctx.drawImage(word, M, 46, ww, (ww * word.height) / word.width);
  if (gem) ctx.drawImage(gem, M + ww * 0.423, 46, ww * 0.1073, (ww * 0.1073 * gem.height) / gem.width);
  label("Receipt", W - M, 44, { color: C.gold, align: "right", size: 7.5 });
  text(order.id, W - M, 64, { size: 13, weight: 500, color: C.cream, align: "right" });
  text(order.placed, W - M, 80, { size: 8, color: "#fffbf3b0", align: "right" });
  label("Awaiting payment", W - M, 96, { color: C.gold, align: "right", size: 6.5 });

  // The thank-you.
  let y = 154;
  text("We have received your order.", M, y, { size: 22, family: display, color: C.wine });
  text("Thank you for shopping with us.", M, (y += 26), { size: 22, family: display, color: C.wine });

  // Who and how.
  y += 34;
  const half = (W - 2 * M) / 2;
  const fit = (t, width) => {
    font(9.5);
    let s = String(t);
    while (ctx.measureText(s).width > width && s.length > 4) s = `${s.slice(0, -2).trimEnd()}…`;
    return s;
  };
  label("Customer", M, y);
  text(fit(order.name, half - 12), M, y + 14);
  label("Phone", M + half, y);
  text(fit(order.number, half), M + half, y + 14);
  // Address and payment can be long: they get the full width and wrap.
  const block = (name, value) => {
    y += 36;
    label(name, M, y);
    font(9.5);
    const lines = wrap(ctx, value, W - 2 * M).slice(0, 6);
    lines.forEach((l, i) => text(l, M, y + 14 + i * 13));
    y += (lines.length - 1) * 13;
  };
  block("Deliver to", order.location);
  block("Payment", paymentText(order.payment));
  y += 44;

  // The pieces.
  label("Item", M, y);
  label("Qty", W - M - 92, y, { align: "right" });
  label("Amount", W - M, y, { align: "right" });
  rule((y += 8));
  order.lines.forEach((l, i) => {
    const top = y + 9;
    ctx.fillStyle = tint(l.item, l.colour);
    ctx.fillRect(M, top, 30, 40);
    if (thumbs[i]) { ctx.save(); ctx.beginPath(); ctx.rect(M, top, 30, 40); ctx.clip(); cover(ctx, thumbs[i], M, top, 30, 40); ctx.restore(); }
    font(9.5, 500);
    let name = l.item.name;
    while (ctx.measureText(name).width > W - 2 * M - 160 && name.length > 4) name = `${name.slice(0, -2).trimEnd()}…`;
    text(name, M + 42, top + 17, { weight: 500 });
    text(lineText(l), M + 42, top + 31, { size: 8, color: C.soft });
    text(String(l.qty), W - M - 92, top + 24, { align: "right" });
    text(money(l.item.price * l.qty), W - M, top + 24, { align: "right" });
    rule((y = top + 49));
  });

  // Totals.
  y += 22;
  text("Subtotal", M, y, { color: C.soft });
  text(money(order.total), W - M, y, { align: "right", color: C.soft });
  text("Delivery", M, (y += 16), { color: C.soft });
  text("Arranged with you", W - M, y, { align: "right", color: C.soft });
  rule((y += 14), C.gold, 1);
  label("Total", M, (y += 26), { color: C.wine, size: 8 });
  text(money(order.total), W - M, y + 2, { size: 24, family: display, color: C.wine, align: "right" });
  if (order.tempPrices) text("Prices shown are placeholders.", W - M, (y += 18), { size: 7.5, color: C.soft, align: "right" });

  // Footer.
  y += 34;
  rule(y);
  text("Loria Glamor", M, (y += 18), { size: 11, family: display, color: C.wine });
  text(window.location.host, W - M, y, { size: 8, color: C.soft, align: "right" });
  y += 22;

  // Trim the page to what was drawn.
  const page = document.createElement("canvas");
  page.width = W * S;
  page.height = Math.ceil(y * S);
  page.getContext("2d").drawImage(tall, 0, 0);
  return page;
}

/** A one-page PDF holding a single JPEG picture of the receipt. */
function pdf(jpeg, pxW, pxH) {
  const w = W.toFixed(2);
  const h = ((W * pxH) / pxW).toFixed(2);
  const enc = new TextEncoder();
  const parts = [];
  const at = [];
  let size = 0;
  const put = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); size += b.length; };
  const obj = (n, ...body) => { at[n] = size; put(`${n} 0 obj\n`); body.forEach(put); put("\nendobj\n"); };
  const draw = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
  put("%PDF-1.4\n");
  put(new Uint8Array([37, 226, 227, 207, 211, 10])); // marks the file as binary
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`, jpeg, "\nendstream");
  obj(5, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
  obj(6, "<< /Title (Loria Glamor receipt) /Producer (Loria Glamor) >>");
  const xref = size;
  put(`xref\n0 7\n0000000000 65535 f \n${at.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`);
  put(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}

/** Draws the receipt and downloads it as a PDF. */
export async function downloadReceipt(order) {
  const canvas = await drawReceipt(order);
  const jpeg = new Uint8Array(await (await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.92))).arrayBuffer());
  const url = URL.createObjectURL(pdf(jpeg, canvas.width, canvas.height));
  const a = document.createElement("a");
  a.href = url;
  a.download = `Loria-Glamor-receipt-${order.id}.pdf`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
