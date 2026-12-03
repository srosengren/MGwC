import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const normalize = (html: string) => html.replaceAll("&#39;", "'").replaceAll("&#x27;", "'");
const read = (path: string) => normalize(readFileSync(path, "utf8"));

const NEEDS = [
  "diagnostics",
  "health-check-ups",
  "surgery",
  "cancer-care",
  "specialist-clinics",
  "traditional-chinese-medicine",
  "clinical-trials",
];

for (const [locale, file, prefix, question] of [
  ["en", "dist/index.html", "/MGwC", "What are you looking for?"],
  ["zh", "dist/zh/index.html", "/MGwC/zh", "您在寻找什么？"],
] as const) {
  test(`${locale} home renders the first wizard question in the hero, with real links as the no-JS fallback`, () => {
    const html = read(file);
    const wizard = html.slice(html.indexOf('id="wizard"'), html.indexOf("</astro-island>"));
    assert.ok(html.indexOf('id="wizard"') > html.indexOf("<h1"));
    assert.ok(html.indexOf('id="wizard"') < html.indexOf('id="how-it-works"'));
    assert.ok(wizard.includes(question));
    const hrefs = [...wizard.matchAll(/<a\b[^>]*class="wz-card"[^>]*href="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(hrefs, [...NEEDS.map((n) => `${prefix}/treatments/${n}/`).slice(0, 7), `${prefix}/treatments/`]);
  });

  test(`${locale} treatment pages offer the wizard with their category preselected`, () => {
    for (const need of NEEDS) {
      const html = read(`dist/${locale === "en" ? "" : "zh/"}treatments/${need}/index.html`);
      assert.ok(html.includes(`href="${prefix}/?need=${need}#wizard"`), `${locale} ${need}`);
    }
  });
}

test("pages other than treatments have no wizard entry link", () => {
  assert.ok(!read("dist/about-us/index.html").includes("?need="));
  assert.ok(!read("dist/treatments/index.html").includes("?need="));
});
