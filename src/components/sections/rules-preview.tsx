import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatArabicNumber } from "@/lib/utils";

type RulesPreviewProps = {
  rules: Array<{
    id: string;
    title: string;
    content: string;
    sortOrder: number;
  }>;
};

export function RulesPreview({ rules }: RulesPreviewProps) {
  return (
    <section className="section-space">
      <div className="container-shell space-y-10">
        <Reveal>
          <SectionHeading
            eyebrow="الأساس التنظيمي"
            title="القوانين معروضة الآن بشكل أبسط وأقوى، لتقرأ بسرعة وتبقى مرجعًا واضحًا داخل المجتمع."
            description="تمت إعادة ترتيب عرض القوانين في بطاقات أكثر هدوءًا ووضوحًا، مع إبراز الرقم والعنوان والنص المختصر بشكل يساعد على القراءة الفعلية بدل التكدس."
          />
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-3">
          {rules.map((rule, index) => (
            <Reveal key={rule.id} delay={index * 0.08}>
              <article className="chrome-card h-full p-6">
                <div className="mb-6 flex items-center justify-between">
                  <span className="rounded-full border border-accent/20 bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent-strong">
                    البند {formatArabicNumber(rule.sortOrder)}
                  </span>
                  <span className="text-[11px] font-bold tracking-[0.24em] text-white/34">0{index + 1}</span>
                </div>
                <h3 className="text-xl font-bold text-white">{rule.title}</h3>
                <p className="mt-4 line-clamp-5 text-sm leading-7 text-white/62">{rule.content}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="rounded-[30px] border border-white/8 bg-white/[0.03] px-6 py-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <p className="max-w-2xl text-sm leading-7 text-white/62">
                تستطيع فتح الصفحة الكاملة لقراءة كل القوانين بالتفصيل، مع نفس الأسلوب المرتب وبنفس الهوية البصرية.
              </p>
              <Link href="/rules" className={buttonStyles("secondary")}>
                <ArrowLeft className="h-4 w-4" />
                عرض جميع القوانين
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
