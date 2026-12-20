import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionHead } from "@/components/Page";
import ProductGrid from "@/components/ProductGrid";
import ProductView from "@/components/ProductView";
import { relatedTo } from "@/lib/helpers";
import { getCategory, getItem, getItems } from "@/lib/store";

export const generateStaticParams = async () => (await getItems()).map(({ id }) => ({ id }));
const find = async (params) => (await getItem((await params).id)) ?? notFound();
export const generateMetadata = async ({ params }) => {
  const p = await find(params);
  return { title: p.name, description: p.text };
};

export default async function Product({ params }) {
  const p = await find(params);
  const crumb = "hover:text-ink hover:underline";
  return (
    <>
      <nav aria-label="Breadcrumb" className="flex gap-2.5 px-(--pad) py-4 text-sm text-soft">
        <Link href="/" className={crumb}>Home</Link><span>/</span>
        <Link href={`/shop/${p.cat}`} className={crumb}>{getCategory(p.cat).name}</Link><span>/</span>
        <span>{p.name}</span>
      </nav>
      <ProductView item={p} />
      <section className="section">
        <SectionHead label="Hanging nearby" title={p.cat === "jewellery" ? "You may also like" : "On the same rail"} href="/shop" link="Back to the shop" />
        <ProductGrid row items={relatedTo(p, await getItems())} />
      </section>
    </>
  );
}
