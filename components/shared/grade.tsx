import type { GradeLevel } from "@/content/activities";
import { cn } from "@/lib/utils";

/** Filled bars per level, from the O/Grade overrides in the design (Easy 1, Moderate 2, Challenging 3). */
const GRADES: Record<GradeLevel, { label: string; bars: number }> = {
  easy: { label: "Easy", bars: 1 },
  moderate: { label: "Moderate", bars: 2 },
  challenging: { label: "Challenging", bars: 3 },
  strenuous: { label: "Strenuous", bars: 4 },
};

export function gradeLabel(level: GradeLevel) {
  return GRADES[level].label;
}

/** O/Grade: a four-bar meter plus the word, so the level never relies on the bars alone. */
export function Grade({ level, tone = "default", className }: { level: GradeLevel; tone?: "default" | "light"; className?: string }) {
  const { label, bars } = GRADES[level];
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-ui-md", className)}>
      <span aria-hidden="true" className="flex gap-0.75">
        {[1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            className={cn(
              "h-1 w-3",
              bar <= bars ? (tone === "light" ? "bg-night-foreground" : "bg-foreground") : tone === "light" ? "bg-on-dark-border" : "bg-border",
            )}
          />
        ))}
      </span>
      <span>
        <span className="sr-only">Grade: </span>
        {label}
      </span>
    </span>
  );
}
