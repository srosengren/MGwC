import en from "./ui/en.json" with { type: "json" };
import zh from "./ui/zh.json" with { type: "json" };
import type { Locale } from "./locales.ts";

type Dictionaries = Record<Locale, Partial<Record<string, string>>>;

export type StringKey = keyof typeof en;

export function translate(dicts: Dictionaries, locale: Locale, key: string): string {
  return dicts[locale][key] ?? dicts.en[key] ?? key;
}

const DICTIONARIES: Dictionaries = { en, zh };

export function t(locale: Locale, key: StringKey): string {
  return translate(DICTIONARIES, locale, key);
}
