import type { Metadata } from "next";
import { siteConfig } from "@/app/_page-builder/site-config";
import { PageMain } from "@/components/shared/page-main";
import { PageRenderer } from "@/features/page-builder/components/page-renderer";
import { loadPage } from "@/features/page-builder/lib/load-page";

export const metadata: Metadata = {
  title: "Store",
  description: "Gear, clothing and club merch, chosen and tested on our own trails. Order on WhatsApp, pick up at any weekly session.",
};

/** The store, from the page editor's saved data (seeded as built: page heading + live products + coming-soon band). */
export default async function StorePage(props: PageProps<"/store">) {
  const data = await loadPage("store");
  // A getter: Puck copies metadata, and a copied promise arrives empty (see SiteMetadata).
  const searchParams = () => props.searchParams.then((params) => ({ category: params.category }));
  return (
    <PageMain>
      <PageRenderer config={siteConfig} data={data} metadata={{ searchParams }} />
    </PageMain>
  );
}
