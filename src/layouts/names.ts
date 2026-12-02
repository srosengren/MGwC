export const LAYOUT_NAMES = ["content", "home", "list", "stories"] as const;
export type LayoutName = (typeof LAYOUT_NAMES)[number];
