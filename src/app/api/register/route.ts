import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ message: issue?.message ?? "البيانات غير صالحة." }, { status: 400 });
  }

  const existingUser = await prisma.user.findUnique({
    where: { username: parsed.data.username },
  });

  if (existingUser) {
    return NextResponse.json(
      { message: "اسم المستخدم مستخدم بالفعل، اختر اسمًا آخر." },
      { status: 409 },
    );
  }

  const passwordHash = await hash(parsed.data.password, 12);

  await prisma.user.create({
    data: {
      username: parsed.data.username,
      passwordHash,
      mustChangePassword: false,
      role: "USER",
      status: "ACTIVE",
    },
  });

  return NextResponse.json({ message: "تم إنشاء الحساب بنجاح." });
}
