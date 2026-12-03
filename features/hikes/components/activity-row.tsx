import Link from "next/link";
import { Grade } from "@/components/shared/grade";
import { Button } from "@/components/ui/button";
import { availability, type Activity } from "@/content/activities";
import { dateParts, formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * One What's on row: date column, what, grade, availability and Join.
 * Desktop follows the design's columns (96 · fill · 180 · 150 · Join); below 1024 the grade, price and
 * Join wrap under the title (designed, not in Figma).
 */
/** What a page-builder Hike or trip block can switch off; the calendars show everything. */
export type ActivityRowShow = { date: boolean; grade: boolean; price: boolean; places: boolean; join: boolean };
const showAll: ActivityRowShow = { date: true, grade: true, price: true, places: true, join: true };

export function ActivityRow({ activity, headingLevel = "h3", show = showAll }: { activity: Activity; headingLevel?: "h2" | "h3"; show?: ActivityRowShow }) {
  const Heading = headingLevel;
  const parts = activity.date ? dateParts(activity.date) : null;
  const status = availability(activity);
  const price = show.price ? activity.price : undefined;
  const places = show.places ? status : null;
  const href = `/hikes/${activity.slug}`;

  return (
    <li className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-5 gap-y-4 border-b border-border py-6 md:grid-cols-[6rem_minmax(0,1fr)] md:gap-x-8 lg:grid-cols-[6rem_minmax(0,1fr)_11.25rem_9.375rem_auto] lg:items-center">
      <div className="row-span-2 flex flex-col lg:row-span-1">
        {!show.date ? null : parts ? (
          <>
            <span className="text-overline-sm text-muted-foreground">{parts.weekday}</span>
            <span className="text-display-sm md:text-display-lg">{parts.day}</span>
            <span className="text-ui-md text-muted-foreground">{parts.month}</span>
          </>
        ) : activity.season ? (
          <span className="text-label-md text-muted-foreground">{activity.season}</span>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        {activity.kindLabel ? <p className="text-overline-sm text-primary">{activity.kindLabel}</p> : null}
        <Heading className="text-title-sm md:text-title-md">
          <Link href={href} className="underline-offset-4 hover:underline">
            {activity.title}
          </Link>
        </Heading>
        {activity.meta ? <p className="text-ui-sm text-muted-foreground md:text-ui-md">{activity.meta}</p> : null}
      </div>

      <div className="col-start-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:contents">
        {/* Empty cells stay in place on desktop so every row keeps the same columns; they collapse when stacked. */}
        {show.grade && activity.grade ? <Grade level={activity.grade} /> : <span aria-hidden="true" className="max-lg:hidden" />}
        {price !== undefined || places ? (
          <div className="flex flex-col">
            {price !== undefined ? <span className="text-price">{formatRupees(price)}</span> : null}
            {places ? <span className={cn("text-ui-md", places.limited ? "text-primary" : "text-muted-foreground")}>{places.label}</span> : null}
          </div>
        ) : (
          <span aria-hidden="true" className="max-lg:hidden" />
        )}
        {show.join ? (
          <Button asChild variant="dark" size="sm" className="lg:justify-self-end">
            <Link href={href}>
              Join<span className="sr-only">: {activity.title}</span>
            </Link>
          </Button>
        ) : null}
      </div>
    </li>
  );
}
