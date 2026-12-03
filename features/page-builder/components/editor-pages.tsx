"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { EditorPage } from "@/features/page-builder/config/pages";

const EditorPagesContext = createContext<EditorPage[]>([]);

/** The pages the owner made, so link pickers can offer them next to the site's own pages. */
export function EditorPagesProvider({ pages, children }: { pages: EditorPage[]; children: ReactNode }) {
  return <EditorPagesContext value={pages}>{children}</EditorPagesContext>;
}

export const useEditorPages = () => useContext(EditorPagesContext);
