import { z } from "zod";
import { ageOn, emailField, honeypotField, pakistanMobileField, parseDayMonthYear } from "@/lib/validation";

export const BLOOD_GROUPS = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"] as const;

/**
 * The card photo as picked: JPG, PNG or WebP up to 30 MB, as the form's helper text says. The browser then sends a WebP
 * of at most 200 KB (api/membership.ts), which the route checks again (`CARD_PHOTO_SENT`).
 */
export const PHOTO_RULES = { maxBytes: 30 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/webp"] as const };
export const CARD_PHOTO_SENT = { maxBytes: 200 * 1024, maxEdge: 1200 };

/** A browser `File` or the server's `FormData` file: both carry these. */
export type PhotoFile = { size: number; type: string; name?: string };

export function photoProblem(file: PhotoFile | null | undefined) {
  if (!file || file.size === 0) return "Add a clear photo of your face for your card.";
  if (!(PHOTO_RULES.types as readonly string[]).includes(file.type)) return "Use a JPG, PNG or WebP photo.";
  if (file.size > PHOTO_RULES.maxBytes) return "That photo is over 30 MB — choose a smaller one.";
  return null;
}

/**
 * Membership application: the card and safety details only (no CNIC, by design). Members are 18 or over (club rules).
 * `today` is injected so the age check is testable and uses the club's date.
 */
export function membershipSchema(today: string) {
  return z.object({
    fullName: z.string().trim().min(2, "Enter your full name as it should appear on your card.").max(60, "Keep your name under 60 characters."),
    dateOfBirth: z
      .string()
      .trim()
      .min(1, "Enter your date of birth.")
      .transform((value, ctx) => {
        const iso = parseDayMonthYear(value);
        if (!iso) {
          ctx.addIssue({ code: "custom", message: "Enter a real date as DD / MM / YYYY." });
          return z.NEVER;
        }
        if (ageOn(iso, today) < 18) {
          ctx.addIssue({ code: "custom", message: "Members are 18 or over. Younger hikers are welcome with a parent or guardian." });
          return z.NEVER;
        }
        if (ageOn(iso, today) > 100) {
          ctx.addIssue({ code: "custom", message: "Check the year of your date of birth." });
          return z.NEVER;
        }
        return iso;
      }),
    mobile: pakistanMobileField,
    email: emailField,
    bloodGroup: z.enum(BLOOD_GROUPS, "Choose your blood group — it goes on the front of your card."),
    photo: z
      .custom<PhotoFile | null>((value) => value === null || (typeof value === "object" && "size" in value && "type" in value))
      .superRefine((file, ctx) => {
        const problem = photoProblem(file);
        if (problem) ctx.addIssue({ code: "custom", message: problem });
      }),
    joinedTwoHikes: z.boolean().refine((value) => value, "Membership needs at least two weekly training hikes first."),
    agreesToRules: z.boolean().refine((value) => value, "Please agree to the club rules and the trail safety waiver."),
    website: honeypotField,
  });
}

export type MembershipSchema = ReturnType<typeof membershipSchema>;
/** What the form holds (before parsing). */
export type MembershipFormValues = z.input<MembershipSchema>;
/** What the server stores (after parsing). */
export type MembershipApplication = z.output<MembershipSchema>;
