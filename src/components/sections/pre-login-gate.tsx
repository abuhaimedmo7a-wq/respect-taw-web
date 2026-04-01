import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ServerStatusPanel } from "@/components/sections/server-status-panel";
import { BrandMark } from "@/components/ui/brand-mark";
import { buttonStyles } from "@/components/ui/button";

type PreLoginGateProps = {
  settings: {
    serverName: string;
    brandArabic: string;
    heroBadge: string;
    heroTitle: string;
    heroDescription: string;
    discordUrl: string | null;
    isServerOnline: boolean;
    playersOnline: number;
    maxPlayers: number;
    serverStatusTitle: string;
    serverStatusBody: string;
    serverIp: string | null;
    connectUrl: string | null;
  };
};

export function PreLoginGate({ settings }: PreLoginGateProps) {
  return (
    <div className="space-y-0">
      <section className="relative min-h-[78vh] overflow-hidden border-b border-accent/20">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/rp-hero-scene.svg')" }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,6,14,0.44),rgba(8,6,14,0.22),rgba(10,7,16,0.86)),radial-gradient(circle_at_top_right,rgba(143,88,255,0.28),transparent_25%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,6,14,0.38),rgba(8,6,14,0.08),rgba(8,6,14,0.42))]" />

        <div className="container-shell relative z-10 flex min-h-[78vh] flex-col items-center justify-center py-16 text-center">
          <div className="max-w-5xl space-y-6">
            <div className="flex items-center justify-center gap-4">
              <BrandMark className="h-20 w-20" priority />
            </div>

            <div className="inline-flex rounded-full border border-accent/20 bg-accent/10 px-5 py-2 text-sm font-bold text-accent-strong">
              {settings.heroBadge}
            </div>

            <div className="space-y-3">
              <h1 className="headline-display text-5xl font-bold leading-none text-white sm:text-6xl lg:text-[5.8rem]">
                {settings.brandArabic}
              </h1>
              <div className="headline-display text-3xl font-bold leading-none text-gradient sm:text-4xl lg:text-[4.1rem]">
                {settings.serverName}
              </div>
              <p className="mx-auto max-w-3xl text-xl font-semibold leading-9 text-white/88">{settings.heroTitle}</p>
              <p className="mx-auto max-w-4xl text-lg leading-9 text-white/78">{settings.heroDescription}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/login" className={buttonStyles("primary")}>
                تسجيل الدخول
              </Link>
              <Link href="/register" className={buttonStyles("secondary")}>
                إنشاء حساب
              </Link>
              {settings.discordUrl ? (
                <a href={settings.discordUrl} target="_blank" rel="noreferrer" className={buttonStyles("ghost")}>
                  <ShieldCheck className="h-4 w-4" />
                  الديسكورد
                </a>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-3 text-sm text-white/68">
              <span className="rounded-full border border-white/10 bg-black/25 px-4 py-2">
                المحتوى الداخلي يظهر بعد الدخول
              </span>
              <span className="rounded-full border border-white/10 bg-black/25 px-4 py-2">
                {settings.playersOnline} / {settings.maxPlayers} لاعب
              </span>
              <span className="rounded-full border border-white/10 bg-black/25 px-4 py-2">
                {settings.isServerOnline ? "السيرفر متصل" : "السيرفر غير متاح"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="container-shell py-10">
        <ServerStatusPanel
          mode="guest"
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
    </div>
  );
}
