import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const tokens = readFileSync("src/styles/tokens.css", "utf8");

test("palette tokens have the exact values", () => {
  const expected: Record<string, string> = {
    "--color-primary": "#3B77AD",
    "--color-secondary": "#5B9BD5",
    "--color-accent": "#8DBF9F",
    "--color-surface": "#E3EEF9",
    "--color-surface-subtle": "#F4F8FB",
    "--color-text": "#14263A",
  };
  for (const [name, value] of Object.entries(expected)) {
    const re = new RegExp(`${name}\\s*:\\s*${value}\\b`, "i");
    assert.match(tokens, re, `${name} should be ${value}`);
  }
});

function sourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .map((f) => join(dir, String(f)))
    .filter((f) => statSync(f).isFile());
}

test("no hex colors outside tokens.css", () => {
  const files = [...sourceFiles("src/components"), ...sourceFiles("src/layouts")];
  assert.ok(files.length > 0);
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    assert.doesNotMatch(text, /#[0-9a-fA-F]{3,8}\b/, `hex color found in ${file}`);
  }
});

test("built pages link the tokens", () => {
  const html = readFileSync("dist/about-us/index.html", "utf8");
  const cssDir = "dist/_astro";
  const css = sourceFiles(cssDir)
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");
  assert.ok((html + css).includes("--color-primary"));
});

test("header nav has exactly the README items and no Svenska", () => {
  const html = readFileSync("dist/about-us/index.html", "utf8");
  const nav = html.match(/<nav[^>]*data-nav="main"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(nav, "main nav not found");
  const hrefs = [...nav[1].matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, [
    "/MGwC/",
    "/MGwC/services/",
    "/MGwC/treatments/",
    "/MGwC/medical-resources/",
    "/MGwC/stories/",
  ]);
  assert.doesNotMatch(html, /Svenska/);
});
