"use client";
import { useRef } from "react";
import { calm, gsap, useGSAP } from "@/lib/gsap";

/** A native dialog (so focus and Escape behave) that GSAP brings in and out. */
export default function Modal({ open, onClose, label, className = "", panelClass = "", enter, leave, children }) {
  const dlg = useRef(null);
  const veil = useRef(null);
  const panel = useRef(null);

  useGSAP(
    () => {
      const d = dlg.current;
      if (open) {
        if (!d.open) d.showModal();
        gsap.killTweensOf([veil.current, panel.current]);
        if (calm()) return gsap.set([veil.current, panel.current], { clearProps: "all" });
        gsap.fromTo(veil.current, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" });
        gsap.set(panel.current, { clearProps: "all" });
        enter(panel.current);
      } else if (d.open) {
        if (calm()) return d.close();
        gsap.to(veil.current, { opacity: 0, duration: 0.35 });
        gsap.to(panel.current, { ...leave, duration: 0.35, ease: "power2.in", overwrite: true, onComplete: () => d.close() });
      }
    },
    { dependencies: [open] },
  );

  return (
    <dialog
      ref={dlg}
      aria-label={label}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClose={() => open && onClose()}
      onClick={(e) => (e.target === dlg.current || e.target === veil.current) && onClose()}
      className={`fixed inset-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent text-ink backdrop:bg-transparent open:flex ${className}`}
    >
      <div ref={veil} className="absolute inset-0 bg-[#3a0d1480]" />
      <div ref={panel} className={`relative ${panelClass}`}>{children}</div>
    </dialog>
  );
}
