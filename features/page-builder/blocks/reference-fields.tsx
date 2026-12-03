"use client";

import { createContext, useContext, type ReactNode } from "react";
import { FieldLabel, type CustomField, type Fields } from "@puckeditor/core";
import { Tag } from "lucide-react";
import { radio, spacingFields, spacingGroup, tabs, yesNo, type Rendered } from "./editor-blocks";
import type { ActivityRefProps, CatalogueOption, CatalogueOptions, ProductRefProps } from "./references";

/**
 * The editor side of the club-data blocks: an item picker fed by the catalogue the edit page loaded on the server,
 * and the Show switches. Editors pick by name; the block stores the item's permanent code.
 */

const CatalogueOptionsContext = createContext<CatalogueOptions>({ activities: [], products: [] });

export function CatalogueOptionsProvider({ options, children }: { options: CatalogueOptions; children: ReactNode }) {
  return <CatalogueOptionsContext.Provider value={options}>{children}</CatalogueOptionsContext.Provider>;
}

export const useCatalogueOptions = () => useContext(CatalogueOptionsContext);

const control =
  "h-8 w-full min-w-0 rounded-[4px] border border-(--puck-color-grey-08) bg-(--puck-color-white) px-2 text-[13px] text-(--puck-color-grey-01) outline-none focus-visible:border-(--puck-color-azure-04) focus-visible:ring-2 focus-visible:ring-(--puck-color-azure-04)/30 disabled:opacity-50";

function ItemPicker({ label, kind, value, onChange, readOnly }: { label: string; kind: keyof CatalogueOptions; value: string; onChange: (value: string) => void; readOnly?: boolean }) {
  const options = useCatalogueOptions()[kind];
  const live = options.filter((option) => option.live);
  const hidden = options.filter((option) => !option.live);
  const unknown = value && !options.some((option) => option.code === value);
  const current = options.find((option) => option.code === value);
  const renderOption = (option: CatalogueOption) => (
    <option key={option.code} value={option.code}>
      {option.label}
    </option>
  );

  return (
    <FieldLabel label={label} el="div" readOnly={readOnly} icon={<Tag aria-hidden="true" className="size-4" />}>
      <div className="flex flex-col gap-1.5">
        <select aria-label={label} className={control} disabled={readOnly} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">Choose…</option>
          {unknown ? <option value={value}>{value} (not found)</option> : null}
          <optgroup label="Live on the site">{live.map(renderOption)}</optgroup>
          {hidden.length > 0 ? <optgroup label="Draft or archived (hidden on the site)">{hidden.map(renderOption)}</optgroup> : null}
        </select>
        {value ? <p className="text-[12px] text-(--puck-color-grey-05)">Code: {value}</p> : null}
        {current && !current.live ? <p className="text-[12px] text-(--puck-color-red-04)">Hidden on the site until it’s set to Live in the admin.</p> : null}
        {unknown ? <p className="text-[12px] text-(--puck-color-red-04)">No item has this code any more. Choose another.</p> : null}
      </div>
    </FieldLabel>
  );
}

const itemField = (label: string, kind: keyof CatalogueOptions): CustomField<string> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => <ItemPicker label={label} kind={kind} value={value ?? ""} onChange={onChange} readOnly={readOnly} />,
});

const show = (label: string) => radio(label, yesNo);

/** Content: which item. Show: what parts of it. Style: spacing, like every other block. */
function referenceTabs(content: ReactNode, switches: ReactNode, fields: Rendered) {
  return tabs(content, [{ label: "Show", children: switches }, spacingGroup(fields)]);
}

export const editorReferenceFields = {
  Activity: {
    fields: {
      code: itemField("Hike or trip", "activities"),
      showDate: show("Date"),
      showGrade: show("Grade"),
      showPrice: show("Price"),
      showPlaces: show("Places left"),
      showJoin: show("Join button"),
      ...spacingFields,
    } as Fields<ActivityRefProps>,
    renderFields: ({ fields }: { fields: Rendered }) =>
      referenceTabs(fields.code, <>{fields.showDate}{fields.showGrade}{fields.showPrice}{fields.showPlaces}{fields.showJoin}</>, fields),
  },
  Product: {
    fields: {
      code: itemField("Product", "products"),
      showPrice: show("Price"),
      showMeta: show("Details line"),
      showColours: show("Colours"),
      ...spacingFields,
    } as Fields<ProductRefProps>,
    renderFields: ({ fields }: { fields: Rendered }) => referenceTabs(fields.code, <>{fields.showPrice}{fields.showMeta}{fields.showColours}</>, fields),
  },
};
