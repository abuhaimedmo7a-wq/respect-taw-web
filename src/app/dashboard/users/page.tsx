import { UsersManager } from "@/components/dashboard/users-manager";
import { requireAdminPermission } from "@/lib/auth-guards";
import { getRecentUsers } from "@/lib/site-data";

type UsersPageProps = {
  searchParams: Promise<{
    query?: string;
  }>;
};

export default async function DashboardUsersPage({ searchParams }: UsersPageProps) {
  const user = await requireAdminPermission("users");
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.query?.trim() ?? "";
  const users = await getRecentUsers(query);

  return (
    <UsersManager
      users={users}
      actorRole={user.role}
      currentUserId={user.id}
      query={query}
    />
  );
}
