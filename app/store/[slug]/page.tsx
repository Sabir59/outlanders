import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailLoading } from "@/components/shared/detail-loading";
import { Container } from "@/components/shared/container";
import { categoryLabel } from "@/content/products";
import { ProductPurchase } from "@/features/store/components/product-purchase";
import { publicEnv } from "@/lib/env";
import { loadCatalogue, loadProduct } from "@/lib/server/catalogue";
import { siteUrl } from "@/lib/whatsapp";
import { PageMain } from "@/components/shared/page-main";

/** Prebuilds today's live products; ones added later in /admin render on first visit. */
export async function generateStaticParams() {
  return (await loadCatalogue()).products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata(props: PageProps<"/store/[slug]">): Promise<Metadata> {
  const product = await loadProduct((await props.params).slug);
  if (!product) return {};
  return { title: product.name, description: product.description || product.meta };
}

/** Prebuilt slugs render in the static shell; a product added in /admin since the build streams in behind the fallback. */
export default function ProductPage(props: PageProps<"/store/[slug]">) {
  return (
    <PageMain className="bg-card">
      <Suspense fallback={<DetailLoading />}>
        <ProductContent params={props.params} />
      </Suspense>
    </PageMain>
  );
}

/** S01 Product: white content band, breadcrumb, gallery + info. */
async function ProductContent({ params }: { params: PageProps<"/store/[slug]">["params"] }) {
  const product = await loadProduct((await params).slug);
  if (!product) notFound();
  const category = categoryLabel(product.category);

  return (
    <>
      <Container className="flex flex-col gap-8 pbs-8 pbe-20 md:gap-10 md:pbs-12 md:pbe-28 xl:pbe-30">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-ui-sm text-muted-foreground">
            <li>
              <Link href="/store" className="inline-flex min-h-11 items-center hover:text-foreground hover:underline">
                Store
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/store?category=${product.category}`} className="inline-flex min-h-11 items-center hover:text-foreground hover:underline">
                {category}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground">
              {product.name}
            </li>
          </ol>
        </nav>
        <ProductPurchase product={product} url={siteUrl(publicEnv.NEXT_PUBLIC_SITE_URL, `/store/${product.slug}`)} />
      </Container>
    </>
  );
}
