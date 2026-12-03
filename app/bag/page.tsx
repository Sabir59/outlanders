import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { PageIntro } from "@/components/shared/page-intro";
import { BagView } from "@/features/checkout/components/bag-view";
import { publicEnv } from "@/lib/env";
import { loadCatalogue } from "@/lib/server/catalogue";
import { PageMain } from "@/components/shared/page-main";

export const metadata: Metadata = {
  title: "Your bag",
  robots: { index: false },
};

export default async function BagPage() {
  const { products } = await loadCatalogue();
  // The bag lives in the browser; it only needs each product's first photo for the line thumbnails.
  const thumbs = Object.fromEntries(products.flatMap((product) => (product.images[0] ? [[product.slug, product.images[0].src]] : [])));

  return (
    <PageMain className="pbe-20 md:pbe-28 xl:pbe-34">
      <PageIntro overline="Outlanders Store" title="Your bag." aside="Everything here goes into one WhatsApp message. Our organiser confirms pickup or delivery and payment." />
      <Container>
        <BagView siteBase={publicEnv.NEXT_PUBLIC_SITE_URL} thumbs={thumbs} />
      </Container>
    </PageMain>
  );
}
