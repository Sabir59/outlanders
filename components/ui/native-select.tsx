import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { fieldBoxClass } from "@/components/ui/input";

/** O/Field/Light Select: a native select (best on phones) styled as the design's field box with its chevron. */
function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select data-slot="native-select" className={cn(fieldBoxClass, "h-13 cursor-pointer appearance-none pe-11", className)} {...props}>
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-foreground" />
    </div>
  );
}

export { NativeSelect };
