import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: false,
  output: "export",
  distDir: "build",
  images: {
    unoptimized: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
