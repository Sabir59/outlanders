"use client";

import { useMutation } from "@tanstack/react-query";
import { saveGallery } from "@/api/gallery";

/** Saves the whole gallery (order, photos, captions, categories) from /admin. */
export function useSaveGallery() {
  return useMutation({ mutationKey: ["gallery", "save"], mutationFn: saveGallery });
}
