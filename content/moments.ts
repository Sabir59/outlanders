import type { StaticImageData } from "next/image";
import { resolveImage, type ImageRef } from "@/lib/media";
import { usefulTabs } from "@/lib/tabs";

/**
 * Gallery moments. The list is the owner's (kept in /admin › Gallery, stored by lib/server/gallery.ts); the seed below
 * is verbatim from G01 Gallery (order and captions) and Home › Gallery, so the site looks as designed on day one.
 */

export type MomentCategory = "local-hikes" | "weekly-training" | "day-trips" | "treks" | "expeditions";

export const momentCategories: { value: MomentCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "local-hikes", label: "Local hikes" },
  { value: "weekly-training", label: "Weekly training" },
  { value: "day-trips", label: "One-day adventures" },
  { value: "treks", label: "Bigger treks" },
  { value: "expeditions", label: "Expeditions" },
];

/** The rust label on each cell, as drawn ("Day trip", not the tab's "One-day adventures"). */
export const momentCategoryLabels: Record<MomentCategory, string> = {
  "local-hikes": "Local hike",
  "weekly-training": "Weekly training",
  "day-trips": "Day trip",
  treks: "Trek",
  expeditions: "Expedition",
};

/** One gallery photo as stored. Only the photo and its category are needed; anything else left empty isn't shown. */
export type MomentRecord = {
  id: string;
  image: ImageRef;
  category: MomentCategory;
  caption?: string;
  /** For people who can't see the photo; falls back to the caption, then the library photo's own description. */
  alt?: string;
  /** Shown in Home › Gallery (the first five ticked). */
  onHome?: boolean;
};

/** A moment ready to render. `height` is the drawn cell height at the 411 px column width, which sets its shape. */
export type Moment = {
  id: string;
  category: MomentCategory;
  categoryLabel: string;
  caption?: string;
  photo: { src: string | StaticImageData; alt: string };
  height: number;
};

/** G01 draws nine cell heights; photos take them in turn so the masonry keeps its rhythm whatever is uploaded. */
const GALLERY_HEIGHTS = [458, 298, 338, 378, 318, 358, 298, 418, 298];
/** Home › Gallery's five drawn heights, in order. */
export const HOME_HEIGHTS = [620, 280, 460, 360, 300];
export const HOME_LIMIT = HOME_HEIGHTS.length;

export const seedMoments: MomentRecord[] = [
  { id: "first-light-trail-3", category: "local-hikes", caption: "First light, Trail 3", image: "photo:firstLightTrail3" },
  { id: "lunch-stop-galyat", category: "day-trips", caption: "Lunch stop, Murree & the Galyat", image: "photo:lunchStopGalyat", onHome: true },
  { id: "basecamp-rakaposhi", category: "expeditions", caption: "Basecamp, Rakaposhi", image: "photo:basecampRakaposhi", onHome: true },
  { id: "evening-training-trail-5", category: "weekly-training", caption: "Evening training hike, Trail 5", image: "photo:eveningTrainingTrail5", onHome: true },
  { id: "summit-morning-miranjani", category: "treks", caption: "Summit morning, Miranjani", image: "photo:summitMiranjani", onHome: true },
  { id: "sunday-morning-margalla", category: "local-hikes", caption: "Sunday morning hike, Margalla Hills", image: "photo:sundayMargalla", onHome: true },
  { id: "valley-trail-galyat", category: "day-trips", caption: "Valley trail, Murree & the Galyat", image: "photo:valleyGalyat" },
  { id: "evening-group-trail-3", category: "weekly-training", caption: "Evening group, Trail 3", image: "photo:eveningGroupTrail3" },
  { id: "ridge-line-golden-hour", category: "treks", caption: "Ridge line, golden hour", image: "photo:galleryHero" },
];

/** Records → renderable moments, in order; a record whose photo is gone is left out. */
export function resolveMoments(records: MomentRecord[]): Moment[] {
  const moments: Moment[] = [];
  for (const record of records) {
    const image = resolveImage(record.image);
    if (!image) continue;
    moments.push({
      id: record.id,
      category: record.category,
      categoryLabel: momentCategoryLabels[record.category],
      caption: record.caption || undefined,
      photo: { src: image.src, alt: record.alt || record.caption || image.alt },
      height: GALLERY_HEIGHTS[moments.length % GALLERY_HEIGHTS.length]!,
    });
  }
  return moments;
}

/** Home › Gallery: the ticked moments (the first five), or the first five when none are ticked, with the drawn heights. */
export function homeMoments(records: MomentRecord[]) {
  const ticked = records.filter((record) => record.onHome);
  return resolveMoments(ticked.length > 0 ? ticked : records)
    .slice(0, HOME_LIMIT)
    .map((moment, index) => ({ moment, height: HOME_HEIGHTS[index]! }));
}

export const memberQuote = {
  quote: "I joined for one Sunday hike. Six months later I was training every week for Miranjani.",
  attribution: "Member since 2023",
};

export function isMomentCategory(value: string | undefined): value is MomentCategory {
  return momentCategories.some((item) => item.value !== "all" && item.value === value);
}

/** The gallery tabs worth showing for these photos (lib/tabs.ts). */
export function momentTabs(moments: Pick<Moment, "category">[], active: string) {
  return usefulTabs(momentCategories, (value) => (value === "all" ? moments.length : moments.filter((moment) => moment.category === value).length), "all", active);
}
