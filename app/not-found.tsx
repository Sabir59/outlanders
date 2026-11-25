import type { Metadata } from "next";
import { ErrorView } from "@/components/shared/error-view";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return <ErrorView title="Page not found" message="This page doesn't exist or has moved." />;
}
