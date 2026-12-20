"use client";
import { useId, useRef, useState } from "react";
import { calm, gsap, useGSAP } from "@/lib/gsap";

export default function Accordion({ title, startOpen = false, children }) {
  const [open, setOpen] = useState(startOpen);
  const id = useId();
  const body = useRef(null);
  const first = useRef(true);
  useGSAP(
    () => {
      const duration = first.current || calm() ? 0 : 0.5;
      first.current = false;
      gsap.to(body.current, { height: open ? "auto" : 0, autoAlpha: open ? 1 : 0, duration, ease: "power3.inOut" });
    },
    { dependencies: [open] },
  );
  return (
    <div className="border-t border-line last:border-b">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-[54px] w-full items-center justify-between font-medium">
          {title}
          <svg viewBox="0 0 12 12" aria-hidden className="size-3 stroke-current"><path d="M0 6h12" /><path d="M6 0v12" className={`origin-center transition-transform duration-500 ease-soft ${open ? "scale-y-0" : ""}`} /></svg>
        </button>
      </h3>
      <div ref={body} id={id} className={`overflow-hidden ${startOpen ? "" : "invisible h-0"}`}><div className="pb-[18px]">{children}</div></div>
    </div>
  );
}
