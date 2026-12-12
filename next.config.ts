import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev is served through a Cloudflare quick tunnel; Next blocks cross-origin
  // dev asset requests unless the tunnel host is named here.
  allowedDevOrigins: ["*.trycloudflare.com"],
  images: {
    // Staff paste photo URLs from any host (supplier sites, Google Photos,
    // random CDNs). The optimiser rejects unknown hosts at render time, so
    // serve the URLs as-is instead of maintaining an allowlist.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "storage.googleapis.com" },
      { protocol: "http", hostname: "127.0.0.1", port: "9199" },
      { protocol: "http", hostname: "localhost", port: "9199" },
    ],
  },
};

export default nextConfig;
