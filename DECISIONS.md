# Decisions

Architecture decisions for the MGwC marketing site. Newest at the bottom. Change a decision by adding a new entry that supersedes the old one, not by editing history.

---

## 1. Static site on GitHub Pages

**Status:** accepted (2026-11-30)

The site is a marketing site of ~30 pages per language, hosted on GitHub Pages. Pages are pre-rendered to HTML at build time. Per-request server rendering is not needed: pre-rendered HTML gives search engines everything without running JavaScript.

**Anti-goal:** no marketing content (copy, headings, images) may depend on client-side JavaScript to appear.

**Revisit if:** we need personalisation, A/B testing, or server-side auth. That is a hosting change (Vercel, Netlify, etc.), not a framework change.

## 2. Astro as the site framework

**Status:** accepted (2026-11-30)

Astro renders everything to static HTML and ships zero client JS unless a component opts in with a `client:*` directive. Content lives in Markdown with YAML front matter, separate from layout templates.

**Rejected:**
- **Jekyll:** the i18n plugins don't run in GitHub Pages' safe mode.
- **Hugo:** best built-in i18n, but no component model. Forms would be vanilla JS or third-party embeds.

## 3. Preact for interactive islands

**Status:** accepted (2026-11-30)

Forms and contact wizards are Preact components (`@astrojs/preact`), hydrated only where used. Preact is about 3KB and uses React's JSX and hooks API, so it's familiar and keeps the bundle small. Marketing content never goes inside an island.

**Trade-off:** some React-only libraries won't work. Acceptable, since the forms are written in-house.

## 4. Content/layout separation via front matter

**Status:** accepted (2026-11-30)

Copy and metadata live in Markdown with YAML front matter under `src/content/<locale>/`. Layout templates live in `src/layouts/`. A page picks its layout with a `layout` front matter key. All locale variants of a page use the same layout key.

The set of layouts is not decided yet. It will come from the page list, which is being worked out separately. Start with a minimal set and add as needed.

## 5. Route-based localization with an implicit default locale

**Status:** accepted (2026-11-30)

One domain, locale in the URL path. English is the default and has no prefix; other locales are prefixed.

| URL | Locale |
|-----|--------|
| `/about-us` | English (default) |
| `/zh/about-us` | Simplified Chinese |

- Launch locales: `en` (default) and Simplified Chinese (not country-specific).
- Astro config: `defaultLocale: "en"`, `prefixDefaultLocale: false`.
- URL prefix is `zh`. The HTML `lang` attribute and hreflang value is `zh-Hans`.
- **Slugs are identical across locales** (`/zh/about-us`, not a translated slug). This keeps the language switcher and the fallback logic trivial.
- Shared UI strings (nav, buttons, form labels, errors) live in per-locale JSON under `src/i18n/`, with English as the fallback for missing keys.
- The Chinese font stack needs a Simplified Chinese system-font fallback. Avoid shipping a large CJK webfont.

## 6. Untranslated pages fall back to English by redirect

**Status:** accepted (2026-11-30). Mechanism to be verified by the builder against the installed Astro version.

If `/zh/<slug>` has no Chinese content, it redirects to `/<slug>`. We chose redirect over rewrite so English content never lives at a `/zh/` URL, since duplicate content hurts SEO.

Consequences:
- The language switcher only links to translations that exist.
- hreflang alternates and the sitemap only list translations that exist.

## 7. Hosted at rosengren.me/mgwc, with base-aware links

**Status:** accepted (2026-11-30). Expected to change when the site gets its own domain.

Astro config: `site: "https://srosengren.github.io"`, `base: "/MGwC"` (must match the GitHub repo name exactly — GitHub Pages is case-sensitive on the path). All internal links and asset URLs must go through base-aware helpers, never hard-coded absolute paths, so moving to a dedicated domain later is a config-only change (`site`, `base: "/"`).

**To move to a custom domain:** set the domain in GitHub Pages settings, change `site` to the new domain and `base` to `"/"` in `astro.config.mjs`, update `tests/build.test.ts` assertions to match, and add a superseding entry here.

## 8. Deploy with GitHub Actions direct publish

**Status:** accepted (2026-11-30)

A workflow builds with `astro build` on push to `main` and deploys with `actions/upload-pages-artifact` + `actions/deploy-pages`. No `gh-pages` branch.

## 9. Canonical URLs end with a trailing slash

**Status:** accepted (2026-11-30)

Astro config: `trailingSlash: "always"` with the default directory build format. `/about-us/` is built as `about-us/index.html`, which GitHub Pages serves at the slash URL (and redirects the slashless URL to it). Canonical links, hreflang alternates and internal links all use the slash form; the URL examples above omit it for readability.

## 10. Own components with plain scoped CSS and design tokens

**Status:** accepted (2026-11-30)

The visual layer is a small set of our own Astro components in `src/components/` (`TopBar`, `Header`, `Hero`, `IntroSplit`, `ServiceCards`, `StepsRow`, `StatsBand`, `StoryCards`, `CtaBanner`, `Footer`) using plain scoped CSS. Colors, shadows, radii and fonts are CSS custom properties in `src/styles/tokens.css`, with the brand palette `#3B77AD #5B9BD5 #8DBF9F #E3EEF9 #F4F8FB`. Components and layouts contain no hex colors (a test enforces it). The font is the system stack, with Simplified Chinese fallbacks (Decision 5).

The home page is the `home` layout. Its content lives in the `home:` block of `src/content/<locale>/index.md`, validated by `src/content-schema.ts`. The home slug `index` maps to the locale root (`/` and `/zh/`). To override a block later, edit its component or swap it in `src/layouts/Home.astro`.

The main navigation is the "(nav)" items in `README.md`: Home, Services, Treatments, Medical Resources. Pages tagged otherwise there (About Us, Stories, FAQ) are not in the main nav.

**Rejected:**
- **Tailwind and the AstroWind template:** they bring their own layout, i18n and routing conventions, which conflict with Decisions 4, 5 and 6, and add a build dependency we don't need for ~10 blocks.

**Trade-off:** we maintain the components ourselves. Acceptable at this size.

## 11. Page set and layouts for the README structure

**Status:** accepted (2026-12-02)

Only the items the README marks `_(page)_` get their own page. Every other README bullet is a section inside its parent page. The pages are `about-us`, `services`, `treatments`, `treatments/<diagnostics|health-check-ups|surgery|cancer-care|specialist-clinics|traditional-chinese-medicine|clinical-trials>`, `medical-resources`, `stories` and `faq`, in both locales. A test (`tests/content.test.ts`) enforces that both locales have the same slugs and layouts.

Layouts: `home`, `content` (Markdown prose; the front matter `description` is shown as the lead paragraph) and `list` (the `treatments` page: intro prose plus a card per `list.items` entry, validated by `src/content-schema.ts`). Prose pages contain no Markdown links, because those would bypass `localePath()`; links go through layouts or front matter slugs.

All copy, prices, names, addresses and phone numbers on these pages are mockup content for native review, including the hospitals, doctors and patient stories.

## 12. Design docs and plans are not committed; outcomes go in this file

**Status:** accepted (2026-12-02)

Specs and plans produced while working with Claude (`docs/superpowers/`) are scratch material and are git-ignored, as are `.claude/worktrees/` and other local tool state. Anything from them that should outlive the work is recorded here as a decision. The home page design and plan (palette, block set, override model, mockup-derived content, `README.md` nav) are already captured in Decisions 10 and 11, so nothing else was carried over.

**Home page notes from the dropped design doc:** blocks take props plus a default slot, and a page swaps a block by using a different component in its layout. The text color is `#14263A` (token `--color-text`). White text is used only on `--color-primary` (about 4.7:1 contrast); `secondary` and `accent` carry dark text. Hero is a split layout (text left, photo right). Chinese copy is placeholder text for native review.

## 13. Patient journey as a four-phase "How it works" block

**Status:** accepted (2026-12-02)

The home page's "Three simple steps" is replaced by a four-phase patient journey (Reach out, Get ready, In China, Back home), each with a headline and at most 3 short bullets. It sits directly under the hero, before the "who we are" block. Content lives in `home.steps` (exactly 4 items: `phase`, `title`, `bullets`), validated by `src/content-schema.ts`.

Phrasing rules: no timings (they differ per treatment and we have no data), and nothing that promises ongoing follow-up care. "Back home" is anchored on translated records and a hand-over summary a doctor in the patient's home country can use.

**Payment (provisional, wording only):** deposit plus flights and hotel before travel; our fee settled in full after services conclude; medical fees go directly to the hospital, never through us. The copy states this, so revise it if the payment model changes.

## 14. Home page: services block removed, "Still deciding?" resource columns added

**Status:** accepted (2026-12-02). Supersedes the block list in Decision 10 and the "Success stories" block on the home page.

The home page no longer has the "What we do" services block (the `services` page covers it), and `ServiceCards` is deleted. The home block order is now: hero, How it works (Decision 13), resource columns, who we are, stats, closing call to action.

The resource columns are three cards under "Still deciding? Start here.", each answering a worry rather than naming a content type: **Video** ("See it before you go"), **Case story** ("Patients like you") and **FAQ** ("Straight answers", with real questions listed). Content lives in `home.resources` as named keys `video`, `story` and `faq`, validated by `src/content-schema.ts`.

- The video card is a mockup: there are no videos yet. It uses `images/hero.jpg` with a play icon and links to the `stories` page (doctor interviews). The thumbnail links out and nothing is embedded, so it needs no JavaScript and no third-party player. YouTube and Vimeo are blocked in mainland China, so the Chinese locale will need Bilibili, Tencent Video or self-hosting once real videos exist.
- The old "Success stories" block was dropped to avoid repeating the case-story card. It is an experiment: `StoryCards.astro` is kept so it can be brought back by re-adding `home.stories` to the schema and layout.

## 15. Stories in the main nav; stock photos on Medical Resources and Stories

**Status:** accepted (2026-12-02). Supersedes the nav sentence in Decision 10 and the "no images" assumption in Decision 11.

**Nav:** the main navigation is now Home, Services, Treatments, Medical Resources, Stories (README tags Stories `_(nav)_`). About Us and FAQ stay out of the nav.

**Photos:** Medical Resources and Stories use free stock photos (Pexels licence, no attribution required) in `public/images/stock/`, cropped to 16:9, 800 px wide and under 50 KB each. They are illustrative only: none show the hospitals, doctors or patients named on the pages, so alt text describes the scene and never names a person or hospital. Swap them for real photography when we have it, and never caption a stock photo with a real name.

**How images reach prose pages:** write standard Markdown `![alt](/images/stock/x.jpg)`. `src/plugins/base-images.mjs` (a Sätteri hast plugin, the Astro 7 Markdown processor) prefixes the site base and adds `loading="lazy"`, so images stay base-aware without a layout change. Links in prose are still banned (Decision 11). `.prose img` in `global.css` sets the 16:7 crop.

**Page structure:** Medical Resources now reads Healthcare in China, Hospitals, Doctors, News and research (context first, then names). Stories groups patient stories by treatment type (Cardiology, Oncology, Orthopedics, Dentistry), each with a photo; country moved into the caption. The home "Patients like you" card shows two quotes (`home.resources.story.quotes`, 1 to 2).

## 16. Stories page as image + story cards; no shadow on prose photos

**Status:** accepted (2026-12-02). Supersedes the Stories page structure in Decision 15 (photos inside Markdown prose) and the `.prose img` shadow.

**Prose photos are flat:** `.prose img` (Medical Resources) has no drop shadow; it only keeps the 16:7 crop and rounded corners. The shadow stays on the home page.

**Stories is a `stories` layout** (`src/layouts/Stories.astro`, front matter block `stories.sections[].items[]`), not Markdown prose. Each story is one card holding its photo and its text: tag (treatment or specialty), title, optional meta, then a `quote` or a Q&A list (`qa`). A card without `image` is text-only (partner interviews). Marketing copy lives in front matter, as with `list` (Decision 11).

**Layout:** the intro stays in the narrow container, the cards use the full-width container, like Treatments. Below 700 px a card stacks (photo on top). From 700 px the photo sits beside the text and alternates left/right down the page. From 1100 px the cards go two per row and alternate as a checkerboard, so neighbours never repeat a side.

**Photos:** the four treatment photos and two doctor portraits (`doctor-male-portrait.jpg`, `doctor-female-portrait.jpg`, 4:5, 640 px wide) are Pexels stock, illustrative only. The doctor cards are mockup content with placeholder names, so the portraits sit next to those names for now; replace both with real doctors and real portraits before launch, and keep alt text generic until then.

---

## Open decisions

- **Form backend:** deferred. Islands should isolate submission behind a single function so the backend can be chosen later. Netlify Forms is incompatible with GitHub Pages and is ruled out.
