"use client";

import "@puckeditor/core/puck.css";
import { useMemo } from "react";
import Link from "next/link";
import { Puck, type Config } from "@puckeditor/core";
import { CircleAlert, CircleCheck, ExternalLink, LogOut, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EditorPagesProvider } from "@/features/page-builder/components/editor-pages";
import { PagesMenu } from "@/features/page-builder/components/pages-menu";
import type { PageBlockProps } from "@/features/page-builder/config/blocks";
import type { EditorPage } from "@/features/page-builder/config/pages";
import { usePageEditor } from "@/features/page-builder/hooks/use-page-editor";
import type { PageData } from "@/features/page-builder/schemas/page-data.schema";
import { cn } from "@/lib/utils";

const VIEWPORTS = [
  { width: 360, label: "Mobile", icon: "Smartphone" as const },
  { width: 768, label: "Tablet", icon: "Tablet" as const },
  { width: 1440, label: "Desktop", icon: "Monitor" as const },
];

/**
 * Full-screen Puck editor over the site chrome. Our bar on top (Pages menu, publish status, admin and live links, sign
 * out); Puck's own UI below, with its CSS loaded only on this route.
 */
export function PageEditor({ page, pages, config, data }: { page: EditorPage; pages: EditorPage[]; config: Config<PageBlockProps>; data: PageData }) {
  const { status, isLive, isPublishing, handlePublish, handleSignOut, isSigningOut, handleChange, handleSwitchPage } = usePageEditor(page);
  const madePages = useMemo(() => pages.filter((item) => item.kind === "custom"), [pages]);

  return (
    <div className="fixed inset-0 z-overlay flex flex-col bg-background">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border px-4 py-2">
        <PagesMenu current={{ ...page, live: isLive }} pages={pages} onOpen={handleSwitchPage} />
        <p role="status" aria-live="polite" className={cn("flex items-center gap-2 text-label-sm", status?.tone === "error" ? "text-destructive" : "text-muted-foreground")}>
          {isPublishing ? "Publishing…" : null}
          {!isPublishing && status?.tone === "success" ? <CircleCheck aria-hidden="true" className="size-4 text-forest" /> : null}
          {!isPublishing && status?.tone === "error" ? <CircleAlert aria-hidden="true" className="size-4" /> : null}
          {isPublishing ? null : (status?.message ?? (isLive ? null : `Not published yet. Publish to put it live at ${page.path}.`))}
        </p>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin">
              <Tag aria-hidden="true" className="size-4" />
              Hikes & store
            </Link>
          </Button>
          {isLive ? (
            <Button asChild variant="outline" size="sm">
              <Link href={page.path} target="_blank" rel="noopener">
                View live page
                <ExternalLink aria-hidden="true" className="size-4" />
                <span className="sr-only">(opens in a new tab)</span>
              </Link>
            </Button>
          ) : null}
          <Button variant="outline" size="sm" onClick={handleSignOut} disabled={isSigningOut}>
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </Button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <EditorPagesProvider pages={madePages}>
          <Puck config={config} data={data} onPublish={handlePublish} onChange={handleChange} headerTitle={page.title} headerPath={page.path} viewports={VIEWPORTS} height="100%" />
        </EditorPagesProvider>
      </div>
    </div>
  );
}
