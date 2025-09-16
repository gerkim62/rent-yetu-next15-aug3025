import { PrismaClient } from "@/prisma.gen/client";

declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma =
  globalThis.prisma ||
  new PrismaClient({
    log: ["warn", "error", "info"],
  });

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;
