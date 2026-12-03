"use client";

import { useMutation } from "@tanstack/react-query";
import { saveCatalogueItem } from "@/api/catalogue";

/** Creates or updates one activity or product from /admin. */
export function useSaveCatalogueItem() {
  return useMutation({ mutationKey: ["catalogue", "save"], mutationFn: saveCatalogueItem });
}
