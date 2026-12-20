"use client";
import { useEffect, useState } from "react";
import { toCsv } from "@/lib/csv";
import { Button } from "./Ui";

const KEY = "lg-orders-password";

/** Private: lists the orders placed on the site and downloads them for Excel. */
export default function OrdersView() {
  const [password, setPassword] = useState("");
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async (pw) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders/list", { headers: { "x-orders-password": pw }, cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "The orders couldn't be loaded.");
      setOrders(data.orders);
      try { sessionStorage.setItem(KEY, pw); } catch {}
    } catch (e) {
      setError(e.message);
      setOrders(null);
    }
    setBusy(false);
  };
  useEffect(() => {
    let saved = "";
    try { saved = sessionStorage.getItem(KEY) || ""; } catch {}
    if (saved) { setPassword(saved); load(saved); }
  }, []);

  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv(orders)], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `loria-glamor-orders-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="section min-h-[70svh]">
      <p className="label mb-3 text-soft">Private</p>
      <h1 className="display mb-8 text-hero">Orders</h1>
      {orders === null ? (
        <form onSubmit={(e) => { e.preventDefault(); load(password); }} className="grid max-w-sm gap-5">
          <label className="display grid text-2xl tracking-normal">
            Password
            <input type="password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-[50px] border-b border-wine bg-transparent px-0.5 font-body text-lg focus:border-b-3 focus:border-gem focus:outline-0" />
          </label>
          {error && <p role="alert" className="font-medium text-alert">{error}</p>}
          <Button type="submit">{busy ? "Opening…" : "Open orders"}</Button>
        </form>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <p id="order-count">{orders.length} {orders.length === 1 ? "order" : "orders"}, newest first</p>
            {orders.length > 0 && <Button type="button" onClick={download}>Download for Excel</Button>}
            <button type="button" onClick={() => load(password)} className="min-h-11 underline underline-offset-4">{busy ? "Refreshing…" : "Refresh"}</button>
          </div>
          <ul className="grid gap-3">
            {orders.map((o) => (
              <li key={o.order} data-order className="grid gap-x-8 gap-y-2 border border-line bg-paper p-5 md:grid-cols-[10rem_1fr_1fr_auto]">
                <div><p className="font-medium">{o.order}</p><p className="text-sm text-soft">{o.placed}</p></div>
                <div><p>{o.name}</p><p className="text-sm text-soft">{o.number}</p><p className="text-sm text-soft">{o.location}</p></div>
                <div><p className="text-sm">{o.items}</p><p className="text-sm text-soft">{o.payment}</p></div>
                <p className="text-lg tabular-nums md:text-right">{o.total}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
