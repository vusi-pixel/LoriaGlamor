"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { art, lineText, money, tint } from "@/lib/helpers";
import { afterSplash, calm, gsap, useGSAP } from "@/lib/gsap";
import BagArt from "./BagArt";

const centre = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};
const wide = () => window.matchMedia("(min-width: 768px)").matches;
const PROMISES = [
  ["M5 9h10v8H5zM7 9V6.5a3 3 0 0 1 6 0V9", "Nothing is charged on this site"],
  ["M3 10.5l4.2 4.2L17 5", "We confirm stock before you pay"],
  ["M2.5 6h15v9h-15zM2.5 9h15", "Secure card link or mobile money request"],
];

function Line({ line }) {
  const { item, colour, qty } = line;
  return (
    <div data-line className="grid grid-cols-[60px_1fr] items-center gap-4 border-t border-cream/12 py-3.5">
      <div data-thumb className="relative h-20 overflow-hidden rounded-[3px]" style={{ background: tint(item, colour) }}>
        <Image src={art(item, colour).src} alt="" fill sizes="60px" className="object-cover" />
      </div>
      <div data-words className="min-w-0">
        <p className="flex justify-between gap-3"><span className="font-medium">{item.name}</span><span className="whitespace-nowrap tabular-nums">{money(item.price * qty)}</span></p>
        <p className="text-sm text-cream/65">{lineText(line)} × {qty}</p>
      </div>
    </div>
  );
}

/** The order on a wine panel, told as a bag: the pieces rise out of it and settle into the list. */
export default function OrderSummary({ bag, total, count, tempPrices, delay = 0.15 }) {
  const root = useRef(null);
  const body = useRef(null);
  const [open, setOpen] = useState(false);
  const items = `${count} ${count === 1 ? "item" : "items"}`;

  const { contextSafe } = useGSAP(
    (_, contextSafe) => {
      if (calm()) return;
      const q = gsap.utils.selector(root);
      const counters = q("[data-count]");
      const n = { v: 0 };
      const tick = () => counters.forEach((c) => (c.textContent = money(Math.round(n.v))));
      const end = () => counters.forEach((c) => (c.textContent = money(total)));

      if (!wide()) {
        gsap.set(q("[data-mini]"), { autoAlpha: 0 });
        return afterSplash(contextSafe(() => {
          gsap.timeline({ delay })
            .fromTo(q("[data-mini]"), { y: 18, scale: 0.6, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.6, stagger: 0.09, ease: "back.out(2)" })
            .to(n, { v: total, duration: 1, ease: "power2.out", onUpdate: tick, onComplete: end }, 0.1);
        }));
      }

      const flies = q("[data-fly]");
      const thumbs = q("[data-line] [data-thumb]").slice(0, flies.length);
      const k = flies.length;
      gsap.set(thumbs, { opacity: 0 });
      gsap.set([q("[data-body]"), q("[data-line] [data-words]"), q("[data-total]")], { autoAlpha: 0 });
      const land = contextSafe(() =>
        flies.forEach((f, i) => {
          const a = centre(f);
          const b = centre(thumbs[i]);
          gsap.set(f, { zIndex: 30 });
          gsap.to(f, {
            x: `+=${b.x - a.x}`, y: `+=${b.y - a.y}`, rotation: 0,
            scaleX: thumbs[i].offsetWidth / f.offsetWidth, scaleY: thumbs[i].offsetHeight / f.offsetHeight,
            duration: 0.8, delay: i * 0.08, ease: "expo.inOut",
            onComplete: () => { gsap.set(thumbs[i], { opacity: 1 }); gsap.set(f, { autoAlpha: 0 }); },
          });
        }),
      );
      return afterSplash(contextSafe(() => {
        const tl = gsap.timeline({ delay });
        tl.fromTo("[data-body]", { y: -90, rotation: -7, autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, duration: 1, ease: "bounce.out" })
          .fromTo("[data-glow]", { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.4, ease: "power2.out" }, 0.2)
          .fromTo("[data-handle]", { rotation: -30 }, { rotation: 0, transformOrigin: "50% 100%", duration: 1.5, ease: "elastic.out(1,.3)" }, 0.4)
          .fromTo(q("[data-line] [data-words]"), { x: 30, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: "power3.out" }, 1.15)
          .fromTo("[data-total]", { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out" }, 1.3)
          .to(n, { v: total, duration: 1.2, ease: "power2.out", onUpdate: tick, onComplete: end }, 1.3);
        flies.forEach((f, i) => {
          const m = i - (k - 1) / 2;
          tl.fromTo(f, { y: 30, autoAlpha: 0 }, { y: -96 + Math.abs(m) * 12, x: m * 46, rotation: m * 11, autoAlpha: 1, duration: 0.65, ease: "back.out(1.6)" }, 0.6 + i * 0.1);
        });
        tl.add(land, "+=0.15");
      }));
    },
    { scope: root },
  );

  // Phones: the summary folds away under a bar, and opens with its lines sliding in.
  useGSAP(
    () => {
      if (!open || calm()) return;
      gsap.fromTo(body.current, { height: 0 }, { height: "auto", duration: 0.65, ease: "expo.inOut" });
      gsap.fromTo(gsap.utils.toArray("[data-line], [data-total]", body.current), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.06, delay: 0.15, ease: "power3.out" });
    },
    { dependencies: [open], scope: root },
  );
  const toggle = contextSafe(() => {
    if (!open) return setOpen(true);
    if (calm()) return setOpen(false);
    gsap.to(body.current, { height: 0, duration: 0.5, ease: "expo.inOut", onComplete: () => { setOpen(false); gsap.set(body.current, { clearProps: "height" }); } });
  });

  return (
    <aside ref={root} id="summary" aria-label="Order summary" className="relative bg-wine text-cream md:col-start-2 md:row-start-1">
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,#7a0f22,transparent_60%)]" />
      <button type="button" onClick={toggle} aria-expanded={open} aria-controls="summary-body" className="relative flex w-full items-center gap-3.5 px-(--pad) py-3.5 md:hidden">
        <span className="flex -space-x-3">
          {bag.slice(0, 3).map((l) => (
            <span key={`${l.id}-${l.size}-${l.colour}`} data-mini className="relative block h-12 w-9 overflow-hidden rounded-[2px] ring-2 ring-wine" style={{ background: tint(l.item, l.colour) }}>
              <Image src={art(l.item, l.colour).src} alt="" fill sizes="36px" className="object-cover" />
            </span>
          ))}
        </span>
        <span className="grid text-left leading-tight">
          <span className="label text-gold">Order summary</span>
          <span className="text-sm text-cream/75">{items} · {open ? "Hide" : "Show"}</span>
        </span>
        <span className="ml-auto flex items-center gap-2.5">
          <span data-count className="font-display text-[27px] leading-none tabular-nums">{money(total)}</span>
          <svg aria-hidden viewBox="0 0 12 12" className={`size-3 fill-none stroke-cream stroke-[1.6] transition-transform duration-500 ease-soft ${open ? "rotate-180" : ""}`}><path d="M2 4.5l4 4 4-4" /></svg>
        </span>
      </button>

      <div id="summary-body" ref={body} className={`${open ? "" : "max-md:hidden"} relative max-md:overflow-hidden md:sticky md:top-[76px] md:max-h-[calc(100svh-76px)] md:overflow-y-auto md:[scrollbar-color:#ffffff30_transparent] md:[scrollbar-width:thin]`}>
        <div className="mx-auto max-w-[520px] px-(--pad) pb-8 md:px-[clamp(28px,4vw,60px)] md:pt-[clamp(26px,3.4vw,48px)] md:pb-12">
          <p className="label hidden justify-between text-gold md:flex">Order summary<span className="text-cream/70">{items}</span></p>
          <div className="relative hidden justify-items-center md:grid">
            <span data-glow aria-hidden className="absolute top-[38%] left-1/2 size-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#ffe9c41f,transparent_62%)]" />
            <BagArt lines={bag.slice(0, 5)} tone="light" className="z-10 -mt-8" />
          </div>
          <div className="md:mt-4">{bag.map((l) => <Line key={`${l.id}-${l.size}-${l.colour}`} line={l} />)}</div>
          <div data-total className="border-t border-cream/25 pt-4">
            <p className="flex justify-between text-cream/75"><span>Subtotal</span><span className="tabular-nums">{money(total)}</span></p>
            <p className="mt-1.5 flex justify-between gap-4 text-cream/75"><span>Delivery</span><span className="text-right">Arranged with you</span></p>
            <p className="mt-4 flex items-end justify-between border-t border-gold/40 pt-4">
              <span className="label text-gold">Total</span>
              <span data-count className="font-display text-[44px] leading-none tabular-nums">{money(total)}</span>
            </p>
            {tempPrices && <p className="mt-2 text-right text-[13px] text-cream/55">Prices shown are placeholders.</p>}
            <ul className="mt-7 grid gap-2.5 rounded-[4px] border border-cream/12 bg-[#2a0006]/40 p-4 text-[13.5px] text-cream/80">
              {PROMISES.map(([d, t]) => (
                <li key={t} className="flex items-center gap-3">
                  <svg aria-hidden viewBox="0 0 20 20" className="size-4 shrink-0 fill-none stroke-gold stroke-[1.6]"><path d={d} strokeLinejoin="round" strokeLinecap="round" /></svg>{t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </aside>
  );
}
