import { ServerStatusForm } from "@/components/dashboard/server-status-form";
import { requireAdminPermission } from "@/lib/auth-guards";
import { getSiteSettings } from "@/lib/site-data";

export default async function DashboardServerStatusPage() {
  await requireAdminPermission("server");
  const settings = await getSiteSettings();

  return <ServerStatusForm settings={settings} />;
}
