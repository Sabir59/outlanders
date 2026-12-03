import { Suspense } from "react";
import type { MomentsCopy } from "@/content/home";
import { resolveMoments } from "@/content/moments";
import { GalleryBrowser, GalleryFallback } from "@/features/gallery/components/gallery-browser";
import { MomentsSection } from "@/features/gallery/components/moments-section";
import { loadGallery } from "@/lib/server/gallery";

/** The site's gallery parts with the owner's photos (cached; /admin › Gallery expires them). The editor passes its own. */
export async function MomentsSectionLive({ copy }: { copy?: MomentsCopy }) {
  return <MomentsSection copy={copy} gallery={await loadGallery()} />;
}

export async function GalleryBrowserLive() {
  const moments = resolveMoments(await loadGallery());
  return (
    <Suspense fallback={<GalleryFallback moments={moments} />}>
      <GalleryBrowser moments={moments} />
    </Suspense>
  );
}
