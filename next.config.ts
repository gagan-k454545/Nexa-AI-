import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    // Allow local network devices to access the dev server
    allowedDevOrigins: ["*"],
  },
};

export default nextConfig;
