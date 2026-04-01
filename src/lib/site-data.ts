import { prisma } from "@/lib/db";

export async function getSiteSettings() {
  const settings = await prisma.siteSetting.findUnique({
    where: { id: "site" },
  });

  if (!settings) {
    throw new Error("Site settings are missing. Run the seed command first.");
  }

  return settings;
}

export async function getRules() {
  return prisma.rule.findMany({
    orderBy: { sortOrder: "asc" },
  });
}

export async function getActiveStreamers() {
  return prisma.streamer.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getAllStreamers() {
  return prisma.streamer.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getDashboardStats() {
  const [users, activeUsers, suspendedUsers, rules, streamers] = await prisma.$transaction([
    prisma.user.count(),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.user.count({ where: { status: "SUSPENDED" } }),
    prisma.rule.count(),
    prisma.streamer.count(),
  ]);

  return {
    users,
    activeUsers,
    suspendedUsers,
    rules,
    streamers,
  };
}

export async function getRecentUsers(search = "") {
  return prisma.user.findMany({
    where: search
      ? {
          username: {
            contains: search,
          },
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}
