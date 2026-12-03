import { io } from "next/cache";
import { Container } from "@/components/shared/container";
import { isActivityFilter, type ActivityFilter } from "@/content/activities";
import { CalendarView } from "@/features/hikes/components/calendar-view";
import { loadCatalogue } from "@/lib/server/catalogue";
import { clubDate } from "@/lib/today";

/** /hikes: every upcoming activity, filtered with the What's on tabs through `?type=` (designed, not in Figma). */
export async function CalendarSection({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).type;
  const filter: ActivityFilter = typeof raw === "string" && isActivityFilter(raw) ? raw : "all";
  const { activities } = await loadCatalogue();
  await io();
  return <CalendarView catalogue={activities} today={clubDate(new Date())} filter={filter} />;
}

export function CalendarFallback() {
  return (
    <Container aria-busy="true" className="flex flex-col gap-10 pbe-20 md:pbe-28 xl:pbe-34">
      <div className="h-12 border-b border-border" />
      <ListFallback />
    </Container>
  );
}

export function ListFallback() {
  return (
    <div className="flex flex-col border-t border-border">
      {[0, 1, 2].map((row) => (
        <div key={row} className="h-32 animate-pulse border-b border-border bg-muted/40" />
      ))}
    </div>
  );
}
