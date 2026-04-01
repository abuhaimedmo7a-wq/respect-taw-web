"use client";

import { LoaderCircle, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DashboardHeader, DashboardMessage, DashboardSection } from "@/components/dashboard/dashboard-primitives";
import { Button } from "@/components/ui/button";
import type { Rule } from "@/generated/prisma/client";

type RulesManagerProps = {
  rules: Rule[];
};

function RuleEditor({ rule }: { rule: Rule }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  function handleSave(formData: FormData) {
    const payload = {
      title: String(formData.get("title") ?? ""),
      content: String(formData.get("content") ?? ""),
      sortOrder: Number(formData.get("sortOrder") ?? 0),
    };

    setMessage(null);

    startTransition(async () => {
      const response = await fetch(`/api/admin/rules/${rule.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر تحديث القانون." });
        return;
      }

      setMessage({ type: "success", text: "تم تحديث القانون." });
      router.refresh();
    });
  }

  function handleDelete() {
    const confirmed = window.confirm("هل أنت متأكد من حذف هذا القانون؟");

    if (!confirmed) {
      return;
    }

    setMessage(null);

    startTransition(async () => {
      const response = await fetch(`/api/admin/rules/${rule.id}`, {
        method: "DELETE",
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر حذف القانون." });
        return;
      }

      router.refresh();
    });
  }

  return (
    <form action={handleSave} className="dashboard-panel p-5">
      <div className="grid gap-5 md:grid-cols-[120px_1fr]">
        <div>
          <label htmlFor={`sortOrder-${rule.id}`} className="label-shell">
            الترتيب
          </label>
          <input
            id={`sortOrder-${rule.id}`}
            name="sortOrder"
            type="number"
            min={0}
            defaultValue={rule.sortOrder}
            className="input-shell"
            required
          />
        </div>
        <div>
          <label htmlFor={`title-${rule.id}`} className="label-shell">
            عنوان القانون
          </label>
          <input
            id={`title-${rule.id}`}
            name="title"
            defaultValue={rule.title}
            className="input-shell"
            required
          />
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor={`content-${rule.id}`} className="label-shell">
          نص القانون
        </label>
        <textarea
          id={`content-${rule.id}`}
          name="content"
          defaultValue={rule.content}
          className="textarea-shell"
          required
        />
      </div>

      {message ? <DashboardMessage type={message.type} text={message.text} className="mt-4" /> : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          حفظ
        </Button>
        <Button type="button" variant="danger" disabled={isPending} onClick={handleDelete}>
          <Trash2 className="h-4 w-4" />
          حذف
        </Button>
      </div>
    </form>
  );
}

export function RulesManager({ rules }: RulesManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  function handleCreate(formData: FormData) {
    const payload = {
      title: String(formData.get("title") ?? ""),
      content: String(formData.get("content") ?? ""),
      sortOrder: Number(formData.get("sortOrder") ?? 0),
    };

    setMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/admin/rules", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر إضافة القانون." });
        return;
      }

      setMessage({ type: "success", text: "تمت إضافة القانون بنجاح." });
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="إدارة القوانين"
        title="تنظيم القوانين داخل لوحة واحدة أكثر وضوحًا"
        description="أضف القوانين أو عدّلها أو احذفها مع الحفاظ على الترتيب الذي تظهر به داخل الصفحة العامة."
      />

      <DashboardSection
        title="إضافة قانون جديد"
        description="أدخل رقم الترتيب والعنوان والنص، وسيظهر القانون مباشرة ضمن القائمة بعد الحفظ."
      >
        <form action={handleCreate} className="grid gap-5">
          <div className="grid gap-5 md:grid-cols-[120px_1fr]">
            <div>
              <label htmlFor="new-rule-order" className="label-shell">
                الترتيب
              </label>
              <input id="new-rule-order" name="sortOrder" type="number" min={0} defaultValue={rules.length + 1} className="input-shell" required />
            </div>
            <div>
              <label htmlFor="new-rule-title" className="label-shell">
                عنوان القانون
              </label>
              <input id="new-rule-title" name="title" className="input-shell" required />
            </div>
          </div>

          <div>
            <label htmlFor="new-rule-content" className="label-shell">
              نص القانون
            </label>
            <textarea id="new-rule-content" name="content" className="textarea-shell" required />
          </div>

          {message ? <DashboardMessage type={message.type} text={message.text} /> : null}

          <div>
            <Button type="submit" disabled={isPending}>
              {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              إضافة قانون
            </Button>
          </div>
        </form>
      </DashboardSection>

      <section className="space-y-4">
        {rules.map((rule) => (
          <RuleEditor key={rule.id} rule={rule} />
        ))}
      </section>
    </div>
  );
}
