"use client";

import { LoaderCircle, ShieldCheck } from "lucide-react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

export function ChangePasswordForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isLeaving, setIsLeaving] = useState<"login" | "register" | null>(null);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  function handleSubmit(formData: FormData) {
    const payload = {
      currentPassword: String(formData.get("currentPassword") ?? ""),
      newPassword: String(formData.get("newPassword") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    };

    setMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({
          type: "error",
          text: result.message ?? "تعذر تحديث كلمة المرور.",
        });
        return;
      }

      setMessage({
        type: "success",
        text: "تم تحديث كلمة المرور بنجاح، جارٍ فتح لوحة التحكم...",
      });
      router.push("/dashboard");
      router.refresh();
    });
  }

  async function handleExit(target: "login" | "register") {
    setIsLeaving(target);
    await signOut({
      callbackUrl: target === "login" ? "/login" : "/register",
    });
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      <div className="rounded-2xl border border-accent/20 bg-accent/8 px-4 py-4 text-sm leading-7 text-white/72">
        <div className="mb-2 flex items-center gap-2 font-semibold text-accent-strong">
          <ShieldCheck className="h-4 w-4" />
          خطوة أمان مطلوبة
        </div>
        هذا الحساب مفعّل بخاصية تغيير كلمة المرور عند أول تسجيل دخول. أدخل كلمة المرور الحالية ثم اختر كلمة
        جديدة قوية للمتابعة.
      </div>

      <div>
        <label htmlFor="currentPassword" className="label-shell">
          كلمة المرور الحالية
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          className="input-shell"
          placeholder="أدخل كلمة المرور الحالية"
          required
        />
      </div>

      <div>
        <label htmlFor="newPassword" className="label-shell">
          كلمة المرور الجديدة
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          className="input-shell"
          placeholder="اختر كلمة مرور أقوى"
          required
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="label-shell">
          تأكيد كلمة المرور الجديدة
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          className="input-shell"
          placeholder="أعد كتابة كلمة المرور الجديدة"
          required
        />
      </div>

      {message ? (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm ${
            message.type === "error"
              ? "border-red-500/25 bg-red-500/10 text-red-100"
              : "border-teal/20 bg-teal/10 text-teal"
          }`}
        >
          {message.text}
        </div>
      ) : null}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
        تحديث كلمة المرور
      </Button>

      <div id="auth-exit-actions" className="space-y-3 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
        <div className="text-sm leading-7 text-white/60">
          إذا أردت استخدام حساب مختلف أو إنشاء حساب جديد، يمكنك تسجيل الخروج من هنا.
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            disabled={isPending || isLeaving !== null}
            onClick={() => handleExit("login")}
          >
            {isLeaving === "login" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
            العودة لتسجيل الدخول
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full border border-white/10"
            disabled={isPending || isLeaving !== null}
            onClick={() => handleExit("register")}
          >
            {isLeaving === "register" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
            إنشاء حساب جديد
          </Button>
        </div>
      </div>
    </form>
  );
}
