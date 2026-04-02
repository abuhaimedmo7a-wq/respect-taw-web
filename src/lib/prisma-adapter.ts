import { PrismaLibSql } from "@prisma/adapter-libsql";
import { getLibsqlConfig, isTursoConfigured } from "./database-config";

export function createPrismaAdapter() {
  if (process.env.VERCEL && !isTursoConfigured()) {
    throw new Error("TURSO_DATABASE_URL is required when running the site on Vercel.");
  }

  return new PrismaLibSql(getLibsqlConfig());
}
