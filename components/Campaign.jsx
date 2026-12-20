"use client";
import Image from "next/image";
import { useRef } from "react";
import { calm, gsap, useGSAP } from "@/lib/gsap";
import { Headline } from "./Motion";
import { ArrowLink } from "./Ui";

export default function Campaign() {
  const ref = useRef(null);
  useGSAP(() => {
    if (calm()) return;
    gsap.fromTo(ref.current, { clipPath: "inset(6% 7% 6% 7%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ref.current, start: "top 95%", end: "top 25%", scrub: 0.4 } });
    gsap.fromTo("img", { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
  }, { scope: ref });
  return (
    <section ref={ref} id="camp" className="relative h-[clamp(460px,47vw,760px)] overflow-hidden bg-wine text-cream">
      <Image src="/products/campaign.webp" alt="A model in the pale yellow ruched one-shoulder tee, in front of a burgundy curtain" fill sizes="100vw" className="origin-top object-cover object-[74%_6%] md:object-[62%_6%]" />
      <div className="absolute inset-0 bg-linear-to-t from-[#33000ae8] via-[#33000a66] via-55% to-transparent md:bg-linear-to-r md:from-[#33000ae0] md:via-[#33000a80] md:via-42% md:to-transparent md:to-68%" />
      <div className="absolute bottom-[clamp(28px,4vw,60px)] left-(--pad) grid max-w-[min(80vw,620px)] justify-items-start gap-[18px]">
        <p className="label">The ruched tee</p>
        <Headline as="h2" className="text-camp">One shoulder in, one shoulder out</Headline>
        <ArrowLink href="/product/lemon">See the top</ArrowLink>
      </div>
    </section>
  );
}
