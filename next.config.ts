import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

/** Collect host loopback and LAN IPv4 addresses so Next.js dev assets load over the network. */
function getLocalDevOrigins(): string[] {
  const origins = new Set<string>(["127.0.0.1"]);
  for (const entries of Object.values(networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family === "IPv4" && !entry.internal) {
        origins.add(entry.address);
      }
    }
  }
  return [...origins];
}

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: getLocalDevOrigins(),
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
