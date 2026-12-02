# Home Page From Mockup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The localized home page (`/MGwC/`, `/MGwC/zh/`) looks like the mockup screenshot, built from reusable blocks and the palette tokens.

**Architecture:** Plain scoped CSS over one `src/styles/tokens.css`. Each section of the mockup is an Astro component with props and a default slot. A `home` layout reads section data from the page's front matter, validated by a Zod schema in a pure module (unit-testable). The home page is the content entry with slug `index`, routed to the locale root.

**Tech Stack:** Astro 7, TypeScript, `node:test` (existing: `npm test` builds, then runs `tests/*.test.ts`), `sips` (macOS) for image crops.

**Spec:** `docs/superpowers/specs/2026-11-30-site-blocks-and-palette-design.md`. Also read `DECISIONS.md`, `CLAUDE.md`, and `README.md` (site structure) first.

**Reference image:** `/Users/sr/Projects/MGwC/mockup.webp` (889x2000; it is untracked in the main checkout, so read it from there and never copy it into the branch).

## Global Constraints

- Do not commit; the repo owner commits when ready (`CLAUDE.md`).
- No Tailwind or other styling dependency; no webfont (system font stack). Plain CSS, scoped `<style>` in components.
- No hex colors outside `src/styles/tokens.css`; components use `var(--color-*)`. Extra tokens (borders, shadows, dark navy) are added in `tokens.css` only.
- Tokens, exact values: `--color-primary: #3B77AD`, `--color-secondary: #5B9BD5`, `--color-accent: #8DBF9F`, `--color-surface: #E3EEF9`, `--color-surface-subtle: #F4F8FB`, `--color-text: #14263A`.
- White text only on `primary` (about 4.7:1); `secondary` and `accent` carry dark text.
- Main nav is exactly the four items tagged "(nav)" in `README.md`: Home, Services, Treatments, Medical Resources. Links use `localePath(locale, slug)` with slugs `index`, `services`, `treatments`, `medical-resources`; targets other than the home page may not exist yet. About Us, Stories and FAQ are not in the nav.
- Logo is `logo.jpg` (copy to `public/images/logo.jpg`). Language labels are English and Simplified Chinese only; no Svenska.
- No marketing content depends on client JS; built pages contain no `<script` (Decision 1).
- Every internal link and asset URL is base-aware (`localePath`, `assetPath`); built URLs start with `/MGwC/` (Decision 7).
- Slugs identical across locales; page copy in `src/content/<locale>/`; UI strings in `src/i18n/ui/*.json` with English fallback. Copy from the mockup, including phone numbers, is placeholder and used as is; Chinese copy is placeholder for native review.
- Responsive: reference width is the mockup's 889 px; wider screens center a max-width container; below the medium breakpoint the nav collapses (CSS-only) and all column grids stack to one column.

## Review Focus

1. A `home` page with missing `home` front matter, wrong item counts (steps not 3 to 4, services not 3, stats not 3, stories not 1 to 2), or a hero `highlight` that isn't part of the `title`: the build fails (Task 3 unit tests).
2. `/zh/` when no Chinese home exists: redirects to `/`, not 404 (Task 3 fixture check).
3. Home URL is `/MGwC/` and `/MGwC/zh/`, never `/MGwC/index/`; base with or without trailing slash gives the same URL (Task 1 unit tests, Task 3 build test).
4. Every `<img>` has non-empty `alt` and its file exists in `dist/` (Task 3 and Task 7 build tests).
5. The nav has exactly the four README items and no Svenska anywhere (Task 2 and Task 7 build tests).

---

### Task 1: Home-slug routing and asset URLs (pure helpers)

**Files:**
- Modify: `src/i18n/locales.ts`, `src/i18n/static-paths.ts`
- Test: `tests/locales.test.ts`

**Interfaces:**
- Produces: `localePath(locale, "index", base?)` returns the locale root (`/MGwC/`, `/MGwC/zh/`); `routeParam(locale: Locale, slug: string): string | undefined` is the `[...path]` param (`undefined` for the default-locale home); `assetPath(path: string, base?: string): string` returns a base-aware URL for a file in `public/`; `LOCALE_META[locale].shortName` is `"EN"` / `"中文"`.

- [ ] **Step 1: Add failing tests to `tests/locales.test.ts`**
  - `localePath maps the index slug to the locale root`: `localePath("en","index","/MGwC") === "/MGwC/"`, `localePath("zh","index","/MGwC/") === "/MGwC/zh/"`.
  - `routeParam gives the catch-all param`: `("en","about-us") === "about-us"`, `("zh","about-us") === "zh/about-us"`, `("en","index") === undefined`, `("zh","index") === "zh"`.
  - `assetPath is base-aware with or without slashes`: `assetPath("images/hero.jpg","/MGwC") === "/MGwC/images/hero.jpg"`; `assetPath("/images/hero.jpg","/MGwC/")` gives the same.
  - `LOCALE_META has short names`: `en.shortName === "EN"`, `zh.shortName === "中文"`.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL (missing exports).
- [ ] **Step 3: Implement in `src/i18n/locales.ts`**: extend `localePath` so slug `"index"` yields no slug segment; add `routeParam`, `assetPath` (defaults `base` like `localePath`) and `shortName` in `LOCALE_META`.
- [ ] **Step 4: Use `routeParam` in `src/i18n/static-paths.ts`** for `params: { path }` replacing the inline ternary.
- [ ] **Step 5: Run `npm test`.** Expected: PASS (existing about-us tests unchanged). Note: `npm ci` first if `node_modules` is missing.

### Task 2: Shell: tokens, TopBar, Header, Footer, Base

**Files:**
- Create: `src/styles/tokens.css`, `src/components/TopBar.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `public/images/logo.jpg` (copy of `logo.jpg`), `tests/tokens.test.ts`
- Modify: `src/layouts/Base.astro`, `src/layouts/Content.astro`, `src/i18n/ui/en.json`, `src/i18n/ui/zh.json`, `CLAUDE.md`

**Interfaces:**
- Consumes: `localePath`, `assetPath`, `t`, `LOCALE_META`.
- Produces: `TopBar` and `Header` props `{ locale: Locale; slug: string; translations: Locale[] }`; `Footer` props `{ locale: Locale }`. `Base` keeps its props, imports `tokens.css`, renders TopBar, Header and Footer, and no longer constrains `<main>` width. `Content` wraps its `<article>` in a centered ~48rem container.
- UI string keys (add to `en.json` with the mockup's English, and to `zh.json` with Chinese placeholders): `site.name` becomes "MedgatewayChina"; `nav.home` "Home", `nav.services` "Services", `nav.treatments` "Treatments", `nav.medicalResources` "Medical Resources"; `cta.assessment` "Get a Free Assessment"; `menu.label` "Menu"; `topbar.contact` "7×24 WhatsApp · WeChat · +86 400 800 0000"; `topbar.reply` "回复不超过 24 小时"; `footer.tagline` "Cross-border medical services, based in China."; `footer.tagline2` "Swedish-founded · Local networks · International standards"; `footer.contactTitle` "Contact"; `footer.whatsapp` "WHATSAPP: +86 400 800 0000"; `footer.wechat` "WECHAT: MedgatewayChina"; `footer.email` "EMAIL: contact@medgatewaychina.com"; `footer.helpTitle` "Help"; `footer.help1` "Medical visa & invitation letter"; `footer.help2` "Costs & insurance"; `footer.help3` "FAQ"; `footer.legal` "MedgatewayChina provides medical coordination service, not a medical provider. All diagnosis and treatment are performed by licensed hospitals. 京ICP备2026000000号 · Medical disclaimer · Privacy policy".

- [ ] **Step 1: Write `tests/tokens.test.ts`**
  - `palette tokens have the exact values`: read `src/styles/tokens.css`, assert the six Global Constraints values under their variable names (case-insensitive).
  - `no hex colors outside tokens.css`: scan every file under `src/components` and `src/layouts`; fail on `/#[0-9a-fA-F]{3,8}\b/`.
  - `built pages link the tokens`: `dist/about-us/index.html` plus any `dist/_astro/*.css` together contain `--color-primary`.
  - `header nav has exactly the README items`: in `dist/about-us/index.html`, the main `<nav>` (not the language switcher) has 4 links: `/MGwC/`, `/MGwC/services/`, `/MGwC/treatments/`, `/MGwC/medical-resources/`; the HTML never contains "Svenska".
- [ ] **Step 2: Run `npm test`.** Expected: FAIL (no tokens file).
- [ ] **Step 3: Create `tokens.css`** with the six tokens, `--color-on-primary: #ffffff`, `--font-sans` (existing system + Simplified Chinese stack from `Base.astro`), and any extra tokens the shell needs.
- [ ] **Step 4: Create `TopBar.astro`**: full-width `--color-primary` strip, small text; left `topbar.contact`; right a language list of the locales in `translations` (`LOCALE_META[l].nativeName`, as links via `localePath`) separated by " / ", then `topbar.reply`.
- [ ] **Step 5: Create `Header.astro`**: `logo.jpg` (via `assetPath`, alt `site.name`, about 48 px tall) linking to the home page; main nav with the four items; the existing language-switcher markup moved from `Base.astro` showing `shortName`s as "EN · 中文" in a bordered box; a `--color-primary` button `cta.assessment` linking to `localePath(locale, "index")`. Small-screen collapse is CSS-only with an accessible name from `menu.label`.
- [ ] **Step 6: Create `Footer.astro`**: dark navy background token, three columns (brand + two tagline lines; Contact; Help) as in the mockup, and the legal line below a thin rule.
- [ ] **Step 7: Refactor `Base.astro`** to import `tokens.css`, render the three shell components (passing the `translations` it already computes), use the tokens for background, text and font, and drop the old body `max-width`. Update `Content.astro` per Interfaces. Copy `logo.jpg` into `public/images/`.
- [ ] **Step 8: Add one rule to `CLAUDE.md` Working rules**: use `var(--color-*)` from `src/styles/tokens.css`; no hex colors in components or layouts.
- [ ] **Step 9: Run `npm test`.** Expected: PASS, including the existing `build.test.ts` checks (about-us `<h1>`, switcher hrefs, `data-layout="content"`, no `<script`, all URLs under `/MGwC/`).

### Task 3: Home page with Hero

**Files:**
- Create: `src/content-schema.ts`, `src/layouts/Home.astro`, `src/components/Hero.astro`, `src/content/en/index.md`, `src/content/zh/index.md`, `public/images/hero.jpg`, `public/images/team.jpg`, `tests/page-schema.test.ts`, `tests/home.test.ts`
- Modify: `src/content.config.ts`, `src/layouts/names.ts`, `src/layouts/index.ts`, `src/layouts/Content.astro`, `src/pages/[...path].astro`
- Delete: `public/index.html` (conflicts with the generated home route)

**Interfaces:**
- Consumes: `localePath`, `assetPath`, `Base`.
- Produces: `pageSchema` (Zod object, exported from `src/content-schema.ts`) and `type PageData = z.infer<typeof pageSchema>`. Fields: `title`, `description`, `layout`, and optional `home` with these sections, where `Image = { src: string; alt: string }` (`alt` required, non-empty) and `Cta = { label: string; slug: string }`:
  - `hero: { eyebrow, title, highlight (a substring of title), text, image: Image, primaryCta: Cta, secondaryCta: Cta, badges: string[] (3) }`
  - `intro: { eyebrow, title, text, image: Image, partners: { label, items: string[] }, contacts: { label, items: string[] } }`
  - `services: { title, subtitle, items: { title, text }[] (3) }`
  - `steps: { title, items: { title, text }[] (3 to 4) }`
  - `stats: { items: { value, label }[] (3) }`
  - `stories: { title, linkLabel, items: { initials, tag, name, quote }[] (1 to 2) }`
  - `cta: { title, text, button, notes }`
  
  A refinement requires `home` when `layout === "home"`. `LAYOUT_NAMES` gains `"home"`. Every layout receives `data: PageData` from `[...path].astro`. `Hero` props `{ eyebrow; title; highlight; text; image: Image (src already resolved by caller); primaryCta: {label, href}; secondaryCta: {label, href}; badges: string[] }` plus a default slot after the badges.

- [ ] **Step 1: Write `tests/page-schema.test.ts`** (imports `pageSchema` from `../src/content-schema.ts`; a `homeData()` helper builds valid data with adjustable item counts)
  - `content layout needs no home data` passes.
  - `home layout without home data is rejected`.
  - `steps accept 3 and 4 items, reject 2 and 5`; `services reject 2 and 4`; `stats reject 2`; `stories accept 1 and 2, reject 0 and 3`.
  - `hero highlight must occur in the title`.
  - `image alt is required and non-empty`.
  - `unknown layout name is rejected`.
- [ ] **Step 2: Write `tests/home.test.ts`** (reads `dist/index.html`, `dist/zh/index.html`; normalize `&#39;` and `&#x27;` to `'` before matching text)
  - `home pages are localized with canonical and alternates`: `lang="en"` and `lang="zh-Hans"`; canonicals `https://srosengren.github.io/MGwC/` and `.../MGwC/zh/`; `data-layout="home"`; English page has `href="/MGwC/zh/"`, Chinese has `href="/MGwC/"`; no `/index/` in any `href`.
  - `hero has the slogan and a base-aware image`: `<h1` containing "We're not doctors" and "we're your guides" (en); `src="/MGwC/images/hero.jpg"`.
  - `every img has non-empty alt and an existing file`: regex over `<img` tags on both pages; each `src` under `/MGwC/` maps to an existing `dist/` file.
  - `home ships no client JavaScript`.
- [ ] **Step 3: Run `npm test`.** Expected: FAIL (schema module and pages missing).
- [ ] **Step 4: Create `src/content-schema.ts`** per Interfaces; make `content.config.ts` import `pageSchema`. Add `"home"` to `LAYOUT_NAMES`.
- [ ] **Step 5: Wire `data`**: `[...path].astro` passes `data={entry!.data}` to the layout; `Content.astro` accepts and ignores it; register `Home` in `LAYOUTS`.
- [ ] **Step 6: Crop images with `sips` from `/Users/sr/Projects/MGwC/mockup.webp`** (889x2000, coordinates below are pixels in that image, inset 3 px to drop the rounded corners and shadow): hero photo at left 477, top 116, 372 wide by 315 tall to `public/images/hero.jpg`; team photo at left 43, top 515, 279 wide by 207 tall to `public/images/team.jpg`. Use `sips -s format jpeg --cropToHeightWidth <h> <w> --cropOffset <top> <left> <src> --out <dest>`. Open both outputs with the Read tool and confirm they show only the photo, no edges or neighboring content; adjust offsets if not.
- [ ] **Step 7: Create `Hero.astro` and `Home.astro`.** `Hero`: two columns on the medium breakpoint and up, text left and photo right with rounded corners and shadow, on a gradient from `--color-surface` to `--color-surface-subtle`; stacked on mobile. Eyebrow in small letter-spaced primary caps; `<h1>` with the `highlight` phrase in `--color-primary`; paragraph; filled primary button and outlined primary button; three badges with an accent check mark. `Home` wraps `Base` (`layoutName="home"`) and renders `Hero` with `href = localePath(locale, cta.slug)` and image `src = assetPath(image.src)`. Later tasks add the remaining sections to `Home` in mockup order.
- [ ] **Step 8: Create content.** `src/content/en/index.md`: `layout: home`, `title: Home`, a short `description`, and every `home` section filled with the mockup's English copy exactly (hero eyebrow "INTERNATIONAL PATIENT SERVICES · CHINA"; title "We're not doctors — we're your guides to the right care in China." with highlight "we're your guides"; text "Hospital appointments, specialist matching, medical visa letters, accommodation and transport — all arranged for you, in your language."; CTAs "Get a Free Assessment" and "See How It Works" with slug `index`; badges "Reply within 24 hours", "Partner 三甲 top-tier hospitals", "No medical markup"; intro eyebrow "WHO WE ARE", title "A Swedish-founded team that has lived in China for years.", text "We combine local hospital networks with international care standards. We do not replace your doctor — we make sure you reach the right one, and that everything around your treatment is handled.", partners label "直付保险合作:" items Cigna, AXA, Bupa, Allianz Care, contacts label "联系:" items WhatsApp, WeChat 微信, contact@medgatewaychina.com; services "What we do" / "Three ways we support you — before, during and after your treatment." with Free enquiry ("Tell us anything before you decide. We reply within 24 hours, in your language."), Online consultation ("Video consultations with leading Chinese specialists — from home, before you fly."), Care in China ("Airport pickup, interpreters, hospital accompaniment, hotels and travel — arranged end to end."); steps "Three simple steps" with Share your information ("Send reports and questions — free, no commitment."), We arrange everything ("Hospitals, doctors, visa letter, hotels and transport."), Get treated in China ("We stay with you from arrival to follow-up."); stats 30+ "Partner top-tier (三甲) hospitals", 1,200+ "Patients served since 2019", 15+ "Specialties covered"; stories "Success stories", "All stories →", DM / "CARDIOLOGY · GERMANY" / "Daniel M. — Cardiac bypass" / "“From the medical visa letter to the interpreter at the bedside, everything was simply arranged. I could focus on recovering.”", SK / "ONCOLOGY · UNITED KINGDOM" / "Sarah K. — Second opinion" / "“An online consultation with a top oncologist gave me clarity within a week — and a treatment plan I could afford.”"; cta "Not sure where to start?" / "Tell us about your situation — we reply within 24 hours." / "Get a Free Assessment" / "No commitment · Free enquiry · WhatsApp / WeChat / Email"). Image alts describe the photos. `zh/index.md` has the same structure with Chinese placeholder copy. Delete `public/index.html`.
- [ ] **Step 9: Run `npm test`.** Expected: PASS.
- [ ] **Step 10: Fixture check (Review Focus 2).** Move `src/content/zh/index.md` out, run `npm run build`, confirm `dist/zh/index.html` redirects to `/MGwC/` (meta refresh), restore the file, rebuild.

### Task 4: IntroSplit and ServiceCards

**Files:**
- Create: `src/components/IntroSplit.astro`, `src/components/ServiceCards.astro`
- Modify: `src/layouts/Home.astro`, `tests/home.test.ts`

**Interfaces:**
- Produces: `IntroSplit` props `{ eyebrow; title; text; image: Image; partners: {label, items[]}; contacts: {label, items[]} }` (image `src` resolved by caller), default slot after the pill rows. `ServiceCards` props `{ title; subtitle; items: {title, text}[] }`, default slot after the cards.

- [ ] **Step 1: Add failing tests to `tests/home.test.ts`**: `intro renders heading, team image and pills` (en: "A Swedish-founded team", `src="/MGwC/images/team.jpg"`, the four partner names, "contact@medgatewaychina.com"); `services render three cards` (en: "What we do", exactly 3 `class` matches for the card element or 3 headings "Free enquiry", "Online consultation", "Care in China").
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement `IntroSplit.astro`**: white background, two columns (photo left with rounded corners and shadow, text right), small primary eyebrow, `<h2>`, muted paragraph, two rows of pill links (rounded, primary outline, small text) each preceded by its label. Stacked on mobile.
- [ ] **Step 4: Implement `ServiceCards.astro`**: `--color-surface-subtle` section, centered `<h2>` and subtitle, three cards in a grid (white, 4 px `--color-primary` top border, soft shadow) each with a rounded-square icon box on `--color-surface` holding a simple inline SVG glyph, bold title, small muted text. One column on mobile. Render both in `Home.astro` after the hero, `IntroSplit` first.
- [ ] **Step 5: Run `npm test`.** Expected: PASS.

### Task 5: StepsRow and StatsBand

**Files:**
- Create: `src/components/StepsRow.astro`, `src/components/StatsBand.astro`
- Modify: `src/layouts/Home.astro`, `tests/home.test.ts`

**Interfaces:**
- Produces: `StepsRow` props `{ title: string; items: { title: string; text: string }[] }`, default slot after the list. `StatsBand` props `{ items: { value: string; label: string }[] }`.

- [ ] **Step 1: Add failing tests**: `steps render as an ordered list in both locales` (heading "Three simple steps" in en, the Chinese title in zh, an `<ol` with exactly 3 `<li`); `stats band shows the three figures` (en: "30+", "1,200+", "15+" with their labels).
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement `StepsRow.astro`**: centered `<h2>`, `<ol>` as a CSS grid (`repeat(auto-fit, minmax(14rem, 1fr))`, so 3 or 4 columns wide and 1 on mobile), each item a centered card on `--color-surface` with a numbered circle (CSS counter, `--color-primary` background, `--color-on-primary` text), bold title, small muted text.
- [ ] **Step 4: Implement `StatsBand.astro`**: full-width `--color-primary` band, three centered columns with large `--color-on-primary` value over a small bold label; stacked on mobile. Render both in `Home.astro` after `ServiceCards`, steps first.
- [ ] **Step 5: Run `npm test`.** Expected: PASS.

### Task 6: StoryCards and CtaBanner

**Files:**
- Create: `src/components/StoryCards.astro`, `src/components/CtaBanner.astro`
- Modify: `src/layouts/Home.astro`, `tests/home.test.ts`

**Interfaces:**
- Produces: `StoryCards` props `{ title: string; linkLabel: string; linkHref: string; items: { initials; tag; name; quote }[] }`. `CtaBanner` props `{ title; text; button: {label, href}; notes: string }`.

- [ ] **Step 1: Add failing tests**: `stories render both cards with attribution` (en: "Success stories", "All stories", "Daniel M.", "Sarah K.", both initials, both quotes); `closing call to action renders` (en: "Not sure where to start?", the button label, the notes line).
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement `StoryCards.astro`**: white section; heading left with the link right-aligned in `--color-primary`; two white bordered cards side by side (one column on mobile), each with a round `--color-secondary` initials avatar (dark text), small letter-spaced primary tag, bold name line, small muted quote. Link `href` is `localePath(locale, "stories")`, computed by the caller.
- [ ] **Step 4: Implement `CtaBanner.astro`**: `--color-surface` section, centered heading, muted text, primary button, small notes line below. Render both in `Home.astro` after `StatsBand`, stories first; `Footer` (already in `Base`) closes the page.
- [ ] **Step 5: Run `npm test`.** Expected: PASS.

### Task 7: Visual match, final checks, decision record

**Files:**
- Modify: components and `tokens.css` as the comparison requires; `DECISIONS.md`; `tests/home.test.ts`

- [ ] **Step 1: Add final tests to `tests/home.test.ts`**: `home nav has the four README items and no Svenska` (both locales; for zh, the same four slugs under `/MGwC/zh/`); `all internal URLs on home pages are base-aware` (every `href`/`src` starting with `/` starts with `/MGwC/`).
- [ ] **Step 2: Run `npm test`.** Expected: PASS.
- [ ] **Step 3: Visual comparison.** Run `npm run dev`; with the `gstack` browse skill, screenshot `/MGwC/` and `/MGwC/zh/` full-page at 889 px width and compare section by section against `/Users/sr/Projects/MGwC/mockup.webp` (spacing, type sizes, colors, card borders, band heights, footer). Fix differences in the components and `tokens.css`. Then check a mobile width (about 390 px): nav collapses, grids stack, nothing overflows horizontally. Report anything not verified.
- [ ] **Step 4: Add Decision 10 to `DECISIONS.md`**: own components with plain scoped CSS and design tokens in `src/styles/tokens.css`; Tailwind and the AstroWind template rejected because they conflict with the layout, i18n and routing decisions; main nav is the "(nav)" items in `README.md`. Remove "Home page" and "Visual design and styling approach" from Open decisions (keep "Layout set" and "Form backend").
- [ ] **Step 5: Run `npm test`.** Expected: PASS.
