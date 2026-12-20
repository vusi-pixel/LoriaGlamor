// Receives an order from the checkout and stores it (see lib/orders.js).
// Prices and totals are worked out here from prices.csv, never taken from the browser.
import { randomInt } from "node:crypto";
import { lineText, money, SIZES } from "@/lib/helpers";
import { SETTINGS } from "@/lib/settings";
import { saveOrder } from "@/lib/orders";
import { getItems } from "@/lib/store";

const text = (v, max) => (typeof v === "string" && v.trim() && v.trim().length <= max ? v.trim() : null);
const digits = (v) => (v ?? "").replace(/\D/g, "").length;
const no = (error) => Response.json({ error }, { status: 400 });

export async function POST(request) {
  let o;
  try {
    o = await request.json();
  } catch {
    return no("That order couldn't be read.");
  }
  // The checkout has a field people never see. Anything that fills it in is a bot: say thanks, keep nothing.
  if (o?.website) return Response.json({ id: "LG-THANKS", total: 0 });
  const name = text(o?.name, 120);
  const location = text(o?.location, 300);
  const number = text(o?.number, 40);
  if (!name || !location || !number || digits(number) < 7) return no("Some of your details are missing.");

  const pay = o.payment ?? {};
  let payment;
  if (pay.method === "card") {
    // The checkout sends only the card's brand and last four digits; anything else it might carry is ignored.
    const brand = pay.card?.brand;
    const last4 = pay.card?.last4;
    if (!SETTINGS.cardBrands.includes(brand) || typeof last4 !== "string" || !/^\d{4}$/.test(last4)) return no("Check your card details.");
    payment = `Card: ${brand} •••• ${last4}, send a secure payment link`;
  } else if (pay.method === "momo" && SETTINGS.mobileMoney.includes(pay.network) && text(pay.momo, 40) && digits(pay.momo) >= 7)
    payment = `Mobile money: ${pay.network}, ${pay.momo.trim()}`;
  else return no("Choose how you'd like to pay.");

  const items = await getItems();
  if (!Array.isArray(o.lines) || !o.lines.length || o.lines.length > 50) return no("Your bag is empty.");
  const lines = [];
  for (const l of o.lines) {
    const item = items.find((p) => p.id === l?.id);
    const wear = item && item.cat !== "jewellery";
    const ok = item && Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= 20 && item.colours.includes(l.colour) && (wear ? SIZES.includes(l.size) : !l.size);
    if (!ok) return no("Something in your bag has changed. Please check it and try again.");
    lines.push({ ...l, item });
  }
  const total = lines.reduce((t, l) => t + l.item.price * l.qty, 0);
  const id = `LG-${Date.now().toString(36).slice(-4).toUpperCase()}${randomInt(36 ** 2).toString(36).padStart(2, "0").toUpperCase()}`;
  const row = {
    order: id, placed: new Date().toISOString().slice(0, 16).replace("T", " "), name, location, number, payment,
    items: lines.map((l) => `${l.qty} x ${l.item.name} (${lineText(l)})`).join("; "), total: money(total),
  };

  try {
    await saveOrder(row);
  } catch (e) {
    console.error(`Order ${id} could not be saved:`, e.message);
    return Response.json({ error: "We couldn't place your order just now. Please try again in a moment." }, { status: 503 });
  }
  console.log(`New order ${id}: ${name}, ${money(total)}, ${payment}`);
  return Response.json({ id, total });
}
