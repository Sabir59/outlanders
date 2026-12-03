import { Suspense } from "react";
import type { Config } from "@puckeditor/core";
import { Container } from "@/components/shared/container";
import { PageIntro } from "@/components/shared/page-intro";
import { GalleryGridBand } from "@/features/gallery/components/gallery-browser";
import { GalleryBrowserLive, MomentsSectionLive } from "@/features/gallery/components/gallery-live";
import { GalleryHero } from "@/features/gallery/components/gallery-hero";
import { HelpSections } from "@/features/help/components/help-sections";
import { CalendarFallback, CalendarSection } from "@/features/hikes/components/calendar-section";
import { StoreCatalogueFallback } from "@/features/store/components/store-catalogue";
import { StoreCatalogue } from "@/features/store/components/store-catalogue-live";
import { ComingSoonBand } from "@/features/store/components/store-section";
import { NextUpCard } from "@/features/hikes/components/next-up-card";
import { NextUpFallback, WhatsOnFallback } from "@/features/hikes/components/home-fallbacks";
import { WhatsOnSection } from "@/features/hikes/components/whats-on-section";
import { ClubPath } from "@/features/home/components/club-path";
import { GoFurtherLive } from "@/features/home/components/go-further-live";
import { HomeHero } from "@/features/home/components/home-hero";
import { JoinSection } from "@/features/home/components/join-section";
import { WeeklyRhythm } from "@/features/home/components/weekly-rhythm";
import { MembershipForm } from "@/features/membership/components/membership-form";
import { MembershipSection } from "@/features/membership/components/membership-section";
import { referenceBlockDefaults, referenceBlockLabels } from "@/features/page-builder/blocks/references";
import { siteBuildingBlocks } from "@/features/page-builder/blocks/site-blocks";
import { ActivityBlockLive, ProductBlockLive } from "@/app/_page-builder/reference-blocks";
import { blockCategories, blockDefinitions, type PageBlockProps } from "@/features/page-builder/config/blocks";
import { StoreSectionLive } from "@/features/store/components/store-section-live";
import { EmailSignupForm } from "@/features/updates/components/email-signup-form";
import { NotifyDialog } from "@/features/updates/components/notify-dialog";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * What the public renderer passes to blocks through Puck's metadata. A getter, not the promise itself:
 * Puck's prop transforms copy metadata, and a copied Promise arrives as a plain `{}` (filters silently lost).
 */
export type SiteMetadata = { searchParams: () => SearchParams };

const emptySearchParams: SearchParams = Promise.resolve({});

function searchParamsOf(metadata: unknown): SearchParams {
  const getter = (metadata as Partial<SiteMetadata> | undefined)?.searchParams;
  return typeof getter === "function" ? getter() : emptySearchParams;
}

/**
 * Public render of each block: the real feature components, date-driven parts streaming behind their fallbacks.
 * Lives in app/ because it composes several features. The editor's previews are in editor-config.tsx.
 */
export const siteConfig: Config<PageBlockProps> = {
  categories: blockCategories,
  root: { render: ({ children }) => <>{children}</> },
  components: {
    ...siteBuildingBlocks,
    Activity: { label: referenceBlockLabels.Activity, defaultProps: referenceBlockDefaults.Activity, render: (props) => <ActivityBlockLive {...props} /> },
    Product: { label: referenceBlockLabels.Product, defaultProps: referenceBlockDefaults.Product, render: (props) => <ProductBlockLive {...props} /> },
    Hero: {
      ...blockDefinitions.Hero,
      render: (copy) => (
        <HomeHero
          copy={copy}
          nextUp={
            <Suspense fallback={<NextUpFallback />}>
              <NextUpCard />
            </Suspense>
          }
        />
      ),
    },
    WhatsOn: {
      ...blockDefinitions.WhatsOn,
      render: ({ puck, ...copy }) => (
        <Suspense fallback={<WhatsOnFallback copy={copy} />}>
          <WhatsOnSection copy={copy} searchParams={searchParamsOf(puck.metadata)} />
        </Suspense>
      ),
    },
    ClubPath: { ...blockDefinitions.ClubPath, render: (copy) => <ClubPath copy={copy} /> },
    WeeklyRhythm: { ...blockDefinitions.WeeklyRhythm, render: (copy) => <WeeklyRhythm copy={copy} /> },
    Moments: { ...blockDefinitions.Moments, render: (copy) => <MomentsSectionLive copy={copy} /> },
    Membership: { ...blockDefinitions.Membership, render: (copy) => <MembershipSection copy={copy} form={<MembershipForm />} /> },
    GoFurther: { ...blockDefinitions.GoFurther, render: (copy) => <GoFurtherLive copy={copy} /> },
    Store: { ...blockDefinitions.Store, render: (copy) => <StoreSectionLive copy={copy} notifyAction={<NotifyDialog />} /> },
    HowToJoin: {
      ...blockDefinitions.HowToJoin,
      render: (copy) => <JoinSection copy={copy} signup={<EmailSignupForm list="weekly-schedule" tone="dark" />} />,
    },
    PageIntro: { ...blockDefinitions.PageIntro, render: (copy) => <PageIntro {...copy} /> },
    Calendar: {
      ...blockDefinitions.Calendar,
      render: ({ puck }) => (
        <Suspense fallback={<CalendarFallback />}>
          <CalendarSection searchParams={searchParamsOf(puck.metadata)} />
        </Suspense>
      ),
    },
    StoreGrid: {
      ...blockDefinitions.StoreGrid,
      render: ({ puck }) => (
        <div className="py-14 md:py-16">
          <Suspense fallback={<StoreCatalogueFallback />}>
            <StoreCatalogue searchParams={searchParamsOf(puck.metadata)} />
          </Suspense>
        </div>
      ),
    },
    ComingSoon: {
      ...blockDefinitions.ComingSoon,
      render: (copy) => (
        <Container className="pbe-20 md:pbe-28 xl:pbe-34">
          <ComingSoonBand copy={copy} action={<NotifyDialog />} />
        </Container>
      ),
    },
    GalleryHero: { ...blockDefinitions.GalleryHero, render: (copy) => <GalleryHero copy={copy} /> },
    GalleryGrid: {
      ...blockDefinitions.GalleryGrid,
      render: () => (
        <GalleryGridBand>
          <GalleryBrowserLive />
        </GalleryGridBand>
      ),
    },
    HelpTopics: { ...blockDefinitions.HelpTopics, render: (copy) => <HelpSections copy={copy} /> },
  },
};
