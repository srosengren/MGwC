import test from "node:test";
import assert from "node:assert/strict";
import { pageSchema } from "../src/content-schema.ts";

const image = { src: "images/hero.jpg", alt: "A photo" };
const cta = { label: "Go", slug: "index" };

function items<T>(n: number, make: (i: number) => T): T[] {
  return Array.from({ length: n }, (_, i) => make(i));
}

function homeData(counts: { services?: number; steps?: number; stats?: number; stories?: number } = {}) {
  const { services = 3, steps = 4, stats = 3, stories = 2 } = counts;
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
    services: {
      title: "What we do",
      subtitle: "Sub",
      items: items(services, (i) => ({ title: `S${i}`, text: "t" })),
    },
    steps: {
      title: "Steps",
      items: items(steps, (i) => ({ phase: `P${i}`, title: `T${i}`, bullets: ["b"] })),
    },
    stats: { items: items(stats, (i) => ({ value: `${i}`, label: "l" })) },
    stories: {
      title: "Stories",
      linkLabel: "All",
      items: items(stories, (i) => ({ initials: "AB", tag: "TAG", name: `N${i}`, quote: "q" })),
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

test("services reject 2 and 4", () => {
  assert.ok(!ok(page("home", homeData({ services: 2 }))));
  assert.ok(!ok(page("home", homeData({ services: 4 }))));
});

test("stats reject 2", () => {
  assert.ok(!ok(page("home", homeData({ stats: 2 }))));
});

test("stories accept 1 and 2, reject 0 and 3", () => {
  assert.ok(ok(page("home", homeData({ stories: 1 }))));
  assert.ok(ok(page("home", homeData({ stories: 2 }))));
  assert.ok(!ok(page("home", homeData({ stories: 0 }))));
  assert.ok(!ok(page("home", homeData({ stories: 3 }))));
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
