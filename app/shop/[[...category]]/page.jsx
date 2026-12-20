import { notFound } from "next/navigation";
import { PageHead } from "@/components/Page";
import ShopView from "@/components/ShopView";
import { CATEGORIES } from "@/lib/catalog";
import { getCategory } from "@/lib/store";

export const generateStaticParams = () => [{ category: [] }, ...CATEGORIES.map((c) => ({ category: [c.id] }))];
const find = async (params) => {
  const { category = [] } = await params;
  const c = getCategory(category[0]);
  if (category.length > 1 || (category.length && !c)) notFound();
  return c;
};
export const generateMetadata = async ({ params }) => ({ title: (await find(params))?.name ?? "Shop" });

export default async function Shop({ params }) {
  const c = await find(params);
  return (<><PageHead label="The whole rail" title={c?.name ?? "Every piece"} /><ShopView category={c?.id} /></>);
}
