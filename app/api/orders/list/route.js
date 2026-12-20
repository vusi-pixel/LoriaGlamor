// The orders, for the private orders page. Needs the ORDERS_PASSWORD set on the host.
import { createHash, timingSafeEqual } from "node:crypto";
import { listOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";
const hash = (s) => createHash("sha256").update(s).digest();

export async function GET(request) {
  const want = process.env.ORDERS_PASSWORD;
  if (!want) return Response.json({ error: "The orders page is locked until ORDERS_PASSWORD is set. On this computer, orders are in orders.csv." }, { status: 403 });
  const got = request.headers.get("x-orders-password") ?? "";
  if (!timingSafeEqual(hash(got), hash(want))) {
    await new Promise((r) => setTimeout(r, 700)); // slows down guessing
    return Response.json({ error: "That password isn't right." }, { status: 401 });
  }
  return Response.json({ orders: await listOrders() }, { headers: { "Cache-Control": "no-store" } });
}
