import type { Metadata } from "next";
import { AdminFrame, NewProductScreen } from "@/features/admin/components/admin-screens";

export const metadata: Metadata = { title: "Add a product", robots: { index: false, follow: false } };

export default function NewProductPage() {
  return (
    <AdminFrame>
      <NewProductScreen />
    </AdminFrame>
  );
}
