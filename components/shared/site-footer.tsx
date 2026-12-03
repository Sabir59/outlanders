import Link from "next/link";
import { Container } from "@/components/shared/container";
import { SmoothLink } from "@/components/shared/smooth-link";
import { footerColumns, site } from "@/content/site";

/** The design's footer: cream band, brand block at the start, Club / Store / Help columns at the end, copyright row. */
export function SiteFooter() {
  return (
    <footer className="bg-background text-foreground">
      <Container className="flex flex-col gap-14 pb-10 pt-16 md:pt-20 xl:gap-16 xl:pt-24">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          <div className="flex max-w-xs flex-col gap-4">
            <Link href="/" className="flex flex-col gap-1.5 self-start">
              <span className="text-wordmark">OUTLANDERS</span>
              <span className="text-overline-sm text-muted-foreground">{site.descriptor}</span>
            </Link>
            <p className="text-body-sm text-muted-foreground">{site.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-3 sm:gap-x-16 lg:gap-x-14">
            {footerColumns.map((column) => (
              <nav key={column.title} aria-label={`${column.title} links`}>
                <h2 className="text-overline-sm text-muted-foreground">{column.title}</h2>
                <ul className="flex flex-col pt-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <SmoothLink href={link.href} className="flex min-h-10 items-center text-body-xs underline-offset-4 hover:underline">
                        {link.label}
                      </SmoothLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-border pt-6 text-caption text-muted-foreground sm:flex-row sm:justify-between">
          <p>
            © {site.copyrightYear} {site.fullName}
          </p>
          <p>{site.places}</p>
        </div>
      </Container>
    </footer>
  );
}
