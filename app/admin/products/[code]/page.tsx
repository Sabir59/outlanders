import type { Metadata } from "next";
import { AdminFrame, EditProductScreen } from "@/features/admin/components/admin-screens";

export const metadata: Metadata = { title: "Edit a product", robots: { index: false, follow: false } };

export default function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[code]">) {
  return (
    <AdminFrame>
      <EditProductScreen params={params} searchParams={searchParams} />
    </AdminFrame>
  );
}
