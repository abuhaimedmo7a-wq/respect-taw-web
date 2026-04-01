import { NextResponse } from "next/server";
import { Role, UserStatus } from "@/generated/prisma/client";
import { getCurrentUser, hasPermission, isAdminRole, isSuperAdmin } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { userUpdateSchema } from "@/lib/validators";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function getRolePermissions(role: Role, values: {
  canManageSettings: boolean;
  canManageRules: boolean;
  canManageStreamers: boolean;
  canManageUsers: boolean;
  canManageServer: boolean;
  canUploadMedia: boolean;
}) {
  if (role === Role.SUPER_ADMIN) {
    return {
      canManageSettings: true,
      canManageRules: true,
      canManageStreamers: true,
      canManageUsers: true,
      canManageServer: true,
      canUploadMedia: true,
    };
  }

  if (role === Role.ADMIN) {
    return values;
  }

  return {
    canManageSettings: false,
    canManageRules: false,
    canManageStreamers: false,
    canManageUsers: false,
    canManageServer: false,
    canUploadMedia: false,
  };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  if (!isAdminRole(actor.role)) {
    return NextResponse.json({ message: "هذه العملية تتطلب صلاحية إدارية." }, { status: 403 });
  }

  if (!hasPermission(actor, "users")) {
    return NextResponse.json({ message: "لا تملك صلاحية إدارة المستخدمين." }, { status: 403 });
  }

  const { id } = await params;
  const target = await prisma.user.findUnique({ where: { id } });

  if (!target) {
    return NextResponse.json({ message: "المستخدم غير موجود." }, { status: 404 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const parsed = userUpdateSchema.safeParse(body);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ message: issue?.message ?? "البيانات غير صالحة." }, { status: 400 });
  }

  const requestedPermissions = getRolePermissions(parsed.data.role, {
    canManageSettings: parsed.data.canManageSettings,
    canManageRules: parsed.data.canManageRules,
    canManageStreamers: parsed.data.canManageStreamers,
    canManageUsers: parsed.data.canManageUsers,
    canManageServer: parsed.data.canManageServer,
    canUploadMedia: parsed.data.canUploadMedia,
  });

  if (!isSuperAdmin(actor.role)) {
    if (target.role !== Role.USER) {
      return NextResponse.json(
        { message: "يمكن للمشرف العادي إدارة المستخدمين العاديين فقط." },
        { status: 403 },
      );
    }

    if (parsed.data.role !== target.role) {
      return NextResponse.json(
        { message: "تغيير الأدوار متاح فقط لحساب Super Admin." },
        { status: 403 },
      );
    }

    if (Object.values(requestedPermissions).some(Boolean)) {
      return NextResponse.json(
        { message: "الصلاحيات الدقيقة يمكن تعديلها فقط بواسطة Super Admin." },
        { status: 403 },
      );
    }
  }

  if (target.id === actor.id) {
    if (parsed.data.status === UserStatus.SUSPENDED) {
      return NextResponse.json(
        { message: "لا يمكنك إيقاف حسابك الحالي." },
        { status: 400 },
      );
    }

    if (parsed.data.role !== actor.role) {
      return NextResponse.json(
        { message: "لا يمكنك تغيير دور حسابك الحالي من هذه الشاشة." },
        { status: 400 },
      );
    }
  }

  if (target.role === Role.SUPER_ADMIN && !isSuperAdmin(actor.role)) {
    return NextResponse.json(
      { message: "لا يمكن تعديل حساب Super Admin من قبل Admin عادي." },
      { status: 403 },
    );
  }

  if (parsed.data.role === Role.SUPER_ADMIN && !isSuperAdmin(actor.role)) {
    return NextResponse.json(
      { message: "ترقية الحساب إلى Super Admin متاحة فقط للحساب الأعلى." },
      { status: 403 },
    );
  }

  await prisma.user.update({
    where: { id },
    data: {
      role: parsed.data.role,
      status: parsed.data.status,
      ...requestedPermissions,
    },
  });

  return NextResponse.json({ message: "تم تحديث المستخدم." });
}

export async function DELETE(_: Request, { params }: RouteContext) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  if (!isAdminRole(actor.role)) {
    return NextResponse.json({ message: "هذه العملية تتطلب صلاحية إدارية." }, { status: 403 });
  }

  if (!hasPermission(actor, "users")) {
    return NextResponse.json({ message: "لا تملك صلاحية إدارة المستخدمين." }, { status: 403 });
  }

  const { id } = await params;
  const target = await prisma.user.findUnique({ where: { id } });

  if (!target) {
    return NextResponse.json({ message: "المستخدم غير موجود." }, { status: 404 });
  }

  if (target.id === actor.id) {
    return NextResponse.json(
      { message: "لا يمكنك حذف حسابك الحالي." },
      { status: 400 },
    );
  }

  if (target.role === Role.SUPER_ADMIN) {
    return NextResponse.json(
      { message: "لا يمكن حذف حساب Super Admin." },
      { status: 403 },
    );
  }

  if (!isSuperAdmin(actor.role) && target.role !== Role.USER) {
    return NextResponse.json(
      { message: "يمكن للمشرف العادي حذف المستخدمين العاديين فقط." },
      { status: 403 },
    );
  }

  await prisma.user.delete({
    where: { id },
  });

  return NextResponse.json({ message: "تم حذف الحساب." });
}
