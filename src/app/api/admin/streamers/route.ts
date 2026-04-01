import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser, hasPermission } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { streamerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  if (!hasPermission(actor, "streamers")) {
    return NextResponse.json({ message: "لا تملك صلاحية إدارة الاستريمرز." }, { status: 403 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const parsed = streamerSchema.safeParse(body);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ message: issue?.message ?? "فشل التحقق من بيانات الاستريمر." }, { status: 400 });
  }

  await prisma.streamer.create({
    data: parsed.data,
  });

  revalidatePath("/");
  revalidatePath("/streamers");
  revalidatePath("/dashboard/streamers");

  return NextResponse.json({ message: "تمت إضافة الاستريمر." });
}
