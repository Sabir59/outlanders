import { responsive, type StyleProps } from "./style";

/**
 * Blocks that show one catalogue item by its code (docs/app/data-plan.md §7). The page stores only the code and the
 * Show switches; the item itself (title, date, price, photos) comes from /admin, so a price change there shows up on
 * every page without touching the editor. A code that isn't live renders nothing on the site and a warning in the editor.
 */

type Spacing = Pick<StyleProps, "marginTop" | "marginBottom" | "visibility">;

export type ActivityRefProps = Spacing & {
  code: string;
  showDate: boolean;
  showGrade: boolean;
  showPrice: boolean;
  showPlaces: boolean;
  showJoin: boolean;
};

export type ProductRefProps = Spacing & {
  code: string;
  showPrice: boolean;
  showMeta: boolean;
  showColours: boolean;
};

export type ReferenceBlockProps = { Activity: ActivityRefProps; Product: ProductRefProps };
export type ReferenceBlockName = keyof ReferenceBlockProps;

export const REFERENCE_BLOCKS: ReferenceBlockName[] = ["Activity", "Product"];

export const referenceBlockLabels: Record<ReferenceBlockName, string> = { Activity: "Hike or trip", Product: "Product" };

const noMargin = { marginTop: responsive(0), marginBottom: responsive(0), visibility: "all" as const };

/** A fresh block points at nothing; the owner picks the item from the list in the panel. */
export const referenceBlockDefaults: { [Name in ReferenceBlockName]: ReferenceBlockProps[Name] } = {
  Activity: { ...noMargin, code: "", showDate: true, showGrade: true, showPrice: true, showPlaces: true, showJoin: true },
  Product: { ...noMargin, code: "", showPrice: true, showMeta: true, showColours: true },
};

/** What the editor's item pickers list: code + a readable label, from the live and draft catalogue. */
export type CatalogueOption = { code: string; label: string; live: boolean };
export type CatalogueOptions = { activities: CatalogueOption[]; products: CatalogueOption[] };
