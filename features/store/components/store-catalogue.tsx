import { PackageOpen } from "lucide-react";
import { Container } from "@/components/shared/container";
import { TabsNav } from "@/components/shared/tabs-nav";
import { ArrowLink } from "@/components/ui/arrow-link";
import { isProductCategory, productCategories, type Product, type ProductCategory } from "@/content/products";
import { ProductCard } from "@/features/store/components/product-card";
import { usefulTabs } from "@/lib/tabs";

export type StoreFilter = ProductCategory | "all";
type Filter = StoreFilter;

const TABS = [{ value: "all", label: "All" }, ...productCategories] as const;

export function storeFilter(raw: string | string[] | undefined): StoreFilter {
  return typeof raw === "string" && isProductCategory(raw) ? raw : "all";
}

/**
 * /store: category tabs through `?category=`, the product grid, an empty state per category (designed, not in Figma).
 * No data loading here, so the page editor can show it too; the site loads products in store-catalogue-live.tsx.
 */
export function StoreCatalogueView({ products, filter = "all" }: { products: Product[]; filter?: Filter }) {
  const shown = filter === "all" ? products : products.filter((product) => product.category === filter);
  const label = productCategories.find((item) => item.value === filter)?.label;
  // Only categories that have products of their own; no tabs at all when everything is one category.
  const tabs = usefulTabs(TABS, (value) => (value === "all" ? products.length : products.filter((product) => product.category === value).length), "all", filter);

  return (
    <Container className="flex flex-col gap-10">
      <TabsNav
        label="Store categories"
        active={filter}
        items={tabs.map((tab) => ({ value: tab.value, label: tab.label, href: tab.value === "all" ? "/store" : `/store?category=${tab.value}` }))}
      />
      {shown.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-5">
          {shown.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} headingLevel="h2" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-3 border-y border-border py-12">
          <PackageOpen aria-hidden="true" className="size-6 text-muted-foreground" strokeWidth={1.5} />
          <p className="text-title-sm">Nothing in {label?.toLowerCase()} yet.</p>
          <p className="max-w-prose text-body-md text-muted-foreground">We add kit as we test it on our own trails. Have a look at the rest of the store.</p>
          <ArrowLink href="/store">See everything</ArrowLink>
        </div>
      )}
    </Container>
  );
}

export function StoreCatalogueFallback() {
  return (
    <Container aria-busy="true" className="flex flex-col gap-10">
      <div className="h-12 border-b border-border" />
      <div className="grid grid-cols-2 gap-x-4 lg:grid-cols-4 lg:gap-x-5">
        {[0, 1, 2, 3].map((cell) => (
          <div key={cell} className="aspect-[302/360] animate-pulse bg-muted" />
        ))}
      </div>
    </Container>
  );
}
