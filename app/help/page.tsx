import type { Metadata } from "next";
import { siteConfig } from "@/app/_page-builder/site-config";
import { PageMain } from "@/components/shared/page-main";
import { PageRenderer } from "@/features/page-builder/components/page-renderer";
import { loadPage } from "@/features/page-builder/lib/load-page";

export const metadata: Metadata = {
  title: "Help",
  description: "How joining works, what to bring, safety on the trail and how to contact the Outlanders organisers.",
};

/** Help, from the page editor's saved data (seeded as built: page heading + topics + contact). */
export default async function HelpPage() {
  const data = await loadPage("help");
  return (
    <PageMain>
      <PageRenderer config={siteConfig} data={data} />
    </PageMain>
  );
}
