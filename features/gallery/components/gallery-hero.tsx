import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { galleryHeroCopy, type GalleryHeroCopy } from "@/content/pages";
import { photoProps } from "@/content/products";
import { resolveImage } from "@/lib/media";

/** G01 Hero: 560 px photo under the header, top and bottom scrims, breadcrumb + title + intro bottom-left. Copy is editable. */
export function GalleryHero({ copy = galleryHeroCopy }: { copy?: GalleryHeroCopy }) {
  // A page saved before photos were editable has no image: the design photo. "" means removed.
  const photo = resolveImage(copy.image ?? galleryHeroCopy.image);
  return (
    <section aria-labelledby="gallery-title" className="relative isolate flex min-h-120 flex-col justify-end overflow-hidden bg-night text-night-foreground md:min-h-140">
      {photo ? (
        <>
          {/* Decorative unless the owner describes it: the heading says what the page is. */}
          <Image src={photo.src} alt={copy.imageAlt} fill priority {...photoProps(photo.src)} sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-36 bg-linear-to-b from-night/80 to-transparent" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-night/90 to-transparent" />
        </>
      ) : null}
      <Container className="flex flex-col gap-5 pt-32 pb-12 md:pb-18">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-overline-sm text-on-dark-muted">
            <li>
              <Link href="/" className="hover:text-night-foreground hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-night-foreground">
              Gallery
            </li>
          </ol>
        </nav>
        <h1 id="gallery-title" className="max-w-190 text-display-md md:text-display-xl">
          {copy.title}
        </h1>
        {copy.intro ? <p className="max-w-150 text-body-md md:text-body-lg">{copy.intro}</p> : null}
      </Container>
    </section>
  );
}
