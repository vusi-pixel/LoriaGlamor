"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { two } from "@/lib/helpers";
import { calm, gsap, useGSAP } from "@/lib/gsap";
import { useStore } from "./Store";
import { Arrow } from "./Ui";

export const NAV = [
  ["/shop", "Shop"],
  ["/collections", "Collections"],
  ["/lookbook", "Lookbook"],
  ["/ordering", "Ordering"],
];

export function Logo({ className = "", sizes, tone }) {
  return (
    <span className={`relative block ${className}`}>
      <Image src={tone === "light" ? "/brand/wordmark.png" : "/brand/wordmark-wine.png"} alt="" width={1305} height={250} sizes={sizes} loading="eager" className="h-auto w-full" />
      <Image data-gem src="/brand/gem.png" alt="" width={140} height={98} loading="eager" className="absolute top-0 left-[42.3%] h-auto w-[10.73%]" />
    </span>
  );
}

export default function Header() {
  const { count, ready, setBagOpen, setWantSearch } = useStore();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const bar = useRef(null);
  const seen = useRef(null);
  const here = (href) => path.startsWith(href) || (href === "/shop" && path.startsWith("/product"));

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const esc = (e) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      const t = calm() ? 0 : 0.6;
      gsap.to("[data-menu]", { height: open ? "auto" : 0, autoAlpha: open ? 1 : 0, duration: t, ease: "power3.inOut", overwrite: true });
      gsap.to("[data-plus]", { rotation: open ? 135 : 0, duration: t, ease: "power3.out" });
      if (open && t) gsap.fromTo("[data-menu] a", { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.06, delay: 0.15, ease: "power3.out" });
    },
    { dependencies: [open], scope: bar },
  );
  useGSAP(
    () => {
      if (seen.current !== null && count > seen.current && !calm())
        gsap.fromTo("#bagCount", { scale: 1.5, backgroundColor: "#8b35cf", color: "#fff" }, { scale: 1, backgroundColor: "#8b35cf00", color: "#2f0509", duration: 0.9, ease: "elastic.out(1,.5)", clearProps: "all" });
      if (ready) seen.current = count;
    },
    { dependencies: [count, ready], scope: bar },
  );
  const turnGem = contextSafe(() => {
    if (!calm()) gsap.fromTo("[data-gem]", { rotationY: 0 }, { rotationY: 360, duration: 1.1, ease: "power3.out", overwrite: true });
  });
  const search = () => {
    const box = document.querySelector("#q");
    if (box) return box.focus();
    setWantSearch(true);
    router.push("/shop");
  };

  return (
    <header ref={bar} className="sticky top-0 z-20 bg-cream px-(--pad)">
      <div className="grid h-16 grid-cols-[1fr_auto] items-center border-b border-line md:h-[76px] md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="Loria Glamor, home" onPointerEnter={turnGem} className="w-[146px] justify-self-start lg:w-[186px]">
          <Logo sizes="186px" />
        </Link>
        <nav aria-label="Main" className="hidden gap-[18px] md:flex lg:gap-[30px]">
          {NAV.map(([href, name]) => (
            <Link key={href} href={href} aria-current={here(href) ? "page" : undefined} className="group relative flex min-h-11 items-center">
              {name}
              <span className="absolute bottom-1 left-1/2 size-[5px] -translate-x-1/2 scale-0 rounded-full bg-gem transition-transform duration-300 group-hover:scale-100 group-aria-[current]:scale-100" />
            </Link>
          ))}
        </nav>
        <div className="flex gap-4 justify-self-end lg:gap-6">
          <button type="button" onClick={search} className="hidden min-h-11 md:block">Search</button>
          <button type="button" onClick={() => setBagOpen(true)} aria-haspopup="dialog" aria-label={`Bag, ${count} items`} className="flex min-h-11 items-center gap-2.5">
            Bag
            <span id="bagCount" className="grid size-[34px] place-items-center rounded-full border border-edge text-[13px] tabular-nums">{two(count)}</span>
          </button>
          <button type="button" id="menuBtn" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" className="flex min-h-11 items-center gap-2.5 md:hidden">
            {open ? "Close" : "Menu"}
            <svg data-plus aria-hidden viewBox="0 0 11 11" className="size-[11px] stroke-current"><path d="M5.5 0v11M0 5.5h11" /></svg>
          </button>
        </div>
      </div>
      <div id="menu" data-menu className="invisible h-0 overflow-hidden md:hidden">
        <nav aria-label="Menu">
          {NAV.map(([href, name], i) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="display grid min-h-[62px] grid-cols-[30px_1fr_auto] items-center border-b border-line text-[29px]">
              <small className="font-body text-[13px] text-soft">{i + 1}</small>{name}<Arrow />
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
