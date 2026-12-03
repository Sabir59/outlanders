"use client";

import { useMutation } from "@tanstack/react-query";
import { publishPage } from "@/api/pages";

/** Saves the editor's page and makes it live. */
export function usePublishPage() {
  return useMutation({ mutationKey: ["pages", "publish"], mutationFn: publishPage });
}
