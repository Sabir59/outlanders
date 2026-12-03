"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm, type Path, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { MomentCategory, MomentRecord } from "@/content/moments";
import { useSaveGallery } from "@/hooks/api/gallery/use-save-gallery";
import { ApiError } from "@/lib/api-error";
import { gallerySchema, newMomentId, type GalleryValues } from "@/lib/gallery";

/** What the inputs hold: text everywhere, a tick for Home. */
export type GalleryFormValues = {
  moments: { id: string; image: string; category: MomentCategory; caption: string; alt: string; onHome: boolean }[];
};

const toFormValues = (records: MomentRecord[]): GalleryFormValues => ({
  moments: records.map((record) => ({
    id: record.id,
    image: record.image,
    category: record.category,
    caption: record.caption ?? "",
    alt: record.alt ?? "",
    onHome: record.onHome ?? false,
  })),
});

const resolver = zodResolver(gallerySchema) as unknown as Resolver<GalleryFormValues, unknown, GalleryValues>;

export const blankMoment = (image = ""): GalleryFormValues["moments"][number] => ({
  id: newMomentId(),
  image,
  category: "local-hikes",
  caption: "",
  alt: "",
  onHome: false,
});

/** /admin › Gallery: the whole list in one form, saved at once (order included). */
export function useGalleryForm(records: MomentRecord[]) {
  const router = useRouter();
  const save = useSaveGallery();
  const [serverError, setServerError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const form = useForm<GalleryFormValues, unknown, GalleryValues>({ resolver, defaultValues: toFormValues(records), mode: "onTouched" });
  const rows = useFieldArray({ control: form.control, name: "moments", keyName: "key" });

  const handleSubmit = form.handleSubmit(
    async (values) => {
      setServerError(null);
      setJustSaved(false);
      try {
        await save.mutateAsync(values);
        form.reset(form.getValues());
        setJustSaved(true);
        router.refresh();
      } catch (error) {
        if (error instanceof ApiError && error.fieldErrors) {
          for (const [name, message] of Object.entries(error.fieldErrors)) form.setError(name as Path<GalleryFormValues>, { message });
        }
        setServerError(error instanceof Error ? error.message : "That didn’t save. Please try again.");
      }
    },
    () => setServerError("Please check the highlighted photos."),
  );

  return { form, rows, serverError, justSaved, isSaving: save.isPending, handleSubmit };
}
