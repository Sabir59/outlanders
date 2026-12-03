import { io } from "next/cache";
import Link from "next/link";
import { ArrowLink } from "@/components/ui/arrow-link";
import { nextUpCardClass } from "@/features/hikes/components/home-fallbacks";
import { availability, nextUpTitle, upcomingActivities } from "@/content/activities";
import { formatDay } from "@/lib/format";
import { loadCatalogue } from "@/lib/server/catalogue";
import { clubDate } from "@/lib/today";
import { cn } from "@/lib/utils";

const cardClass = nextUpCardClass;

/** The hero's Next up card: the next two activities from today. */
export async function NextUpCard() {
  const { activities } = await loadCatalogue();
  await io();
  const next = upcomingActivities(activities, clubDate(new Date())).slice(0, 2);

  return (
    <aside aria-labelledby="next-up-title" className={cardClass}>
      <h2 id="next-up-title" className="text-overline-sm text-on-dark-muted">
        Next up
      </h2>
      {next.length === 0 ? (
        <p className="text-body-sm text-on-dark-muted">New dates are on the way — check the calendar or get the weekly schedule.</p>
      ) : (
        <ul className="flex flex-col">
          {next.map((activity) => {
            const status = availability(activity);
            return (
              <li key={activity.slug} className="flex flex-col gap-1 border-b border-on-dark-border py-4 first:pt-0">
                <p className="text-overline-sm text-highlight">{[activity.date ? formatDay(activity.date) : undefined, activity.time].filter(Boolean).join(" · ")}</p>
                <Link
                  href={`/hikes/${activity.slug}`}
                  className="text-title-xs underline-offset-4 hover:underline focus-visible:outline-night-foreground"
                >
                  {nextUpTitle(activity)}
                </Link>
                {activity.place || activity.duration ? (
                  <p className="text-caption text-on-dark-muted">{[activity.place, activity.duration].filter(Boolean).join(" · ")}</p>
                ) : null}
                {status ? <p className={cn("text-label-sm", status.limited && "text-highlight")}>{status.label}</p> : null}
              </li>
            );
          })}
        </ul>
      )}
      <ArrowLink href="/hikes" tone="light" className="self-start py-0">
        See the full calendar
      </ArrowLink>
    </aside>
  );
}

export { NextUpFallback } from "@/features/hikes/components/home-fallbacks";
