import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteEditor } from "@/app/_page-builder/site-editor";
import { editPath, siteEditorPages, type EditorPage } from "@/features/page-builder/config/pages";
import { loadPage, readCustomPageDraft } from "@/features/page-builder/lib/load-page";
import { PAGE_SLUG_PATTERN, pageSlugSchema } from "@/features/page-builder/schemas/page-data.schema";
import { verifySession } from "@/lib/auth/dal";
import { readEditorCatalogue } from "@/lib/server/catalogue";
import { readGallery } from "@/lib/server/gallery";
import { isCustomPageLive, readCustomPages } from "@/lib/server/custom-pages";

export const metadata: Metadata = {
  title: "Edit pages",
  robots: { index: false, follow: false },
};

/**
 * `/edit?page=store` opens that page, `/edit?page=<made page>` one the owner made; no (or an unknown) page opens Home.
 * The session is checked here, where the editor and its data are served; the proxy's redirect is only optimistic.
 */
async function EditorForOwner({ searchParams }: { searchParams: PageProps<"/edit">["searchParams"] }) {
  const requested = (await searchParams).page;
  const builtIn = pageSlugSchema.safeParse(requested);
  if (!(await verifySession())) {
    const next = typeof requested === "string" && PAGE_SLUG_PATTERN.test(requested) ? editPath(requested) : "/edit";
    redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  }

  const [customPages, items, gallery] = await Promise.all([readCustomPages(), readEditorCatalogue(), readGallery()]);
  const catalogue = { ...items, gallery };
  const madePages: EditorPage[] = await Promise.all(
    customPages.map(async (page) => ({ slug: page.slug, title: page.title, path: `/${page.slug}`, kind: "custom" as const, live: await isCustomPageLive(page.slug) })),
  );
  const pages = [...siteEditorPages, ...madePages];

  const made = builtIn.success ? undefined : customPages.find((page) => page.slug === requested);
  const current = pages.find((page) => page.slug === (made?.slug ?? (builtIn.success ? builtIn.data : "home"))) ?? pages[0]!;
  const data = made ? await readCustomPageDraft(made) : await loadPage(builtIn.success ? builtIn.data : "home");
  return <SiteEditor page={current} pages={pages} data={data} catalogue={catalogue} />;
}

export default function EditPage(props: PageProps<"/edit">) {
  return (
    <main className="flex flex-1 items-center justify-center py-20">
      <Suspense fallback={<p className="text-body-md text-muted-foreground" role="status">Opening the editor…</p>}>
        <EditorForOwner searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
