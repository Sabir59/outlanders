import type { Metadata } from "next";
import { AdminFrame, NewActivityScreen } from "@/features/admin/components/admin-screens";

export const metadata: Metadata = { title: "Add a hike or trip", robots: { index: false, follow: false } };

export default function NewActivityPage() {
  return (
    <AdminFrame>
      <NewActivityScreen />
    </AdminFrame>
  );
}
