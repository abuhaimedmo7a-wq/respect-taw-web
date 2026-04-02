import { PrismaClient } from "@/generated/prisma/client";
import { ensureAppBootstrap } from "@/lib/app-bootstrap";
import { createPrismaAdapter } from "@/lib/prisma-adapter";

declare global {
  var prisma: ReturnType<typeof createPrismaClient> | undefined;
}

function createBasePrismaClient() {
  return new PrismaClient({
    adapter: createPrismaAdapter(),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

function createPrismaClient() {
  const prisma = createBasePrismaClient();

  return prisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          await ensureAppBootstrap();
          return query(args);
        },
      },
    },
  });
}

export const prisma = global.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
