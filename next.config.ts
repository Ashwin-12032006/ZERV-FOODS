import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: false,
  distDir: "build",
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
