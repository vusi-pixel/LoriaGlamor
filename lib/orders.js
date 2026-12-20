// Where orders are kept. On Netlify: Netlify Blobs. On this computer: orders.csv in the project folder.
import { appendFile, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { csvLine, ORDER_FIELDS } from "./csv";
import { splitRow } from "./store";

// Not part of the site bundle: orders are written next to the project while it runs.
const FILE = process.env.ORDERS_FILE || path.join(/* turbopackIgnore: true */ process.cwd(), "orders.csv");
const onNetlify = () => Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || (process.env.SITE_ID && process.env.DEPLOY_ID));
const blobs = async () => (await import("@netlify/blobs")).getStore({ name: "orders", consistency: "strong" });

const toBlobs = async (row) => (await blobs()).setJSON(`${Date.now()}-${row.order}`, row);
const toFile = async (row) => {
  const fresh = await stat(FILE).then(() => false, () => true);
  await appendFile(FILE, (fresh ? "\uFEFF" + ORDER_FIELDS.join(",") + "\r\n" : "") + csvLine(row) + "\r\n", "utf8");
};

export async function saveOrder(row) {
  if (onNetlify()) return toBlobs(row);
  try {
    await toFile(row);
  } catch (e) {
    // a host without a writable disk: fall back to Netlify Blobs if it is there
    if (!["EROFS", "EACCES", "EPERM"].includes(e.code)) throw e;
    await toBlobs(row);
  }
}

/** Newest first, at most 500. */
export async function listOrders() {
  if (onNetlify()) {
    const store = await blobs();
    const { blobs: found } = await store.list();
    const keys = found.map((b) => b.key).sort().reverse().slice(0, 500);
    return (await Promise.all(keys.map((k) => store.get(k, { type: "json" })))).filter(Boolean);
  }
  const text = await readFile(FILE, "utf8").catch(() => "");
  const rows = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((r) => r.trim()).slice(1);
  return rows.map((r) => Object.fromEntries(splitRow(r, ",").map((v, i) => [ORDER_FIELDS[i], v.replace(/^'(?=[=+\-@])/, "")]))).reverse().slice(0, 500);
}
