import type { Metadata } from "next";
import { AdminFrame, AdminOverview } from "@/features/admin/components/admin-screens";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <AdminFrame>
      <AdminOverview searchParams={searchParams} />
    </AdminFrame>
  );
}
