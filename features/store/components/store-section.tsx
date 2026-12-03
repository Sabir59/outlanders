import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { SectionIntro } from "@/components/shared/section-intro";
import { ArrowLink } from "@/components/ui/arrow-link";
import { comingSoonCopy, storeCopy, type ComingSoonCopy, type StoreCopy } from "@/content/home";
import { productCategories, type Product } from "@/content/products";
import { ProductCard } from "@/features/store/components/product-card";

/** Category links with a top rule and an arrow, as drawn under the store heading. Only categories with products. */
export function CategoryLinks({ products, className }: { products: Product[]; className?: string }) {
  const categories = productCategories.filter((category) => products.some((product) => product.category === category.value));
  if (categories.length < 2) return null;
  return (
    <nav aria-label="Store categories" className={className}>
      <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5">
        {categories.map((category) => (
          <li key={category.value}>
            <Link
              href={`/store?category=${category.value}`}
              className="group/cat flex min-h-12 items-center justify-between gap-3 border-t border-foreground py-3 text-label-sm"
            >
              {category.label}
              <ArrowRight aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-hover/cat:translate-x-1 rtl:-scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** "Coming soon" band for the unnamed healthy range; the Notify me action is passed in (a form lives in another feature). */
export function ComingSoonBand({ action, copy = comingSoonCopy }: { action: React.ReactNode; copy?: ComingSoonCopy }) {
  // Nothing to announce: no band (the Notify me button alone would have no context).
  if (!copy.overline && !copy.title && !copy.copy) return null;
  return (
    <div className="flex flex-col gap-6 bg-muted p-6 md:flex-row md:items-center md:justify-between md:p-7">
      <div className="flex flex-col gap-1.5">
        {copy.overline ? <p className="text-overline-sm text-primary">{copy.overline}</p> : null}
        {copy.title ? <h3 className="text-title-sm">{copy.title}</h3> : null}
        {copy.copy ? <p className="text-body-sm text-muted-foreground">{copy.copy}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** How many products the Home store row shows, as drawn. */
export const STORE_ROW_LIMIT = 4;

export type StoreSectionProps = { notifyAction: React.ReactNode; copy?: StoreCopy; products: Product[] };

/** H01 Store: heading, category row, four products, coming-soon band. */
export function StoreSection({ notifyAction, copy = storeCopy, products }: StoreSectionProps) {
  return (
    <section id="store" aria-labelledby="store-title" className="scroll-mt-4 py-20 md:py-28 xl:py-34">
      <Container className="flex flex-col gap-10 md:gap-12">
        <SectionIntro
          id="store-title"
          overline={copy.overline}
          title={copy.title}
          aside={copy.aside}
          action={
            copy.storeLabel ? (
              <ArrowLink href="/store" className="self-start">
                {copy.storeLabel}
              </ArrowLink>
            ) : undefined
          }
        />
        <CategoryLinks products={products} />
        {products.length > 0 ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-5">
            {products.slice(0, STORE_ROW_LIMIT).map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        ) : null}
        <ComingSoonBand action={notifyAction} copy={{ overline: copy.soonOverline, title: copy.soonTitle, copy: copy.soonCopy }} />
      </Container>
    </section>
  );
}
