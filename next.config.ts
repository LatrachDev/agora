import type { NextConfig } from "next";

// Media files keep stable names, so cache them for a day and revalidate quietly
// in the background. Repeat visits then skip the network entirely.
const mediaCache = [
  {
    key: "Cache-Control",
    value: "public, max-age=86400, stale-while-revalidate=604800",
  },
];

const config: NextConfig = {
  poweredByHeader: false,
  images: { minimumCacheTTL: 2592000 },
  async headers() {
    return ["/images/:path*", "/video/:path*", "/logo/:path*"].map(
      (source) => ({ source, headers: mediaCache }),
    );
  },
};

export default config;
