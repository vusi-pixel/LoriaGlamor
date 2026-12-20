"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { money, photo, tint } from "@/lib/helpers";
import { calm, gsap, useGSAP } from "@/lib/gsap";
import Modal from "./Modal";
import { ArrowLink, Price } from "./Ui";

/** The piece you clicked, carried off the rail and up close. */
export default function LiftDialog({ open, item: p, rect, onClose }) {
  const [side, setSide] = useState(0);
  const card = useRef(null);
  useEffect(() => { if (open) setSide(0); }, [open]);
  useGSAP(() => { if (card.current) gsap.to(card.current, { rotationY: side * 180, duration: calm() ? 0 : 0.9, ease: "power3.inOut" }); }, { dependencies: [side] });

  const enter = (panel) => {
    const fig = panel.querySelector("[data-fig]");
    const to = fig.getBoundingClientRect();
    gsap.fromTo(panel, { backgroundColor: "#fffbf300", overflow: "visible" }, { backgroundColor: "#fffbf3", duration: 0.5, delay: 0.25, clearProps: "overflow" });
    gsap.fromTo(
      fig,
      { x: rect.left - to.left, y: rect.top - to.top, scaleX: rect.width / to.width, scaleY: rect.height / to.height, transformOrigin: "0 0" },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.85, ease: "expo.out", clearProps: "transform" },
    );
    gsap.fromTo(panel.querySelectorAll("[data-words] > *"), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, delay: 0.3, ease: "power3.out" });
  };
  const back = p?.images[1];
  const face = "object-cover object-[50%_14%] backface-hidden";

  return (
    <Modal open={open} onClose={onClose} label="A closer look" enter={enter} leave={{ y: 40, opacity: 0 }} panelClass="m-auto max-h-[calc(100dvh-28px)] w-[min(960px,calc(100vw-28px))] overflow-auto bg-cream">
      {p && (
        <div id="lift" className="grid md:min-h-[min(600px,80dvh)] md:grid-cols-2">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute top-2 right-2.5 z-3 grid size-11 place-items-center rounded-full bg-cream">
            <svg viewBox="0 0 14 14" aria-hidden className="size-3.5 stroke-current stroke-[1.5]"><path d="m1 1 12 12M13 1 1 13" /></svg>
          </button>
          <div data-fig className="relative aspect-[1/1.05] perspective-[1600px] md:aspect-auto md:min-h-[340px]" style={{ background: tint(p) }}>
            <div ref={card} className="absolute inset-0 transform-3d">
              <Image src={photo(p.images[0])} alt={p.name} fill sizes="(min-width: 768px) 480px, 95vw" loading="eager" className={face} />
              {back && <Image src={photo(back)} alt={`${p.name}, second photo`} fill sizes="(min-width: 768px) 480px, 95vw" loading="eager" className={`${face} rotate-y-180`} />}
            </div>
            {back && (
              <div className="absolute bottom-4 left-1/2 z-2 flex -translate-x-1/2 gap-1.5">
                {["Photo 1", "Photo 2"].map((t, i) => (
                  <button key={t} type="button" aria-pressed={side === i} onClick={() => setSide(i)} className="min-h-11 border border-transparent bg-cream px-4 text-sm whitespace-nowrap aria-pressed:border-wine">{t}</button>
                ))}
              </div>
            )}
          </div>
          <div data-words className="flex flex-col items-start justify-center gap-3.5 p-[clamp(24px,4vw,52px)]">
            <p className="label text-soft">{p.type}</p>
            <h2 className="display text-[clamp(2.1rem,3.8vw,3.1rem)]">{p.name}</h2>
            <Price className="text-xl">{money(p.price)}</Price>
            <p className="text-soft">{p.text}</p>
            <ArrowLink href={`/product/${p.id}`} className="mt-2.5 w-full">View piece</ArrowLink>
          </div>
        </div>
      )}
    </Modal>
  );
}
