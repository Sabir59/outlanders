import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/app/_page-builder/site-config";
import { PageMain } from "@/components/shared/page-main";
import { PageRenderer } from "@/features/page-builder/components/page-renderer";
import { loadCustomPage } from "@/features/page-builder/lib/load-page";

/**
 * A page the owner made in the editor, at `/<slug>`. The site's own routes always win over this one. The lookup is
 * cached and runs before anything streams, so an address with no published page answers a real 404.
 */

// Deliberately blocking: every unknown top-level address lands here, and it must answer 404, not a streamed 200.
// The wait is one cached lookup.
export const instant = false;
export async function generateMetadata(props: PageProps<"/[slug]">): Promise<Metadata> {
  const found = await loadCustomPage((await props.params).slug);
  if (!found) return {};
  return { title: found.page.title, description: found.page.description || undefined };
}

export default async function CustomPage(props: PageProps<"/[slug]">) {
  const found = await loadCustomPage((await props.params).slug);
  if (!found) notFound();
  return (
    <PageMain>
      <PageRenderer config={siteConfig} data={found.data} />
    </PageMain>
  );
}
