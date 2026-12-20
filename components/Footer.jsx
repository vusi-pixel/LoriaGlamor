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
    <footer className="on-wine relative isolate overflow-hidden bg-[#2a0006] px-(--pad) pb-6">
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold/70 to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_115%,#5c0716,transparent_60%)]" />
      <div className="flex flex-wrap justify-between gap-x-16 gap-y-7 pt-[clamp(44px,5vw,76px)] pb-[clamp(40px,6vw,90px)]">
        <div className="grid gap-3"><p className="label flex items-center gap-2.5 text-gold"><span className="size-1.5 rotate-45 bg-gold" />Loria Glamor</p><p className="display max-w-[16ch] text-[clamp(1.8rem,2.8vw,2.6rem)]">Dresses, sets, tops, menswear and jewellery.</p></div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-14">
          {[...NAV, ...CATEGORIES.map((c) => [`/shop/${c.id}`, c.name])].map(([href, name]) => (
            <Link key={href} href={href} className="flex min-h-10 items-center text-soft underline-offset-4 transition-colors duration-300 hover:text-gold hover:underline">{name}</Link>
          ))}
        </nav>
      </div>
      <div ref={big}><div data-wide><Logo tone="light" sizes="100vw" /></div></div>
      <small className="mt-6 block border-t border-line pt-4 text-sm text-soft">
        {tempPrices ? "Prices shown are placeholders and will change." : "Loria Glamor"}
      </small>
    </footer>
  );
}
