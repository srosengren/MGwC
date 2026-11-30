# Marketing Site Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the Astro site (English default, Simplified Chinese) with one localized sub page, `/about-us`, plus the deploy workflow and a `CLAUDE.md` pointing at `DECISIONS.md`.

**Architecture:** Astro static build, Markdown content in `src/content/<locale>/`, one catch-all route that generates every locale's pages (including fallback redirects), pure TypeScript helpers for locale paths, strings, and page resolution so they can be unit-tested with `node:test`. Build output is verified by reading `dist/`.

**Tech Stack:** Astro, `@astrojs/preact` + `preact`, TypeScript, `node:test` (Node 24, runs `.ts` directly), GitHub Actions.

**Spec:** `DECISIONS.md` (repo root). Decision numbers below refer to it.

## Global Constraints

- Static output only; no marketing content may need client JS (Decision 1). Pages ship no `<script>` unless they contain an island.
- Astro config: `site: "https://rosengren.me"`, `base: "/mgwc"`, `trailingSlash: "always"` (Decisions 7, 9).
- Locales: `en` (default, no URL prefix) and `zh` (URL prefix `zh`, `<html lang>`/hreflang value `zh-Hans`) (Decision 5).
- Slugs are identical across locales (Decision 5).
- Layout is chosen by the `layout` front matter key; all locales of a page use the same key (Decision 4).
- Untranslated pages redirect to English, never rewrite (Decision 6).
- Internal links and asset URLs are base-aware; no hard-coded absolute paths (Decision 7).
- Deploy via `actions/upload-pages-artifact` + `actions/deploy-pages`, no `gh-pages` branch (Decision 8).
- Do not commit; the repo owner commits when ready.

## Review Focus

1. A page with no Chinese translation: `/zh/<slug>/` must redirect to `/<slug>/`, not 404 (Task 2 unit test, Task 3 temp-fixture check).
2. A page whose front matter names an unknown `layout`: the build must fail, not silently render nothing (Task 3 temp-fixture check).
3. A UI string missing from `zh.json`: falls back to English instead of rendering `undefined` (Task 2 unit test).
4. `base` given with or without a trailing slash: `localePath` yields the same URL (Task 2 unit test); every internal URL in built HTML starts with `/mgwc/` (Task 3 build test).
5. Zero client JS on a static page, even with Preact configured (Task 3 build test).

---

### Task 1: Scaffold Astro, Preact, config, and preserve the landing page

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`
- Move: `index.html` → `public/index.html` (keeps the "Site coming soon" page served at `/mgwc/`)
- Modify: `DECISIONS.md` (add Decision 9; add the home page to Open decisions)

**Interfaces:**
- Produces: npm scripts `dev`, `build` (`astro build`), `preview`, `test` (`astro build && node --test tests/`). Config values from Global Constraints.

- [ ] **Step 1: Install**: `npm init -y`, then `npm install astro @astrojs/preact preact`. Set `"type": "module"`, `"private": true`, and the scripts above in `package.json`.
- [ ] **Step 2: Check the installed Astro version's API** (`npm ls astro`; read its type definitions or docs in `node_modules`) for content collections (`src/content.config.ts`, glob loader), the `i18n` config shape, and `Astro.redirect` in static builds. If anything in Tasks 2-3 differs from the installed version, follow the installed version and keep the behavior in Global Constraints.
- [ ] **Step 3: Write `astro.config.mjs`** with `site`, `base`, `trailingSlash: "always"`, the Preact integration, and `i18n: { defaultLocale: "en", locales: ["en", { path: "zh", codes: ["zh-Hans"] }], routing: { prefixDefaultLocale: false } }`. Do not configure Astro's `fallback` option; fallback is handled in Task 3 because routes are dynamic.
- [ ] **Step 4: Write `tsconfig.json`** extending `astro/tsconfigs/strict`; `.gitignore` with `node_modules`, `dist`, `.astro`.
- [ ] **Step 5: `git mv index.html public/index.html`.**
- [ ] **Step 6: Add Decision 9 to `DECISIONS.md`**: canonical URLs end with a trailing slash (`/about-us/`); Astro builds `about-us/index.html`, which GitHub Pages serves at the slash URL. Add to Open decisions: "Home page: `public/index.html` is a 'coming soon' placeholder, not localized."
- [ ] **Step 7: Verify**: `npm run build` exits 0 and `dist/index.html` contains `Site coming soon`.

### Task 2: i18n core (pure helpers, unit-tested)

**Files:**
- Create: `src/i18n/locales.ts`, `src/i18n/strings.ts`, `src/i18n/pages.ts`, `src/i18n/ui/en.json`, `src/i18n/ui/zh.json`
- Test: `tests/locales.test.ts`, `tests/pages.test.ts`

**Interfaces:**
- Produces (`locales.ts`):
  - `LOCALES = ['en', 'zh'] as const`; `type Locale`; `DEFAULT_LOCALE: Locale` (`'en'`)
  - `LOCALE_META: Record<Locale, { htmlLang: string; nativeName: string }>`: `en` → `en`/`English`, `zh` → `zh-Hans`/`简体中文`
  - `localePath(locale: Locale, slug: string, base?: string): string`: base-aware, trailing slash, `base` defaults to `import.meta.env?.BASE_URL ?? '/'`
- Produces (`strings.ts`):
  - `translate(dicts: Record<Locale, Partial<Record<string, string>>>, locale: Locale, key: string): string`: falls back to `dicts.en[key]`
  - `t(locale: Locale, key: StringKey): string`, bound to the JSON dictionaries; `StringKey = keyof typeof en`
  - Keys: `site.name` (`MGwC`), `nav.aboutUs` (`About us` / `关于我们`), `language.label` (`Language` / `语言`). Both JSON files contain all three keys.
- Produces (`pages.ts`):
  - `interface PageRef { locale: Locale; slug: string }`
  - `parseEntryId(id: string): PageRef`: `'zh/services/consulting'` → `{ locale: 'zh', slug: 'services/consulting' }`; throws on an unknown locale prefix
  - `translationsOf(pages: PageRef[], slug: string): Locale[]`: locales that have the slug, in `LOCALES` order
  - `resolvePage(pages: PageRef[], locale: Locale, slug: string): { kind: 'page' } | { kind: 'fallback'; to: Locale } | { kind: 'missing' }`
  - `slugsToGenerate(pages: PageRef[], locale: Locale): string[]`: sorted; default locale gets its own slugs, other locales get the union of default-locale slugs and their own

- [ ] **Step 1: Write `tests/locales.test.ts`** with these assertions (`node:test` + `node:assert/strict`):
  - `localePath('en', 'about-us', '/mgwc/') === '/mgwc/about-us/'`
  - `localePath('zh', 'about-us', '/mgwc') === '/mgwc/zh/about-us/'`
  - `localePath('en', 'services/consulting', '/') === '/services/consulting/'`
  - `LOCALE_META.zh.htmlLang === 'zh-Hans'`
  - `translate({ en: { a: 'A', b: 'B' }, zh: { a: '甲' } }, 'zh', 'b') === 'B'` and `translate(..., 'zh', 'a') === '甲'`
  - `t('zh', 'nav.aboutUs') === '关于我们'`
- [ ] **Step 2: Write `tests/pages.test.ts`** with `pages = [en/about-us, zh/about-us, en/pricing]`:
  - `parseEntryId('zh/services/consulting')` deep-equals `{ locale: 'zh', slug: 'services/consulting' }`; `parseEntryId('fr/about-us')` throws
  - `translationsOf(pages, 'about-us')` → `['en', 'zh']`; `translationsOf(pages, 'pricing')` → `['en']`
  - `resolvePage(pages, 'zh', 'about-us')` → `{ kind: 'page' }`; `(…, 'zh', 'pricing')` → `{ kind: 'fallback', to: 'en' }`; `(…, 'zh', 'nope')` → `{ kind: 'missing' }`
  - `slugsToGenerate(pages, 'zh')` and `(pages, 'en')` both → `['about-us', 'pricing']`
- [ ] **Step 3: Run** `node --test tests/` → FAIL (modules missing).
- [ ] **Step 4: Implement** the three modules and two JSON files to the signatures above.
- [ ] **Step 5: Run** `node --test tests/` → all PASS.

### Task 3: Localized `/about-us` page, layouts, and routing

**Files:**
- Create: `src/content.config.ts`, `src/layouts/names.ts`, `src/layouts/Base.astro`, `src/layouts/Content.astro`, `src/layouts/index.ts`, `src/i18n/static-paths.ts`, `src/pages/[...path].astro`, `src/content/en/about-us.md`, `src/content/zh/about-us.md`
- Test: `tests/build.test.ts`

**Interfaces:**
- Consumes: everything produced in Task 2.
- Produces:
  - `LAYOUT_NAMES = ['content'] as const` in `names.ts` (plain TS, no `.astro` imports, so `content.config.ts` can import it); `LAYOUTS` map in `index.ts` from layout name to component
  - Content collection `pages` (glob `**/*.md`, base `./src/content`): entry `id` is `<locale>/<slug>`; schema `{ title: string, description: string, layout: z.enum(LAYOUT_NAMES) }`
  - `getStaticPathsFor()` in `static-paths.ts`: loads the collection, builds `PageRef[]` with `parseEntryId`, and returns one path per locale × `slugsToGenerate`, with `params.path` = `slug` for `en` and `zh/<slug>` for `zh`, and props `{ locale, slug, resolution, entry? }`
  - `Base.astro` props: `{ locale, slug, title, description, layoutName }`. Renders `<html lang={htmlLang}>`, canonical URL, hreflang `<link rel="alternate">` for each locale in `translationsOf` plus `x-default` pointing at English when English exists, `<body data-layout={layoutName}>`, a header (site name linking to the base URL, nav link to about-us via `localePath`, language switcher that links only to existing translations with `aria-current` on the active one), and a CJK-capable system font stack (`system-ui, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`). No scripts.
  - The route renders `Astro.redirect(localePath('en', slug))` when `resolution.kind === 'fallback'`, otherwise the layout from `LAYOUTS[entry.data.layout]` with the entry's rendered Markdown.

**Page content** (placeholder copy; real copy comes later):

| | `en/about-us.md` | `zh/about-us.md` |
|---|---|---|
| title | `About us` | `关于我们` |
| description | `About MGwC.` | `关于 MGwC。` |
| layout | `content` | `content` |
| body | `This is placeholder copy for the About us page.` | `这是“关于我们”页面的占位文本。` |

The page `<h1>` is the front matter `title`.

- [ ] **Step 1: Write `tests/build.test.ts`.** It reads `dist/about-us/index.html` and `dist/zh/about-us/index.html` and asserts:
  - en: contains `<html lang="en"`, `<h1>About us</h1>`, `rel="canonical" href="https://rosengren.me/mgwc/about-us/"`, `hreflang="zh-Hans" href="https://rosengren.me/mgwc/zh/about-us/"`, `hreflang="x-default" href="https://rosengren.me/mgwc/about-us/"`, and a switcher link `href="/mgwc/zh/about-us/"`
  - zh: contains `<html lang="zh-Hans"`, `<h1>关于我们</h1>`, canonical `https://rosengren.me/mgwc/zh/about-us/`, and a switcher link `href="/mgwc/about-us/"`
  - both contain `data-layout="content"`
  - neither contains `<script`
  - in both, every `href="/…"` and `src="/…"` value starts with `/mgwc/`
- [ ] **Step 2: Run** `npm test` → FAIL (`dist/about-us/index.html` missing).
- [ ] **Step 3: Implement** the files above. Attribute order in emitted HTML may differ from the strings in Step 1; adjust the test's matching (e.g. regex), not the intent.
- [ ] **Step 4: Run** `npm test` → all PASS (unit tests and build tests).
- [ ] **Step 5: Verify fallback (temporary fixture).** Create `src/content/en/fallback-check.md` (layout `content`), run `npm run build`, confirm `dist/zh/fallback-check/index.html` exists and redirects (meta refresh) to `/mgwc/fallback-check/`. Delete the fixture.
- [ ] **Step 6: Verify bad layout fails (temporary fixture).** Create `src/content/en/bad-layout.md` with `layout: nope`, run `npm run build`, confirm it exits non-zero with a schema error naming `layout`. Delete the fixture, rebuild, confirm `npm test` passes.
- [ ] **Step 7: Eyeball both pages** with `npm run preview` and a request to `/mgwc/about-us/` and `/mgwc/zh/about-us/`; confirm Chinese text renders and the switcher works.

### Task 4: GitHub Pages deploy workflow

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1: Write the workflow** (Decision 8): triggers on push to `main` and `workflow_dispatch`; permissions `contents: read`, `pages: write`, `id-token: write`; a `build` job (checkout, setup-node 24 with npm cache, `npm ci`, `npm test`, `actions/upload-pages-artifact` with `path: dist`) and a `deploy` job (`needs: build`, environment `github-pages`, `actions/deploy-pages`). Use current major versions of the actions.
- [ ] **Step 2: Validate** the YAML parses (`node -e` with the `yaml` package from `node_modules`, or `npx yaml-lint`) and that `npm ci` succeeds locally with the committed `package-lock.json`.
- [ ] **Step 3: Note for the owner:** the repo's Pages source must be set to "GitHub Actions" in repo settings before the first deploy; this cannot be done from the repo.

### Task 5: CLAUDE.md

**Files:**
- Create: `CLAUDE.md`

- [ ] **Step 1: Write `CLAUDE.md`**, short, containing:
  - one-line project description
  - an instruction that `DECISIONS.md` is the reference for how the site is meant to function; read it before changing routing, i18n, layouts, hosting, or deploy; change a decision by adding a superseding entry, not by editing history
  - commands: `npm run dev`, `npm run build`, `npm test` (builds, then unit and build-output tests)
  - the working rules a contributor could break by accident: links and assets must be base-aware (`localePath`, `import.meta.env.BASE_URL`); slugs are identical across locales; new locale content goes in `src/content/<locale>/`; marketing copy never goes inside a Preact island; shared UI strings go in `src/i18n/ui/*.json` with English as fallback; don't commit unless asked
  - do not restate the decisions themselves
- [ ] **Step 2: Verify** every command named in `CLAUDE.md` exists in `package.json` scripts, and every path it names exists.

---

## Self-review notes

- Spec coverage: Decisions 1-8 map to Tasks 1 (2, 3, 7, config), 2 (5, 6 logic), 3 (1, 4, 5, 6, 7), 4 (8). Decision 9 and the home-page note are added in Task 1.
- Not covered by this plan, by design: form backend, additional layouts, styling beyond a minimal shell, home page, root `robots.txt`/sitemap (the sitemap integration is deferred until there is more than one page; the root `robots.txt` lives outside this repo).
