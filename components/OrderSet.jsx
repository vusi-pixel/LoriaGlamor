"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { art, money, tint } from "@/lib/helpers";
import { calm, gsap, useGSAP } from "@/lib/gsap";
import { downloadReceipt } from "@/lib/receipt";
import BagArt from "./BagArt";
import { Arrow, ArrowLink } from "./Ui";

const SPARKS = 18;

/** Shown once an order is placed: every piece drops into the bag, the bag is sealed, and the order is set. */
export default function OrderSet({ order }) {
  const root = useRef(null);
  const [receipt, setReceipt] = useState(""); // "", busy, saved or failed
  const items = order.lines.reduce((t, l) => t + l.qty, 0);
  const pay = order.payment;

  useGSAP(
    () => {
      root.current.querySelector("h1").focus({ preventScroll: true });
      const flies = gsap.utils.toArray("[data-fly]", root.current);
      if (calm()) {
        gsap.set(flies, { autoAlpha: 0 });
        return gsap.set(["[data-seal]", "[data-rays]"], { autoAlpha: 1 });
      }
      const tl = gsap.timeline({ delay: 0.1 });
      tl.from("[data-glow]", { scale: 0.3, autoAlpha: 0, duration: 1.6, ease: "power2.out" })
        .from("[data-body]", { y: -90, rotation: -6, opacity: 0, duration: 1, ease: "bounce.out" }, 0)
        .fromTo("[data-handle]", { rotation: -30 }, { rotation: 0, transformOrigin: "50% 100%", duration: 1.4, ease: "elastic.out(1,.3)" }, 0.35);
      flies.forEach((f, i) => {
        const at = 0.85 + i * 0.24;
        tl.fromTo(f, { y: -320, x: gsap.utils.random(-80, 80), rotation: gsap.utils.random(-45, 45), autoAlpha: 1 }, { y: 36, x: 0, rotation: 0, duration: 0.6, ease: "power2.in" }, at)
          .to("[data-body]", { scaleY: 0.95, scaleX: 1.03, transformOrigin: "50% 100%", duration: 0.1, yoyo: true, repeat: 1, ease: "power1.out" }, at + 0.55)
          .set(f, { autoAlpha: 0 }, at + 0.62);
      });
      tl.fromTo("[data-seal]", { autoAlpha: 0, scale: 0, rotation: -40 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2.2)" }, "+=0.2")
        .fromTo("[data-check]", { strokeDashoffset: 30 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, "<0.4")
        .fromTo("[data-ring]", { scale: 1, autoAlpha: 1 }, { scale: 3.4, autoAlpha: 0, duration: 1.1, ease: "power2.out" }, "<")
        .fromTo(
          "[data-spark]",
          { x: 0, y: 0, scale: 0, autoAlpha: 1 },
          { x: (i) => Math.cos((i / SPARKS) * Math.PI * 2) * gsap.utils.random(80, 150), y: (i) => Math.sin((i / SPARKS) * Math.PI * 2) * gsap.utils.random(80, 150), scale: 1, autoAlpha: 0, rotation: 135, duration: 1.3, ease: "power3.out" },
          "<",
        )
        .fromTo("[data-rays]", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1.6, ease: "power2.out" }, "<")
        .fromTo("[data-words] > *", { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.09, ease: "power3.out" }, "<0.1");
    },
    { scope: root },
  );

  const save = async () => {
    if (receipt === "busy") return;
    setReceipt("busy");
    try {
      await downloadReceipt(order);
      setReceipt("saved");
    } catch {
      setReceipt("failed");
    }
  };
  const paying = pay.method === "card" ? `${pay.card.brand} •••• ${pay.card.last4}` : pay.network;

  return (
    <section ref={root} id="order-set" className="relative isolate grid min-h-[calc(100svh-64px)] place-items-center overflow-hidden bg-wine px-(--pad) pt-24 pb-20 text-center text-cream md:min-h-[calc(100svh-76px)]">
      <span aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_25%,#800f23,transparent_65%)]" />
      <div className="grid justify-items-center">
        <div className="relative">
          <span data-glow aria-hidden className="absolute top-[62%] left-1/2 size-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#ffe9c430,transparent_60%)]" />
          <span data-rays aria-hidden className="invisible absolute top-[62%] left-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2">
            <span className="block size-full rounded-full motion-safe:animate-[spin_60s_linear_infinite] bg-[repeating-conic-gradient(#d9a55a26_0_4deg,transparent_4deg_18deg)] [mask:radial-gradient(circle,#000_15%,transparent_65%)]" />
          </span>
          <BagArt lines={order.lines.slice(0, 5)} tone="light" className="mx-auto">
            <span data-ring className="invisible absolute top-[96px] left-1/2 z-30 -ml-[34px] size-[68px] rounded-full border-2 border-gold" />
            {Array.from({ length: SPARKS }, (_, i) => (
              <span key={i} data-spark className={`invisible absolute top-[130px] left-1/2 z-30 -mt-1 -ml-1 size-2 rotate-45 ${i % 3 ? "bg-gold" : "bg-cream"}`} />
            ))}
          </BagArt>
        </div>
        <div data-words data-reveal="each" className="relative mt-4 grid max-w-4xl justify-items-center gap-4">
          <p className="label text-gold">Order {order.id}</p>
          <h1 tabIndex={-1} className="display text-hero outline-0">Your order is set</h1>
          <p className="max-w-xl text-lg text-cream/80">We have received your order. Thank you for shopping with us.</p>
          <dl className="mt-3 grid w-full max-w-2xl divide-cream/15 border-y border-cream/15 text-left max-sm:divide-y sm:grid-cols-[1.3fr_1fr_.8fr] sm:divide-x">
            <div className="grid gap-2 p-4">
              <dt className="label text-gold">Pieces</dt>
              <dd className="flex items-center gap-3">
                <span className="flex -space-x-3">
                  {order.lines.slice(0, 4).map((l) => (
                    <span key={`${l.id}-${l.size}-${l.colour}`} className="relative block h-12 w-9 overflow-hidden rounded-[2px] ring-2 ring-wine" style={{ background: tint(l.item, l.colour) }}>
                      <Image src={art(l.item, l.colour).src} alt="" fill sizes="36px" className="object-cover" />
                    </span>
                  ))}
                </span>
                {items} {items === 1 ? "item" : "items"}
              </dd>
            </div>
            <div className="grid gap-2 p-4"><dt className="label text-gold">Paying by</dt><dd>{paying}</dd></div>
            <div className="grid gap-2 p-4"><dt className="label text-gold">Total</dt><dd className="font-display text-[32px] leading-none tabular-nums">{money(order.total)}</dd></div>
          </dl>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Link href="/shop" className="inline-flex min-h-[54px] items-center justify-between gap-7 rounded-[3px] bg-cream px-[22px] text-[13px] font-medium tracking-[.09em] text-wine uppercase transition-colors duration-300 hover:bg-gold">
              Continue shopping<Arrow className="size-[13px]" />
            </Link>
            <button type="button" id="receipt" onClick={save} aria-busy={receipt === "busy" || undefined} className="group inline-flex min-h-[54px] items-center gap-3 rounded-[3px] border border-cream/40 px-[22px] text-[13px] font-medium tracking-[.09em] text-cream uppercase transition duration-300 hover:border-gold hover:bg-cream/5">
              {receipt === "busy" ? (
                <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-cream/25 border-t-gold" />
              ) : (
                <svg aria-hidden viewBox="0 0 20 20" className="size-4 fill-none stroke-gold stroke-[1.7] transition-transform duration-300 group-hover:translate-y-0.5">
                  {receipt === "saved" ? <path d="M4.5 10.5l3.6 3.6 7.4-8" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M10 3v10m-4-4 4 4 4-4M4 16.5h12" strokeLinecap="round" strokeLinejoin="round" />}
                </svg>
              )}
              {{ busy: "Preparing receipt…", saved: "Receipt downloaded", failed: "Try the receipt again" }[receipt] ?? "Download receipt"}
            </button>
            <ArrowLink href="/" className="text-cream">Back to home</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
