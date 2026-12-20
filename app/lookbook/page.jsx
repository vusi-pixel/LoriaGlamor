import Link from "next/link";
import { DriftPhoto, Headline } from "@/components/Motion";
import { PageHead, Split, SPLIT_PHOTO } from "@/components/Page";
import { Arrow, Price } from "@/components/Ui";
import { COLOURS, LOOKS } from "@/lib/catalog";
import { money, photo, tint } from "@/lib/helpers";
import { getItems } from "@/lib/store";

export const metadata = { title: "Lookbook" };
export default async function Lookbook() {
  const items = await getItems();
  const looks = LOOKS.map((l) => ({ ...l, items: l.items.map((id) => items.find((p) => p.id === id)).filter(Boolean) })).filter((l) => l.items.length);
  return (
    <div className="pb-[clamp(50px,7vw,100px)]">
      <PageHead label="The lookbook" title="Ways to wear it" text="Each look lists the pieces, so you can go straight to them." />
      {looks.map((l, i) => (
        <Split key={l.name} flip={i % 2 === 1} tint={i % 2 ? tint(l.items[0]) : undefined} picture={<DriftPhoto src={photo(l.image)} alt={l.items[0].name} eager={!i} sizes="(min-width: 768px) 46vw, 100vw" className={SPLIT_PHOTO} />}>
          <p className="label text-soft">Look {i + 1}</p>
          <div><Headline as="h2" className="text-panel">{l.name}</Headline></div>
          <p>{l.text}</p>
          <ul className="w-full">
            {l.items.map((p) => (
              <li key={p.id} className="border-t border-edge last:border-b">
                <Link href={`/product/${p.id}`} className="flex min-h-[54px] items-center gap-[18px] py-2 transition-[padding] duration-300 ease-soft hover:pl-2.5">
                  <i style={{ background: COLOURS[p.colours[0]] }} className="size-2 shrink-0 rounded-full ring-1 ring-[#2a050938] ring-inset" />
                  <span>{p.name}</span><Price className="ml-auto">{money(p.price)}</Price><Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </Split>
      ))}
    </div>
  );
}
