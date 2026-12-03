/**
 * Membership network layer.
 *
 * applyForMembership → POST /api/membership (this app's route handler; multipart with the card photo as a small WebP).
 * SWAP → when the club's member system exists, point the route handler upstream; this file and its callers stay the same.
 */
import type { MembershipFormValues } from "@/features/membership/schemas/membership.schema";
import type { MembershipResponse } from "@/features/membership/types";
import { CARD_PHOTO_SENT } from "@/features/membership/schemas/membership.schema";
import { ApiError } from "@/lib/api-error";
import { compressImage } from "@/lib/compress-image";

export async function applyForMembership(values: MembershipFormValues): Promise<MembershipResponse> {
  const body = new FormData();
  body.set("fullName", values.fullName);
  body.set("dateOfBirth", values.dateOfBirth);
  body.set("mobile", values.mobile);
  body.set("email", values.email);
  body.set("bloodGroup", values.bloodGroup);
  body.set("joinedTwoHikes", String(values.joinedTwoHikes));
  body.set("agreesToRules", String(values.agreesToRules));
  body.set("website", values.website ?? "");
  // Sent as a small WebP (≤ 200 KB): a card needs no more, and it keeps the request under the host's body limit.
  if (values.photo instanceof File) body.set("photo", await compressImage(values.photo, CARD_PHOTO_SENT.maxEdge));

  const response = await fetch("/api/membership", { method: "POST", body });
  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json);
  return json as MembershipResponse;
}
