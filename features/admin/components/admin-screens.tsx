import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { Container } from "@/components/shared/container";
import { PageIntro } from "@/components/shared/page-intro";
import { TabsNav } from "@/components/shared/tabs-nav";
import { Button } from "@/components/ui/button";
import { AdminBar } from "@/features/admin/components/admin-bar";
import { ActivityForm } from "@/features/admin/components/activity-form";
import { ActivityList, ProductList } from "@/features/admin/components/catalogue-list";
import { ProductForm } from "@/features/admin/components/product-form";
import { StatusBadge } from "@/features/admin/components/status-badge";
import { verifySession } from "@/lib/auth/dal";
import type { StoredActivity } from "@/lib/catalogue";
import { readCatalogue } from "@/lib/server/catalogue";
import { readGallery } from "@/lib/server/gallery";
import { GalleryManager } from "@/features/admin/components/gallery-manager";

/**
 * The owner's admin: hikes and products, designed from the site's own theme (not in Figma). Every screen checks the
 * session where its data is read; the proxy's redirect is only optimistic.
 */

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Params<K extends string> = Promise<Record<K, string>>;

async function requireOwner(next: string) {
  if (!(await verifySession())) redirect(`/sign-in?next=${encodeURIComponent(next)}`);
}

/** Every admin screen: dynamic content behind one Suspense boundary, so the shell streams straight away. */
export function AdminFrame({ children }: { children: ReactNode }) {
  return (
    <main className="pbe-20">
      <Suspense
        fallback={
          <Container className="py-20">
            <p role="status" className="text-body-md text-muted-foreground">
              Loading…
            </p>
          </Container>
        }
      >
        {children}
      </Suspense>
    </main>
  );
}

const tabs = [
  { value: "activities", label: "Hikes & trips", href: "/admin" },
  { value: "products", label: "Store", href: "/admin?tab=products" },
  { value: "gallery", label: "Gallery", href: "/admin?tab=gallery" },
];

type Tab = (typeof tabs)[number]["value"];
const isTab = (value: unknown): value is Tab => tabs.some((tab) => tab.value === value);

export async function AdminOverview({ searchParams }: { searchParams: SearchParams }) {
  await requireOwner("/admin");
  const requested = (await searchParams).tab;
  const tab: Tab = isTab(requested) ? requested : "activities";
  const [{ activities, products }, gallery] = await Promise.all([readCatalogue(), tab === "gallery" ? readGallery() : Promise.resolve([])]);

  return (
    <>
      <Container>
        <AdminBar />
      </Container>
      <PageIntro
        overline="Admin"
        title="Hikes, store & gallery"
        aside={
          // The intro sets the aside in its own paragraph: inline content only here.
          <>
            Add what’s on and what’s for sale here. To place them on a page, open the{" "}
            <Link href="/edit" className="text-foreground underline underline-offset-4">
              page editor
            </Link>{" "}
            and add a “Hike or trip” or “Product” block by its code. Gallery photos show on the gallery page and Home.
          </>
        }
      />
      <Container className="flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <TabsNav items={tabs} active={tab} label="What to manage" className="flex-1" />
          {tab === "gallery" ? null : (
            <Button asChild size="sm">
              <Link href={tab === "products" ? "/admin/products/new" : "/admin/activities/new"}>
                <Plus aria-hidden="true" className="size-4" />
                {tab === "products" ? "New product" : "New hike or trip"}
              </Link>
            </Button>
          )}
        </div>
        {tab === "gallery" ? (
          <GalleryManager records={gallery} />
        ) : tab === "products" ? (
          <ProductList products={products} />
        ) : (
          <ActivityList activities={activities} />
        )}
      </Container>
    </>
  );
}

function EditHeader({ overline, title, status, back }: { overline: string; title: string; status?: StoredActivity["status"]; back: { href: string; label: string } }) {
  return (
    <>
      <Container>
        <AdminBar />
      </Container>
      <Container className="pbs-8">
        <Link href={back.href} className="text-label-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          ← {back.label}
        </Link>
      </Container>
      <PageIntro overline={overline} title={title} aside={status ? <StatusBadge status={status} /> : undefined} />
    </>
  );
}

const savedFlag = async (searchParams: SearchParams) => (await searchParams).saved === "1";

export async function NewActivityScreen() {
  await requireOwner("/admin/activities/new");
  return (
    <>
      <EditHeader overline="New" title="Add a hike or trip" back={{ href: "/admin", label: "Hikes & trips" }} />
      <Container>
        <ActivityForm />
      </Container>
    </>
  );
}

export async function EditActivityScreen({ params, searchParams }: { params: Params<"code">; searchParams: SearchParams }) {
  const { code } = await params;
  await requireOwner(`/admin/activities/${code}`);
  const item = (await readCatalogue()).activities.find((entry) => entry.code === code);
  if (!item) notFound();
  return (
    <>
      <EditHeader overline={item.kindLabel ?? "Hike or trip"} title={item.title} status={item.status} back={{ href: "/admin", label: "Hikes & trips" }} />
      <Container>
        <ActivityForm key={item.updatedAt} item={item} justSaved={await savedFlag(searchParams)} />
      </Container>
    </>
  );
}

export async function NewProductScreen() {
  await requireOwner("/admin/products/new");
  return (
    <>
      <EditHeader overline="New" title="Add a product" back={{ href: "/admin?tab=products", label: "Store" }} />
      <Container>
        <ProductForm />
      </Container>
    </>
  );
}

export async function EditProductScreen({ params, searchParams }: { params: Params<"code">; searchParams: SearchParams }) {
  const { code } = await params;
  await requireOwner(`/admin/products/${code}`);
  const item = (await readCatalogue()).products.find((entry) => entry.code === code);
  if (!item) notFound();
  return (
    <>
      <EditHeader overline="Store" title={item.name} status={item.status} back={{ href: "/admin?tab=products", label: "Store" }} />
      <Container>
        <ProductForm key={item.updatedAt} item={item} justSaved={await savedFlag(searchParams)} />
      </Container>
    </>
  );
}
