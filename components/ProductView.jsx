"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { COLOURS } from "@/lib/catalog";
import { landing } from "@/lib/flight";
import { money, SIZES, tint, viewsOf } from "@/lib/helpers";
import { calm, gsap, useGSAP } from "@/lib/gsap";
import Accordion from "./Accordion";
import { Headline, Reveal } from "./Motion";
import { useStore } from "./Store";
import { Button, Price } from "./Ui";

/** Sends a copy of the photo into the bag counter. */
const flyToBag = (img, done) => {
  const bag = document.querySelector("#bagCount").getBoundingClientRect();
  const r = img.getBoundingClientRect();
  if (calm() || r.bottom < 0) return done();
  const copy = img.cloneNode();
  Object.assign(copy.style, { position: "fixed", inset: "auto", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: 50, pointerEvents: "none" });
  document.body.append(copy);
  gsap
    .timeline({ onComplete: () => { copy.remove(); done(); } })
    .to(copy, { x: bag.left + bag.width / 2 - r.left - r.width / 2, duration: 0.8, ease: "power1.inOut" }, 0)
    .to(copy, { y: bag.top + bag.height / 2 - r.top - r.height / 2, duration: 0.8, ease: "back.in(1.2)" }, 0)
    .to(copy, { scale: 0.04, rotation: 14, duration: 0.8, ease: "power2.in" }, 0);
};

const legend = "pb-2.5 font-medium";
const hiddenInput = "peer absolute inset-0 m-0 size-full cursor-pointer opacity-0";

export default function ProductView({ item: p }) {
  const { add, setBagOpen } = useStore();
  const wear = p.cat !== "jewellery";
  const [colour, setColour] = useState(p.colours[0]);
  const [view, setView] = useState(0);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [missing, setMissing] = useState(false);
  const pic = useRef(null);
  const form = useRef(null);
  const flying = useRef(false);
  const first = useRef(true);
  const views = viewsOf(p, colour);
  const shown = views[view] ?? views[0];

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("c");
    if (p.colours.includes(asked)) setColour(asked);
  }, [p]);

  // Grow out of the tile that was clicked. The page lands at the top, so measure from there.
  useGSAP(() => {
    const from = landing(p.id);
    if (!from || calm()) return;
    const to = pic.current.getBoundingClientRect();
    gsap.fromTo(
      pic.current,
      { x: from.left - to.left, y: from.top - (to.top + window.scrollY), scaleX: from.width / to.width, scaleY: from.height / to.height, transformOrigin: "0 0", zIndex: 5 },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.95, ease: "expo.out", clearProps: "transform,zIndex" },
    );
  });
  useGSAP(
    () => {
      if (!first.current && !calm()) gsap.fromTo("img", { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power3.out", clearProps: "transform" });
      first.current = false;
    },
    { dependencies: [shown.src], scope: pic },
  );

  const submit = (e) => {
    e.preventDefault();
    if (wear && !size) {
      setMissing(true);
      form.current.querySelector('[name="size"]').focus();
      if (!calm()) gsap.fromTo("[data-sizes]", { x: -8 }, { x: 0, duration: 0.7, ease: "elastic.out(1.2,.3)" });
      return;
    }
    if (flying.current) return;
    flying.current = true;
    flyToBag(pic.current.querySelector("img"), () => {
      flying.current = false;
      add({ id: p.id, size, colour, qty });
      setBagOpen(true);
    });
  };

  return (
    <section className="grid items-start gap-[clamp(24px,5vw,84px)] px-(--pad) pb-10 md:grid-cols-[1.12fr_1fr]">
      <div>
        <div ref={pic} id="mainPic" className="relative aspect-[4/4.7] overflow-hidden transition-[background-color] duration-500" style={{ backgroundColor: tint(p, colour) }}>
          <Image key={shown.src} src={shown.src} alt={p.name} fill sizes="(min-width: 768px) 50vw, 100vw" loading="eager" fetchPriority="high" className={shown.cut ? "object-contain object-bottom" : "object-cover object-[50%_14%]"} style={!shown.cut && p.pos ? { objectPosition: p.pos } : undefined} />
        </div>
        {views.length > 1 && (
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            {views.map((v, i) => (
              <button key={v.src} type="button" aria-pressed={i === view} aria-label={`Photo ${i + 1}`} onClick={() => setView(i)} className="relative h-[104px] w-[78px] overflow-hidden border border-transparent aria-pressed:border-wine" style={{ background: tint(p, colour) }}>
                <Image src={v.src} alt="" fill sizes="78px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <form ref={form} id="buy" noValidate onSubmit={submit} className="top-24 md:sticky">
        <Reveal each className="grid gap-5">
          <p className="label text-soft">{p.type}</p>
          <div><Headline className="text-[clamp(2.4rem,3.9vw,3.75rem)]">{p.name}</Headline></div>
          <div className="flex justify-between border-b border-line pb-[18px]"><Price className="text-[22px]">{money(p.price)}</Price><span className="text-soft">{colour}</span></div>
          <p>{p.text}</p>
          {p.colours.length > 1 && (
            <fieldset>
              <legend className={legend}>Colour</legend>
              <div className="flex flex-wrap gap-2">
                {p.colours.map((c) => (
                  <label key={c} className="relative">
                    <input type="radio" name="colour" value={c} aria-label={c} checked={c === colour} onChange={() => { setColour(c); setView(0); }} className={hiddenInput} />
                    <i style={{ background: COLOURS[c] }} className="block size-11 rounded-full border-8 border-cream bg-clip-padding ring-1 ring-transparent inset-shadow-[0_0_0_1px_#2a050938] outline-offset-3 outline-gem transition peer-checked:ring-wine peer-focus-visible:outline-2" />
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {wear && (
            <fieldset>
              <legend className={legend}>Your usual size</legend>
              <div data-sizes className="flex flex-wrap gap-2">
                {SIZES.map((s) => (
                  <label key={s} className="relative">
                    <input type="radio" name="size" value={s} checked={s === size} onChange={() => { setSize(s); setMissing(false); }} className={hiddenInput} />
                    <span className="grid h-[46px] min-w-[50px] place-items-center border border-edge px-3 outline-offset-3 outline-gem transition-colors peer-checked:bg-wine peer-checked:text-cream peer-focus-visible:outline-2">{s}</span>
                  </label>
                ))}
              </div>
              {missing && <p role="alert" id="se" className="mt-2.5 font-medium text-alert">Choose your usual size first.</p>}
            </fieldset>
          )}
          <div className="flex gap-2.5">
            <div className="flex border border-edge">
              <button type="button" aria-label="Fewer" className="w-11" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <output className="grid w-[26px] place-items-center tabular-nums">{qty}</output>
              <button type="button" aria-label="More" className="w-11" onClick={() => setQty(Math.min(20, qty + 1))}>+</button>
            </div>
            <Button type="submit" className="flex-1">Add to bag</Button>
          </div>
          {p.temp && <p className="text-sm text-soft">This price is a placeholder.</p>}
          <div>
            <Accordion title={p.type === "Gift set" ? "What's inside" : "The details"} startOpen>
              <ul className="flex flex-wrap gap-2">{p.details.map((d) => <li key={d} className="border border-edge px-[11px] py-[5px] text-sm">{d}</li>)}</ul>
            </Accordion>
            {wear && <Accordion title="Sizing"><p>Choose the size you usually wear. We confirm it&apos;s in stock before your order is final.</p></Accordion>}
            <Accordion title="Ordering"><p>Place your order here. We confirm stock, then send a secure card link or a mobile money request. No payment is taken on this site.</p></Accordion>
          </div>
        </Reveal>
      </form>
    </section>
  );
}
