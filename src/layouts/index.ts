import Content from "./Content.astro";
import Home from "./Home.astro";
import type { LayoutName } from "./names.ts";

export const LAYOUTS = { content: Content, home: Home } satisfies Record<LayoutName, unknown>;
