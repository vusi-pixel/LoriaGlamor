import { notFound } from "next/navigation";
import { PageHead } from "@/components/Page";
import ProductGrid from "@/components/ProductGrid";
import { COLLECTIONS } from "@/lib/catalog";
import { inCollection } from "@/lib/helpers";
import { getCollection, getItems } from "@/lib/store";

export const generateStaticParams = () => COLLECTIONS.map(({ id }) => ({ id }));
const find = async (params) => getCollection((await params).id) ?? notFound();
export const generateMetadata = async ({ params }) => ({ title: (await find(params)).name });

export default async function Collection({ params }) {
  const c = await find(params);
  return (
    <>
      <PageHead label="Collection" title={c.name} text={c.text} />
      <div className="px-(--pad) pb-[clamp(50px,7vw,100px)]"><ProductGrid items={inCollection(await getItems(), c)} /></div>
    </>
  );
}
