"use client";
import { useRef, useState } from "react";
import { brandOf, formatExpiry, formatNumber, maxDigits, onlyDigits } from "@/lib/card";
import { calm, Flip, gsap, useGSAP } from "@/lib/gsap";
import { SETTINGS } from "@/lib/settings";
import CardPreview from "./CardPreview";
import Field from "./Field";
import MomoPreview from "./MomoPreview";

const OPTIONS = [
  { id: "card", title: "Card", sub: SETTINGS.cards, icon: "M2.5 6.5h19M2.5 4.5h19v15h-19zM5.5 15.5h4" },
  { id: "momo", title: "Mobile money", sub: `${SETTINGS.mobileMoney.slice(0, 2).join(", ")} and more`, icon: "M7 1.5h10v21H7zM10.5 19h3M7 4.5h10M7 16.5h10" },
];
const Error = ({ id, msg }) => <span id={id} className="text-sm font-medium text-alert">{msg && <span role="alert" className="mt-2 block">{msg}</span>}</span>;
const Lock = () => (
  <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 fill-none stroke-gold stroke-[1.6]"><path d="M5 9h10v8H5zM7 9V6.5a3 3 0 0 1 6 0V9" strokeLinejoin="round" /></svg>
);

/** Keeps the caret beside the same digit after spaces are added or taken away. */
function caretAfter(el, text, digitsBefore) {
  requestAnimationFrame(() => {
    if (document.activeElement !== el) return;
    let i = 0;
    for (let seen = 0; i < text.length && seen < digitsBefore; i++) if (/\d/.test(text[i])) seen++;
    el.setSelectionRange(i, i);
  });
}

/** Choose card or mobile money. The chosen option fills with wine, and its details open below. */
export default function PaymentChoice({ method, onMethod, network, onNetwork, momo, onMomo, card, onCard, phone, total, err, done, check }) {
  const root = useRef(null);
  const pane = useRef(null);
  const before = useRef(null);
  const [focus, setFocus] = useState(null);
  const cardDone = done("ccnum") && done("ccname") && done("ccexp");
  const digits = onlyDigits(card.number);

  useGSAP(
    () => {
      const was = before.current;
      before.current = null;
      if (!was || calm()) return;
      Flip.from(was.ring, { targets: "[data-ring]", duration: 0.6, ease: "expo.inOut", onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power3.out" }) });
      gsap.fromTo(pane.current, { height: was.height }, { height: "auto", duration: 0.7, ease: "expo.inOut" });
      gsap.fromTo("[data-pane] > [data-step]", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, delay: 0.15, ease: "power3.out" });
    },
    { dependencies: [method], scope: root },
  );
  useGSAP(() => {
    if (err("method") && !calm()) gsap.fromTo("[data-options]", { x: -10 }, { x: 0, duration: 0.8, ease: "elastic.out(1.2,.3)" });
  }, { dependencies: [err("method")], scope: root });

  const choose = (m) => {
    if (m === method) return;
    before.current = { ring: Flip.getState("[data-ring]"), height: pane.current.offsetHeight };
    onMethod(m);
  };
  const onNumber = (e) => {
    const el = e.target;
    const at = onlyDigits(el.value.slice(0, el.selectionStart ?? el.value.length)).length;
    const raw = onlyDigits(el.value);
    const text = formatNumber(raw.slice(0, maxDigits(raw)));
    onCard("number", text);
    caretAfter(el, text, at);
  };
  const cardField = (k) => ({ onFocus: () => setFocus(k), onBlur: () => { setFocus(null); check(k); }, error: err(k), done: done(k) });
  const brand = brandOf(digits).name;

  return (
    <div ref={root} className="grid gap-1">
      <fieldset>
        <legend className="sr-only">How you&apos;ll pay</legend>
        <div data-options className="grid grid-cols-2 gap-3">
          {OPTIONS.map((o, i) => (
            <label key={o.id} className="group relative flex min-h-[132px] cursor-pointer flex-col gap-1.5 overflow-hidden rounded-[4px] border border-edge bg-paper p-4 text-ink outline-offset-3 outline-gem transition-[color,transform,box-shadow] duration-500 ease-soft has-checked:text-cream has-focus-visible:outline-2 hover:-translate-y-0.5 hover:shadow-[0_18px_30px_-20px_#47010b90] sm:p-5">
              {method === o.id && <span data-ring data-flip-id="ring" className="pointer-events-none absolute inset-0 bg-linear-135 from-wine-light to-wine" />}
              <input type="radio" name="method" value={o.id} checked={method === o.id} onChange={() => choose(o.id)} data-k={i ? undefined : "method"} aria-describedby="e-method" className="peer sr-only" />
              <svg viewBox="0 0 24 24" aria-hidden className="relative size-7 fill-none stroke-current stroke-[1.4]"><path d={o.icon} strokeLinejoin="round" /></svg>
              <span className="relative mt-auto font-display text-[26px] leading-none">{o.title}</span>
              <span className="relative text-[13px] leading-snug text-soft transition-colors duration-500 group-has-checked:text-cream/75">{o.sub}</span>
              <span className="absolute top-4 right-4 grid size-5 place-items-center rounded-full border border-edge transition-colors duration-500 group-has-checked:border-gold sm:top-5 sm:right-5">
                <span className="size-2.5 scale-0 rounded-full bg-gold transition-transform duration-500 ease-soft group-has-checked:scale-100" />
              </span>
            </label>
          ))}
        </div>
        <Error id="e-method" msg={err("method")} />
      </fieldset>

      <div ref={pane} className="overflow-hidden">
        {method === "card" && (
          <div data-pane className="grid gap-4 pt-6">
            <div data-step className="grid justify-items-center py-2">
              <CardPreview number={card.number} name={card.name} expiry={card.expiry} focus={focus} ready={cardDone} />
            </div>
            <Field step id="cc-number" k="ccnum" label="Card number" inputMode="numeric" autoComplete="cc-number" maxLength={23} value={card.number} onChange={onNumber} {...cardField("ccnum")} />
            <div data-step className="grid grid-cols-[minmax(0,1fr)_128px] gap-3">
              <Field id="cc-name" k="ccname" label="Name on card" autoComplete="cc-name" maxLength={26} value={card.name} onChange={(e) => onCard("name", e.target.value)} {...cardField("ccname")} />
              <Field id="cc-exp" k="ccexp" label="MM/YY" inputMode="numeric" autoComplete="cc-exp" maxLength={7} value={card.expiry} onChange={(e) => onCard("expiry", formatExpiry(e.target.value))} {...cardField("ccexp")} />
            </div>
            <p data-step className="flex gap-2.5 rounded-[4px] bg-blush/60 p-4 text-[13.5px] leading-relaxed text-soft">
              <Lock />
              <span>
                Your card details stay on this device and are only shown on the card above. Once your pieces are confirmed, we send a secure payment link to {phone.trim() || "your phone"}.
                {" "}Only {brand && digits.length >= 4 ? <b className="font-medium text-ink">{brand} •••• {digits.slice(-4)}</b> : "the card type and last four digits"} comes to us.
              </span>
            </p>
          </div>
        )}
        {method === "momo" && (
          <div data-pane className="grid gap-5 pt-6">
            <div data-step className="grid justify-items-center"><MomoPreview network={network} momo={momo} total={total} /></div>
            <fieldset data-step>
              <legend className="label pb-3 text-soft">Network</legend>
              <div className="flex flex-wrap gap-2">
                {SETTINGS.mobileMoney.map((n, i) => (
                  <label key={n} className="relative">
                    <input type="radio" name="network" value={n} checked={network === n} onChange={() => onNetwork(n)} data-k={i ? undefined : "network"} aria-describedby="e-network" className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0" />
                    <span className="flex h-[46px] items-center gap-2 rounded-full border border-edge bg-paper px-5 outline-offset-3 outline-gem transition duration-300 ease-soft peer-checked:border-wine peer-checked:bg-wine peer-checked:text-cream peer-focus-visible:outline-2 peer-hover:border-wine">
                      {network === n && <span className="size-1.5 rounded-full bg-gold" />}{n}
                    </span>
                  </label>
                ))}
              </div>
              <Error id="e-network" msg={err("network")} />
            </fieldset>
            <Field step id="f-momo" k="momo" name="momo" label="Mobile money number" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} value={momo} onChange={(e) => onMomo(e.target.value)} onBlur={() => check("momo")} error={err("momo")} done={done("momo")} />
            <p data-step className="flex gap-2.5 rounded-[4px] bg-blush/60 p-4 text-[13.5px] leading-relaxed text-soft">
              <Lock />
              <span>Once your pieces are confirmed, we send a payment request to this number. Approve it on your phone to pay. Nothing is taken before then.</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
