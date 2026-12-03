import type { StaticImageData } from "next/image";
import { resolveImage, type ImageRef } from "@/lib/media";

/**
 * The store's shape and helpers. Products live in the catalogue store and are kept up to date in /admin; the seed below
 * is verbatim from the design (Home › Store, S01 Product). Prices are whole rupees.
 */

export type ProductCategory = "hiking-gear" | "clothing" | "bags-bottles" | "camping" | "club-merch";

export const productCategories: { value: ProductCategory; label: string }[] = [
  { value: "hiking-gear", label: "Hiking gear" },
  { value: "clothing", label: "Clothing" },
  { value: "bags-bottles", label: "Bags & bottles" },
  { value: "camping", label: "Camping" },
  { value: "club-merch", label: "Club merch" },
];

/** Swatch fills map to theme roles, so no colour value lives in the UI. */
export type SwatchTone = "forest" | "secondary" | "accent" | "primary";
/** `image` = the label of the product image that shows this colour; selecting the colour shows it. */
export type ProductColour = { name: string; tone: SwatchTone; image?: string };
/** As stored: `ref` is a club photo or an upload; `tint` washes it in a theme colour, as the design's "Stone colourway" thumb does. */
export type ProductImageRecord = { ref: ImageRef; alt: string; label: string; tint?: "accent" };
/** Ready to render: the ref resolved to a next/image source. */
export type ProductImage = Omit<ProductImageRecord, "ref"> & { src: string | StaticImageData };

type ProductFields = {
  /** The memorable code page-builder blocks reference; set once, never changes (docs/app/data-plan.md §3). */
  code: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  /** The card's meta line, verbatim. Optional: absent = not shown. */
  meta?: string;
  /** The product page's description. Falls back to `meta` where the design has none. */
  description?: string;
  colours?: ProductColour[];
  sizes?: string[];
  inStock: boolean;
};

export type ProductRecord = ProductFields & { images: ProductImageRecord[] };
export type Product = ProductFields & { images: ProductImage[] };

/** The first store, seeded into the catalogue store until the owner saves from /admin. */
export const seedProducts: ProductRecord[] = [
  {
    code: "SHOP-TRAIL-BOTTLE",
    slug: "outlanders-trail-bottle",
    name: "Outlanders Trail Bottle",
    category: "bags-bottles",
    price: 3200,
    meta: "Insulated steel · 750ml",
    // Swatches drawn as #1e3a2d, #e2dccd and #b4532a. The first two use the tee's names; "Rust" is a PLACEHOLDER name.
    colours: [
      { name: "Slate Green", tone: "forest" },
      { name: "Stone", tone: "accent" },
      { name: "Rust", tone: "primary" },
    ],
    images: [{ ref: "photo:trailBottle", alt: "Outlanders Trail Bottle", label: "Bottle" }],
    inStock: true,
  },
  {
    code: "SHOP-CLUB-TEE",
    slug: "outlanders-club-tee",
    name: "Outlanders Club Tee",
    category: "clothing",
    price: 2800,
    meta: "Quick-dry fabric · S–XXL",
    description: "Quick-dry fabric in club colours. Breathable enough for training hikes, sturdy enough for everyday wear.",
    colours: [
      { name: "Slate Green", tone: "forest", image: "Flat lay" },
      { name: "Stone", tone: "accent", image: "Stone colourway" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    // Three thumbs as drawn. PLACEHOLDER: "Stone colourway" is the flat lay with a stone tint, as in Figma, until a real photo arrives.
    images: [
      { ref: "photo:clubTee", alt: "Outlanders Club Tee, flat lay", label: "Flat lay" },
      { ref: "photo:clubTee", alt: "Outlanders Club Tee, flat lay", label: "Stone colourway", tint: "accent" },
      { ref: "photo:homeHero", alt: "Hikers resting on a rocky outcrop in the Margalla Hills at dusk", label: "On the trail" },
    ],
    inStock: true,
  },
  {
    code: "SHOP-DAYPACK-22L",
    slug: "trail-daypack-22l",
    name: "Trail Daypack 22L",
    category: "hiking-gear",
    price: 8900,
    meta: "Hip belt and rain cover",
    images: [{ ref: "photo:daypack", alt: "Trail Daypack 22L", label: "Daypack" }],
    inStock: true,
  },
  {
    code: "SHOP-TREKKING-POLES",
    slug: "trekking-poles",
    name: "Trekking Poles",
    category: "hiking-gear",
    price: 6500,
    meta: "Aluminium · Sold as a pair",
    images: [{ ref: "photo:poles", alt: "A pair of aluminium trekking poles", label: "Poles" }],
    inStock: true,
  },
];

/** Resolves each image ref; an image whose photo or upload is gone is dropped rather than rendered broken. */
export function resolveProduct(record: ProductRecord): Product {
  const images = record.images.flatMap((image) => {
    const resolved = resolveImage(image.ref);
    if (!resolved) return [];
    return [{ src: resolved.src, alt: image.alt || resolved.alt, label: image.label, tint: image.tint }];
  });
  return { ...record, images };
}

/** next/image props by source: club photos blur in; uploads have no blur data. Both are served as stored (next.config). */
export function photoProps(src: string | StaticImageData) {
  return typeof src === "string" ? ({ placeholder: "empty", unoptimized: true } as const) : ({ placeholder: "blur" } as const);
}

export function categoryLabel(category: ProductCategory) {
  return productCategories.find((item) => item.value === category)?.label ?? category;
}

export function isProductCategory(value: string | undefined): value is ProductCategory {
  return productCategories.some((item) => item.value === value);
}
