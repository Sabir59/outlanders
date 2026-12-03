import type { Metadata } from "next";
import { siteConfig } from "@/app/_page-builder/site-config";
import { PageMain } from "@/components/shared/page-main";
import { PageRenderer } from "@/features/page-builder/components/page-renderer";
import { loadPage } from "@/features/page-builder/lib/load-page";

export const metadata: Metadata = {
  title: "Hikes & trips",
  description: "Community hikes, weekly training, day trips and treks from Islamabad. Every group has a leader at the front and a sweep at the back.",
};

/** The calendar, from the page editor's saved data (seeded as built: page heading + live calendar). */
export default async function HikesPage(props: PageProps<"/hikes">) {
  const data = await loadPage("hikes");
  // A getter: Puck copies metadata, and a copied promise arrives empty (see SiteMetadata).
  const searchParams = () => props.searchParams.then((params) => ({ type: params.type }));
  return (
    <PageMain>
      <PageRenderer config={siteConfig} data={data} metadata={{ searchParams }} />
    </PageMain>
  );
}
