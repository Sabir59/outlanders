"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
  className?: string;
};

/** The product page's 136×44 stepper (− 1 +); 44 px buttons, live value for screen readers. */
export function QuantityStepper({ value, onChange, min = 1, max = 99, label, className }: QuantityStepperProps) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex h-11 w-34 items-stretch rounded-sm border border-input bg-card", className)}>
      <button
        type="button"
        className="flex w-11 cursor-pointer items-center justify-center rounded-s-sm hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
      >
        <Minus aria-hidden="true" className="size-4" />
        <span className="sr-only">Decrease {label.toLowerCase()}</span>
      </button>
      <output aria-live="polite" className="flex flex-1 items-center justify-center text-label-md tabular-nums">
        {value}
      </output>
      <button
        type="button"
        className="flex w-11 cursor-pointer items-center justify-center rounded-e-sm hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
      >
        <Plus aria-hidden="true" className="size-4" />
        <span className="sr-only">Increase {label.toLowerCase()}</span>
      </button>
    </div>
  );
}
