"use client";

import { createContext, useContext, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import type { Activity } from "@/content/activities";
import type { MomentRecord } from "@/content/moments";
import type { Product } from "@/content/products";
import { CatalogueOptionsProvider } from "@/features/page-builder/blocks/reference-fields";
import type { ActivityRefProps, CatalogueOptions, ProductRefProps } from "@/features/page-builder/blocks/references";
import { styleProps } from "@/features/page-builder/blocks/style";
import { ActivityRow } from "@/features/hikes/components/activity-row";
import { ProductCard } from "@/features/store/components/product-card";
import type { CatalogueStatus } from "@/lib/catalogue";
import { cn } from "@/lib/utils";

/**
 * The catalogue as the editor sees it: every item with its status, loaded by the edit page on the server. The canvas
 * previews the club-data blocks from it; the ready-made sections show only the live items, as the site does.
 */

export type EditorCatalogue = {
  activities: (Activity & { status: CatalogueStatus })[];
  products: (Product & { status: CatalogueStatus })[];
  /** The gallery as saved in /admin › Gallery, for the Moments and Gallery photos previews. */
  gallery: MomentRecord[];
};

const EditorCatalogueContext = createContext<EditorCatalogue>({ activities: [], products: [], gallery: [] });
export const useEditorCatalogue = () => useContext(EditorCatalogueContext);

export function liveOnly(catalogue: EditorCatalogue) {
  return {
    activities: catalogue.activities.filter((item) => item.status === "published"),
    products: catalogue.products.filter((item) => item.status === "published"),
  };
}

function toOptions(catalogue: EditorCatalogue): CatalogueOptions {
  return {
    activities: catalogue.activities
      .filter((item) => item.status !== "archived")
      .map((item) => ({ code: item.code, label: [item.title, item.date ?? item.season].filter(Boolean).join(" · "), live: item.status === "published" })),
    products: catalogue.products
      .filter((item) => item.status !== "archived")
      .map((item) => ({ code: item.code, label: item.name, live: item.status === "published" })),
  };
}

export function EditorCatalogueProvider({ catalogue, children }: { catalogue: EditorCatalogue; children: ReactNode }) {
  return (
    <EditorCatalogueContext.Provider value={catalogue}>
      <CatalogueOptionsProvider options={toOptions(catalogue)}>{children}</CatalogueOptionsProvider>
    </EditorCatalogueContext.Provider>
  );
}

/** Visible only in the editor: why a block shows nothing on the site. */
function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 border border-dashed border-border bg-muted px-4 py-3 text-body-sm text-muted-foreground">
      <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
      {children}
    </p>
  );
}

function hiddenNote(status: CatalogueStatus) {
  return status === "published" ? null : <Notice>{status === "draft" ? "Draft: hidden on the site until it’s set to Live in the admin." : "Archived: hidden on the site."}</Notice>;
}

export function ActivityBlockPreview({ code, showDate, showGrade, showPrice, showPlaces, showJoin, marginTop, marginBottom, visibility }: ActivityRefProps) {
  const { activities } = useEditorCatalogue();
  const spacing = styleProps({ marginTop, marginBottom, visibility });
  const activity = activities.find((item) => item.code === code);
  if (!code) return <Notice>Choose a hike or trip in the panel.</Notice>;
  if (!activity) return <Notice>No hike or trip has the code {code}. This block shows nothing on the site.</Notice>;
  return (
    <div className={cn("flex flex-col gap-2", spacing.className)} style={spacing.style}>
      {hiddenNote(activity.status)}
      <ul className="border-t border-border">
        <ActivityRow activity={activity} show={{ date: showDate, grade: showGrade, price: showPrice, places: showPlaces, join: showJoin }} />
      </ul>
    </div>
  );
}

export function ProductBlockPreview({ code, showPrice, showMeta, showColours, marginTop, marginBottom, visibility }: ProductRefProps) {
  const { products } = useEditorCatalogue();
  const spacing = styleProps({ marginTop, marginBottom, visibility });
  const product = products.find((item) => item.code === code);
  if (!code) return <Notice>Choose a product in the panel.</Notice>;
  if (!product) return <Notice>No product has the code {code}. This block shows nothing on the site.</Notice>;
  return (
    <div className={cn("flex flex-col gap-2", spacing.className)} style={spacing.style}>
      {hiddenNote(product.status)}
      <ProductCard product={product} show={{ price: showPrice, meta: showMeta, colours: showColours }} />
    </div>
  );
}
