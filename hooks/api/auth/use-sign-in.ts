"use client";

import { useMutation } from "@tanstack/react-query";
import { signIn, signOut } from "@/api/auth";

/** Signs the owner in; the session cookie is set by the response. */
export function useSignIn() {
  return useMutation({ mutationKey: ["auth", "sign-in"], mutationFn: signIn });
}

export function useSignOut() {
  return useMutation({ mutationKey: ["auth", "sign-out"], mutationFn: signOut });
}
