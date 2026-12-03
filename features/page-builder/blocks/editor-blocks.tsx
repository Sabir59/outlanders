"use client";

import type { ReactNode } from "react";
import { FieldGroup, FieldTab, type Fields } from "@puckeditor/core";
import { CardBlock, ImageBlock, NESTED_BLOCKS, SpacerBlock } from "./components";
import type { BuildingBlockProps } from "./definitions";
import { colorField, imageField, linkField, responsiveNumberField, responsiveSelectField } from "./editor-fields";
import { siteBuildingBlocks, type BuildingBlockConfigs } from "./site-blocks";
import { headingSizes, maxWidths, textSizes } from "./style";

/**
 * The building blocks in the editor: every block's panel has a Content tab and a Style tab, Builder.io-style.
 * Text is also editable on the canvas (click and type); rich text gets a formatting bar.
 */

export type Rendered = Partial<Record<string, ReactNode>>;

const line = (label: string, placeholder?: string) => ({ type: "text" as const, label, placeholder, contentEditable: true });
const text = (label: string) => ({ type: "textarea" as const, label, contentEditable: true });
export const radio = <T extends string | number | boolean>(label: string, options: { label: string; value: T }[]) => ({ type: "radio" as const, label, options });
const select = <T extends string | number>(label: string, options: readonly { label: string; value: T }[]) => ({ type: "select" as const, label, options: [...options] });

const alignOptions = [
  { label: "Left", value: "left" as const },
  { label: "Center", value: "center" as const },
  { label: "Right", value: "right" as const },
];
export const yesNo = [
  { label: "Yes", value: true },
  { label: "No", value: false },
];
const visibilityField = select("Show on", [
  { label: "Every device", value: "all" as const },
  { label: "Tablet and desktop only", value: "hide-mobile" as const },
  { label: "Mobile only", value: "mobile-only" as const },
]);
const maxWidthField = select(
  "Max width",
  maxWidths.map(({ value, label }) => ({ value, label })),
);
const radiusField = { type: "number" as const, label: "Corner radius (px)", min: 0, max: 64, step: 1 };
export const spacingFields = {
  marginTop: responsiveNumberField("Space above (px)"),
  marginBottom: responsiveNumberField("Space below (px)"),
  visibility: visibilityField,
};

/** Content | Style tabs, Style split into collapsible groups like Builder.io's Style panel. */
export function tabs(content: ReactNode, groups: { label: string; children: ReactNode }[]) {
  return (
    <>
      <FieldTab label="Content">{content}</FieldTab>
      <FieldTab label="Style">
        {groups.map((group) => (
          <FieldGroup key={group.label} label={group.label} collapsible defaultExpanded>
            {group.children}
          </FieldGroup>
        ))}
      </FieldTab>
    </>
  );
}

export const spacingGroup = (fields: Rendered) => ({
  label: "Spacing & visibility",
  children: (
    <>
      {fields.marginTop}
      {fields.marginBottom}
      {fields.visibility}
    </>
  ),
});

const nestedHint = <p className="px-4 py-3 text-[13px] leading-5 text-(--puck-color-grey-04)">Drag blocks from the left into this one on the canvas.</p>;

export const editorBuildingBlocks: BuildingBlockConfigs = {
  Section: {
    ...siteBuildingBlocks.Section,
    fields: {
      content: { type: "slot", allow: NESTED_BLOCKS },
      anchor: { type: "text", label: "Anchor name (for links like /#name)", placeholder: "e.g. winter-treks" },
      width: select("Content width", [
        { label: "Page (1440, with margins)", value: "page" as const },
        { label: "Medium (960)", value: "medium" as const },
        { label: "Reading (700)", value: "prose" as const },
        { label: "Edge to edge", value: "full" as const },
      ]),
      contentAlign: radio("Align content", alignOptions),
      gap: responsiveNumberField("Space between blocks (px)"),
      paddingY: responsiveNumberField("Padding top & bottom (px)"),
      background: colorField("Background colour"),
      backgroundImage: imageField("Background photo"),
      overlay: radio("Photo overlay", [
        { label: "None", value: "none" as const },
        { label: "Light", value: "light" as const },
        { label: "Dark", value: "dark" as const },
      ]),
      textColor: colorField("Text colour (none = automatic)"),
      radius: radiusField,
      visibility: visibilityField,
    } as Fields<BuildingBlockProps["Section"]>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      tabs(
        <>
          {nestedHint}
          {fields.anchor}
        </>,
        [
          { label: "Layout", children: <>{fields.width}{fields.contentAlign}{fields.gap}{fields.paddingY}</> },
          { label: "Background", children: <>{fields.background}{fields.backgroundImage}{fields.overlay}</> },
          { label: "Typography", children: <>{fields.textColor}</> },
          { label: "Border & visibility", children: <>{fields.radius}{fields.visibility}</> },
        ],
      ),
  },
  Columns: {
    ...siteBuildingBlocks.Columns,
    fields: {
      column1: { type: "slot", allow: NESTED_BLOCKS },
      column2: { type: "slot", allow: NESTED_BLOCKS },
      column3: { type: "slot", allow: NESTED_BLOCKS },
      column4: { type: "slot", allow: NESTED_BLOCKS },
      count: radio("Columns", [
        { label: "2", value: 2 as const },
        { label: "3", value: 3 as const },
        { label: "4", value: 4 as const },
      ]),
      ratio: select("Widths (2 columns)", [
        { label: "Equal · 50 / 50", value: "equal" as const },
        { label: "Wide left · 66 / 33", value: "wide-left" as const },
        { label: "Wide right · 33 / 66", value: "wide-right" as const },
      ]),
      tablet: select("On tablet", [
        { label: "Same as desktop", value: "columns" as const },
        { label: "Two per row", value: "two" as const },
        { label: "Stacked", value: "stack" as const },
      ]),
      mobile: select("On mobile", [
        { label: "Stacked", value: "stack" as const },
        { label: "Two per row", value: "two" as const },
      ]),
      verticalAlign: select("Vertical alignment", [
        { label: "Top", value: "start" as const },
        { label: "Middle", value: "center" as const },
        { label: "Bottom", value: "end" as const },
        { label: "Stretch to tallest", value: "stretch" as const },
      ]),
      gap: responsiveNumberField("Gap between columns (px)"),
      ...spacingFields,
    } as Fields<BuildingBlockProps["Columns"]>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      tabs(<>{nestedHint}{fields.count}{fields.ratio}</>, [
        { label: "Layout", children: <>{fields.verticalAlign}{fields.gap}</> },
        { label: "Responsive", children: <>{fields.tablet}{fields.mobile}</> },
        spacingGroup(fields),
      ]),
  },
  Stack: {
    ...siteBuildingBlocks.Stack,
    fields: {
      content: { type: "slot", allow: NESTED_BLOCKS },
      direction: radio("Direction", [
        { label: "Vertical", value: "vertical" as const },
        { label: "Horizontal", value: "horizontal" as const },
      ]),
      mobileDirection: radio("On mobile", [
        { label: "Same", value: "same" as const },
        { label: "Vertical", value: "vertical" as const },
      ]),
      wrap: radio("Wrap onto new lines", yesNo),
      alignItems: select("Align items", [
        { label: "Start", value: "start" as const },
        { label: "Center", value: "center" as const },
        { label: "End", value: "end" as const },
        { label: "Stretch", value: "stretch" as const },
      ]),
      justify: select("Distribute", [
        { label: "Start", value: "start" as const },
        { label: "Center", value: "center" as const },
        { label: "End", value: "end" as const },
        { label: "Space between", value: "between" as const },
      ]),
      gap: responsiveNumberField("Gap (px)"),
      paddingY: responsiveNumberField("Padding top & bottom (px)"),
      paddingX: responsiveNumberField("Padding left & right (px)"),
      background: colorField("Background colour"),
      textColor: colorField("Text colour (none = automatic)"),
      borderColor: colorField("Border colour"),
      radius: radiusField,
      ...spacingFields,
    } as Fields<BuildingBlockProps["Stack"]>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      tabs(nestedHint, [
        { label: "Layout", children: <>{fields.direction}{fields.mobileDirection}{fields.wrap}{fields.alignItems}{fields.justify}{fields.gap}</> },
        { label: "Box", children: <>{fields.paddingY}{fields.paddingX}{fields.background}{fields.textColor}{fields.borderColor}{fields.radius}</> },
        spacingGroup(fields),
      ]),
  },
  Spacer: {
    ...siteBuildingBlocks.Spacer,
    fields: { height: responsiveNumberField("Height (px)", 400), visibility: visibilityField },
    render: (props) => <SpacerBlock {...props} editing />,
  },
  Divider: {
    ...siteBuildingBlocks.Divider,
    fields: {
      color: colorField("Line colour", false),
      thickness: radio("Thickness", [
        { label: "1 px", value: 1 as const },
        { label: "2 px", value: 2 as const },
      ]),
      ...spacingFields,
    } as Fields<BuildingBlockProps["Divider"]>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      tabs(<>{fields.color}{fields.thickness}</>, [spacingGroup(fields)]),
  },
  Heading: {
    ...siteBuildingBlocks.Heading,
    fields: {
      text: text("Heading"),
      level: select("Heading level (for screen readers and search)", [
        { label: "H1 · page title (one per page)", value: "h1" as const },
        { label: "H2 · section heading", value: "h2" as const },
        { label: "H3 · sub-heading", value: "h3" as const },
        { label: "H4 · small heading", value: "h4" as const },
        { label: "Not a heading (styled text)", value: "p" as const },
      ]),
      size: responsiveSelectField("Size", headingSizes),
      textColor: colorField("Colour (none = automatic)"),
      align: radio("Align", alignOptions),
      maxWidth: maxWidthField,
      ...spacingFields,
    } as Fields<BuildingBlockProps["Heading"]>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      tabs(<>{fields.text}{fields.level}</>, [
        { label: "Typography", children: <>{fields.size}{fields.textColor}{fields.align}{fields.maxWidth}</> },
        spacingGroup(fields),
      ]),
  },
  Text: {
    ...siteBuildingBlocks.Text,
    fields: {
      text: {
        type: "richtext",
        label: "Text",
        contentEditable: true,
        options: { heading: false, codeBlock: false, code: false, horizontalRule: false, textAlign: false },
      },
      size: responsiveSelectField("Size", textSizes),
      textColor: colorField("Colour (none = automatic)"),
      align: radio("Align", alignOptions),
      maxWidth: maxWidthField,
      ...spacingFields,
    } as Fields<BuildingBlockProps["Text"]>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      tabs(<>{fields.text}</>, [
        { label: "Typography", children: <>{fields.size}{fields.textColor}{fields.align}{fields.maxWidth}</> },
        spacingGroup(fields),
      ]),
  },
  Image: {
    ...siteBuildingBlocks.Image,
    fields: {
      image: imageField("Photo"),
      alt: { type: "text", label: "Describe the photo (alt text). Empty = the club photo’s own description, or decoration." },
      caption: line("Caption (optional)"),
      aspect: select("Shape", [
        { label: "Original", value: "auto" as const },
        { label: "Landscape · 3:2", value: "3/2" as const },
        { label: "Landscape · 4:3", value: "4/3" as const },
        { label: "Wide · 16:9", value: "16/9" as const },
        { label: "Panorama · 21:9", value: "21/9" as const },
        { label: "Square · 1:1", value: "1/1" as const },
        { label: "Portrait · 4:5", value: "4/5" as const },
      ]),
      fit: radio("Fit", [
        { label: "Fill (crop)", value: "cover" as const },
        { label: "Whole photo", value: "contain" as const },
      ]),
      focus: radio("Keep in view when cropping", [
        { label: "Centre", value: "center" as const },
        { label: "Top", value: "top" as const },
        { label: "Bottom", value: "bottom" as const },
      ]),
      radius: radiusField,
      align: radio("Align", alignOptions),
      maxWidth: maxWidthField,
      ...spacingFields,
    } as Fields<BuildingBlockProps["Image"]>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      tabs(<>{fields.image}{fields.alt}{fields.caption}</>, [
        { label: "Shape & crop", children: <>{fields.aspect}{fields.fit}{fields.focus}{fields.radius}</> },
        { label: "Layout", children: <>{fields.align}{fields.maxWidth}</> },
        spacingGroup(fields),
      ]),
    render: (props) => <ImageBlock {...props} editing />,
  },
  Button: {
    ...siteBuildingBlocks.Button,
    fields: {
      label: line("Button text"),
      href: linkField("Link goes to"),
      newTab: radio("Open in a new tab", yesNo),
      variant: select("Style", [
        { label: "Primary · rust", value: "primary" as const },
        { label: "Dark", value: "dark" as const },
        { label: "Outline", value: "outline" as const },
        { label: "Outline on dark", value: "ghost-light" as const },
        { label: "Light on dark", value: "on-dark" as const },
      ]),
      size: radio("Size", [
        { label: "S", value: "sm" as const },
        { label: "M", value: "default" as const },
        { label: "L", value: "lg" as const },
      ]),
      arrow: radio("Arrow", yesNo),
      align: radio("Align", alignOptions),
      fullWidthOnMobile: radio("Full width on mobile", yesNo),
      ...spacingFields,
    } as Fields<BuildingBlockProps["Button"]>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      tabs(<>{fields.label}{fields.href}{fields.newTab}</>, [
        { label: "Appearance", children: <>{fields.variant}{fields.size}{fields.arrow}</> },
        { label: "Layout", children: <>{fields.align}{fields.fullWidthOnMobile}</> },
        spacingGroup(fields),
      ]),
  },
  Card: {
    ...siteBuildingBlocks.Card,
    fields: {
      image: imageField("Photo"),
      alt: { type: "text", label: "Describe the photo (alt text)" },
      aspect: select("Photo shape", [
        { label: "Landscape · 3:2", value: "3/2" as const },
        { label: "Landscape · 4:3", value: "4/3" as const },
        { label: "Wide · 16:9", value: "16/9" as const },
        { label: "Square · 1:1", value: "1/1" as const },
        { label: "Portrait · 4:5", value: "4/5" as const },
      ]),
      overline: line("Overline"),
      title: line("Title"),
      headingLevel: radio("Title level", [
        { label: "H2", value: "h2" as const },
        { label: "H3", value: "h3" as const },
        { label: "H4", value: "h4" as const },
      ]),
      text: text("Text"),
      linkLabel: line("Link text"),
      href: linkField("Link goes to", true),
      background: colorField("Background colour"),
      textColor: colorField("Text colour (none = automatic)"),
      borderColor: colorField("Border colour"),
      radius: radiusField,
      paddingY: responsiveNumberField("Padding top & bottom (px)"),
      paddingX: responsiveNumberField("Padding left & right (px)"),
      ...spacingFields,
    } as Fields<BuildingBlockProps["Card"]>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      tabs(<>{fields.image}{fields.alt}{fields.overline}{fields.title}{fields.headingLevel}{fields.text}{fields.linkLabel}{fields.href}</>, [
        { label: "Photo", children: <>{fields.aspect}</> },
        { label: "Box", children: <>{fields.background}{fields.textColor}{fields.borderColor}{fields.radius}{fields.paddingY}{fields.paddingX}</> },
        spacingGroup(fields),
      ]),
    render: (props) => <CardBlock {...props} editing />,
  },
};
