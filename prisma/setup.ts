import "dotenv/config";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient, type Client } from "@libsql/client";
import { getLibsqlConfig } from "../src/lib/database-config";

const schemaStatements = [
  `
    CREATE TABLE IF NOT EXISTS "User" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "username" TEXT NOT NULL,
      "passwordHash" TEXT NOT NULL,
      "role" TEXT NOT NULL DEFAULT 'USER',
      "status" TEXT NOT NULL DEFAULT 'ACTIVE',
      "canManageSettings" BOOLEAN NOT NULL DEFAULT false,
      "canManageRules" BOOLEAN NOT NULL DEFAULT false,
      "canManageStreamers" BOOLEAN NOT NULL DEFAULT false,
      "canManageUsers" BOOLEAN NOT NULL DEFAULT false,
      "canManageServer" BOOLEAN NOT NULL DEFAULT false,
      "canUploadMedia" BOOLEAN NOT NULL DEFAULT false,
      "avatarUrl" TEXT,
      "bio" TEXT,
      "mustChangePassword" BOOLEAN NOT NULL DEFAULT false,
      "lastLoginAt" DATETIME,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )
  `,
  `
    CREATE TABLE IF NOT EXISTS "SiteSetting" (
      "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'site',
      "serverName" TEXT NOT NULL,
      "brandArabic" TEXT NOT NULL,
      "heroBadge" TEXT NOT NULL,
      "heroTitle" TEXT NOT NULL,
      "heroDescription" TEXT NOT NULL,
      "welcomeTitle" TEXT NOT NULL,
      "welcomeDescription" TEXT NOT NULL,
      "footerDescription" TEXT NOT NULL,
      "discordUrl" TEXT,
      "rulesNotice" TEXT NOT NULL,
      "isServerOnline" BOOLEAN NOT NULL DEFAULT true,
      "playersOnline" INTEGER NOT NULL DEFAULT 0,
      "maxPlayers" INTEGER NOT NULL DEFAULT 128,
      "serverStatusTitle" TEXT NOT NULL DEFAULT 'Server Status',
      "serverStatusBody" TEXT NOT NULL DEFAULT 'Update the server status from the dashboard.',
      "serverIp" TEXT,
      "connectUrl" TEXT,
      "serverInfoTitle" TEXT NOT NULL DEFAULT 'Server Information',
      "serverInfoDescription" TEXT NOT NULL DEFAULT 'A structured view of the main server information.',
      "serverExtraActionLabel" TEXT,
      "serverExtraActionUrl" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )
  `,
  `
    CREATE TABLE IF NOT EXISTS "Rule" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "title" TEXT NOT NULL,
      "content" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )
  `,
  `
    CREATE TABLE IF NOT EXISTS "Streamer" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "name" TEXT NOT NULL,
      "channelUrl" TEXT NOT NULL,
      "imageUrl" TEXT,
      "description" TEXT NOT NULL,
      "isActive" BOOLEAN NOT NULL DEFAULT true,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )
  `,
  `
    CREATE TABLE IF NOT EXISTS "ServerInfoItem" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "title" TEXT NOT NULL,
      "value" TEXT NOT NULL,
      "note" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )
  `,
  `CREATE UNIQUE INDEX IF NOT EXISTS "User_username_key" ON "User"("username")`,
];

const columnStatements = [
  [`User`, `canManageSettings`, `ALTER TABLE "User" ADD COLUMN "canManageSettings" BOOLEAN NOT NULL DEFAULT false`],
  [`User`, `canManageRules`, `ALTER TABLE "User" ADD COLUMN "canManageRules" BOOLEAN NOT NULL DEFAULT false`],
  [`User`, `canManageStreamers`, `ALTER TABLE "User" ADD COLUMN "canManageStreamers" BOOLEAN NOT NULL DEFAULT false`],
  [`User`, `canManageUsers`, `ALTER TABLE "User" ADD COLUMN "canManageUsers" BOOLEAN NOT NULL DEFAULT false`],
  [`User`, `canManageServer`, `ALTER TABLE "User" ADD COLUMN "canManageServer" BOOLEAN NOT NULL DEFAULT false`],
  [`User`, `canUploadMedia`, `ALTER TABLE "User" ADD COLUMN "canUploadMedia" BOOLEAN NOT NULL DEFAULT false`],
  [`SiteSetting`, `isServerOnline`, `ALTER TABLE "SiteSetting" ADD COLUMN "isServerOnline" BOOLEAN NOT NULL DEFAULT true`],
  [`SiteSetting`, `playersOnline`, `ALTER TABLE "SiteSetting" ADD COLUMN "playersOnline" INTEGER NOT NULL DEFAULT 0`],
  [`SiteSetting`, `maxPlayers`, `ALTER TABLE "SiteSetting" ADD COLUMN "maxPlayers" INTEGER NOT NULL DEFAULT 128`],
  [`SiteSetting`, `serverStatusTitle`, `ALTER TABLE "SiteSetting" ADD COLUMN "serverStatusTitle" TEXT NOT NULL DEFAULT 'Server Status'`],
  [`SiteSetting`, `serverStatusBody`, `ALTER TABLE "SiteSetting" ADD COLUMN "serverStatusBody" TEXT NOT NULL DEFAULT 'Update the server status from the dashboard.'`],
  [`SiteSetting`, `serverIp`, `ALTER TABLE "SiteSetting" ADD COLUMN "serverIp" TEXT`],
  [`SiteSetting`, `connectUrl`, `ALTER TABLE "SiteSetting" ADD COLUMN "connectUrl" TEXT`],
  [`SiteSetting`, `serverInfoTitle`, `ALTER TABLE "SiteSetting" ADD COLUMN "serverInfoTitle" TEXT NOT NULL DEFAULT 'Server Information'`],
  [`SiteSetting`, `serverInfoDescription`, `ALTER TABLE "SiteSetting" ADD COLUMN "serverInfoDescription" TEXT NOT NULL DEFAULT 'A structured view of the main server information.'`],
  [`SiteSetting`, `serverExtraActionLabel`, `ALTER TABLE "SiteSetting" ADD COLUMN "serverExtraActionLabel" TEXT`],
  [`SiteSetting`, `serverExtraActionUrl`, `ALTER TABLE "SiteSetting" ADD COLUMN "serverExtraActionUrl" TEXT`],
] as const;

async function ensureColumn(client: Client, tableName: string, columnName: string, statement: string) {
  const columns = await client.execute(`PRAGMA table_info("${tableName}")`);
  const hasColumn = columns.rows.some((column) => String((column as Record<string, unknown>).name) === columnName);

  if (!hasColumn) {
    await client.execute(statement);
  }
}

export async function ensureDatabaseSchema() {
  const client = createClient(getLibsqlConfig());

  try {
    await client.batch(schemaStatements, "write");

    for (const [tableName, columnName, statement] of columnStatements) {
      await ensureColumn(client, tableName, columnName, statement);
    }
  } finally {
    client.close();
  }
}

const directRunTarget = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : null;

if (directRunTarget === import.meta.url) {
  ensureDatabaseSchema().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
