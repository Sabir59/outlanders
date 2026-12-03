"use client";

import { useMutation } from "@tanstack/react-query";
import { createCustomPage, deleteCustomPage } from "@/api/pages";

/** Makes a new page (title, address, description); the editor then opens it. */
export function useCreateCustomPage() {
  return useMutation({ mutationKey: ["pages", "create"], mutationFn: createCustomPage });
}

/** Deletes a page the owner made. */
export function useDeleteCustomPage() {
  return useMutation({ mutationKey: ["pages", "delete"], mutationFn: deleteCustomPage });
}
