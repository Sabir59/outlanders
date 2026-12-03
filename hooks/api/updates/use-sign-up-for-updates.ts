"use client";

import { useMutation } from "@tanstack/react-query";
import { signUpForUpdates } from "@/api/updates";

/** Adds an email to the weekly-schedule or healthy-range list. */
export function useSignUpForUpdates() {
  return useMutation({ mutationKey: ["updates", "sign-up"], mutationFn: signUpForUpdates });
}
