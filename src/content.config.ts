import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { pageSchema } from "./content-schema.ts";

const pages = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content",
    // Astro's default id drops a trailing "/index", which would turn en/index.md into "en".
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: pageSchema,
});

export const collections = { pages };
