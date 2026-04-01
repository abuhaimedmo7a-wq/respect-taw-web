import { redirect } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { PublicBackground } from "@/components/layout/public-background";
import { getCurrentUser } from "@/lib/auth-guards";
import { getSiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, user] = await Promise.all([getSiteSettings(), getCurrentUser()]);

  if (user?.mustChangePassword) {
    redirect("/change-password");
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <PublicBackground />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          serverName={settings.serverName}
          brandArabic={settings.brandArabic}
          discordUrl={settings.discordUrl}
          user={user ? { username: user.username, role: user.role } : null}
        />
        <main className="flex-1">{children}</main>
        <Footer
          serverName={settings.serverName}
          brandArabic={settings.brandArabic}
          footerDescription={settings.footerDescription}
          discordUrl={settings.discordUrl}
          isAuthenticated={Boolean(user)}
        />
      </div>
    </div>
  );
}
