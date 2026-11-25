export type Locale = { lang: string; dir: "ltr" | "rtl" };

/** The brief lists English only; more locales get added here. */
export const defaultLocale: Locale = { lang: "en", dir: "ltr" };
