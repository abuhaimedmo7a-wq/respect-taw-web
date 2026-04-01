import { FeaturedStreamers } from "@/components/sections/featured-streamers";
import { HeroSection } from "@/components/sections/hero-section";
import { PreLoginGate } from "@/components/sections/pre-login-gate";
import { RulesPreview } from "@/components/sections/rules-preview";
import { ServerStatusPanel } from "@/components/sections/server-status-panel";
import { WelcomeSection } from "@/components/sections/welcome-section";
import { getCurrentUser } from "@/lib/auth-guards";
import { getActiveStreamers, getRules, getSiteSettings } from "@/lib/site-data";

export default async function HomePage() {
  const [settings, user] = await Promise.all([getSiteSettings(), getCurrentUser()]);

  if (!user) {
    return <PreLoginGate settings={settings} />;
  }

  const [rules, streamers] = await Promise.all([getRules(), getActiveStreamers()]);

  return (
    <>
      <HeroSection
        serverName={settings.serverName}
        brandArabic={settings.brandArabic}
        heroBadge={settings.heroBadge}
        heroTitle={settings.heroTitle}
        heroDescription={settings.heroDescription}
        rulesCount={rules.length}
        streamersCount={streamers.length}
      />
      <FeaturedStreamers streamers={streamers.slice(0, 10)} />
      <WelcomeSection
        title={settings.welcomeTitle}
        description={settings.welcomeDescription}
      />
      <div className="container-shell">
        <ServerStatusPanel
          status={{
            isServerOnline: settings.isServerOnline,
            playersOnline: settings.playersOnline,
            maxPlayers: settings.maxPlayers,
            serverStatusTitle: settings.serverStatusTitle,
            serverStatusBody: settings.serverStatusBody,
            serverIp: settings.serverIp,
            connectUrl: settings.connectUrl,
          }}
        />
      </div>
      <RulesPreview rules={rules.slice(0, 3)} />
    </>
  );
}
