import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/ui/reveal";

type FeaturedStreamersProps = {
  streamers: Array<{
    id: string;
    name: string;
    description: string;
    channelUrl: string;
    imageUrl: string | null;
  }>;
};

export function FeaturedStreamers({ streamers }: FeaturedStreamersProps) {
  return (
    <section className="relative overflow-hidden border-y border-accent/20 bg-[#160329] py-20">
      <div className="pattern-float absolute inset-0 opacity-40" />
      <div className="container-shell relative z-10">
        <Reveal>
          <div className="mb-12 text-center">
            <h2 className="headline-display text-4xl font-bold text-white sm:text-5xl">شاهد أفضل البثوث</h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-white/72">
              تابع أفضل صناع المحتوى المرتبطين بالسيرفر في بطاقات واضحة وسريعة الوصول.
            </p>
          </div>
        </Reveal>

        {streamers.length === 0 ? (
          <EmptyState
            title="لا يوجد استريمرز ظاهرون الآن"
            description="بمجرد إضافة الاستريمرز من لوحة التحكم سيظهرون هنا داخل الشبكة الرئيسية."
          />
        ) : (
          <div className="relative mx-auto max-w-6xl">
            <div className="hidden items-center justify-between lg:flex">
              <div className="absolute -left-20 top-1/2 z-10 -translate-y-1/2 rounded-full bg-accent p-5 text-white shadow-[0_18px_40px_rgba(143,88,255,0.28)]">
                <ChevronRight className="h-8 w-8" />
              </div>
              <div className="absolute -right-20 top-1/2 z-10 -translate-y-1/2 rounded-full bg-accent p-5 text-white shadow-[0_18px_40px_rgba(143,88,255,0.28)]">
                <ChevronLeft className="h-8 w-8" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {streamers.slice(0, 10).map((streamer) => (
                <Reveal key={streamer.id}>
                  <a
                    href={streamer.channelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[26px] bg-white/[0.06] px-6 py-7 text-center transition hover:-translate-y-1 hover:bg-white/[0.09]"
                  >
                    <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full border-[6px] border-accent bg-[#24123b] shadow-[0_0_0_4px_rgba(143,88,255,0.12)]">
                      {streamer.imageUrl ? (
                        <div className="relative h-28 w-28 overflow-hidden rounded-full bg-black/30">
                          <Image src={streamer.imageUrl} alt={streamer.name} fill className="object-cover" />
                        </div>
                      ) : (
                        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[linear-gradient(135deg,rgba(143,88,255,0.48),rgba(255,88,199,0.28))] text-2xl font-bold text-white">
                          {streamer.name.slice(0, 1)}
                        </div>
                      )}
                    </div>
                    <div className="mt-6 text-2xl font-bold text-white">{streamer.name}</div>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
