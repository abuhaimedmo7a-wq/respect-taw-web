import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

type HeroSectionProps = {
  serverName: string;
  brandArabic: string;
  heroBadge: string;
  heroTitle: string;
  heroDescription: string;
  rulesCount: number;
  streamersCount: number;
};

export function HeroSection({
  serverName,
  brandArabic,
  heroBadge,
  heroTitle,
  heroDescription,
  rulesCount,
  streamersCount,
}: HeroSectionProps) {
  return (
    <section className="relative min-h-[78vh] overflow-hidden border-b border-accent/20">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/rp-hero-scene.svg')" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,6,14,0.46),rgba(8,6,14,0.24),rgba(12,8,18,0.84)),radial-gradient(circle_at_top_right,rgba(143,88,255,0.28),transparent_25%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,6,14,0.38),rgba(8,6,14,0.1),rgba(8,6,14,0.42))]" />

      <div className="container-shell relative z-10 flex min-h-[78vh] flex-col items-center justify-center py-16 text-center">
        <div className="max-w-5xl space-y-6">
          <div className="inline-flex rounded-full border border-accent/20 bg-accent/10 px-5 py-2 text-sm font-bold text-accent-strong">
            {heroBadge}
          </div>

          <div className="space-y-3">
            <h1 className="headline-display text-5xl font-bold leading-none text-white sm:text-6xl lg:text-[5.8rem]">
              {brandArabic}
            </h1>
            <div className="headline-display text-3xl font-bold leading-none text-gradient sm:text-4xl lg:text-[4.1rem]">
              {serverName}
            </div>
            <p className="mx-auto max-w-3xl text-xl font-semibold leading-9 text-white/88">{heroTitle}</p>
            <p className="mx-auto max-w-4xl text-lg leading-9 text-white/78">{heroDescription}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/rules" className={buttonStyles("primary")}>
              دخول إلى القوانين
            </Link>
            <Link href="/streamers" className={buttonStyles("secondary")}>
              استكشاف الاستريمرز
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3 text-sm text-white/68">
            <span className="rounded-full border border-white/10 bg-black/25 px-4 py-2">{rulesCount} قانون</span>
            <span className="rounded-full border border-white/10 bg-black/25 px-4 py-2">{streamersCount} استريمر</span>
            <span className="rounded-full border border-white/10 bg-black/25 px-4 py-2">{brandArabic}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
