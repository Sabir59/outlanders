"use client";

import { useId } from "react";
import { Controller } from "react-hook-form";
import { Button, ButtonArrow } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useSignInForm } from "@/features/auth/hooks/use-sign-in-form";

/** Owner sign-in for the page editor. Designed (not in Figma): the membership form's fields and button, one column. */
export function SignInForm({ next }: { next?: string }) {
  const { form, serverError, isPending, handleSubmit } = useSignInForm(next);
  const id = useId();

  return (
    // method="post": if it's submitted before hydration, the password still never lands in the URL.
    <form method="post" onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <Controller
        control={form.control}
        name="email"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-email`}>Email address</FieldLabel>
            <Input {...field} id={`${id}-email`} type="email" autoComplete="username" aria-invalid={fieldState.invalid} />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="password"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
            <Input {...field} id={`${id}-password`} type="password" autoComplete="current-password" aria-invalid={fieldState.invalid} />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} tabIndex={-1} autoComplete="off" {...form.register("website")} />
      </div>
      {serverError ? <FieldError>{serverError}</FieldError> : null}
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Signing in…" : "Sign in"}
        {isPending ? null : <ButtonArrow />}
      </Button>
    </form>
  );
}
