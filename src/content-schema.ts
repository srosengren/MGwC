import { z } from "astro/zod";
import { LAYOUT_NAMES } from "./layouts/names.ts";
import {
  CHANNEL_IDS,
  FOR_WHOM_IDS,
  LANGUAGE_IDS,
  NEED_IDS,
  RECORDS_IDS,
  STAGE_IDS,
} from "./wizard/flow.ts";

const image = z.object({ src: z.string().min(1), alt: z.string().min(1) });
const cta = z.object({ label: z.string(), slug: z.string() });

const resource = z.object({
  eyebrow: z.string(),
  title: z.string(),
  text: z.string(),
  linkLabel: z.string(),
  slug: z.string(),
});

function coversEach<const T extends readonly string[]>(ids: T) {
  return [
    (items: { id: string }[]) => new Set(items.map((i) => i.id)).size === ids.length,
    { message: `must list each of: ${ids.join(", ")}` },
  ] as const;
}

function choices<const T extends readonly [string, ...string[]]>(ids: T) {
  return z.array(z.object({ id: z.enum(ids), label: z.string() })).refine(...coversEach(ids));
}

const wizard = z.object({
  title: z.string(),
  intro: z.string(),
  progress: z.string(),
  back: z.string(),
  restart: z.string(),
  needQuestion: z.string(),
  needs: z
    .array(z.object({ id: z.enum(NEED_IDS), label: z.string(), hint: z.string() }))
    .refine(...coversEach(NEED_IDS)),
  stageQuestion: z.string(),
  stages: z
    .array(z.object({ id: z.enum(STAGE_IDS), label: z.string(), next: z.string() }))
    .refine(...coversEach(STAGE_IDS)),
  urgent: z.object({ title: z.string(), text: z.string() }),
  result: z.object({
    title: z.string(),
    nextLabel: z.string(),
    treatmentLink: z.string(),
    browseLink: z.string(),
    storiesLink: z.string(),
    faqLink: z.string(),
    cta: z.string(),
    ctaNote: z.string(),
  }),
  contact: z.object({
    title: z.string(),
    mockNote: z.string(),
    required: z.string(),
    forWhom: z.object({ label: z.string(), options: choices(FOR_WHOM_IDS) }),
    name: z.string(),
    channel: z.object({ label: z.string(), options: choices(CHANNEL_IDS) }),
    handle: z.string(),
    country: z.object({ label: z.string(), placeholder: z.string(), livesInChina: z.string() }),
    language: z.object({ label: z.string(), options: choices(LANGUAGE_IDS) }),
    records: z.object({ label: z.string(), options: choices(RECORDS_IDS) }),
    notes: z.object({ label: z.string(), hint: z.string() }),
    consent: z.string(),
    submit: z.string(),
  }),
  done: z.object({ title: z.string(), text: z.string(), mockNote: z.string() }),
});

const hero = z
  .object({
    eyebrow: z.string(),
    title: z.string(),
    highlight: z.string(),
    text: z.string(),
    background: z.string().min(1),
    wizard,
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
  steps: z.object({
    title: z.string(),
    items: z
      .array(
        z.object({
          phase: z.string(),
          title: z.string(),
          bullets: z.array(z.string()).min(1).max(3),
        }),
      )
      .length(4),
  }),
  stats: z.object({
    items: z.array(z.object({ value: z.string(), label: z.string() })).length(3),
  }),
  resources: z.object({
    title: z.string(),
    video: resource.extend({ image, caption: z.string() }),
    story: resource.omit({ text: true }).extend({
      quotes: z.array(z.object({ tag: z.string(), text: z.string(), caption: z.string() })).min(1).max(2),
    }),
    faq: resource.extend({ questions: z.array(z.string()).min(2).max(4) }),
  }),
  cta: z.object({ title: z.string(), text: z.string(), button: z.string(), notes: z.string() }),
});

const list = z.object({
  items: z.array(z.object({ title: z.string(), text: z.string(), slug: z.string() })).min(1),
});

const storyItem = z
  .object({
    tag: z.string(),
    title: z.string(),
    meta: z.string().optional(),
    image: image.optional(),
    quote: z.string().optional(),
    qa: z.array(z.object({ question: z.string(), answer: z.string() })).min(1).optional(),
  })
  .refine((item) => item.quote !== undefined || item.qa !== undefined, {
    message: "a story needs a `quote` or `qa`",
    path: ["quote"],
  });

const stories = z.object({
  sections: z
    .array(z.object({ title: z.string(), intro: z.string().optional(), items: z.array(storyItem).min(1) }))
    .min(1),
});

export const pageSchema = z
  .object({
    title: z.string(),
    description: z.string(),
    layout: z.enum(LAYOUT_NAMES),
    home: home.optional(),
    list: list.optional(),
    stories: stories.optional(),
  })
  .refine((page) => page.layout !== "home" || page.home !== undefined, {
    message: 'layout "home" requires a `home` block in the front matter',
    path: ["home"],
  })
  .refine((page) => page.layout !== "list" || page.list !== undefined, {
    message: 'layout "list" requires a `list` block in the front matter',
    path: ["list"],
  })
  .refine((page) => page.layout !== "stories" || page.stories !== undefined, {
    message: 'layout "stories" requires a `stories` block in the front matter',
    path: ["stories"],
  });

export type PageData = z.infer<typeof pageSchema>;
export type ListData = z.infer<typeof list>;
export type StoriesData = z.infer<typeof stories>;
export type HomeData = z.infer<typeof home>;
