import type { PageSlug } from "@/features/page-builder/schemas/page-data.schema";

/** A page in the editor's Pages menu: one of the site's own, or one the owner made (`live` once published). */
export type EditorPage = { slug: string; title: string; path: string; kind: "site" | "custom"; live: boolean };

/** The site's own pages, in the Pages menu order. `path` is where the page lives on the site. */
export const editablePages: { slug: PageSlug; title: string; path: string }[] = [
  { slug: "home", title: "Home", path: "/" },
  { slug: "hikes", title: "Hikes & trips", path: "/hikes" },
  { slug: "store", title: "Store", path: "/store" },
  { slug: "gallery", title: "Gallery", path: "/gallery" },
  { slug: "help", title: "Help", path: "/help" },
];

export const siteEditorPages: EditorPage[] = editablePages.map((page) => ({ ...page, kind: "site", live: true }));

/** Where the editor opens a page: Home is plain `/edit`. */
export const editPath = (slug: string) => (slug === "home" ? "/edit" : `/edit?page=${slug}`);
