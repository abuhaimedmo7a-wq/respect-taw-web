"use client";

import { LoaderCircle, Plus, Save, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { Streamer } from "@/generated/prisma/client";

type StreamersManagerProps = {
  streamers: Streamer[];
};

type Feedback = {
  type: "error" | "success";
  text: string;
};

async function uploadImage(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  const result = (await response.json()) as { message?: string; url?: string };

  if (!response.ok || !result.url) {
    throw new Error(result.message ?? "تعذر رفع الصورة.");
  }

  return result;
}

function ImageUploadField({
  imageUrl,
  onImageUrlChange,
  onUploadMessage,
  isUploading,
  onFileSelected,
  inputId,
}: {
  imageUrl: string;
  onImageUrlChange: (value: string) => void;
  onUploadMessage: Feedback | null;
  isUploading: boolean;
  onFileSelected: (file: File) => void;
  inputId: string;
}) {
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={`${inputId}-url`} className="label-shell">
          رابط الصورة
        </label>
        <input
          id={`${inputId}-url`}
          value={imageUrl}
          onChange={(event) => onImageUrlChange(event.target.value)}
          className="input-shell"
          placeholder="اتركه فارغًا أو ألصق رابط صورة خارجي"
        />
      </div>

      <div>
        <label htmlFor={`${inputId}-file`} className="label-shell">
          أو ارفع صورة من جهازك
        </label>
        <input
          id={`${inputId}-file`}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (!file) {
              return;
            }

            onFileSelected(file);
            event.currentTarget.value = "";
          }}
          className="block w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white file:ml-3 file:rounded-xl file:border-0 file:bg-accent/14 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-accent-strong"
        />
        <p className="mt-2 text-xs text-white/45">
          الصيغ المدعومة: JPG, PNG, WEBP, AVIF. الحد الأقصى 5MB.
        </p>
      </div>

      {isUploading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm text-white/75">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          جارٍ رفع الصورة...
        </div>
      ) : null}

      {onUploadMessage ? (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm ${
            onUploadMessage.type === "error"
              ? "border-red-500/25 bg-red-500/10 text-red-100"
              : "border-teal/20 bg-teal/10 text-teal"
          }`}
        >
          {onUploadMessage.text}
        </div>
      ) : null}
    </div>
  );
}

function StreamerEditor({ streamer }: { streamer: Streamer }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState(streamer.imageUrl ?? "");
  const [message, setMessage] = useState<Feedback | null>(null);
  const [uploadMessage, setUploadMessage] = useState<Feedback | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFileUpload(file: File) {
    setUploadMessage(null);
    setIsUploading(true);

    try {
      const result = await uploadImage(file);
      setImageUrl(result.url ?? "");
      setUploadMessage({ type: "success", text: result.message ?? "تم رفع الصورة بنجاح." });
    } catch (error) {
      const text = error instanceof Error ? error.message : "تعذر رفع الصورة.";
      setUploadMessage({ type: "error", text });
    } finally {
      setIsUploading(false);
    }
  }

  function handleSave(formData: FormData) {
    const payload = {
      name: String(formData.get("name") ?? ""),
      channelUrl: String(formData.get("channelUrl") ?? ""),
      imageUrl: imageUrl.trim(),
      description: String(formData.get("description") ?? ""),
      sortOrder: Number(formData.get("sortOrder") ?? 0),
      isActive: formData.get("isActive") === "on",
    };

    setMessage(null);

    startTransition(async () => {
      const response = await fetch(`/api/admin/streamers/${streamer.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر تحديث الاستريمر." });
        return;
      }

      setMessage({ type: "success", text: "تم تحديث بيانات الاستريمر." });
      router.refresh();
    });
  }

  function handleDelete() {
    const confirmed = window.confirm("هل تريد حذف هذه البطاقة نهائيًا؟");

    if (!confirmed) {
      return;
    }

    setMessage(null);

    startTransition(async () => {
      const response = await fetch(`/api/admin/streamers/${streamer.id}`, {
        method: "DELETE",
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر حذف الاستريمر." });
        return;
      }

      router.refresh();
    });
  }

  return (
    <div className="dashboard-panel overflow-hidden">
      <div className="grid gap-0 xl:grid-cols-[280px_1fr]">
        <div className="relative min-h-[220px]">
          {imageUrl ? (
            <Image src={imageUrl} alt={streamer.name} fill className="object-cover" />
          ) : (
            <div className="flex h-full min-h-[220px] items-center justify-center bg-[linear-gradient(135deg,rgba(139,92,246,0.32),rgba(217,70,239,0.24))] text-xl font-bold text-white">
              {streamer.name}
            </div>
          )}
        </div>

        <form action={handleSave} className="p-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor={`streamer-name-${streamer.id}`} className="label-shell">
                الاسم
              </label>
              <input
                id={`streamer-name-${streamer.id}`}
                name="name"
                defaultValue={streamer.name}
                className="input-shell"
                required
              />
            </div>
            <div>
              <label htmlFor={`streamer-order-${streamer.id}`} className="label-shell">
                الترتيب
              </label>
              <input
                id={`streamer-order-${streamer.id}`}
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={streamer.sortOrder}
                className="input-shell"
                required
              />
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor={`streamer-channel-${streamer.id}`} className="label-shell">
                رابط القناة
              </label>
              <input
                id={`streamer-channel-${streamer.id}`}
                name="channelUrl"
                defaultValue={streamer.channelUrl}
                className="input-shell"
                required
              />
            </div>

            <ImageUploadField
              imageUrl={imageUrl}
              onImageUrlChange={setImageUrl}
              onUploadMessage={uploadMessage}
              isUploading={isUploading}
              onFileSelected={handleFileUpload}
              inputId={`streamer-image-${streamer.id}`}
            />
          </div>

          <div className="mt-5">
            <label htmlFor={`streamer-description-${streamer.id}`} className="label-shell">
              الوصف
            </label>
            <textarea
              id={`streamer-description-${streamer.id}`}
              name="description"
              defaultValue={streamer.description}
              className="textarea-shell"
              required
            />
          </div>

          <label className="mt-5 flex items-center gap-3 text-sm text-white/72">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={streamer.isActive}
              className="h-4 w-4 rounded border-white/20 bg-transparent"
            />
            إظهار البطاقة في الصفحة العامة
          </label>

          {message ? (
            <div
              className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${
                message.type === "error"
                  ? "border-red-500/25 bg-red-500/10 text-red-100"
                  : "border-teal/20 bg-teal/10 text-teal"
              }`}
            >
              {message.text}
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="submit" disabled={isPending || isUploading}>
              {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              حفظ
            </Button>
            <Button type="button" variant="danger" disabled={isPending} onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
              حذف
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function StreamersManager({ streamers }: StreamersManagerProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState("");
  const [message, setMessage] = useState<Feedback | null>(null);
  const [uploadMessage, setUploadMessage] = useState<Feedback | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFileUpload(file: File) {
    setUploadMessage(null);
    setIsUploading(true);

    try {
      const result = await uploadImage(file);
      setImageUrl(result.url ?? "");
      setUploadMessage({ type: "success", text: result.message ?? "تم رفع الصورة بنجاح." });
    } catch (error) {
      const text = error instanceof Error ? error.message : "تعذر رفع الصورة.";
      setUploadMessage({ type: "error", text });
    } finally {
      setIsUploading(false);
    }
  }

  function handleCreate(formData: FormData) {
    const payload = {
      name: String(formData.get("name") ?? ""),
      channelUrl: String(formData.get("channelUrl") ?? ""),
      imageUrl: imageUrl.trim(),
      description: String(formData.get("description") ?? ""),
      sortOrder: Number(formData.get("sortOrder") ?? 0),
      isActive: formData.get("isActive") === "on",
    };

    setMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/admin/streamers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر إضافة الاستريمر." });
        return;
      }

      setMessage({ type: "success", text: "تمت إضافة الاستريمر بنجاح." });
      setImageUrl("");
      setUploadMessage(null);
      formRef.current?.reset();
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <section className="dashboard-panel p-6 sm:p-8">
        <div className="mb-6">
          <div className="dashboard-chip mb-3">إدارة الاستريمرز</div>
          <h1 className="text-3xl font-bold text-white">إدارة الاستريمرز</h1>
          <p className="mt-2 text-sm leading-7 text-white/58">
            أضف بطاقات الاستريمرز مع الصورة والرابط والوصف، ويمكنك رفع الصور مباشرة من لوحة التحكم بدل
            الاعتماد على روابط خارجية فقط.
          </p>
        </div>

        <form ref={formRef} action={handleCreate} className="grid gap-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="new-streamer-name" className="label-shell">
                الاسم
              </label>
              <input id="new-streamer-name" name="name" className="input-shell" required />
            </div>
            <div>
              <label htmlFor="new-streamer-order" className="label-shell">
                الترتيب
              </label>
              <input
                id="new-streamer-order"
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={streamers.length + 1}
                className="input-shell"
                required
              />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="new-streamer-channel" className="label-shell">
                رابط القناة
              </label>
              <input id="new-streamer-channel" name="channelUrl" className="input-shell" required />
            </div>

            <ImageUploadField
              imageUrl={imageUrl}
              onImageUrlChange={setImageUrl}
              onUploadMessage={uploadMessage}
              isUploading={isUploading}
              onFileSelected={handleFileUpload}
              inputId="new-streamer-image"
            />
          </div>

          <div>
            <label htmlFor="new-streamer-description" className="label-shell">
              الوصف
            </label>
            <textarea id="new-streamer-description" name="description" className="textarea-shell" required />
          </div>

          <label className="flex items-center gap-3 text-sm text-white/72">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-white/20 bg-transparent" />
            إظهار البطاقة مباشرة في الموقع
          </label>

          {imageUrl ? (
            <div className="dashboard-inset relative h-48 overflow-hidden">
              <Image src={imageUrl} alt="معاينة صورة الاستريمر" fill className="object-cover" />
            </div>
          ) : null}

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

          <div>
            <Button type="submit" disabled={isPending || isUploading}>
              {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              إضافة استريمر
            </Button>
          </div>
        </form>
      </section>

      <section className="space-y-4">
        {streamers.map((streamer) => (
          <StreamerEditor key={streamer.id} streamer={streamer} />
        ))}
      </section>
    </div>
  );
}
