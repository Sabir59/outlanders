"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listMedia, uploadMedia } from "@/api/media";

const mediaKey = ["media"] as const;

/** The owner's uploaded photos, for the editor's image picker. Fetched only when the picker is open. */
export function useMediaLibrary(enabled: boolean) {
  return useQuery({ queryKey: mediaKey, queryFn: listMedia, enabled, staleTime: 60_000 });
}

/** Uploads a photo and adds it to the library list. */
export function useUploadMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: [...mediaKey, "upload"],
    mutationFn: uploadMedia,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: mediaKey }),
  });
}
