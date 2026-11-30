import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const en = readFileSync("dist/about-us/index.html", "utf8");
const zh = readFileSync("dist/zh/about-us/index.html", "utf8");

test("English about-us page is localized to en with canonical and hreflang alternates", () => {
  assert.match(en, /<html lang="en"/);
  assert.match(en, /<h1>About us<\/h1>/);
  assert.ok(en.includes('rel="canonical" href="https://srosengren.github.io/MGwC/about-us/"'));
  assert.ok(en.includes('rel="alternate" hreflang="zh-Hans" href="https://srosengren.github.io/MGwC/zh/about-us/"'));
  assert.ok(en.includes('rel="alternate" hreflang="x-default" href="https://srosengren.github.io/MGwC/about-us/"'));
});

test("Chinese about-us page is localized to zh-Hans with canonical", () => {
  assert.match(zh, /<html lang="zh-Hans"/);
  assert.match(zh, /<h1>关于我们<\/h1>/);
  assert.ok(zh.includes('rel="canonical" href="https://srosengren.github.io/MGwC/zh/about-us/"'));
});

test("language switcher links each page to its translation", () => {
  assert.ok(en.includes('href="/MGwC/zh/about-us/"'));
  assert.ok(zh.includes('href="/MGwC/about-us/"'));
});

test("both locales use the same layout", () => {
  assert.ok(en.includes('data-layout="content"'));
  assert.ok(zh.includes('data-layout="content"'));
});

test("static pages ship no client JavaScript", () => {
  assert.doesNotMatch(en, /<script/);
  assert.doesNotMatch(zh, /<script/);
});

test("every internal URL is under the /mgwc base", () => {
  for (const html of [en, zh]) {
    const urls = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
    assert.ok(urls.length > 0);
    for (const url of urls) assert.ok(url.startsWith("/MGwC/"), `not base-aware: ${url}`);
  }
});
