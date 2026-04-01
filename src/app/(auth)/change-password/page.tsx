import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { requireUser } from "@/lib/auth-guards";

export default async function ChangePasswordPage() {
  const user = await requireUser();

  if (!user.mustChangePassword) {
    if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
      redirect("/dashboard");
    }

    redirect("/");
  }

  return (
    <AuthShell
      title="تغيير كلمة المرور"
      description="تحديث كلمة المرور مطلوب قبل متابعة استخدام الحساب لضمان الأمان واستكمال الدخول بشكل صحيح."
      footerText="إذا أردت استخدام حساب مختلف أو إنشاء حساب جديد"
      footerLinkHref="#auth-exit-actions"
      footerLinkLabel="استخدم الخيارات أسفل النموذج"
    >
      <ChangePasswordForm />
    </AuthShell>
  );
}
