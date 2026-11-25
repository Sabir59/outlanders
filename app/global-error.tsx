"use client";

import { ErrorView } from "@/components/shared/error-view";
import "./globals.css";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <ErrorView
          title="Something went wrong"
          message="The site couldn't load. Please try again."
          reference={error.digest}
          onRetry={reset}
        />
      </body>
    </html>
  );
}
