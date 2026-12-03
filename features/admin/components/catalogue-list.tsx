import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { activityWhen } from "@/content/activities";
import { categoryLabel } from "@/content/products";
import { StatusBadge } from "@/features/admin/components/status-badge";
import type { StoredActivity, StoredProduct } from "@/lib/catalogue";
import { formatRupees } from "@/lib/format";

/**
 * The admin's item lists: one row per item, the whole row a link to its form. Rows rather than a table so they read
 * the same on a phone at the trailhead as on a laptop; the code is always visible because that's what pages reference.
 */

type Row = { code: string; href: string; title: string; detail: string; status: StoredActivity["status"] };

function Rows({ rows, label }: { rows: Row[]; label: string }) {
  return (
    <ul aria-label={label} className="border-t border-border">
      {rows.map((row) => (
        <li key={row.code} className="border-b border-border">
          <Link href={row.href} className="group/row flex items-center gap-4 py-4 hover:bg-muted/50 focus-visible:outline-offset-[-2px] md:px-2">
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-label-lg group-hover/row:underline">{row.title}</span>
              <span className="text-ui-sm text-muted-foreground">
                <span className="font-mono text-caption text-foreground">{row.code}</span> · {row.detail}
              </span>
            </span>
            <StatusBadge status={row.status} />
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Grouped({ rows, noun }: { rows: Row[]; noun: string }) {
  const current = rows.filter((row) => row.status !== "archived");
  const archived = rows.filter((row) => row.status === "archived");
  return (
    <div className="flex flex-col gap-6">
      {current.length > 0 ? <Rows rows={current} label={noun} /> : <p className="border-y border-border py-8 text-body-md text-muted-foreground">Nothing here yet.</p>}
      {archived.length > 0 ? (
        <details className="group/archived">
          <summary className="flex min-h-11 cursor-pointer items-center text-label-md text-muted-foreground hover:text-foreground">
            Archived ({archived.length})
          </summary>
          <Rows rows={archived} label={`Archived ${noun}`} />
        </details>
      ) : null}
    </div>
  );
}

export function ActivityList({ activities }: { activities: StoredActivity[] }) {
  // Dated items by date, then the seasonal ones, as the calendar orders them.
  const sorted = [...activities].sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999") || a.title.localeCompare(b.title));
  const rows = sorted.map((item) => ({
    code: item.code,
    href: `/admin/activities/${item.code}`,
    title: item.title,
    detail: [activityWhen(item), item.price === undefined ? null : formatRupees(item.price), item.placesLeft === undefined ? null : `${item.placesLeft} places left`]
      .filter(Boolean)
      .join(" · "),
    status: item.status,
  }));
  return <Grouped rows={rows} noun="hikes and trips" />;
}

export function ProductList({ products }: { products: StoredProduct[] }) {
  const rows = [...products]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => ({
      code: item.code,
      href: `/admin/products/${item.code}`,
      title: item.name,
      detail: [categoryLabel(item.category), formatRupees(item.price), item.inStock ? null : "Sold out"].filter(Boolean).join(" · "),
      status: item.status,
    }));
  return <Grouped rows={rows} noun="products" />;
}
