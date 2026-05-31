import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["financialmodelingprep.com"],
  },
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000"],
    },
  },
};

export default nextConfig;
