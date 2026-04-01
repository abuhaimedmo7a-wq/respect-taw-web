import Link from "next/link";
import { BrandMark } from "@/components/ui/brand-mark";

type AuthShellProps = {
  title: string;
  description: string;
  children: React.ReactNode;
  footerText: string;
  footerLinkHref: string;
  footerLinkLabel: string;
};

const authNotes = [
  "دخول منظم بواجهة عربية واضحة ومتناسقة مع هوية الموقع.",
  "ألوان داكنة ناعمة وتفاصيل هادئة بدل شكل الصفحات التقليدي.",
  "وصول أسرع للمجتمع أو للوحة التحكم حسب صلاحيات الحساب.",
];

export function AuthShell({
  title,
  description,
  children,
  footerText,
  footerLinkHref,
  footerLinkLabel,
}: AuthShellProps) {
  return (
    <div className="panel gold-ring w-full max-w-6xl overflow-hidden p-3 sm:p-4">
      <div className="grid gap-4 lg:grid-cols-[0.98fr_1.02fr]">
        <div className="rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(36,25,58,0.92),rgba(10,8,18,0.96))] p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <BrandMark className="h-20 w-20" priority />
            <div>
              <div className="headline-display text-2xl font-bold text-white">Respect Taw</div>
              <div className="text-sm text-white/52">ريسبكت تاو</div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <span className="inline-flex rounded-full border border-accent/20 bg-accent/10 px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-accent-strong">
              AUTH ACCESS
            </span>
            <h2 className="headline-display text-4xl font-bold leading-[1.12] text-white">
              بوابة دخول أنيقة لمجتمع رول بلاي بهوية حديثة وواضحة.
            </h2>
            <p className="text-sm leading-8 text-white/64">
              كل ما تحتاجه موجود هنا داخل واجهة منظمة ومريحة: تسجيل دخول، إنشاء حساب، أو تحديث كلمة المرور بدون زحمة
              بصرية أو خطوات مربكة.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            {authNotes.map((note, index) => (
              <div key={note} className="rounded-2xl border border-white/8 bg-black/18 px-4 py-3 text-sm text-white/72">
                <span className="ml-2 text-xs font-bold tracking-[0.2em] text-accent-strong">0{index + 1}</span>
                {note}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[30px] border border-white/8 bg-black/18 p-6 sm:p-8">
          <div className="mb-8 flex items-center gap-3">
            <BrandMark />
            <div>
              <div className="headline-display text-lg font-bold text-white">Respect Taw</div>
              <div className="text-sm text-white/52">الواجهة الرسمية</div>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="headline-display text-3xl font-bold text-white">{title}</h1>
            <p className="text-sm leading-7 text-white/62">{description}</p>
          </div>

          <div className="mt-8">{children}</div>

          <div className="mt-8 border-t border-white/8 pt-6 text-sm text-white/60">
            {footerText}{" "}
            <Link href={footerLinkHref} className="font-semibold text-accent-strong hover:text-white">
              {footerLinkLabel}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
