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

test("hero has the slogan and a base-aware image", () => {
  const h1 = en.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "";
  assert.ok(h1.includes("We're not doctors"), h1);
  assert.ok(h1.includes("we're your guides"), h1);
  assert.ok(en.includes('src="/MGwC/images/hero.jpg"'));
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

test("home ships no client JavaScript", () => {
  assert.doesNotMatch(en, /<script/);
  assert.doesNotMatch(zh, /<script/);
});

test("intro renders heading, team image and pills", () => {
  assert.ok(en.includes("A Swedish-founded team"));
  assert.ok(en.includes('src="/MGwC/images/team.jpg"'));
  for (const name of ["Cigna", "AXA", "Bupa", "Allianz Care", "contact@medgatewaychina.com"]) {
    assert.ok(en.includes(name), name);
  }
});

test("services render three cards", () => {
  assert.ok(en.includes("What we do"));
  for (const title of ["Free enquiry", "Online consultation", "Care in China"]) {
    assert.ok(en.includes(`>${title}</h3>`), title);
  }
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

test("stories render both cards with attribution", () => {
  for (const text of [
    "Success stories",
    "All stories",
    "Daniel M.",
    "Sarah K.",
    ">DM<",
    ">SK<",
    "From the medical visa letter to the interpreter at the bedside",
    "An online consultation with a top oncologist",
  ]) {
    assert.ok(en.includes(text), text);
  }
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

test("home nav has the four README items and no Svenska", () => {
  assert.deepEqual(mainNavHrefs(en), ["/MGwC/", "/MGwC/services/", "/MGwC/treatments/", "/MGwC/medical-resources/"]);
  assert.deepEqual(mainNavHrefs(zh), [
    "/MGwC/zh/",
    "/MGwC/zh/services/",
    "/MGwC/zh/treatments/",
    "/MGwC/zh/medical-resources/",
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
