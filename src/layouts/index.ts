import Content from "./Content.astro";
import Home from "./Home.astro";
import List from "./List.astro";
import Stories from "./Stories.astro";
import type { LayoutName } from "./names.ts";

export const LAYOUTS = { content: Content, home: Home, list: List, stories: Stories } satisfies Record<LayoutName, unknown>;
