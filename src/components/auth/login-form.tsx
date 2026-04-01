"use client";

import { LoaderCircle } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  function handleSubmit(formData: FormData) {
    const username = String(formData.get("username") ?? "");
    const password = String(formData.get("password") ?? "");

    setMessage(null);

    startTransition(async () => {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        setMessage({
          type: "error",
          text: "تعذر تسجيل الدخول. تأكد من البيانات أو من أن الحساب غير موقوف.",
        });
        return;
      }

      setMessage({ type: "success", text: "تم تسجيل الدخول بنجاح، جارٍ نقلك..." });
      const callbackUrl = searchParams.get("callbackUrl") || "/";
      router.push(callbackUrl);
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="username" className="label-shell">
          اسم المستخدم
        </label>
        <input id="username" name="username" className="input-shell" placeholder="اكتب اسم المستخدم" required />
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
          placeholder="اكتب كلمة المرور"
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
        تسجيل الدخول
      </Button>
    </form>
  );
}
