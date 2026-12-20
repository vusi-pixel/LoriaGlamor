"use client";
import Image from "next/image";
import { useRef } from "react";
import { afterSplash, calm, gsap, SplitText, useGSAP } from "@/lib/gsap";

/** Fades its content up as it scrolls into view. With `each`, the children follow one another. */
export function Reveal({ as: Tag = "div", each, children, ...rest }) {
  const ref = useRef(null);
  useGSAP(() => {
    const what = each ? [...ref.current.children] : ref.current;
    if (calm()) return;
    gsap.fromTo(
      what,
      { y: 34, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08, ease: "power3.out", clearProps: "transform", scrollTrigger: { trigger: ref.current, start: "top 94%", once: true } },
    );
  });
  return <Tag ref={ref} data-reveal={each ? "each" : "self"} {...rest}>{children}</Tag>;
}

/** A headline whose lines rise into place. Takes plain text only. */
export function Headline({ as: Tag = "h1", className = "", children }) {
  const ref = useRef(null);
  useGSAP(
    (_, contextSafe) => {
      if (calm()) return;
      return afterSplash(contextSafe(() => {
      gsap.set(ref.current, { autoAlpha: 1 });
      SplitText.create(ref.current, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 120,
            duration: 1.15,
            stagger: 0.1,
            ease: "power4.out",
            scrollTrigger: { trigger: ref.current, start: "top 96%", once: true },
            onComplete: () => self.revert(),
          }),
      });
      }));
    },
    { dependencies: [children], revertOnUpdate: true },
  );
  return <Tag ref={ref} key={children} data-reveal="self" className={`display ${className}`}>{children}</Tag>;
}

/** A sentence that darkens word by word as you scroll past it. */
export function Statement({ children }) {
  const ref = useRef(null);
  useGSAP(() => {
    if (calm()) return;
    gsap.fromTo("span", { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 88%", end: "bottom 55%", scrub: 0.6 } });
  }, { scope: ref });
  return (
    <p ref={ref} className="display mx-auto max-w-[21ch] text-[clamp(1.9rem,3.9vw,3.5rem)] leading-[1.14]">
      {children.split(" ").map((w, i) => <span key={i}>{w} </span>)}
    </p>
  );
}

/** A photo that eases back as you scroll. It is pinned to its top edge so heads are never cut off. */
export function DriftPhoto({ src, alt, sizes, className = "", eager }) {
  const ref = useRef(null);
  useGSAP(() => {
    if (calm()) return;
    gsap.fromTo("img", { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
  }, { scope: ref });
  return (
    <figure ref={ref} className={`relative overflow-hidden ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="origin-top object-cover object-top" />
    </figure>
  );
}

