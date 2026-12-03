import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** O/Link/Arrow and O/Link/Arrow light: label + arrow, 44 px tall hit area. */
const arrowLinkVariants = cva(
  "group/arrow inline-flex min-h-11 items-center gap-2 py-3 text-button underline-offset-4 hover:underline",
  {
    variants: {
      tone: {
        default: "text-foreground",
        light: "text-night-foreground focus-visible:outline-night-foreground",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

type ArrowLinkProps = React.ComponentProps<typeof Link> & VariantProps<typeof arrowLinkVariants>;

export function ArrowLink({ className, tone, children, ...props }: ArrowLinkProps) {
  return (
    <Link className={cn(arrowLinkVariants({ tone }), className)} {...props}>
      {children}
      <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform duration-150 group-hover/arrow:translate-x-1 rtl:-scale-x-100" />
    </Link>
  );
}
