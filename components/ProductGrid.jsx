"use client";
import { useRef } from "react";
import { calm, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import ProductCard from "./ProductCard";
import { useStore } from "./Store";

export const GRID = "grid grid-cols-2 gap-x-[clamp(10px,1.5vw,22px)] gap-y-[clamp(28px,3vw,46px)] md:grid-cols-3 lg:grid-cols-4";

/** Cards rise in row by row as they scroll into view. `row` keeps a set of four tidy on tablets. */
export default function ProductGrid({ ids, items, prefer, row, gridRef }) {
  const { pick } = useStore();
  const own = useRef(null);
  const ref = gridRef ?? own;
  const list = items ?? pick(ids);

  useGSAP(() => {
    const cards = [...ref.current.children];
    if (calm() || !cards.length) return;
    gsap.set(cards, { y: 44 });
    ScrollTrigger.batch(cards, {
      start: "top 96%",
      once: true,
      onEnter: (b) => gsap.to(b, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08, ease: "power3.out", clearProps: "transform" }),
    });
  });

  return (
    <div ref={ref} data-reveal="each" className={`${GRID} ${row ? "md:max-lg:[&>:nth-child(4)]:hidden" : ""}`}>
      {list.map((p, i) => <ProductCard key={p.id} item={p} index={i} prefer={prefer} />)}
    </div>
  );
}
