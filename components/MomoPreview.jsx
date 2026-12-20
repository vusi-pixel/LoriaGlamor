"use client";
import Image from "next/image";
import { useRef } from "react";
import { money } from "@/lib/helpers";
import { calm, gsap, useGSAP } from "@/lib/gsap";

/** A phone showing the payment request the customer will get. Decoration only; nothing is sent from here. */
export default function MomoPreview({ network, momo, total }) {
  const wrap = useRef(null);

  useGSAP(
    () => {
      if (!calm()) gsap.from("[data-phone]", { y: 70, autoAlpha: 0, duration: 1, ease: "expo.out" });
    },
    { scope: wrap },
  );

  // A new network: the request drops in again and the phone buzzes.
  useGSAP(
    () => {
      if (!network || calm()) return;
      gsap.timeline()
        .fromTo("[data-note]", { y: -150, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.8, ease: "back.out(1.5)" })
        .fromTo("[data-phone]", { x: -3 }, { x: 0, duration: 0.5, ease: "elastic.out(1.4,.18)" }, 0.45);
    },
    { dependencies: [network], scope: wrap },
  );

  const number = momo.trim();
  return (
    <div ref={wrap} aria-hidden className="w-full max-w-[330px] overflow-hidden">
      <div data-phone className="relative h-[230px] rounded-t-[44px] border-[8px] border-b-0 border-[#1a0205] bg-linear-to-b from-wine-light via-wine to-[#2a0006] px-4 pt-3 text-cream shadow-[0_30px_50px_-20px_#2a0006aa]">
        <span className="absolute inset-0 rounded-t-[36px] bg-[radial-gradient(circle_at_70%_10%,#d9a55a2e,transparent_55%)]" />
        <span className="relative mx-auto block h-6 w-[92px] rounded-full bg-[#1a0205]" />
        <p className="relative mt-1 text-center font-display text-[44px] leading-none">9:41</p>
        <div data-note className={`relative mt-4 rounded-[18px] bg-cream/95 p-3 text-ink shadow-[0_12px_30px_-12px_#000c] ${network ? "" : "invisible"}`}>
          <p className="flex items-center gap-2 text-[11px] tracking-[.08em] text-soft uppercase">
            <span className="grid size-[22px] place-items-center rounded-md bg-wine"><Image src="/brand/gem.png" alt="" width={140} height={98} className="h-auto w-3.5" /></span>
            {network || "Mobile money"}<span className="ml-auto normal-case">now</span>
          </p>
          <p className="mt-1.5 text-[13.5px] leading-snug font-semibold">Payment request from Loria Glamor</p>
          <p className="text-[13px] leading-snug text-soft">
            {money(total)} to{" "}
            <span className="font-medium text-ink tabular-nums">{number ? [...number].map((c, i) => <span key={i + c} className="digit-in">{c === " " ? "\u00a0" : c}</span>) : "your number"}</span>
          </p>
          <p className="mt-2.5 grid grid-cols-2 gap-2 text-center text-[12px] font-medium">
            <span className="rounded-lg bg-blush py-1.5 text-wine">Decline</span>
            <span className="rounded-lg bg-wine py-1.5 text-cream">Approve</span>
          </p>
        </div>
      </div>
    </div>
  );
}
