"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, ShoppingBag } from "lucide-react";
import { Button, ButtonArrow } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Container } from "@/components/shared/container";
import { SmoothLink } from "@/components/shared/smooth-link";
import { useBag } from "@/context/BagContext";
import { homeSections, primaryNav, site, type NavLink } from "@/content/site";
import { cn } from "@/lib/utils";

/** Pages whose first section is a full-bleed photo: the header sits on it in light text (Home, Gallery). */
const OVERLAY_PATHS = new Set(["/", "/gallery"]);

/** Section links scroll Home; a link reads as current only on the full page it stands for (calendar, store). */
const isActive = (pathname: string, item: NavLink) => !!item.match && (pathname === item.match || pathname.startsWith(`${item.match}/`));

/**
 * The design's header: wordmark + descriptor, six links, Bag (n) and "Join a hike".
 * Below 1280 px the links move into a sheet (designed, not in Figma); Bag stays visible.
 *
 * The URL is read under Suspense: on routes whose params aren't known at build time (the admin's item pages) the
 * pathname only exists at request time, so the solid header with no active link stands in until it streams.
 */
export function SiteHeader() {
  return (
    <Suspense fallback={<HeaderBar pathname="" />}>
      <HeaderForPath />
    </Suspense>
  );
}

function HeaderForPath() {
  return <HeaderBar pathname={usePathname()} />;
}

function HeaderBar({ pathname }: { pathname: string }) {
  const { count } = useBag();
  const overlay = OVERLAY_PATHS.has(pathname);

  return (
    <header
      // Held still while the page beneath changes (globals.css › page transitions).
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "inset-x-0 top-0 z-nav",
        overlay ? "absolute text-night-foreground" : "relative border-b border-border bg-background text-foreground",
      )}
    >
      <Container className="flex h-18 items-center justify-between gap-6 xl:h-22">
        <Link href="/" className={cn("flex flex-col gap-0.5", overlay && "focus-visible:outline-night-foreground")}>
          <span className="text-wordmark-sm xl:text-wordmark">OUTLANDERS</span>
          <span className={cn("text-overline-sm", overlay ? "text-on-dark-muted" : "text-muted-foreground")}>{site.descriptor}</span>
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex gap-9">
            {primaryNav.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <SmoothLink
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center text-nav underline-offset-8 hover:underline",
                      active && (overlay ? "text-highlight" : "text-primary"),
                      overlay && "focus-visible:outline-night-foreground",
                    )}
                  >
                    {item.label}
                  </SmoothLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2 xl:gap-6">
          <Link
            href="/bag"
            aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
            className={cn("flex min-h-11 min-w-11 items-center justify-center gap-2 text-nav", overlay && "focus-visible:outline-night-foreground")}
          >
            <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={1.5} />
            <span aria-hidden="true" className="hidden sm:inline">
              Bag ({count})
            </span>
            <span aria-hidden="true" className="tabular-nums sm:hidden">
              {count > 0 ? count : null}
            </span>
          </Link>
          <Button asChild variant={overlay ? "ghost-light" : "primary"} size="sm" className="hidden md:inline-flex">
            <SmoothLink href={homeSections.whatsOn}>
              Join a hike
              {overlay ? null : <ButtonArrow />}
            </SmoothLink>
          </Button>
          <MobileMenu pathname={pathname} overlay={overlay} />
        </div>
      </Container>
    </header>
  );
}

function MobileMenu({ pathname, overlay }: { pathname: string; overlay: boolean }) {
  return (
    <Sheet>
      <SheetTrigger
        className={cn(
          "flex size-11 cursor-pointer items-center justify-center rounded-sm xl:hidden",
          overlay ? "hover:bg-night-foreground/10 focus-visible:outline-night-foreground" : "hover:bg-muted",
        )}
      >
        <Menu aria-hidden="true" className="size-6" />
        <span className="sr-only">Open menu</span>
      </SheetTrigger>
      <SheetContent className="gap-10 px-6 pb-10 pt-6">
        <div className="flex flex-col gap-0.5">
          <SheetTitle className="text-wordmark-sm">OUTLANDERS</SheetTitle>
          <SheetDescription className="text-overline-sm text-muted-foreground">{site.descriptor}</SheetDescription>
        </div>
        <nav aria-label="Main">
          <ul className="flex flex-col border-t border-border">
            {primaryNav.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href} className="border-b border-border">
                  <SheetClose asChild>
                    <SmoothLink
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn("flex min-h-14 items-center justify-between text-title-sm", active && "text-primary")}
                    >
                      {item.label}
                      <ArrowRight aria-hidden="true" className="size-5 text-subtle-foreground rtl:-scale-x-100" />
                    </SmoothLink>
                  </SheetClose>
                </li>
              );
            })}
          </ul>
        </nav>
        <SheetClose asChild>
          <Button asChild className="w-full">
            <SmoothLink href={homeSections.whatsOn}>
              Join a hike
              <ButtonArrow />
            </SmoothLink>
          </Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}
