import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { profileUpdateSchema } from "@/lib/validators";

export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ message: "يجب تسجيل الدخول أولًا." }, { status: 401 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const parsed = profileUpdateSchema.safeParse(body);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ message: issue?.message ?? "البيانات غير صالحة." }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      avatarUrl: parsed.data.avatarUrl,
      bio: parsed.data.bio,
    },
  });

  return NextResponse.json({ message: "تم تحديث الملف الشخصي بنجاح." });
}
