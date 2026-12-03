"use client";

import * as React from "react";
import { Label as LabelPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

/** Field family (shadcn shape) styled from O/Field/*: 14/20 SemiBold label, 8 px gap, 14 px helper text. */
function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-group" className={cn("flex flex-col gap-6", className)} {...props} />;
}

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return <fieldset data-slot="field-set" className={cn("flex min-w-0 flex-col gap-6 border-0 p-0", className)} {...props} />;
}

function FieldLegend({ className, ...props }: React.ComponentProps<"legend">) {
  return <legend data-slot="field-legend" className={cn("text-title-xs", className)} {...props} />;
}

function Field({ className, orientation = "vertical", ...props }: React.ComponentProps<"div"> & { orientation?: "vertical" | "horizontal" }) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(orientation === "horizontal" ? "flex items-start gap-3.5" : "flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return <LabelPrimitive.Root data-slot="field-label" className={cn("text-label-sm", className)} {...props} />;
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="field-description" className={cn("text-body-xs text-muted-foreground", className)} {...props} />;
}

function FieldError({ className, errors, children, ...props }: React.ComponentProps<"p"> & { errors?: Array<{ message?: string } | undefined> }) {
  const message = children ?? errors?.find((error) => error?.message)?.message;
  if (!message) return null;
  return (
    <p role="alert" data-slot="field-error" className={cn("text-label-sm text-destructive", className)} {...props}>
      {message}
    </p>
  );
}

export { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet };
