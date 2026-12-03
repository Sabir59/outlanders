import { z } from "zod";

/** Shared field rules, reused by every form schema so the copy and limits stay identical. */

export const emailField = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .pipe(z.email("Enter an email address like you@example.com."))
  .transform((value) => value.toLowerCase());

/** Pakistani mobile numbers: +92 3xx xxxxxxx, 03xx xxxxxxx or 3xx xxxxxxx, with or without spaces and dashes. Normalised to +923xxxxxxxxx. */
export const pakistanMobileField = z
  .string()
  .trim()
  .min(1, "Enter your mobile number.")
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .refine((value) => /^(?:\+92|0092|92|0)?3\d{9}$/.test(value), "Enter a Pakistani mobile number, like +92 300 1234567.")
  .transform((value) => `+92${value.slice(-10)}`);

/** Empty-only hidden field: people never see it, simple bots fill it in. */
export const honeypotField = z.string().max(0, "Please leave this field empty.").optional().default("");

/** Parses "DD / MM / YYYY" (spaces and separators optional) into ISO yyyy-mm-dd, or null when it isn't a real date. */
export function parseDayMonthYear(value: string) {
  const match = value.trim().match(/^(\d{1,2})\s*[/.\- ]\s*(\d{1,2})\s*[/.\- ]\s*(\d{4})$/);
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

/** Whole years between an ISO birth date and an ISO "today". */
export function ageOn(birthIso: string, todayIso: string) {
  const [by, bm, bd] = birthIso.split("-").map(Number);
  const [ty, tm, td] = todayIso.split("-").map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}
