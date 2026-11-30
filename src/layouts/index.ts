import Content from "./Content.astro";
import type { LayoutName } from "./names.ts";

export const LAYOUTS = { content: Content } satisfies Record<LayoutName, unknown>;
