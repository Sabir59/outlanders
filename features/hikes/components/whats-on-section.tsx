import { io } from "next/cache";
import { Container } from "@/components/shared/container";
import { SectionIntro } from "@/components/shared/section-intro";
import { TabsNav } from "@/components/shared/tabs-nav";
import { ArrowLink } from "@/components/ui/arrow-link";
import { activityFilters, activityTabs, isActivityFilter, upcomingActivities } from "@/content/activities";
import { whatsOnCopy, type WhatsOnCopy } from "@/content/home";
import { ActivityList } from "@/features/hikes/components/activity-list";
import { loadCatalogue } from "@/lib/server/catalogue";
import { clubDate } from "@/lib/today";

const HOME_LIMIT = 6;
const PARAM = "whats-on";

/** Home › What's on. Tabs filter in place through `?whats-on=`; rows are the next six for that tab. */
export async function WhatsOnSection({
  searchParams,
  copy = whatsOnCopy,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  copy?: WhatsOnCopy;
}) {
  const raw = (await searchParams)[PARAM];
  const filter = isActivityFilter(typeof raw === "string" ? raw : undefined) ? (raw as (typeof activityFilters)[number]["value"]) : "all";
  const { activities } = await loadCatalogue();
  await io();
  const today = clubDate(new Date());
  const all = upcomingActivities(activities, today, filter);
  const shown = all.slice(0, HOME_LIMIT);

  return (
    <section id="whats-on" aria-labelledby="whats-on-title" className="scroll-mt-4 bg-surface py-20 md:py-28 xl:py-34">
      <Container className="flex flex-col gap-10 md:gap-12">
        <SectionIntro id="whats-on-title" overline={copy.overline} title={copy.title} aside={copy.aside} />
        <TabsNav
          label="Filter activities"
          active={filter}
          items={activityTabs(activities, today, filter).map((item) => ({
            value: item.value,
            label: item.label,
            href: item.value === "all" ? "/#whats-on" : `/?${PARAM}=${item.value}#whats-on`,
          }))}
        />
        <div className="flex flex-col gap-8">
          <ActivityList activities={shown} filter={filter} allHref="/#whats-on" />
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-caption text-muted-foreground" aria-live="polite">
              {all.length > 0 ? `Showing the next ${shown.length} of ${all.length} upcoming ${all.length === 1 ? "activity" : "activities"}` : null}
            </p>
            {copy.calendarLabel ? <ArrowLink href={filter === "all" ? "/hikes" : `/hikes?type=${filter}`}>{copy.calendarLabel}</ArrowLink> : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

export { WhatsOnFallback } from "@/features/hikes/components/home-fallbacks";
