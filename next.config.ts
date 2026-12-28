import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Firebase Hosting serves the static `out/` export. Cache Components and
  // Partial Prefetching are not supported with `output: "export"`.
  output: "export",
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
