import { Container } from "@/components/shared/container";
import { TabsNav } from "@/components/shared/tabs-nav";
import { activityTabs, upcomingActivities, type Activity, type ActivityFilter } from "@/content/activities";
import { ActivityList } from "@/features/hikes/components/activity-list";

const PARAM = "type";

function tabHref(value: ActivityFilter) {
  return value === "all" ? "/hikes" : `/hikes?${PARAM}=${value}`;
}

/**
 * The calendar's tabs and list from the whole catalogue and the club's date. Only tabs with something of their own
 * show. No data loading, so the page editor can show it too.
 */
export function CalendarView({ catalogue, today, filter }: { catalogue: Activity[]; today: string; filter: ActivityFilter }) {
  const activities = upcomingActivities(catalogue, today, filter);
  const tabs = activityTabs(catalogue, today, filter);
  return (
    <Container className="flex flex-col gap-10 pbe-20 md:pbe-28 xl:pbe-34">
      <TabsNav label="Filter activities" active={filter} items={tabs.map((item) => ({ ...item, href: tabHref(item.value) }))} />
      <div className="flex flex-col gap-4">
        <p className="text-caption text-muted-foreground" aria-live="polite">
          {activities.length > 0 ? `${activities.length} upcoming ${activities.length === 1 ? "activity" : "activities"}` : null}
        </p>
        <ActivityList activities={activities} filter={filter} allHref="/hikes" headingLevel="h2" />
      </div>
    </Container>
  );
}
