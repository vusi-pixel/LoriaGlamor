import { CUTS, TINTS } from "./catalog";
import { SETTINGS } from "./settings";

const cuts = new Set(CUTS);
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export const money = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: SETTINGS.currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: n % 1 ? 2 : 0,
  }).format(n);
export const two = (n) => String(n).padStart(2, "0");
export const plural = (n) => `${n} ${n === 1 ? "piece" : "pieces"}`;

export const photo = (name) => `/products/${name}.webp`;
export const shotOf = (p, colour) => p.shots?.[colour] ?? p.images[0];
export const tint = (p, colour) => TINTS[colour ?? p.colours[0]] ?? "#f1e6dc";
/** The cut-out when there is one, otherwise the photo. */
export const art = (p, colour) => {
  const name = shotOf(p, colour);
  return cuts.has(name) ? { src: `/products/cut/${name}.webp`, cut: true } : { src: photo(name), cut: false };
};
/** What a product tile shows on its back when it turns. */
export const backOf = (p, colour) => {
  const name = shotOf(p, colour);
  const other = p.shots ? null : p.images.find((m) => m !== name);
  return other ? photo(other) : cuts.has(name) ? photo(name) : null;
};
/** Every picture for the product page, in order. */
export const viewsOf = (p, colour) => {
  const first = art(p, colour);
  const shot = shotOf(p, colour);
  const photos = [shot, ...p.images.filter((m) => m !== shot)].map((m) => ({ src: photo(m), cut: false }));
  return first.cut ? [first, ...photos] : photos;
};

export const inCollection = (items, c) =>
  items.filter((p) => (c.pick.cat ? p.cat === c.pick.cat : p.occasion.includes(c.pick.occasion)));

/** Four pieces that go with this one, without letting one category take over. */
export const relatedTo = (p, items) => {
  const score = (x) =>
    (x.cat === p.cat ? 1 : 2) +
    x.occasion.filter((o) => p.occasion.includes(o)).length +
    (x.cat === "jewellery" && p.cat !== "jewellery" ? 1 : 0) -
    ((p.cat === "men") !== (x.cat === "men") ? 4 : 0);
  const max = p.cat === "men" ? 4 : 2;
  const near = [];
  for (const x of items.filter((x) => x.id !== p.id).sort((a, b) => score(b) - score(a)))
    if (near.length < 4 && near.filter((y) => y.cat === x.cat).length < max) near.push(x);
  return near;
};

export const lineText = (l) => [l.colour, l.size && `Size ${l.size}`].filter(Boolean).join(", ");
