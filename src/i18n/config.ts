export const locales = ["en", "ko"] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (value: string): value is Locale =>
  locales.some((locale) => locale === value);
export const resolveLocale = (value: string): Locale =>
  isLocale(value) ? value : "en";
