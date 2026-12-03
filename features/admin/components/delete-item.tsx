"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

/**
 * Delete with a confirmation step (designed, not in Figma; the site's Dialog and Button). The dialog names what goes
 * and what happens to page blocks that show it, and offers archiving as the gentler choice in the copy.
 */
export function DeleteItem({
  name,
  what,
  onDelete,
  afterHref,
}: {
  /** What the owner sees, e.g. the hike's title. */
  name: string;
  /** "hike or trip", "product", "photo" */
  what: string;
  onDelete: () => Promise<unknown>;
  /** Where to go once it's gone; omit to stay and refresh. */
  afterHref?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setIsDeleting(true);
    setError(null);
    try {
      await onDelete();
      setOpen(false);
      if (afterHref) router.replace(afterHref);
      router.refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "It wasn’t deleted. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive">
          <Trash2 aria-hidden="true" className="size-4" />
          Delete
        </Button>
      </DialogTrigger>
      <DialogContent>
        <div className="flex flex-col gap-2 pe-10">
          <DialogTitle className="text-title-md">Delete this {what}?</DialogTitle>
          <DialogDescription className="text-body-sm text-muted-foreground">
            “{name}” is removed for good and disappears from every page that shows it. To hide it but keep it, set its status to
            Archived instead.
          </DialogDescription>
        </div>
        {error ? (
          <p role="alert" className="text-label-sm text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-end gap-3">
          <DialogClose asChild>
            <Button type="button" variant="outline" size="sm">
              Keep it
            </Button>
          </DialogClose>
          <Button type="button" size="sm" onClick={confirm} disabled={isDeleting}>
            {isDeleting ? "Deleting…" : "Delete for good"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
