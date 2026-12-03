"use client";

import { useId } from "react";
import { Controller } from "react-hook-form";
import { Button, ButtonArrow } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useNewPageForm } from "@/features/page-builder/hooks/use-new-page-form";

/** New page: title, address (suggested from the title) and an optional description. Designed from the site's form fields. */
export function NewPageForm({ onCreated, onCancel }: { onCreated: (slug: string) => void; onCancel: () => void }) {
  const { form, serverError, isPending, handleTitleChange, handleSubmit } = useNewPageForm(onCreated);
  const id = useId();

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <Controller
        control={form.control}
        name="title"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-title`}>Page title</FieldLabel>
            <Input
              {...field}
              id={`${id}-title`}
              autoComplete="off"
              placeholder="Trail etiquette"
              aria-invalid={fieldState.invalid}
              onChange={(event) => handleTitleChange(event.target.value)}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="slug"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-slug`}>Address</FieldLabel>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="text-body-md text-muted-foreground">
                /
              </span>
              <Input
                {...field}
                id={`${id}-slug`}
                autoComplete="off"
                spellCheck={false}
                aria-describedby={`${id}-slug-help`}
                aria-invalid={fieldState.invalid}
                onChange={(event) => field.onChange(event.target.value.toLowerCase())}
              />
            </div>
            <FieldDescription id={`${id}-slug-help`}>Lowercase words joined by hyphens. It can’t be changed later.</FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="description"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-description`}>
              Description <span className="font-normal text-muted-foreground">(optional)</span>
            </FieldLabel>
            <Textarea {...field} id={`${id}-description`} rows={3} aria-describedby={`${id}-description-help`} aria-invalid={fieldState.invalid} />
            <FieldDescription id={`${id}-description-help`}>Shown in search results, and as the page’s intro to start with. Up to 160 characters.</FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      {serverError ? <FieldError>{serverError}</FieldError> : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Making the page…" : "Make page"}
          {isPending ? null : <ButtonArrow />}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>
          Back to pages
        </Button>
      </div>
    </form>
  );
}
