"use client";

import { useId, useRef, useState } from "react";
import { FieldLabel, type CustomField } from "@puckeditor/core";
import { Ban, Check, ImagePlus, Link2, Loader2, Monitor, Smartphone, Tablet, Trash2, Upload } from "lucide-react";
import { homeLinkOptions } from "@/content/home";
import { useEditorPages } from "@/features/page-builder/components/editor-pages";
import { photos } from "@/content/photos";
import { useMediaLibrary, useUploadMedia } from "@/hooks/api/media/use-media";
import { cn } from "@/lib/utils";
import { sourceProblem } from "@/lib/compress-image";
import { ACCEPTED_UPLOAD_TYPES, photoKeys, resolveImage, type ImageRef } from "./media";
import { breakpoints, colorTokens, HEX_COLOR, type Responsive } from "./style";

/**
 * The editor's own field controls, in the spirit of Builder.io's Style panel: colour swatches with a custom picker,
 * per-device values (desktop / tablet / mobile), an image picker with the club's photos and uploads, and a link
 * picker. Editor-only: none of this ships to the public page.
 */

const deviceIcons = { desktop: Monitor, tablet: Tablet, mobile: Smartphone } as const;
const deviceLabels = { desktop: "Desktop", tablet: "Tablet", mobile: "Mobile" } as const;

const control =
  "h-8 w-full min-w-0 rounded-[4px] border border-(--puck-color-grey-08) bg-(--puck-color-white) px-2 text-[13px] text-(--puck-color-grey-01) outline-none focus-visible:border-(--puck-color-azure-04) focus-visible:ring-2 focus-visible:ring-(--puck-color-azure-04)/30 disabled:opacity-50";

function ColorPicker({ label, value, onChange, readOnly, allowNone = true }: { label: string; value: string; onChange: (value: string) => void; readOnly?: boolean; allowNone?: boolean }) {
  const id = useId();
  const isCustom = Boolean(value) && HEX_COLOR.test(value);
  const [draft, setDraft] = useState(isCustom ? value : "");
  const current = colorTokens.find((token) => token.value === value);

  return (
    <FieldLabel label={label} el="div" readOnly={readOnly}>
      <div className="flex flex-col gap-2">
        <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
          {allowNone ? (
            <button
              type="button"
              role="radio"
              aria-checked={!value}
              title="None"
              disabled={readOnly}
              onClick={() => onChange("")}
              className={cn("grid size-7 place-items-center rounded-full border border-(--puck-color-grey-08) bg-(--puck-color-white) text-(--puck-color-grey-05)", !value && "ring-2 ring-(--puck-color-azure-04) ring-offset-1")}
            >
              <Ban aria-hidden="true" className="size-4" />
              <span className="sr-only">None</span>
            </button>
          ) : null}
          {colorTokens.map((token) => (
            <button
              key={token.value}
              type="button"
              role="radio"
              aria-checked={value === token.value}
              title={`${token.label} · ${token.hex}`}
              disabled={readOnly}
              onClick={() => onChange(token.value)}
              className={cn("grid size-7 place-items-center rounded-full border border-(--puck-color-grey-07)", value === token.value && "ring-2 ring-(--puck-color-azure-04) ring-offset-1")}
              style={{ backgroundColor: token.hex }}
            >
              {value === token.value ? <Check aria-hidden="true" className={cn("size-3.5", token.dark ? "text-(--puck-color-white)" : "text-(--puck-color-black)")} /> : null}
              <span className="sr-only">{token.label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label={`${label}: custom colour`}
            disabled={readOnly}
            value={isCustom ? value : (current?.hex ?? "#ffffff")}
            onChange={(event) => {
              setDraft(event.target.value);
              onChange(event.target.value);
            }}
            className="h-8 w-10 shrink-0 cursor-pointer rounded-[4px] border border-(--puck-color-grey-08) bg-(--puck-color-white) p-0.5"
          />
          <label htmlFor={id} className="sr-only">
            {label}: hex value
          </label>
          <input
            id={id}
            className={control}
            placeholder={current ? `${current.label} (${current.hex})` : "#1e3a2d"}
            value={isCustom ? value : draft}
            disabled={readOnly}
            onChange={(event) => {
              const next = event.target.value.trim();
              setDraft(next);
              if (HEX_COLOR.test(next)) onChange(next.toLowerCase());
            }}
          />
        </div>
      </div>
    </FieldLabel>
  );
}

/** One value per device. Numbers are px; `options` turns the inputs into selects. */
function ResponsiveInput<T extends string | number>({
  label,
  value,
  onChange,
  readOnly,
  options,
  max = 400,
}: {
  label: string;
  value: Responsive<T>;
  onChange: (value: Responsive<T>) => void;
  readOnly?: boolean;
  options?: readonly { value: T; label: string }[];
  max?: number;
}) {
  const id = useId();
  return (
    <FieldLabel label={label} el="div" readOnly={readOnly}>
      <div className={cn("grid gap-1.5", options ? "grid-cols-1" : "grid-cols-3")}>
        {breakpoints.map((device) => {
          const Icon = deviceIcons[device];
          const inputId = `${id}-${device}`;
          return (
            <div key={device} className="flex items-center gap-1.5">
              <label htmlFor={inputId} title={deviceLabels[device]} className="text-(--puck-color-grey-05)">
                <Icon aria-hidden="true" className="size-4" />
                <span className="sr-only">
                  {label}, {deviceLabels[device]}
                </span>
              </label>
              {options ? (
                <select
                  id={inputId}
                  className={control}
                  disabled={readOnly}
                  value={String(value[device])}
                  onChange={(event) => {
                    const picked = options.find((option) => String(option.value) === event.target.value);
                    if (picked) onChange({ ...value, [device]: picked.value });
                  }}
                >
                  {options.map((option) => (
                    <option key={String(option.value)} value={String(option.value)}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={inputId}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={max}
                  step={4}
                  className={cn(control, "px-1.5 tabular-nums")}
                  disabled={readOnly}
                  value={Number(value[device])}
                  onChange={(event) => {
                    const next = Math.max(0, Math.min(max, Math.round(Number(event.target.value) || 0)));
                    onChange({ ...value, [device]: next as T });
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </FieldLabel>
  );
}

const uploadTypes = Object.keys(ACCEPTED_UPLOAD_TYPES).join(",");

function ImagePicker({ label, value, onChange, readOnly }: { label: string; value: ImageRef; onChange: (value: ImageRef) => void; readOnly?: boolean }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const library = useMediaLibrary(open);
  const upload = useUploadMedia();
  const resolved = resolveImage(value);
  const previewSrc = resolved ? (typeof resolved.src === "string" ? resolved.src : resolved.src.src) : null;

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

  const thumb = "relative aspect-square overflow-hidden rounded-[4px] border border-(--puck-color-grey-09) bg-(--puck-color-grey-11) focus-visible:outline-2 focus-visible:outline-(--puck-color-azure-04)";

  return (
    <FieldLabel label={label} el="div" readOnly={readOnly}>
      <div className="flex flex-col gap-2">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] border border-(--puck-color-grey-09) bg-(--puck-color-grey-11)">
          {previewSrc ? (
            // eslint-disable-next-line @next/next/no-img-element -- editor thumbnail of an already-optimised or uploaded file
            <img src={previewSrc} alt="" className="size-full object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-[13px] text-(--puck-color-grey-05)">No image</div>
          )}
        </div>
        <div className="flex gap-1.5">
          <button type="button" disabled={readOnly} onClick={() => setOpen((isOpen) => !isOpen)} className={cn(control, "flex items-center justify-center gap-1.5 font-medium")} aria-expanded={open}>
            <ImagePlus aria-hidden="true" className="size-4" />
            {value ? "Change" : "Choose"}
          </button>
          <button type="button" disabled={readOnly || upload.isPending} onClick={() => fileInput.current?.click()} className={cn(control, "flex items-center justify-center gap-1.5 font-medium")}>
            {upload.isPending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
            {upload.isPending ? "Uploading…" : "Upload"}
          </button>
          {value ? (
            <button type="button" disabled={readOnly} onClick={() => onChange("")} className={cn(control, "grid w-8 shrink-0 place-items-center px-0")} title="Remove image">
              <Trash2 aria-hidden="true" className="size-4" />
              <span className="sr-only">Remove image</span>
            </button>
          ) : null}
        </div>
        <input ref={fileInput} type="file" accept={uploadTypes} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(event) => handleFile(event.target.files?.[0]).finally(() => (event.target.value = ""))} />
        {error ? (
          <p role="alert" className="text-[12px] text-(--puck-color-red-04)">
            {error}
          </p>
        ) : null}
        {open ? (
          <div className="flex flex-col gap-2 rounded-[4px] border border-(--puck-color-grey-09) p-2">
            <p className="text-[12px] font-semibold text-(--puck-color-grey-04)">Club photos</p>
            <div className="grid grid-cols-3 gap-1.5">
              {photoKeys.map((key) => (
                <button
                  key={key}
                  type="button"
                  title={photos[key].alt}
                  onClick={() => {
                    onChange(`photo:${key}`);
                    setOpen(false);
                  }}
                  className={cn(thumb, value === `photo:${key}` && "ring-2 ring-(--puck-color-azure-04)")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- editor thumbnail */}
                  <img src={photos[key].src.src} alt={photos[key].alt} className="size-full object-cover" />
                </button>
              ))}
            </div>
            <p className="pt-1 text-[12px] font-semibold text-(--puck-color-grey-04)">Your uploads</p>
            {library.isPending ? <p className="text-[12px] text-(--puck-color-grey-05)">Loading…</p> : null}
            {library.isError ? <p className="text-[12px] text-(--puck-color-red-04)">Couldn’t load your uploads.</p> : null}
            {library.data && library.data.length === 0 ? <p className="text-[12px] text-(--puck-color-grey-05)">Nothing uploaded yet. Use Upload above.</p> : null}
            {library.data && library.data.length > 0 ? (
              <div className="grid grid-cols-3 gap-1.5">
                {library.data.map((item) => (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => {
                      onChange(item.src);
                      setOpen(false);
                    }}
                    className={cn(thumb, value === item.src && "ring-2 ring-(--puck-color-azure-04)")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- editor thumbnail */}
                    <img src={item.src} alt="One of your uploads" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </FieldLabel>
  );
}

const CUSTOM = "__custom__";

function LinkPicker({ label, value, onChange, readOnly, optional }: { label: string; value: string; onChange: (value: string) => void; readOnly?: boolean; optional?: boolean }) {
  const id = useId();
  const madePages = useEditorPages();
  const isPage = homeLinkOptions.some((option) => option.value === value) || madePages.some((page) => page.path === value);
  const [custom, setCustom] = useState(!isPage && Boolean(value));
  const selectValue = custom ? CUSTOM : isPage ? value : "";
  return (
    <FieldLabel label={label} el="div" readOnly={readOnly} icon={<Link2 aria-hidden="true" className="size-4" />}>
      <div className="flex flex-col gap-1.5">
        <select
          aria-label={label}
          className={control}
          disabled={readOnly}
          value={selectValue}
          onChange={(event) => {
            const next = event.target.value;
            setCustom(next === CUSTOM);
            if (next !== CUSTOM) onChange(next);
          }}
        >
          {optional ? <option value="">No link</option> : null}
          {homeLinkOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
          {madePages.length ? (
            <optgroup label="Your pages">
              {madePages.map((page) => (
                <option key={page.slug} value={page.path}>
                  {page.live ? page.title : `${page.title} (not published)`}
                </option>
              ))}
            </optgroup>
          ) : null}
          <option value={CUSTOM}>Another address…</option>
        </select>
        {custom ? (
          <>
            <label htmlFor={id} className="sr-only">
              {label}: address
            </label>
            <input id={id} className={control} disabled={readOnly} placeholder="https://… , /page, #section, mailto:, tel:" value={value} onChange={(event) => onChange(event.target.value.trim())} />
          </>
        ) : null}
      </div>
    </FieldLabel>
  );
}

/* Field factories used by the editor's block config. */

export const colorField = (label: string, allowNone = true): CustomField<string> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => <ColorPicker label={label} value={value ?? ""} onChange={onChange} readOnly={readOnly} allowNone={allowNone} />,
});

export const responsiveNumberField = (label: string, max?: number): CustomField<Responsive<number>> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => <ResponsiveInput label={label} value={value} onChange={onChange} readOnly={readOnly} max={max} />,
});

export const responsiveSelectField = <T extends string>(label: string, options: readonly { value: T; label: string }[]): CustomField<Responsive<T>> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => <ResponsiveInput<T> label={label} value={value} onChange={onChange} readOnly={readOnly} options={options} />,
});

export const imageField = (label: string): CustomField<ImageRef> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => <ImagePicker label={label} value={value ?? ""} onChange={onChange} readOnly={readOnly} />,
});

export const linkField = (label: string, optional = false): CustomField<string> => ({
  type: "custom",
  label,
  render: ({ value, onChange, readOnly }) => <LinkPicker label={label} value={value ?? ""} onChange={onChange} readOnly={readOnly} optional={optional} />,
});
