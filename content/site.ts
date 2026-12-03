/** Site-wide copy and navigation, verbatim from the design (header, footer). */

/** `match`: the full page this link also stands for, so the link reads as current there (e.g. the calendar). */
export type NavLink = { label: string; href: string; match?: string };

export const site = {
  name: "Outlanders",
  fullName: "Outlanders Hiking & Trekking Club",
  descriptor: "Hiking & Trekking Club",
  tagline: "A community of people who go outside — from the Margalla Hills to the Karakoram. Based in Islamabad.",
  places: "Islamabad · Rawalpindi · Northern Pakistan",
  copyrightYear: 2026,
} as const;

/**
 * Home is one long page: the main links scroll to its sections (owner's call, 2026-12-02). The full pages (calendar,
 * store, product and hike pages) are reached from inside those sections.
 */
export const homeSections = {
  whatsOn: "/#whats-on",
  club: "/#the-club",
  training: "/#training",
  membership: "/#membership",
  expeditions: "/#expeditions",
  store: "/#store",
  join: "/#how-to-join",
} as const;

export const primaryNav: NavLink[] = [
  { label: "Hikes & trips", href: homeSections.whatsOn, match: "/hikes" },
  { label: "Training", href: homeSections.training },
  { label: "Membership", href: homeSections.membership },
  { label: "Expeditions", href: homeSections.expeditions },
  { label: "Store", href: homeSections.store, match: "/store" },
  { label: "About", href: homeSections.club },
];

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: "Club",
    links: [
      { label: "Hikes & trips", href: homeSections.whatsOn },
      { label: "Weekly training", href: homeSections.training },
      { label: "Membership", href: homeSections.membership },
      { label: "Treks & expeditions", href: homeSections.expeditions },
      { label: "Calendar", href: "/hikes" },
      { label: "About us", href: homeSections.club },
    ],
  },
  {
    title: "Store",
    links: [
      { label: "Hiking gear", href: "/store?category=hiking-gear" },
      { label: "Clothing", href: "/store?category=clothing" },
      { label: "Bags & bottles", href: "/store?category=bags-bottles" },
      { label: "Camping", href: "/store?category=camping" },
      { label: "Club merch", href: "/store?category=club-merch" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "How joining works", href: "/help#how-joining-works" },
      { label: "What to bring", href: "/help#what-to-bring" },
      { label: "Safety on the trail", href: "/help#safety" },
      { label: "Contact", href: "/help#contact" },
    ],
  },
];
