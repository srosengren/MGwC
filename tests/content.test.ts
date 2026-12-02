import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const REQUIRED_SLUGS = [
  "index",
  "about-us",
  "services",
  "treatments",
  "treatments/diagnostics",
  "treatments/health-check-ups",
  "treatments/surgery",
  "treatments/cancer-care",
  "treatments/specialist-clinics",
  "treatments/traditional-chinese-medicine",
  "treatments/clinical-trials",
  "medical-resources",
  "stories",
  "faq",
];

function slugsOf(locale: string): string[] {
  return readdirSync(`src/content/${locale}`, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""))
    .sort();
}

function layoutOf(locale: string, slug: string): string {
  const text = readFileSync(`src/content/${locale}/${slug}.md`, "utf8");
  return text.match(/^layout:\s*(\S+)/m)![1];
}

test("every page in the README structure exists in both locales", () => {
  for (const locale of ["en", "zh"]) {
    const slugs = slugsOf(locale);
    for (const slug of REQUIRED_SLUGS) assert.ok(slugs.includes(slug), `${locale}/${slug} missing`);
  }
});

test("both locales have the same slugs and the same layout per slug", () => {
  assert.deepEqual(slugsOf("zh"), slugsOf("en"));
  for (const slug of slugsOf("en")) assert.equal(layoutOf("zh", slug), layoutOf("en", slug), slug);
});

test("every list item links to a page that exists", () => {
  for (const locale of ["en", "zh"]) {
    const text = readFileSync(`src/content/${locale}/treatments.md`, "utf8");
    const slugs = [...text.matchAll(/^\s+slug:\s*(\S+)/gm)].map((m) => m[1]);
    assert.equal(slugs.length, 7);
    for (const slug of slugs) assert.ok(existsSync(`src/content/${locale}/${slug}.md`), slug);
  }
});

test("built pages exist for every slug in both locales and ship no script", () => {
  for (const slug of REQUIRED_SLUGS.filter((s) => s !== "index")) {
    for (const prefix of ["dist", "dist/zh"]) {
      const file = `${prefix}/${slug}/index.html`;
      assert.ok(existsSync(file), `${file} missing`);
      assert.doesNotMatch(readFileSync(file, "utf8"), /<script/, file);
    }
  }
});

test("treatments list links to each treatment with base-aware URLs", () => {
  const html = readFileSync("dist/treatments/index.html", "utf8");
  assert.ok(html.includes('href="/MGwC/treatments/cancer-care/"'));
  const zh = readFileSync("dist/zh/treatments/index.html", "utf8");
  assert.ok(zh.includes('href="/MGwC/zh/treatments/cancer-care/"'));
});
