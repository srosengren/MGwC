import { z } from "astro/zod";
import { LAYOUT_NAMES } from "./layouts/names.ts";

const image = z.object({ src: z.string().min(1), alt: z.string().min(1) });
const cta = z.object({ label: z.string(), slug: z.string() });
const card = z.object({ title: z.string(), text: z.string() });

const hero = z
  .object({
    eyebrow: z.string(),
    title: z.string(),
    highlight: z.string(),
    text: z.string(),
    image,
    primaryCta: cta,
    secondaryCta: cta,
    badges: z.array(z.string()).length(3),
  })
  .refine((h) => h.title.includes(h.highlight), {
    message: "hero.highlight must occur in hero.title",
    path: ["highlight"],
  });

const home = z.object({
  hero,
  intro: z.object({
    eyebrow: z.string(),
    title: z.string(),
    text: z.string(),
    image,
    partners: z.object({ label: z.string(), items: z.array(z.string()) }),
    contacts: z.object({ label: z.string(), items: z.array(z.string()) }),
  }),
  services: z.object({ title: z.string(), subtitle: z.string(), items: z.array(card).length(3) }),
  steps: z.object({ title: z.string(), items: z.array(card).min(3).max(4) }),
  stats: z.object({
    items: z.array(z.object({ value: z.string(), label: z.string() })).length(3),
  }),
  stories: z.object({
    title: z.string(),
    linkLabel: z.string(),
    items: z
      .array(
        z.object({ initials: z.string(), tag: z.string(), name: z.string(), quote: z.string() }),
      )
      .min(1)
      .max(2),
  }),
  cta: z.object({ title: z.string(), text: z.string(), button: z.string(), notes: z.string() }),
});

export const pageSchema = z
  .object({
    title: z.string(),
    description: z.string(),
    layout: z.enum(LAYOUT_NAMES),
    home: home.optional(),
  })
  .refine((page) => page.layout !== "home" || page.home !== undefined, {
    message: 'layout "home" requires a `home` block in the front matter',
    path: ["home"],
  });

export type PageData = z.infer<typeof pageSchema>;
export type HomeData = z.infer<typeof home>;
