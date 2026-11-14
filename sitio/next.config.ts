import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // "eventos" was replaced by "noticias"; keep old links working.
  async redirects() {
    return [
      { source: "/eventos", destination: "/noticias", permanent: true },
      { source: "/:locale(en|wl)/eventos", destination: "/:locale/noticias", permanent: true },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);

import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
