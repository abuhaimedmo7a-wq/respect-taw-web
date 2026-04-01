import { redirect } from "next/navigation";
import { UserStatus } from "@/generated/prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  hasPermission,
  isAdminRole,
  type AdminPermission,
} from "@/lib/permissions";

export { canUploadMedia, hasPermission, isAdminRole, isSuperAdmin } from "@/lib/permissions";

export async function getCurrentUser() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user || user.status !== UserStatus.ACTIVE) {
    return null;
  }

  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireSiteAccess() {
  const user = await requireUser();

  if (user.mustChangePassword) {
    redirect("/change-password");
  }

  return user;
}

export async function requireGuest() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  if (user.mustChangePassword) {
    redirect("/change-password");
  }

  if (isAdminRole(user.role)) {
    redirect("/dashboard");
  }

  redirect("/");
}

export async function requireAdmin() {
  const user = await requireUser();

  if (user.mustChangePassword) {
    redirect("/change-password");
  }

  if (!isAdminRole(user.role)) {
    redirect("/");
  }

  return user;
}

export async function requireAdminPermission(permission: AdminPermission) {
  const user = await requireAdmin();

  if (!hasPermission(user, permission)) {
    redirect("/dashboard");
  }

  return user;
}
