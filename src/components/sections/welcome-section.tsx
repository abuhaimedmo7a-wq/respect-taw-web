import { Shield, Sparkles, Users } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

type WelcomeSectionProps = {
  title: string;
  description: string;
};

const cards = [
  {
    icon: Shield,
    title: "إدارة منظمة",
    description:
      "كل ما يتعلق بالمحتوى والقوانين والاستريمرز والمستخدمين أصبح مرتبًا داخل لوحة تحكم أكثر وضوحًا وسهولة.",
  },
  {
    icon: Users,
    title: "لغة مجتمع واضحة",
    description:
      "الواجهة العربية أصبحت جزءًا من الهوية نفسها، وليست مجرد ترجمة سطحية أو تنسيق عام قابل للاستبدال.",
  },
  {
    icon: Sparkles,
    title: "تفاصيل محسوبة",
    description:
      "المسافات، الظلال، والخلفيات تم ضبطها لتمنح إحساسًا فاخرًا من غير أن تبدو الواجهة ثقيلة أو مصطنعة.",
  },
];

export function WelcomeSection({ title, description }: WelcomeSectionProps) {
  return (
    <section className="section-space">
      <div className="container-shell space-y-10">
        <Reveal>
          <SectionHeading eyebrow="جو المجتمع" title={title} description={description} />
        </Reveal>

        <div className="grid gap-5 xl:grid-cols-[1.04fr_0.96fr]">
          <Reveal>
            <div className="editorial-frame panel h-full p-6 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-[0.86fr_1.14fr]">
                <div className="space-y-4">
                  <span className="glass-strip inline-flex rounded-full px-4 py-2 text-xs font-bold tracking-[0.2em] text-accent-strong">
                    COMMUNITY NOTE
                  </span>
                  <h3 className="headline-display text-3xl font-bold leading-[1.18] text-white">
                    التصميم الآن يركز على وقار المجتمع وانطباعه الأول أكثر من مجرد العرض البصري التقليدي.
                  </h3>
                </div>

                <div className="space-y-4 text-sm leading-8 text-white/66">
                  <p>
                    هذا القسم يشرح فكرة الموقع بصريًا: كل صفحة صارت تحمل نفس المزاج الداكن البنفسجي، لكن مع توزيع مختلف
                    ومدروس يمنع التكرار بين الأقسام ويجعل التنقل أخف وأوضح.
                  </p>
                  <p>
                    النتيجة هي واجهة أقرب لمنصة مجتمع حقيقية: أكثر ثقة، أكثر هدوءًا، وأبعد عن القوالب العامة التي تجعل
                    المشاريع تبدو متشابهة.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
            {cards.map((card, index) => (
              <Reveal key={card.title} delay={index * 0.08}>
                <div className="chrome-card h-full p-6">
                  <div className="flex items-start gap-4">
                    <div className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-accent/18 bg-accent/10 text-accent-strong">
                      <card.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{card.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-white/64">{card.description}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
