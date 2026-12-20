"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const KEY = "loria-bag";
const MOST = 20;
export const NO_FILTERS = { q: "", colour: "", occasion: "", sort: "" };
const Store = createContext(null);
export const useStore = () => useContext(Store);

export function StoreProvider({ items, children }) {
  const byId = useMemo(() => new Map(items.map((p) => [p.id, p])), [items]);
  const [lines, setLines] = useState([]);
  const [ready, setReady] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [wantSearch, setWantSearch] = useState(false);
  const [said, say] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) setLines(saved.filter((l) => l?.qty > 0));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  const value = useMemo(() => {
    const bag = lines.filter((l) => byId.has(l.id)).map((l) => ({ ...l, item: byId.get(l.id) }));
    const same = (a, b) => a.id === b.id && a.size === b.size && a.colour === b.colour;
    const setQty = (line, qty) =>
      setLines((now) =>
        qty < 1 ? now.filter((l) => !same(l, line)) : now.map((l) => (same(l, line) ? { ...l, qty: Math.min(MOST, qty) } : l)),
      );
    const add = ({ id, size, colour, qty }) => {
      setLines((now) =>
        now.some((l) => same(l, { id, size, colour }))
          ? now.map((l) => (same(l, { id, size, colour }) ? { ...l, qty: Math.min(MOST, l.qty + qty) } : l))
          : [...now, { id, size, colour, qty }],
      );
      say(`${byId.get(id).name} added to your bag`);
    };
    return {
      items, byId, ready, bag, add, setQty, say, clear: () => setLines([]),
      pick: (ids) => ids.map((id) => byId.get(id)).filter(Boolean),
      count: bag.reduce((t, l) => t + l.qty, 0),
      total: bag.reduce((t, l) => t + l.item.price * l.qty, 0),
      tempPrices: items.some((p) => p.temp),
      bagOpen, setBagOpen, filters, setFilters, wantSearch, setWantSearch,
    };
  }, [items, byId, lines, ready, bagOpen, filters, wantSearch]);

  return (
    <Store value={value}>
      {children}
      <div role="status" className="sr-only">{said}</div>
    </Store>
  );
}
