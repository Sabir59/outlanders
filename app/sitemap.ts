import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";

/** Public routes; grows as pages are built from the design. */
const publicPaths = ["/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({ url: `${publicEnv.NEXT_PUBLIC_SITE_URL}${path}` }));
}
