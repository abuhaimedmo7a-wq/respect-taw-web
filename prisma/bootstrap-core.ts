import { hash } from "bcryptjs";
import { PrismaClient, Role, UserStatus } from "../src/generated/prisma/client";
import { createPrismaAdapter } from "../src/lib/prisma-adapter";
import {
  defaultRules,
  defaultServerInfoItems,
  defaultStreamers,
  defaultSuperAdminUsername,
  siteSettingDefaults,
} from "./default-content";
import { ensureDatabaseSchema } from "./setup";

export async function bootstrapDatabase() {
  await ensureDatabaseSchema();

  const password = process.env.SUPER_ADMIN_PASSWORD;

  if (!password) {
    throw new Error("SUPER_ADMIN_PASSWORD is required before bootstrapping the database.");
  }

  const prisma = new PrismaClient({
    adapter: createPrismaAdapter(),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

  try {
    const passwordHash = await hash(password, 12);

    const [siteSetting, rulesCount, streamersCount, serverInfoCount] = await Promise.all([
      prisma.siteSetting.findUnique({ where: { id: "site" } }),
      prisma.rule.count(),
      prisma.streamer.count(),
      prisma.serverInfoItem.count(),
    ]);

    if (!siteSetting) {
      await prisma.siteSetting.create({
        data: {
          ...siteSettingDefaults,
        },
      });
    }

    if (rulesCount === 0) {
      await prisma.rule.createMany({ data: defaultRules });
    }

    if (streamersCount === 0) {
      await prisma.streamer.createMany({ data: defaultStreamers });
    }

    if (serverInfoCount === 0) {
      await prisma.serverInfoItem.createMany({ data: defaultServerInfoItems });
    }

    await prisma.user.upsert({
      where: { username: defaultSuperAdminUsername },
      update: {
        passwordHash,
        role: Role.SUPER_ADMIN,
        status: UserStatus.ACTIVE,
        canManageSettings: true,
        canManageRules: true,
        canManageStreamers: true,
        canManageUsers: true,
        canManageServer: true,
        canUploadMedia: true,
      },
      create: {
        username: defaultSuperAdminUsername,
        passwordHash,
        role: Role.SUPER_ADMIN,
        status: UserStatus.ACTIVE,
        canManageSettings: true,
        canManageRules: true,
        canManageStreamers: true,
        canManageUsers: true,
        canManageServer: true,
        canUploadMedia: true,
        mustChangePassword: true,
        bio: "الحساب الإداري الأساسي للموقع.",
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}
