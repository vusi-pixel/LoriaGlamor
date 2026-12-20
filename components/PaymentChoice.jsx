"use client";
import Image from "next/image";
import { useRef } from "react";
import { calm, Flip, gsap, useGSAP } from "@/lib/gsap";
import { SETTINGS } from "@/lib/settings";

const OPTIONS = [
  { id: "card", title: "Card", sub: SETTINGS.cards, icon: "M2 6.5h20M2 4.5h20v15H2zM5.5 15.5h4" },
  { id: "momo", title: "Mobile money", sub: SETTINGS.mobileMoney.slice(0, 3).join(", "), icon: "M7 1.5h10v21H7zM10.5 19h3M7 4.5h10M7 16.5h10" },
];
const field = "h-[50px] border-b border-wine bg-transparent px-0.5 font-body text-lg focus:border-b-3 focus:border-gem focus:outline-0";
const Error = ({ id, show, children }) => <span id={id} className="font-body text-sm font-medium text-alert">{show && <span role="alert" className="mt-1.5 block">{children}</span>}</span>;

/** A card face that tilts toward the pointer. Decoration only: no card details are asked for. */
function CardArt({ holder }) {
  const wrap = useRef(null);
  const { contextSafe } = useGSAP(() => {
    if (!calm()) gsap.from("[data-card-face]", { rotationY: -80, opacity: 0, duration: 0.9, delay: 0.1, ease: "power3.out" });
  }, { scope: wrap });
  const tilt = contextSafe((e) => {
    if (calm() || e.pointerType !== "mouse") return;
    const r = wrap.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to("[data-card-face]", { rotationY: x * 20, rotationX: -y * 16, duration: 0.5, ease: "power2.out", overwrite: "auto" });
    gsap.to("[data-shine]", { xPercent: x * 70, yPercent: y * 70, duration: 0.5, overwrite: "auto" });
  });
  const rest = contextSafe(() => gsap.to("[data-card-face]", { rotationY: 0, rotationX: 0, duration: 0.8, ease: "elastic.out(1,.5)", overwrite: "auto" }));
  return (
    <div ref={wrap} onPointerMove={tilt} onPointerLeave={rest} className="max-w-[340px] perspective-[900px]" aria-hidden>
      <div data-card-face className="relative aspect-[1.586] overflow-hidden rounded-2xl bg-linear-135 from-[#6b0a1a] via-wine to-[#260005] text-cream shadow-[0_26px_40px_-18px_#47010bb0]">
        <span data-shine className="absolute -inset-1/2 bg-[radial-gradient(circle_at_center,#ffffff30,transparent_42%)]" />
        <Image src="/brand/wordmark.png" alt="" width={1305} height={250} className="absolute top-5 left-5 h-auto w-[110px]" />
        <span className="absolute top-[38%] left-5 h-7 w-10 rounded-md bg-linear-to-br from-[#f6d9a0] to-gold" />
        <span className="absolute right-5 bottom-[30%] left-5 font-medium tracking-[.22em] tabular-nums">•••• •••• •••• ••••</span>
        <span className="label absolute bottom-5 left-5 max-w-[60%] truncate text-cream/85">{holder || "Your name"}</span>
        <span className="absolute right-5 bottom-5 text-xs text-cream/70">{SETTINGS.cards}</span>
      </div>
    </div>
  );
}

/** Choose card or mobile money. The chosen option is ringed, and its details open below. */
export default function PaymentChoice({ method, onMethod, network, onNetwork, momo, onMomo, holder, bad }) {
  const root = useRef(null);
  const pane = useRef(null);
  const before = useRef(null);

  useGSAP(
    () => {
      const was = before.current;
      before.current = null;
      if (!was || calm()) return;
      Flip.from(was.ring, { targets: "[data-ring]", duration: 0.55, ease: "power3.inOut", onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.45, ease: "power3.out" }) });
      gsap.fromTo(pane.current, { height: was.height }, { height: "auto", duration: 0.55, ease: "power3.inOut" });
      gsap.fromTo("[data-pane] > *", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.07, delay: 0.12, ease: "power3.out" });
    },
    { dependencies: [method], scope: root },
  );
  useGSAP(() => {
    if (bad.includes("method") && !calm()) gsap.fromTo("[data-options]", { x: -9 }, { x: 0, duration: 0.7, ease: "elastic.out(1.2,.3)" });
  }, { dependencies: [bad], scope: root });

  const choose = (m) => {
    if (m === method) return;
    before.current = { ring: Flip.getState("[data-ring]"), height: pane.current.offsetHeight };
    onMethod(m);
  };

  return (
    <div ref={root} className="grid gap-1">
      <fieldset>
        <legend className="sr-only">How you&apos;ll pay</legend>
        <div data-options className="grid grid-cols-2 gap-3">
          {OPTIONS.map((o) => (
            <label key={o.id} className="group relative flex cursor-pointer flex-col gap-2 border border-edge bg-cream p-4 outline-offset-3 outline-gem transition duration-300 ease-soft has-focus-visible:outline-2 hover:-translate-y-0.5 hover:shadow-[0_14px_24px_-16px_#47010b80]">
              <input type="radio" name="method" value={o.id} checked={method === o.id} onChange={() => choose(o.id)} aria-describedby="e-method" className="peer sr-only" />
              <svg viewBox="0 0 24 24" aria-hidden className="size-7 fill-none stroke-wine stroke-[1.5]"><path d={o.icon} strokeLinejoin="round" /></svg>
              <span className="display text-2xl leading-none tracking-normal">{o.title}</span>
              <span className="text-sm leading-snug text-soft">{o.sub}</span>
              <span className="absolute top-4 right-4 grid size-[18px] place-items-center rounded-full border border-edge peer-checked:border-wine peer-checked:after:size-2.5 peer-checked:after:rounded-full peer-checked:after:bg-wine" />
              {method === o.id && <span data-ring data-flip-id="ring" className="pointer-events-none absolute -inset-px border-2 border-wine" />}
            </label>
          ))}
        </div>
        <Error id="e-method" show={bad.includes("method")}>Choose how you&apos;d like to pay.</Error>
      </fieldset>

      <div ref={pane} className="overflow-hidden">
        {method === "card" && (
          <div data-pane className="grid gap-4 pt-5">
            <CardArt holder={holder} />
            <p className="text-sm text-soft">Once we&apos;ve confirmed your pieces are in stock, we send you a secure link to pay by card. Card numbers are never typed into this site.</p>
          </div>
        )}
        {method === "momo" && (
          <div data-pane className="grid gap-5 pt-5">
            <fieldset>
              <legend className="pb-2.5 font-medium">Network</legend>
              <div className="flex flex-wrap gap-2">
                {SETTINGS.mobileMoney.map((n) => (
                  <label key={n} className="relative">
                    <input type="radio" name="network" value={n} checked={network === n} onChange={() => onNetwork(n)} aria-describedby="e-network" className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0" />
                    <span className="grid h-[46px] place-items-center border border-edge px-4 outline-offset-3 outline-gem transition-colors peer-checked:bg-wine peer-checked:text-cream peer-focus-visible:outline-2">{n}</span>
                  </label>
                ))}
              </div>
              <Error id="e-network" show={bad.includes("network")}>Choose your network.</Error>
            </fieldset>
            <label className="display grid text-2xl leading-tight tracking-normal">
              Mobile money number
              <input name="momo" type="tel" inputMode="tel" autoComplete="tel" value={momo} onChange={(e) => onMomo(e.target.value)} aria-invalid={bad.includes("momo") || undefined} aria-describedby="e-momo" className={field} />
              <Error id="e-momo" show={bad.includes("momo")}>Add the number your mobile money is on.</Error>
            </label>
            <p className="text-sm text-soft">Once we&apos;ve confirmed your pieces are in stock, we send a payment request to this number. Approve it on your phone to pay.</p>
          </div>
        )}
      </div>
    </div>
  );
}
