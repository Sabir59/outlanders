import { z } from "zod";
import type { MomentCategory } from "@/content/moments";
import { isImageRef } from "@/lib/media";

/**
 * The gallery as the owner saves it from /admin › Gallery: the whole ordered list at once (it's one document, like a
 * page). Checked on every write and every read, so a photo that reaches the site has always passed these rules.
 */

export const GALLERY_MAX = 200;
export const MOMENT_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const momentCategoryValues = ["local-hikes", "weekly-training", "day-trips", "treks", "expeditions"] as const satisfies readonly MomentCategory[];

const optional = (max: number) =>
  z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), z.string().trim().max(max, `Keep it under ${max} characters.`).optional());

export const momentRecordSchema = z.object({
  id: z.string().min(1).max(80).regex(MOMENT_ID_PATTERN),
  image: z.string().min(1, "Choose a photo, or remove this row.").refine(isImageRef, "That photo isn’t available any more. Choose it again."),
  category: z.enum(momentCategoryValues, { error: "Choose where it belongs." }),
  caption: optional(120),
  alt: optional(160),
  onHome: z.boolean().optional(),
});

export const gallerySchema = z
  .object({ moments: z.array(momentRecordSchema).max(GALLERY_MAX, `Up to ${GALLERY_MAX} photos.`) })
  .superRefine((value, context) => {
    const ids = value.moments.map((moment) => moment.id);
    ids.forEach((id, index) => {
      if (ids.indexOf(id) !== index) context.addIssue({ code: "custom", path: ["moments", index, "id"], message: "Each photo needs its own id." });
    });
  });

export type GalleryInput = z.input<typeof gallerySchema>;
export type GalleryValues = z.output<typeof gallerySchema>;

/** A fresh id for a new row: short, url-safe, unique enough for one owner's list. */
export function newMomentId() {
  return `photo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
