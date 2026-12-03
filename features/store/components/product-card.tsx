import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categoryLabel, photoProps, type Product } from "@/content/products";
import { SwatchDot } from "@/features/store/components/swatch";
import { formatRupees } from "@/lib/format";

/** What a page-builder Product block can switch off; the store's own grids show everything. */
export type ProductCardShow = { price: boolean; meta: boolean; colours: boolean };
const showAll: ProductCardShow = { price: true, meta: true, colours: true };

/** H01 Store › Product: 302×360 image, category, name and price on one line, meta, swatches, View product. The whole card is one link. */
export function ProductCard({ product, headingLevel = "h3", show = showAll }: { product: Product; headingLevel?: "h2" | "h3"; show?: ProductCardShow }) {
  const Heading = headingLevel;
  const image = product.images[0];
  return (
    <article className="group/card relative flex flex-col gap-4">
      {image ? (
        <div className="relative aspect-[302/360] overflow-hidden bg-muted">
          <Image
            src={image.src}
            alt=""
            fill
            {...photoProps(image.src)}
            sizes="(min-width: 1280px) 302px, (min-width: 768px) 25vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover/card:scale-[1.03] motion-reduce:transition-none"
          />
          {product.inStock ? null : <span className="absolute start-3 top-3 bg-background px-2 py-1 text-overline-sm">Sold out</span>}
        </div>
      ) : product.inStock ? null : (
        <span className="self-start bg-muted px-2 py-1 text-overline-sm">Sold out</span>
      )}
      <div className="flex flex-col gap-1">
        <p className="text-overline-sm text-muted-foreground">{categoryLabel(product.category)}</p>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <Heading className="text-label-lg">
            <Link href={`/store/${product.slug}`} className="after:absolute after:inset-0">
              {product.name}
            </Link>
          </Heading>
          {show.price ? <p className="text-price">{formatRupees(product.price)}</p> : null}
        </div>
        {show.meta && product.meta ? <p className="text-ui-sm text-muted-foreground">{product.meta}</p> : null}
      </div>
      {show.colours && product.colours?.length ? (
        <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
          {product.colours.map((colour) => (
            <SwatchDot key={colour.name} tone={colour.tone} />
          ))}
          <span className="ps-1">{product.colours.length} colours</span>
        </p>
      ) : null}
      <span aria-hidden="true" className="inline-flex items-center gap-2 text-button group-hover/card:underline">
        View product
        <ArrowRight className="size-4 transition-transform group-hover/card:translate-x-1 rtl:-scale-x-100" />
      </span>
    </article>
  );
}
