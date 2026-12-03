import type { SectionPhoto } from "@/content/home";
import type { HomeLink, IntroCopy } from "@/content/home";

/**
 * Copy for the full pages the owner can edit (Hikes, Store, Gallery, Help), verbatim from the built pages: the blocks'
 * defaults and the editor's seed, so an unedited page renders exactly as before. Lists (activities, products, photos)
 * come from the catalogue and content files, not from here.
 */

export const hikesIntroCopy: IntroCopy = {
  overline: "Hikes & trips",
  title: "Join a hike this week.",
  aside: "No experience needed for local hikes. Every group has a leader at the front and a sweep at the back.",
};

export const storeIntroCopy: IntroCopy = {
  overline: "Outlanders Store",
  title: "Kit we actually hike in.",
  aside: "Gear, clothing and club merch, chosen and tested on our own trails — from Trail 3 to the Baltoro.",
};

export const helpIntroCopy: IntroCopy = {
  overline: "Help",
  title: "Before your first hike.",
  aside: "Everything you need to join, what to bring and how we keep groups safe.",
};

export type GalleryHeroCopy = { title: string; intro: string } & SectionPhoto;

export const galleryHeroCopy: GalleryHeroCopy = {
  title: "Every week, from every angle.",
  intro: "Every local hike, training night, day trip and expedition we’ve logged — shot by the people who were there.",
  image: "photo:galleryHero",
  imageAlt: "",
};

export type HelpTopic = { anchor: string; title: string; lines: { text: string }[]; links: { label: string; href: HomeLink }[] };

export type HelpCopy = { topics: HelpTopic[]; contactTitle: string; contactText: string; contactButton: string };

/** The footer's Help links point at these anchors (`/help#safety`…); the contact block keeps `#contact`. */
export const helpCopy: HelpCopy = {
  topics: [
    {
      anchor: "how-joining-works",
      title: "How joining works",
      lines: [
        { text: "Pick a hike: start with a Sunday community hike or a Wednesday training session — no experience needed." },
        { text: "Register: we'll send the meeting point, timing and exactly what to bring." },
        { text: "Show up. The group will do the rest." },
        { text: "Membership is for weekly hikers: join at least two training hikes before you apply." },
      ],
      links: [
        { label: "Find a hike", href: "/hikes" },
        { label: "Weekly hiker membership", href: "/#membership" },
      ],
    },
    {
      anchor: "what-to-bring",
      title: "What to bring",
      lines: [
        { text: "Water, shoes with grip and a bit of curiosity." },
        { text: "For each hike, we'll send exactly what to bring with the meeting point and timing." },
        { text: "Members: bring your card, or show it on your phone, at check-in." },
      ],
      links: [{ label: "Kit we actually hike in", href: "/store" }],
    },
    {
      anchor: "safety",
      title: "Safety on the trail",
      lines: [
        { text: "Every group has a leader at the front and a sweep at the back." },
        { text: "Stay with your pace group. The leader and sweep have the final say on safety." },
        { text: "Members are 18 or over. Younger hikers are welcome with a parent or guardian." },
        { text: "Member cards carry your blood group, so the leaders have it if they ever need it." },
      ],
      links: [{ label: "Club rules", href: "/#club-rules" }],
    },
  ],
  contactTitle: "Contact",
  contactText: "The quickest way to reach the organisers is WhatsApp. Outlanders Hiking & Trekking Club — Islamabad · Rawalpindi · Northern Pakistan.",
  contactButton: "Message us on WhatsApp",
};
