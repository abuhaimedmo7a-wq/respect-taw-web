import { Activity, ArrowUpRight, ScrollText, Settings, Shield, Users, Waypoints } from "lucide-react";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-primitives";
import { buttonStyles } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth-guards";
import { hasPermission } from "@/lib/permissions";
import { getDashboardStats, getAllStreamers, getRecentUsers, getSiteSettings } from "@/lib/site-data";
import { formatArabicNumber, formatDate } from "@/lib/utils";

export default async function DashboardHomePage() {
  const [user, stats, recentUsers, streamers, settings] = await Promise.all([
    requireAdmin(),
    getDashboardStats(),
    getRecentUsers(),
    getAllStreamers(),
    getSiteSettings(),
  ]);

  const quickActions = [
    hasPermission(user, "settings")
      ? { href: "/dashboard/settings", label: "إعدادات الموقع", icon: Settings }
      : null,
    hasPermission(user, "rules")
      ? { href: "/dashboard/rules", label: "القوانين", icon: ScrollText }
      : null,
    hasPermission(user, "streamers")
      ? { href: "/dashboard/streamers", label: "الاستريمرز", icon: Shield }
      : null,
    hasPermission(user, "users")
      ? { href: "/dashboard/users", label: "المستخدمون", icon: Users }
      : null,
    hasPermission(user, "server")
      ? { href: "/dashboard/server-status", label: "حالة السيرفر", icon: Activity }
      : null,
  ].filter(Boolean) as Array<{ href: string; label: string; icon: typeof Settings }>;

  const primaryAction = quickActions[0] ?? { href: "/", label: "معاينة الموقع", icon: ArrowUpRight };

  return (
    <>
      <DashboardHeader
        eyebrow="مركز الإدارة"
        title={`إدارة ${settings.serverName} من مساحة عمل أوضح وأفخم`}
        description="الصفحة الرئيسية للداشبورد أصبحت مركز تحكم فعلي: نظرة سريعة، اختصارات مباشرة، ومؤشرات أهم محتوى داخل الموقع."
        aside={
          <Link href={primaryAction.href} className={buttonStyles("primary")}>
            <primaryAction.icon className="h-4 w-4" />
            فتح {primaryAction.label}
          </Link>
        }
      />

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "إجمالي المستخدمين",
            value: formatArabicNumber(stats.users),
            icon: Users,
          },
          {
            label: "المستخدمون النشطون",
            value: formatArabicNumber(stats.activeUsers),
            icon: Activity,
          },
          {
            label: "عدد القوانين",
            value: formatArabicNumber(stats.rules),
            icon: ScrollText,
          },
          {
            label: "عدد الاستريمرز",
            value: formatArabicNumber(stats.streamers),
            icon: Waypoints,
          },
        ].map((item, index) => (
          <div key={item.label} className="dashboard-panel relative overflow-hidden p-5">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(143,88,255,0.14),transparent_28%)]" />
            <div className="relative">
              <div className="mb-4 flex items-center justify-between">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/18 bg-accent/10 text-accent-strong">
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-bold tracking-[0.24em] text-white/34">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="text-sm text-white/50">{item.label}</div>
              <div className="headline-display mt-3 text-4xl font-bold text-white">{item.value}</div>
            </div>
          </div>
        ))}
      </section>

      <section className="dashboard-panel p-6">
        <div className="flex flex-wrap gap-3">
          {quickActions.length > 0 ? (
            quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/72 transition hover:bg-white/10 hover:text-white"
              >
                {action.label}
              </Link>
            ))
          ) : (
            <div className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/72">
              لا توجد أقسام إدارية إضافية ظاهرة لهذا الحساب.
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.16fr_0.84fr]">
        <div className="dashboard-panel p-6">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">أحدث المستخدمين</h2>
              <p className="mt-1 text-sm text-white/55">آخر الحسابات التي دخلت إلى المنصة.</p>
            </div>
            {hasPermission(user, "users") ? (
              <Link href="/dashboard/users" className={buttonStyles("secondary")}>
                إدارة المستخدمين
              </Link>
            ) : null}
          </div>

          <div className="space-y-3">
            {recentUsers.slice(0, 5).map((account, index) => (
              <div
                key={account.id}
                className="dashboard-inset flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-white">{account.username}</span>
                    <span className="text-[11px] font-bold tracking-[0.2em] text-white/34">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="mt-1 text-xs text-white/45">أضيف في {formatDate(account.createdAt)}</div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-white/70">
                    {account.role}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 ${
                      account.status === "ACTIVE"
                        ? "border border-teal/15 bg-teal/10 text-teal"
                        : "border border-red-500/15 bg-red-500/10 text-red-100"
                    }`}
                  >
                    {account.status === "ACTIVE" ? "نشط" : "موقوف"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="dashboard-panel p-6">
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-white">الحالة التشغيلية</h2>
              <p className="mt-1 text-sm text-white/55">ملخص سريع لحالة السيرفر والمحتوى المرتبط به.</p>
            </div>

            <div className="space-y-4">
              <div className="dashboard-inset p-5">
                <div className="text-sm text-white/45">السيرفر</div>
                <div className={`mt-2 text-lg font-semibold ${settings.isServerOnline ? "text-teal" : "text-red-100"}`}>
                  {settings.isServerOnline ? "متصل ويستقبل اللاعبين" : "غير متاح أو تحت الصيانة"}
                </div>
              </div>

              <div className="dashboard-inset p-5">
                <div className="text-sm text-white/45">عدد اللاعبين</div>
                <div className="headline-display mt-2 text-3xl font-bold text-white">
                  {formatArabicNumber(settings.playersOnline)}
                  <span className="mr-2 text-base text-white/35">/ {formatArabicNumber(settings.maxPlayers)}</span>
                </div>
              </div>

              <div className="dashboard-inset p-5">
                <div className="text-sm text-white/45">آخر استريمر ظاهر</div>
                <div className="mt-2 text-lg font-semibold text-white">{streamers[0]?.name ?? "لا يوجد"}</div>
              </div>
            </div>

            {hasPermission(user, "server") ? (
              <Link href="/dashboard/server-status" className={`${buttonStyles("secondary")} mt-5 w-full`}>
                تعديل حالة السيرفر
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
