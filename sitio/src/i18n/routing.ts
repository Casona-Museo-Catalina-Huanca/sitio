import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["es", "wl", "en" ],
  defaultLocale: "es",
  localePrefix: "as-needed",
});
