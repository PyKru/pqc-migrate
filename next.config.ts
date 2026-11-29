import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Crypto APIs and in-memory migration state need a classic dynamic Node server.
  cacheComponents: false,
  turbopack: {
    resolveAlias: {
      "@core": path.resolve(__dirname, "core"),
      "@migration": path.resolve(__dirname, "migration"),
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
