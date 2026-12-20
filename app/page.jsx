import Campaign from "@/components/Campaign";
import { DriftPhoto, Headline, Reveal, Statement } from "@/components/Motion";
import { CollectionCard, SectionHead, Split, SPLIT_PHOTO, Steps } from "@/components/Page";
import ProductGrid from "@/components/ProductGrid";
import Rail from "@/components/Rail";
import { ArrowLink } from "@/components/Ui";
import { COLLECTIONS } from "@/lib/catalog";
import { inCollection, photo } from "@/lib/helpers";
import { getItems } from "@/lib/store";

const ON_THE_RAIL = ["column", "riviera", "m-olive", "limon", "london", "draped", "plisse", "lemon", "lilac", "bardot"];

export default async function Home() {
  const items = await getItems();
  const [first, second] = COLLECTIONS.map((c) => ({ c, n: inCollection(items, c).length })).filter((x) => x.n);
  return (
    <>
      <Rail ids={ON_THE_RAIL} />
      <section id="say" className="px-(--pad) pt-[clamp(54px,7vw,104px)] pb-[clamp(20px,3vw,40px)] text-center">
        <Statement>{`${items.length} pieces, from soft grey sets to floor-length gowns.`}</Statement>
      </section>
      <section className="section">
        <SectionHead label="Just hung up" title="New in" number="01" href="/shop" link="Shop all pieces" />
        <ProductGrid row ids={["lilac", "m-olive", "buckle", "coast"]} />
      </section>
      <section className="section pt-0">
        <SectionHead label="Worn with anything" title="Tops and tees" number="02" href="/shop/tops" link="All tops" />
        <ProductGrid row ids={["london", "lemon", "befearless", "mesh"]} />
      </section>
      <Campaign />
      <section className="section">
        <SectionHead label="What goes with it" title="Shop the look" number="03" href="/lookbook" link="View the lookbook" />
        <ProductGrid row ids={["lemon", "gift-pearl", "crystal", "gift-halo"]} />
      </section>
      <section className="section pt-0">
        <SectionHead label="Polos, mostly" title="For him" number="04" href="/shop/men" link="All menswear" />
        <ProductGrid row ids={["m-snap", "m-slate", "m-tipped", "m-eyelet"]} />
      </section>
      <section id="pair" className="section pt-0">
        <SectionHead label="Grouped by where you're going" title="Collections" href="/collections" link="All collections" />
        <div className="grid items-start gap-[clamp(16px,2.6vw,38px)] md:grid-cols-[5fr_6fr]">
          <Reveal><CollectionCard collection={first.c} count={first.n} /></Reveal>
          <Reveal className="mt-3.5 md:mt-[clamp(0px,7vw,100px)]"><CollectionCard collection={second.c} count={second.n} shape="aspect-[6/5.9]" /></Reveal>
        </div>
      </section>
      <div id="how">
        <Split picture={<DriftPhoto src={photo("gift-pearl")} alt="A boxed jewellery gift set on burgundy satin" sizes="(min-width: 768px) 46vw, 100vw" className={SPLIT_PHOTO} />}>
          <p className="label text-soft">No account, no card details</p>
          <div><Headline as="h2" className="text-panel">Ordering takes a minute</Headline></div>
          <Steps />
          <ArrowLink href="/ordering">How ordering works</ArrowLink>
        </Split>
      </div>
    </>
  );
}
