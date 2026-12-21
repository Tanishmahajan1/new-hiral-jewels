import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Node packages external so Netlify can inject Blobs context at runtime.
  serverExternalPackages: ["@netlify/blobs", "pg"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
