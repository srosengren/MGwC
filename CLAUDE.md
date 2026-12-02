# MGwC marketing site

Static, localized marketing site built with Astro (+ Preact for small interactive islands), hosted on GitHub Pages.

## Read `DECISIONS.md` first

`DECISIONS.md` is the reference for how the site is meant to function. Read it before changing routing, i18n, layouts, hosting, or deployment. Change a decision by adding a new entry that supersedes the old one, not by editing history.

## Commands

- `npm run dev`: dev server
- `npm run build`: static build to `dist/`
- `npm test`: builds, then runs unit tests and build-output tests (`tests/*.test.ts`)

## Working rules

- Internal links and asset URLs must be base-aware (`localePath()` from `src/i18n/locales.ts`, `import.meta.env.BASE_URL`). Never hard-code `/about-us`.
- Slugs are identical across locales. New locale content goes in `src/content/<locale>/`.
- A page picks its layout with the `layout` front matter key; add new layouts in `src/layouts/` and register the name in `src/layouts/names.ts`.
- Marketing copy never goes inside a Preact island; islands are for forms and wizards only.
- Shared UI strings go in `src/i18n/ui/*.json`; English is the fallback for missing keys.
- Colors, shadows, radii and fonts come from `var(--...)` tokens in `src/styles/tokens.css`. No hex colors in components or layouts (a test enforces it).
- Don't commit unless asked.
