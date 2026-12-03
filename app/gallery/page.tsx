import type { Metadata } from "next";
import { siteConfig } from "@/app/_page-builder/site-config";
import { PageMain } from "@/components/shared/page-main";
import { PageRenderer } from "@/features/page-builder/components/page-renderer";
import { loadPage } from "@/features/page-builder/lib/load-page";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Every local hike, training night, day trip and expedition we've logged — shot by the people who were there.",
};

/** G01 Gallery, from the page editor's saved data (seeded as designed: hero + photo grid). */
export default async function GalleryPage() {
  const data = await loadPage("gallery");
  return (
    <PageMain>
      <PageRenderer config={siteConfig} data={data} />
    </PageMain>
  );
}
