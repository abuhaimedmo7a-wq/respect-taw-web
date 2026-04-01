import Link from "next/link";
import { BrandMark } from "@/components/ui/brand-mark";

type FooterProps = {
  serverName: string;
  brandArabic: string;
  footerDescription: string;
  discordUrl?: string | null;
  isAuthenticated?: boolean;
};

export function Footer({
  serverName,
  brandArabic,
  footerDescription,
  discordUrl,
  isAuthenticated = false,
}: FooterProps) {
  return (
    <footer className="pb-8 pt-8">
      <div className="container-shell space-y-4">
        <div className="chrome-card relative overflow-hidden px-6 py-8 sm:px-8 sm:py-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(143,88,255,0.16),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(255,88,199,0.1),transparent_34%)]" />

          <div className="relative grid gap-8 xl:grid-cols-[1.25fr_0.8fr_0.8fr]">
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <BrandMark className="h-16 w-16" />
                <div>
                  <div className="headline-display text-xl font-bold text-white">{serverName}</div>
                  <div className="text-sm text-white/52">{brandArabic}</div>
                </div>
              </div>
              <p className="max-w-2xl text-sm leading-8 text-white/62">{footerDescription}</p>
              <div className="flex flex-wrap gap-3 text-xs text-white/46">
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2">
                  تصميم عربي كامل RTL
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2">
                  هوية بنفسجية داكنة
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2">
                  واجهة مخصصة للمجتمع
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-[11px] font-bold tracking-[0.24em] text-white/38">روابط سريعة</div>
              <div className="grid gap-2 text-sm text-white/68">
                {isAuthenticated ? (
                  <>
                    <Link href="/" className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 hover:text-white">
                      الرئيسية
                    </Link>
                    <Link href="/rules" className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 hover:text-white">
                      القوانين
                    </Link>
                    <Link
                      href="/streamers"
                      className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 hover:text-white"
                    >
                      قائمة الاستريمرز
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 hover:text-white">
                      تسجيل الدخول
                    </Link>
                    <Link
                      href="/register"
                      className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 hover:text-white"
                    >
                      إنشاء حساب
                    </Link>
                    <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-white/52">
                      المحتوى الداخلي يظهر بعد الدخول فقط
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-[11px] font-bold tracking-[0.24em] text-white/38">التواصل</div>
              <div className="rounded-[28px] border border-white/8 bg-black/18 p-5">
                <h3 className="text-lg font-bold text-white">حضور رسمي للمجتمع</h3>
                <p className="mt-3 text-sm leading-7 text-white/60">
                  تم تجهيز الواجهة لتكون نقطة الدخول الأساسية لمجتمع رول بلاي بشكل هادئ واحترافي وسهل التطوير لاحقًا.
                </p>
                {discordUrl ? (
                  <a
                    href={discordUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent-strong hover:bg-accent/16"
                  >
                    الانضمام إلى الديسكورد
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 text-center text-xs text-white/38 sm:flex-row sm:items-center sm:justify-between">
          <span>جميع الحقوق محفوظة © {new Date().getFullYear()} {serverName}</span>
          <span>{brandArabic}</span>
        </div>
      </div>
    </footer>
  );
}
