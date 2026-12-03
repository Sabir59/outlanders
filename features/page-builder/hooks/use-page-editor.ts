"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSignOut } from "@/hooks/api/auth/use-sign-in";
import { usePublishPage } from "@/hooks/api/pages/use-publish-page";
import { editPath, type EditorPage } from "@/features/page-builder/config/pages";
import { pageDataSchema } from "@/features/page-builder/schemas/page-data.schema";
import { ApiError } from "@/lib/api-error";

export type PublishStatus = { tone: "success" | "error"; message: string } | null;

/** Publish, page switching and sign-out for the editor, with the status line the editor bar shows. */
export function usePageEditor(page: EditorPage) {
  const router = useRouter();
  const publish = usePublishPage();
  const signOut = useSignOut();
  const [status, setStatus] = useState<PublishStatus>(null);
  // A made page goes live on its first publish.
  const [isLive, setIsLive] = useState(page.live);
  // Puck calls onChange once as it loads the page; edits after that are unpublished until Publish succeeds.
  const changes = useRef(0);

  function handleChange() {
    changes.current += 1;
  }

  /** Opens another page; false when the owner chose to stay with unpublished changes. */
  function handleSwitchPage(next: string) {
    if (next === page.slug) return true;
    if (changes.current > 1 && !window.confirm("You have changes that aren’t published. Leave this page and lose them?")) return false;
    router.push(editPath(next));
    return true;
  }

  async function handlePublish(data: unknown) {
    setStatus(null);
    const parsed = pageDataSchema.safeParse(data);
    if (!parsed.success) {
      setStatus({ tone: "error", message: `Not published: ${parsed.error.issues[0]?.message ?? "the page has a problem."}` });
      return;
    }
    try {
      await publish.mutateAsync({ slug: page.slug, data: parsed.data });
      changes.current = 1;
      setStatus({ tone: "success", message: isLive ? "Published. The live page shows your changes now." : `Published. Your page is live at ${page.path}.` });
      setIsLive(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace(`/sign-in?next=${encodeURIComponent(editPath(page.slug))}`);
        return;
      }
      setStatus({ tone: "error", message: error instanceof Error ? error.message : "Not published. Please try again." });
    }
  }

  async function handleSignOut() {
    await signOut.mutateAsync().catch(() => null);
    router.replace("/");
    router.refresh();
  }

  return { status, isLive, isPublishing: publish.isPending, handlePublish, handleSignOut, isSigningOut: signOut.isPending, handleChange, handleSwitchPage };
}
