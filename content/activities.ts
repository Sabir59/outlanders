import { formatDay, formatRange } from "@/lib/format";
import { usefulTabs } from "@/lib/tabs";

/** O/Grade levels; the design draws Easy, Moderate and Challenging, and the K2 spec line says Strenuous. */
export type GradeLevel = "easy" | "moderate" | "challenging" | "strenuous";

/**
 * The club calendar's shape and helpers. The entries live in the catalogue store and are kept up to date in /admin;
 * the seed below is verbatim from the design (Home › What's on, Hero › Next up, Go further). Dates are ISO (yyyy-mm-dd), prices whole rupees.
 * PLACEHOLDER DATES: the design's October 2026 calendar, moved 8 weeks on (same weekdays) until the owner sends the real one.
 */

export type ActivityKind = "community" | "training" | "day-trip" | "trek" | "expedition";

export type Activity = {
  /** The memorable code page-builder blocks reference; set once, never changes (docs/app/data-plan.md §3). */
  code: string;
  slug: string;
  kind: ActivityKind;
  /** The rust overline in the What's on rows, e.g. "One-day trip" or "Trek · 4 days". Optional, like every detail below: absent = not shown. */
  kindLabel?: string;
  title: string;
  /** First day. Absent for seasonal expeditions whose dates aren't fixed yet. */
  date?: string;
  endDate?: string;
  /** Shown instead of a date when there's none, e.g. "April 2027". */
  season?: string;
  time?: string;
  place?: string;
  /** How long it takes, for the hero's Next up card ("2.5 hours", "Full day"). */
  duration?: string;
  /** The row's meta line, verbatim. */
  meta?: string;
  /** The Go further list's spec line, for treks and expeditions. */
  spec?: string;
  grade?: GradeLevel;
  /** Per person. Absent = no price shown (asked over WhatsApp). */
  price?: number;
  /** Absent = no limit and nothing shown. */
  placesLeft?: number;
};

/** The first calendar, seeded into the store (lib/server/catalogue.ts) until the owner saves from /admin. */
export const seedActivities: Activity[] = [
  {
    code: "TRAIN-EVENING-1202",
    slug: "evening-training-hike-2026-12-02",
    kind: "training",
    kindLabel: "Weekly training",
    title: "Evening training hike",
    date: "2026-12-02",
    time: "5:30 pm",
    place: "Trail 3, Margalla Hills",
    duration: "2.5 hours",
    meta: "Trail 3, Margalla Hills · 5:30 pm · 2.5 hours",
    grade: "moderate",
    price: 500,
  },
  {
    code: "TRIP-MUSHKPURI-1205",
    slug: "mushkpuri-top-2026-12-05",
    kind: "day-trip",
    kindLabel: "One-day trip",
    title: "Mushkpuri Top",
    date: "2026-12-05",
    time: "6:00 am",
    place: "Nathia Gali",
    duration: "Full day",
    meta: "Nathia Gali · Departs Islamabad 6:00 am · Full day",
    grade: "moderate",
    price: 4500,
    placesLeft: 6,
  },
  {
    code: "HIKE-SUNDAY-1206",
    slug: "sunday-morning-hike-2026-12-06",
    kind: "community",
    kindLabel: "Community hike",
    title: "Sunday morning hike",
    date: "2026-12-06",
    time: "7:00 am",
    place: "Trail 5, Margalla Hills",
    duration: "3 hours",
    meta: "Trail 5, Margalla Hills · 7:00 am · 3 hours",
    grade: "easy",
    price: 500,
  },
  {
    code: "TRAIN-EVENING-1209",
    slug: "evening-training-hike-2026-12-09",
    kind: "training",
    kindLabel: "Weekly training",
    title: "Evening training hike",
    date: "2026-12-09",
    time: "5:30 pm",
    place: "Trail 6, Margalla Hills",
    duration: "2.5 hours",
    meta: "Trail 6, Margalla Hills · 5:30 pm · 2.5 hours",
    grade: "moderate",
    price: 500,
  },
  {
    code: "TRIP-MIRANJANI-1212",
    slug: "miranjani-summit-2026-12-12",
    kind: "day-trip",
    kindLabel: "One-day trip",
    title: "Miranjani summit",
    date: "2026-12-12",
    time: "5:30 am",
    place: "Nathia Gali",
    duration: "Full day",
    meta: "Nathia Gali · Departs Islamabad 5:30 am · Full day",
    grade: "challenging",
    price: 5000,
    placesLeft: 11,
  },
  {
    code: "TREK-FAIRY-MEADOWS-1217",
    slug: "fairy-meadows-beyal-camp-2026-12-17",
    kind: "trek",
    kindLabel: "Trek · 4 days",
    title: "Fairy Meadows & Beyal Camp",
    date: "2026-12-17",
    endDate: "2026-12-20",
    place: "Gilgit-Baltistan",
    duration: "4 days",
    meta: "Gilgit-Baltistan · 17–20 Dec · Transport, camping and meals",
    spec: "4 days · up to 3,500m · Challenging",
    grade: "challenging",
    price: 42000,
    placesLeft: 4,
  },
  {
    code: "TREK-RAKAPOSHI-2027",
    slug: "rakaposhi-basecamp-2027",
    kind: "trek",
    kindLabel: "Trek · 3 days",
    title: "Rakaposhi Basecamp",
    season: "April 2027",
    place: "Gilgit-Baltistan",
    duration: "3 days",
    meta: "Dates to be confirmed · April 2027",
    spec: "3 days · up to 3,500m · Challenging",
    grade: "challenging",
  },
  {
    code: "EXPED-K2-2027",
    slug: "k2-basecamp-concordia-2027",
    kind: "expedition",
    kindLabel: "Expedition · 18 days",
    title: "K2 Basecamp & Concordia",
    season: "June 2027",
    place: "Karakoram",
    duration: "18 days",
    meta: "Dates to be confirmed · June 2027",
    spec: "18 days · up to 5,150m · Strenuous · Fitness check required",
    grade: "strenuous",
  },
];

/** "Sat 5 Dec 2026 · 6:00 am", "17–20 Dec 2026" or the season, for headers and WhatsApp messages. */
export function activityWhen(activity: Activity) {
  if (!activity.date) return activity.season ?? "";
  if (activity.endDate) return `${formatRange(activity.date, activity.endDate)} ${activity.endDate.slice(0, 4)}`;
  return [formatDay(activity.date, true), activity.time].filter(Boolean).join(" · ");
}

/** The hero's Next up title: day trips read "Day trip: Mushkpuri Top" as drawn. */
export function nextUpTitle(activity: Activity) {
  return activity.kind === "day-trip" ? `Day trip: ${activity.title}` : activity.title;
}

/** The design turns "6 places left" and "4 places left" rust but leaves "11 places left" muted. */
const LOW_PLACES = 6;

/** The availability line: "6 places left" (rust when few), or null when no limit is set (nothing is shown). */
export function availability(activity: Activity): { label: string; limited: boolean } | null {
  if (activity.placesLeft === undefined) return null;
  if (activity.placesLeft === 0) return { label: "Full", limited: true };
  return { label: `${activity.placesLeft} ${activity.placesLeft === 1 ? "place" : "places"} left`, limited: activity.placesLeft <= LOW_PLACES };
}

/** Most people per WhatsApp request when an activity has no fixed limit. */
export const MAX_PLACES_PER_REQUEST = 10;

/** Dated activities in date order (the calendar); seasonal ones are listed with treks & expeditions. */
export function datedActivities(activities: Activity[]) {
  return activities.filter((activity) => activity.date).sort((a, b) => (a.date! < b.date! ? -1 : 1));
}

export function bigTrips(activities: Activity[]) {
  return activities.filter((activity) => activity.kind === "trek" || activity.kind === "expedition");
}

/** The What's on tabs, in the design's order. */
export const activityFilters = [
  { value: "all", label: "All upcoming" },
  { value: "this-week", label: "This week" },
  { value: "this-weekend", label: "This weekend" },
  { value: "training", label: "Training" },
  { value: "day-trips", label: "Day trips" },
  { value: "treks", label: "Treks & expeditions" },
] as const;

export type ActivityFilter = (typeof activityFilters)[number]["value"];

export function isActivityFilter(value: string | undefined): value is ActivityFilter {
  return activityFilters.some((filter) => filter.value === value);
}

/** Day of week for an ISO date, 0 = Sunday. */
function weekday(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function addDays(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/**
 * Upcoming activities for a tab, from `today` (ISO, the club's local date). Weeks run Monday–Sunday;
 * "this weekend" is the coming Saturday and Sunday. Treks & expeditions add the seasonal entries after the dated ones.
 */
export function upcomingActivities(activities: Activity[], today: string, filter: ActivityFilter = "all") {
  const upcoming = datedActivities(activities).filter((activity) => activity.date! >= today || (activity.endDate ?? "") >= today);
  const day = weekday(today);
  const sunday = addDays(today, (7 - day) % 7);
  const saturday = day === 0 ? today : addDays(today, 6 - day);

  switch (filter) {
    case "this-week":
      return upcoming.filter((activity) => activity.date! <= sunday);
    case "this-weekend":
      return upcoming.filter((activity) => activity.date! >= saturday && activity.date! <= sunday);
    case "training":
      return upcoming.filter((activity) => activity.kind === "training");
    case "day-trips":
      return upcoming.filter((activity) => activity.kind === "day-trip");
    case "treks":
      return [
        ...upcoming.filter((activity) => activity.kind === "trek" || activity.kind === "expedition"),
        ...bigTrips(activities).filter((activity) => !activity.date),
      ];
    default:
      return upcoming;
  }
}

/** The What's on tabs that have something of their own to show today (lib/tabs.ts); none when there's nothing to filter. */
export function activityTabs(activities: Activity[], today: string, active: ActivityFilter) {
  return usefulTabs(activityFilters, (value) => upcomingActivities(activities, today, value).length, "all", active);
}
