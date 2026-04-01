import { SettingsForm } from "@/components/dashboard/settings-form";
import { requireAdminPermission } from "@/lib/auth-guards";
import { getSiteSettings } from "@/lib/site-data";

export default async function DashboardSettingsPage() {
  await requireAdminPermission("settings");
  const settings = await getSiteSettings();

  return <SettingsForm settings={settings} />;
}
