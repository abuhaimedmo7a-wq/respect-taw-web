"use client";

import { LoaderCircle, Save, Search, ShieldCheck, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { DashboardHeader, DashboardMessage } from "@/components/dashboard/dashboard-primitives";
import { Button } from "@/components/ui/button";
import type { Role, User, UserStatus } from "@/generated/prisma/client";
import { formatDate } from "@/lib/utils";

type UsersManagerProps = {
  users: User[];
  actorRole: Role;
  currentUserId: string;
  query: string;
};

type PermissionState = {
  canManageSettings: boolean;
  canManageRules: boolean;
  canManageStreamers: boolean;
  canManageUsers: boolean;
  canManageServer: boolean;
  canUploadMedia: boolean;
};

const permissionLabels: Array<{
  key: keyof PermissionState;
  title: string;
  description: string;
}> = [
  {
    key: "canManageSettings",
    title: "إعدادات الموقع",
    description: "تعديل الصفحة الرئيسية والنصوص العامة وروابط الموقع.",
  },
  {
    key: "canManageRules",
    title: "القوانين",
    description: "إضافة القوانين أو تعديلها أو حذفها من لوحة التحكم.",
  },
  {
    key: "canManageStreamers",
    title: "الاستريمرز",
    description: "إدارة بطاقات الاستريمرز ومحتوى هذا القسم.",
  },
  {
    key: "canManageUsers",
    title: "المستخدمون",
    description: "البحث عن الحسابات وتعديل حالتها أو حذفها بحسب الدور.",
  },
  {
    key: "canManageServer",
    title: "حالة السيرفر",
    description: "تحديث حالة السيرفر وعدد اللاعبين ورابط الاتصال.",
  },
  {
    key: "canUploadMedia",
    title: "رفع الصور",
    description: "رفع الصور من لوحة التحكم دون الحاجة لباقي أقسام الإدارة.",
  },
];

function roleLabel(role: Role) {
  switch (role) {
    case "SUPER_ADMIN":
      return "سوبر أدمن";
    case "ADMIN":
      return "أدمن";
    default:
      return "مستخدم";
  }
}

function getPermissions(user: User): PermissionState {
  return {
    canManageSettings: user.canManageSettings,
    canManageRules: user.canManageRules,
    canManageStreamers: user.canManageStreamers,
    canManageUsers: user.canManageUsers,
    canManageServer: user.canManageServer,
    canUploadMedia: user.canUploadMedia,
  };
}

function emptyPermissions(): PermissionState {
  return {
    canManageSettings: false,
    canManageRules: false,
    canManageStreamers: false,
    canManageUsers: false,
    canManageServer: false,
    canUploadMedia: false,
  };
}

function PermissionToggle({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label
      className={`rounded-[22px] border px-4 py-4 transition ${
        disabled
          ? "border-white/8 bg-black/15 text-white/40"
          : checked
            ? "border-accent/25 bg-accent/8 text-white"
            : "border-white/10 bg-black/20 text-white/72"
      }`}
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-1 h-4 w-4 rounded border-white/20 bg-transparent"
        />
        <div>
          <div className="font-semibold">{title}</div>
          <div className="mt-1 text-xs leading-6 text-white/55">{description}</div>
        </div>
      </div>
    </label>
  );
}

function UserCard({
  user,
  actorRole,
  currentUserId,
}: {
  user: User;
  actorRole: Role;
  currentUserId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [role, setRole] = useState<Role>(user.role);
  const [status, setStatus] = useState<UserStatus>(user.status);
  const [permissions, setPermissions] = useState<PermissionState>(getPermissions(user));

  const isSelf = user.id === currentUserId;
  const isSuperTarget = user.role === "SUPER_ADMIN";
  const isActorSuperAdmin = actorRole === "SUPER_ADMIN";
  const canEditRole = isActorSuperAdmin && !isSelf && !isSuperTarget;
  const canEditPermissions = isActorSuperAdmin && !isSelf && !isSuperTarget && role === "ADMIN";
  const canDelete = !isSelf && user.role !== "SUPER_ADMIN" && (isActorSuperAdmin || user.role === "USER");
  const canEditStatus = !isSelf && (!isSuperTarget || isActorSuperAdmin);

  function updateRole(nextRole: Role) {
    setRole(nextRole);

    if (nextRole !== "ADMIN") {
      setPermissions(emptyPermissions());
    }
  }

  function handlePermissionChange(key: keyof PermissionState, value: boolean) {
    setPermissions((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleUpdate() {
    const nextPermissions = role === "ADMIN" ? permissions : emptyPermissions();

    setMessage(null);

    startTransition(async () => {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role,
          status,
          ...nextPermissions,
        }),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر تحديث بيانات المستخدم." });
        return;
      }

      setMessage({ type: "success", text: "تم حفظ التعديلات بنجاح." });
      router.refresh();
    });
  }

  function handleDelete() {
    if (!canDelete) {
      return;
    }

    const confirmed = window.confirm("هل تريد حذف هذا الحساب نهائيًا؟");

    if (!confirmed) {
      return;
    }

    setMessage(null);

    startTransition(async () => {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setMessage({ type: "error", text: result.message ?? "تعذر حذف المستخدم." });
        return;
      }

      router.refresh();
    });
  }

  const enabledLabels =
    user.role === "SUPER_ADMIN"
      ? ["جميع الصلاحيات"]
      : role === "ADMIN"
        ? permissionLabels.filter((item) => permissions[item.key]).map((item) => item.title)
        : ["بدون صلاحيات إدارية"];

  return (
    <div className="dashboard-panel p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-bold text-white">{user.username}</span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/70">
              {roleLabel(user.role)}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs ${
                status === "ACTIVE"
                  ? "border border-teal/15 bg-teal/10 text-teal"
                  : "border border-red-500/15 bg-red-500/10 text-red-100"
              }`}
            >
              {status === "ACTIVE" ? "نشط" : "موقوف"}
            </span>
            {isSelf ? (
              <span className="rounded-full border border-accent/20 bg-accent/8 px-3 py-1 text-xs text-accent-strong">
                حسابك الحالي
              </span>
            ) : null}
          </div>

          <div className="text-xs text-white/45">أُنشئ في {formatDate(user.createdAt)}</div>

          <div className="flex flex-wrap gap-2 text-xs text-white/55">
            {enabledLabels.map((label) => (
              <span key={label} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                {label}
              </span>
            ))}
          </div>

          {message ? <DashboardMessage type={message.type} text={message.text} /> : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:w-[360px]">
          <div>
            <label className="label-shell">الدور</label>
            <select
              value={role}
              onChange={(event) => updateRole(event.target.value as Role)}
              className="select-shell"
              disabled={!canEditRole}
            >
              <option value="USER">مستخدم</option>
              <option value="ADMIN">أدمن</option>
              <option value="SUPER_ADMIN">سوبر أدمن</option>
            </select>
          </div>

          <div>
            <label className="label-shell">الحالة</label>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as UserStatus)}
              className="select-shell"
              disabled={!canEditStatus || isSuperTarget}
            >
              <option value="ACTIVE">نشط</option>
              <option value="SUSPENDED">موقوف</option>
            </select>
          </div>
        </div>
      </div>

      <div className="dashboard-inset mt-5 p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="h-4 w-4 text-accent-strong" />
          الصلاحيات الدقيقة
        </div>

        {role !== "ADMIN" ? (
          <div className="text-sm leading-7 text-white/58">
            الصلاحيات التفصيلية تتفعّل فقط عندما يكون الدور <span className="text-white">ADMIN</span>.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {permissionLabels.map((item) => (
              <PermissionToggle
                key={item.key}
                title={item.title}
                description={item.description}
                checked={permissions[item.key]}
                disabled={!canEditPermissions}
                onChange={(value) => handlePermissionChange(item.key, value)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Button type="button" disabled={isPending} onClick={handleUpdate}>
          {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          حفظ التعديلات
        </Button>
        <Button type="button" variant="danger" disabled={isPending || !canDelete} onClick={handleDelete}>
          <Trash2 className="h-4 w-4" />
          حذف الحساب
        </Button>
      </div>
    </div>
  );
}

export function UsersManager({
  users,
  actorRole,
  currentUserId,
  query,
}: UsersManagerProps) {
  return (
    <div className="space-y-6">
      <DashboardHeader
        eyebrow="إدارة المستخدمين"
        title="توزيع الأدوار والصلاحيات بدقة أكبر"
        description="ابحث عن الحسابات، عدّل حالتها، وامنح صلاحيات تفصيلية للمشرفين بدل الاعتماد على دور إداري واحد بصلاحيات شاملة."
        aside={
          <form action="/dashboard/users" className="flex w-full max-w-md items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                name="query"
                defaultValue={query}
                className="input-shell pr-11"
                placeholder="ابحث باسم المستخدم"
              />
            </div>
            <Button type="submit" variant="secondary">
              بحث
            </Button>
          </form>
        }
      />

      <section className="dashboard-panel p-5 text-sm text-white/62">
        {actorRole === "SUPER_ADMIN"
          ? "يمكنك تغيير الأدوار ومنح الصلاحيات الدقيقة للمشرفين، مع بقاء حسابات Super Admin محمية من الحذف."
          : "يمكنك إدارة المستخدمين بحسب الصلاحية الممنوحة لك، بينما تبقى الأدوار والصلاحيات الدقيقة بيد Super Admin."}
      </section>

      <section className="space-y-4">
        {users.length === 0 ? (
          <div className="dashboard-panel px-6 py-10 text-center text-sm text-white/60">
            لا توجد نتائج مطابقة لعملية البحث الحالية.
          </div>
        ) : (
          users.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              actorRole={actorRole}
              currentUserId={currentUserId}
            />
          ))
        )}
      </section>
    </div>
  );
}
