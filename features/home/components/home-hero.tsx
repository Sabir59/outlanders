import Image from "next/image";
import { Container } from "@/components/shared/container";
import { SmoothLink } from "@/components/shared/smooth-link";
import { Button, ButtonArrow } from "@/components/ui/button";
import { heroCopy, type HeroCopy } from "@/content/home";
import { homeSections } from "@/content/site";
import { photoProps } from "@/content/products";
import { resolveImage } from "@/lib/media";

/**
 * H01 Hero: full-bleed photo under the header, copy bottom-left, Next up card bottom-right (passed in by the route).
 * Below 1024 the card stacks under the buttons (designed, not in Figma). Copy is editable; links stay as designed.
 * Copy values are strings on the site and inline-edit nodes in the page editor, so they're only ever rendered.
 */
export function HomeHero({ nextUp, copy = heroCopy }: { nextUp: React.ReactNode; copy?: HeroCopy }) {
  // A page saved before photos were editable has no image: the design photo. "" means removed.
  const photo = resolveImage(copy.image ?? heroCopy.image);
  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-night text-night-foreground xl:min-h-230">
      {/* No photo: the night band on its own. */}
      {photo ? (
        <>
          <Image
            src={photo.src}
            alt={copy.imageAlt || photo.alt}
            fill
            priority
            {...photoProps(photo.src)}
            sizes="100vw"
            className="-z-20 object-cover object-[60%_35%]"
          />
          {/* Scrims: darker at the top for the header and at the bottom for the copy, as drawn. */}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-night/70 via-night/25 to-night/85" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-night/60 via-night/10 to-transparent" />
        </>
      ) : null}

      <Container className="flex flex-col gap-12 pb-12 pt-32 md:pb-16 lg:flex-row lg:items-end lg:justify-between lg:gap-16 xl:pb-18">
        <div className="flex max-w-3xl flex-col gap-6 md:gap-8">
          {copy.overline ? <p className="text-overline-sm md:text-overline">{copy.overline}</p> : null}
          <h1 id="hero-title" className="text-display-lg md:text-display-xl xl:text-display-2xl">
            <span className="block whitespace-pre-line">{copy.title}</span>
            {copy.highlight ? <span className="block text-highlight">{copy.highlight}</span> : null}
          </h1>
          {copy.intro ? <p className="max-w-xl text-body-lg md:text-body-xl">{copy.intro}</p> : null}
          {copy.primaryLabel || copy.secondaryLabel ? (
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              {copy.primaryLabel ? (
                <Button asChild>
                  <SmoothLink href={homeSections.whatsOn}>
                    {copy.primaryLabel}
                    <ButtonArrow />
                  </SmoothLink>
                </Button>
              ) : null}
              {copy.secondaryLabel ? (
                <Button asChild variant="ghost-light">
                  <SmoothLink href={homeSections.club}>{copy.secondaryLabel}</SmoothLink>
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
        {nextUp}
      </Container>
    </section>
  );
}
