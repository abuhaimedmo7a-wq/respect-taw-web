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

    await prisma.siteSetting.upsert({
      where: { id: "site" },
      update: {},
      create: {
        ...siteSettingDefaults,
      },
    });

    for (const rule of defaultRules) {
      await prisma.rule.deleteMany({
        where: {
          id: { not: rule.id },
          title: rule.title,
          content: rule.content,
        },
      });

      await prisma.rule.upsert({
        where: { id: rule.id },
        update: {
          sortOrder: rule.sortOrder,
          title: rule.title,
          content: rule.content,
        },
        create: rule,
      });
    }

    for (const streamer of defaultStreamers) {
      await prisma.streamer.deleteMany({
        where: {
          id: { not: streamer.id },
          name: streamer.name,
          channelUrl: streamer.channelUrl,
          description: streamer.description,
        },
      });

      await prisma.streamer.upsert({
        where: { id: streamer.id },
        update: {
          sortOrder: streamer.sortOrder,
          name: streamer.name,
          channelUrl: streamer.channelUrl,
          imageUrl: streamer.imageUrl,
          description: streamer.description,
          isActive: streamer.isActive,
        },
        create: streamer,
      });
    }

    for (const item of defaultServerInfoItems) {
      await prisma.serverInfoItem.deleteMany({
        where: {
          id: { not: item.id },
          title: item.title,
          value: item.value,
          note: item.note,
        },
      });

      await prisma.serverInfoItem.upsert({
        where: { id: item.id },
        update: {
          sortOrder: item.sortOrder,
          title: item.title,
          value: item.value,
          note: item.note,
        },
        create: item,
      });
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
