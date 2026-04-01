import "dotenv/config";
import path from "node:path";
import { defineConfig } from "prisma/config";

const runtimeDatabaseUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";

function normalizeSqliteUrlForPrismaCli(databaseUrl: string) {
  if (!databaseUrl.startsWith("file:")) {
    return databaseUrl;
  }

  const filePath = databaseUrl.replace(/^file:/, "");

  if (path.isAbsolute(filePath)) {
    return databaseUrl;
  }

  const absolutePath = path.resolve(process.cwd(), filePath);
  const schemaDirectory = path.resolve(process.cwd(), "prisma");
  const relativePath = path.relative(schemaDirectory, absolutePath).replace(/\\/g, "/");

  return `file:${relativePath.startsWith(".") ? relativePath : `./${relativePath}`}`;
}

export default defineConfig({
  schema: "./prisma/schema.prisma",
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Prisma CLI resolves SQLite file paths relative to the schema directory.
    url: normalizeSqliteUrlForPrismaCli(runtimeDatabaseUrl),
  },
});
