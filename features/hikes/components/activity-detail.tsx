import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Grade } from "@/components/shared/grade";
import { ArrowLink } from "@/components/ui/arrow-link";
import { activityWhen, availability, MAX_PLACES_PER_REQUEST, type Activity } from "@/content/activities";
import { JoinPanel } from "@/features/hikes/components/join-panel";

/** Facts every group shares, verbatim from the design's What's on and How to join copy. */
const GOOD_TO_KNOW = [
  "Every group has a leader at the front and a sweep at the back.",
  "Water, shoes with grip and a bit of curiosity. The group will do the rest.",
  "We'll send the meeting point, timing and exactly what to bring.",
];

/** /hikes/[slug]: the facts on the left, the join panel on the right (designed, not in Figma). */
export function ActivityDetail({ activity, url }: { activity: Activity; url: string }) {
  const status = availability(activity);
  const when = activityWhen(activity);
  const maxPlaces = activity.placesLeft === undefined ? MAX_PLACES_PER_REQUEST : Math.min(activity.placesLeft, MAX_PLACES_PER_REQUEST);

  // Only the facts the owner filled in; the grid closes up around the rest.
  const facts: { term: string; detail: React.ReactNode }[] = [];
  if (when) facts.push({ term: "When", detail: when });
  if (activity.place) facts.push({ term: "Where", detail: activity.place });
  if (activity.duration) facts.push({ term: "How long", detail: activity.duration });
  if (activity.grade) facts.push({ term: "Grade", detail: <Grade level={activity.grade} /> });
  if (activity.spec) facts.push({ term: "The trip", detail: activity.spec });

  return (
    <Container className="flex flex-col gap-10 pbs-8 pbe-20 md:pbs-10 md:pbe-28 xl:pbe-34">
      <Link href="/hikes" className="inline-flex min-h-11 items-center gap-2 self-start text-label-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
        All hikes &amp; trips
      </Link>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16 xl:gap-24">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            {activity.kindLabel ? <p className="text-overline text-primary">{activity.kindLabel}</p> : null}
            <h1 className="text-display-sm text-balance md:text-display-lg xl:text-display-xl">{activity.title}</h1>
            {activity.meta ? <p className="text-body-lg text-muted-foreground">{activity.meta}</p> : null}
          </div>

          {facts.length > 0 ? (
          <dl className="grid border-t border-border sm:grid-cols-2 sm:gap-x-8">
            {facts.map((fact) => (
              <div key={fact.term} className="flex flex-col gap-1 border-b border-border py-5">
                <dt className="text-overline-sm text-muted-foreground">{fact.term}</dt>
                <dd className="text-ui-md">{fact.detail}</dd>
              </div>
            ))}
          </dl>
          ) : null}

          <div className="flex flex-col gap-4">
            <h2 className="text-title-sm">Good to know</h2>
            <ul className="flex flex-col gap-3">
              {GOOD_TO_KNOW.map((line) => (
                <li key={line} className="flex gap-4 text-body-md">
                  <span aria-hidden="true" className="text-primary">
                    —
                  </span>
                  {line}
                </li>
              ))}
            </ul>
            <ArrowLink href="/help#what-to-bring" className="self-start">
              What to bring
            </ArrowLink>
          </div>
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <JoinPanel
            title={activity.title}
            kindLabel={activity.kindLabel}
            when={when}
            url={url}
            unitPrice={activity.price}
            maxPlaces={maxPlaces}
            availabilityLabel={status?.label}
            limited={status?.limited ?? false}
          />
        </div>
      </div>
    </Container>
  );
}
