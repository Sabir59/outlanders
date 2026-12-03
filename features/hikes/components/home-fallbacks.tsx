import { Container } from "@/components/shared/container";
import { SectionIntro } from "@/components/shared/section-intro";
import { ArrowLink } from "@/components/ui/arrow-link";
import { whatsOnCopy, type WhatsOnCopy } from "@/content/home";
import { cn } from "@/lib/utils";

/**
 * Static stand-ins for the two date-driven Home blocks. Kept free of `next/cache` so the page editor (client) can show
 * them as previews too.
 */

export const nextUpCardClass = "flex w-full flex-col gap-5 border border-on-dark-border bg-night/85 p-7 text-night-foreground backdrop-blur-sm lg:w-92";

export function NextUpFallback() {
  return <div aria-hidden="true" className={cn(nextUpCardClass, "h-72 animate-pulse")} />;
}

/** Static-shell stand-in while the date-aware list streams in; also the editor's preview, so it carries the copy. */
export function WhatsOnFallback({ copy = whatsOnCopy }: { copy?: WhatsOnCopy }) {
  return (
    <section aria-busy="true" className="bg-surface py-20 md:py-28 xl:py-34">
      <Container className="flex flex-col gap-10">
        <SectionIntro overline={copy.overline} title={copy.title} aside={copy.aside} />
        <div className="flex flex-col gap-8">
          <div className="flex flex-col border-t border-border">
            {[0, 1, 2].map((row) => (
              <div key={row} className="h-32 animate-pulse border-b border-border bg-muted/40" />
            ))}
          </div>
          {copy.calendarLabel ? (
            <ArrowLink href="/hikes" className="self-start sm:self-end">
              {copy.calendarLabel}
            </ArrowLink>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
