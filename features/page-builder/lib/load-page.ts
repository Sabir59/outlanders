import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { seedPages } from "@/features/page-builder/config/seed";
import type { CustomPageRecord } from "@/features/page-builder/schemas/custom-page.schema";
import { pageDataSchema, type PageData, type PageSlug } from "@/features/page-builder/schemas/page-data.schema";
import { CUSTOM_PAGES_TAG, customPageKey, readCustomPages } from "@/lib/server/custom-pages";
import { readPageData } from "@/lib/server/pages";

/** The cache tag for a page's saved blocks, by storage key (`home`, `custom-trail-etiquette`, …). */
export const pageTag = (key: string) => `page:${key}`;

async function readValid(key: string): Promise<PageData | null> {
  try {
    const parsed = pageDataSchema.safeParse(await readPageData(key));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * The published page, or the design's seed when nothing valid is saved (first launch, a failed read).
 * Cached and tagged: publishing revalidates the tag; the short life refreshes a new deploy's prebuilt shell.
 */
export async function loadPage(slug: PageSlug): Promise<PageData> {
  "use cache";
  cacheTag(pageTag(slug));
  cacheLife("minutes");
  return (await readValid(slug)) ?? seedPages[slug];
}

/** A page the owner made, once published; null when there's no such page or it hasn't been published yet. */
export async function loadCustomPage(slug: string): Promise<{ page: CustomPageRecord; data: PageData } | null> {
  "use cache";
  cacheTag(CUSTOM_PAGES_TAG, pageTag(customPageKey(slug)));
  cacheLife("minutes");
  const page = (await readCustomPages().catch(() => [])).find((item) => item.slug === slug);
  if (!page) return null;
  const data = await readValid(customPageKey(slug));
  return data ? { page, data } : null;
}

/** Made pages that are live, for the sitemap. Publishing or deleting a made page expires the list tag too. */
export async function loadLiveCustomPages(): Promise<CustomPageRecord[]> {
  "use cache";
  cacheTag(CUSTOM_PAGES_TAG);
  cacheLife("minutes");
  const pages = await readCustomPages().catch(() => []);
  const live = await Promise.all(pages.map(async (page) => ((await loadCustomPage(page.slug)) ? page : null)));
  return live.filter((page) => page !== null);
}

/** What the editor opens for a made page: its saved blocks, or a page heading from its title and description. */
export async function readCustomPageDraft(page: CustomPageRecord): Promise<PageData> {
  return (
    (await readValid(customPageKey(page.slug))) ?? {
      root: { props: {} },
      content: [{ type: "PageIntro", props: { id: "PageIntro-seed", overline: "Outlanders", title: page.title, aside: page.description } }],
    }
  );
}
