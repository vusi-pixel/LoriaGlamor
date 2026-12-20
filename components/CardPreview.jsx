"use client";
import Image from "next/image";
import { useRef } from "react";
import { brandOf, cardSlots, onlyDigits } from "@/lib/card";
import { calm, gsap, useGSAP } from "@/lib/gsap";

// Each card brand gets its own finish, all from the house palette.
const FINISH = {
  "": ["#7d0d20", "#2a0006"],
  Visa: ["#4b1663", "#16051f"],
  Mastercard: ["#3e0b13", "#0b0203"],
  "American Express": ["#0f4a47", "#03191a"],
  Verve: ["#8f1427", "#360008"],
};
const EXPIRY = "MM/YY";
const dim = "opacity-50";
const Letters = ({ text }) =>
  [...text].map((c, i) => <span key={i + c} className="digit-in">{c === " " ? "\u00a0" : c}</span>);

/**
 * The card the customer is typing in, mirrored live. Decoration only (hidden from screen readers,
 * which read the fields themselves). Nothing here is stored or sent.
 */
export default function CardPreview({ number, name, expiry, focus, ready }) {
  const wrap = useRef(null);
  const busy = useRef(true);
  const digits = onlyDigits(number);
  const brand = brandOf(digits).name;
  const slots = cardSlots(digits);

  // It turns over from its back as it arrives.
  const { contextSafe } = useGSAP(
    () => {
      if (calm()) return void (busy.current = false);
      gsap.timeline({ onComplete: () => (busy.current = false) })
        .from(wrap.current, { autoAlpha: 0, duration: 0.4 })
        .fromTo("[data-card3d]", { rotationY: -180, rotationX: 12, y: 40 }, { rotationY: 0, rotationX: 0, y: 0, duration: 1.4, ease: "expo.out" }, 0)
        .from("[data-cardface] [data-in]", { y: 12, autoAlpha: 0, duration: 0.6, stagger: 0.06, ease: "power3.out" }, 0.55);
    },
    { scope: wrap },
  );

  // A new finish for each brand.
  useGSAP(
    () => {
      const [c1, c2] = FINISH[brand] ?? FINISH[""];
      gsap.to("[data-cardface]", { "--c1": c1, "--c2": c2, duration: calm() ? 0 : 0.9, ease: "power2.inOut" });
    },
    { dependencies: [brand], scope: wrap },
  );

  // A gold frame glides to whatever is being typed.
  useGSAP(
    () => {
      const frame = wrap.current.querySelector("[data-frame]");
      const spot = focus && wrap.current.querySelector(`[data-region="${focus}"]`);
      if (!spot) return void gsap.to(frame, { autoAlpha: 0, scale: 1.04, duration: calm() ? 0 : 0.3, ease: "power2.out", overwrite: "auto" });
      const box = { x: spot.offsetLeft - 9, y: spot.offsetTop - 7, width: spot.offsetWidth + 18, height: spot.offsetHeight + 14 };
      const shown = getComputedStyle(frame).visibility !== "hidden";
      if (calm()) gsap.set(frame, { ...box, autoAlpha: 1, scale: 1, overwrite: "auto" });
      else if (shown) gsap.to(frame, { ...box, autoAlpha: 1, scale: 1, duration: 0.55, ease: "power3.inOut", overwrite: "auto" });
      else gsap.fromTo(frame, { ...box, autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power3.out", overwrite: "auto" });
    },
    { dependencies: [focus, slots.length], scope: wrap },
  );

  // Once everything is in: light runs across the card, it lifts, and a gold seal appears.
  useGSAP(
    () => {
      const seal = wrap.current.querySelector("[data-ready]");
      if (!ready) return void gsap.to(seal, { autoAlpha: 0, scale: 0.6, duration: 0.25, overwrite: true });
      if (calm()) return void gsap.set(seal, { autoAlpha: 1, scale: 1 });
      gsap.timeline()
        .fromTo("[data-sweep]", { xPercent: 0 }, { xPercent: 420, duration: 1.2, ease: "power2.inOut" })
        .to("[data-card3d]", { y: -10, scale: 1.025, duration: 0.4, yoyo: true, repeat: 1, ease: "power2.out" }, 0)
        .fromTo(seal, { autoAlpha: 0, scale: 0, rotation: -40 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2.4)", overwrite: true }, 0.3)
        .fromTo("[data-ready] path", { strokeDashoffset: 20 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, 0.6);
    },
    { dependencies: [ready], scope: wrap },
  );

  const tilt = contextSafe((e) => {
    if (busy.current || calm() || e.pointerType !== "mouse") return;
    const r = wrap.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to("[data-card3d]", { rotationY: x * 22, rotationX: -y * 18, duration: 0.6, ease: "power2.out", overwrite: "auto" });
    gsap.to("[data-shine]", { xPercent: x * 80, yPercent: y * 80, opacity: 1, duration: 0.6, overwrite: "auto" });
  });
  const rest = contextSafe(() => {
    if (busy.current) return;
    gsap.to("[data-card3d]", { rotationY: 0, rotationX: 0, duration: 1, ease: "elastic.out(1,.45)", overwrite: "auto" });
    gsap.to("[data-shine]", { xPercent: 0, yPercent: 0, opacity: 0.55, duration: 1, overwrite: "auto" });
  });

  const face = "absolute inset-0 overflow-hidden rounded-[18px] backface-hidden";
  return (
    <div ref={wrap} onPointerMove={tilt} onPointerLeave={rest} aria-hidden className="@container w-full max-w-[400px] perspective-[1200px]">
      <div data-card3d className="relative aspect-[1.586] transform-3d">
        {/* back */}
        <div className={`${face} bg-linear-150 from-[#5a0716] to-[#1c0004] text-cream`} style={{ transform: "rotateY(180deg)" }}>
          <span className="absolute inset-x-0 top-[13%] h-[18%] bg-[#0c0103]" />
          <span className="absolute top-[42%] left-[7%] flex h-[15%] w-[62%] items-center rounded-sm bg-blush px-3 font-display text-[6cqw] text-wine">Loria Glamor</span>
          <Image src="/brand/gem.png" alt="" width={140} height={98} className="absolute right-[8%] bottom-[12%] h-auto w-[13%] opacity-80" />
          <span className="absolute bottom-[12%] left-[7%] max-w-[62%] text-[2.9cqw] leading-snug text-cream/70">Shown for your eyes only. These details stay on this device.</span>
        </div>

        {/* front */}
        <div data-cardface className={`${face} text-cream shadow-[0_30px_50px_-22px_#2a0006d0]`} style={{ "--c1": FINISH[""][0], "--c2": FINISH[""][1], background: "linear-gradient(135deg, var(--c1), var(--c2))" }}>
          <span className="absolute inset-0 bg-[repeating-linear-gradient(115deg,#ffffff07_0_2px,transparent_2px_9px)]" />
          <span className="absolute -right-[8%] -bottom-[18%] size-[70%] rounded-full border-[14px] border-white/[.04]" />
          <span className="absolute -right-[22%] -bottom-[34%] size-[95%] rounded-full border border-gold/15" />
          <span className="absolute inset-[6px] rounded-[14px] border border-gold/25" />
          <span data-shine className="absolute -inset-1/2 bg-[radial-gradient(circle_at_center,#ffffff38,transparent_40%)] opacity-55" />
          <span data-sweep className="absolute -inset-y-1/4 -left-[45%] w-[30%] rotate-[18deg] bg-linear-to-r from-transparent via-[#fff6dd70] to-transparent" />

          <Image data-in src="/brand/wordmark.png" alt="" width={1305} height={250} className="absolute top-[11%] left-[7%] h-auto w-[34%]" />
          <span data-in key={brand} className="brand-in absolute top-[11%] right-[7%] text-[3.6cqw] font-semibold tracking-[.16em] text-cream/90 uppercase italic">{brand}</span>

          <span data-in className="absolute top-[34%] left-[7%] h-[15.5%] w-[12.5%] overflow-hidden rounded-[5px] bg-linear-135 from-[#f8dfa8] via-gold to-[#a8742f] shadow-[inset_0_0_0_1px_#7a4f1a55]">
            <svg viewBox="0 0 40 30" className="size-full fill-none stroke-[#7a4f1a] stroke-[.9] opacity-70"><path d="M0 10h13M0 20h13M27 10h13M27 20h13M13 0v30M27 0v30M13 15h14" /></svg>
          </span>
          <svg data-in viewBox="0 0 24 24" className="absolute top-[36%] left-[23%] w-[6.5%] fill-none stroke-cream/80 stroke-[1.6]"><path d="M8 7.5a6 6 0 0 1 0 9M12 5a10 10 0 0 1 0 14M16 2.5a14 14 0 0 1 0 19" strokeLinecap="round" /></svg>

          <p data-in data-region="ccnum" className="absolute top-[55%] left-[7%] flex text-[5.4cqw] leading-none font-medium tabular-nums">
            {slots.map((s, i) => (
              <span key={s.ch ? `d${i}${s.ch}` : `b${i}`} className={`inline-block w-[.64em] text-center ${s.gap ? "ml-[.5em]" : ""} ${s.ch ? "digit-in" : dim}`}>{s.ch || "•"}</span>
            ))}
          </p>

          <div data-in data-region="ccname" className="absolute bottom-[10%] left-[7%] w-[58%]">
            <span className="block text-[2.5cqw] tracking-[.14em] text-cream/60 uppercase">Card holder</span>
            <span className="block overflow-hidden text-[3.9cqw] font-medium tracking-[.08em] whitespace-nowrap uppercase">{name.trim() ? <Letters text={name.slice(0, 26)} /> : <span className={dim}>Your name</span>}</span>
          </div>
          <div data-in data-region="ccexp" className="absolute right-[7%] bottom-[10%] w-[19%]">
            <span className="block text-[2.5cqw] tracking-[.14em] text-cream/60 uppercase">Expires</span>
            <span className="block text-[3.9cqw] font-medium tabular-nums">
              {[...EXPIRY].map((t, i) => (expiry[i] ? <span key={i + expiry[i]} className="digit-in">{expiry[i]}</span> : <span key={`p${i}`} className={dim}>{t}</span>))}
            </span>
          </div>

          <span data-frame className="invisible absolute top-0 left-0 rounded-md border border-gold shadow-[0_0_0_3px_#d9a55a22,inset_0_0_12px_#d9a55a33]" />
          <span data-ready className="invisible absolute top-[31%] right-[7%] grid size-[12%] place-items-center rounded-full border-2 border-cream bg-gold shadow-[0_6px_14px_-4px_#000a]">
            <svg viewBox="0 0 20 20" className="size-[60%] fill-none stroke-wine stroke-[2.6]"><path d="M4.5 10.5l3.6 3.6 7.4-8" strokeDasharray="20" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </div>
      </div>
    </div>
  );
}
