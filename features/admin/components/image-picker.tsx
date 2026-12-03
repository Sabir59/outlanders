"use client";

import { useRef, useState } from "react";
import { ImageIcon, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { photos } from "@/content/photos";
import { useMediaLibrary, useUploadMedia } from "@/hooks/api/media/use-media";
import { sourceProblem } from "@/lib/compress-image";
import { ACCEPTED_UPLOAD_TYPES, photoKeys, previewSrc, type ImageRef } from "@/lib/media";
import { cn } from "@/lib/utils";

const uploadTypes = Object.keys(ACCEPTED_UPLOAD_TYPES).join(",");

/**
 * Pick a product photo: one of the club's photos or an upload (same library as the page editor). Returns the ref;
 * the record stores refs, never files.
 */
export function ImagePicker({ value, onChange, label, invalid }: { value: ImageRef; onChange: (value: ImageRef) => void; label: string; invalid?: boolean }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const library = useMediaLibrary(open);
  const upload = useUploadMedia();
  const preview = previewSrc(value);

  async function handleFile(file: File | undefined) {
    setError(null);
    if (!file) return;
    const problem = sourceProblem(file);
    if (problem) return setError(problem);
    try {
      const item = await upload.mutateAsync(file);
      onChange(item.src);
      setOpen(false);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "The upload didn’t work. Please try again.");
    }
  }

  const choose = (ref: ImageRef) => {
    onChange(ref);
    setOpen(false);
  };
  const thumb = "relative aspect-square overflow-hidden rounded-sm bg-muted outline-offset-2";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start gap-4">
        <div className={cn("relative aspect-[302/360] w-24 shrink-0 overflow-hidden rounded-sm bg-muted", invalid && "ring-2 ring-destructive")}>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of an already-optimised or uploaded file
            <img src={preview} alt="" className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-muted-foreground">
              <ImageIcon aria-hidden="true" className="size-5" />
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" aria-expanded={open} onClick={() => setOpen((isOpen) => !isOpen)}>
            {value ? "Change photo" : "Choose photo"}
            <span className="sr-only">: {label}</span>
          </Button>
          <Button type="button" variant="ghost" size="sm" disabled={upload.isPending} onClick={() => fileInput.current?.click()}>
            {upload.isPending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
            {upload.isPending ? "Uploading…" : "Upload"}
          </Button>
        </div>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept={uploadTypes}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => handleFile(event.target.files?.[0]).finally(() => (event.target.value = ""))}
      />
      {error ? (
        <p role="alert" className="text-label-sm text-destructive">
          {error}
        </p>
      ) : null}
      {open ? (
        <div className="flex flex-col gap-3 rounded-sm border border-border bg-card p-4">
          <p className="text-label-sm">Club photos</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {photoKeys.map((key) => (
              <button
                key={key}
                type="button"
                title={photos[key].alt}
                aria-pressed={value === `photo:${key}`}
                onClick={() => choose(`photo:${key}`)}
                className={cn(thumb, value === `photo:${key}` && "ring-2 ring-foreground")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                <img src={photos[key].src.src} alt={photos[key].alt} className="size-full object-cover" />
              </button>
            ))}
          </div>
          <p className="text-label-sm">Your uploads</p>
          {library.isPending ? <p className="text-body-sm text-muted-foreground">Loading…</p> : null}
          {library.isError ? <p className="text-body-sm text-destructive">Couldn’t load your uploads.</p> : null}
          {library.data && library.data.length === 0 ? <p className="text-body-sm text-muted-foreground">Nothing uploaded yet. Use Upload above.</p> : null}
          {library.data && library.data.length > 0 ? (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {library.data.map((item) => (
                <button key={item.src} type="button" aria-pressed={value === item.src} onClick={() => choose(item.src)} className={cn(thumb, value === item.src && "ring-2 ring-foreground")}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                  <img src={item.src} alt="One of your uploads" className="size-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
