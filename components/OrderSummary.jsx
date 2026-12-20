"use client";
import { useRef } from "react";
import { money } from "@/lib/helpers";
import { calm, gsap, useGSAP } from "@/lib/gsap";
import BagArt from "./BagArt";
import BagLine from "./BagLine";
import { Price } from "./Ui";

const centre = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/** The order, told as a bag: the pieces rise out of it and settle into the list. */
export default function OrderSummary({ bag, total, count, tempPrices }) {
  const root = useRef(null);
  const sum = useRef(null);

  useGSAP(
    (_, contextSafe) => {
      const q = gsap.utils.selector(root);
      const flies = q("[data-fly]");
      const thumbs = q("[data-line] [data-thumb]").slice(0, flies.length);
      if (calm()) return;
      const k = flies.length;
      const land = contextSafe(() =>
        flies.forEach((f, i) => {
          const a = centre(f);
          const b = centre(thumbs[i]);
          gsap.set(f, { zIndex: 30 });
          gsap.to(f, {
            x: `+=${b.x - a.x}`, y: `+=${b.y - a.y}`, rotation: 0,
            scaleX: thumbs[i].offsetWidth / f.offsetWidth, scaleY: thumbs[i].offsetHeight / f.offsetHeight,
            duration: 0.75, delay: i * 0.08, ease: "power3.inOut",
            onComplete: () => { gsap.set(thumbs[i], { opacity: 1 }); gsap.set(f, { autoAlpha: 0 }); },
          });
        }),
      );
      gsap.set(thumbs, { opacity: 0 });
      const n = { v: 0 };
      const tl = gsap.timeline({ delay: 0.15 });
      tl.from("[data-body]", { y: -80, rotation: -7, opacity: 0, duration: 1, ease: "bounce.out" })
        .fromTo("[data-handle]", { rotation: -30 }, { rotation: 0, transformOrigin: "50% 100%", duration: 1.5, ease: "elastic.out(1,.3)" }, 0.4)
        .from(q("[data-line] [data-words]"), { x: 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }, 1.15)
        .from("[data-total]", { y: 14, opacity: 0, duration: 0.6, ease: "power3.out" }, 1.3)
        .to(n, { v: total, duration: 1.1, ease: "power2.out", onUpdate: () => (sum.current.textContent = money(Math.round(n.v))), onComplete: () => (sum.current.textContent = money(total)) }, 1.3);
      flies.forEach((f, i) => {
        const m = i - (k - 1) / 2;
        tl.fromTo(f, { y: 30, autoAlpha: 0 }, { y: -96 + Math.abs(m) * 12, x: m * 46, rotation: m * 11, autoAlpha: 1, duration: 0.65, ease: "back.out(1.6)" }, 0.6 + i * 0.1);
      });
      tl.add(land, "+=0.15");
    },
    { scope: root },
  );

  return (
    <aside ref={root} id="summary" className="order-first md:sticky md:top-24 md:order-none">
      <BagArt lines={bag.slice(0, 5)} className="z-10 mx-auto" />
      <h2 className="display mt-2 mb-[18px] flex items-baseline justify-between text-title">Your order<span className="font-body text-sm tracking-normal text-soft">{count} {count === 1 ? "item" : "items"}</span></h2>
      {bag.map((l) => <BagLine key={`${l.id}-${l.size}-${l.colour}`} line={l} />)}
      <div data-total>
        <p className="flex justify-between border-t border-wine pt-4 text-[22px]"><span>Total</span><Price><span ref={sum}>{money(total)}</span></Price></p>
        {tempPrices && <p className="mt-2.5 text-sm text-soft">Prices shown are placeholders.</p>}
      </div>
    </aside>
  );
}
