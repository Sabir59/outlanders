"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { categoryLabel, photoProps, type Product, type ProductImage } from "@/content/products";
import { useBag } from "@/context/BagContext";
import { swatchFill } from "@/features/store/components/swatch";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";
import { buildOrderMessage, type OrderOption } from "@/lib/whatsapp";

const TRUST = [
  "Pickup at any weekly session, or arrange delivery over WhatsApp.",
  "Pay cash or bank transfer when you collect — no card details needed now.",
  "Exchanges within 7 days of pickup.",
];

function ProductPhoto({ image, sizes, priority }: { image: ProductImage; sizes: string; priority?: boolean }) {
  return (
    <>
      <Image src={image.src} alt={image.alt} fill {...photoProps(image.src)} sizes={sizes} priority={priority} className="object-cover" />
      {image.tint ? <span aria-hidden="true" className="absolute inset-0 bg-accent/70 mix-blend-multiply" /> : null}
    </>
  );
}

/**
 * S01 Product › Gallery + Info. One client island because choosing a colour also switches the photo.
 * Colour and size are radio groups (native inputs, so arrow keys work); size has no default, so
 * "Order on WhatsApp" stays disabled with a reason until one is chosen.
 */
export function ProductPurchase({ product, url }: { product: Product; url: string }) {
  const { add } = useBag();
  const [imageIndex, setImageIndex] = useState(0);
  const [colour, setColour] = useState(product.colours?.[0]?.name);
  const [size, setSize] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const category = categoryLabel(product.category);
  const image = product.images[imageIndex] ?? product.images[0];

  const chooseColour = (name: string) => {
    setColour(name);
    setAdded(false);
    const target = product.colours?.find((item) => item.name === name)?.image;
    const index = target ? product.images.findIndex((item) => item.label === target) : -1;
    if (index >= 0) setImageIndex(index);
  };

  const options: OrderOption[] = [];
  if (colour) options.push({ label: "Colour", value: colour });
  if (size) options.push({ label: "Size", value: size });

  const blockedReason = !product.inStock
    ? "Sold out for now — ask us on WhatsApp when it's back."
    : product.sizes?.length && !size
      ? "Choose a size to order."
      : undefined;

  const message = buildOrderMessage([{ name: product.name, category, options, quantity, unitPrice: product.price, url }], url);

  return (
    <div className={cn("grid gap-10 lg:gap-16 xl:gap-24", image ? "lg:grid-cols-[minmax(0,600fr)_minmax(0,584fr)]" : "max-w-2xl")}>
      {image ? (
      <div className="flex flex-col gap-4">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <ProductPhoto image={image} sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw" priority />
        </div>
        {product.images.length > 1 ? (
          <ul aria-label="Product photos" className="grid grid-cols-3 gap-3 md:gap-4">
            {product.images.map((item, index) => (
              <li key={item.label}>
                <button
                  type="button"
                  aria-pressed={index === imageIndex}
                  onClick={() => setImageIndex(index)}
                  className={cn(
                    "relative block aspect-[189/138] w-full cursor-pointer overflow-hidden bg-muted outline-offset-2",
                    index === imageIndex ? "ring-2 ring-foreground ring-offset-2 ring-offset-card" : "opacity-80 hover:opacity-100",
                  )}
                >
                  <ProductPhoto image={item} sizes="(min-width: 1280px) 189px, 30vw" />
                  <span className="sr-only">Show photo: {item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      ) : null}

      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-3.5">
          <p className="text-overline text-muted-foreground">{category}</p>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h1 className="text-display-sm md:text-display-md xl:text-display-lg">{product.name}</h1>
            <p className="text-price-lg">{formatRupees(product.price)}</p>
          </div>
          {product.description || product.meta ? <p className="max-w-lg text-body-md text-muted-foreground">{product.description || product.meta}</p> : null}
        </div>

        {product.colours?.length ? (
          <fieldset className="flex flex-col gap-3">
            <legend className="pbe-3 text-label-sm">
              Colour <span className="font-normal text-muted-foreground">— {colour}</span>
            </legend>
            <div className="flex gap-3">
              {product.colours.map((item) => (
                <label key={item.name} className="relative flex size-11 cursor-pointer items-center justify-center rounded-full">
                  <input
                    type="radio"
                    name="colour"
                    value={item.name}
                    checked={colour === item.name}
                    onChange={() => chooseColour(item.name)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border-[1.5px] border-transparent peer-checked:border-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
                  />
                  <span aria-hidden="true" className={cn("size-7 rounded-full", swatchFill[item.tone])} />
                  <span className="sr-only">{item.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        {product.sizes?.length ? (
          <fieldset className="flex flex-col gap-3">
            <legend className="pbe-3 text-label-sm">
              Size <span className="font-normal text-muted-foreground">— {size ?? "choose one"}</span>
            </legend>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((item) => (
                <label key={item} className="relative">
                  <input
                    type="radio"
                    name="size"
                    value={item}
                    checked={size === item}
                    onChange={() => {
                      setSize(item);
                      setAdded(false);
                    }}
                    className="peer sr-only"
                  />
                  <span className="flex h-11 min-w-13 cursor-pointer items-center justify-center rounded-sm border border-input bg-card px-3 text-label-md transition-colors hover:border-foreground peer-checked:border-secondary peer-checked:bg-secondary peer-checked:text-secondary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                    {item}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        <div className="flex flex-col gap-3">
          <span className="text-label-sm">Quantity</span>
          <QuantityStepper
            label="Quantity"
            value={quantity}
            onChange={(value) => {
              setQuantity(value);
              setAdded(false);
            }}
          />
        </div>

        <div className="flex flex-col gap-2.5">
          <WhatsAppButton label="Order on WhatsApp" message={message} blockedReason={blockedReason} continueHref="/store" continueLabel="Keep browsing" />
          <p className="text-body-xs text-muted-foreground">
            We&rsquo;ll open WhatsApp with your size, colour and quantity already filled in — just hit send. Our organiser takes it from
            there.
          </p>
          <Button
            variant="outline"
            className="w-full"
            disabled={Boolean(blockedReason)}
            onClick={() => {
              add({ slug: product.slug, name: product.name, category, colour, size, unitPrice: product.price, quantity });
              setAdded(true);
            }}
          >
            Add to bag
          </Button>
          <p role="status" className="min-h-5 text-label-sm">
            {added ? (
              <span className="inline-flex items-center gap-2">
                <CircleCheck aria-hidden="true" className="size-4 text-forest" />
                Added to your bag.{" "}
                <Link href="/bag" className="underline underline-offset-2 hover:text-primary">
                  View bag
                </Link>
              </span>
            ) : null}
          </p>
        </div>

        <ul className="flex flex-col gap-2.5 border-t border-border pbs-6">
          {TRUST.map((line) => (
            <li key={line} className="flex gap-3.5 text-ui-md">
              <span aria-hidden="true" className="text-primary">
                —
              </span>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
