// Server only: joins the catalogue with prices.csv.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { CATEGORIES, COLLECTIONS, PRODUCTS } from "./catalog";

export const splitRow = (row, sep) =>
  [...row.matchAll(new RegExp(`(?:^|${sep})(?:"((?:[^"]|"")*)"|([^${sep}]*))`, "g"))].map((m) =>
    (m[1]?.replaceAll('""', '"') ?? m[2] ?? "").trim(),
  );

const readPrices = async () => {
  const text = (await readFile(path.join(process.cwd(), "prices.csv"), "utf8")).replace(/^\uFEFF/, "");
  const [first, ...rows] = text.split(/\r?\n/).filter((r) => r.trim());
  const sep = first.includes(";") ? ";" : ","; // Excel uses ; in some countries
  const keys = splitRow(first, sep).map((k) => k.toLowerCase());
  const prices = new Map();
  const bad = [];
  for (const row of rows) {
    const cells = splitRow(row, sep);
    const r = Object.fromEntries(keys.map((k, i) => [k, cells[i] ?? ""]));
    if (!r.id) continue;
    const price = Number(r.price.replace(/[^\d.]/g, "") || NaN);
    if (!Number.isFinite(price)) bad.push(r.id);
    prices.set(r.id, { price, temp: /^y/i.test(r.placeholder), show: /^y/i.test(r.show) });
  }
  // Stopping here keeps the last good prices on the site instead of showing a wrong one.
  if (bad.length) throw new Error(`prices.csv: check the price for ${bad.join(", ")}`);
  return prices;
};

export const getItems = cache(async () => {
  const prices = await readPrices();
  return PRODUCTS.filter((p) => prices.get(p.id)?.show).map((p) => {
    const { price, temp } = prices.get(p.id);
    return { ...p, price, temp };
  });
});

export const getItem = async (id) => (await getItems()).find((p) => p.id === id);
export const getCategory = (id) => CATEGORIES.find((c) => c.id === id);
export const getCollection = (id) => COLLECTIONS.find((c) => c.id === id);
