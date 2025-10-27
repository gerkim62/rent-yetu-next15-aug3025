import type { NextConfig } from "next";
// @ts-expect-error no types available 
import { PrismaPlugin } from "@prisma/nextjs-monorepo-workaround-plugin";

const nextConfig: NextConfig = {
  typedRoutes: true,
  experimental: {
    cacheComponents: true,
    useCache: true,
    authInterrupts: true,
    turbopackFileSystemCacheForDev: true
  },
  logging: {
    incomingRequests: true,
  },
  turbopack: {},
  // Ensure Prisma engines and schema are available in server bundle/build
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.plugins = [...config.plugins, new PrismaPlugin()];
    }
    return config;
  },
};

export default nextConfig;
