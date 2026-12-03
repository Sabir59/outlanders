import { cn } from "@/lib/utils";

/** Page-width wrapper: the only place that centres with mx-auto. 1440 cap with the design's 80 px gutters on desktop. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="container" className={cn("mx-auto w-full max-w-page px-5 md:px-10 xl:px-20", className)} {...props} />;
}
