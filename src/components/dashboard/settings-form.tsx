"use client";

import { LoaderCircle, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DashboardHeader, DashboardMessage, DashboardSection } from "@/components/dashboard/dashboard-primitives";
import { Button } from "@/components/ui/button";
import type { SiteSetting } from "@/generated/prisma/client";

type SettingsFormProps = {
  settings: SiteSetting;
};

export function SettingsForm({ settings }: SettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  function handleSubmit(formData: FormData) {
    const payload = {
      serverName: String(formData.get("serverName") ?? ""),
      brandArabic: String(formData.get("brandArabic") ?? ""),
      heroBadge: String(formData.get("heroBadge") ?? ""),
      heroTitle: String(formData.get("heroTitle") ?? ""),
      heroDescription: String(formData.get("heroDescription") ?? ""),
      welcomeTitle: String(formData.get("welcomeTitle") ?? ""),
      welcomeDescription: String(formData.get("welcomeDescription") ?? ""),
      footerDescription: String(formData.get("footerDescription") ?? ""),
      discordUrl: String(formData.get("discordUrl") ?? ""),
      rulesNotice: String(formData.get("rulesNotice") ?? ""),
    };

    setMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر حفظ الإعدادات." });
        return;
      }

      setMessage({ type: "success", text: "تم حفظ إعدادات الموقع بنجاح." });
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <DashboardHeader
        eyebrow="إعدادات العرض"
        title="التحكم في النصوص الأساسية وهوية الموقع"
        description="من هنا تعدّل العناصر الرئيسية في الصفحة الأولى، أقسام الترحيب، الفوتر، وروابط المجتمع العامة."
        aside={
          <Button type="submit" disabled={isPending}>
            {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            حفظ التغييرات
          </Button>
        }
      />

      <DashboardSection
        title="هوية الموقع"
        description="هذه الحقول تتحكم في الاسم الظاهر والعنوان الرئيسي والانطباع الأول في الواجهة."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="serverName" className="label-shell">
              اسم السيرفر بالإنجليزية
            </label>
            <input id="serverName" name="serverName" defaultValue={settings.serverName} className="input-shell" required />
          </div>
          <div>
            <label htmlFor="brandArabic" className="label-shell">
              الاسم العربي
            </label>
            <input id="brandArabic" name="brandArabic" defaultValue={settings.brandArabic} className="input-shell" required />
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="heroBadge" className="label-shell">
            الشارة العليا
          </label>
          <input id="heroBadge" name="heroBadge" defaultValue={settings.heroBadge} className="input-shell" required />
        </div>

        <div className="mt-5">
          <label htmlFor="heroTitle" className="label-shell">
            عنوان الواجهة الرئيسية
          </label>
          <textarea id="heroTitle" name="heroTitle" defaultValue={settings.heroTitle} className="textarea-shell min-h-28" required />
        </div>

        <div className="mt-5">
          <label htmlFor="heroDescription" className="label-shell">
            وصف الواجهة الرئيسية
          </label>
          <textarea
            id="heroDescription"
            name="heroDescription"
            defaultValue={settings.heroDescription}
            className="textarea-shell"
            required
          />
        </div>
      </DashboardSection>

      <DashboardSection
        title="أقسام المحتوى"
        description="هنا تعدّل النصوص التي تظهر أسفل الواجهة الرئيسية وفي نهاية الموقع."
      >
        <div className="grid gap-5">
          <div>
            <label htmlFor="welcomeTitle" className="label-shell">
              عنوان قسم الترحيب
            </label>
            <input id="welcomeTitle" name="welcomeTitle" defaultValue={settings.welcomeTitle} className="input-shell" required />
          </div>

          <div>
            <label htmlFor="welcomeDescription" className="label-shell">
              نص الترحيب
            </label>
            <textarea
              id="welcomeDescription"
              name="welcomeDescription"
              defaultValue={settings.welcomeDescription}
              className="textarea-shell"
              required
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="footerDescription" className="label-shell">
                وصف الفوتر
              </label>
              <textarea
                id="footerDescription"
                name="footerDescription"
                defaultValue={settings.footerDescription}
                className="textarea-shell min-h-28"
                required
              />
            </div>
            <div>
              <label htmlFor="discordUrl" className="label-shell">
                رابط الديسكورد
              </label>
              <input id="discordUrl" name="discordUrl" defaultValue={settings.discordUrl ?? ""} className="input-shell" />
            </div>
          </div>
        </div>
      </DashboardSection>

      <DashboardSection
        title="تنويه القوانين"
        description="النص الموجود هنا يظهر في صفحة القوانين كتنبيه ثابت للإدارة أو اللاعبين."
      >
        <label htmlFor="rulesNotice" className="label-shell">
          نص التنويه
        </label>
        <textarea
          id="rulesNotice"
          name="rulesNotice"
          defaultValue={settings.rulesNotice}
          className="textarea-shell min-h-32"
          required
        />
      </DashboardSection>

      {message ? <DashboardMessage type={message.type} text={message.text} /> : null}
    </form>
  );
}
