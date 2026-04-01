import { Activity, ArrowUpRight, RadioTower, Users } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { cn, formatArabicNumber } from "@/lib/utils";

type ServerStatusPanelProps = {
  status: {
    isServerOnline: boolean;
    playersOnline: number;
    maxPlayers: number;
    serverStatusTitle: string;
    serverStatusBody: string;
    serverIp: string | null;
    connectUrl: string | null;
  };
  className?: string;
  mode?: "guest" | "member";
};

export function ServerStatusPanel({
  status,
  className,
  mode = "member",
}: ServerStatusPanelProps) {
  const occupancy =
    status.maxPlayers > 0
      ? Math.min(100, Math.round((status.playersOnline / status.maxPlayers) * 100))
      : 0;

  return (
    <section className={cn("chrome-card overflow-hidden p-6 sm:p-8", className)}>
      <div className="grid gap-6 xl:grid-cols-[1fr_auto] xl:items-start">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-[0.16em]",
                status.isServerOnline
                  ? "border border-teal/20 bg-teal/10 text-teal"
                  : "border border-red-500/20 bg-red-500/10 text-red-100",
              )}
            >
              <Activity className="h-4 w-4" />
              {status.isServerOnline ? "السيرفر متصل الآن" : "السيرفر غير متاح حاليًا"}
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-bold tracking-[0.16em] text-white/50">
              حالة مباشرة
            </span>
          </div>

          <div>
            <h2 className="headline-display text-3xl font-bold text-white sm:text-4xl">{status.serverStatusTitle}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-8 text-white/64">{status.serverStatusBody}</p>
          </div>
        </div>

        {mode === "member" && status.connectUrl ? (
          <a href={status.connectUrl} target="_blank" rel="noreferrer" className={buttonStyles("primary")}>
            <ArrowUpRight className="h-4 w-4" />
            فتح رابط الاتصال
          </a>
        ) : (
          <div className="rounded-[22px] border border-white/8 bg-black/16 px-5 py-4 text-sm text-white/56">
            {mode === "guest" ? "سجل الدخول لفتح الروابط الداخلية والوصول الكامل." : "لا يوجد رابط اتصال مضاف حاليًا."}
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-[28px] border border-white/8 bg-black/22 p-5">
          <div className="mb-4 flex items-center justify-between text-white/45">
            <span className="text-xs">عدد اللاعبين</span>
            <Users className="h-4 w-4 text-accent-strong" />
          </div>
          <div className="headline-display text-4xl font-bold text-white">
            {formatArabicNumber(status.playersOnline)}
            <span className="mr-2 text-lg text-white/35">/ {formatArabicNumber(status.maxPlayers)}</span>
          </div>
          <div className="mt-4 h-2 rounded-full bg-white/8">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#8f58ff_0%,#ff58c7_100%)]"
              style={{ width: `${occupancy}%` }}
            />
          </div>
        </div>

        <div className="rounded-[28px] border border-white/8 bg-black/22 p-5">
          <div className="mb-4 flex items-center justify-between text-white/45">
            <span className="text-xs">عنوان السيرفر</span>
            <RadioTower className="h-4 w-4 text-teal" />
          </div>
          <div className="text-base font-semibold text-white">
            {status.serverIp || "سيتم تحديده من لوحة التحكم"}
          </div>
        </div>

        <div className="rounded-[28px] border border-white/8 bg-black/22 p-5">
          <div className="mb-4 flex items-center justify-between text-white/45">
            <span className="text-xs">الوضع الحالي</span>
            <Activity className="h-4 w-4 text-accent-strong" />
          </div>
          <div className={cn("text-base font-semibold", status.isServerOnline ? "text-teal" : "text-red-100")}>
            {status.isServerOnline ? "جاهز لاستقبال اللاعبين" : "تحت الصيانة أو غير متاح"}
          </div>
        </div>
      </div>
    </section>
  );
}
