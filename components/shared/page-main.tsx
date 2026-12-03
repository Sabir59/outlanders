import { ViewTransition, type ReactNode } from "react";

/**
 * A page's `<main>`, animated on route changes: the old page fades out quickly, the new one rises in a moment
 * later (globals.css › page transitions). Lives in each page, not the layout: layouts persist, so they never enter
 * or exit. Reduced motion turns it into a plain swap; browsers without view transitions just navigate.
 */
export function PageMain({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <main className={className}>{children}</main>
    </ViewTransition>
  );
}
