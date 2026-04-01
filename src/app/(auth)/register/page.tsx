import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { requireGuest } from "@/lib/auth-guards";

export default async function RegisterPage() {
  await requireGuest();

  return (
    <AuthShell
      title="إنشاء حساب"
      description="أنشئ حسابًا جديدًا داخل موقع السيرفر مع تحقق واضح من المدخلات ورسائل عربية مفهومة."
      footerText="لديك حساب بالفعل؟"
      footerLinkHref="/login"
      footerLinkLabel="تسجيل الدخول"
    >
      <RegisterForm />
    </AuthShell>
  );
}
