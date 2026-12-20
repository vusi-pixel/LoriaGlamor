"use client";
import { useRef, useState } from "react";
import { brandOf, cardProblems, onlyDigits } from "@/lib/card";
import { afterSplash, calm, gsap, SplitText, useGSAP } from "@/lib/gsap";
import { money } from "@/lib/helpers";
import { SETTINGS } from "@/lib/settings";
import Field from "./Field";
import OrderSet from "./OrderSet";
import OrderSummary from "./OrderSummary";
import { PageHead } from "./Page";
import PaymentChoice from "./PaymentChoice";
import { useStore } from "./Store";
import { ArrowLink } from "./Ui";

const DETAILS = [
  { k: "name", label: "Full name", autoComplete: "name", maxLength: 120 },
  { k: "location", label: "Delivery address", autoComplete: "street-address", maxLength: 300, hint: "Street, area and city" },
  { k: "number", label: "Phone number", autoComplete: "tel", type: "tel", inputMode: "tel", maxLength: 40, hint: "For delivery and your payment request" },
];
const ORDER = ["name", "location", "number", "method", "network", "momo", "ccnum", "ccname", "ccexp"];
const STAGES = ["Details", "Payment", "Place order"];
const count = (v) => onlyDigits(v).length;
const wide = () => window.matchMedia("(min-width: 768px)").matches;

export default function CheckoutView() {
  const { bag, total, count: pieces, ready, tempPrices, clear, say } = useStore();
  const [placed, setPlaced] = useState(null);

  if (placed) return <OrderSet order={placed} />;
  if (!ready) return <div className="min-h-[70svh]" />;
  if (!bag.length)
    return (<><PageHead label="Order" title="Your bag is empty" /><div className="section pt-0"><ArrowLink href="/shop">Shop all pieces</ArrowLink></div></>);
  const onPlaced = (order) => {
    clear();
    say(`Your order is set. Order ${order.id}.`);
    setPlaced(order);
  };
  return <Checkout bag={bag} total={total} pieces={pieces} tempPrices={tempPrices} onPlaced={onPlaced} />;
}

function Step({ n, title, done, children }) {
  return (
    <section id={`step-${n}`} data-intro aria-labelledby={`step-${n}-title`} className="grid gap-5 border-t border-line pt-9">
      <div className="flex items-center gap-3.5">
        <span data-dot className={`relative grid size-9 shrink-0 place-items-center rounded-full border transition-colors duration-500 ${done ? "border-gold bg-gold" : "border-edge"}`}>
          <span data-burst className="absolute inset-0 rounded-full border border-gold opacity-0" />
          <span className={`text-[13px] transition-opacity duration-300 ${done ? "opacity-0" : ""}`}>{n}</span>
          <svg aria-hidden viewBox="0 0 20 20" className="absolute size-4 fill-none stroke-wine stroke-[2.4]">
            <path d="M4.5 10.5l3.6 3.6 7.4-8" strokeDasharray="20" strokeDashoffset={done ? 0 : 20} strokeLinecap="round" strokeLinejoin="round" className="transition-[stroke-dashoffset] delay-150 duration-500 ease-soft" />
          </svg>
        </span>
        <h2 id={`step-${n}-title`} className="font-display text-[clamp(1.75rem,2.6vw,2.2rem)] leading-none">{title}{done && <span className="sr-only"> (done)</span>}</h2>
      </div>
      {children}
    </section>
  );
}

function Checkout({ bag, total, pieces, tempPrices, onPlaced }) {
  const page = useRef(null);
  const was = useRef({ details: false, pay: false });
  const [values, setValues] = useState({ name: "", location: "", number: "" });
  const [method, setMethod] = useState("");
  const [network, setNetwork] = useState("");
  const [momo, setMomo] = useState(null); // null: same as the phone number until changed
  const [card, setCard] = useState({ number: "", name: null, expiry: "" }); // kept in this page only, never stored
  const [shown, setShown] = useState([]); // fields whose problems are on show
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState("");
  const momoNumber = momo ?? values.number;
  const cardNow = { ...card, name: card.name ?? values.name };

  const problems = {};
  if (!values.name.trim()) problems.name = "Add your full name.";
  if (!values.location.trim()) problems.location = "Add the address we should deliver to.";
  if (count(values.number) < 7) problems.number = "Add a phone number we can reach you on.";
  if (!method) problems.method = "Choose how you'd like to pay.";
  if (method === "momo") {
    if (!network) problems.network = "Choose your network.";
    if (count(momoNumber) < 7) problems.momo = "Add the number your mobile money is on.";
  }
  if (method === "card") Object.assign(problems, cardProblems(cardNow, SETTINGS.cardBrands));
  const typed = { ...values, momo: momoNumber, ccnum: card.number, ccname: cardNow.name, ccexp: card.expiry };

  const err = (k) => (shown.includes(k) ? problems[k] : undefined);
  const done = (k) => !problems[k];
  const hide = (k) => setShown((s) => s.filter((x) => x !== k));
  const check = (k) => problems[k] && typed[k]?.trim() && setShown((s) => (s.includes(k) ? s : [...s, k]));
  const detailsDone = ["name", "location", "number"].every(done);
  const payDone = !!method && ["network", "momo", "ccnum", "ccname", "ccexp"].every(done);
  const stage = !detailsDone ? 0 : !payDone ? 1 : 2;
  const digits = onlyDigits(card.number);
  const paying = method === "card" ? (payDone ? `your ${brandOf(digits).name} ending ${digits.slice(-4)}` : "card") : method === "momo" ? network || "mobile money" : null;

  // The page arrives: the wine panel wipes in, the title rises letter by letter, the steps follow.
  useGSAP(
    (_, contextSafe) => {
      if (calm()) return;
      const q = gsap.utils.selector(page);
      const big = wide();
      gsap.set(q("[data-intro]"), { autoAlpha: 0 });
      gsap.set("h1", { autoAlpha: 0 });
      if (big) gsap.set("#summary", { clipPath: "inset(0 0 0 100%)" });
      return afterSplash(contextSafe(() => {
        const tl = gsap.timeline();
        if (big) tl.to("#summary", { clipPath: "inset(0 0 0 0%)", duration: 1.25, ease: "expo.inOut", clearProps: "clipPath" }, 0);
        const title = SplitText.create(q("h1")[0], { type: "chars", mask: "chars" });
        tl.set("h1", { autoAlpha: 1 }, 0)
          .from(title.chars, { yPercent: 110, duration: 1, stagger: 0.04, ease: "expo.out" }, big ? 0.35 : 0.05)
          .fromTo(q("[data-intro]"), { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.09, ease: "power3.out", clearProps: "transform" }, big ? 0.45 : 0.15)
          .add(() => title.revert());
      }));
    },
    { scope: page },
  );

  // A step's circle pops and rings out the moment it's complete.
  useGSAP(
    () => {
      const pop = (n) => {
        if (calm()) return;
        gsap.fromTo(`#step-${n} [data-dot]`, { scale: 0.7 }, { scale: 1, duration: 0.8, ease: "elastic.out(1.2,.4)" });
        gsap.fromTo(`#step-${n} [data-burst]`, { scale: 1, opacity: 0.9 }, { scale: 2.3, opacity: 0, duration: 0.9, ease: "power2.out" });
      };
      if (detailsDone && !was.current.details) pop(1);
      if (payDone && !was.current.pay) pop(2);
      was.current = { details: detailsDone, pay: payDone };
    },
    { dependencies: [detailsDone, payDone], scope: page },
  );

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const wrong = ORDER.filter((k) => problems[k]);
    setShown(wrong);
    setFailed("");
    if (wrong.length) return form.querySelector(`[data-k="${wrong[0]}"]`)?.focus();

    const v = Object.fromEntries(Object.entries(values).map(([k, x]) => [k, x.trim()]));
    // Only the card's brand and last four digits leave this page.
    const payment = method === "card" ? { method, card: { brand: brandOf(digits).name, last4: digits.slice(-4) } } : { method, network, momo: momoNumber.trim() };
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, website: form.elements.website.value, payment, lines: bag.map(({ id, size, colour, qty }) => ({ id, size, colour, qty })) }),
      });
      const answer = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(answer.error || "We couldn't place your order just now. Please try again in a moment.");
      const placed = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date());
      const order = { id: answer.id, total: answer.total, lines: bag, name: v.name, number: v.number, location: v.location, payment, placed, tempPrices };
      if (!calm()) await gsap.to(page.current, { autoAlpha: 0, y: -24, duration: 0.5, ease: "power2.in" });
      window.scrollTo({ top: 0, behavior: "instant" });
      onPlaced(order);
    } catch (err) {
      setFailed(err.message);
      setSending(false);
    }
  };

  return (
    <section ref={page} className="grid md:min-h-[calc(100svh-76px)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <OrderSummary bag={bag} total={total} count={pieces} tempPrices={tempPrices} delay={0.75} />

      <div className="px-(--pad) pt-[clamp(26px,4vw,56px)] pb-[clamp(56px,7vw,110px)] md:col-start-1 md:row-start-1 md:pr-[clamp(28px,5vw,90px)]">
        <div className="mx-auto max-w-[620px]">
          <div data-intro className="flex items-center justify-between gap-4">
            <p className="label flex items-center gap-2 text-soft">
              <svg aria-hidden viewBox="0 0 20 20" className="size-4 fill-none stroke-current stroke-[1.6]"><path d="M5 9h10v8H5zM7 9V6.5a3 3 0 0 1 6 0V9" strokeLinejoin="round" /></svg>
              Secure checkout
            </p>
            <ArrowLink href="/shop" className="text-soft">Keep shopping</ArrowLink>
          </div>
          <h1 className="display mt-3 text-[clamp(3rem,6.4vw,5.4rem)]">Checkout</h1>
          <ol data-intro aria-label="Progress" className="mt-6 mb-9 grid grid-cols-3 gap-2.5">
            {STAGES.map((t, i) => (
              <li key={t} aria-current={stage === i ? "step" : undefined} className="grid gap-2">
                <span className="relative h-[3px] overflow-hidden rounded-full bg-line">
                  <span className="absolute inset-0 origin-left rounded-full bg-gold transition-transform duration-700 ease-soft" style={{ transform: `scaleX(${i < stage ? 1 : i === stage ? 0.35 : 0})` }} />
                </span>
                <span className={`label transition-colors duration-500 ${i <= stage ? "text-ink" : "text-soft/70"}`}>{t}</span>
              </li>
            ))}
          </ol>

          <form id="cf" noValidate onSubmit={submit} className="grid gap-10">
            {/* left empty by people; filled in only by spam bots */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px" />
            <Step n={1} title="Your details" done={detailsDone}>
              <div className="grid gap-3.5">
                {DETAILS.map(({ k, ...rest }) => (
                  <Field key={k} id={`f-${k}`} k={k} name={k} {...rest} value={values[k]} error={err(k)} done={done(k)} onBlur={() => check(k)} onChange={(e) => { setValues({ ...values, [k]: e.target.value }); hide(k); }} />
                ))}
              </div>
            </Step>

            <Step n={2} title="Payment" done={payDone}>
              <PaymentChoice
                method={method} onMethod={(m) => { setMethod(m); hide("method"); }}
                network={network} onNetwork={(n) => { setNetwork(n); hide("network"); }}
                momo={momoNumber} onMomo={(x) => { setMomo(x); hide("momo"); }}
                card={cardNow} onCard={(f, x) => { setCard((c) => ({ ...c, [f]: x })); hide({ number: "ccnum", name: "ccname", expiry: "ccexp" }[f]); }}
                phone={values.number} total={total} err={err} done={done} check={check}
              />
            </Step>

            <Step n={3} title="Place your order">
              <p className="text-soft">
                {paying ? <>You&apos;ll pay <b className="font-medium text-ink">{money(total)}</b> by {paying}, only once we&apos;ve confirmed your pieces are in stock.</> : "Choose how you'd like to pay, then place your order."}
              </p>
              {failed && <p role="alert" className="rounded-[4px] border border-alert/30 bg-alert/5 p-3.5 font-medium text-alert">{failed}</p>}
              <button type="submit" aria-disabled={sending || undefined} className={`group relative flex min-h-[64px] w-full items-center justify-center gap-3 overflow-hidden rounded-[3px] bg-wine px-6 text-[13px] font-medium tracking-[.12em] text-cream uppercase shadow-[0_18px_34px_-18px_#47010bcc] transition duration-300 hover:bg-wine-light active:scale-[.99] ${sending ? "cursor-progress" : ""}`}>
                <span aria-hidden className="absolute inset-y-0 -left-[30%] w-[22%] -skew-x-[20deg] bg-linear-to-r from-transparent via-[#ffe2b055] to-transparent transition-transform duration-[1.1s] ease-soft group-hover:translate-x-[620%]" />
                {sending ? (
                  <><span aria-hidden className="size-4 animate-spin rounded-full border-2 border-cream/25 border-t-gold" />Placing your order…</>
                ) : (
                  <>Place order<span aria-hidden className="h-px w-6 bg-gold" /><span className="tabular-nums">{money(total)}</span></>
                )}
              </button>
              <p className="text-center text-[13px] text-soft">Placing your order asks us to hold these pieces. Nothing is charged on this site.</p>
            </Step>
          </form>
        </div>
      </div>
    </section>
  );
}
