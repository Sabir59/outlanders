import { z } from "zod";
import type { Activity, ActivityKind, GradeLevel } from "@/content/activities";
import type { ProductCategory, ProductRecord, SwatchTone } from "@/content/products";
import { isImageRef } from "@/lib/media";

/**
 * The catalogue's records as stored and edited in /admin: activities (hikes, training, trips, treks, expeditions) and
 * store products. One schema per type, shared by the admin forms, the save route and the store's read path, so a
 * record that reaches the site has always passed the same rules (docs/app/data-plan.md).
 */

export const CATALOGUE_STATUSES = ["draft", "published", "archived"] as const;
export type CatalogueStatus = (typeof CATALOGUE_STATUSES)[number];
export const statusLabels: Record<CatalogueStatus, string> = { draft: "Draft", published: "Live", archived: "Archived" };

export type CatalogueType = "activity" | "product";
export type Stored<T> = T & { status: CatalogueStatus; updatedAt: string };
export type StoredActivity = Stored<Activity>;
export type StoredProduct = Stored<ProductRecord>;

/** HIKE-MUSHKPURI-1205: capitals, digits and single dashes. Set once; blocks keep pointing at it. */
export const CODE_PATTERN = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const activityKinds: { value: ActivityKind; label: string }[] = [
  { value: "community", label: "Community hike" },
  { value: "training", label: "Weekly training" },
  { value: "day-trip", label: "Day trip" },
  { value: "trek", label: "Trek" },
  { value: "expedition", label: "Expedition" },
];
export const gradeLevels: { value: GradeLevel; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "moderate", label: "Moderate" },
  { value: "challenging", label: "Challenging" },
  { value: "strenuous", label: "Strenuous" },
];
export const swatchTones: { value: SwatchTone; label: string }[] = [
  { value: "forest", label: "Forest green" },
  { value: "secondary", label: "Secondary" },
  { value: "accent", label: "Stone" },
  { value: "primary", label: "Rust" },
];
const productCategoryValues = ["hiking-gear", "clothing", "bags-bottles", "camping", "club-merch"] as const satisfies readonly ProductCategory[];

const required = (label: string, max: number) => z.string().trim().min(1, `Add ${label}.`).max(max, `Keep it under ${max} characters.`);
/** Empty inputs arrive as "" from the form; store them as absent. */
const optional = (max: number) =>
  z.preprocess((value) => (typeof value === "string" && value.trim() === "" ? undefined : value), z.string().trim().max(max, `Keep it under ${max} characters.`).optional());
const optionalWhole = (label: string, max: number) =>
  z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? undefined : typeof value === "string" ? Number(value) : value),
    z.number({ error: `${label} must be a whole number.` }).int(`${label} must be a whole number.`).min(0, `${label} can’t be negative.`).max(max, `${label} looks too high.`).optional(),
  );
const optionalDate = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z
    .string()
    .regex(ISO_DATE, "Use a date like 2026-12-05.")
    .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "That date doesn’t exist.")
    .optional(),
);

export const codeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(3, "Codes are at least 3 characters.")
  .max(32, "Keep codes under 32 characters.")
  .regex(CODE_PATTERN, "Use capitals, digits and single dashes, like HIKE-MUSHKPURI-1205.");
export const slugSchema = z
  .string()
  .trim()
  .min(3, "Add the page address.")
  .max(80, "Keep the address under 80 characters.")
  .regex(SLUG_PATTERN, "Use lowercase letters, digits and dashes, like mushkpuri-top-2026-12-05.");
export const statusSchema = z.enum(CATALOGUE_STATUSES);

export const activityRecordSchema = z
  .object({
    code: codeSchema,
    slug: slugSchema,
    status: statusSchema,
    kind: z.enum(["community", "training", "day-trip", "trek", "expedition"]),
    kindLabel: optional(40),
    title: required("a title", 80),
    date: optionalDate,
    endDate: optionalDate,
    season: optional(40),
    time: optional(20),
    place: optional(80),
    duration: optional(40),
    meta: optional(140),
    spec: optional(140),
    grade: z.preprocess((value) => (value === "" ? undefined : value), z.enum(["easy", "moderate", "challenging", "strenuous"]).optional()),
    price: optionalWhole("The price", 10_000_000),
    placesLeft: optionalWhole("Places left", 999),
  })
  .superRefine((value, context) => {
    if (!value.date && !value.season) context.addIssue({ code: "custom", path: ["date"], message: "Add a date, or a season if dates aren’t fixed yet." });
    if (value.endDate && !value.date) context.addIssue({ code: "custom", path: ["date"], message: "Add the first day too." });
    if (value.endDate && value.date && value.endDate < value.date) context.addIssue({ code: "custom", path: ["endDate"], message: "The last day can’t be before the first." });
  });

const productImageSchema = z.object({
  ref: z.string().min(1, "Choose a photo.").refine(isImageRef, "That photo isn’t available any more. Choose it again."),
  alt: required("a short description of the photo", 160),
  label: required("a label", 40),
  tint: z.preprocess((value) => (value === "" || value === false ? undefined : value), z.literal("accent").optional()),
});

const productColourSchema = z.object({
  name: required("the colour name", 30),
  tone: z.enum(["forest", "secondary", "accent", "primary"]),
  image: optional(40),
});

/** Sizes are typed as "S, M, L"; stored as a list. */
const sizesSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.split(",").map((size) => size.trim()).filter(Boolean) : value),
  z.array(z.string().max(12, "Keep each size short, like XL or 42.")).max(12, "Up to 12 sizes.").optional(),
);

export const productRecordSchema = z
  .object({
    code: codeSchema,
    slug: slugSchema,
    status: statusSchema,
    name: required("the product name", 80),
    category: z.enum(productCategoryValues),
    price: z.preprocess(
      (value) => (value === "" ? undefined : typeof value === "string" ? Number(value) : value),
      z.number({ error: "Add the price in rupees." }).int("Use whole rupees.").min(0, "The price can’t be negative.").max(10_000_000, "That price looks too high."),
    ),
    meta: optional(80),
    description: optional(600),
    colours: z.array(productColourSchema).max(8, "Up to 8 colours.").optional(),
    sizes: sizesSchema,
    images: z.array(productImageSchema).max(8, "Up to 8 photos."),
    inStock: z.boolean(),
  })
  .superRefine((value, context) => {
    const labels = value.images.map((image) => image.label);
    labels.forEach((label, index) => {
      if (labels.indexOf(label) !== index) context.addIssue({ code: "custom", path: ["images", index, "label"], message: "Each photo needs its own label." });
    });
    value.colours?.forEach((colour, index) => {
      if (colour.image && !labels.includes(colour.image))
        context.addIssue({ code: "custom", path: ["colours", index, "image"], message: "Pick one of the photo labels, or leave it empty." });
    });
    const sizes = value.sizes ?? [];
    if (new Set(sizes).size !== sizes.length) context.addIssue({ code: "custom", path: ["sizes"], message: "List each size once." });
  });

export type ActivityRecordInput = z.input<typeof activityRecordSchema>;
export type ActivityRecordValues = z.output<typeof activityRecordSchema>;
export type ProductRecordInput = z.input<typeof productRecordSchema>;
export type ProductRecordValues = z.output<typeof productRecordSchema>;

/** POST /api/catalogue: create a new record, or update one by its (unchangeable) code. */
export const saveCatalogueSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("activity"), mode: z.enum(["create", "update"]), item: activityRecordSchema }),
  z.object({ type: z.literal("product"), mode: z.enum(["create", "update"]), item: productRecordSchema }),
]);
export type SaveCatalogueInput = z.input<typeof saveCatalogueSchema>;
export type SaveCatalogue = z.output<typeof saveCatalogueSchema>;

/** Strips the storage fields off a record for the site. */
export function withoutStatus<T extends { status: CatalogueStatus; updatedAt?: string }>(item: T): Omit<T, "status" | "updatedAt"> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- dropping the storage fields
  const { status, updatedAt, ...rest } = item;
  return rest;
}
