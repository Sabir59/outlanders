import type { ActivityKind } from "@/content/activities";

/** Starting values for a new item's code and address, from what the owner has typed so far. Both stay editable until saved. */

const prefixes: Record<ActivityKind, string> = { community: "HIKE", training: "TRAIN", "day-trip": "TRIP", trek: "TREK", expedition: "EXPED" };

const words = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

/** "Mushkpuri Top", day-trip, 2026-12-05 → TRIP-MUSHKPURI-TOP-1205 */
export function suggestActivityCode(kind: ActivityKind, title: string, date?: string, season?: string) {
  const name = words(title).slice(0, 2).join("-");
  const when = date ? date.slice(5).replace("-", "") : (season?.match(/\d{4}/)?.[0] ?? "");
  return [prefixes[kind], name, when].filter(Boolean).join("-").toUpperCase().slice(0, 32).replace(/-+$/, "");
}

/** "Trail Daypack 22L" → SHOP-TRAIL-DAYPACK-22L */
export function suggestProductCode(name: string) {
  return ["SHOP", ...words(name).slice(0, 3)].join("-").toUpperCase().slice(0, 32).replace(/-+$/, "");
}

/** "Mushkpuri Top", 2026-12-05 → mushkpuri-top-2026-12-05 */
export function suggestSlug(title: string, date?: string) {
  return [...words(title), ...(date ? [date] : [])].join("-").toLowerCase().slice(0, 80).replace(/-+$/, "");
}
