"use client";
import Link from "next/link";
import { useRef } from "react";
import { CATEGORIES } from "@/lib/catalog";
import { calm, gsap, useGSAP } from "@/lib/gsap";
import { Logo, NAV } from "./Header";
import { useStore } from "./Store";

export default function Footer() {
  const { tempPrices } = useStore();
  const big = useRef(null);
  useGSAP(() => {
    if (calm()) return;
    // plays when the logo scrolls in, whatever page we are on by then
    const tl = gsap.timeline({ paused: true });
    tl.from("[data-wide]", { yPercent: 60, opacity: 0, duration: 1.2, ease: "power4.out" }).from("[data-gem]", { y: -70, rotation: -200, opacity: 0, duration: 1.1, ease: "bounce.out" }, 0.35);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && tl.play(), { threshold: 0.2 });
    io.observe(big.current);
    return () => io.disconnect();
  }, { scope: big });

  return (
    <footer className="overflow-hidden px-(--pad) pb-6">
      <div className="flex flex-wrap justify-between gap-x-16 gap-y-7 border-t border-line pt-9 pb-[clamp(40px,6vw,90px)]">
        <p>Dresses, sets, tops,<br />menswear and jewellery.</p>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-14">
          {[...NAV, ...CATEGORIES.map((c) => [`/shop/${c.id}`, c.name])].map(([href, name]) => (
            <Link key={href} href={href} className="flex min-h-10 items-center underline-offset-4 hover:underline">{name}</Link>
          ))}
        </nav>
      </div>
      <div ref={big}><div data-wide><Logo sizes="100vw" /></div></div>
      <small className="mt-6 block border-t border-line pt-4 text-sm text-soft">
        {tempPrices ? "Prices shown are placeholders and will change." : "Loria Glamor"}
      </small>
    </footer>
  );
}
