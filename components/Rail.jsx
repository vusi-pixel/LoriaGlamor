"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { money, photo, tint, two } from "@/lib/helpers";
import { afterSplash, calm, gsap, useGSAP } from "@/lib/gsap";
import LiftDialog from "./LiftDialog";
import { Headline } from "./Motion";
import { useStore } from "./Store";
import { ArrowLink, Price } from "./Ui";

const SHUT = 69; // how far an unchosen piece is turned away, in degrees
const clamp = gsap.utils.clamp;

const Hanger = () => (
  <svg viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden className="block h-[70px] w-full overflow-visible">
    <path d="M100 42V31c0-6 9-8 9-17a9 9 0 1 0-18 0" fill="none" stroke="#cdb497" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    <path d="M100 41c-3 0-6 2-10 5L10 66c-6 2-5 4 0 4h180c5 0 6-2 0-4l-80-20c-4-3-7-5-10-5z" fill="#c98f4e" />
    <path d="M100 41c-3 0-6 2-10 5L10 66l80-15h20l80 15-80-20c-4-3-7-5-10-5z" fill="#e3b173" />
  </svg>
);
const Round = ({ d, ...rest }) => (
  <button type="button" className="grid size-[46px] place-items-center rounded-full border border-edge transition-colors duration-300 first:justify-self-end hover:bg-wine hover:text-cream" {...rest}>
    <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-none stroke-current stroke-[1.6]"><path d={d} /></svg>
  </button>
);

/** Pieces hang edge-on along a pole. The chosen one turns to face you; drag to reorder, click to lift it off. */
export default function Rail({ ids }) {
  const { items, pick, say } = useStore();
  const list = pick(ids);
  const n = list.length;
  const [sel, setSel] = useState(Math.min(3, n - 1));
  const [spot, setSpot] = useState(sel);
  const [lift, setLift] = useState({ open: false, item: null, rect: null });
  const hero = useRef(null);
  const box = useRef(null);
  const api = useRef({});
  const chosen = list[sel];

  useGSAP(
    (_, contextSafe) => {
      const stage = box.current;
      const still = calm();
      const phone = window.matchMedia("(max-width: 767px)");
      const parts = gsap.utils.toArray("[data-piece]", stage).map((el) => {
        const q = gsap.utils.selector(el);
        const [swing, turn, shade, tag, pic] = ["swing", "turn", "shade", "tag", "photo"].map((k) => q(`[data-${k}]`)[0]);
        return { el, swing, turn, shade, tag, pic, lean: gsap.quickSetter(swing, "rotation", "deg"), tagLean: gsap.quickSetter(tag, "rotation", "deg"), last: null, r: 0, v: 0 };
      });
      let order = parts.map((_, i) => i);
      let cur = Math.min(3, n - 1);
      let ready = still;
      let drag = null;
      let seen = true;
      let W, cw, shut, openW;
      let unsplash = () => {};

      const size = () => {
        W = stage.clientWidth;
        let ch = stage.clientHeight - 112;
        cw = ch * 0.75;
        if (phone.matches) { cw = Math.min(cw, W * 0.64); ch = cw / 0.75; }
        const pad = parseFloat(getComputedStyle(hero.current).paddingLeft);
        openW = cw + 34;
        shut = phone.matches ? cw * 0.42 : Math.min(cw * 0.46, (W - pad * 2 - openW - 20) / Math.max(1, n - 1));
        stage.style.setProperty("--cw", `${cw}px`);
        stage.style.setProperty("--ch", `${ch}px`);
      };
      const starts = () => {
        const k = order.indexOf(cur);
        const left = phone.matches ? W / 2 - k * shut - openW / 2 : (W - (n - 1) * shut - openW) / 2;
        return order.map((_, i) => left + i * shut + (i > k ? openW - shut : 0));
      };
      const slotAt = (x) => starts().reduce((r, v, i) => (x >= v ? i : r), 0);
      const aims = () => {
        const s = starts();
        const out = [];
        order.forEach((id, i) => (out[id] = s[i] + (id === cur ? openW : shut) / 2));
        return out;
      };

      /** Sends every piece to where it belongs now. */
      const arrange = contextSafe((duration = 0.95) => {
        const to = aims();
        const k = order.indexOf(cur);
        const tight = W > 760 && W < 1000; // no room for every price tag on a tablet
        const base = { duration: still ? 0 : duration, ease: "power3.out", overwrite: "auto" };
        parts.forEach((p, i) => {
          const on = i === cur && ready;
          gsap.set(p.el, { zIndex: i === cur ? 50 : 40 - Math.abs(order.indexOf(i) - k) });
          if (!(drag?.on && drag.mouse && i === cur)) gsap.to(p.el, { x: to[i], ...base });
          gsap.to(p.turn, { rotationY: on ? 0 : SHUT, ...base, ease: on ? "back.out(1.5)" : "power3.out" });
          gsap.to(p.shade, { opacity: on ? 0 : 1, ...base });
          gsap.to(p.tag, { x: on ? cw * 0.24 : 0, y: on ? -6 : 0, opacity: tight && !on ? 0 : 1, ...base });
        });
      });

      // Hangers sway: each one leans with its own speed, then settles like a pendulum.
      const sway = (_, ms) => {
        if (!seen) return;
        const dt = Math.min(2, ms / 16.67);
        for (const p of parts) {
          const x = gsap.getProperty(p.el, "x");
          const lean = clamp(-15, 15, ((x - (p.last ?? x)) / dt) * 0.75);
          p.last = x;
          p.v = (p.v + (lean - p.r) * 0.07 * dt) * 0.9 ** dt;
          p.r += p.v * dt;
          if (Math.abs(p.r) + Math.abs(p.v) < 0.005) p.r = p.v = 0;
          p.lean(p.r);
          p.tagLean(p.r * 0.6);
        }
      };

      const label = (aloud) => {
        setSel(cur);
        setSpot(order.indexOf(cur));
        if (aloud) say(list[cur].name);
      };
      const choose = (i, aloud) => {
        if (i === cur) return;
        cur = i;
        label(aloud);
        arrange();
      };
      const step = (d) => choose(order[(order.indexOf(cur) + d + n) % n], true);
      const open = () => setLift({ open: true, item: list[cur], rect: parts[cur].pic.getBoundingClientRect() });
      api.current = { step, open };

      // Opening: the pole draws itself, then the hangers slide along it.
      size();
      gsap.set(stage, { autoAlpha: 1 });
      if (still) arrange(0);
      else {
        gsap.set("[data-pole]", { scaleX: 0 });
        parts.forEach((p, i) => {
          gsap.set(p.el, { x: -cw - i * 5, zIndex: i === cur ? 50 : 40 - Math.abs(i - cur) });
          gsap.set(p.turn, { rotationY: SHUT });
        });
        gsap.ticker.add(sway);
        // waits for the splash screen, so the hangers slide in when they can be seen
        unsplash = afterSplash(contextSafe(() => {
          const to = aims();
          gsap.to("[data-pole]", { scaleX: 1, duration: 1, ease: "power3.inOut" });
          parts.forEach((p, i) => gsap.to(p.el, { x: to[i], duration: 1.25, delay: 0.25 + (n - i) * 0.07, ease: "power3.out" }));
          gsap.delayedCall(1.35, () => { ready = true; arrange(1.1); });
        }));
      }

      const X = (e) => e.clientX - stage.getBoundingClientRect().left;
      const finish = (e, tap) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        stage.classList.remove("cursor-grabbing");
        if (tap && !d.on && stage.contains(e.target)) {
          const i = order[slotAt(d.from)];
          if (i === cur) open();
          else choose(i, true);
        }
        arrange();
      };
      const gone = new AbortController();
      const on = (t, type, f) => t.addEventListener(type, f, { signal: gone.signal });
      on(stage, "pointermove", (e) => { if (!drag && e.pointerType === "mouse" && ready) choose(order[slotAt(X(e))]); });
      on(stage, "pointerdown", (e) => {
        if (e.button || !ready) return;
        const x = X(e);
        drag = { id: e.pointerId, from: x, on: false, mouse: e.pointerType === "mouse" };
        if (drag.mouse) choose(order[slotAt(x)]);
      });
      on(window, "pointermove", (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const x = X(e);
        if (!drag.mouse) {
          if (Math.abs(x - drag.from) > 46) { step(x < drag.from ? 1 : -1); drag.from = x; drag.on = true; }
          return;
        }
        if (!drag.on && Math.abs(x - drag.from) > 7) { drag.on = true; stage.classList.add("cursor-grabbing"); }
        if (!drag.on) return;
        // carry the hanger along the pole while the others make room
        gsap.to(parts[cur].el, { x, duration: still ? 0 : 0.22, ease: "power2.out", overwrite: "auto" });
        const k = order.indexOf(cur);
        const slot = slotAt(x);
        if (slot !== k) { order.splice(k, 1); order.splice(slot, 0, cur); label(); arrange(0.7); }
      });
      on(window, "pointerup", (e) => finish(e, true));
      on(window, "pointercancel", (e) => finish(e, false));
      on(window, "resize", () => { size(); arrange(0.3); });
      on(stage, "keydown", (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        step(d);
        parts[cur].el.focus();
      });
      parts.forEach((p, i) => {
        on(p.el, "focus", () => { if (p.el.matches(":focus-visible")) choose(i); });
        on(p.el, "click", (e) => { if (!e.detail) { choose(i); open(); } }); // keyboard; pointers are handled above
      });
      const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
      io.observe(stage);
      return () => { unsplash(); gone.abort(); io.disconnect(); gsap.ticker.remove(sway); };
    },
    { scope: hero },
  );

  useGSAP(
    () => { if (!calm()) gsap.fromTo("[data-label]", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power3.out", overwrite: true }); },
    { dependencies: [sel], scope: hero },
  );

  if (!n) return null;
  return (
    <section ref={hero} id="hero" aria-label="The rail" className="relative isolate overflow-hidden bg-[#47010b] px-(--pad) pt-[clamp(18px,1.7vw,26px)] pb-[34px]">
      {/* a soft glow in the chosen piece's colour, so the wine shifts as you browse */}
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-25 transition-colors duration-700 [mask-image:radial-gradient(ellipse_62%_55%_at_50%_56%,#000,transparent)]" style={{ backgroundColor: tint(chosen) }} />
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_-10%,#7d0d20,transparent_60%)]" />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-gold/60 to-transparent" />
      <div className="on-wine contents">
      <div className="grid justify-items-center gap-2.5 text-center">
        <p className="label flex items-center gap-2.5"><span className="size-1.5 rotate-45 bg-gold" /><span className="text-gold">The first collection</span></p>
        <Headline className="text-hero">Take one off the rail</Headline>
      </div>
      <div className="label mt-[clamp(12px,1.3vw,20px)] flex justify-between gap-4 text-soft">
        <span>{n} of {items.length} pieces</span>
        <span id="no" className="tabular-nums">{two(spot + 1)} / {two(n)}</span>
      </div>

      <div ref={box} id="stage" data-reveal="self" className="relative mx-[calc(var(--pad)*-1)] mt-4 h-[min(58svh,460px)] cursor-pointer touch-pan-y select-none md:h-[clamp(350px,49svh,540px)]">
        <div data-pole className="absolute inset-x-2 top-[9px] h-2 origin-left rounded bg-linear-[#fbe3b4,#dba95c_40%,#a06b2b] shadow-[0_5px_9px_#47010b26] before:absolute before:-top-[3px] before:left-0 before:h-3.5 before:w-[5px] before:rounded-xs before:bg-[#b98140] after:absolute after:-top-[3px] after:right-0 after:h-3.5 after:w-[5px] after:rounded-xs after:bg-[#b98140] md:inset-x-(--pad)" />
        {list.map((p, i) => (
          <button key={p.id} type="button" data-piece aria-label={`${p.name}, ${money(p.price)}. Take a closer look`} className="group pointer-events-none absolute top-0 left-0 ml-[calc(var(--cw)/-2)] h-full w-(--cw) will-change-transform focus-visible:outline-0">
            <span data-swing className="block origin-[50%_10px] perspective-[2800px]">
              <span data-turn className="block transform-3d">
                <Hanger />
                <span data-photo className="relative -mt-0.5 block h-(--ch) overflow-hidden bg-[#ddd] shadow-[0_18px_26px_-10px_#47010b40] outline-offset-4 outline-gem group-focus-visible:outline-3">
                  <Image src={photo(p.images[0])} alt="" fill sizes="(min-width: 768px) 420px, 64vw" draggable={false} loading="eager" fetchPriority={i === 3 ? "high" : "auto"} className="object-cover" />
                  <span data-shade className="absolute inset-0 bg-linear-to-r from-[#2a000566] to-transparent to-60%" />
                </span>
              </span>
            </span>
            <span data-tag className="absolute top-[30px] left-1/2 ml-3.5 origin-top-left bg-paper px-2 py-[3px] text-xs font-semibold text-[#2f0509] whitespace-nowrap tabular-nums shadow-[0_2px_7px_#47010b24]">{money(p.price)}</span>
          </button>
        ))}
      </div>

      <div className="label flex justify-center gap-4 text-center text-soft md:justify-between">
        <span className="pointer-coarse:hidden">Hover to turn, drag a hanger, click to lift</span>
        <span className="hidden pointer-coarse:inline">Swipe to browse, tap to turn, tap again to lift</span>
        <span className="hidden md:inline">Arrow keys work too</span>
      </div>
      <div className="mx-auto mt-1.5 grid max-w-[620px] grid-cols-[1fr_auto_1fr] items-center gap-2 md:gap-5">
        <Round id="pv" aria-label="Previous piece" d="M15 8H1m6-6L1 8l6 6" onClick={() => api.current.step(-1)} />
        <div className="grid min-w-[min(52vw,320px)] justify-items-center gap-1.5 text-center">
          <p data-label className="label text-soft">{chosen.type}, {chosen.colours[0]}</p>
          <p data-label className="display text-3xl leading-[1.15]"><span id="pn">{chosen.name}</span><Price className="ml-2 font-body text-base tracking-normal text-soft">{money(chosen.price)}</Price></p>
          <ArrowLink onClick={() => api.current.open()}>Take a closer look</ArrowLink>
        </div>
        <Round id="nx" aria-label="Next piece" d="M1 8h14M9 2l6 6-6 6" onClick={() => api.current.step(1)} />
      </div>
      </div>
      <LiftDialog {...lift} onClose={() => setLift((l) => ({ ...l, open: false }))} />
    </section>
  );
}
