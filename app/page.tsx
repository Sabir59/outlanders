import { siteConfig } from "@/app/_page-builder/site-config";
import { PageRenderer } from "@/features/page-builder/components/page-renderer";
import { loadPage } from "@/features/page-builder/lib/load-page";
import { PageMain } from "@/components/shared/page-main";

/**
 * H01 Home, from the page editor's saved data (seeded in the Figma order and copy). The two date-driven blocks
 * stream in behind static fallbacks; everything else is in the static shell.
 */
export default async function HomePage(props: PageProps<"/">) {
  const data = await loadPage("home");
  // A getter: Puck copies metadata, and a copied promise arrives empty (see SiteMetadata).
  const searchParams = () => props.searchParams.then((params) => ({ "whats-on": params["whats-on"] }));
  return (
    <PageMain className="reveal-sections">
      <PageRenderer config={siteConfig} data={data} metadata={{ searchParams }} />
    </PageMain>
  );
}
