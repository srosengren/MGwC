export default function baseImages({ base }) {
  const prefix = base.replace(/\/$/, "");
  return {
    name: "base-images",
    element: {
      filter: ["img"],
      visit(node, ctx) {
        const src = node.properties?.src;
        if (typeof src === "string" && src.startsWith("/") && !src.startsWith("//") && !src.startsWith(`${prefix}/`)) {
          ctx.setProperty(node, "src", `${prefix}${src}`);
        }
        ctx.setProperty(node, "loading", "lazy");
      },
    },
  };
}
