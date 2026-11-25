"use client";

import { ErrorView } from "@/components/shared/error-view";

export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorView
      title="Something went wrong"
      message="The page couldn't load. Please try again."
      reference={error.digest}
      onRetry={reset}
    />
  );
}
