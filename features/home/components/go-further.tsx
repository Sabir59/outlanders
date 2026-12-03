import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { bigTrips, type Activity } from "@/content/activities";
import { goFurtherCopy, type GoFurtherCopy } from "@/content/home";
import { photoProps } from "@/content/products";
import { resolveImage } from "@/lib/media";
import { cn } from "@/lib/utils";
import { formatRange } from "@/lib/format";

export type GoFurtherProps = {
  as?: "h1" | "h2";
  showAllLink?: boolean;
  copy?: GoFurtherCopy;
  activities: Activity[];
};

/** H01 Go further: Baltoro photo fading into the night band, copy beside the Coming up list. */
export function GoFurther({ as: Heading = "h2", showAllLink = true, copy = goFurtherCopy, activities }: GoFurtherProps) {
  const trips = bigTrips(activities);
  // A page saved before photos were editable has no image: the design photo. "" means removed.
  const photo = resolveImage(copy.image ?? goFurtherCopy.image);
  return (
    <section id="expeditions" aria-labelledby="go-further-title" className="scroll-mt-4 bg-night text-night-foreground">
      {photo ? (
        <div className="relative h-72 md:h-110 xl:h-155">
          <Image src={photo.src} alt={copy.imageAlt || photo.alt} fill {...photoProps(photo.src)} sizes="100vw" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-night" />
        </div>
      ) : null}
      <Container className={cn("grid gap-12 pb-20 md:pb-28 lg:gap-16 xl:pb-34", photo ? "pt-4" : "pt-20 md:pt-28 xl:pt-34", trips.length > 0 && "lg:grid-cols-2")}>
        <div className="flex flex-col gap-6">
          {copy.overline ? <p className="text-overline text-on-dark-muted">{copy.overline}</p> : null}
          {copy.title ? (
            <Heading id="go-further-title" className="text-display-sm md:text-display-md xl:text-display-lg">
              {copy.title}
            </Heading>
          ) : null}
          {copy.intro ? <p className="text-body-md text-on-dark-muted">{copy.intro}</p> : null}
          {copy.note ? <p className="text-body-sm">{copy.note}</p> : null}
          {showAllLink && copy.buttonLabel ? (
            <Button asChild variant="ghost-light" className="self-start">
              <Link href="/hikes?type=treks">{copy.buttonLabel}</Link>
            </Button>
          ) : null}
        </div>
        {trips.length > 0 ? (
        <div className="flex flex-col gap-4">
          {copy.listTitle ? <h3 className="text-overline-sm text-on-dark-muted">{copy.listTitle}</h3> : null}
          <ul className="border-t border-on-dark-border">
            {trips.map((trip) => (
              <li key={trip.slug} className="border-b border-on-dark-border">
                <Link
                  href={`/hikes/${trip.slug}`}
                  className="group/row flex items-center gap-6 py-5 focus-visible:outline-night-foreground"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-overline-sm text-highlight">{trip.kind === "expedition" ? "Expedition" : "Trek"}</span>
                    <span className="text-title-sm group-hover/row:underline">{trip.title}</span>
                    {trip.spec ? <span className="text-caption text-on-dark-muted">{trip.spec}</span> : null}
                  </span>
                  <span className="text-label-sm whitespace-nowrap">
                    {trip.date && trip.endDate ? formatRange(trip.date, trip.endDate) : trip.season}
                  </span>
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform group-hover/row:translate-x-1 rtl:-scale-x-100" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        ) : null}
      </Container>
    </section>
  );
}
