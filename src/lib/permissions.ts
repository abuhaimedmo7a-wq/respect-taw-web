import type { User } from "@/generated/prisma/client";
import { Role } from "@/generated/prisma/client";

export type AdminPermission =
  | "settings"
  | "rules"
  | "streamers"
  | "users"
  | "server";

export function isAdminRole(role: Role) {
  return role === Role.ADMIN || role === Role.SUPER_ADMIN;
}

export function isSuperAdmin(role: Role) {
  return role === Role.SUPER_ADMIN;
}

export function hasPermission(user: User, permission: AdminPermission) {
  if (user.role === Role.SUPER_ADMIN) {
    return true;
  }

  if (user.role !== Role.ADMIN) {
    return false;
  }

  switch (permission) {
    case "settings":
      return user.canManageSettings;
    case "rules":
      return user.canManageRules;
    case "streamers":
      return user.canManageStreamers;
    case "users":
      return user.canManageUsers;
    case "server":
      return user.canManageServer;
    default:
      return false;
  }
}

export function canUploadMedia(user: User) {
  if (user.role === Role.SUPER_ADMIN) {
    return true;
  }

  return user.role === Role.ADMIN && (user.canUploadMedia || user.canManageStreamers);
}
