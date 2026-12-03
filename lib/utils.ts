import { clsx, type ClassValue } from "cn";
import { extendTailwindMerge } from "cn/config";

/**
 * The design's text styles (docs/app/theme.json → `text-<style>` utilities). Registered as font sizes so
 * `cn("text-body-md", "text-muted-foreground")` keeps both; tests/theme.test.ts keeps this list in sync.
 */
export const TEXT_STYLES = [
  "display-2xl", "display-xl", "display-lg", "display-md", "display-sm",
  "title-lg", "title-md", "title-sm", "title-xs",
  "wordmark", "wordmark-sm",
  "body-xl", "body-lg", "body-md", "body-sm", "body-xs", "caption",
  "ui-md", "ui-sm", "nav",
  "button", "label-lg", "label-md", "label-sm",
  "price", "price-lg",
  "overline", "overline-sm",
] as const;

const merge = extendTailwindMerge({ extend: { classGroups: { "font-size": [{ text: [...TEXT_STYLES] }] } } });

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
