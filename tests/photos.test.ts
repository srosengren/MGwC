import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";

const pages = {
  "medical-resources": { en: "dist/medical-resources/index.html", zh: "dist/zh/medical-resources/index.html" },
  stories: { en: "dist/stories/index.html", zh: "dist/zh/stories/index.html" },
};

const minPhotos = { "medical-resources": 3, stories: 6 };

const imgs = (html: string) => [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? "";

test("photos in Markdown get the site base, alt text, an existing file and a small size", () => {
  for (const [name, group] of Object.entries(pages)) {
    for (const file of Object.values(group)) {
      const found = imgs(readFileSync(file, "utf8")).filter((tag) => attr(tag, "src").includes("/images/stock/"));
      assert.ok(found.length >= minPhotos[name as keyof typeof minPhotos], `${file} has stock photos`);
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

test("stories shows image+story cards: treatments in order, doctors with photos, partners text-only", () => {
  const cases = [
    { file: pages.stories.en, treatments: ["Cardiology", "Oncology", "Orthopedics", "Dentistry"], sections: ["Patient stories", "Doctor interviews", "Partner interviews"] },
    { file: pages.stories.zh, treatments: ["心脏科", "肿瘤科", "骨科", "牙科"], sections: ["患者故事", "医生访谈", "合作伙伴访谈"] },
  ];
  for (const { file, treatments, sections } of cases) {
    const html = readFileSync(file, "utf8");
    const bounds = sections.map((h) => html.search(new RegExp(`<h2[^>]*>${h}</h2>`)));
    assert.ok(bounds.every((i) => i > 0) && bounds[0] < bounds[1] && bounds[1] < bounds[2], `${file} sections in order`);
    const cards = (chunk: string) => chunk.split(/<li class="story/).slice(1);

    const patients = cards(html.slice(bounds[0], bounds[1]));
    assert.equal(patients.length, treatments.length);
    patients.forEach((card, i) => {
      assert.ok(card.includes(`>${treatments[i]}</p>`), `${treatments[i]} tag in order`);
      assert.ok(card.indexOf("<img") >= 0 && card.indexOf("<img") < card.indexOf("<blockquote"), `${treatments[i]} photo before story`);
    });

    const doctors = cards(html.slice(bounds[1], bounds[2]));
    assert.equal(doctors.length, 2);
    for (const card of doctors) assert.ok(card.includes("<img") && card.includes("<dl"), "doctor card has a photo and Q&A");

    const partners = cards(html.slice(bounds[2]));
    assert.equal(partners.length, 2);
    for (const card of partners) assert.ok(!card.includes("<img"), "partner card is text-only");
  }
});

test("prose photos carry no drop shadow (home keeps its own)", () => {
  const css = readFileSync("src/styles/global.css", "utf8");
  const rule = css.match(/\.prose img\s*\{[^}]*\}/);
  assert.ok(rule, ".prose img rule exists");
  assert.doesNotMatch(rule[0], /shadow/);
});
