import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser, hasPermission } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { serverStatusSchema } from "@/lib/validators";

function nullIfEmpty(value: string | undefined) {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export async function PUT(request: Request) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  if (!hasPermission(actor, "server")) {
    return NextResponse.json({ message: "لا تملك صلاحية إدارة حالة السيرفر." }, { status: 403 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const parsed = serverStatusSchema.safeParse(body);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ message: issue?.message ?? "فشل التحقق من بيانات حالة السيرفر." }, { status: 400 });
  }

  await prisma.siteSetting.update({
    where: { id: "site" },
    data: {
      isServerOnline: parsed.data.isServerOnline,
      playersOnline: parsed.data.playersOnline,
      maxPlayers: parsed.data.maxPlayers,
      serverStatusTitle: parsed.data.serverStatusTitle,
      serverStatusBody: parsed.data.serverStatusBody,
      serverIp: nullIfEmpty(parsed.data.serverIp),
      connectUrl: nullIfEmpty(parsed.data.connectUrl),
    },
  });

  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/server-status");

  return NextResponse.json({ message: "تم تحديث حالة السيرفر." });
}
