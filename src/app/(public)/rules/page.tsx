import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { requireSiteAccess } from "@/lib/auth-guards";
import { getRules, getSiteSettings } from "@/lib/site-data";
import { formatArabicNumber } from "@/lib/utils";

export default async function RulesPage() {
  await requireSiteAccess();
  const [rules, settings] = await Promise.all([getRules(), getSiteSettings()]);

  return (
    <section className="section-space">
      <div className="container-shell space-y-10">
        <Reveal>
          <SectionHeading
            eyebrow="القوانين الرسمية"
            title="مرجع واضح ومنظم للحفاظ على جودة التجربة داخل السيرفر، بعرض أقرب لدليل رسمي من مجرد قائمة نصوص."
            description="كل قانون معروض في بطاقة مستقلة لسهولة القراءة، مع تنسيق يبرز الرقم والعنوان والنص بدون ازدحام بصري."
          />
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_360px]">
          <div className="grid gap-5 lg:grid-cols-2">
            {rules.map((rule, index) => (
              <Reveal key={rule.id} delay={index * 0.04}>
                <article className="chrome-card h-full p-6 sm:p-7">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-sm font-bold text-accent-strong">
                      البند {formatArabicNumber(rule.sortOrder)}
                    </span>
                    <span className="text-[11px] font-bold tracking-[0.24em] text-white/34">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-white">{rule.title}</h2>
                  <p className="mt-4 whitespace-pre-line text-sm leading-8 text-white/68">{rule.content}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="space-y-5 lg:sticky lg:top-28 lg:h-fit">
            <Reveal delay={0.08}>
              <div className="chrome-card p-6">
                <div className="text-[11px] font-bold tracking-[0.24em] text-white/38">ملخص سريع</div>
                <div className="mt-4 text-4xl font-bold text-white">{formatArabicNumber(rules.length)}</div>
                <p className="mt-2 text-sm leading-7 text-white/60">
                  عدد البنود الحالية المعتمدة داخل الموقع، ويمكن تعديلها كاملة من لوحة التحكم.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="rounded-[30px] border border-accent/18 bg-accent/8 p-6">
                <div className="text-[11px] font-bold tracking-[0.24em] text-accent-strong">تنويه مهم</div>
                <p className="mt-3 text-sm leading-8 text-white/78">{settings.rulesNotice}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
