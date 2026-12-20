import Image from "next/image";
import { art, lineText, money, tint } from "@/lib/helpers";
import { Price } from "./Ui";

export default function BagLine({ line, setQty }) {
  const { item, colour, qty } = line;
  const step = "grid size-11 place-items-center border border-line";
  return (
    <div data-line className="grid grid-cols-[84px_1fr] gap-4 border-t border-line py-4">
      <div data-thumb className="relative h-28" style={{ background: tint(item, colour) }}>
        <Image src={art(item, colour).src} alt="" fill sizes="84px" className="object-cover" />
      </div>
      <div data-words>
        <div className="flex justify-between gap-2.5 font-medium"><span>{item.name}</span><Price>{money(item.price * qty)}</Price></div>
        <p className="text-sm text-soft">{lineText(line)}{!setQty && ` × ${qty}`}</p>
        {setQty && (
          <div className="mt-1.5 flex items-center">
            <button type="button" className={step} onClick={() => setQty(line, qty - 1)} aria-label={`One fewer ${item.name}`}>−</button>
            <output className="w-10 text-center tabular-nums">{qty}</output>
            <button type="button" className={step} onClick={() => setQty(line, qty + 1)} aria-label={`One more ${item.name}`}>+</button>
            <button type="button" className="ml-auto min-h-11 underline underline-offset-4" onClick={() => setQty(line, 0)}>Remove</button>
          </div>
        )}
      </div>
    </div>
  );
}
