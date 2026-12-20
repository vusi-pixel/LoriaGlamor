import Image from "next/image";
import { art, tint } from "@/lib/helpers";

const TONES = {
  wine: { rim: "#2a0006", back: "#8a5a22", from: "#6b0a1a", to: "#3a0009", front: "#e3b173", word: "/brand/wordmark.png" },
  light: { rim: "#c9aaa2", back: "#a87a3e", from: "#fffbf3", to: "#ecd5cf", front: "#d9a55a", word: "/brand/wordmark-wine.png" },
};

/** The Loria Glamor bag. Pieces sit between its back and front, so they can go in and out of it. */
export default function BagArt({ lines, tone = "wine", className = "", children }) {
  const t = TONES[tone];
  return (
    <div className={`relative h-[300px] w-[230px] pt-[100px] ${className}`} aria-hidden>
      <div data-body className="relative h-[200px] w-full">
        <span className="absolute -bottom-2 left-1/2 h-5 w-[86%] -translate-x-1/2 rounded-[50%] bg-[#0d0002] opacity-35 blur-md" />
        <svg viewBox="0 0 230 200" className="absolute inset-0 size-full overflow-visible">
          <path data-handle d="M88 78C88 26 142 26 142 78" fill="none" stroke={t.back} strokeWidth="7" strokeLinecap="round" />
          <path d="M44 74h142l-6 12H50z" fill={t.rim} />
        </svg>
        {lines.map((l) => (
          <div key={`${l.id}-${l.size}-${l.colour}`} data-fly className="invisible absolute top-[64px] left-1/2 -ml-8 h-[84px] w-16 shadow-[0_10px_20px_-8px_#2a0006a0]" style={{ background: tint(l.item, l.colour) }}>
            <Image src={art(l.item, l.colour).src} alt="" fill sizes="84px" className="object-cover" />
          </div>
        ))}
        <div className="absolute inset-0 z-20">
          <svg viewBox="0 0 230 200" className="absolute inset-0 size-full">
            <defs><linearGradient id={`bag-face-${tone}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={t.from} /><stop offset="1" stopColor={t.to} /></linearGradient></defs>
            <path d="M38 82h154l12 116H26z" fill={`url(#bag-face-${tone})`} />
            <path d="M38 82h154l1.4 10H36.6z" fill="#d9a55a" />
            <path data-handle d="M80 80C80 18 150 18 150 80" fill="none" stroke={t.front} strokeWidth="7" strokeLinecap="round" />
          </svg>
          <Image src="/brand/gem.png" alt="" width={140} height={98} className="absolute top-[108px] left-1/2 h-auto w-11 -translate-x-1/2" />
          <Image src={t.word} alt="" width={1305} height={250} className="absolute top-[160px] left-1/2 h-auto w-[120px] -translate-x-1/2" />
          <div data-seal className="invisible absolute top-[96px] left-1/2 -ml-[34px] grid size-[68px] place-items-center rounded-full border-2 border-cream bg-gold shadow-[0_8px_18px_-6px_#000a]">
            <svg viewBox="0 0 30 30" className="size-8 fill-none stroke-wine stroke-[3.2]"><path data-check d="M7 15.5l5.5 5.5L23 9.5" strokeDasharray="30" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
