import type { ActivityRefProps, ProductRefProps } from "@/features/page-builder/blocks/references";
import { styleProps } from "@/features/page-builder/blocks/style";
import { ActivityRow } from "@/features/hikes/components/activity-row";
import { ProductCard } from "@/features/store/components/product-card";
import { loadCatalogue } from "@/lib/server/catalogue";
import { cn } from "@/lib/utils";

/**
 * The club-data blocks on the public page: the item is looked up by code in the live catalogue at render time, so
 * admin edits show without republishing. A code that isn't live (draft, archived, never created) renders nothing.
 */

export async function ActivityBlockLive({ code, showDate, showGrade, showPrice, showPlaces, showJoin, marginTop, marginBottom, visibility }: ActivityRefProps) {
  const activity = (await loadCatalogue()).activities.find((item) => item.code === code);
  if (!activity) return null;
  const spacing = styleProps({ marginTop, marginBottom, visibility });
  return (
    <ul className={cn("border-t border-border", spacing.className)} style={spacing.style}>
      <ActivityRow activity={activity} show={{ date: showDate, grade: showGrade, price: showPrice, places: showPlaces, join: showJoin }} />
    </ul>
  );
}

export async function ProductBlockLive({ code, showPrice, showMeta, showColours, marginTop, marginBottom, visibility }: ProductRefProps) {
  const product = (await loadCatalogue()).products.find((item) => item.code === code);
  if (!product) return null;
  const spacing = styleProps({ marginTop, marginBottom, visibility });
  return (
    <div className={spacing.className} style={spacing.style}>
      <ProductCard product={product} show={{ price: showPrice, meta: showMeta, colours: showColours }} />
    </div>
  );
}
