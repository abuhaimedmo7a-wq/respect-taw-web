import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser, hasPermission } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { ruleSchema } from "@/lib/validators";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  if (!hasPermission(actor, "rules")) {
    return NextResponse.json({ message: "لا تملك صلاحية إدارة القوانين." }, { status: 403 });
  }

  const { id } = await params;
  const body = (await request.json()) as Record<string, unknown>;
  const parsed = ruleSchema.safeParse(body);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ message: issue?.message ?? "فشل التحقق من القانون." }, { status: 400 });
  }

  await prisma.rule.update({
    where: { id },
    data: parsed.data,
  });

  revalidatePath("/");
  revalidatePath("/rules");
  revalidatePath("/dashboard/rules");

  return NextResponse.json({ message: "تم تحديث القانون." });
}

export async function DELETE(_: Request, { params }: RouteContext) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  if (!hasPermission(actor, "rules")) {
    return NextResponse.json({ message: "لا تملك صلاحية إدارة القوانين." }, { status: 403 });
  }

  const { id } = await params;

  await prisma.rule.delete({
    where: { id },
  });

  revalidatePath("/");
  revalidatePath("/rules");
  revalidatePath("/dashboard/rules");

  return NextResponse.json({ message: "تم حذف القانون." });
}
