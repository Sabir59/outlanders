"use client";

import { useMutation } from "@tanstack/react-query";
import { applyForMembership } from "@/api/membership";

/** Submits a membership application (with the card photo). */
export function useApplyForMembership() {
  return useMutation({ mutationKey: ["membership", "apply"], mutationFn: applyForMembership });
}
