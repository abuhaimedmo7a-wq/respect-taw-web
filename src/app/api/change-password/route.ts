import { compare, hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/db";
import { changePasswordSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ message: "يجب تسجيل الدخول أولًا." }, { status: 401 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const parsed = changePasswordSchema.safeParse(body);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ message: issue?.message ?? "البيانات غير صالحة." }, { status: 400 });
  }

  const isCurrentPasswordValid = await compare(
    parsed.data.currentPassword,
    user.passwordHash,
  );

  if (!isCurrentPasswordValid) {
    return NextResponse.json(
      { message: "كلمة المرور الحالية غير صحيحة." },
      { status: 400 },
    );
  }

  const passwordHash = await hash(parsed.data.newPassword, 12);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      mustChangePassword: false,
    },
  });

  return NextResponse.json({ message: "تم تحديث كلمة المرور." });
}
