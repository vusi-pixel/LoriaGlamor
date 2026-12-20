"use client";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef } from "react";
import { CATEGORIES, COLOURS } from "@/lib/catalog";
import { plural } from "@/lib/helpers";
import { calm, Flip, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import ProductGrid from "./ProductGrid";
import { NO_FILTERS, useStore } from "./Store";
import { Button } from "./Ui";

const SORTS = {
  up: (a, b) => a.price - b.price,
  down: (a, b) => b.price - a.price,
  az: (a, b) => a.name.localeCompare(b.name),
};
const field = "h-11 max-w-none flex-[1_1_30%] border-b border-transparent bg-transparent text-base focus:border-gem md:max-w-44 md:flex-initial";

export default function ShopView({ category }) {
  const { items, filters, setFilters, wantSearch, setWantSearch } = useStore();
  const grid = useRef(null);
  const before = useRef(null);
  const search = useRef(null);
  const base = useMemo(() => items.filter((p) => !category || p.cat === category), [items, category]);
  const colours = Object.keys(COLOURS).filter((c) => base.some((p) => p.colours.includes(c)));
  const occasions = [...new Set(items.flatMap((p) => p.occasion))];
  const colour = colours.includes(filters.colour) ? filters.colour : "";

  const list = useMemo(() => {
    const words = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const found = base.filter((p) => {
      const text = [p.name, p.type, p.pattern, p.text, ...p.colours, ...p.occasion, ...p.details].join(" ").toLowerCase();
      return (!colour || p.colours.includes(colour)) && (!filters.occasion || p.occasion.includes(filters.occasion)) && words.every((w) => text.includes(w));
    });
    return SORTS[filters.sort] ? found.sort(SORTS[filters.sort]) : found;
  }, [base, colour, filters]);
  const spoken = useDeferredValue(plural(list.length));

  // Note where the cards are, change the list, then let Flip carry them to their new places.
  const change = (next) => {
    if (grid.current && !calm()) before.current = Flip.getState(grid.current.children);
    setFilters({ ...filters, ...next });
  };
  useGSAP(
    () => {
      const state = before.current;
      before.current = null;
      const cards = grid.current ? [...grid.current.children] : [];
      if (!state || !cards.length) return;
      gsap.killTweensOf(cards);
      gsap.set(cards, { autoAlpha: 1, y: 0 });
      Flip.from(state, {
        targets: cards,
        duration: 0.65,
        ease: "power3.inOut",
        simple: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.15, ease: "power2.out", clearProps: "transform,opacity" }),
        onComplete: () => gsap.set(cards, { clearProps: "transform" }),
      });
      ScrollTrigger.refresh();
    },
    { dependencies: [list] },
  );
  useEffect(() => {
    if (!wantSearch) return;
    setWantSearch(false);
    search.current.focus({ preventScroll: true });
  }, [wantSearch, setWantSearch]);

  const pickers = [
    ["colour", "Colour", colour, [["", "Any colour"], ...colours.map((c) => [c, c])]],
    ["occasion", "Occasion", filters.occasion, [["", "Any occasion"], ...occasions.map((c) => [c, c])]],
    ["sort", "Sort", filters.sort, [["", "Featured"], ["up", "Price, low to high"], ["down", "Price, high to low"], ["az", "Name"]]],
  ];
  const tabs = [["/shop", "All", !category], ...CATEGORIES.map((c) => [`/shop/${c.id}`, c.name, c.id === category])];

  return (
    <>
      <div className="mx-(--pad) flex flex-wrap items-center gap-x-[26px] gap-y-1.5 border-y border-line py-1.5">
        <nav aria-label="Categories" className="flex shrink grow basis-full gap-[22px] overflow-x-auto [scrollbar-width:none] md:basis-[420px]">
          {tabs.map(([href, name, on]) => (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className="flex min-h-[46px] shrink-0 items-center text-soft aria-[current]:text-ink aria-[current]:shadow-[inset_0_-2px_0_var(--color-gem)]">{name}</Link>
          ))}
        </nav>
        <input ref={search} id="q" type="search" placeholder="Search" aria-label="Search" value={filters.q} onChange={(e) => change({ q: e.target.value })} className={field} />
        {pickers.map(([key, name, value, options]) => (
          <select key={key} id={`f-${key}`} aria-label={name} value={value} onChange={(e) => change({ [key]: e.target.value })} className={field}>
            {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        ))}
      </div>
      <p id="cnt" role="status" className="px-(--pad) pt-3.5 pb-[22px] text-soft">{spoken}</p>
      <div id="res" className="px-(--pad) pb-[clamp(50px,7vw,100px)]">
        {list.length ? <ProductGrid items={list} prefer={colour} gridRef={grid} /> : (
          <div className="pt-7 pb-16"><p className="mb-4">Nothing matches those filters.</p><Button type="button" id="clr" onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button></div>
        )}
      </div>
    </>
  );
}
