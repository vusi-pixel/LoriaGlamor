import Link from "next/link";
import Image from "next/image";
import { photo, plural } from "@/lib/helpers";
import { Headline, Reveal } from "./Motion";
import { Arrow, ArrowLink } from "./Ui";

export function PageHead({ label, title, text }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-16 gap-y-5 px-(--pad) pt-[clamp(40px,6vw,88px)] pb-[clamp(28px,3.6vw,52px)]">
      <div><p className="label mb-4 text-soft">{label}</p><Headline className="text-hero">{title}</Headline></div>
      {text && <Reveal as="p" className="max-w-[34ch] text-soft">{text}</Reveal>}
    </header>
  );
}

export function SectionHead({ label, title, number, href, link }) {
  return (
    <div className="mb-[clamp(22px,2.4vw,34px)] flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="label mb-2 text-soft">{label}</p>
        <div className="flex items-baseline gap-2.5"><Headline as="h2" className="text-title">{title}</Headline>{number && <span className="text-sm text-soft">/ {number}</span>}</div>
      </div>
      {href && <ArrowLink href={href}>{link}</ArrowLink>}
    </div>
  );
}

export function CollectionCard({ collection: c, count, shape = "aspect-4/5" }) {
  return (
    <Link href={`/collections/${c.id}`} className="group block">
      <div className={`relative overflow-hidden bg-blush ${shape}`}>
        <Image src={photo(c.image)} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-[50%_12%] transition-transform duration-[1200ms] ease-soft group-hover:scale-[1.045]" />
      </div>
      <div className="display flex items-center justify-between pt-4 text-3xl"><span>{c.name}</span><Arrow className="size-[15px]" /></div>
      <p className="mt-1 text-soft">{plural(count)}. {c.text}</p>
    </Link>
  );
}

/** Photo on one side, words on the other. */
export function Split({ tint = "#f3dfdf", flip, picture, className = "", children }) {
  return (
    <section className={`grid ${flip ? "md:grid-cols-[1.2fr_1fr]" : "md:grid-cols-[1fr_1.2fr]"} ${className}`} style={{ background: tint }}>
      <div className={`grid ${flip ? "md:order-2" : ""}`}>{picture}</div>
      <Reveal each className="flex flex-col items-start justify-center gap-[18px] p-[clamp(34px,5.6vw,86px)]">{children}</Reveal>
    </section>
  );
}
export const SPLIT_PHOTO = "aspect-[4/4.4] md:aspect-auto md:min-h-[clamp(420px,46vw,720px)]";

export function Steps() {
  return (
    <ol className="w-full">
      {["Fill your bag and choose your usual size.", "Add your details and choose card or mobile money.", "Place your order. We confirm stock and send your payment request."].map((t, i) => (
        <li key={t} className="flex gap-[18px] border-t border-[#47010b2e] py-3.5 last:border-b"><span className="text-soft tabular-nums">{i + 1}</span>{t}</li>
      ))}
    </ol>
  );
}
