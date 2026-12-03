"use client";

import { useRef, useState } from "react";
import { Controller, useWatch } from "react-hook-form";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { momentCategories, type MomentRecord } from "@/content/moments";
import { CheckboxField, SelectField, TextField } from "@/features/admin/components/form-fields";
import { ImagePicker } from "@/features/admin/components/image-picker";
import { SaveBar } from "@/features/admin/components/save-bar";
import { blankMoment, useGalleryForm } from "@/features/admin/hooks/use-gallery-form";
import { useUploadMedia } from "@/hooks/api/media/use-media";
import { sourceProblem } from "@/lib/compress-image";
import { ACCEPTED_UPLOAD_TYPES } from "@/lib/media";
import { GALLERY_MAX } from "@/lib/gallery";

const categoryOptions = momentCategories.filter((item) => item.value !== "all");
const uploadTypes = Object.keys(ACCEPTED_UPLOAD_TYPES).join(",");
const HOME_LIMIT = 5;

/**
 * /admin › Gallery (designed, not in Figma; the admin's own form pieces): every photo in the order the site shows
 * them. Pick or upload, say where it belongs, caption it if you like, tick up to five for Home, reorder, remove,
 * then Save once. Uploading several photos at once adds a row for each.
 */
export function GalleryManager({ records }: { records: MomentRecord[] }) {
  const { form, rows, serverError, justSaved, isSaving, handleSubmit } = useGalleryForm(records);
  const { control } = form;
  const upload = useUploadMedia();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const homeCount = useWatch({ control, name: "moments" }).filter((moment) => moment.onHome).length;

  async function uploadMany(files: FileList | null) {
    if (!files?.length) return;
    setUploadNote(null);
    const skipped: string[] = [];
    for (const file of Array.from(files)) {
      if (rows.fields.length >= GALLERY_MAX) break;
      if (sourceProblem(file)) {
        skipped.push(file.name);
        continue;
      }
      try {
        const item = await upload.mutateAsync(file);
        rows.prepend(blankMoment(item.src));
      } catch {
        skipped.push(file.name);
      }
    }
    setUploadNote(
      skipped.length
        ? `Not added: ${skipped.join(", ")}. Use JPG, PNG or WebP photos under 30 MB.`
        : "Added at the top. Choose where each one belongs, then Save.",
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-prose text-body-sm text-muted-foreground">
          {rows.fields.length} {rows.fields.length === 1 ? "photo" : "photos"}, shown in this order. Only the photo and where it belongs are
          needed; captions are optional. Ticked photos appear on Home ({homeCount} of {HOME_LIMIT}).
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={upload.isPending} onClick={() => fileInput.current?.click()}>
            {upload.isPending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
            {upload.isPending ? "Uploading…" : "Upload photos"}
          </Button>
          <Button type="button" size="sm" disabled={rows.fields.length >= GALLERY_MAX} onClick={() => rows.prepend(blankMoment())}>
            <Plus aria-hidden="true" className="size-4" />
            Add a photo
          </Button>
        </div>
      </div>
      <input
        ref={fileInput}
        type="file"
        multiple
        accept={uploadTypes}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => uploadMany(event.target.files).finally(() => (event.target.value = ""))}
      />
      {uploadNote ? (
        <p role="status" className="text-label-sm text-muted-foreground">
          {uploadNote}
        </p>
      ) : null}

      {rows.fields.length === 0 ? (
        <p className="border-y border-border py-12 text-body-md text-muted-foreground">
          No photos yet. The gallery grid stays empty until you add some.
        </p>
      ) : (
        <ol className="flex flex-col border-t border-border">
          {rows.fields.map((row, index) => (
            <li key={row.key} className="grid gap-5 border-b border-border py-6 md:grid-cols-[auto_minmax(0,1fr)_auto]">
              <Controller
                control={control}
                name={`moments.${index}.image`}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col gap-2">
                    <ImagePicker value={field.value} onChange={field.onChange} label={`photo ${index + 1}`} invalid={fieldState.invalid} />
                    <FieldError errors={[fieldState.error]} />
                  </div>
                )}
              />
              <div className="grid content-start gap-4 sm:grid-cols-2">
                <SelectField control={control} name={`moments.${index}.category`} label="Belongs to" options={categoryOptions} />
                <TextField control={control} name={`moments.${index}.caption`} label="Caption" placeholder="e.g. First light, Trail 3" />
                <TextField
                  control={control}
                  name={`moments.${index}.alt`}
                  label="Describe the photo"
                  hint="For people who can’t see it. Empty = the caption."
                  className="sm:col-span-2"
                />
                <CheckboxField control={control} name={`moments.${index}.onHome`} label="Show on Home" />
              </div>
              <div className="flex items-start gap-1 md:flex-col">
                <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => rows.move(index, index - 1)}>
                  <ArrowUp aria-hidden="true" className="size-4" />
                  <span className="sr-only">Move photo {index + 1} up</span>
                </Button>
                <Button type="button" variant="ghost" size="icon" disabled={index === rows.fields.length - 1} onClick={() => rows.move(index, index + 1)}>
                  <ArrowDown aria-hidden="true" className="size-4" />
                  <span className="sr-only">Move photo {index + 1} down</span>
                </Button>
                <Button type="button" variant="ghost" size="icon" onClick={() => rows.remove(index)}>
                  <Trash2 aria-hidden="true" className="size-4" />
                  <span className="sr-only">Remove photo {index + 1}</span>
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <SaveBar isSaving={isSaving} serverError={serverError} justSaved={justSaved && !form.formState.isDirty} />
    </form>
  );
}
