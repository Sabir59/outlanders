import type { Slot } from "@puckeditor/core";
import type { ImageRef } from "./media";
import { responsive, type Align, type ColorValue, type HeadingSize, type Responsive, type StyleProps, type TextSize, type Visibility } from "./style";

/**
 * The building blocks: Builder.io-style layout and content pieces the owner composes into new sections. Each one has
 * a Content tab (what it says or shows) and a Style tab (picked from `StyleProps`). Defaults are a sensible
 * starting point in the design's language: tokens, type scale, 2 px buttons, 4 px radius.
 */

/** Internal page, `#anchor`, https URL, mailto: or tel:. */
export type LinkValue = string;

type Spacing = Pick<StyleProps, "marginTop" | "marginBottom" | "visibility">;

export type SectionProps = Pick<StyleProps, "background" | "textColor" | "paddingY" | "gap" | "radius" | "visibility"> & {
  content: Slot;
  width: "page" | "medium" | "prose" | "full";
  contentAlign: Align;
  backgroundImage: ImageRef;
  overlay: "none" | "light" | "dark";
  anchor: string;
};

export type ColumnsProps = Spacing &
  Pick<StyleProps, "gap"> & {
    column1: Slot;
    column2: Slot;
    column3: Slot;
    column4: Slot;
    count: 2 | 3 | 4;
    ratio: "equal" | "wide-left" | "wide-right";
    tablet: "columns" | "two" | "stack";
    mobile: "stack" | "two";
    verticalAlign: "start" | "center" | "end" | "stretch";
  };

export type StackProps = Spacing &
  Pick<StyleProps, "gap" | "background" | "textColor" | "borderColor" | "radius" | "paddingY" | "paddingX"> & {
    content: Slot;
    direction: "vertical" | "horizontal";
    mobileDirection: "same" | "vertical";
    alignItems: "start" | "center" | "end" | "stretch";
    justify: "start" | "center" | "end" | "between";
    wrap: boolean;
  };

export type SpacerProps = { height: Responsive<number>; visibility: Visibility };

export type DividerProps = Spacing & { color: ColorValue; thickness: 1 | 2 };

export type HeadingProps = Spacing &
  Pick<StyleProps, "textColor" | "align" | "maxWidth"> & {
    text: string;
    level: "h1" | "h2" | "h3" | "h4" | "p";
    size: Responsive<HeadingSize>;
  };

export type TextProps = Spacing &
  Pick<StyleProps, "textColor" | "align" | "maxWidth"> & {
    text: string;
    size: Responsive<TextSize>;
  };

export type ImageProps = Spacing &
  Pick<StyleProps, "radius" | "align" | "maxWidth"> & {
    image: ImageRef;
    alt: string;
    caption: string;
    aspect: "auto" | "16/9" | "3/2" | "4/3" | "1/1" | "4/5" | "21/9";
    fit: "cover" | "contain";
    focus: "center" | "top" | "bottom";
  };

export type ButtonProps = Spacing & {
  label: string;
  href: LinkValue;
  newTab: boolean;
  variant: "primary" | "dark" | "outline" | "ghost-light" | "on-dark";
  size: "sm" | "default" | "lg";
  arrow: boolean;
  align: Align;
  fullWidthOnMobile: boolean;
};

export type CardProps = Spacing &
  Pick<StyleProps, "background" | "textColor" | "borderColor" | "radius" | "paddingY" | "paddingX"> & {
    image: ImageRef;
    alt: string;
    aspect: "16/9" | "3/2" | "4/3" | "1/1" | "4/5";
    overline: string;
    title: string;
    headingLevel: "h2" | "h3" | "h4";
    text: string;
    linkLabel: string;
    href: LinkValue;
  };

export type BuildingBlockProps = {
  Section: SectionProps;
  Columns: ColumnsProps;
  Stack: StackProps;
  Spacer: SpacerProps;
  Divider: DividerProps;
  Heading: HeadingProps;
  Text: TextProps;
  Image: ImageProps;
  Button: ButtonProps;
  Card: CardProps;
};

export type BuildingBlockName = keyof BuildingBlockProps;

const noMargin = { marginTop: responsive(0), marginBottom: responsive(0), visibility: "all" as const };

/** Starting props for a freshly dropped block. Slots start empty. */
export const buildingBlockDefaults: { [Name in BuildingBlockName]: BuildingBlockProps[Name] } = {
  Section: {
    content: [],
    width: "page",
    contentAlign: "left",
    background: "",
    textColor: "",
    backgroundImage: "",
    overlay: "none",
    paddingY: responsive(128, 96, 64),
    gap: responsive(24, 24, 20),
    radius: 0,
    visibility: "all",
    anchor: "",
  },
  Columns: {
    ...noMargin,
    column1: [],
    column2: [],
    column3: [],
    column4: [],
    count: 2,
    ratio: "equal",
    tablet: "columns",
    mobile: "stack",
    verticalAlign: "start",
    gap: responsive(48, 32, 32),
  },
  Stack: {
    ...noMargin,
    content: [],
    direction: "vertical",
    mobileDirection: "same",
    alignItems: "start",
    justify: "start",
    wrap: true,
    gap: responsive(16),
    background: "",
    textColor: "",
    borderColor: "",
    radius: 0,
    paddingY: responsive(0),
    paddingX: responsive(0),
  },
  Spacer: { height: responsive(64, 48, 32), visibility: "all" },
  Divider: { ...noMargin, marginTop: responsive(24), marginBottom: responsive(24), color: "border", thickness: 1 },
  Heading: {
    ...noMargin,
    text: "A clear heading for this section",
    level: "h2",
    size: { desktop: "display-lg", tablet: "display-md", mobile: "display-sm" },
    textColor: "",
    align: "left",
    maxWidth: "medium",
  },
  Text: {
    ...noMargin,
    text: "<p>Say what this section is about in a sentence or two. Keep it plain and specific.</p>",
    size: responsive<TextSize>("body-lg", "body-lg", "body-md"),
    textColor: "",
    align: "left",
    maxWidth: "prose",
  },
  Image: {
    ...noMargin,
    image: "photo:sundayMargalla",
    alt: "",
    caption: "",
    aspect: "3/2",
    fit: "cover",
    focus: "center",
    radius: 0,
    align: "left",
    maxWidth: "none",
  },
  Button: {
    ...noMargin,
    label: "See the hikes",
    href: "/hikes",
    newTab: false,
    variant: "primary",
    size: "default",
    arrow: true,
    align: "left",
    fullWidthOnMobile: false,
  },
  Card: {
    ...noMargin,
    image: "photo:summitMiranjani",
    alt: "",
    aspect: "4/3",
    overline: "Day trip",
    title: "Summit morning, Miranjani",
    headingLevel: "h3",
    text: "A steady climb through pine forest to one of the best views in the Galyat.",
    linkLabel: "See the trip",
    href: "/hikes",
    background: "card",
    textColor: "",
    borderColor: "border",
    radius: 4,
    paddingY: responsive(24, 24, 20),
    paddingX: responsive(24, 24, 20),
  },
};
