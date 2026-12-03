"use client";

import { useId, type ReactNode } from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";

/** The admin forms' fields: the site's Field family wired to react-hook-form, one line per field in the form files. */

type Common<T extends FieldValues> = {
  // The forms validate into a different output type (numbers, lists), which the fields never see.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, any, any>;
  name: Path<T>;
  label: string;
  hint?: ReactNode;
  className?: string;
  disabled?: boolean;
};

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  className,
  disabled,
  type = "text",
  inputMode,
  placeholder,
  multiline,
  mono,
}: Common<T> & { type?: "text" | "date"; inputMode?: "numeric" | "text"; placeholder?: string; multiline?: boolean; mono?: boolean }) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const shared = {
          ...field,
          value: String(field.value ?? ""),
          id,
          disabled,
          placeholder,
          "aria-invalid": fieldState.invalid,
          "aria-describedby": hint ? `${id}-hint` : undefined,
        };
        return (
          <Field data-invalid={fieldState.invalid} className={className}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            {multiline ? <Textarea {...shared} /> : <Input {...shared} type={type} inputMode={inputMode} className={cn(mono && "font-mono uppercase")} />}
            {hint ? <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription> : null}
            <FieldError errors={[fieldState.error]} />
          </Field>
        );
      }}
    />
  );
}

export function SelectField<T extends FieldValues>({ control, name, label, hint, className, disabled, options }: Common<T> & { options: readonly { value: string; label: string }[] }) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <NativeSelect {...field} value={String(field.value ?? "")} id={id} disabled={disabled} aria-invalid={fieldState.invalid} aria-describedby={hint ? `${id}-hint` : undefined}>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
          {hint ? <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription> : null}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}

export function CheckboxField<T extends FieldValues>({ control, name, label, hint, className, disabled }: Common<T>) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field orientation="horizontal" className={className}>
          <Checkbox id={id} checked={Boolean(field.value)} onCheckedChange={(checked) => field.onChange(checked === true)} onBlur={field.onBlur} disabled={disabled} aria-describedby={hint ? `${id}-hint` : undefined} />
          <div className="flex flex-col gap-1">
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            {hint ? <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription> : null}
          </div>
        </Field>
      )}
    />
  );
}

/** A titled group of fields: two columns from tablet up, one on phones. */
export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section role="group" aria-labelledby={id} className="grid gap-6 border-t border-border pbs-8 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:gap-10">
      <div className="flex flex-col gap-1.5">
        <h2 id={id} className="text-title-xs">
          {title}
        </h2>
        {description ? <p className="text-body-sm text-muted-foreground">{description}</p> : null}
      </div>
      <div className="grid content-start gap-6 sm:grid-cols-2">{children}</div>
    </section>
  );
}
