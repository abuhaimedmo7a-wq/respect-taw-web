"use client";

import { LoaderCircle } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

export function RegisterForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  function handleSubmit(formData: FormData) {
    const payload = {
      username: String(formData.get("username") ?? ""),
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    };

    setMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/register", {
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
          text: result.message ?? "تعذر إنشاء الحساب. حاول مرة أخرى.",
        });
        return;
      }

      await signIn("credentials", {
        username: payload.username,
        password: payload.password,
        redirect: false,
      });

      setMessage({ type: "success", text: "تم إنشاء الحساب بنجاح، جارٍ نقلك..." });
      router.push("/");
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="username" className="label-shell">
          اسم المستخدم
        </label>
        <input id="username" name="username" className="input-shell" placeholder="مثال: Player_01" required />
      </div>

      <div>
        <label htmlFor="password" className="label-shell">
          كلمة المرور
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="input-shell"
          placeholder="على الأقل 8 أحرف"
          required
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="label-shell">
          تأكيد كلمة المرور
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          className="input-shell"
          placeholder="أعد كتابة كلمة المرور"
          required
        />
      </div>

      <p className="text-xs leading-6 text-white/46">
        يسمح في اسم المستخدم بالحروف الإنجليزية والأرقام والشرطة السفلية فقط للحفاظ على التنظيم.
      </p>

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
        إنشاء الحساب
      </Button>
    </form>
  );
}
