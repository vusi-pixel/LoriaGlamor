import { PageHead } from "@/components/Page";
import { ArrowLink } from "@/components/Ui";

export const metadata = { title: "Not found" };
export default function NotFound() {
  return (<><PageHead label="Nothing on this hanger" title="Not here" text="That page isn't in the shop." /><div className="section pt-0"><ArrowLink href="/shop">Shop all pieces</ArrowLink></div></>);
}
