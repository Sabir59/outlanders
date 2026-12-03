import { statusLabels, type CatalogueStatus } from "@/lib/catalogue";
import { cn } from "@/lib/utils";

/** Live / Draft / Archived. The word carries the meaning; the dot only reinforces it. */
export function StatusBadge({ status }: { status: CatalogueStatus }) {
  return (
    <span className="inline-flex items-center gap-2 text-label-sm">
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", status === "published" ? "bg-forest" : status === "draft" ? "bg-primary" : "bg-subtle-foreground")}
      />
      {statusLabels[status]}
    </span>
  );
}
