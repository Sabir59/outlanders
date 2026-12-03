"use client";

import { useMemo } from "react";
import { EditorCatalogueProvider, type EditorCatalogue } from "@/app/_page-builder/editor-catalogue";
import { createEditorConfig } from "@/app/_page-builder/editor-config";
import { PageEditor } from "@/features/page-builder/components/page-editor";
import type { EditorPage } from "@/features/page-builder/config/pages";
import type { PageData } from "@/features/page-builder/schemas/page-data.schema";

/** The editor for one page: binds the editor config (client-only render functions) and the catalogue to the generic page editor. */
export function SiteEditor({ page, pages, data, catalogue }: { page: EditorPage; pages: EditorPage[]; data: PageData; catalogue: EditorCatalogue }) {
  const config = useMemo(() => createEditorConfig(catalogue), [catalogue]);
  return (
    <EditorCatalogueProvider catalogue={catalogue}>
      {/* Keyed by page, so switching pages starts Puck fresh with that page's data. */}
      <PageEditor key={page.slug} page={page} pages={pages} config={config} data={data} />
    </EditorCatalogueProvider>
  );
}
