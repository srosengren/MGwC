import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { LAYOUT_NAMES } from "./layouts/names.ts";

const pages = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    layout: z.enum(LAYOUT_NAMES),
  }),
});

export const collections = { pages };
