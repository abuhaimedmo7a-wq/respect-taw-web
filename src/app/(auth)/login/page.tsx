import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { requireGuest } from "@/lib/auth-guards";

export default async function LoginPage() {
  await requireGuest();

  return (
    <AuthShell
      title="تسجيل الدخول"
      description="ادخل إلى حسابك للوصول إلى صفحات المجتمع أو لوحة التحكم حسب صلاحياتك داخل الموقع."
      footerText="ليس لديك حساب؟"
      footerLinkHref="/register"
      footerLinkLabel="إنشاء حساب جديد"
    >
      <LoginForm />
    </AuthShell>
  );
}
