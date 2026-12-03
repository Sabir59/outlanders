import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * O/Button/* from the design: 2 px radius, 16/20 SemiBold label, 26 px side padding.
 * primary = O/Button/Primary, dark = O/Button/Dark, outline = O/Button/Outline,
 * ghost-light = O/Button/Ghost light (on photos and dark bands), size sm = O/Button/Join.
 */
const buttonVariants = cva(
  "group/arrow inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-sm border border-transparent text-button whitespace-nowrap transition-colors duration-150 select-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/85",
        dark: "bg-secondary text-secondary-foreground hover:bg-secondary/85",
        outline: "border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background",
        "ghost-light":
          "border-night-foreground bg-transparent text-night-foreground hover:bg-night-foreground hover:text-night focus-visible:outline-night-foreground",
        "on-dark": "bg-night-foreground text-night hover:bg-night-foreground/90 focus-visible:outline-night-foreground",
        ghost: "text-foreground hover:bg-muted",
      },
      size: {
        default: "h-13 px-6.5",
        sm: "h-11 px-5 text-label-md",
        lg: "h-14.5 px-8",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

function Button({
  className,
  variant = "primary",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

/** The design's trailing arrow (lucide ArrowRight); nudges on hover and mirrors in right-to-left layouts. */
function ButtonArrow() {
  return <ArrowRight aria-hidden="true" className="transition-transform duration-150 group-hover/arrow:translate-x-0.5 rtl:-scale-x-100" />;
}

export { Button, ButtonArrow, buttonVariants };
