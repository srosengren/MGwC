export const LAYOUT_NAMES = ["content", "home"] as const;
export type LayoutName = (typeof LAYOUT_NAMES)[number];
