import type { DefaultComponentProps, Fields } from "@puckeditor/core";
import {
  clubPathCopy,
  comingSoonCopy,
  goFurtherCopy,
  heroCopy,
  homeLinkOptions,
  joinCopy,
  membershipCopy,
  momentsCopy,
  storeCopy,
  weekDays,
  weeklyRhythmCopy,
  whatsOnCopy,
  type ClubPathCopy,
  type ComingSoonCopy,
  type GoFurtherCopy,
  type HeroCopy,
  type IntroCopy,
  type JoinCopy,
  type MembershipCopy,
  type MomentsCopy,
  type StoreCopy,
  type WeeklyRhythmCopy,
  type WhatsOnCopy,
} from "@/content/home";
import { galleryHeroCopy, helpCopy, hikesIntroCopy, type GalleryHeroCopy, type HelpCopy } from "@/content/pages";
import type { BuildingBlockProps } from "@/features/page-builder/blocks/definitions";
import type { ReferenceBlockProps } from "@/features/page-builder/blocks/references";

/**
 * What each block exposes to the owner: label, fields, defaults. Shared by the public renderer and the editor so the
 * two can't drift. Text, photos and how many repeated items there are are editable; layout, colour and type come
 * from the design. Any text left empty isn't shown (only the H1 titles are required). Text fields are `contentEditable`: the owner clicks the text on the canvas and types, and the
 * same field also sits in the side panel.
 */

export type BlockProps = {
  Hero: HeroCopy;
  WhatsOn: WhatsOnCopy;
  ClubPath: ClubPathCopy;
  WeeklyRhythm: WeeklyRhythmCopy;
  Moments: MomentsCopy;
  Membership: MembershipCopy;
  GoFurther: GoFurtherCopy;
  Store: StoreCopy;
  HowToJoin: JoinCopy;
  PageIntro: IntroCopy;
  Calendar: Record<string, never>;
  StoreGrid: Record<string, never>;
  ComingSoon: ComingSoonCopy;
  GalleryHero: GalleryHeroCopy;
  GalleryGrid: Record<string, never>;
  HelpTopics: HelpCopy;
};

type BlockDefinition<Props extends DefaultComponentProps> = { label: string; fields: Fields<Props>; defaultProps: Props };

/** Edited on the canvas and in the panel. `line` stays on one line; `text` allows line breaks. */
const line = (label: string) => ({ type: "text" as const, label, contentEditable: true });
const text = (label: string) => ({ type: "textarea" as const, label, contentEditable: true });
const linkTo = (label: string) => ({ type: "select" as const, label, options: homeLinkOptions.map(({ label, value }) => ({ label, value })) });

const intro = { overline: line("Overline"), title: text("Heading"), aside: text("Side text") };
/** The editor replaces `image` with the photo picker (app/_page-builder/editor-config.tsx). */
const photo = { image: { type: "text" as const, label: "Photo" }, imageAlt: { type: "text" as const, label: "Describe the photo (empty = the photo’s own)" } };

/** Fresh arrays for each new block, so two blocks never share one list. */
const clone = <T>(value: T): T => structuredClone(value);

export const blockDefinitions: { [Name in keyof BlockProps]: BlockDefinition<BlockProps[Name]> } = {
  Hero: {
    label: "Hero",
    fields: {
      overline: line("Overline"),
      title: text("Heading (one line per row)"),
      highlight: line("Highlighted last row"),
      intro: text("Intro"),
      primaryLabel: line("Main button"),
      secondaryLabel: line("Second button"),
      ...photo,
    },
    defaultProps: heroCopy,
  },
  WhatsOn: {
    label: "What's on (live calendar)",
    fields: { ...intro, calendarLabel: line("Calendar link") },
    defaultProps: whatsOnCopy,
  },
  ClubPath: {
    label: "The club path",
    fields: {
      ...intro,
      stages: {
        type: "array",
        label: "Stages",
        max: 5,
        getItemSummary: (stage) => stage.title || "Stage",
        defaultItemProps: { title: "New stage", copy: "What happens at this stage.", meta: "When · How long", linkLabel: "Find out more", href: "/hikes" },
        arrayFields: { title: line("Title"), copy: text("Text"), meta: line("When · how long"), linkLabel: line("Link text"), href: linkTo("Link goes to") },
      },
    },
    defaultProps: clone(clubPathCopy),
  },
  WeeklyRhythm: {
    label: "Weekly rhythm",
    fields: {
      overline: line("Overline"),
      title: text("Heading"),
      intro: text("Intro"),
      facts: {
        type: "array",
        label: "Facts",
        max: 5,
        getItemSummary: (fact) => fact.text || "Fact",
        defaultItemProps: { text: "Something worth knowing" },
        arrayFields: { text: line("Fact") },
      },
      linkLabel: line("Membership link"),
      sessions: {
        type: "array",
        label: "Sessions in the week",
        max: 4,
        getItemSummary: (session) => `${session.day} · ${session.title || "Session"}`,
        defaultItemProps: { day: "Thu", dayLabel: "Thursday", time: "6:00 pm", title: "New session", detail: "Where · How long", note: "All levels" },
        arrayFields: {
          day: { type: "select", label: "Day", options: weekDays.map((day) => ({ label: day, value: day })) },
          dayLabel: line("Day name"),
          time: line("Time"),
          title: line("Title"),
          detail: line("Details"),
          note: line("Note"),
        },
      },
    },
    defaultProps: clone(weeklyRhythmCopy),
  },
  Moments: {
    label: "Moments",
    fields: {
      ...intro,
      quoteLabel: line("Quote label"),
      quote: text("Member quote"),
      attribution: line("Quote by"),
      footnote: line("Note under the photos"),
      galleryLabel: line("Gallery link"),
    },
    defaultProps: momentsCopy,
  },
  Membership: {
    label: "Membership",
    fields: {
      ...intro,
      perksTitle: line("Perks heading"),
      perks: {
        type: "array",
        label: "Perks",
        max: 4,
        getItemSummary: (perk) => perk.title || "Perk",
        defaultItemProps: { title: "New perk", copy: "What members get." },
        arrayFields: { title: line("Title"), copy: text("Text") },
      },
      rulesTitle: line("Rules heading"),
      rules: {
        type: "array",
        label: "Club rules",
        max: 8,
        getItemSummary: (rule) => rule.text || "Rule",
        defaultItemProps: { text: "A new club rule." },
        arrayFields: { text: text("Rule") },
      },
      stepsTitle: line("Steps heading"),
      steps: {
        type: "array",
        label: "Steps",
        max: 4,
        getItemSummary: (step) => step.title || "Step",
        defaultItemProps: { title: "New step", copy: "What happens at this step." },
        arrayFields: { title: line("Title"), copy: text("Text") },
      },
    },
    defaultProps: clone(membershipCopy),
  },
  GoFurther: {
    label: "Go further",
    fields: {
      overline: line("Overline"),
      title: text("Heading"),
      intro: text("Intro"),
      note: text("Note"),
      buttonLabel: line("Button"),
      listTitle: line("List heading"),
      ...photo,
    },
    defaultProps: goFurtherCopy,
  },
  Store: {
    label: "Store",
    fields: {
      ...intro,
      storeLabel: line("Store link"),
      soonOverline: line("Coming soon · overline"),
      soonTitle: line("Coming soon · heading"),
      soonCopy: text("Coming soon · text"),
    },
    defaultProps: storeCopy,
  },
  HowToJoin: {
    label: "How to join",
    fields: {
      overline: line("Overline"),
      title: text("Heading"),
      steps: {
        type: "array",
        label: "Steps",
        max: 4,
        getItemSummary: (step) => step.title || "Step",
        defaultItemProps: { title: "New step", copy: "What happens at this step." },
        arrayFields: { title: line("Title"), copy: text("Text") },
      },
    },
    defaultProps: clone(joinCopy),
  },

  /* The full pages' sections (Hikes, Store, Gallery, Help). The live lists come from /admin and the photo library. */
  PageIntro: {
    label: "Page heading",
    fields: { overline: line("Overline"), title: text("Heading (the page’s H1)"), aside: text("Side text") },
    defaultProps: hikesIntroCopy,
  },
  Calendar: { label: "Hikes calendar (live)", fields: {}, defaultProps: {} },
  StoreGrid: { label: "Store products (live)", fields: {}, defaultProps: {} },
  ComingSoon: {
    label: "Coming soon band",
    fields: { overline: line("Overline"), title: line("Heading"), copy: text("Text") },
    defaultProps: comingSoonCopy,
  },
  GalleryHero: {
    label: "Gallery hero",
    fields: { title: text("Heading (the page’s H1)"), intro: text("Intro"), ...photo },
    defaultProps: galleryHeroCopy,
  },
  GalleryGrid: { label: "Gallery photos", fields: {}, defaultProps: {} },
  HelpTopics: {
    label: "Help topics",
    fields: {
      topics: {
        type: "array",
        label: "Topics",
        max: 8,
        getItemSummary: (topic) => topic.title || "Topic",
        defaultItemProps: { anchor: "", title: "New topic", lines: [{ text: "Something worth knowing." }], links: [] },
        arrayFields: {
          title: line("Title"),
          anchor: { type: "text", label: "Link name (for /help#name)" },
          lines: { type: "array", label: "Lines", max: 8, getItemSummary: (item) => item.text || "Line", defaultItemProps: { text: "Something worth knowing." }, arrayFields: { text: text("Line") } },
          links: {
            type: "array",
            label: "Links",
            max: 3,
            getItemSummary: (item) => item.label || "Link",
            defaultItemProps: { label: "Find a hike", href: "/hikes" },
            arrayFields: { label: line("Link text"), href: linkTo("Link goes to") },
          },
        },
      },
      contactTitle: line("Contact heading"),
      contactText: text("Contact text"),
      contactButton: line("WhatsApp button"),
    },
    defaultProps: clone(helpCopy),
  },
};

/** Everything the page can hold: the building blocks, the club-data blocks (by code) and the ready-made H01 sections. */
export type PageBlockProps = BlockProps & BuildingBlockProps & ReferenceBlockProps;

/** The Insert panel, in Builder.io's order: layout pieces, basic content, items from /admin, then whole designed sections. */
export const blockCategories = {
  layout: { title: "Layout", components: ["Section", "Columns", "Stack", "Spacer", "Divider"] as (keyof PageBlockProps)[] },
  basics: { title: "Basics", components: ["Heading", "Text", "Image", "Button", "Card"] as (keyof PageBlockProps)[] },
  club: { title: "Hikes & store", components: ["Activity", "Product"] as (keyof PageBlockProps)[] },
  sections: {
    title: "Ready-made sections",
    components: ["Hero", "WhatsOn", "ClubPath", "WeeklyRhythm", "Moments", "Membership", "GoFurther", "Store", "HowToJoin"] as (keyof PageBlockProps)[],
  },
  pageSections: {
    title: "Page sections",
    components: ["PageIntro", "Calendar", "StoreGrid", "ComingSoon", "GalleryHero", "GalleryGrid", "HelpTopics"] as (keyof PageBlockProps)[],
  },
};
