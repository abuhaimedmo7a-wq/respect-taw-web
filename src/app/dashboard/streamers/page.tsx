import { StreamersManager } from "@/components/dashboard/streamers-manager";
import { requireAdminPermission } from "@/lib/auth-guards";
import { getAllStreamers } from "@/lib/site-data";

export default async function DashboardStreamersPage() {
  await requireAdminPermission("streamers");
  const streamers = await getAllStreamers();

  return <StreamersManager streamers={streamers} />;
}
