import { Container } from "@/components/shared/container";
import { SectionIntro } from "@/components/shared/section-intro";
import { TabsNav } from "@/components/shared/tabs-nav";
import { ArrowLink } from "@/components/ui/arrow-link";
import { momentsCopy, type MomentsCopy } from "@/content/home";
import { homeMoments, momentTabs, resolveMoments, type MomentRecord } from "@/content/moments";
import { CellLabel, MomentCell } from "@/features/gallery/components/moment-cell";

/**
 * H01 Gallery: up to five moments (ticked "Show on Home" in /admin › Gallery) and the member quote in three columns.
 * The tabs and cells lead into /gallery (filtered, or with that photo open) so the home page stays a fast static page.
 * Fewer photos, fewer cells; no quote text, no quote cell; the columns close up either way.
 */
export function MomentsSection({ copy = momentsCopy, gallery }: { copy?: MomentsCopy; gallery: MomentRecord[] }) {
  const cells = homeMoments(gallery);
  const before = cells.slice(0, 3);
  const after = cells.slice(3);
  const hasQuote = Boolean(copy.quote);
  const tabs = momentTabs(resolveMoments(gallery), "all");

  return (
    <section aria-labelledby="moments-title" className="py-20 md:py-28 xl:py-34">
      <Container className="flex flex-col gap-10 md:gap-12">
        <SectionIntro id="moments-title" overline={copy.overline} title={copy.title} aside={copy.aside} />
        <TabsNav
          label="Gallery categories"
          variant="numbered"
          active="all"
          items={tabs.map((item) => ({
            value: item.value,
            label: item.label,
            href: item.value === "all" ? "/gallery" : `/gallery?category=${item.value}`,
          }))}
        />
        {cells.length > 0 || hasQuote ? (
          <div className="columns-1 gap-4 md:columns-2 lg:columns-3">
            {before.map(({ moment, height }, index) => (
              <MomentCell key={moment.id} moment={moment} index={index + 1} height={height} href={`/gallery?photo=${moment.id}`} />
            ))}
            {hasQuote ? (
              <figure className="flex break-inside-avoid flex-col gap-3 pb-8">
                {copy.quoteLabel ? <CellLabel index={before.length + 1} label={copy.quoteLabel} /> : null}
                <blockquote className="flex min-h-56 flex-col justify-between gap-10 bg-forest p-6 text-forest-foreground md:p-7">
                  <p className="text-title-sm">&ldquo;{copy.quote}&rdquo;</p>
                  {copy.attribution ? <footer className="text-overline-sm text-highlight">{copy.attribution}</footer> : null}
                </blockquote>
              </figure>
            ) : null}
            {after.map(({ moment, height }, index) => (
              <MomentCell
                key={moment.id}
                moment={moment}
                index={before.length + (hasQuote ? 2 : 1) + index}
                height={height}
                href={`/gallery?photo=${moment.id}`}
              />
            ))}
          </div>
        ) : null}
        {copy.footnote || copy.galleryLabel ? (
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            {copy.footnote ? <p className="text-caption text-muted-foreground">{copy.footnote}</p> : <span aria-hidden="true" />}
            {copy.galleryLabel ? <ArrowLink href="/gallery">{copy.galleryLabel}</ArrowLink> : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
