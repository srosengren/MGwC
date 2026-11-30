import test from "node:test";
import assert from "node:assert/strict";
import { localePath, LOCALE_META } from "../src/i18n/locales.ts";
import { t, translate } from "../src/i18n/strings.ts";

test("localePath puts the default locale at the root, with trailing slash", () => {
  assert.equal(localePath("en", "about-us", "/mgwc/"), "/mgwc/about-us/");
});

test("localePath prefixes non-default locales and tolerates a base without trailing slash", () => {
  assert.equal(localePath("zh", "about-us", "/mgwc"), "/mgwc/zh/about-us/");
});

test("localePath works at a root base with nested slugs", () => {
  assert.equal(localePath("en", "services/consulting", "/"), "/services/consulting/");
});

test("zh uses zh-Hans as its html lang", () => {
  assert.equal(LOCALE_META.zh.htmlLang, "zh-Hans");
});

test("translate falls back to English for a key missing in the locale", () => {
  const dicts = { en: { a: "A", b: "B" }, zh: { a: "甲" } };
  assert.equal(translate(dicts, "zh", "b"), "B");
  assert.equal(translate(dicts, "zh", "a"), "甲");
});

test("t returns the Chinese string for nav.aboutUs", () => {
  assert.equal(t("zh", "nav.aboutUs"), "关于我们");
});
