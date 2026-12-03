import * as React from "react";
import { cn } from "@/lib/utils";

/** O/Field/*  Box: 52 px, white, 1 px #7d847e stroke, 2 px radius, 16 px body text. */
export const fieldBoxClass =
  "w-full min-w-0 rounded-sm border border-input bg-card px-4 text-body-md text-card-foreground transition-colors placeholder:text-muted-foreground hover:border-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:border-2";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn(fieldBoxClass, "h-13", className)} {...props} />;
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn(fieldBoxClass, "min-h-28 py-3.5", className)} {...props} />;
}

export { Input, Textarea };
