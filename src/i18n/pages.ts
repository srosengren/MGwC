import { DEFAULT_LOCALE, LOCALES, type Locale } from "./locales.ts";

export interface PageRef {
  locale: Locale;
  slug: string;
}

export type Resolution =
  | { kind: "page" }
  | { kind: "fallback"; to: Locale }
  | { kind: "missing" };

export function parseEntryId(id: string): PageRef {
  const [prefix, ...rest] = id.split("/");
  if (!LOCALES.includes(prefix as Locale)) {
    throw new Error(`Content entry "${id}" is not under a known locale folder (${LOCALES.join(", ")})`);
  }
  return { locale: prefix as Locale, slug: rest.join("/") };
}

export function translationsOf(pages: PageRef[], slug: string): Locale[] {
  return LOCALES.filter((locale) => pages.some((p) => p.locale === locale && p.slug === slug));
}

export function resolvePage(pages: PageRef[], locale: Locale, slug: string): Resolution {
  const has = (l: Locale) => pages.some((p) => p.locale === l && p.slug === slug);
  if (has(locale)) return { kind: "page" };
  if (has(DEFAULT_LOCALE)) return { kind: "fallback", to: DEFAULT_LOCALE };
  return { kind: "missing" };
}

export function slugsToGenerate(pages: PageRef[], locale: Locale): string[] {
  const slugs = new Set(
    pages
      .filter((p) => p.locale === locale || p.locale === DEFAULT_LOCALE)
      .map((p) => p.slug),
  );
  return [...slugs].sort();
}
