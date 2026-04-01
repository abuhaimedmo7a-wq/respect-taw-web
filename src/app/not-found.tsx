import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-shell flex min-h-screen flex-col items-center justify-center gap-6 text-center">
      <span className="rounded-full border border-accent/20 bg-accent/8 px-4 py-2 text-xs font-bold tracking-[0.16em] text-accent-strong">
        404
      </span>
      <h1 className="headline-display text-4xl font-bold text-white">الصفحة غير موجودة</h1>
      <p className="max-w-xl text-sm leading-8 text-white/62">
        يبدو أن الرابط غير صحيح أو أن الصفحة تم نقلها. يمكنك العودة إلى الصفحة الرئيسية ومتابعة التصفح.
      </p>
      <Link href="/" className={buttonStyles("primary")}>
        العودة للرئيسية
      </Link>
    </div>
  );
}
