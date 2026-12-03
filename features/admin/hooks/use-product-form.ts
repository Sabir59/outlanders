"use client";

import { useEffect } from "react";
import { useFieldArray, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ProductCategory, SwatchTone } from "@/content/products";
import { useCatalogueForm } from "@/features/admin/hooks/use-catalogue-form";
import { suggestProductCode, suggestSlug } from "@/features/admin/lib/suggest";
import { productRecordSchema, type CatalogueStatus, type ProductRecordValues, type StoredProduct } from "@/lib/catalogue";

/** What the inputs hold; sizes are typed as "S, M, L" and the price as text, the schema turns them into a record. */
export type ProductFormValues = {
  code: string;
  slug: string;
  status: CatalogueStatus;
  name: string;
  category: ProductCategory;
  price: string;
  meta: string;
  description: string;
  colours: { name: string; tone: SwatchTone; image: string }[];
  sizes: string;
  images: { ref: string; alt: string; label: string; tint: boolean }[];
  inStock: boolean;
};

export function toProductFormValues(item?: StoredProduct): ProductFormValues {
  return {
    code: item?.code ?? "",
    slug: item?.slug ?? "",
    status: item?.status ?? "draft",
    name: item?.name ?? "",
    category: item?.category ?? "hiking-gear",
    price: item ? String(item.price) : "",
    meta: item?.meta ?? "",
    description: item?.description ?? "",
    colours: (item?.colours ?? []).map((colour) => ({ name: colour.name, tone: colour.tone, image: colour.image ?? "" })),
    sizes: (item?.sizes ?? []).join(", "),
    images: (item?.images ?? [{ ref: "", alt: "", label: "Main" }]).map((image) => ({ ref: image.ref, alt: image.alt, label: image.label, tint: image.tint === "accent" })),
    inStock: item?.inStock ?? true,
  };
}

// The tint is a yes/no in the form; the schema stores a tick as "accent". Photo slots left without a photo are
// dropped (photos are optional), and an empty label or description falls back to "Photo n" / the product name.
const resolver: Resolver<ProductFormValues, unknown, ProductRecordValues> = (values, context, options) =>
  (zodResolver(productRecordSchema) as unknown as Resolver<ProductFormValues, unknown, ProductRecordValues>)(
    {
      ...values,
      images: values.images
        .filter((image) => image.ref !== "" || image.label.trim() !== "" || image.alt.trim() !== "")
        .map((image, index) => ({
          ...image,
          label: image.label.trim() || `Photo ${index + 1}`,
          alt: image.alt.trim() || values.name.trim(),
          tint: image.tint ? "accent" : false,
        })),
    } as unknown as ProductFormValues,
    context,
    options,
  );

export function useProductForm(item: StoredProduct | undefined) {
  const mode = item ? "update" : "create";
  const result = useCatalogueForm<ProductFormValues, ProductRecordValues>({ type: "product", mode, resolver, defaultValues: toProductFormValues(item) });
  const { form } = result;
  const images = useFieldArray({ control: form.control, name: "images" });
  const colours = useFieldArray({ control: form.control, name: "colours" });

  useEffect(() => {
    if (mode !== "create") return;
    const subscription = form.watch((values, { name }) => {
      if (name !== "name") return;
      if (!form.getFieldState("code").isDirty) form.setValue("code", suggestProductCode(values.name ?? ""));
      if (!form.getFieldState("slug").isDirty) form.setValue("slug", suggestSlug(values.name ?? ""));
    });
    return () => subscription.unsubscribe();
  }, [form, mode]);

  return { ...result, mode, images, colours };
}
