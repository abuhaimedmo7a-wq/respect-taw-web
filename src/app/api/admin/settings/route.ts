import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser, hasPermission } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { siteSettingsSchema } from "@/lib/validators";

export async function PUT(request: Request) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  if (!hasPermission(actor, "settings")) {
    return NextResponse.json({ message: "لا تملك صلاحية تعديل إعدادات الموقع." }, { status: 403 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const parsed = siteSettingsSchema.safeParse(body);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ message: issue?.message ?? "فشل التحقق من الإعدادات." }, { status: 400 });
  }

  await prisma.siteSetting.update({
    where: { id: "site" },
    data: parsed.data,
  });

  revalidatePath("/");
  revalidatePath("/rules");
  revalidatePath("/streamers");
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");

  return NextResponse.json({ message: "تم تحديث إعدادات الموقع." });
}
