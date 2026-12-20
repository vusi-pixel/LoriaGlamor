"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip);

/** True when the visitor has asked their device for less motion. */
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export { Flip, gsap, ScrollTrigger, SplitText, useGSAP };

/** Runs `fn` once the splash screen has opened (or right away if there is none). Returns a clean-up. */
export const afterSplash = (fn) => {
  if (document.documentElement.dataset.splash !== "show") {
    fn();
    return () => {};
  }
  window.addEventListener("splash:done", fn, { once: true });
  return () => window.removeEventListener("splash:done", fn);
};
