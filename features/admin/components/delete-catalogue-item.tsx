"use client";

import { DeleteItem } from "@/features/admin/components/delete-item";
import { useDeleteCatalogueItem } from "@/hooks/api/catalogue/use-delete-catalogue-item";

/** The edit forms' Delete: removes the item by its code, then goes back to the list. */
export function DeleteCatalogueItem({ code, name, what, backHref }: { code: string; name: string; what: string; backHref: string }) {
  const remove = useDeleteCatalogueItem();
  return <DeleteItem name={name} what={what} afterHref={backHref} onDelete={() => remove.mutateAsync(code)} />;
}
