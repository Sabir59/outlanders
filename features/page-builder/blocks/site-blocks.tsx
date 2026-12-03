import type { Config, DefaultComponentProps, Fields } from "@puckeditor/core";
import { ButtonBlock, CardBlock, ColumnsBlock, DividerBlock, HeadingBlock, ImageBlock, SectionBlock, SpacerBlock, StackBlock, TextBlock } from "./components";
import { buildingBlockDefaults, type BuildingBlockName, type BuildingBlockProps } from "./definitions";

/**
 * The building blocks for the public page. `<Render>` only needs the fields that change how data is read (slots hold
 * nested blocks, rich text is HTML); the editor adds the rest in editor-blocks.tsx.
 */

export const buildingBlockLabels: Record<BuildingBlockName, string> = {
  Section: "Section",
  Columns: "Columns",
  Stack: "Stack",
  Spacer: "Spacer",
  Divider: "Divider",
  Heading: "Heading",
  Text: "Text",
  Image: "Image",
  Button: "Button",
  Card: "Card",
};

export type BuildingBlockConfigs = Required<NonNullable<Config<BuildingBlockProps>["components"]>>;

/** The few fields `<Render>` needs; the full set lives in the editor. */
const only = <Props extends DefaultComponentProps>(fields: Partial<Fields<Props>>) => fields as Fields<Props>;

export const siteBuildingBlocks: BuildingBlockConfigs = {
  Section: {
    label: buildingBlockLabels.Section,
    defaultProps: buildingBlockDefaults.Section,
    fields: only<BuildingBlockProps["Section"]>({ content: { type: "slot" } }),
    render: (props) => <SectionBlock {...props} />,
  },
  Columns: {
    label: buildingBlockLabels.Columns,
    defaultProps: buildingBlockDefaults.Columns,
    fields: only<BuildingBlockProps["Columns"]>({ column1: { type: "slot" }, column2: { type: "slot" }, column3: { type: "slot" }, column4: { type: "slot" } }),
    render: (props) => <ColumnsBlock {...props} />,
  },
  Stack: {
    label: buildingBlockLabels.Stack,
    defaultProps: buildingBlockDefaults.Stack,
    fields: only<BuildingBlockProps["Stack"]>({ content: { type: "slot" } }),
    render: (props) => <StackBlock {...props} />,
  },
  Spacer: { label: buildingBlockLabels.Spacer, defaultProps: buildingBlockDefaults.Spacer, render: (props) => <SpacerBlock {...props} /> },
  Divider: { label: buildingBlockLabels.Divider, defaultProps: buildingBlockDefaults.Divider, render: (props) => <DividerBlock {...props} /> },
  Heading: { label: buildingBlockLabels.Heading, defaultProps: buildingBlockDefaults.Heading, render: (props) => <HeadingBlock {...props} /> },
  Text: {
    label: buildingBlockLabels.Text,
    defaultProps: buildingBlockDefaults.Text,
    fields: only<BuildingBlockProps["Text"]>({ text: { type: "richtext" } }),
    render: (props) => <TextBlock {...props} />,
  },
  Image: { label: buildingBlockLabels.Image, defaultProps: buildingBlockDefaults.Image, render: (props) => <ImageBlock {...props} /> },
  Button: { label: buildingBlockLabels.Button, defaultProps: buildingBlockDefaults.Button, render: (props) => <ButtonBlock {...props} /> },
  Card: { label: buildingBlockLabels.Card, defaultProps: buildingBlockDefaults.Card, render: (props) => <CardBlock {...props} /> },
};
