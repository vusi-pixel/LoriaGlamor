"use client";
import { useRef, useState } from "react";
import { calm, gsap } from "@/lib/gsap";
import OrderSet from "./OrderSet";
import OrderSummary from "./OrderSummary";
import { PageHead } from "./Page";
import PaymentChoice from "./PaymentChoice";
import { useStore } from "./Store";
import { ArrowLink, Button } from "./Ui";

const FIELDS = [
  { name: "name", label: "Name", autoComplete: "name", error: "Add your name." },
  { name: "location", label: "Location", autoComplete: "street-address", error: "Add where the order should go." },
  { name: "number", label: "Number", autoComplete: "tel", type: "tel", inputMode: "tel", error: "Add a phone number we can reach you on." },
];
const digits = (v) => v.replace(/\D/g, "").length;
const step = "label flex items-center gap-2.5 text-soft";
const Num = ({ n }) => <span className="grid size-6 place-items-center rounded-full border border-edge text-[11px] tracking-normal text-ink">{n}</span>;

export default function CheckoutView() {
  const { bag, total, count, ready, tempPrices, clear, say } = useStore();
  const [values, setValues] = useState({ name: "", location: "", number: "" });
  const [method, setMethod] = useState("");
  const [network, setNetwork] = useState("");
  const [momo, setMomo] = useState(null); // null: same as the contact number until changed
  const [bad, setBad] = useState([]);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState("");
  const [placed, setPlaced] = useState(null);
  const page = useRef(null);
  const momoNumber = momo ?? values.number;
  const ok = (k) => setBad((b) => b.filter((x) => x !== k));

  if (placed) return <OrderSet order={placed} />;
  if (!ready) return <div className="min-h-[70svh]" />;
  if (!bag.length)
    return (<><PageHead label="Order" title="Your bag is empty" /><div className="section pt-0"><ArrowLink href="/shop">Shop all pieces</ArrowLink></div></>);

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const v = Object.fromEntries(Object.entries(values).map(([k, x]) => [k, x.trim()]));
    const wrong = FIELDS.map((f) => f.name).filter((k) => (k === "number" ? digits(v[k]) < 7 : !v[k]));
    if (!method) wrong.push("method");
    if (method === "momo" && !network) wrong.push("network");
    if (method === "momo" && digits(momoNumber) < 7) wrong.push("momo");
    setBad(wrong);
    setFailed("");
    if (wrong.length) return form.querySelector(`[name="${wrong[0]}"]`).focus();

    const payment = method === "card" ? { method } : { method, network, momo: momoNumber.trim() };
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, website: form.elements.website.value, payment, lines: bag.map(({ id, size, colour, qty }) => ({ id, size, colour, qty })) }),
      });
      const answer = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(answer.error || "We couldn't place your order just now. Please try again in a moment.");
      const order = { id: answer.id, total: answer.total, lines: bag, number: v.number, payment };
      if (!calm()) await gsap.to(page.current, { autoAlpha: 0, y: -24, duration: 0.45, ease: "power2.in" });
      window.scrollTo({ top: 0, behavior: "instant" });
      clear();
      say(`Your order is set. Order ${order.id}.`);
      setPlaced(order);
    } catch (err) {
      setFailed(err.message);
      setSending(false);
    }
  };

  return (
    <section ref={page} className="grid items-start gap-[clamp(30px,5vw,90px)] px-(--pad) pt-[clamp(26px,4vw,56px)] pb-[clamp(50px,7vw,110px)] md:grid-cols-[1.1fr_1fr]">
      <div className="border-b-16 border-wine bg-paper shadow-[0_30px_60px_-24px_#47010b45]">
        <div className="rounded-b-[50%_34px] border-b-3 border-gold bg-wine px-5 pt-8 pb-[46px] text-center text-cream"><h1 className="display text-[clamp(2.25rem,4.4vw,3.75rem)]">Checkout</h1></div>
        <form id="cf" noValidate onSubmit={submit} className="grid gap-[22px] px-[clamp(20px,4vw,52px)] pt-[30px] pb-10">
          <p className={step}><Num n="1" />Your details</p>
          {/* left empty by people; filled in only by spam bots */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px" />
          {FIELDS.map(({ name, label, error, ...rest }) => (
            <label key={name} className="display grid text-2xl leading-tight tracking-normal">
              {label}
              <input {...rest} name={name} value={values[name]} aria-invalid={bad.includes(name) || undefined} aria-describedby={`e-${name}`} onChange={(e) => { setValues({ ...values, [name]: e.target.value }); ok(name); }} className="h-[50px] border-b border-wine bg-transparent px-0.5 font-body text-lg focus:border-b-3 focus:border-gem focus:outline-0" />
              <span id={`e-${name}`} className="font-body text-sm font-medium text-alert">{bad.includes(name) && <span className="mt-1.5 block">{error}</span>}</span>
            </label>
          ))}
          <p className={`${step} pt-3`}><Num n="2" />How you&apos;ll pay</p>
          <PaymentChoice
            method={method} onMethod={(m) => { setMethod(m); ok("method"); }}
            network={network} onNetwork={(n) => { setNetwork(n); ok("network"); }}
            momo={momoNumber} onMomo={(x) => { setMomo(x); ok("momo"); }}
            holder={values.name} bad={bad}
          />
          {failed && <p role="alert" className="font-medium text-alert">{failed}</p>}
          <Button type="submit" aria-disabled={sending || undefined} className={sending ? "cursor-progress opacity-80" : ""}>{sending ? "Placing your order…" : "Place order"}</Button>
          <p className="text-sm text-soft">Your order comes straight to us. We confirm stock before asking for payment, and nothing is charged on this site.</p>
        </form>
      </div>
      <OrderSummary bag={bag} total={total} count={count} tempPrices={tempPrices} />
    </section>
  );
}
