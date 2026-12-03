import Link from "next/link";
import { cn } from "@/lib/utils";

export type TabsNavItem = { value: string; label: string; href: string };

type TabsNavProps = {
  items: TabsNavItem[];
  active: string;
  label: string;
  /** "underline" = the What's on tabs; "numbered" = the gallery's 01–06 tabs. */
  variant?: "underline" | "numbered";
  className?: string;
};

/**
 * Filter tabs as links: the state lives in the URL, so every view is shareable and works without JavaScript.
 * Scrolls sideways on narrow screens (designed, not in Figma). Fewer than two tabs = nothing to choose: renders nothing.
 */
export function TabsNav({ items, active, label, variant = "underline", className }: TabsNavProps) {
  if (items.length < 2) return null;
  return (
    <nav aria-label={label} className={cn("-ms-5 -me-5 overflow-x-auto px-5 md:ms-0 md:me-0 md:px-0", className)}>
      <ul className="flex min-w-max gap-8 border-b border-border">
        {items.map((item, index) => {
          const isActive = item.value === active;
          return (
            <li key={item.value}>
              <Link
                href={item.href}
                scroll={false}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "-mbe-px flex min-h-11 items-center gap-2.5 border-b-2 pb-3.5 pt-2 text-label-md transition-colors",
                  isActive ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {variant === "numbered" ? (
                  <span aria-hidden="true" className={cn("text-overline-sm", isActive ? "text-primary" : "text-subtle-foreground")}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                ) : null}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
