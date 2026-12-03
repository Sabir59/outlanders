import { NextResponse } from "next/server";
import { CARD_PHOTO_SENT, membershipSchema, type PhotoFile } from "@/features/membership/schemas/membership.schema";
import { STORED_UPLOAD_TYPES, type UploadType } from "@/lib/media";
import { matchesSignature } from "@/lib/server/media";
import type { MembershipResponse } from "@/features/membership/types";
import { fieldErrorsFrom, type ApiErrorBody } from "@/lib/api-error";
import { clientKey, rateLimit } from "@/lib/server/rate-limit";
import { saveCardPhoto, saveMembershipApplication } from "@/lib/server/submissions";
import { clubDate } from "@/lib/today";

const LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 };

function fail(status: number, message: string, fieldErrors?: Record<string, string>) {
  return NextResponse.json<ApiErrorBody>({ ok: false, message, fieldErrors }, { status });
}

/** POST /api/membership — multipart application: re-validates with the form's schema, stores the record and the card photo. */
export async function POST(request: Request) {
  const limited = rateLimit(clientKey(request, "membership"), LIMIT);
  if (!limited.ok) return fail(429, "Too many applications from this connection. Please try again in a few minutes.");

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail(400, "We couldn't read that form. Please try again.");
  }

  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  const photo = formData.get("photo");

  const parsed = membershipSchema(clubDate(new Date())).safeParse({
    fullName: text("fullName"),
    dateOfBirth: text("dateOfBirth"),
    mobile: text("mobile"),
    email: text("email"),
    bloodGroup: text("bloodGroup"),
    photo: photo instanceof File ? (photo as PhotoFile) : null,
    joinedTwoHikes: text("joinedTwoHikes") === "true",
    agreesToRules: text("agreesToRules") === "true",
    website: text("website"),
  });

  if (!parsed.success) {
    const fieldErrors = fieldErrorsFrom(parsed.error);
    // A filled honeypot is a bot: answer like a success so it learns nothing, store nothing.
    if (fieldErrors.website) return NextResponse.json<MembershipResponse>({ ok: true, reference: "received" });
    return fail(400, "Please check the highlighted fields.", fieldErrors);
  }

  const { photo: card, website: _honeypot, ...details } = parsed.data;
  void _honeypot;
  // The form sends a WebP ≤ 200 KB (a JPEG from browsers without WebP); anything else didn't come from it.
  const bytes = await (photo as File).arrayBuffer();
  if (!STORED_UPLOAD_TYPES.includes(card!.type) || card!.size > CARD_PHOTO_SENT.maxBytes || !matchesSignature(new Uint8Array(bytes), card!.type as UploadType)) {
    return fail(400, "Please check the highlighted fields.", { photo: "That photo couldn’t be used. Choose it again." });
  }
  const photoFile = await saveCardPhoto(bytes, card!.type as UploadType);
  const id = await saveMembershipApplication({ ...details, photoFile });

  return NextResponse.json<MembershipResponse>({ ok: true, reference: id.slice(0, 8).toUpperCase() });
}
