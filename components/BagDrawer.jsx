"use client";
import { money } from "@/lib/helpers";
import { gsap } from "@/lib/gsap";
import BagLine from "./BagLine";
import Modal from "./Modal";
import { useStore } from "./Store";
import { ArrowLink, Button, Price } from "./Ui";

const enter = (panel) => {
  gsap.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.75, ease: "power4.out" });
  const lines = panel.querySelectorAll("[data-line]");
  if (lines.length) gsap.fromTo(lines, { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, stagger: 0.06, delay: 0.15, ease: "power3.out" });
};

export default function BagDrawer() {
  const { bag, total, setQty, bagOpen, setBagOpen } = useStore();
  const close = () => setBagOpen(false);
  return (
    <Modal open={bagOpen} onClose={close} label="Your bag" enter={enter} leave={{ xPercent: 100 }} className="justify-end" panelClass="flex h-full w-[min(450px,100vw)] flex-col bg-cream">
      <header className="flex items-center justify-between px-[22px] py-3.5">
        <h2 className="display text-title">Your bag</h2>
        <button type="button" onClick={close} className="min-h-11 min-w-11">Close</button>
      </header>
      <div className="flex-1 overflow-auto px-[22px]">
        {bag.map((l) => <BagLine key={`${l.id}-${l.size}-${l.colour}`} line={l} setQty={setQty} />)}
        {!bag.length && (<><p className="py-6">Your bag is empty.</p><ArrowLink href="/shop" onClick={close}>Shop all pieces</ArrowLink></>)}
      </div>
      {bag.length > 0 && (
        <div data-sum className="grid gap-3.5 border-t border-line px-[22px] pt-[18px] pb-6">
          <p className="flex justify-between text-xl"><span>Total</span><Price>{money(total)}</Price></p>
          <Button href="/checkout" onClick={close}>Order</Button>
        </div>
      )}
    </Modal>
  );
}
