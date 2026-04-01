"use client";

import {
  LayoutDashboard,
  RadioTower,
  ScrollText,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/layout/logout-button";
import { BrandMark } from "@/components/ui/brand-mark";
import type { Role } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";

type DashboardSidebarProps = {
  serverName: string;
  brandArabic: string;
  user: {
    username: string;
    role: Role;
    canManageSettings: boolean;
    canManageRules: boolean;
    canManageStreamers: boolean;
    canManageUsers: boolean;
    canManageServer: boolean;
    canUploadMedia: boolean;
  };
};

export function DashboardSidebar({
  serverName,
  brandArabic,
  user,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const activePermissions = [
    user.canManageSettings,
    user.canManageRules,
    user.canManageStreamers,
    user.canManageUsers,
    user.canManageServer,
    user.canUploadMedia,
  ].filter(Boolean).length;
  const roleLabel = isSuperAdmin ? "سوبر أدمن" : "أدمن";

  const dashboardLinks = [
    {
      href: "/dashboard",
      label: "نظرة عامة",
      icon: LayoutDashboard,
      visible: true,
    },
    {
      href: "/dashboard/settings",
      label: "إعدادات الموقع",
      icon: Settings,
      visible: isSuperAdmin || user.canManageSettings,
    },
    {
      href: "/dashboard/rules",
      label: "إدارة القوانين",
      icon: ScrollText,
      visible: isSuperAdmin || user.canManageRules,
    },
    {
      href: "/dashboard/streamers",
      label: "إدارة الاستريمرز",
      icon: Shield,
      visible: isSuperAdmin || user.canManageStreamers,
    },
    {
      href: "/dashboard/users",
      label: "إدارة المستخدمين",
      icon: Users,
      visible: isSuperAdmin || user.canManageUsers,
    },
    {
      href: "/dashboard/server-status",
      label: "حالة السيرفر",
      icon: RadioTower,
      visible: isSuperAdmin || user.canManageServer,
    },
  ].filter((item) => item.visible);

  return (
    <aside className="space-y-5 xl:sticky xl:top-8 xl:h-fit">
      <div className="dashboard-frame p-5">
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="rounded-[24px] border border-white/8 bg-black/18 p-2">
              <BrandMark className="h-12 w-12" />
            </div>
            <div>
              <div className="headline-display text-lg font-bold text-white">{serverName}</div>
              <div className="text-sm text-white/48">{brandArabic}</div>
            </div>
          </div>

          <div className="mt-6 dashboard-inset p-4">
            <div className="text-xs text-white/42">الحساب الحالي</div>
            <div className="mt-2 text-lg font-bold text-white">{user.username}</div>
            <div className="mt-1 text-sm text-accent-strong">{roleLabel}</div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/68">
                {isSuperAdmin ? "تحكم كامل" : `${activePermissions} صلاحيات`}
              </span>
              {user.canUploadMedia ? (
                <span className="rounded-full border border-accent/18 bg-accent/10 px-3 py-1 text-xs text-accent-strong">
                  رفع صور
                </span>
              ) : null}
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {dashboardLinks.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-[22px] border px-4 py-3.5 text-sm font-medium transition",
                  pathname === item.href
                    ? "border-white/14 bg-[linear-gradient(135deg,#f7f2ff_0%,#e8dbff_100%)] text-black shadow-[0_14px_30px_rgba(255,255,255,0.12)]"
                    : "border-white/8 bg-black/16 text-white/66 hover:border-white/12 hover:bg-white/[0.05] hover:text-white",
                )}
              >
                <span className="flex items-center gap-3">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                <span className="text-[10px] font-bold tracking-[0.18em] opacity-55">{String(index + 1).padStart(2, "0")}</span>
              </Link>
            ))}
          </div>

          <div className="mt-5 border-t border-white/8 pt-5">
            <div className="grid gap-2">
              <Link
                href="/"
                className="flex h-11 items-center justify-center rounded-2xl border border-white/10 bg-white/6 px-4 text-sm font-semibold text-white/80 transition hover:text-white"
              >
                معاينة الموقع
              </Link>
              <LogoutButton variant="secondary" />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
