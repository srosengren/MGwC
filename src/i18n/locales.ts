export const LOCALES = ["en", "zh"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_META: Record<Locale, { htmlLang: string; nativeName: string }> = {
  en: { htmlLang: "en", nativeName: "English" },
  zh: { htmlLang: "zh-Hans", nativeName: "简体中文" },
};

export function localePath(
  locale: Locale,
  slug: string,
  base: string = import.meta.env?.BASE_URL ?? "/",
): string {
  const root = base.endsWith("/") ? base : `${base}/`;
  const prefix = locale === DEFAULT_LOCALE ? "" : `${locale}/`;
  return `${root}${prefix}${slug}/`;
}
