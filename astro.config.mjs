import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";

export default defineConfig({
  site: "https://srosengren.github.io",
  base: "/MGwC",
  trailingSlash: "always",
  integrations: [preact()],
  i18n: {
    defaultLocale: "en",
    locales: ["en", { path: "zh", codes: ["zh-Hans"] }],
    routing: { prefixDefaultLocale: false },
  },
});
