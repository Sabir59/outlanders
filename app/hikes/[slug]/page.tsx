import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailLoading } from "@/components/shared/detail-loading";
import { activityWhen } from "@/content/activities";
import { ActivityDetail } from "@/features/hikes/components/activity-detail";
import { publicEnv } from "@/lib/env";
import { loadActivity, loadCatalogue } from "@/lib/server/catalogue";
import { siteUrl } from "@/lib/whatsapp";
import { PageMain } from "@/components/shared/page-main";

/** Prebuilds today's live activities; ones added later in /admin render on first visit. */
export async function generateStaticParams() {
  return (await loadCatalogue()).activities.map((activity) => ({ slug: activity.slug }));
}

export async function generateMetadata(props: PageProps<"/hikes/[slug]">): Promise<Metadata> {
  const activity = await loadActivity((await props.params).slug);
  if (!activity) return {};
  return { title: activity.title, description: [activity.kindLabel, activityWhen(activity), activity.place].filter(Boolean).join(" · ") || undefined };
}

async function HikeContent({ params }: { params: PageProps<"/hikes/[slug]">["params"] }) {
  const activity = await loadActivity((await params).slug);
  if (!activity) notFound();
  return <ActivityDetail activity={activity} url={siteUrl(publicEnv.NEXT_PUBLIC_SITE_URL, `/hikes/${activity.slug}`)} />;
}

/** Prebuilt slugs render in the static shell; a hike added in /admin since the build streams in behind the fallback. */
export default function HikePage(props: PageProps<"/hikes/[slug]">) {
  return (
    <PageMain>
      <Suspense fallback={<DetailLoading />}>
        <HikeContent params={props.params} />
      </Suspense>
    </PageMain>
  );
}
