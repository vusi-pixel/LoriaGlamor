const NOTES = ["The first collection is here", "Pay by card or mobile money", "We confirm stock before you pay", "Dresses, sets, menswear and jewellery"];

function Notes({ hidden }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {[...NOTES, ...NOTES].map((t, i) => (
        <li key={i} className="flex items-center gap-[clamp(28px,4vw,56px)] pr-[clamp(28px,4vw,56px)] whitespace-nowrap">
          <span aria-hidden className="size-[5px] rotate-45 bg-gold" />{t}
        </li>
      ))}
    </ul>
  );
}

/** A thin wine strip above the menu with a few words drifting across. */
export default function Announce() {
  return (
    <div className="relative overflow-hidden bg-wine text-[11px] tracking-[.14em] text-cream/85 uppercase">
      <div className="drift flex h-9 w-max items-center">
        <Notes />
        <Notes hidden />
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-linear-to-r from-wine to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-linear-to-l from-wine to-transparent" />
    </div>
  );
}
