"use client";

import { useId } from "react";
import { Controller } from "react-hook-form";
import { CircleCheck } from "lucide-react";
import { Button, ButtonArrow } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { EmailSignupValues } from "@/features/updates/schemas/email-signup.schema";
import { useEmailSignupForm } from "@/features/updates/hooks/use-email-signup-form";
import { cn } from "@/lib/utils";

const COPY = {
  "weekly-schedule": {
    submit: "Subscribe",
    done: "You’re on the list. The schedule lands in your inbox every Monday.",
    already: "You’re already on the list — see you on the trail.",
  },
  "healthy-range": {
    submit: "Notify me",
    done: "Thanks — we’ll email you when the range launches.",
    already: "You’re already on the launch list.",
  },
} as const;

/**
 * O/Field/Input + O/Button/Primary. `tone="dark"` is the forest-band version from H01 How to join
 * (light label, highlight-coloured errors so they stay readable on forest).
 */
export function EmailSignupForm({
  list,
  tone = "light",
  className,
}: {
  list: EmailSignupValues["list"];
  tone?: "light" | "dark";
  className?: string;
}) {
  const { form, serverError, result, isPending, handleSubmit } = useEmailSignupForm(list);
  const id = useId();
  const copy = COPY[list];
  const errorTone = tone === "dark" ? "text-highlight" : undefined;

  if (result) {
    return (
      <p role="status" className={cn("flex items-start gap-3 text-body-sm", className)}>
        <CircleCheck aria-hidden="true" className={cn("mbs-0.5 size-5 shrink-0", tone === "dark" ? "text-highlight" : "text-forest")} />
        {result === "subscribed" ? copy.done : copy.already}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={cn("flex flex-col gap-4", className)}>
      <Controller
        control={form.control}
        name="email"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-email`} className={tone === "dark" ? "text-forest-foreground" : undefined}>
              Email address
            </FieldLabel>
            <Input
              {...field}
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={fieldState.invalid}
            />
            <FieldError errors={[fieldState.error]} className={errorTone} />
          </Field>
        )}
      />
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} tabIndex={-1} autoComplete="off" {...form.register("website")} />
      </div>
      {serverError ? <FieldError className={errorTone}>{serverError}</FieldError> : null}
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Sending…" : copy.submit}
        {isPending ? null : <ButtonArrow />}
      </Button>
    </form>
  );
}
