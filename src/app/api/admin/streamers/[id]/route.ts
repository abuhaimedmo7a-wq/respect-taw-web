import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser, hasPermission } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { streamerSchema } from "@/lib/validators";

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

  if (!hasPermission(actor, "streamers")) {
    return NextResponse.json({ message: "لا تملك صلاحية إدارة الاستريمرز." }, { status: 403 });
  }

  const { id } = await params;
  const body = (await request.json()) as Record<string, unknown>;
  const parsed = streamerSchema.safeParse(body);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { message: issue?.message ?? "فشل التحقق من بيانات الاستريمر." },
      { status: 400 },
    );
  }

  await prisma.streamer.update({
    where: { id },
    data: parsed.data,
  });

  revalidatePath("/");
  revalidatePath("/streamers");
  revalidatePath("/dashboard/streamers");

  return NextResponse.json({ message: "تم تحديث بيانات الاستريمر." });
}

export async function DELETE(_: Request, { params }: RouteContext) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  if (!hasPermission(actor, "streamers")) {
    return NextResponse.json({ message: "لا تملك صلاحية إدارة الاستريمرز." }, { status: 403 });
  }

  const { id } = await params;

  await prisma.streamer.delete({
    where: { id },
  });

  revalidatePath("/");
  revalidatePath("/streamers");
  revalidatePath("/dashboard/streamers");

  return NextResponse.json({ message: "تم حذف الاستريمر." });
}
