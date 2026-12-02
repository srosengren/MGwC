import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import { satteri } from "@astrojs/markdown-satteri";
import baseImages from "./src/plugins/base-images.mjs";

export default defineConfig({
  site: "https://srosengren.github.io",
  base: "/MGwC",
  trailingSlash: "always",
  integrations: [preact()],
  markdown: { processor: satteri({ hastPlugins: [baseImages({ base: "/MGwC" })] }) },
  i18n: {
    defaultLocale: "en",
    locales: ["en", { path: "zh", codes: ["zh-Hans"] }],
    routing: { prefixDefaultLocale: false },
  },
});
