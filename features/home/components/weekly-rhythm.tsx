import { Container } from "@/components/shared/container";
import { ArrowLink } from "@/components/ui/arrow-link";
import { weekDays, weeklyRhythmCopy, type WeeklyRhythmCopy, type WeeklySession } from "@/content/home";
import { homeSections } from "@/content/site";
import { cn } from "@/lib/utils";

/** H01 Weekly training: copy and facts beside the week strip. Below 1024 the strip becomes a list of the sessions. */
export function WeeklyRhythm({ headingLevel = "h2", copy = weeklyRhythmCopy }: { headingLevel?: "h1" | "h2"; copy?: WeeklyRhythmCopy }) {
  const Heading = headingLevel;
  // The design's strip repeats "Tue"; this uses the real week, one column per day, sessions placed by their day.
  const week = weekDays.map((short) => ({ short, session: copy.sessions.find((session) => session.day === short) }));
  const hasSessions = copy.sessions.length > 0;
  return (
    <section id="training" aria-labelledby="rhythm-title" className="scroll-mt-4 bg-muted py-20 md:py-28 xl:py-38">
      <Container className={cn("grid gap-12 lg:gap-16 xl:gap-22", hasSessions && "lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]")}>
        <div className="flex flex-col gap-6">
          {copy.overline ? <p className="text-overline text-muted-foreground">{copy.overline}</p> : null}
          {copy.title ? (
            <Heading id="rhythm-title" className="whitespace-pre-line text-display-sm md:text-display-md xl:text-display-lg">
              {copy.title}
            </Heading>
          ) : null}
          {copy.intro ? <p className="text-body-md text-muted-foreground">{copy.intro}</p> : null}
          {copy.facts.length > 0 ? (
          <ul className="flex flex-col border-t border-border">
            {copy.facts.map((fact, index) => (
              <li key={index} className="flex gap-4 border-b border-border py-3 text-ui-sm">
                <span aria-hidden="true" className="text-primary">
                  —
                </span>
                {fact.text}
              </li>
            ))}
          </ul>
          ) : null}
          {copy.linkLabel ? (
            <ArrowLink href={homeSections.membership} className="self-start">
              {copy.linkLabel}
            </ArrowLink>
          ) : null}
        </div>

        {/* Wide screens: the seven-day strip. */}
        {hasSessions ? (
        <ol aria-label="A typical week" className="hidden h-105 gap-2 lg:flex">
          {week.map((day) => (
            <li
              key={day.short}
              className={cn(
                "flex flex-col gap-4 p-3",
                day.session ? "flex-[3.5] rounded-sm bg-forest p-4 text-forest-foreground" : "flex-1 bg-accent text-muted-foreground",
              )}
            >
              <span className={cn("text-overline-sm", day.session && "text-highlight")}>{day.session ? day.session.dayLabel : day.short}</span>
              {day.session ? <SessionBody session={day.session} /> : null}
            </li>
          ))}
        </ol>
        ) : null}

        {/* Phones and tablets: the sessions, in week order. */}
        {hasSessions ? (
        <ul className="grid gap-3 sm:grid-cols-3 lg:hidden">
          {week.flatMap((day) => (day.session ? [day.session] : [])).map((session) => (
            <li key={session.day} className="flex flex-col gap-3 rounded-sm bg-forest p-5 text-forest-foreground">
              <span className="text-overline-sm text-highlight">{session.dayLabel}</span>
              <SessionBody session={session} />
            </li>
          ))}
        </ul>
        ) : null}
      </Container>
    </section>
  );
}

function SessionBody({ session }: { session: WeeklySession }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-2">
      {session.time ? <p className="text-display-sm">{session.time}</p> : null}
      {session.title ? <p className="text-title-xs">{session.title}</p> : null}
      {session.detail ? <p className="text-caption text-on-dark-muted">{session.detail}</p> : null}
      {session.note ? <p className="text-label-sm">{session.note}</p> : null}
    </div>
  );
}
