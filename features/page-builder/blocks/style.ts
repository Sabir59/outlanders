import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * The Style panel's vocabulary, shared by the editor's fields, the save schema and the block components.
 * Colours are the design's tokens (rendered as `var(--token)`, so a theme re-export restyles saved pages) or a custom
 * hex. Spacing and sizes are per breakpoint: mobile < 768 px ≤ tablet < 1024 px ≤ desktop, as in the site's CSS.
 */

export const colorTokens = [
  { value: "background", label: "Cream", hex: "#f5f3ec", dark: false },
  { value: "surface", label: "Paper", hex: "#faf9f5", dark: false },
  { value: "card", label: "White", hex: "#ffffff", dark: false },
  { value: "muted", label: "Stone", hex: "#ece8de", dark: false },
  { value: "accent", label: "Sand", hex: "#e2dccd", dark: false },
  { value: "highlight", label: "Peach", hex: "#eba57c", dark: false },
  { value: "border", label: "Line", hex: "#d5d1c5", dark: false },
  { value: "forest", label: "Forest", hex: "#1e3a2d", dark: true },
  { value: "night", label: "Night", hex: "#101a16", dark: true },
  { value: "foreground", label: "Ink", hex: "#17251f", dark: true },
  { value: "muted-foreground", label: "Moss", hex: "#4a5b52", dark: true },
  { value: "primary", label: "Rust", hex: "#b4532a", dark: true },
  { value: "on-dark-muted", label: "Mist", hex: "#b8bdb2", dark: false },
] as const;

export type ColorToken = (typeof colorTokens)[number]["value"];
export const colorTokenValues = colorTokens.map((token) => token.value) as [ColorToken, ...ColorToken[]];

/** "" = none (inherit), a token name, or "#rrggbb". */
export type ColorValue = string;
export const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function cssColor(value: ColorValue | undefined): string | undefined {
  if (!value) return undefined;
  if (HEX_COLOR.test(value)) return value;
  return colorTokenValues.includes(value as ColorToken) ? `var(--${value})` : undefined;
}

export function colorHex(value: ColorValue | undefined): string | undefined {
  if (!value) return undefined;
  if (HEX_COLOR.test(value)) return value;
  return colorTokens.find((token) => token.value === value)?.hex;
}

/** Dark enough that the default text should turn light (relative luminance under 0.2). */
export function isDarkColor(value: ColorValue | undefined) {
  const hex = colorHex(value);
  if (!hex) return false;
  const channel = (index: number) => {
    const c = parseInt(hex.slice(index, index + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5) < 0.2;
}

export type Responsive<T> = { desktop: T; tablet: T; mobile: T };
export const breakpoints = ["desktop", "tablet", "mobile"] as const;
export const responsive = <T>(desktop: T, tablet: T = desktop, mobile: T = tablet): Responsive<T> => ({ desktop, tablet, mobile });

/** The spacing steps offered in the panel (px). The design's own rhythm: 4-based, section padding 64–128. */
export const spacingScale = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160] as const;

export const headingSizes = [
  { value: "display-2xl", label: "Display 2XL · 104" },
  { value: "display-xl", label: "Display XL · 60" },
  { value: "display-lg", label: "Display L · 44" },
  { value: "display-md", label: "Display M · 40" },
  { value: "display-sm", label: "Display S · 34" },
  { value: "title-lg", label: "Title L · 26" },
  { value: "title-md", label: "Title M · 24" },
  { value: "title-sm", label: "Title S · 22" },
  { value: "title-xs", label: "Title XS · 18" },
  { value: "overline", label: "Overline · 13" },
] as const;
export type HeadingSize = (typeof headingSizes)[number]["value"];

export const textSizes = [
  { value: "body-xl", label: "Body XL · 21" },
  { value: "body-lg", label: "Body L · 18" },
  { value: "body-md", label: "Body M · 16" },
  { value: "body-sm", label: "Body S · 15" },
  { value: "caption", label: "Caption · 13" },
] as const;
export type TextSize = (typeof textSizes)[number]["value"];

/** Literal class names per breakpoint, so Tailwind sees every one of them. */
const typeClasses: Record<HeadingSize | TextSize, Responsive<string>> = {
  "display-2xl": { mobile: "text-display-2xl", tablet: "md:text-display-2xl", desktop: "lg:text-display-2xl" },
  "display-xl": { mobile: "text-display-xl", tablet: "md:text-display-xl", desktop: "lg:text-display-xl" },
  "display-lg": { mobile: "text-display-lg", tablet: "md:text-display-lg", desktop: "lg:text-display-lg" },
  "display-md": { mobile: "text-display-md", tablet: "md:text-display-md", desktop: "lg:text-display-md" },
  "display-sm": { mobile: "text-display-sm", tablet: "md:text-display-sm", desktop: "lg:text-display-sm" },
  "title-lg": { mobile: "text-title-lg", tablet: "md:text-title-lg", desktop: "lg:text-title-lg" },
  "title-md": { mobile: "text-title-md", tablet: "md:text-title-md", desktop: "lg:text-title-md" },
  "title-sm": { mobile: "text-title-sm", tablet: "md:text-title-sm", desktop: "lg:text-title-sm" },
  "title-xs": { mobile: "text-title-xs", tablet: "md:text-title-xs", desktop: "lg:text-title-xs" },
  overline: { mobile: "text-overline", tablet: "md:text-overline", desktop: "lg:text-overline" },
  "body-xl": { mobile: "text-body-xl", tablet: "md:text-body-xl", desktop: "lg:text-body-xl" },
  "body-lg": { mobile: "text-body-lg", tablet: "md:text-body-lg", desktop: "lg:text-body-lg" },
  "body-md": { mobile: "text-body-md", tablet: "md:text-body-md", desktop: "lg:text-body-md" },
  "body-sm": { mobile: "text-body-sm", tablet: "md:text-body-sm", desktop: "lg:text-body-sm" },
  caption: { mobile: "text-caption", tablet: "md:text-caption", desktop: "lg:text-caption" },
};

export function typeClass(size: Responsive<HeadingSize | TextSize>) {
  return cn(typeClasses[size.mobile]?.mobile, typeClasses[size.tablet]?.tablet, typeClasses[size.desktop]?.desktop);
}

export const alignments = ["left", "center", "right"] as const;
export type Align = (typeof alignments)[number];
const alignClasses: Record<Align, string> = { left: "text-start", center: "text-center", right: "text-end" };

export const visibilities = ["all", "hide-mobile", "mobile-only"] as const;
export type Visibility = (typeof visibilities)[number];
const visibilityClasses: Record<Visibility, string> = { all: "", "hide-mobile": "max-md:hidden", "mobile-only": "md:hidden" };

export const maxWidths = [
  { value: "none", label: "Full width", css: undefined },
  { value: "prose", label: "Reading · 640", css: "40rem" },
  { value: "narrow", label: "Narrow · 480", css: "30rem" },
  { value: "medium", label: "Medium · 800", css: "50rem" },
] as const;
export type MaxWidth = (typeof maxWidths)[number]["value"];

/** Every Style-panel property a block can have; each block picks the ones that make sense for it. */
export type StyleProps = {
  background: ColorValue;
  textColor: ColorValue;
  borderColor: ColorValue;
  radius: number;
  paddingY: Responsive<number>;
  paddingX: Responsive<number>;
  marginTop: Responsive<number>;
  marginBottom: Responsive<number>;
  /** Space between the blocks inside a container. */
  gap: Responsive<number>;
  align: Align;
  maxWidth: MaxWidth;
  visibility: Visibility;
};

const px = (value: number) => `${value}px`;

/** CSS variables + the literal classes that read them, for the per-breakpoint spacing. */
function responsiveVars(prefix: string, value: Responsive<number> | undefined, vars: Record<string, string>) {
  if (!value) return false;
  vars[`--${prefix}-m`] = px(value.mobile);
  vars[`--${prefix}-t`] = px(value.tablet);
  vars[`--${prefix}-d`] = px(value.desktop);
  return true;
}

/** className + style for a block's Style-panel props. Text turns light on a dark background unless a colour is set. */
export function styleProps(props: Partial<StyleProps>): { className: string; style: CSSProperties } {
  const vars: Record<string, string> = {};
  const hasPaddingY = responsiveVars("py", props.paddingY, vars);
  const hasPaddingX = responsiveVars("px", props.paddingX, vars);
  const hasMarginTop = responsiveVars("mt", props.marginTop, vars);
  const hasMarginBottom = responsiveVars("mb", props.marginBottom, vars);
  const hasGap = responsiveVars("gap", props.gap, vars);
  const maxWidth = maxWidths.find((option) => option.value === props.maxWidth)?.css;
  const textColor = cssColor(props.textColor) ?? (isDarkColor(props.background) ? "var(--night-foreground)" : undefined);

  return {
    className: cn(
      hasPaddingY && "py-(--py-m) md:py-(--py-t) lg:py-(--py-d)",
      hasPaddingX && "px-(--px-m) md:px-(--px-t) lg:px-(--px-d)",
      hasMarginTop && "mbs-(--mt-m) md:mbs-(--mt-t) lg:mbs-(--mt-d)",
      hasMarginBottom && "mbe-(--mb-m) md:mbe-(--mb-t) lg:mbe-(--mb-d)",
      hasGap && "gap-(--gap-m) md:gap-(--gap-t) lg:gap-(--gap-d)",
      props.align && alignClasses[props.align],
      props.visibility && visibilityClasses[props.visibility],
      props.borderColor && "border",
    ),
    style: {
      ...vars,
      backgroundColor: cssColor(props.background),
      color: textColor,
      borderColor: cssColor(props.borderColor),
      borderRadius: props.radius ? px(props.radius) : undefined,
      maxWidth,
      marginInlineStart: maxWidth && props.align !== "left" && props.align ? "auto" : undefined,
      marginInlineEnd: maxWidth && props.align === "center" ? "auto" : undefined,
    } as CSSProperties,
  };
}
