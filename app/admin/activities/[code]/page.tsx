import type { Metadata } from "next";
import { AdminFrame, EditActivityScreen } from "@/features/admin/components/admin-screens";

export const metadata: Metadata = { title: "Edit a hike or trip", robots: { index: false, follow: false } };

export default function EditActivityPage({ params, searchParams }: PageProps<"/admin/activities/[code]">) {
  return (
    <AdminFrame>
      <EditActivityScreen params={params} searchParams={searchParams} />
    </AdminFrame>
  );
}
