"use client";

import { Camera, LoaderCircle, Save, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, buttonStyles } from "@/components/ui/button";

type ProfileEditorProps = {
  profile: {
    username: string;
    roleLabel: string;
    statusLabel: string;
    statusTone: "active" | "suspended";
    avatarUrl: string | null;
    bio: string | null;
    createdAtLabel: string;
    lastLoginLabel: string;
    permissions: string[];
  };
};

type Feedback = {
  type: "error" | "success";
  text: string;
};

async function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/profile/avatar", {
    method: "POST",
    body: formData,
  });

  const result = (await response.json()) as { message?: string; url?: string };

  if (!response.ok || !result.url) {
    throw new Error(result.message ?? "تعذر رفع صورة الحساب.");
  }

  return result;
}

export function ProfileEditor({ profile }: ProfileEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "");
  const [message, setMessage] = useState<Feedback | null>(null);
  const [uploadMessage, setUploadMessage] = useState<Feedback | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFileSelected(file: File) {
    setUploadMessage(null);
    setIsUploading(true);

    try {
      const result = await uploadAvatar(file);
      setAvatarUrl(result.url ?? "");
      setUploadMessage({ type: "success", text: result.message ?? "تم رفع صورة الحساب بنجاح." });
    } catch (error) {
      const text = error instanceof Error ? error.message : "تعذر رفع صورة الحساب.";
      setUploadMessage({ type: "error", text });
    } finally {
      setIsUploading(false);
    }
  }

  function handleSubmit(formData: FormData) {
    const payload = {
      avatarUrl: avatarUrl.trim(),
      bio: String(formData.get("bio") ?? ""),
    };

    setMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({
          type: "error",
          text: result.message ?? "تعذر تحديث الملف الشخصي.",
        });
        return;
      }

      setMessage({
        type: "success",
        text: result.message ?? "تم تحديث الملف الشخصي بنجاح.",
      });
      router.refresh();
    });
  }

  return (
    <section className="section-space">
      <div className="container-shell grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <div className="panel gold-ring overflow-hidden p-6 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="relative h-36 w-36 overflow-hidden rounded-full border-[6px] border-accent bg-black/20 shadow-[0_0_0_6px_rgba(143,88,255,0.14)]">
                {avatarUrl ? (
                  <Image src={avatarUrl} alt={profile.username} fill className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,rgba(143,88,255,0.42),rgba(255,88,199,0.24))] text-5xl font-bold text-white">
                    {profile.username.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-2">
                <h1 className="headline-display text-4xl font-bold text-white">{profile.username}</h1>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/78">
                    {profile.roleLabel}
                  </span>
                  <span
                    className={`rounded-full px-4 py-2 text-sm ${
                      profile.statusTone === "active"
                        ? "border border-teal/15 bg-teal/10 text-teal"
                        : "border border-red-500/15 bg-red-500/10 text-red-100"
                    }`}
                  >
                    {profile.statusLabel}
                  </span>
                </div>
              </div>

              <p className="mt-5 max-w-xl text-sm leading-8 text-white/62">
                {profile.bio ?? "لم تتم إضافة نبذة شخصية بعد. يمكنك كتابة تعريف بسيط عن حسابك من النموذج الجانبي."}
              </p>
            </div>
          </div>

          <div className="chrome-card p-6">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-accent-strong" />
              ملخص الحساب
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[24px] border border-white/8 bg-black/18 p-5">
                <div className="text-sm text-white/45">تاريخ الإنشاء</div>
                <div className="mt-2 text-lg font-semibold text-white">{profile.createdAtLabel}</div>
              </div>
              <div className="rounded-[24px] border border-white/8 bg-black/18 p-5">
                <div className="text-sm text-white/45">آخر تسجيل دخول</div>
                <div className="mt-2 text-lg font-semibold text-white">{profile.lastLoginLabel}</div>
              </div>
            </div>

            <div className="mt-5 rounded-[24px] border border-white/8 bg-black/18 p-5">
              <div className="text-sm text-white/45">الصلاحيات الحالية</div>
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.permissions.map((permission) => (
                  <span
                    key={permission}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/74"
                  >
                    {permission}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <Link href="/change-password" className={buttonStyles("secondary")}>
                تغيير كلمة المرور
              </Link>
            </div>
          </div>
        </div>

        <form action={handleSubmit} className="panel overflow-hidden p-6 sm:p-8">
          <div className="mb-8">
            <div className="inline-flex rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-xs font-bold tracking-[0.16em] text-accent-strong">
              الملف الشخصي
            </div>
            <h2 className="headline-display mt-4 text-3xl font-bold text-white">تعديل معلومات الحساب</h2>
            <p className="mt-3 text-sm leading-8 text-white/62">
              يمكنك رفع صورة شخصية أو إدخال رابط صورة، ثم كتابة نبذة مختصرة تظهر داخل صفحة البروفايل.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label htmlFor="avatarUrl" className="label-shell">
                رابط صورة الحساب
              </label>
              <input
                id="avatarUrl"
                value={avatarUrl}
                onChange={(event) => setAvatarUrl(event.target.value)}
                className="input-shell"
                placeholder="ألصق رابط صورة أو استخدم الرفع المباشر"
              />
            </div>

            <div>
              <label htmlFor="avatarUpload" className="label-shell">
                أو ارفع صورة من جهازك
              </label>
              <input
                id="avatarUpload"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (!file) {
                    return;
                  }

                  void handleFileSelected(file);
                  event.currentTarget.value = "";
                }}
                className="block w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white file:ml-3 file:rounded-xl file:border-0 file:bg-accent/14 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-accent-strong"
              />
              <p className="mt-2 text-xs text-white/45">
                الصيغ المدعومة: JPG, PNG, WEBP, AVIF. الحد الأقصى 5MB.
              </p>
            </div>

            {isUploading ? (
              <div className="rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm text-white/76">
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  جارٍ رفع الصورة...
                </span>
              </div>
            ) : null}

            {uploadMessage ? (
              <div
                className={`rounded-2xl border px-4 py-3 text-sm ${
                  uploadMessage.type === "error"
                    ? "border-red-500/25 bg-red-500/10 text-red-100"
                    : "border-teal/20 bg-teal/10 text-teal"
                }`}
              >
                {uploadMessage.text}
              </div>
            ) : null}

            <div>
              <label htmlFor="bio" className="label-shell">
                النبذة الشخصية
              </label>
              <textarea
                id="bio"
                name="bio"
                defaultValue={profile.bio ?? ""}
                className="textarea-shell min-h-40"
                placeholder="اكتب نبذة بسيطة عن حسابك أو دورك داخل المجتمع"
              />
            </div>
          </div>

          {message ? (
            <div
              className={`mt-5 rounded-2xl border px-4 py-3 text-sm ${
                message.type === "error"
                  ? "border-red-500/25 bg-red-500/10 text-red-100"
                  : "border-teal/20 bg-teal/10 text-teal"
              }`}
            >
              {message.text}
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="submit" disabled={isPending || isUploading}>
              {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              حفظ الملف الشخصي
            </Button>
            <div className="inline-flex items-center gap-2 rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-white/62">
              <Camera className="h-4 w-4 text-accent-strong" />
              تظهر الصورة والنبذة مباشرة بعد الحفظ
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
