import { DriftPhoto } from "@/components/Motion";
import { PageHead, Split, SPLIT_PHOTO, Steps } from "@/components/Page";
import { ArrowLink } from "@/components/Ui";
import { photo } from "@/lib/helpers";

export const metadata = { title: "Ordering" };
export default function Ordering() {
  return (
    <>
      <PageHead label="How it works" title="Ordering" text="Place your order here. We confirm stock, then send your payment request." />
      <Split tint="#f3dfdf" className="mb-[clamp(50px,7vw,100px)]" picture={<DriftPhoto eager src={photo("gift-teardrop")} alt="A boxed jewellery gift set" sizes="(min-width: 768px) 46vw, 100vw" className={SPLIT_PHOTO} />}>
        <h2 className="display text-panel">Three steps</h2>
        <Steps />
        <p className="text-soft">Choose the size you usually wear. We check it&apos;s in stock before anything is final.</p>
        <ArrowLink href="/shop">Shop all pieces</ArrowLink>
      </Split>
    </>
  );
}
