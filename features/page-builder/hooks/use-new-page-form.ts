"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateCustomPage } from "@/hooks/api/pages/use-custom-pages";
import { newPageSchema, slugFromTitle, type NewPage, type NewPageValues } from "@/features/page-builder/schemas/custom-page.schema";
import { ApiError } from "@/lib/api-error";

const FIELDS = ["title", "slug", "description"] as const;

/** The New page form: the address follows the title until the owner edits it. */
export function useNewPageForm(onCreated: (slug: string) => void) {
  const create = useCreateCustomPage();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<NewPageValues, unknown, NewPage>({
    resolver: zodResolver(newPageSchema),
    defaultValues: { title: "", slug: "", description: "" },
    mode: "onTouched",
  });

  // The form replaces the page list inside the open dialog: move focus to its first field.
  const { setFocus } = form;
  useEffect(() => setFocus("title"), [setFocus]);

  function handleTitleChange(title: string) {
    form.setValue("title", title, { shouldValidate: form.formState.touchedFields.title });
    if (!form.getFieldState("slug").isDirty) form.setValue("slug", slugFromTitle(title), { shouldValidate: form.formState.touchedFields.slug });
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      const { slug } = await create.mutateAsync(values);
      onCreated(slug);
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        for (const [name, message] of Object.entries(error.fieldErrors)) {
          const field = FIELDS.find((item) => item === name);
          if (field) form.setError(field, { message }, { shouldFocus: true });
        }
        if (Object.keys(error.fieldErrors).some((name) => FIELDS.some((item) => item === name))) return;
      }
      setServerError(error instanceof Error ? error.message : "The page wasn’t made. Please try again.");
    }
  });

  return { form, serverError, isPending: create.isPending, handleTitleChange, handleSubmit };
}
