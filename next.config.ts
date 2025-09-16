import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
  experimental: {
    // cacheComponents: true,
    useCache: true,
  },
  logging: {
    incomingRequests: true,
  },
};

export default nextConfig;
