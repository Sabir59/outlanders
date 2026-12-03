import { z } from "zod";
import {
  clubPathCopy,
  comingSoonCopy,
  goFurtherCopy,
  heroCopy,
  homeLinkValues,
  joinCopy,
  legacyHomeLinks,
  membershipCopy,
  momentsCopy,
  storeCopy,
  weekDays,
  weeklyRhythmCopy,
  whatsOnCopy,
} from "@/content/home";
import { galleryHeroCopy, helpCopy, hikesIntroCopy } from "@/content/pages";
import { buildingBlockDefaults } from "@/features/page-builder/blocks/definitions";
import { isImageRef } from "@/features/page-builder/blocks/media";
import { referenceBlockDefaults } from "@/features/page-builder/blocks/references";
import {
  alignments,
  colorTokenValues,
  headingSizes,
  HEX_COLOR,
  maxWidths,
  textSizes,
  visibilities,
  type HeadingSize,
  type MaxWidth,
  type TextSize,
} from "@/features/page-builder/blocks/style";
import { CODE_PATTERN } from "@/lib/catalogue";

/**
 * A saved page in Puck's data shape: `content` is the ordered blocks, `root` the page-level props (none yet).
 * Validated in the editor before publish and again in the save route. Block names match the Figma H01 sections.
 * A block saved before a field existed gets that field's design default, so older saved pages keep loading.
 * In the ready-made sections only the H1 titles are required: any other text left empty simply isn't shown.
 */

const line = (max: number) => z.string().trim().min(1, "Can’t be empty.").max(max, `Keep it under ${max} characters.`);
const optionalLine = (max: number) => z.string().trim().max(max, `Keep it under ${max} characters.`);
const id = z.string().min(1).max(100);

const block = <T extends string, S extends z.ZodRawShape>(type: T, defaults: object, shape: S) =>
  z.object({
    type: z.literal(type),
    props: z.preprocess((props) => (props && typeof props === "object" ? { ...defaults, ...props } : props), z.object({ id, ...shape })),
  });

/** A section's photo: a club photo, an upload, or "" for none (the section closes up). */
const photo = {
  image: z.string().refine(isImageRef, "That photo isn’t available any more. Choose it again."),
  imageAlt: optionalLine(200),
};

const intro = { overline: optionalLine(60), title: optionalLine(120), aside: optionalLine(320) };
const titled = (titleMax: number, copyMax: number) => z.object({ title: optionalLine(titleMax), copy: optionalLine(copyMax) });

const heroBlock = block("Hero", heroCopy, {
  overline: optionalLine(80),
  title: line(80),
  highlight: optionalLine(40),
  intro: optionalLine(320),
  primaryLabel: optionalLine(40),
  secondaryLabel: optionalLine(40),
  ...photo,
});

const whatsOnBlock = block("WhatsOn", whatsOnCopy, { ...intro, calendarLabel: optionalLine(40) });

const clubPathBlock = block("ClubPath", clubPathCopy, {
  ...intro,
  stages: z
    .array(
      z.object({
        title: optionalLine(40),
        copy: optionalLine(200),
        meta: optionalLine(60),
        linkLabel: optionalLine(40),
        // A page saved before Training/Expeditions/Membership/About moved into Home keeps loading, pointed at the new place.
        href: z.preprocess((href) => (typeof href === "string" ? (legacyHomeLinks[href] ?? href) : href), z.enum(homeLinkValues)),
      }),
    )
    .max(5, "Up to five stages (the trail drawing has five)."),
});

const weeklyRhythmBlock = block("WeeklyRhythm", weeklyRhythmCopy, {
  overline: optionalLine(60),
  title: optionalLine(80),
  intro: optionalLine(400),
  facts: z.array(z.object({ text: optionalLine(80) })).max(5, "Up to five facts."),
  linkLabel: optionalLine(40),
  sessions: z
    .array(
      z.object({
        day: z.enum(weekDays),
        dayLabel: optionalLine(20),
        time: optionalLine(20),
        title: optionalLine(40),
        detail: optionalLine(90),
        note: optionalLine(40),
      }),
    )
    .max(4, "Up to four sessions a week.")
    .refine((sessions) => new Set(sessions.map((session) => session.day)).size === sessions.length, {
      message: "Two sessions are on the same day. Give each session its own day.",
    }),
});

const momentsBlock = block("Moments", momentsCopy, {
  ...intro,
  quoteLabel: optionalLine(30),
  quote: optionalLine(200),
  attribution: optionalLine(60),
  footnote: optionalLine(80),
  galleryLabel: optionalLine(40),
});

const membershipBlock = block("Membership", membershipCopy, {
  ...intro,
  perksTitle: optionalLine(40),
  perks: z.array(titled(40, 160)).max(4, "Up to four perks."),
  rulesTitle: optionalLine(40),
  rules: z.array(z.object({ text: optionalLine(200) })).max(8, "Up to eight rules."),
  stepsTitle: optionalLine(40),
  steps: z.array(titled(40, 160)).max(4, "Up to four steps."),
});

const goFurtherBlock = block("GoFurther", goFurtherCopy, {
  overline: optionalLine(60),
  title: optionalLine(90),
  intro: optionalLine(400),
  note: optionalLine(240),
  buttonLabel: optionalLine(40),
  listTitle: optionalLine(40),
  ...photo,
});

const storeBlock = block("Store", storeCopy, {
  ...intro,
  storeLabel: optionalLine(40),
  soonOverline: optionalLine(40),
  soonTitle: optionalLine(80),
  soonCopy: optionalLine(240),
});

const howToJoinBlock = block("HowToJoin", joinCopy, {
  overline: optionalLine(40),
  title: optionalLine(90),
  steps: z.array(titled(40, 200)).max(4, "Up to four steps."),
});

/* The full pages' sections (Hikes, Store, Gallery, Help). */

const ANCHOR = /^$|^[a-z][a-z0-9-]*$/;
const pageIntroBlock = block("PageIntro", hikesIntroCopy, { ...intro, title: line(120) });
const calendarBlock = block("Calendar", {}, {});
const storeGridBlock = block("StoreGrid", {}, {});
const comingSoonBlock = block("ComingSoon", comingSoonCopy, { overline: optionalLine(40), title: optionalLine(80), copy: optionalLine(240) });
const galleryHeroBlock = block("GalleryHero", galleryHeroCopy, { title: line(120), intro: optionalLine(320), ...photo });
const galleryGridBlock = block("GalleryGrid", {}, {});
const helpTopicsBlock = block("HelpTopics", helpCopy, {
  topics: z
    .array(
      z.object({
        anchor: z.string().trim().max(40).regex(ANCHOR, "Link names use lowercase letters, numbers and dashes, e.g. what-to-bring."),
        title: optionalLine(60),
        lines: z.array(z.object({ text: optionalLine(300) })).max(8, "Up to eight lines."),
        links: z.array(z.object({ label: optionalLine(40), href: z.enum(homeLinkValues) })).max(3, "Up to three links."),
      }),
    )
    .max(8, "Up to eight topics."),
  contactTitle: optionalLine(60),
  contactText: optionalLine(400),
  contactButton: optionalLine(40),
});

/* Building blocks (features/page-builder/blocks): the Style panel's values, nested blocks in slots. */

const d = buildingBlockDefaults;
const colorValue = z.union([z.literal(""), z.enum(colorTokenValues), z.string().regex(HEX_COLOR, "Use a colour like #1e3a2d.")]);
const pixels = (max = 400) => z.number().int().min(0).max(max);
const perDevice = <S extends z.ZodType>(value: S) => z.object({ desktop: value, tablet: value, mobile: value });
const spacing = perDevice(pixels());
const imageRef = z.string().refine(isImageRef, "That photo isn’t available any more. Choose it again.");
const SAFE_LINK = /^(?:\/(?!\/)[^\s]*|#[A-Za-z][\w-]*|https:\/\/[^\s]+|mailto:[^\s@]+@[^\s@]+|tel:\+?[\d\s-]{5,20})$/;
const linkValue = z.string().trim().max(500).regex(SAFE_LINK, "Links can go to a site page, an https:// address, mailto: or tel:.");
const richText = z
  .string()
  .max(20000, "That text is too long for one block. Split it into two.")
  .refine((html) => !/<\s*(script|iframe|object|embed|style)|\son\w+\s*=|javascript:/i.test(html), "That text contains code that can’t be published.");
const blockText = (max: number) => z.string().max(max, `Keep it under ${max} characters.`);
const visibility = z.enum(visibilities);
const align = z.enum(alignments);
const margins = { marginTop: spacing, marginBottom: spacing, visibility };

/** Nested blocks are validated recursively; their exact shape is checked by the union below. */
const slot = () => z.array(z.lazy((): z.ZodType<unknown> => nestedBlockSchema)).max(60, "Too many blocks in one container.");

const sectionBlock = block("Section", d.Section, {
  content: slot(),
  width: z.enum(["page", "medium", "prose", "full"]),
  contentAlign: align,
  background: colorValue,
  textColor: colorValue,
  backgroundImage: imageRef,
  overlay: z.enum(["none", "light", "dark"]),
  paddingY: spacing,
  gap: spacing,
  radius: pixels(64),
  visibility,
  anchor: z.string().trim().max(40).regex(/^$|^[a-z][a-z0-9-]*$/, "Anchor names use lowercase letters, numbers and dashes, e.g. winter-treks."),
});

const columnsBlock = block("Columns", d.Columns, {
  ...margins,
  column1: slot(),
  column2: slot(),
  column3: slot(),
  column4: slot(),
  count: z.union([z.literal(2), z.literal(3), z.literal(4)]),
  ratio: z.enum(["equal", "wide-left", "wide-right"]),
  tablet: z.enum(["columns", "two", "stack"]),
  mobile: z.enum(["stack", "two"]),
  verticalAlign: z.enum(["start", "center", "end", "stretch"]),
  gap: spacing,
});

const stackBlock = block("Stack", d.Stack, {
  ...margins,
  content: slot(),
  direction: z.enum(["vertical", "horizontal"]),
  mobileDirection: z.enum(["same", "vertical"]),
  alignItems: z.enum(["start", "center", "end", "stretch"]),
  justify: z.enum(["start", "center", "end", "between"]),
  wrap: z.boolean(),
  gap: spacing,
  background: colorValue,
  textColor: colorValue,
  borderColor: colorValue,
  radius: pixels(64),
  paddingY: spacing,
  paddingX: spacing,
});

const spacerBlock = block("Spacer", d.Spacer, { height: perDevice(pixels()), visibility });

const dividerBlock = block("Divider", d.Divider, { ...margins, color: colorValue, thickness: z.union([z.literal(1), z.literal(2)]) });

const headingBlock = block("Heading", d.Heading, {
  ...margins,
  text: line(200),
  level: z.enum(["h1", "h2", "h3", "h4", "p"]),
  size: perDevice(z.enum(headingSizes.map((size) => size.value) as [HeadingSize, ...HeadingSize[]])),
  textColor: colorValue,
  align,
  maxWidth: z.enum(maxWidths.map((width) => width.value) as [MaxWidth, ...MaxWidth[]]),
});

const textBlock = block("Text", d.Text, {
  ...margins,
  text: richText,
  size: perDevice(z.enum(textSizes.map((size) => size.value) as [TextSize, ...TextSize[]])),
  textColor: colorValue,
  align,
  maxWidth: z.enum(maxWidths.map((width) => width.value) as [MaxWidth, ...MaxWidth[]]),
});

const imageBlock = block("Image", d.Image, {
  ...margins,
  image: imageRef,
  alt: blockText(200),
  caption: blockText(200),
  aspect: z.enum(["auto", "16/9", "3/2", "4/3", "1/1", "4/5", "21/9"]),
  fit: z.enum(["cover", "contain"]),
  focus: z.enum(["center", "top", "bottom"]),
  radius: pixels(64),
  align,
  maxWidth: z.enum(maxWidths.map((width) => width.value) as [MaxWidth, ...MaxWidth[]]),
});

const buttonBlock = block("Button", d.Button, {
  ...margins,
  label: line(40),
  href: linkValue,
  newTab: z.boolean(),
  variant: z.enum(["primary", "dark", "outline", "ghost-light", "on-dark"]),
  size: z.enum(["sm", "default", "lg"]),
  arrow: z.boolean(),
  align,
  fullWidthOnMobile: z.boolean(),
});

const cardBlock = block("Card", d.Card, {
  ...margins,
  image: imageRef,
  alt: blockText(200),
  aspect: z.enum(["16/9", "3/2", "4/3", "1/1", "4/5"]),
  overline: blockText(40),
  title: line(80),
  headingLevel: z.enum(["h2", "h3", "h4"]),
  text: blockText(400),
  linkLabel: blockText(40),
  href: z.union([z.literal(""), linkValue]),
  background: colorValue,
  textColor: colorValue,
  borderColor: colorValue,
  radius: pixels(64),
  paddingY: spacing,
  paddingX: spacing,
});

/** A catalogue code, or empty until one is picked. An unknown code still saves: it may be archived or not created yet. */
const itemCode = z.union([z.literal(""), z.string().max(32).regex(CODE_PATTERN, "Pick the item from the list.")]);
const r = referenceBlockDefaults;

const activityRefBlock = block("Activity", r.Activity, {
  ...margins,
  code: itemCode,
  showDate: z.boolean(),
  showGrade: z.boolean(),
  showPrice: z.boolean(),
  showPlaces: z.boolean(),
  showJoin: z.boolean(),
});

const productRefBlock = block("Product", r.Product, { ...margins, code: itemCode, showPrice: z.boolean(), showMeta: z.boolean(), showColours: z.boolean() });

/** What may sit inside a Section, Columns or Stack. */
const nestedBlockSchema = z.discriminatedUnion("type", [
  columnsBlock,
  stackBlock,
  spacerBlock,
  dividerBlock,
  headingBlock,
  textBlock,
  imageBlock,
  buttonBlock,
  cardBlock,
  activityRefBlock,
  productRefBlock,
]);

export const pageBlockSchema = z.discriminatedUnion("type", [
  heroBlock,
  whatsOnBlock,
  clubPathBlock,
  weeklyRhythmBlock,
  momentsBlock,
  membershipBlock,
  goFurtherBlock,
  storeBlock,
  howToJoinBlock,
  pageIntroBlock,
  calendarBlock,
  storeGridBlock,
  comingSoonBlock,
  galleryHeroBlock,
  galleryGridBlock,
  helpTopicsBlock,
  sectionBlock,
  columnsBlock,
  stackBlock,
  spacerBlock,
  dividerBlock,
  headingBlock,
  textBlock,
  imageBlock,
  buttonBlock,
  cardBlock,
  activityRefBlock,
  productRefBlock,
]);

type AnyBlock = { type: string; props: Record<string, unknown> };
/** Blocks that carry the page's H1. */
const H1_BLOCKS = new Set(["Hero", "PageIntro", "GalleryHero"]);
const SLOT_KEYS = ["content", "column1", "column2", "column3", "column4"] as const;

/** Every block on the page, nested ones included. */
function allBlocks(blocks: readonly AnyBlock[]): AnyBlock[] {
  return blocks.flatMap((item) => [item, ...SLOT_KEYS.flatMap((key) => (Array.isArray(item.props[key]) ? allBlocks(item.props[key] as AnyBlock[]) : []))]);
}

export const pageDataSchema = z
  .object({
    root: z.object({ props: z.object({}).optional() }).default({}),
    content: z.array(pageBlockSchema).max(60),
    zones: z.object({}).optional(),
  })
  .superRefine((data, context) => {
    const blocks = allBlocks(data.content as AnyBlock[]);
    if (blocks.length > 400) context.addIssue({ code: "custom", path: ["content"], message: "The page has too many blocks. Split it up or remove some." });
    const mainHeadings = blocks.filter((item) => H1_BLOCKS.has(item.type) || (item.type === "Heading" && item.props.level === "h1")).length;
    if (data.content.filter((item) => H1_BLOCKS.has(item.type)).length > 1) {
      context.addIssue({ code: "custom", path: ["content"], message: "A page can have only one hero or page heading (it holds the page’s main heading)." });
    } else if (mainHeadings > 1) {
      context.addIssue({ code: "custom", path: ["content"], message: "A page can have only one H1 (main heading). The hero or page heading has one; set your heading to H2." });
    }
  });

/** The pages the editor can open; titles and addresses are in config/pages.ts. */
export const PAGE_SLUGS = ["home", "hikes", "store", "gallery", "help"] as const;
export const pageSlugSchema = z.enum(PAGE_SLUGS);

/** A page address: lowercase words joined by single hyphens. Pages the owner makes use it too (custom-page.schema.ts). */
export const PAGE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A built-in page or one the owner made; the publish route checks a made page exists. */
export const publishPageSchema = z.object({ slug: z.string().max(60).regex(PAGE_SLUG_PATTERN, "That page doesn’t exist."), data: pageDataSchema });

export type PageBlock = z.output<typeof pageBlockSchema>;
export type PageData = z.output<typeof pageDataSchema>;
export type PageSlug = z.output<typeof pageSlugSchema>;
export type PublishPageValues = z.input<typeof publishPageSchema>;
