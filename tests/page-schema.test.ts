import test from "node:test";
import assert from "node:assert/strict";
import { pageSchema } from "../src/content-schema.ts";

const image = { src: "images/hero.jpg", alt: "A photo" };
const cta = { label: "Go", slug: "index" };

function items<T>(n: number, make: (i: number) => T): T[] {
  return Array.from({ length: n }, (_, i) => make(i));
}

function homeData(counts: { steps?: number; stats?: number } = {}) {
  const { steps = 4, stats = 3 } = counts;
  const resource = { eyebrow: "E", title: "T", text: "t", linkLabel: "L", slug: "stories" };
  return {
    hero: {
      eyebrow: "EYEBROW",
      title: "We are guides to care",
      highlight: "guides",
      text: "Text",
      image,
      primaryCta: cta,
      secondaryCta: cta,
      badges: ["a", "b", "c"],
    },
    intro: {
      eyebrow: "WHO",
      title: "Title",
      text: "Text",
      image,
      partners: { label: "Partners", items: ["A"] },
      contacts: { label: "Contacts", items: ["B"] },
    },
    steps: {
      title: "Steps",
      items: items(steps, (i) => ({ phase: `P${i}`, title: `T${i}`, bullets: ["b"] })),
    },
    stats: { items: items(stats, (i) => ({ value: `${i}`, label: "l" })) },
    resources: {
      title: "Start here",
      video: { ...resource, image, caption: "c" },
      story: { ...resource, quotes: [{ tag: "t", text: "q", caption: "c" }] },
      faq: { ...resource, questions: ["q1", "q2"] },
    },
    cta: { title: "T", text: "t", button: "b", notes: "n" },
  };
}

const page = (layout: string, home?: unknown) => ({ title: "T", description: "D", layout, ...(home ? { home } : {}) });
const ok = (data: unknown) => pageSchema.safeParse(data).success;

test("content layout needs no home data", () => {
  assert.ok(ok(page("content")));
});

test("home layout without home data is rejected", () => {
  assert.ok(!ok(page("home")));
});

test("home layout with complete home data is accepted", () => {
  assert.ok(ok(page("home", homeData())));
});

test("steps require exactly 4 phases", () => {
  assert.ok(ok(page("home", homeData({ steps: 4 }))));
  assert.ok(!ok(page("home", homeData({ steps: 3 }))));
  assert.ok(!ok(page("home", homeData({ steps: 5 }))));
});

test("a step phase accepts at most 3 bullets", () => {
  const data = homeData();
  data.steps.items[0].bullets = ["a", "b", "c", "d"];
  assert.ok(!ok(page("home", data)));
});

test("stats reject 2", () => {
  assert.ok(!ok(page("home", homeData({ stats: 2 }))));
});

test("the video resource needs a thumbnail image with alt text", () => {
  const data = homeData();
  data.resources.video.image = { src: "images/hero.jpg", alt: "" };
  assert.ok(!ok(page("home", data)));
});

test("the FAQ resource accepts 2 to 4 questions", () => {
  const data = homeData();
  data.resources.faq.questions = ["only one"];
  assert.ok(!ok(page("home", data)));
  data.resources.faq.questions = ["a", "b", "c", "d", "e"];
  assert.ok(!ok(page("home", data)));
});

test("the story resource accepts 1 or 2 quotes", () => {
  const quote = { tag: "t", text: "q", caption: "c" };
  const data = homeData();
  data.resources.story.quotes = [quote, quote];
  assert.ok(ok(page("home", data)));
  data.resources.story.quotes = [];
  assert.ok(!ok(page("home", data)));
  data.resources.story.quotes = [quote, quote, quote];
  assert.ok(!ok(page("home", data)));
});

test("hero highlight must occur in the title", () => {
  const data = homeData();
  data.hero.highlight = "not in title";
  assert.ok(!ok(page("home", data)));
});

test("image alt is required and non-empty", () => {
  const empty = homeData();
  empty.hero.image.alt = "";
  assert.ok(!ok(page("home", empty)));
  const missing = homeData() as any;
  delete missing.intro.image.alt;
  assert.ok(!ok(page("home", missing)));
});

test("unknown layout name is rejected", () => {
  assert.ok(!ok(page("nope")));
});

test('layout "stories" requires a stories block with a quote or Q&A per story', () => {
  const item = { tag: "t", title: "T", quote: "q" };
  const block = (items: unknown[]) => ({ stories: { sections: [{ title: "S", items }] } });
  assert.ok(!ok({ title: "T", description: "d", layout: "stories" }));
  assert.ok(ok({ title: "T", description: "d", layout: "stories", ...block([item]) }));
  assert.ok(ok({ title: "T", description: "d", layout: "stories", ...block([{ ...item, quote: undefined, qa: [{ question: "q", answer: "a" }] }]) }));
  assert.ok(!ok({ title: "T", description: "d", layout: "stories", ...block([{ tag: "t", title: "T" }]) }));
  assert.ok(!ok({ title: "T", description: "d", layout: "stories", ...block([{ ...item, image: { src: "x.jpg", alt: "" } }]) }));
});
