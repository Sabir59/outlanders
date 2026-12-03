import { cn } from "@/lib/utils";

type SectionIntroProps = {
  overline?: React.ReactNode;
  title?: React.ReactNode;
  /** Short paragraph set in the end column on wide screens, under the title on small ones. */
  aside?: React.ReactNode;
  /** Extra content under the aside (usually an ArrowLink). */
  action?: React.ReactNode;
  as?: "h1" | "h2";
  tone?: "default" | "light";
  id?: string;
  className?: string;
};

/** The design's recurring section opener: overline, display heading, and a muted aside in the end column. Empty parts aren't shown. */
export function SectionIntro({ overline, title, aside, action, as: Heading = "h2", tone = "default", id, className }: SectionIntroProps) {
  const muted = tone === "light" ? "text-on-dark-muted" : "text-muted-foreground";
  return (
    <div className={cn("grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-end lg:gap-16", className)}>
      {overline || title ? (
        <div className="flex flex-col gap-4">
          {overline ? <p className={cn("text-overline", muted)}>{overline}</p> : null}
          {title ? (
            <Heading id={id} className="text-display-sm text-balance md:text-display-md xl:text-display-lg">
              {title}
            </Heading>
          ) : null}
        </div>
      ) : null}
      {aside || action ? (
        <div className="flex flex-col gap-3 lg:pb-1">
          {aside ? <p className={cn("text-body-md", muted)}>{aside}</p> : null}
          {action}
        </div>
      ) : null}
    </div>
  );
}
