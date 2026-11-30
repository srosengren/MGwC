import { getCollection } from "astro:content";
import { DEFAULT_LOCALE, LOCALES } from "./locales.ts";
import { parseEntryId, resolvePage, slugsToGenerate } from "./pages.ts";

export async function getStaticPathsFor() {
  const entries = await getCollection("pages");
  const pages = entries.map((entry) => parseEntryId(entry.id));

  return LOCALES.flatMap((locale) =>
    slugsToGenerate(pages, locale).map((slug) => {
      const resolution = resolvePage(pages, locale, slug);
      const entry = entries.find((e) => e.id === `${locale}/${slug}`);
      return {
        params: { path: locale === DEFAULT_LOCALE ? slug : `${locale}/${slug}` },
        props: { locale, slug, resolution, entry },
      };
    }),
  );
}
