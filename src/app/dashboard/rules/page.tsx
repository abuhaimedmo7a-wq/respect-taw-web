import { RulesManager } from "@/components/dashboard/rules-manager";
import { requireAdminPermission } from "@/lib/auth-guards";
import { getRules } from "@/lib/site-data";

export default async function DashboardRulesPage() {
  await requireAdminPermission("rules");
  const rules = await getRules();

  return <RulesManager rules={rules} />;
}
