"use client";
import Image from "next/image";
import { useRef } from "react";
import { calm, gsap, useGSAP } from "@/lib/gsap";

// Runs before the page paints: every full load or refresh starts with the splash. Moving between pages does not.
export const SPLASH_SCRIPT = `document.documentElement.dataset.splash="show"`;

/** The logo writes itself on, the diamond drops, and where it lands the site opens up. Plays on every refresh. */
export default function Splash() {
  const root = useRef(null);
  useGSAP(
    () => {
      const html = document.documentElement;
      if (html.dataset.splash !== "show") return;
      const el = root.current;
      const gem = el.querySelector("[data-gem]");
      const lock = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const open = () => window.dispatchEvent(new Event("splash:done"));
      const finish = () => {
        html.dataset.splash = "seen";
        document.body.style.overflow = lock;
      };
      if (calm()) {
        gsap.to(el, { autoAlpha: 0, duration: 0.5, delay: 0.7, onStart: open, onComplete: finish });
        return;
      }
      const tl = gsap.timeline({ delay: 0.2, onComplete: finish });
      tl.fromTo("[data-word]", { clipPath: "inset(0% 100% 0% 0%)", y: 18 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.15, ease: "power3.inOut" })
        .fromTo(gem, { y: -50, scale: 0, rotation: -35, autoAlpha: 0 }, { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.75, ease: "back.out(2.2)" }, 0.85)
        .to(gem, { rotationY: 360, duration: 0.8, ease: "power2.inOut" }, ">")
        // the drop
        .to(gem, { y: () => window.innerHeight - 36 - gem.getBoundingClientRect().bottom, rotation: 28, duration: 0.7, ease: "power2.in" }, "+=0.15")
        .to("[data-word]", { y: -14, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, "<0.25")
        // landing: a squash, then the site opens from that spot
        .add(() => {
          const r = gem.getBoundingClientRect();
          gsap.set(el, { "--x": `${r.left + r.width / 2}px`, "--y": `${r.bottom}px` });
        })
        .to(gem, { scaleY: 0.6, scaleX: 1.3, transformOrigin: "50% 100%", duration: 0.09, ease: "power1.out" })
        .to(gem, { scaleY: 1, scaleX: 1, duration: 0.3, ease: "back.out(3)" })
        .add(open, "<")
        .to(el, { "--r": () => `${Math.hypot(window.innerWidth, window.innerHeight) + 40}px`, duration: 1.05, ease: "power3.in" }, "<")
        .to(gem, { scale: 2.4, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, "<0.25");
    },
    { scope: root },
  );

  return (
    <div ref={root} id="splash" aria-hidden className="fixed inset-0 z-[100] grid place-items-center bg-cream">
      <div className="relative w-[min(78vw,560px)]">
        <div data-word className="[clip-path:inset(0_100%_0_0)]">
          <Image src="/brand/wordmark-wine.png" alt="" width={1305} height={250} priority className="h-auto w-full" />
        </div>
        <Image data-gem src="/brand/gem.png" alt="" width={140} height={98} priority className="invisible absolute top-0 left-[42.3%] h-auto w-[10.73%]" />
      </div>
    </div>
  );
}
