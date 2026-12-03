"use client";

import { Controller, useWatch } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { productCategories } from "@/content/products";
import { CheckboxField, FormSection, SelectField, TextField } from "@/features/admin/components/form-fields";
import { ImagePicker } from "@/features/admin/components/image-picker";
import { DeleteCatalogueItem } from "@/features/admin/components/delete-catalogue-item";
import { SaveBar } from "@/features/admin/components/save-bar";
import { useProductForm } from "@/features/admin/hooks/use-product-form";
import { CATALOGUE_STATUSES, statusLabels, swatchTones, type StoredProduct } from "@/lib/catalogue";

const statusOptions = CATALOGUE_STATUSES.map((value) => ({ value, label: statusLabels[value] }));
const MAX_PHOTOS = 8;
const MAX_COLOURS = 8;

/** Create or edit one store product. Photos come first: the card is mostly photo. */
export function ProductForm({ item, justSaved = false }: { item?: StoredProduct; justSaved?: boolean }) {
  const { form, mode, serverError, isSaving, handleSubmit, images, colours } = useProductForm(item);
  const { control } = form;
  const locked = mode === "update";
  const photoLabels = useWatch({ control, name: "images" }).map((image) => image.label.trim()).filter(Boolean);
  const imageOptions = [{ value: "", label: "Keep the current photo" }, ...photoLabels.map((label) => ({ value: label, label }))];

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">
      <FormSection title="Product" description="The name and price are needed for orders; the details line and description are optional.">
        <TextField control={control} name="name" label="Name" className="sm:col-span-2" />
        <SelectField control={control} name="category" label="Category" options={productCategories} />
        <TextField control={control} name="price" label="Price (Rs)" inputMode="numeric" />
        <TextField control={control} name="meta" label="Details line" placeholder="e.g. 750 ml · Stainless steel" className="sm:col-span-2" />
        <TextField control={control} name="description" label="Description" multiline hint="Shown on the product’s own page." className="sm:col-span-2" />
        <CheckboxField control={control} name="inStock" label="In stock" hint="Untick to show “Out of stock” and stop new orders." />
      </FormSection>

      <FormSection title="Photos" description="Optional. The first photo is the one on the store card; without one, the card is just text. Labels name each photo for the colours below.">
        <div className="flex flex-col gap-6 sm:col-span-2">
          {images.fields.map((photo, index) => (
            <div key={photo.id} className="grid gap-4 border-b border-border pbe-6 sm:grid-cols-[auto_minmax(0,1fr)]">
              <Controller
                control={control}
                name={`images.${index}.ref`}
                render={({ field, fieldState }) => (
                  <div className="flex flex-col gap-2">
                    <ImagePicker value={field.value} onChange={field.onChange} label={`photo ${index + 1}`} invalid={fieldState.invalid} />
                    <FieldError errors={[fieldState.error]} />
                  </div>
                )}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField control={control} name={`images.${index}.label`} label="Label" placeholder={`e.g. Front (empty = Photo ${index + 1})`} />
                <TextField control={control} name={`images.${index}.alt`} label="Describe the photo" hint="For people who can’t see it. Empty = the product name." />
                <CheckboxField control={control} name={`images.${index}.tint`} label="Stone background" hint="For cut-out photos on a plain backdrop." />
                <div className="flex items-end justify-end">
                  <Button type="button" variant="ghost" size="sm" onClick={() => images.remove(index)}>
                    <Trash2 aria-hidden="true" className="size-4" />
                    Remove<span className="sr-only"> photo {index + 1}</span>
                  </Button>
                </div>
              </div>
            </div>
          ))}
          <FieldError errors={[form.formState.errors.images?.root ?? form.formState.errors.images]} />
          {images.fields.length < MAX_PHOTOS ? (
            <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => images.append({ ref: "", alt: "", label: "", tint: false })}>
              <Plus aria-hidden="true" className="size-4" />
              Add a photo
            </Button>
          ) : null}
        </div>
      </FormSection>

      <FormSection title="Options" description="Leave colours and sizes empty when there’s only one. A colour can switch the photo to one of the labels above.">
        <div className="flex flex-col gap-6 sm:col-span-2">
          {colours.fields.map((colour, index) => (
            <div key={colour.id} className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
              <TextField control={control} name={`colours.${index}.name`} label="Colour" placeholder="e.g. Forest" />
              <SelectField control={control} name={`colours.${index}.tone`} label="Swatch" options={swatchTones} />
              <SelectField control={control} name={`colours.${index}.image`} label="Photo" options={imageOptions} />
              <Button type="button" variant="ghost" size="sm" onClick={() => colours.remove(index)}>
                <Trash2 aria-hidden="true" className="size-4" />
                <span className="sr-only">Remove colour {index + 1}</span>
              </Button>
            </div>
          ))}
          {colours.fields.length < MAX_COLOURS ? (
            <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => colours.append({ name: "", tone: "forest", image: "" })}>
              <Plus aria-hidden="true" className="size-4" />
              Add a colour
            </Button>
          ) : null}
          <TextField control={control} name="sizes" label="Sizes" placeholder="e.g. S, M, L, XL" hint="Separate with commas." />
        </div>
      </FormSection>

      <FormSection title="Publishing" description="Only Live products appear in the store. Archive to hide a product but keep it; delete removes it for good.">
        <SelectField control={control} name="status" label="Status" options={statusOptions} />
        <TextField
          control={control}
          name="code"
          label="Code"
          mono
          disabled={locked}
          hint={locked ? "Fixed: page blocks point at this code." : "Suggested from the name. It can’t change after saving."}
        />
        <TextField
          control={control}
          name="slug"
          label="Page address"
          disabled={locked}
          hint={locked ? `outlanders…/store/${item?.slug}` : "Lowercase, with dashes. It can’t change after saving."}
          className="sm:col-span-2"
        />
      </FormSection>

      <SaveBar
        isSaving={isSaving}
        serverError={serverError}
        justSaved={justSaved}
        backHref="/admin?tab=products"
        extra={item ? <DeleteCatalogueItem code={item.code} name={item.name} what="product" backHref="/admin?tab=products" /> : null}
      />
    </form>
  );
}
