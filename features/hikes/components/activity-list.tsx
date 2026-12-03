import { CalendarX } from "lucide-react";
import { ArrowLink } from "@/components/ui/arrow-link";
import { activityFilters, type Activity, type ActivityFilter } from "@/content/activities";
import { ActivityRow } from "@/features/hikes/components/activity-row";

type ActivityListProps = {
  activities: Activity[];
  filter: ActivityFilter;
  /** Where "show everything" points in the empty state. */
  allHref: string;
  headingLevel?: "h2" | "h3";
};

/** The rows with a top rule, or an empty state that offers the way back (designed, not in Figma). */
export function ActivityList({ activities, filter, allHref, headingLevel }: ActivityListProps) {
  if (activities.length === 0) {
    const label = activityFilters.find((item) => item.value === filter)?.label.toLowerCase() ?? "this view";
    return (
      <div className="flex flex-col items-start gap-3 border-y border-border py-12">
        <CalendarX aria-hidden="true" className="size-6 text-muted-foreground" strokeWidth={1.5} />
        <p className="text-title-sm">{filter === "all" ? "No upcoming activities yet." : `Nothing in ${label} yet.`}</p>
        <p className="max-w-prose text-body-md text-muted-foreground">
          New hikes and trips go up every Monday. Get the weekly schedule by email, or check the full calendar.
        </p>
        {filter === "all" ? null : <ArrowLink href={allHref}>See all upcoming</ArrowLink>}
      </div>
    );
  }

  return (
    <ul className="border-t border-border">
      {activities.map((activity) => (
        <ActivityRow key={activity.slug} activity={activity} headingLevel={headingLevel} />
      ))}
    </ul>
  );
}
