import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Crypto APIs and in-memory migration state need a classic dynamic Node server.
  cacheComponents: false,
  // Native SoftHSM binding — keep out of the Turbopack graph for API routes.
  serverExternalPackages: ["pkcs11js"],
  // Allow both loopback hostnames during local/cloud preview.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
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
