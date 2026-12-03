import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const normalize = (html: string) => html.replaceAll("&#39;", "'").replaceAll("&#x27;", "'");
const en = normalize(readFileSync("dist/index.html", "utf8"));
const zh = normalize(readFileSync("dist/zh/index.html", "utf8"));

test("home pages are localized with canonical and alternates", () => {
  assert.match(en, /<html lang="en"/);
  assert.match(zh, /<html lang="zh-Hans"/);
  assert.ok(en.includes('rel="canonical" href="https://srosengren.github.io/MGwC/"'));
  assert.ok(zh.includes('rel="canonical" href="https://srosengren.github.io/MGwC/zh/"'));
  assert.ok(en.includes('data-layout="home"'));
  assert.ok(zh.includes('data-layout="home"'));
  assert.ok(en.includes('href="/MGwC/zh/"'));
  assert.ok(zh.includes('href="/MGwC/"'));
  for (const html of [en, zh]) assert.doesNotMatch(html, /href="[^"]*\/index\/[^"]*"/);
});

test("hero has the slogan", () => {
  const h1 = en.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "";
  assert.ok(h1.includes("We're not doctors"), h1);
  assert.ok(h1.includes("we're your guides"), h1);
});

test("every img has non-empty alt and an existing file", () => {
  for (const html of [en, zh]) {
    const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    assert.ok(imgs.length > 0);
    for (const img of imgs) {
      const alt = img.match(/\balt="([^"]*)"/)?.[1];
      assert.ok(alt && alt.trim().length > 0, `empty alt: ${img}`);
      const src = img.match(/\bsrc="([^"]*)"/)?.[1] ?? "";
      assert.ok(src.startsWith("/MGwC/"), `not base-aware: ${src}`);
      assert.ok(existsSync(`dist/${src.slice("/MGwC/".length)}`), `missing file: ${src}`);
    }
  }
});

test("the wizard is the only interactive island on the home page", () => {
  for (const html of [en, zh]) {
    assert.equal((html.match(/<astro-island\b/g) ?? []).length, 1);
    assert.match(html, /<astro-island[^>]*component-url="[^"]*Wizard/);
  }
});

test("intro renders heading, team image and pills", () => {
  assert.ok(en.includes("A Swedish-founded team"));
  assert.ok(en.includes('src="/MGwC/images/team.jpg"'));
  for (const name of ["Cigna", "AXA", "Bupa", "Allianz Care", "contact@medgatewaychina.com"]) {
    assert.ok(en.includes(name), name);
  }
});

test("the home page has no services block", () => {
  assert.ok(!en.includes("Three ways we support you"));
  assert.ok(!zh.includes("我们以三种方式支持您"));
});

test("how-it-works renders four phases between the hero and the intro", () => {
  assert.ok(en.includes("How it works"));
  assert.ok(zh.includes("服务流程"));
  assert.ok(!en.includes("Three simple steps"));
  for (const html of [en, zh]) {
    const lists = [...html.matchAll(/<ol\b[^>]*>([\s\S]*?)<\/ol>/g)];
    assert.equal(lists.length, 1);
    assert.equal((lists[0][1].match(/<h3\b/g) ?? []).length, 4);
    const steps = html.indexOf('id="how-it-works"');
    assert.ok(steps > html.indexOf("<h1"));
    assert.ok(steps < html.indexOf("</ol>"));
    const intro = html.indexOf(html === en ? "A Swedish-founded team" : "一支在中国生活多年的瑞典创立团队");
    assert.ok(intro > html.indexOf("</ol>"));
  }
});

test("steps state that medical fees go to the hospital, not through us", () => {
  assert.ok(en.includes("paid directly to the hospital, never through us"));
  assert.ok(zh.includes("医疗费用直接支付给医院，不经过我们"));
});

test("stats band shows the three figures", () => {
  for (const [value, label] of [
    ["30+", "Partner top-tier (三甲) hospitals"],
    ["1,200+", "Patients served since 2019"],
    ["15+", "Specialties covered"],
  ]) {
    assert.ok(en.includes(`>${value}<`), value);
    assert.ok(en.includes(`>${label}<`), label);
  }
});

test("resource columns sit between how-it-works and the intro and link to base-aware pages", () => {
  for (const [html, prefix, headline, intro] of [
    [en, "/MGwC", "Still deciding? Start here.", "A Swedish-founded team"],
    [zh, "/MGwC/zh", "还在犹豫？从这里开始。", "一支在中国生活多年的瑞典创立团队"],
  ]) {
    const at = html.indexOf(headline);
    assert.ok(at > html.indexOf("</ol>"), "after how-it-works");
    assert.ok(at < html.indexOf(intro), "before the intro");
    const section = html.slice(at, html.indexOf(intro));
    assert.equal((section.match(/<article\b/g) ?? []).length, 3);
    assert.equal((section.match(new RegExp(`href="${prefix}/stories/"`, "g")) ?? []).length, 3);
    assert.ok(section.includes(`href="${prefix}/faq/"`));
  }
});

test("video column has a thumbnail with a play icon and the FAQ column lists real questions", () => {
  const section = en.slice(en.indexOf("Still deciding? Start here."), en.indexOf("A Swedish-founded team"));
  assert.ok(section.includes('src="/MGwC/images/hero.jpg"'));
  assert.ok(section.includes('class="play'));
  for (const question of ["Do I need a visa?", "How much will treatment cost?", "What happens when I go home?"]) {
    assert.ok(section.includes(`>${question}</li>`), question);
  }
});

test("the story column shows two patient quotes", () => {
  const section = en.slice(en.indexOf("Still deciding? Start here."), en.indexOf("A Swedish-founded team"));
  assert.equal((section.match(/<blockquote\b/g) ?? []).length, 2);
  assert.ok(section.includes("Lars P., knee replacement"));
  assert.ok(section.includes("Sarah K., second opinion"));
});

test("the old success stories block is gone from the home page", () => {
  assert.ok(!en.includes("Success stories"));
  assert.ok(!en.includes("Daniel M."));
});

test("closing call to action renders", () => {
  assert.ok(en.includes("Not sure where to start?"));
  assert.ok(en.includes("No commitment · Free enquiry · WhatsApp / WeChat / Email"));
  const afterHeading = en.slice(en.indexOf("Not sure where to start?"));
  assert.match(afterHeading, /<a\b[^>]*href="\/MGwC\/"[^>]*>Get a Free Assessment<\/a>/);
});

function mainNavHrefs(html: string): string[] {
  const nav = html.match(/<nav\b[^>]*data-nav="main"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? "";
  return [...nav.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
}

test("home nav has the five README items and no Svenska", () => {
  assert.deepEqual(mainNavHrefs(en), [
    "/MGwC/",
    "/MGwC/services/",
    "/MGwC/treatments/",
    "/MGwC/medical-resources/",
    "/MGwC/stories/",
  ]);
  assert.deepEqual(mainNavHrefs(zh), [
    "/MGwC/zh/",
    "/MGwC/zh/services/",
    "/MGwC/zh/treatments/",
    "/MGwC/zh/medical-resources/",
    "/MGwC/zh/stories/",
  ]);
  for (const html of [en, zh]) assert.doesNotMatch(html, /Svenska/);
});

test("all internal URLs on home pages are base-aware", () => {
  for (const html of [en, zh]) {
    const urls = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
    assert.ok(urls.length > 0);
    for (const url of urls) assert.ok(url.startsWith("/MGwC/"), `not base-aware: ${url}`);
  }
});
