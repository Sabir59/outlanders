"use client";

import { useMutation } from "@tanstack/react-query";
import { deleteCatalogueItem } from "@/api/catalogue";

/** Deletes one activity or product for good, from /admin. */
export function useDeleteCatalogueItem() {
  return useMutation({ mutationKey: ["catalogue", "delete"], mutationFn: deleteCatalogueItem });
}
