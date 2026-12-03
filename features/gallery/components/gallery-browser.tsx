"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Container } from "@/components/shared/container";
import { TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogOverlay, DialogPortal, DialogSurface, DialogTitle } from "@/components/ui/dialog";
import { isMomentCategory, momentTabs, type Moment } from "@/content/moments";
import { photoProps } from "@/content/products";
import { MomentCell } from "@/features/gallery/components/moment-cell";
import { cn } from "@/lib/utils";

/** G01 shows nine cells; "Load more moments" adds the next nine when there are more. */
const PAGE_SIZE = 9;

const roundButton =
  "flex size-11 cursor-pointer items-center justify-center rounded-full border border-on-dark-border text-night-foreground transition-colors hover:bg-night-foreground hover:text-night focus-visible:outline-night-foreground disabled:cursor-not-allowed disabled:opacity-40";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

/** G02 Lightbox: the photo on near-black, category + caption, "05 / 09", close and previous/next (also ← → keys). */
function Lightbox({ items, index, onMove, onClose }: { items: Moment[]; index: number; onMove: (index: number) => void; onClose: () => void }) {
  const moment = items[index];
  const hasPrev = index > 0;
  const hasNext = index < items.length - 1;

  return (
    <Dialog open onOpenChange={(open) => (open ? null : onClose())}>
      <DialogPortal>
        <DialogOverlay className="bg-night" />
        <DialogSurface
          onKeyDown={(event) => {
            const forward = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
            const step = document.dir === "rtl" ? -forward : forward;
            if (step === 1 && hasNext) onMove(index + 1);
            if (step === -1 && hasPrev) onMove(index - 1);
          }}
          className="fixed inset-0 z-overlay flex flex-col items-center justify-center gap-5 p-5 text-night-foreground outline-none md:p-10"
        >
          <DialogClose className={cn(roundButton, "absolute end-4 top-4 md:end-8 md:top-8")}>
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">Close</span>
          </DialogClose>

          <div className="relative aspect-[3/2] w-full max-w-225 max-h-[70dvh]">
            <Image key={moment.id} src={moment.photo.src} alt={moment.photo.alt} fill {...photoProps(moment.photo.src)} sizes="(min-width: 960px) 900px, 100vw" className="object-contain" />
          </div>

          <div className="flex w-full max-w-225 items-end justify-between gap-6">
            <div className="flex min-w-0 flex-col gap-2">
              <p className="text-overline-sm text-highlight">{moment.categoryLabel}</p>
              <DialogTitle className={moment.caption ? "text-title-md md:text-title-lg" : "sr-only"}>{moment.caption ?? moment.photo.alt ?? "Photo"}</DialogTitle>
            </div>
            <p className="text-label-md tabular-nums text-on-dark-muted" aria-live="polite">
              <span className="sr-only">Photo </span>
              {pad(index + 1)} / {pad(items.length)}
            </p>
          </div>
          <DialogDescription className="sr-only">Use the left and right arrow keys to move between photos.</DialogDescription>

          <div className="flex gap-3 md:contents">
            <button
              type="button"
              className={cn(roundButton, "md:absolute md:start-8 md:top-1/2 md:-translate-y-1/2")}
              onClick={() => onMove(index - 1)}
              disabled={!hasPrev}
            >
              <ArrowLeft aria-hidden="true" className="size-5 rtl:-scale-x-100" />
              <span className="sr-only">Previous photo</span>
            </button>
            <button
              type="button"
              className={cn(roundButton, "md:absolute md:end-8 md:top-1/2 md:-translate-y-1/2")}
              onClick={() => onMove(index + 1)}
              disabled={!hasNext}
            >
              <ArrowRight aria-hidden="true" className="size-5 rtl:-scale-x-100" />
              <span className="sr-only">Next photo</span>
            </button>
          </div>
        </DialogSurface>
      </DialogPortal>
    </Dialog>
  );
}

/**
 * G01 Gallery content: numbered tabs (`?category=`, only categories with photos), the three-column grid, the lightbox
 * (`?photo=`, so it can be linked and shared). The photos come from /admin › Gallery.
 */
export function GalleryBrowser({ moments }: { moments: Moment[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [limit, setLimit] = useState(PAGE_SIZE);

  const rawCategory = params.get("category") ?? undefined;
  const category = isMomentCategory(rawCategory) ? rawCategory : "all";
  const items = category === "all" ? moments : moments.filter((moment) => moment.category === category);
  const shown = items.slice(0, limit);
  const openIndex = items.findIndex((moment) => moment.id === params.get("photo"));

  const setPhoto = useCallback(
    (id: string | null) => {
      const next = new URLSearchParams(params.toString());
      if (id) next.set("photo", id);
      else next.delete("photo");
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  return (
    <div className="flex flex-col gap-12">
      <TabsNav
        label="Gallery categories"
        variant="numbered"
        active={category}
        items={momentTabs(moments, category).map((item) => ({
          value: item.value,
          label: item.label,
          href: item.value === "all" ? "/gallery" : `/gallery?category=${item.value}`,
        }))}
      />

      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 lg:gap-5">
        {shown.map((moment, index) => (
          <MomentCell key={moment.id} moment={moment} index={index + 1} onOpen={() => setPhoto(moment.id)} />
        ))}
      </div>

      {items.length > shown.length ? (
        <Button variant="outline" className="self-center" onClick={() => setLimit((value) => value + PAGE_SIZE)}>
          Load more moments
        </Button>
      ) : (
        <p className="text-center text-caption text-muted-foreground">
          {pad(items.length)} {items.length === 1 ? "moment" : "moments"} — that&rsquo;s everything for now.
        </p>
      )}

      {openIndex >= 0 ? <Lightbox items={items} index={openIndex} onMove={(next) => setPhoto(items[next].id)} onClose={() => setPhoto(null)} /> : null}
    </div>
  );
}

/** The surface band the gallery grid sits on, as drawn under the G01 hero. */
export function GalleryGridBand({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-surface py-16 md:py-24">
      <Container>{children}</Container>
    </div>
  );
}

/** Before the URL is read: the full grid, still usable without the lightbox. */
export function GalleryFallback({ moments }: { moments: Moment[] }) {
  return (
    <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 lg:gap-5">
      {moments.map((moment, index) => (
        <MomentCell key={moment.id} moment={moment} index={index + 1} href={`/gallery?photo=${moment.id}`} />
      ))}
    </div>
  );
}
