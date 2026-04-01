"use client";

import { LoaderCircle, RadioTower, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DashboardHeader, DashboardMessage, DashboardSection } from "@/components/dashboard/dashboard-primitives";
import { Button } from "@/components/ui/button";
import type { SiteSetting } from "@/generated/prisma/client";

type ServerStatusFormProps = {
  settings: SiteSetting;
};

export function ServerStatusForm({ settings }: ServerStatusFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  function handleSubmit(formData: FormData) {
    const payload = {
      isServerOnline: formData.get("isServerOnline") === "on",
      playersOnline: Number(formData.get("playersOnline") ?? 0),
      maxPlayers: Number(formData.get("maxPlayers") ?? 1),
      serverStatusTitle: String(formData.get("serverStatusTitle") ?? ""),
      serverStatusBody: String(formData.get("serverStatusBody") ?? ""),
      serverIp: String(formData.get("serverIp") ?? ""),
      connectUrl: String(formData.get("connectUrl") ?? ""),
    };

    setMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/admin/server-status", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر تحديث حالة السيرفر." });
        return;
      }

      setMessage({ type: "success", text: "تم تحديث حالة السيرفر بنجاح." });
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <DashboardHeader
        eyebrow="حالة السيرفر"
        title="إدارة المؤشرات الظاهرة في الواجهة العامة"
        description="تحكم في حالة الاتصال وعدد اللاعبين والنص المختصر الذي يراه الأعضاء داخل الصفحة الرئيسية وبوابة الدخول."
        aside={
          <Button type="submit" disabled={isPending}>
            {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            حفظ الإعدادات
          </Button>
        }
      />

      <DashboardSection
        title="المؤشر المباشر"
        description="هذه القيم تمثل الحالة الحالية للسيرفر كما ستظهر في الواجهة."
      >
        <div className="dashboard-inset p-5">
          <label className="flex items-center gap-3 text-sm text-white/80">
            <input
              type="checkbox"
              name="isServerOnline"
              defaultChecked={settings.isServerOnline}
              className="h-4 w-4 rounded border-white/20 bg-transparent"
            />
            السيرفر متصل وجاهز لاستقبال اللاعبين
          </label>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="playersOnline" className="label-shell">
              عدد اللاعبين الحالي
            </label>
            <input
              id="playersOnline"
              name="playersOnline"
              type="number"
              min={0}
              defaultValue={settings.playersOnline}
              className="input-shell"
              required
            />
          </div>
          <div>
            <label htmlFor="maxPlayers" className="label-shell">
              الحد الأقصى للاعبين
            </label>
            <input
              id="maxPlayers"
              name="maxPlayers"
              type="number"
              min={1}
              defaultValue={settings.maxPlayers}
              className="input-shell"
              required
            />
          </div>
        </div>

        <div className="mt-5 dashboard-inset p-5">
          <div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-white">
            <RadioTower className="h-4 w-4 text-accent-strong" />
            المعاينة الحالية
          </div>
          <div className={`text-lg font-semibold ${settings.isServerOnline ? "text-teal" : "text-red-100"}`}>
            {settings.isServerOnline ? "متصل" : "غير متاح"}
          </div>
          <div className="mt-2 text-sm text-white/62">
            {settings.playersOnline} / {settings.maxPlayers} لاعب
          </div>
        </div>
      </DashboardSection>

      <DashboardSection
        title="النصوص والروابط"
        description="تحكم في النصوص التي تشرح الحالة ورابط الانضمام أو أمر الاتصال."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="serverStatusTitle" className="label-shell">
              عنوان حالة السيرفر
            </label>
            <input
              id="serverStatusTitle"
              name="serverStatusTitle"
              defaultValue={settings.serverStatusTitle}
              className="input-shell"
              required
            />
          </div>
          <div>
            <label htmlFor="serverIp" className="label-shell">
              عنوان السيرفر أو أمر الاتصال
            </label>
            <input
              id="serverIp"
              name="serverIp"
              defaultValue={settings.serverIp ?? ""}
              className="input-shell"
              placeholder="مثال: connect 123.123.123.123"
            />
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="serverStatusBody" className="label-shell">
            وصف الحالة المختصر
          </label>
          <textarea
            id="serverStatusBody"
            name="serverStatusBody"
            defaultValue={settings.serverStatusBody}
            className="textarea-shell"
            required
          />
        </div>

        <div className="mt-5">
          <label htmlFor="connectUrl" className="label-shell">
            رابط الدخول للسيرفر
          </label>
          <input
            id="connectUrl"
            name="connectUrl"
            defaultValue={settings.connectUrl ?? ""}
            className="input-shell"
            placeholder="fivem:// أو رابط خارجي"
          />
        </div>
      </DashboardSection>

      {message ? <DashboardMessage type={message.type} text={message.text} /> : null}
    </form>
  );
}
