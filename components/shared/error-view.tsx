"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

type ErrorViewProps = {
  title: string;
  message: string;
  reference?: string;
  onRetry?: () => void;
};

/** Shared view for error and not-found pages: always offers a way forward. */
export function ErrorView({ title, message, reference, onRetry }: ErrorViewProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{message}</p>
      {reference ? <p className="text-sm text-muted-foreground">Reference: {reference}</p> : null}
      <div className="flex flex-wrap justify-center gap-3">
        {onRetry ? <Button onClick={onRetry}>Try again</Button> : null}
        <Button asChild variant={onRetry ? "outline" : "default"}>
          <Link href="/">Go to the home page</Link>
        </Button>
      </div>
    </main>
  );
}
