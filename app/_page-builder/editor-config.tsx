"use client";

import type { Config } from "@puckeditor/core";
import { ActivityBlockPreview, liveOnly, ProductBlockPreview, type EditorCatalogue } from "@/app/_page-builder/editor-catalogue";
import { Container } from "@/components/shared/container";
import { PageIntro } from "@/components/shared/page-intro";
import { resolveMoments } from "@/content/moments";
import { GalleryFallback, GalleryGridBand } from "@/features/gallery/components/gallery-browser";
import { GalleryHero } from "@/features/gallery/components/gallery-hero";
import { MomentsSection } from "@/features/gallery/components/moments-section";
import { HelpSections } from "@/features/help/components/help-sections";
import { CalendarView } from "@/features/hikes/components/calendar-view";
import { StoreCatalogueView } from "@/features/store/components/store-catalogue";
import { ComingSoonBand } from "@/features/store/components/store-section";
import { clubDate } from "@/lib/today";
import { NextUpFallback, WhatsOnFallback } from "@/features/hikes/components/home-fallbacks";
import { ClubPath } from "@/features/home/components/club-path";
import { GoFurther } from "@/features/home/components/go-further";
import { HomeHero } from "@/features/home/components/home-hero";
import { JoinSection } from "@/features/home/components/join-section";
import { WeeklyRhythm } from "@/features/home/components/weekly-rhythm";
import { MembershipForm } from "@/features/membership/components/membership-form";
import { MembershipSection } from "@/features/membership/components/membership-section";
import { editorBuildingBlocks } from "@/features/page-builder/blocks/editor-blocks";
import { imageField } from "@/features/page-builder/blocks/editor-fields";
import { editorReferenceFields } from "@/features/page-builder/blocks/reference-fields";
import { referenceBlockDefaults, referenceBlockLabels } from "@/features/page-builder/blocks/references";
import { blockCategories, blockDefinitions, type PageBlockProps } from "@/features/page-builder/config/blocks";
import { StoreSection } from "@/features/store/components/store-section";
import { EmailSignupForm } from "@/features/updates/components/email-signup-form";
import { NotifyDialog } from "@/features/updates/components/notify-dialog";

/**
 * The editor's previews: the same blocks, fields and components as site-config.tsx, except the two date-driven parts,
 * which show their loading state here (they read today's date on the server), and section photos, which get the photo picker. Each block's props are its copy; in the
 * editor the text values arrive as Puck's inline-edit nodes, which the components render like any text. Catalogue
 * data (treks, products, the club-data blocks) comes from the edit page, so the canvas matches the live site.
 */
export function createEditorConfig(catalogue: EditorCatalogue): Config<PageBlockProps> {
  const live = liveOnly(catalogue);
  return {
    categories: blockCategories,
    root: { render: ({ children }) => <>{children}</> },
    components: {
      ...editorBuildingBlocks,
      Activity: {
        label: referenceBlockLabels.Activity,
        defaultProps: referenceBlockDefaults.Activity,
        ...editorReferenceFields.Activity,
        render: (props) => <ActivityBlockPreview {...props} />,
      },
      Product: {
        label: referenceBlockLabels.Product,
        defaultProps: referenceBlockDefaults.Product,
        ...editorReferenceFields.Product,
        render: (props) => <ProductBlockPreview {...props} />,
      },
      Hero: { ...blockDefinitions.Hero, fields: { ...blockDefinitions.Hero.fields, image: imageField("Photo") }, render: (copy) => <HomeHero copy={copy} nextUp={<NextUpFallback />} /> },
      WhatsOn: { ...blockDefinitions.WhatsOn, render: (copy) => <WhatsOnFallback copy={copy} /> },
      ClubPath: { ...blockDefinitions.ClubPath, render: (copy) => <ClubPath copy={copy} /> },
      WeeklyRhythm: { ...blockDefinitions.WeeklyRhythm, render: (copy) => <WeeklyRhythm copy={copy} /> },
      Moments: { ...blockDefinitions.Moments, render: (copy) => <MomentsSection copy={copy} gallery={catalogue.gallery} /> },
      Membership: { ...blockDefinitions.Membership, render: (copy) => <MembershipSection copy={copy} form={<MembershipForm />} /> },
      GoFurther: { ...blockDefinitions.GoFurther, fields: { ...blockDefinitions.GoFurther.fields, image: imageField("Photo") }, render: (copy) => <GoFurther copy={copy} activities={live.activities} /> },
      Store: { ...blockDefinitions.Store, render: (copy) => <StoreSection copy={copy} products={live.products} notifyAction={<NotifyDialog />} /> },
      HowToJoin: {
        ...blockDefinitions.HowToJoin,
        render: (copy) => <JoinSection copy={copy} signup={<EmailSignupForm list="weekly-schedule" tone="dark" />} />,
      },
      PageIntro: { ...blockDefinitions.PageIntro, render: (copy) => <PageIntro {...copy} /> },
      // The calendar as visitors see it today (all upcoming), from the live items in /admin.
      Calendar: { ...blockDefinitions.Calendar, render: () => <CalendarView catalogue={live.activities} today={clubDate(new Date())} filter="all" /> },
      StoreGrid: {
        ...blockDefinitions.StoreGrid,
        render: () => (
          <div className="py-14 md:py-16">
            <StoreCatalogueView products={live.products} />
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
      GalleryHero: { ...blockDefinitions.GalleryHero, fields: { ...blockDefinitions.GalleryHero.fields, image: imageField("Photo") }, render: (copy) => <GalleryHero copy={copy} /> },
      GalleryGrid: {
        ...blockDefinitions.GalleryGrid,
        render: () => (
          <GalleryGridBand>
            <GalleryFallback moments={resolveMoments(catalogue.gallery)} />
          </GalleryGridBand>
        ),
      },
      HelpTopics: { ...blockDefinitions.HelpTopics, render: (copy) => <HelpSections copy={copy} /> },
    },
  };
}
