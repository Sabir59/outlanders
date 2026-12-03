"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, FileText, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { NewPageForm } from "@/features/page-builder/components/new-page-form";
import type { EditorPage } from "@/features/page-builder/config/pages";
import { useDeleteCustomPage } from "@/hooks/api/pages/use-custom-pages";
import { cn } from "@/lib/utils";

function PageRow({ page, isCurrent, onOpen, onDelete, isDeleting }: { page: EditorPage; isCurrent: boolean; onOpen: () => void; onDelete?: () => void; isDeleting?: boolean }) {
  return (
    <li className="flex items-center gap-2 border-b border-border">
      <button
        type="button"
        onClick={onOpen}
        aria-current={isCurrent ? "page" : undefined}
        className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center justify-between gap-4 rounded-sm px-2 text-start hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-label-md">{page.title}</span>
          <span className="truncate font-mono text-body-xs text-muted-foreground">{page.path}</span>
        </span>
        <span className="flex shrink-0 items-center gap-3 text-label-sm">
          {page.kind === "custom" ? (
            <span className={cn("flex items-center gap-1.5", page.live ? "text-forest" : "text-muted-foreground")}>
              <span aria-hidden="true" className={cn("size-2 rounded-full", page.live ? "bg-forest" : "border border-muted-foreground")} />
              {page.live ? "Live" : "Not published"}
            </span>
          ) : null}
          {isCurrent ? <span className="text-primary">Editing</span> : null}
        </span>
      </button>
      {onDelete ? (
        <Button type="button" variant="ghost" size="icon" onClick={onDelete} disabled={isDeleting} aria-label={`Delete ${page.title}`}>
          <Trash2 aria-hidden="true" className="size-4" />
        </Button>
      ) : null}
    </li>
  );
}

/**
 * The editor's Pages menu (designed, not in Figma): the site's own pages, the pages the owner made with their status,
 * and New page. Opening a page goes through `onOpen`, which asks first when there are unpublished changes.
 */
export function PagesMenu({ current, pages, onOpen }: { current: EditorPage; pages: EditorPage[]; onOpen: (slug: string) => boolean }) {
  const router = useRouter();
  const remove = useDeleteCustomPage();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"list" | "new">("list");
  const [error, setError] = useState<string | null>(null);
  const sitePages = pages.filter((page) => page.kind === "site");
  const madePages = pages.filter((page) => page.kind === "custom");

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setView("list");
      setError(null);
    }
  }

  function openPage(slug: string) {
    if (onOpen(slug)) handleOpenChange(false);
  }

  function handleCreated(slug: string) {
    // Stay on this page if the owner keeps unpublished changes; the list still shows the new page.
    if (onOpen(slug)) handleOpenChange(false);
    else {
      setView("list");
      router.refresh();
    }
  }

  async function handleDelete(page: EditorPage) {
    if (!window.confirm(`Delete “${page.title}”? ${page.path} will stop working. This can’t be undone.`)) return;
    setError(null);
    try {
      await remove.mutateAsync(page.slug);
      if (page.slug === current.slug) {
        handleOpenChange(false);
        router.push("/edit");
      } else router.refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "The page wasn’t deleted. Please try again.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="max-w-72 gap-2.5">
          <FileText aria-hidden="true" className="size-4 shrink-0" />
          <span className="sr-only">Pages. Editing:</span>
          <span className="truncate">{current.title}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl gap-8">
        {view === "new" ? (
          <>
            <div className="flex flex-col gap-2 pe-10">
              <DialogTitle className="text-title-md">New page</DialogTitle>
              <DialogDescription className="text-body-sm text-muted-foreground">
                It starts with a page heading. Add sections, then publish to put it live.
              </DialogDescription>
            </div>
            <NewPageForm onCreated={handleCreated} onCancel={() => setView("list")} />
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4 pe-10">
              <div className="flex flex-col gap-2">
                <DialogTitle className="text-title-md">Pages</DialogTitle>
                <DialogDescription className="text-body-sm text-muted-foreground">Choose a page to edit, or make a new one.</DialogDescription>
              </div>
              <Button size="sm" onClick={() => setView("new")}>
                <Plus aria-hidden="true" className="size-4" />
                New page
              </Button>
            </div>

            <section aria-labelledby="pages-site" className="flex flex-col gap-2">
              <h3 id="pages-site" className="text-overline-sm text-muted-foreground">
                Site pages
              </h3>
              <ul className="flex flex-col border-t border-border">
                {sitePages.map((page) => (
                  <PageRow key={page.slug} page={page} isCurrent={page.slug === current.slug} onOpen={() => openPage(page.slug)} />
                ))}
              </ul>
            </section>

            <section aria-labelledby="pages-made" className="flex flex-col gap-2">
              <h3 id="pages-made" className="text-overline-sm text-muted-foreground">
                Your pages
              </h3>
              {madePages.length ? (
                <ul className="flex flex-col border-t border-border">
                  {madePages.map((page) => (
                    <PageRow
                      key={page.slug}
                      page={page.slug === current.slug ? current : page}
                      isCurrent={page.slug === current.slug}
                      onOpen={() => openPage(page.slug)}
                      onDelete={() => void handleDelete(page)}
                      isDeleting={remove.isPending}
                    />
                  ))}
                </ul>
              ) : (
                <p className="border-t border-border pt-4 text-body-sm text-muted-foreground">Pages you make show here. Each goes live when you first publish it.</p>
              )}
              {error ? (
                <p role="alert" className="text-label-sm text-destructive">
                  {error}
                </p>
              ) : null}
            </section>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
