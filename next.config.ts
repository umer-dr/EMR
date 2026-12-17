import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "bcryptjs"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "astronautsolutions.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
