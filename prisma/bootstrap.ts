import "dotenv/config";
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

async function main() {
  await ensureDatabaseSchema();

  const password = process.env.SUPER_ADMIN_PASSWORD;

  if (!password) {
    throw new Error("SUPER_ADMIN_PASSWORD is required before running the bootstrap command.");
  }

  const prisma = new PrismaClient({
    adapter: createPrismaAdapter(),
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

    console.log("Bootstrap completed successfully.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
