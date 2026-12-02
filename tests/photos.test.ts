import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";

const pages = {
  "medical-resources": { en: "dist/medical-resources/index.html", zh: "dist/zh/medical-resources/index.html" },
  stories: { en: "dist/stories/index.html", zh: "dist/zh/stories/index.html" },
};

const imgs = (html: string) => [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? "";

test("photos in Markdown get the site base, alt text, an existing file and a small size", () => {
  for (const group of Object.values(pages)) {
    for (const file of Object.values(group)) {
      const found = imgs(readFileSync(file, "utf8")).filter((tag) => attr(tag, "src").includes("/images/stock/"));
      assert.ok(found.length >= 3, `${file} has stock photos`);
      for (const tag of found) {
        const src = attr(tag, "src");
        assert.ok(src.startsWith("/MGwC/images/stock/"), `not base-aware: ${src}`);
        assert.ok(attr(tag, "alt").trim().length > 0, `empty alt: ${src}`);
        const path = `dist/${src.slice("/MGwC/".length)}`;
        assert.ok(existsSync(path), `missing file: ${src}`);
        assert.ok(statSync(path).size < 100_000, `too heavy: ${src}`);
      }
    }
  }
});

test("medical resources opens with healthcare in China, then hospitals, doctors and news", () => {
  const html = readFileSync(pages["medical-resources"].en, "utf8");
  const order = ["Healthcare in China", "Hospitals", "Doctors", "News and research"].map((h) =>
    html.indexOf(`>${h}</h2>`),
  );
  assert.ok(order.every((i) => i > 0), "all sections present");
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test("stories groups patient stories by treatment, each with its own photo", () => {
  for (const [file, treatments] of [
    [pages.stories.en, ["Cardiology", "Oncology", "Orthopedics", "Dentistry"]],
    [pages.stories.zh, ["心脏科", "肿瘤科", "骨科", "牙科"]],
  ] as const) {
    const html = readFileSync(file, "utf8");
    const start = html.search(/<h2[^>]*>(Patient stories|患者故事)<\/h2>/);
    const end = html.search(/<h2[^>]*>(Doctor interviews|医生访谈)<\/h2>/);
    assert.ok(start > 0 && end > start);
    const section = html.slice(start, end);
    let last = -1;
    for (const treatment of treatments) {
      const at = section.search(new RegExp(`<h3[^>]*>${treatment}</h3>`));
      assert.ok(at > last, `${treatment} heading in order`);
      const next = section.indexOf("<blockquote", at);
      assert.ok(section.slice(at, next).includes("<img"), `${treatment} has a photo before its story`);
      last = at;
    }
  }
});
