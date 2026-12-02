export const LOCALES = ["en", "zh"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_META: Record<
  Locale,
  { htmlLang: string; nativeName: string; shortName: string }
> = {
  en: { htmlLang: "en", nativeName: "English", shortName: "EN" },
  zh: { htmlLang: "zh-Hans", nativeName: "简体中文", shortName: "中文" },
};

const HOME_SLUG = "index";

function withTrailingSlash(base: string): string {
  return base.endsWith("/") ? base : `${base}/`;
}

export function localePath(
  locale: Locale,
  slug: string,
  base: string = import.meta.env?.BASE_URL ?? "/",
): string {
  const prefix = locale === DEFAULT_LOCALE ? "" : `${locale}/`;
  const page = slug === HOME_SLUG ? "" : `${slug}/`;
  return `${withTrailingSlash(base)}${prefix}${page}`;
}

export function routeParam(locale: Locale, slug: string): string | undefined {
  if (slug === HOME_SLUG) return locale === DEFAULT_LOCALE ? undefined : locale;
  return locale === DEFAULT_LOCALE ? slug : `${locale}/${slug}`;
}

export function assetPath(
  path: string,
  base: string = import.meta.env?.BASE_URL ?? "/",
): string {
  return `${withTrailingSlash(base)}${path.replace(/^\/+/, "")}`;
}
