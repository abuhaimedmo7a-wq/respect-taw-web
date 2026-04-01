import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

function resolveSqliteFilePath(databaseUrl: string) {
  if (!databaseUrl.startsWith("file:")) {
    throw new Error("This setup script currently supports only SQLite file URLs.");
  }

  const filePath = databaseUrl.replace(/^file:/, "");

  if (path.isAbsolute(filePath)) {
    return filePath;
  }

  return path.resolve(process.cwd(), filePath);
}

export function ensureDatabaseSchema() {
  const databaseUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
  const databasePath = resolveSqliteFilePath(databaseUrl);

  fs.mkdirSync(path.dirname(databasePath), { recursive: true });

  const db = new Database(databasePath);

  db.exec(`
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
    );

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
      "serverStatusTitle" TEXT NOT NULL DEFAULT 'حالة السيرفر',
      "serverStatusBody" TEXT NOT NULL DEFAULT 'يتم تحديث حالة السيرفر من لوحة التحكم.',
      "serverIp" TEXT,
      "connectUrl" TEXT,
      "serverInfoTitle" TEXT NOT NULL DEFAULT 'مركز معلومات السيرفر',
      "serverInfoDescription" TEXT NOT NULL DEFAULT 'مرجع سريع يعرض أهم بيانات السيرفر وطريقة الدخول والمعلومات التشغيلية بشكل منظم.',
      "serverExtraActionLabel" TEXT,
      "serverExtraActionUrl" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "Rule" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "title" TEXT NOT NULL,
      "content" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    );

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
    );

    CREATE TABLE IF NOT EXISTS "ServerInfoItem" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "sortOrder" INTEGER NOT NULL DEFAULT 0,
      "title" TEXT NOT NULL,
      "value" TEXT NOT NULL,
      "note" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "User_username_key" ON "User"("username");
  `);

  ensureColumn(db, "User", "canManageSettings", `ALTER TABLE "User" ADD COLUMN "canManageSettings" BOOLEAN NOT NULL DEFAULT false`);
  ensureColumn(db, "User", "canManageRules", `ALTER TABLE "User" ADD COLUMN "canManageRules" BOOLEAN NOT NULL DEFAULT false`);
  ensureColumn(db, "User", "canManageStreamers", `ALTER TABLE "User" ADD COLUMN "canManageStreamers" BOOLEAN NOT NULL DEFAULT false`);
  ensureColumn(db, "User", "canManageUsers", `ALTER TABLE "User" ADD COLUMN "canManageUsers" BOOLEAN NOT NULL DEFAULT false`);
  ensureColumn(db, "User", "canManageServer", `ALTER TABLE "User" ADD COLUMN "canManageServer" BOOLEAN NOT NULL DEFAULT false`);
  ensureColumn(db, "User", "canUploadMedia", `ALTER TABLE "User" ADD COLUMN "canUploadMedia" BOOLEAN NOT NULL DEFAULT false`);

  ensureColumn(db, "SiteSetting", "isServerOnline", `ALTER TABLE "SiteSetting" ADD COLUMN "isServerOnline" BOOLEAN NOT NULL DEFAULT true`);
  ensureColumn(db, "SiteSetting", "playersOnline", `ALTER TABLE "SiteSetting" ADD COLUMN "playersOnline" INTEGER NOT NULL DEFAULT 0`);
  ensureColumn(db, "SiteSetting", "maxPlayers", `ALTER TABLE "SiteSetting" ADD COLUMN "maxPlayers" INTEGER NOT NULL DEFAULT 128`);
  ensureColumn(db, "SiteSetting", "serverStatusTitle", `ALTER TABLE "SiteSetting" ADD COLUMN "serverStatusTitle" TEXT NOT NULL DEFAULT 'حالة السيرفر'`);
  ensureColumn(db, "SiteSetting", "serverStatusBody", `ALTER TABLE "SiteSetting" ADD COLUMN "serverStatusBody" TEXT NOT NULL DEFAULT 'يتم تحديث حالة السيرفر من لوحة التحكم.'`);
  ensureColumn(db, "SiteSetting", "serverIp", `ALTER TABLE "SiteSetting" ADD COLUMN "serverIp" TEXT`);
  ensureColumn(db, "SiteSetting", "connectUrl", `ALTER TABLE "SiteSetting" ADD COLUMN "connectUrl" TEXT`);
  ensureColumn(db, "SiteSetting", "serverInfoTitle", `ALTER TABLE "SiteSetting" ADD COLUMN "serverInfoTitle" TEXT NOT NULL DEFAULT 'مركز معلومات السيرفر'`);
  ensureColumn(db, "SiteSetting", "serverInfoDescription", `ALTER TABLE "SiteSetting" ADD COLUMN "serverInfoDescription" TEXT NOT NULL DEFAULT 'مرجع سريع يعرض أهم بيانات السيرفر وطريقة الدخول والمعلومات التشغيلية بشكل منظم.'`);
  ensureColumn(db, "SiteSetting", "serverExtraActionLabel", `ALTER TABLE "SiteSetting" ADD COLUMN "serverExtraActionLabel" TEXT`);
  ensureColumn(db, "SiteSetting", "serverExtraActionUrl", `ALTER TABLE "SiteSetting" ADD COLUMN "serverExtraActionUrl" TEXT`);

  db.close();
}

function ensureColumn(db: Database.Database, tableName: string, columnName: string, statement: string) {
  const columns = db
    .prepare(`PRAGMA table_info("${tableName}")`)
    .all() as Array<{ name: string }>;

  if (!columns.some((column) => column.name === columnName)) {
    db.exec(statement);
  }
}

ensureDatabaseSchema();
