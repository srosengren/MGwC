# Home page matching the mockup: design

Supersedes the earlier version of this doc (five blocks, overlaid hero). The scope is now a faithful reproduction of the mockup screenshot.

## Intent
The home page (`/` and `/zh/`) looks exactly like the mockup screenshot the owner supplied, built from reusable, overridable blocks and the palette. Only the main navigation differs: it follows the site structure in `README.md`.

## Goals
- Every section of the screenshot, in order:
  1. Top utility bar: left "7x24 WhatsApp / WeChat / +86 400 800 0000", right "中文 / English" (no Svenska) and "回复不超过 24 小时".
  2. Header: `logo.jpg`, nav, language toggle (EN / 中文), "Get a Free Assessment" button.
  3. Hero (split layout): eyebrow, headline with the colored phrase "we're your guides", paragraph, two buttons, three check-mark badges; rounded photo with shadow on the right, on a pale-blue gradient.
  4. Who we are: team photo left; eyebrow, h2, paragraph, a row of partner-insurer pills and a row of contact pills.
  5. What we do: three cards with top accent border, icon box, title, text.
  6. Three simple steps: three numbered cards.
  7. Stats band (primary background): 30+, 1,200+, 15+ with labels.
  8. Success stories: heading with "All stories" link; two cards with initials avatar, "SPECIALTY · COUNTRY" label, name and title, quote.
  9. Closing call to action: heading, text, button, microcopy line.
  10. Dark footer: brand and tagline, contact column, help column, legal line.
- Main nav follows `README.md`: only the items tagged "(nav)" there: Home, Services, Treatments, Medical Resources (4 items). About Us, Stories and FAQ are not in the main nav.
- Both locales (en, zh); all copy from the screenshot, including phone numbers, is placeholder and is used as is.
- Palette as CSS variables in `src/styles/tokens.css`; blocks are Astro components with props and slots so they can be overridden later.
- Responsive: reference width is the screenshot's (about 890 px); wider screens center a max-width container, narrower screens collapse the nav (CSS-only) and stack columns.

## Non-goals
- Pages other than the home page (nav links are base-aware but may point at pages that don't exist yet).
- Tailwind or any styling dependency; a webfont (Decision 5 asks to avoid large CJK webfonts).
- Real photos or final copy.

## Anti-goals
- Marketing content depending on client JS (Decision 1).
- Hard-coded paths; everything stays base-aware (Decision 7).
- Hex colors outside `tokens.css`.

## Constraints
`DECISIONS.md` and `CLAUDE.md` apply: locale-aware, slugs identical across locales, UI strings in `src/i18n/ui/*.json`, page copy in `src/content/<locale>/`, plain scoped CSS.

## Approaches
1. **Own components, plain CSS (picked earlier, still applies).** Fits `DECISIONS.md`; override by editing a file.
2. Tailwind plus ported AstroWind widgets: rejected; adds a dependency and the mockup is custom anyway.
3. Merge the whole AstroWind template: rejected; conflicts with routing, i18n and layouts.

## Design
**Tokens** (`src/styles/tokens.css`):

| Variable | Value | Use |
|---|---|---|
| `--color-primary` | `#3B77AD` | buttons, stats band, step numbers, accents in headings |
| `--color-secondary` | `#5B9BD5` | avatars, borders, hero gradient |
| `--color-accent` | `#8DBF9F` | check marks, small details |
| `--color-surface` | `#E3EEF9` | hero gradient and tinted sections |
| `--color-surface-subtle` | `#F4F8FB` | alternating section backgrounds |
| `--color-text` | `#14263A` (my call) | body text, footer background |

White text only on `primary` (about 4.7:1); `secondary` and `accent` carry dark text.

**Blocks** (`src/components/`): `TopBar`, `Header`, `Hero`, `IntroSplit` (team photo + text + pill rows), `ServiceCards`, `StepsRow`, `StatsBand`, `StoryCards`, `CtaBanner`, `Footer`. Each takes props plus a default slot.

**Override model:** a page swaps a block by using a different component in its layout; new page types add a layout in `src/layouts/` and register it in `names.ts`. Palette changes touch only `tokens.css`.

**Home page content:** `src/content/<locale>/index.md` with `layout: home`; section data in front matter, validated by a Zod schema (steps and stats counts, required image alt). Top bar, nav labels, footer text and button labels live in `src/i18n/ui/*.json`.

**Images:** low-res crops from the screenshot, saved under `public/images/` (hero photo, team photo). Card icons are simple placeholder glyphs, as in the screenshot.

**Tests:** existing build tests stay green; the home page builds in both locales, has no `<script`, every `<img>` has alt, every internal URL is base-aware, the home URL is `/MGwC/` and `/MGwC/zh/`.

## Calls I made (change any)
- Hero is the screenshot's split layout (text left, photo right), not text overlaid on a full-width photo as in your first message.
- Logo is `logo.jpg` (owner's instruction), copied to `public/images/`.
- Main nav is the four "(nav)" items from `README.md` (owner's instruction; the screenshot's seven items are not used).
- Top bar language list is English and Simplified Chinese only (owner's instruction).
- System font stack (owner confirmed), so type will differ slightly from the screenshot's font.
- Source image is `mockup.webp` in the repo root.
- Text color `#14263A`; plain scoped CSS; add a `DECISIONS.md` entry for the styling approach.
- Chinese copy is placeholder text for native review.

## Left to the builder
Exact spacing, breakpoints, prop names, icon glyphs, CSS-only mobile nav mechanism.
