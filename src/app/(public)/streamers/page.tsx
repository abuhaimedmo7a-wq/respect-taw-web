import { FeaturedStreamers } from "@/components/sections/featured-streamers";
import { requireSiteAccess } from "@/lib/auth-guards";
import { getActiveStreamers } from "@/lib/site-data";

export default async function StreamersPage() {
  await requireSiteAccess();
  const streamers = await getActiveStreamers();

  return <FeaturedStreamers streamers={streamers} />;
}
