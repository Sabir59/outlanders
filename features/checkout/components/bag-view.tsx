"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { Button, ButtonArrow } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { photoProps, type ProductImage } from "@/content/products";
import { bagLineKey, useBag } from "@/context/BagContext";
import { formatRupees } from "@/lib/format";
import { buildOrderMessage, orderTotal, siteUrl, type OrderLine } from "@/lib/whatsapp";

const noop = () => () => {};
/** True once the browser has taken over, so the stored bag isn't mistaken for an empty one during hydration. */
function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** /bag (designed, not in Figma): lines with quantity and remove, the total, and one WhatsApp order for everything. */
export function BagView({ siteBase, thumbs }: { siteBase: string; thumbs: Record<string, ProductImage["src"]> }) {
  const { lines, setQuantity, remove, clear } = useBag();
  const hydrated = useHydrated();

  if (!hydrated) return <div aria-busy="true" className="h-64 animate-pulse border-y border-border bg-muted/40" />;

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 border-y border-border py-14">
        <ShoppingBag aria-hidden="true" className="size-7 text-muted-foreground" strokeWidth={1.5} />
        <p className="text-title-md">Your bag is empty.</p>
        <p className="max-w-prose text-body-md text-muted-foreground">
          Gear, clothing and club merch, chosen and tested on our own trails. Add something and order it all in one WhatsApp message.
        </p>
        <Button asChild>
          <Link href="/store">
            Visit the store
            <ButtonArrow />
          </Link>
        </Button>
      </div>
    );
  }

  const orderLines: OrderLine[] = lines.map((line) => ({
    name: line.name,
    category: line.category,
    options: [
      ...(line.colour ? [{ label: "Colour", value: line.colour }] : []),
      ...(line.size ? [{ label: "Size", value: line.size }] : []),
    ],
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    url: siteUrl(siteBase, `/store/${line.slug}`),
  }));
  const total = orderTotal(lines);

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16">
      <ul aria-label="Items in your bag" className="border-t border-border">
        {lines.map((line) => {
          const key = bagLineKey(line);
          const thumb = thumbs[line.slug];
          const options = [line.colour, line.size && `Size ${line.size}`].filter(Boolean).join(" · ");
          return (
            <li key={key} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-4 gap-y-4 border-b border-border py-6 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:gap-x-6">
              <div className="relative row-span-2 aspect-[302/360] overflow-hidden bg-muted sm:row-span-1">
                {thumb ? <Image src={thumb} alt="" fill {...photoProps(thumb)} sizes="112px" className="object-cover" /> : null}
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-overline-sm text-muted-foreground">{line.category}</p>
                <h2 className="text-label-lg">
                  <Link href={`/store/${line.slug}`} className="hover:underline">
                    {line.name}
                  </Link>
                </h2>
                {options ? <p className="text-ui-sm text-muted-foreground">{options}</p> : null}
                <p className="text-ui-sm text-muted-foreground">{formatRupees(line.unitPrice)} each</p>
              </div>
              <div className="col-start-2 flex flex-wrap items-center justify-between gap-3 sm:col-start-3 sm:flex-col sm:items-end">
                <p className="text-price">{formatRupees(line.unitPrice * line.quantity)}</p>
                <div className="flex items-center gap-2">
                  <QuantityStepper label={`Quantity of ${line.name}`} value={line.quantity} onChange={(value) => setQuantity(key, value)} />
                  <Button variant="ghost" size="icon" onClick={() => remove(key)}>
                    <Trash2 aria-hidden="true" className="size-4" />
                    <span className="sr-only">Remove {line.name}</span>
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside aria-labelledby="summary-title" className="flex flex-col gap-6 self-start rounded-sm border border-border bg-surface p-6 md:p-8 lg:sticky lg:top-6">
        <h2 id="summary-title" className="text-title-sm">
          Order summary
        </h2>
        <dl className="flex flex-col gap-3 border-y border-border py-5 text-ui-md">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Items</dt>
            <dd>{lines.reduce((count, line) => count + line.quantity, 0)}</dd>
          </div>
          <div className="flex items-baseline justify-between">
            <dt className="text-muted-foreground">Total</dt>
            <dd className="text-price-lg">{formatRupees(total)}</dd>
          </div>
        </dl>
        <WhatsAppButton
          label="Order on WhatsApp"
          message={buildOrderMessage(orderLines, siteUrl(siteBase, "/bag"))}
          continueHref="/store"
          continueLabel="Keep browsing"
        />
        <ul className="flex flex-col gap-2 text-body-xs text-muted-foreground">
          <li>Pickup at any weekly session, or arrange delivery over WhatsApp.</li>
          <li>Pay cash or bank transfer when you collect — no card details needed now.</li>
        </ul>
        <Button variant="ghost" size="sm" className="self-start" onClick={clear}>
          Empty bag
        </Button>
      </aside>
    </div>
  );
}
