import type { MetadataRoute } from "next";
import { loadLiveCustomPages } from "@/features/page-builder/lib/load-page";
import { publicEnv } from "@/lib/env";
import { loadCatalogue } from "@/lib/server/catalogue";

/** Every public route; detail pages come from the live catalogue, made pages once they're published. */
const staticPaths = ["/", "/hikes", "/store", "/gallery", "/help"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ activities, products }, madePages] = await Promise.all([loadCatalogue(), loadLiveCustomPages()]);
  const paths = [
    ...staticPaths,
    ...activities.map((activity) => `/hikes/${activity.slug}`),
    ...products.map((product) => `/store/${product.slug}`),
    ...madePages.map((page) => `/${page.slug}`),
  ];
  return paths.map((path) => ({ url: `${publicEnv.NEXT_PUBLIC_SITE_URL}${path}` }));
}
