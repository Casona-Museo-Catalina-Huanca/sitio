import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["es", "wl", "en" ],
  defaultLocale: "es",
  localePrefix: "as-needed",
  // Unprefixed URLs are always Spanish. Detection relies on the NEXT_LOCALE cookie, which browsers
  // block inside the Studio's cross-site Presentation iframe, so Spanish couldn't be selected there.
  localeDetection: false,
});
