import { ProfileEditor } from "@/components/profile/profile-editor";
import { requireSiteAccess } from "@/lib/auth-guards";
import { formatDate } from "@/lib/utils";

function getRoleLabel(role: "USER" | "ADMIN" | "SUPER_ADMIN") {
  switch (role) {
    case "SUPER_ADMIN":
      return "سوبر أدمن";
    case "ADMIN":
      return "أدمن";
    default:
      return "مستخدم";
  }
}

export default async function ProfilePage() {
  const user = await requireSiteAccess();

  const permissions =
    user.role === "SUPER_ADMIN"
      ? ["كامل الصلاحيات", "إدارة المستخدمين", "إدارة القوانين", "إدارة الاستريمرز", "إدارة الإعدادات"]
      : user.role === "ADMIN"
        ? [
            user.canManageSettings ? "إعدادات الموقع" : null,
            user.canManageRules ? "القوانين" : null,
            user.canManageStreamers ? "الاستريمرز" : null,
            user.canManageUsers ? "المستخدمون" : null,
            user.canManageServer ? "حالة السيرفر" : null,
            user.canUploadMedia ? "رفع الصور" : null,
          ].filter((permission): permission is string => permission !== null)
        : ["عضو في المجتمع"];

  return (
    <ProfileEditor
      profile={{
        username: user.username,
        roleLabel: getRoleLabel(user.role),
        statusLabel: user.status === "ACTIVE" ? "نشط" : "موقوف",
        statusTone: user.status === "ACTIVE" ? "active" : "suspended",
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        createdAtLabel: formatDate(user.createdAt),
        lastLoginLabel: user.lastLoginAt ? formatDate(user.lastLoginAt) : "لم يسجل دخولًا بعد",
        permissions,
      }}
    />
  );
}
