import { memberQuote } from "@/content/moments";

/**
 * Home copy that the owner can change in the page editor, one type per H01 section. These are the Figma texts: the
 * components' defaults and the editor's seed, so an unedited page renders exactly as designed. Lists (photos, products,
 * activities, trips) come from their own content files and are not part of this copy.
 */

/** Internal destinations an editable link may point to, so a link can't break or leave the site. */
export const homeLinkOptions = [
  { label: "Home › What's on", value: "/#whats-on" },
  { label: "Home › The club", value: "/#the-club" },
  { label: "Home › Weekly training", value: "/#training" },
  { label: "Home › Membership", value: "/#membership" },
  { label: "Home › Club rules", value: "/#club-rules" },
  { label: "Home › Treks & expeditions", value: "/#expeditions" },
  { label: "Home › Store", value: "/#store" },
  { label: "Home › How to join", value: "/#how-to-join" },
  { label: "Hikes calendar", value: "/hikes" },
  { label: "Hikes › Training", value: "/hikes?type=training" },
  { label: "Hikes › Day trips", value: "/hikes?type=day-trips" },
  { label: "Hikes › Treks & expeditions", value: "/hikes?type=treks" },
  { label: "Gallery", value: "/gallery" },
  { label: "Store", value: "/store" },
  { label: "Help", value: "/help" },
] as const;

export type HomeLink = (typeof homeLinkOptions)[number]["value"];

export const homeLinkValues = homeLinkOptions.map((option) => option.value) as [HomeLink, ...HomeLink[]];

/** Pages folded into Home on 2026-12-02: where a link saved before then now points. */
export const legacyHomeLinks: Record<string, HomeLink> = {
  "/training": "/hikes?type=training",
  "/expeditions": "/hikes?type=treks",
  "/membership": "/#membership",
  "/about": "/#the-club",
};

export const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type WeekDay = (typeof weekDays)[number];

/** Opening lines shared by most sections: overline, display heading, the muted aside. */
export type IntroCopy = { overline: string; title: string; aside: string };

export type HeroCopy = {
  overline: string;
  /** One line per row; the last row of the design is `highlight`. */
  title: string;
  highlight: string;
  intro: string;
  primaryLabel: string;
  secondaryLabel: string;
} & SectionPhoto;

/** A ready-made section's photo (lib/media ref; "" = none) and its description ("" = the library photo's own). */
export type SectionPhoto = { image: string; imageAlt: string };

export const heroCopy: HeroCopy = {
  overline: "Islamabad · Margalla Hills · Northern Pakistan",
  title: "Get outside.\nMove. Explore.",
  highlight: "Belong.",
  intro:
    "Weekly training hikes in the Margalla Hills, one-day trips to Murree and the Galyat, and bigger treks across northern Pakistan when you’re ready — with people who’ll be glad you came.",
  primaryLabel: "Find a hike this week",
  secondaryLabel: "How the club works",
  image: "photo:homeHero",
  imageAlt: "",
};

export type WhatsOnCopy = IntroCopy & { calendarLabel: string };

export const whatsOnCopy: WhatsOnCopy = {
  overline: "What's on",
  title: "Join a hike this week.",
  aside: "No experience needed for local hikes. Every group has a leader at the front and a sweep at the back.",
  calendarLabel: "See the full calendar",
};

export type ClubStage = { title: string; copy: string; meta: string; linkLabel: string; href: HomeLink };

export type ClubPathCopy = IntroCopy & { stages: ClubStage[] };

export const clubPathCopy: ClubPathCopy = {
  overline: "The club",
  title: "A community of people who go outside.",
  aside:
    "Start with a two-hour hike in the Margallas. Keep coming back, get fitter, make friends — and one day you might find yourself at K2 Basecamp with the same people.",
  stages: [
    {
      title: "Local hikes",
      copy: "Margalla Hills trails, twenty minutes from home. The easiest way to start.",
      meta: "Weekends · 2–4 hours",
      linkLabel: "Find a local hike",
      href: "/hikes",
    },
    {
      title: "Weekly training",
      copy: "Regular sessions that build trail fitness — and bring the same friendly faces every week.",
      meta: "Every week · All levels",
      linkLabel: "Training times",
      href: "/hikes?type=training",
    },
    {
      title: "One-day adventures",
      copy: "Murree, Nathia Gali and the Galyat: Mushkpuri, Miranjani, the Pipeline Track.",
      meta: "Most Saturdays · Full day",
      linkLabel: "Day trips",
      href: "/hikes?type=day-trips",
    },
    {
      title: "Bigger treks",
      copy: "Two to five days camping under real mountains in Naran, Kaghan and Fairy Meadows.",
      meta: "Monthly · 2–5 days",
      linkLabel: "Treks",
      href: "/hikes?type=treks",
    },
    {
      title: "Expeditions",
      copy: "High altitude in the Karakoram, when you're ready: K2 Basecamp, Concordia and beyond.",
      meta: "Seasonal · 1–3 weeks",
      linkLabel: "Expeditions",
      href: "/hikes?type=treks",
    },
  ],
};

export type WeeklySession = { day: WeekDay; dayLabel: string; time: string; title: string; detail: string; note: string };

export type WeeklyRhythmCopy = {
  overline: string;
  /** Line breaks are kept. */
  title: string;
  intro: string;
  facts: { text: string }[];
  linkLabel: string;
  sessions: WeeklySession[];
};

export const weeklyRhythmCopy: WeeklyRhythmCopy = {
  overline: "Weekly training",
  title: "The hills are\nour gym.",
  intro:
    "Every week, on the same trails, at the same times. Come once to try it. Come every week and you’ll be fit enough for Miranjani by spring — with people who notice when you don’t show up.",
  facts: [
    { text: "Paced groups: easy, steady and strong" },
    { text: "A leader at the front, a sweep at the back" },
    { text: "Builds the fitness for day trips and treks" },
  ],
  linkLabel: "Weekly hiker membership",
  sessions: [
    { day: "Wed", dayLabel: "Wednesday", time: "5:30 pm", title: "Training hike", detail: "Margalla trails, rotating 3, 5 and 6 · 2.5 hours", note: "All levels" },
    { day: "Sat", dayLabel: "Saturday", time: "6:00 am", title: "Day trip", detail: "Murree & the Galyat · Full day, transport included", note: "Book ahead" },
    { day: "Sun", dayLabel: "Sunday", time: "7:00 am", title: "Community hike", detail: "Margalla Hills · 3 hours, slower pace", note: "Great first hike" },
  ],
};

export type MomentsCopy = IntroCopy & { quoteLabel: string; quote: string; attribution: string; footnote: string; galleryLabel: string };

export const momentsCopy: MomentsCopy = {
  overline: "From the trail",
  title: "A week, told in photos.",
  aside: "Local hikes, training nights, day trips and treks — shot by the people who were there.",
  quoteLabel: "In their words",
  quote: memberQuote.quote,
  attribution: memberQuote.attribution,
  footnote: "06 moments — from 14 hikes this season",
  galleryLabel: "View the full gallery",
};

export type TitledItem = { title: string; copy: string };

export type MembershipCopy = IntroCopy & {
  perksTitle: string;
  perks: TitledItem[];
  rulesTitle: string;
  rules: { text: string }[];
  stepsTitle: string;
  steps: TitledItem[];
};

export const membershipCopy: MembershipCopy = {
  overline: "Membership · Weekly hikers",
  // The break shows from tablet up, as drawn.
  title: "Hike with us every week?\nMake it official.",
  aside:
    "Membership is for people who come to weekly training. You get a member card, priority places and member rates — and we get the details we need to keep you safe on the trail.",
  perksTitle: "What members get",
  perks: [
    { title: "Priority places", copy: "Weekly sessions and day trips open to members first." },
    { title: "Member rates", copy: "Lower prices on weekly training and selected day trips." },
  ],
  rulesTitle: "Club rules",
  rules: [
    { text: "Membership is for weekly hikers: join at least two training hikes before you apply." },
    { text: "Members are 18 or over. Younger hikers are welcome with a parent or guardian." },
    { text: "Bring your card, or show it on your phone, at check-in." },
    { text: "Stay with your pace group. The leader and sweep have the final say on safety." },
  ],
  stepsTitle: "How membership works",
  steps: [
    { title: "Hike with us twice", copy: "Come to two weekly training hikes, so you know the pace and we know you." },
    { title: "Apply online", copy: "Fill in the short form below — it takes about three minutes." },
    { title: "Collect your card", copy: "We'll have your card ready at your next session." },
  ],
};

export type GoFurtherCopy = { overline: string; title: string; intro: string; note: string; buttonLabel: string; listTitle: string } & SectionPhoto;

export const goFurtherCopy: GoFurtherCopy = {
  overline: "Go further",
  title: "When you’re ready for bigger mountains.",
  intro:
    "Weekly hikes build the fitness; treks and expeditions put it to use. Small groups, experienced leaders — and the people you’ve been hiking with all year.",
  note: "Not sure you’re ready? Ask us. Most people join their first expedition after a season of weekly training.",
  buttonLabel: "All treks & expeditions",
  listTitle: "Coming up",
  image: "photo:baltoro",
  imageAlt: "",
};

export type ComingSoonCopy = { overline: string; title: string; copy: string };

export const comingSoonCopy: ComingSoonCopy = {
  overline: "Coming soon",
  title: "Healthy products for active days",
  copy: "We’re developing a range of healthy food and drink for hikers. Be the first to hear when it launches.",
};

export type StoreCopy = IntroCopy & { storeLabel: string; soonOverline: string; soonTitle: string; soonCopy: string };

export const storeCopy: StoreCopy = {
  overline: "Outlanders Store",
  title: "Kit we actually hike in.",
  aside: "Gear, clothing and club merch, chosen and tested on our own trails — from Trail 3 to the Baltoro.",
  storeLabel: "Visit the store",
  soonOverline: comingSoonCopy.overline,
  soonTitle: comingSoonCopy.title,
  soonCopy: comingSoonCopy.copy,
};

export type JoinStep = TitledItem;

export type JoinCopy = { overline: string; title: string; steps: JoinStep[] };

export const joinCopy: JoinCopy = {
  overline: "How to join",
  title: "Your first hike is the hardest one to book.",
  steps: [
    { title: "Pick a hike", copy: "Start with a Sunday community hike or a Wednesday training session — no experience needed." },
    { title: "Register", copy: "We'll send the meeting point, timing and exactly what to bring." },
    { title: "Show up", copy: "Water, shoes with grip and a bit of curiosity. The group will do the rest." },
  ],
};
