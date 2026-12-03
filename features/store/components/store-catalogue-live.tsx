import { StoreCatalogueView, storeFilter } from "@/features/store/components/store-catalogue";
import { loadCatalogue } from "@/lib/server/catalogue";

/** The store grid with the live products, filtered by `?category=`. The editor renders StoreCatalogueView with its own data. */
export async function StoreCatalogue({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filter = storeFilter((await searchParams).category);
  const { products } = await loadCatalogue();
  return <StoreCatalogueView products={products} filter={filter} />;
}
