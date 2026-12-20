import { Reveal } from "@/components/Motion";
import { CollectionCard, PageHead } from "@/components/Page";
import { COLLECTIONS } from "@/lib/catalog";
import { inCollection } from "@/lib/helpers";
import { getItems } from "@/lib/store";

export const metadata = { title: "Collections" };
export default async function Collections() {
  const items = await getItems();
  const list = COLLECTIONS.map((c) => ({ c, n: inCollection(items, c).length })).filter((x) => x.n);
  return (
    <>
      <PageHead label="Grouped by where you're going" title="Collections" text="The same rail, sorted by occasion." />
      <div className="grid items-start gap-x-[clamp(16px,2.6vw,38px)] gap-y-[clamp(34px,5vw,76px)] px-(--pad) pb-[clamp(60px,8vw,120px)] md:grid-cols-2">
        {list.map(({ c, n }) => <Reveal key={c.id} className="md:even:mt-[clamp(0px,7vw,100px)]"><CollectionCard collection={c} count={n} /></Reveal>)}
      </div>
    </>
  );
}
