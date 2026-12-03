import type { SwatchTone } from "@/content/products";
import { cn } from "@/lib/utils";

/** Swatch fills by theme role (no colour values in the UI). Light swatches get a hairline so they show on cream and white. */
export const swatchFill: Record<SwatchTone, string> = {
  forest: "bg-forest",
  secondary: "bg-secondary",
  accent: "bg-accent ring-1 ring-border ring-inset",
  primary: "bg-primary",
};

export function SwatchDot({ tone, className }: { tone: SwatchTone; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-3 rounded-full", swatchFill[tone], className)} />;
}
