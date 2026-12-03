import { StoreSection, type StoreSectionProps } from "@/features/store/components/store-section";
import { loadCatalogue } from "@/lib/server/catalogue";

/** The Home store row with the live products from the catalogue. The editor renders StoreSection with its own data. */
export async function StoreSectionLive(props: Omit<StoreSectionProps, "products">) {
  const { products } = await loadCatalogue();
  return <StoreSection {...props} products={products} />;
}
