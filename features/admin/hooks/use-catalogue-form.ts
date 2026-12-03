"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type DefaultValues, type FieldValues, type Path, type Resolver } from "react-hook-form";
import { useSaveCatalogueItem } from "@/hooks/api/catalogue/use-save-catalogue-item";
import { ApiError } from "@/lib/api-error";
import type { SaveCatalogueInput } from "@/lib/catalogue";

/**
 * Shared by the activity and product forms: react-hook-form with the record schema, save through the API, map the
 * server's field errors back onto the fields, then land on the item's own page with a "Saved" note.
 */
export function useCatalogueForm<Values extends FieldValues, Output extends { code: string }>({
  type,
  mode,
  resolver,
  defaultValues,
}: {
  type: SaveCatalogueInput["type"];
  mode: "create" | "update";
  resolver: Resolver<Values, unknown, Output>;
  defaultValues: DefaultValues<Values>;
}) {
  const router = useRouter();
  const save = useSaveCatalogueItem();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<Values, unknown, Output>({ resolver, defaultValues, mode: "onTouched" });

  const handleSubmit = form.handleSubmit(
    async (item) => {
      setServerError(null);
      try {
        await save.mutateAsync({ type, mode, item } as unknown as SaveCatalogueInput);
        router.replace(`/admin/${type === "activity" ? "activities" : "products"}/${item.code}?saved=1`);
        router.refresh();
      } catch (error) {
        if (error instanceof ApiError && error.fieldErrors) {
          for (const [name, message] of Object.entries(error.fieldErrors)) {
            if (name in form.getValues()) form.setError(name as Path<Values>, { message });
          }
        }
        setServerError(error instanceof Error ? error.message : "That didn’t save. Please try again.");
      }
    },
    () => setServerError("Please check the highlighted fields."),
  );

  return { form, serverError, isSaving: save.isPending, handleSubmit };
}
