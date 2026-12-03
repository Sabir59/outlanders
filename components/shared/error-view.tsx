"use client";

import Link from "next/link";
import { Button, ButtonArrow } from "@/components/ui/button";
import { Container } from "@/components/shared/container";

type ErrorViewProps = {
  title: string;
  message: string;
  reference?: string;
  onRetry?: () => void;
};

/** Shared view for error and not-found pages (designed, not in Figma): always offers a way forward. */
export function ErrorView({ title, message, reference, onRetry }: ErrorViewProps) {
  return (
    <main className="flex flex-1 flex-col justify-center py-24 md:py-32">
      <Container className="flex flex-col items-start gap-6">
        <p className="text-overline text-primary">Off the trail</p>
        <h1 className="max-w-prose text-display-sm md:text-display-lg">{title}</h1>
        <p className="max-w-prose text-body-lg text-muted-foreground">{message}</p>
        {reference ? <p className="text-caption text-muted-foreground">Reference: {reference}</p> : null}
        <div className="flex flex-wrap gap-3 pt-2">
          {onRetry ? <Button onClick={onRetry}>Try again</Button> : null}
          <Button asChild variant={onRetry ? "outline" : "primary"}>
            <Link href="/">
              Go to the home page
              {onRetry ? null : <ButtonArrow />}
            </Link>
          </Button>
        </div>
      </Container>
    </main>
  );
}
