"use client";
import Image from "next/image";
import { useRef } from "react";
import { art, money, tint } from "@/lib/helpers";
import { calm, gsap, useGSAP } from "@/lib/gsap";
import BagArt from "./BagArt";
import { ArrowLink, Button } from "./Ui";

const SPARKS = 14;

/** Shown once an order is placed: every piece drops into the bag, the bag is sealed, and the order is set. */
export default function OrderSet({ order }) {
  const root = useRef(null);
  const items = order.lines.reduce((t, l) => t + l.qty, 0);

  useGSAP(
    () => {
      root.current.querySelector("h1").focus({ preventScroll: true });
      const flies = gsap.utils.toArray("[data-fly]", root.current);
      if (calm()) {
        gsap.set(flies, { autoAlpha: 0 });
        return gsap.set("[data-seal]", { autoAlpha: 1 });
      }
      const tl = gsap.timeline({ delay: 0.1 });
      tl.from("[data-body]", { y: -90, rotation: -6, opacity: 0, duration: 1, ease: "bounce.out" })
        .fromTo("[data-handle]", { rotation: -30 }, { rotation: 0, transformOrigin: "50% 100%", duration: 1.4, ease: "elastic.out(1,.3)" }, 0.35);
      flies.forEach((f, i) => {
        const at = 0.85 + i * 0.26;
        tl.fromTo(f, { y: -320, x: gsap.utils.random(-70, 70), rotation: gsap.utils.random(-45, 45), autoAlpha: 1 }, { y: 36, x: 0, rotation: 0, duration: 0.6, ease: "power2.in" }, at)
          .to("[data-body]", { scaleY: 0.95, scaleX: 1.03, transformOrigin: "50% 100%", duration: 0.1, yoyo: true, repeat: 1, ease: "power1.out" }, at + 0.55)
          .set(f, { autoAlpha: 0 }, at + 0.62);
      });
      tl.fromTo("[data-seal]", { autoAlpha: 0, scale: 0, rotation: -40 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2.2)" }, "+=0.2")
        .fromTo("[data-check]", { strokeDashoffset: 30 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, "<0.4")
        .fromTo(
          "[data-spark]",
          { x: 0, y: 0, scale: 0, autoAlpha: 1 },
          { x: (i) => Math.cos((i / SPARKS) * Math.PI * 2) * gsap.utils.random(70, 120), y: (i) => Math.sin((i / SPARKS) * Math.PI * 2) * gsap.utils.random(70, 120), scale: 1, autoAlpha: 0, rotation: 90, duration: 1.2, ease: "power3.out" },
          "<",
        )
        .fromTo("[data-words] > *", { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08, ease: "power3.out" }, "<0.1");
    },
    { scope: root },
  );

  const next =
    order.payment.method === "card"
      ? `We'll check your pieces are in stock, then send a secure card payment link to ${order.number}.`
      : `We'll check your pieces are in stock, then send a ${order.payment.network} payment request to ${order.payment.momo}. Approve it on your phone to pay.`;

  return (
    <section ref={root} id="order-set" className="grid min-h-[calc(100svh-76px)] place-items-center px-(--pad) pt-28 pb-20 text-center">
      <div className="grid justify-items-center">
        <BagArt lines={order.lines.slice(0, 5)} className="mx-auto">
          {Array.from({ length: SPARKS }, (_, i) => (
            <span key={i} data-spark className={`invisible absolute top-[130px] left-1/2 z-30 -mt-1 -ml-1 size-2 rotate-45 ${i % 3 ? "bg-gold" : "bg-gem"}`} />
          ))}
        </BagArt>
        <div data-words data-reveal="each" className="mt-4 grid max-w-4xl justify-items-center gap-4">
          <p className="label text-soft">Order {order.id}</p>
          <h1 tabIndex={-1} className="display text-hero outline-0">Your order is set</h1>
          <p className="max-w-xl text-soft">{next}</p>
          <div className="mt-2 flex items-center gap-4">
            <div className="flex -space-x-3">
              {order.lines.slice(0, 6).map((l) => (
                <span key={`${l.id}-${l.size}-${l.colour}`} className="relative block h-16 w-12 overflow-hidden ring-3 ring-cream" style={{ background: tint(l.item, l.colour) }}>
                  <Image src={art(l.item, l.colour).src} alt="" fill sizes="48px" className="object-cover" />
                </span>
              ))}
            </div>
            <p className="text-left"><span className="block">{items} {items === 1 ? "item" : "items"}</span><span className="text-soft tabular-nums">{money(order.total)}</span></p>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Button href="/shop">Continue shopping</Button>
            <ArrowLink href="/">Back to home</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
