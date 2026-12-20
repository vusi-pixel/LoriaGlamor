// Card helpers for the checkout's card preview. These run only in the customer's browser:
// the full number never leaves it. Only the brand and last four digits go with the order.

export const BRANDS = [
  { name: "Visa", test: /^4/, lengths: [13, 16, 19], gaps: [4, 8, 12, 16] },
  { name: "Mastercard", test: /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d\d|27[01]\d|2720)/, lengths: [16], gaps: [4, 8, 12] },
  { name: "American Express", test: /^3[47]/, lengths: [15], gaps: [4, 10] },
  { name: "Verve", test: /^(506[01]|507[89]|6500)/, lengths: [16, 18, 19], gaps: [4, 8, 12, 16] },
];
const ANY = { name: "", lengths: [16], gaps: [4, 8, 12, 16] };

export const onlyDigits = (v) => (v ?? "").replace(/\D/g, "");
export const brandOf = (digits) => BRANDS.find((b) => b.test.test(digits)) ?? ANY;
export const maxDigits = (digits) => (brandOf(digits).name ? Math.max(...brandOf(digits).lengths) : 19);

/** "4242424242424242" → "4242 4242 4242 4242" (Amex: 4 6 5). */
export function formatNumber(digits) {
  const { gaps } = brandOf(digits);
  let out = "";
  [...digits].forEach((d, i) => (out += (gaps.includes(i) ? " " : "") + d));
  return out;
}

/** The slots shown on the card: typed digits, then dots for the ones still to come. */
export function cardSlots(digits) {
  const brand = brandOf(digits);
  const length = Math.max(brand.name === "American Express" ? 15 : 16, digits.length);
  return Array.from({ length }, (_, i) => ({ ch: digits[i] ?? "", gap: i > 0 && brand.gaps.includes(i) }));
}

export function luhn(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return digits.length > 0 && sum % 10 === 0;
}

/** "0428" or "428" → "04/28". */
export function formatExpiry(value) {
  const full = String(value).match(/^\s*(\d{1,2})\s*\/\s*(\d{4})\s*$/); // browser autofill can give "4 / 2028"
  let d = full ? full[1].padStart(2, "0") + full[2].slice(2) : onlyDigits(value).slice(0, 4);
  if (/^[2-9]/.test(d)) d = `0${d}`.slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

/** Problems with what's been typed, keyed by field. Empty when the card is ready. */
export function cardProblems({ number, name, expiry }, accepted, now = new Date()) {
  const p = {};
  const digits = onlyDigits(number);
  const brand = brandOf(digits);
  if (!digits) p.ccnum = "Add your card number.";
  else if (brand.name && !accepted.includes(brand.name)) p.ccnum = `We take ${accepted.join(" and ")} cards.`;
  else if (!brand.lengths.includes(digits.length) || !luhn(digits)) p.ccnum = "Check your card number.";
  if (!name.trim()) p.ccname = "Add the name on your card.";
  const [mm, yy] = expiry.split("/").map(Number);
  if (!/^\d\d\/\d\d$/.test(expiry) || mm < 1 || mm > 12) p.ccexp = "Add the expiry date as MM/YY.";
  else {
    const end = new Date(2000 + yy, mm, 1); // the first day after the card's last month
    if (end <= now) p.ccexp = "This card has expired.";
    else if (yy + 2000 > now.getFullYear() + 20) p.ccexp = "Check the expiry date.";
  }
  return p;
}
