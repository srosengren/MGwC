import test from "node:test";
import assert from "node:assert/strict";
import {
  parseEntryId,
  translationsOf,
  resolvePage,
  slugsToGenerate,
  type PageRef,
} from "../src/i18n/pages.ts";

const pages: PageRef[] = [
  { locale: "en", slug: "about-us" },
  { locale: "zh", slug: "about-us" },
  { locale: "en", slug: "pricing" },
];

test("parseEntryId splits locale from a nested slug", () => {
  assert.deepEqual(parseEntryId("zh/services/consulting"), {
    locale: "zh",
    slug: "services/consulting",
  });
});

test("parseEntryId throws on an unknown locale folder", () => {
  assert.throws(() => parseEntryId("fr/about-us"));
});

test("translationsOf lists only locales that have the page, in LOCALES order", () => {
  assert.deepEqual(translationsOf(pages, "about-us"), ["en", "zh"]);
  assert.deepEqual(translationsOf(pages, "pricing"), ["en"]);
});

test("resolvePage: translated page, English fallback, and missing", () => {
  assert.deepEqual(resolvePage(pages, "zh", "about-us"), { kind: "page" });
  assert.deepEqual(resolvePage(pages, "zh", "pricing"), { kind: "fallback", to: "en" });
  assert.deepEqual(resolvePage(pages, "zh", "nope"), { kind: "missing" });
});

test("slugsToGenerate gives zh every English slug so fallbacks get redirect pages", () => {
  assert.deepEqual(slugsToGenerate(pages, "zh"), ["about-us", "pricing"]);
  assert.deepEqual(slugsToGenerate(pages, "en"), ["about-us", "pricing"]);
});
