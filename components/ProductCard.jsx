"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COLOURS } from "@/lib/catalog";
import { takeOff } from "@/lib/flight";
import { art, backOf, money, tint, two } from "@/lib/helpers";
import { calm, gsap, useGSAP } from "@/lib/gsap";
import { Price } from "./Ui";

const SIZES = "(min-width: 1024px) 23vw, (min-width: 768px) 31vw, 47vw";
const Dot = ({ colour, on }) => (
  <i style={{ background: COLOURS[colour] }} className={`size-[13px] rounded-full ring-1 outline-1 outline-offset-3 ring-[#2a050938] transition-[outline-color] ring-inset ${on ? "outline-[#47010b88]" : "outline-transparent in-[button:hover]:outline-[#47010b88]"}`} />
);

/** A cut-out on a soft tint, turning over to show the photo. */
export default function ProductCard({ item: p, index, prefer }) {
  const [picked, setPicked] = useState(null);
  const tile = useRef(null);
  const first = useRef(true);
  useEffect(() => setPicked(null), [prefer]);
  const colour = picked ?? (p.colours.includes(prefer) ? prefer : p.colours[0]);
  const front = art(p, colour);
  const back = backOf(p, colour);
  const face = "object-cover backface-hidden";

  useGSAP(
    () => {
      if (!first.current && !calm()) gsap.fromTo("[data-flip]", { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out", clearProps: "all" });
      first.current = false;
    },
    { dependencies: [colour], scope: tile },
  );

  return (
    <article data-card data-id={p.id} data-flip-id={p.id} className="group relative">
      <div ref={tile} className="relative aspect-3/4 overflow-hidden perspective-[1400px] transition-colors duration-500" style={{ background: tint(p, colour) }}>
        <span className={`absolute top-2 left-2.5 z-2 text-xs tracking-wider transition-colors md:top-[11px] md:left-3.5 ${front.cut ? "group-hover:text-white group-hover:text-shadow-[0_0_6px_#000a]" : "text-white text-shadow-[0_0_6px_#000a]"}`}>{two(index + 1)}</span>
        <div data-flip className="absolute inset-0">
          <div className={`absolute inset-0 transition-transform duration-[850ms] ease-soft transform-3d ${back ? "group-hover:rotate-y-180" : "group-hover:scale-[1.045]"}`}>
            <Image src={front.src} alt={p.name} fill sizes={SIZES} className={face} style={{ objectPosition: p.pos }} />
            {back && <Image src={back} alt="" fill sizes={SIZES} className={`${face} rotate-y-180`} style={{ objectPosition: p.pos }} />}
          </div>
        </div>
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-2 hidden translate-y-full items-center justify-between bg-[#47010b]/90 px-4 py-3 text-[11px] tracking-[.14em] text-cream uppercase transition-transform duration-500 ease-soft pointer-fine:flex group-hover:translate-y-0">View piece<span className="size-1.5 rotate-45 bg-gold" /></span>
      </div>
      <div className="pt-[11px] md:flex md:justify-between md:gap-3">
        <h3 className="text-[15px] leading-snug font-medium">
          <Link href={`/product/${p.id}${colour === p.colours[0] ? "" : `?c=${encodeURIComponent(colour)}`}`} onClick={() => takeOff(p.id, tile.current)} className="after:absolute after:inset-0 after:z-3">{p.name}</Link>
        </h3>
        <Price className="text-soft">{money(p.price)}</Price>
      </div>
      <div className="relative z-4 -ml-2 flex min-h-[34px] w-max max-w-full flex-wrap">
        {p.colours.length > 1
          ? p.colours.map((c) => (
              <button key={c} type="button" aria-label={`${p.name} in ${c}`} aria-pressed={c === colour} onClick={() => setPicked(c)} className="grid h-[34px] w-[30px] place-items-center"><Dot colour={c} on={c === colour} /></button>
            ))
          : <span role="img" aria-label={p.colours[0]} className="grid h-[34px] w-[30px] place-items-center"><Dot colour={p.colours[0]} on /></span>}
      </div>
    </article>
  );
}
