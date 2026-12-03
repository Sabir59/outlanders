import type { ReactNode } from "react";
import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Sticks to the bottom of the screen on long forms, so Save is always one tap away. */
export function SaveBar({
  isSaving,
  serverError,
  justSaved,
  backHref,
  extra,
}: {
  isSaving: boolean;
  serverError: string | null;
  justSaved: boolean;
  /** The list to go back to; none when the form is the list itself. */
  backHref?: string;
  /** E.g. Delete, set apart before the navigation and Save. */
  extra?: ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-10 -ms-5 -me-5 flex flex-wrap items-center justify-between gap-4 border-t border-border bg-background px-5 py-4 md:ms-0 md:me-0 md:px-0">
      <p role="status" aria-live="polite" className="flex items-center gap-2 text-label-sm">
        {serverError ? (
          <>
            <CircleAlert aria-hidden="true" className="size-4 text-destructive" />
            <span className="text-destructive">{serverError}</span>
          </>
        ) : justSaved && !isSaving ? (
          <>
            <CircleCheck aria-hidden="true" className="size-4 text-forest" />
            <span className="text-muted-foreground">Saved. The site shows it on the next page load.</span>
          </>
        ) : null}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {extra}
        {backHref ? (
          <Button asChild variant="ghost" size="sm">
            <Link href={backHref}>Back to the list</Link>
          </Button>
        ) : null}
        <Button type="submit" size="sm" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}
