import { z } from "zod";
import { PAGE_SLUG_PATTERN, PAGE_SLUGS, type PageSlug } from "@/features/page-builder/schemas/page-data.schema";

/**
 * Pages the owner makes in the editor ("New page"). Each lives at `/<slug>` and is a blank canvas of blocks.
 * Its title and description are the page's browser title and search snippet; the blocks are saved like any page.
 */

/** Top-level addresses the site already answers (its pages, old addresses that redirect, system routes). */
export const RESERVED_SLUGS: readonly string[] = [
  ...PAGE_SLUGS,
  "bag",
  "sign-in",
  "edit",
  "admin",
  "api",
  "media",
  "training",
  "membership",
  "expeditions",
  "about",
  "sitemap",
  "robots",
  "favicon",
  "not-found",
];

export const customSlugSchema = z
  .string()
  .trim()
  .min(1, "Add an address.")
  .max(60, "Keep the address under 60 characters.")
  .regex(PAGE_SLUG_PATTERN,"Use lowercase letters, numbers and single hyphens, like trail-etiquette.")
  .refine((slug) => !RESERVED_SLUGS.includes(slug), "The site already uses that address. Choose another.");

export const newPageSchema = z.object({
  title: z.string().trim().min(1, "Give the page a title.").max(80, "Keep the title under 80 characters."),
  slug: customSlugSchema,
  description: z.string().trim().max(160, "Keep the description under 160 characters."),
});

export const customPageRecordSchema = newPageSchema.extend({ createdAt: z.string() });

export type NewPage = z.output<typeof newPageSchema>;
export type NewPageValues = z.input<typeof newPageSchema>;
export type CustomPageRecord = z.output<typeof customPageRecordSchema>;

export const isBuiltInPage = (slug: string): slug is PageSlug => (PAGE_SLUGS as readonly string[]).includes(slug);

/** A suggested address from a title: "Trail etiquette & safety" → "trail-etiquette-safety". */
export function slugFromTitle(title: string) {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}
