import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { PublicBackground } from "@/components/layout/public-background";
import { requireAdmin } from "@/lib/auth-guards";
import { getSiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, settings] = await Promise.all([requireAdmin(), getSiteSettings()]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <PublicBackground />
      <div className="container-shell relative z-10 py-6 lg:py-8">
        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <DashboardSidebar
            serverName={settings.serverName}
            brandArabic={settings.brandArabic}
            user={{
              username: user.username,
              role: user.role,
              canManageSettings: user.canManageSettings,
              canManageRules: user.canManageRules,
              canManageStreamers: user.canManageStreamers,
              canManageUsers: user.canManageUsers,
              canManageServer: user.canManageServer,
              canUploadMedia: user.canUploadMedia,
            }}
          />

          <div className="space-y-6">
            <section className="dashboard-panel relative overflow-hidden px-5 py-5 sm:px-6">
              <div className="dashboard-mesh pointer-events-none absolute inset-x-0 top-0 h-28 opacity-30" />
              <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2">
                  <div className="dashboard-chip">CONTROL SUITE</div>
                  <div>
                    <h2 className="headline-display text-2xl font-bold text-white">مساحة إدارة المجتمع</h2>
                    <p className="mt-2 text-sm leading-7 text-white/60">
                      واجهة داخلية مخصصة لإدارة القوانين والمستخدمين والاستريمرز والإعدادات ضمن مساحة واحدة متماسكة.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="dashboard-inset px-4 py-3">
                    <div className="text-xs text-white/42">الحساب</div>
                    <div className="mt-1 text-sm font-semibold text-white">{user.username}</div>
                  </div>
                  <div className="dashboard-inset px-4 py-3">
                    <div className="text-xs text-white/42">الدور</div>
                    <div className="mt-1 text-sm font-semibold text-white">{user.role}</div>
                  </div>
                  <div className="dashboard-inset px-4 py-3">
                    <div className="text-xs text-white/42">السيرفر</div>
                    <div className="mt-1 text-sm font-semibold text-white">{settings.serverName}</div>
                  </div>
                </div>
              </div>
            </section>

            <main className="dashboard-frame p-3 sm:p-4 lg:p-5">
              <div className="relative z-10 space-y-6">{children}</div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
