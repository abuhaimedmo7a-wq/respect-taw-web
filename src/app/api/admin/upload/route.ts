import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { canUploadMedia, getCurrentUser } from "@/lib/auth-guards";

const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

export async function POST(request: Request) {
  const actor = await getCurrentUser();

  if (!actor) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  if (!canUploadMedia(actor)) {
    return NextResponse.json({ message: "لا تملك صلاحية رفع الصور." }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "لم يتم إرفاق ملف." }, { status: 400 });
  }

  if (!allowedTypes.has(file.type)) {
    return NextResponse.json(
      { message: "نوع الملف غير مدعوم. الرجاء رفع صورة بصيغة JPG أو PNG أو WEBP أو AVIF." },
      { status: 400 },
    );
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ message: "حجم الصورة يجب أن يكون أقل من 5MB." }, { status: 400 });
  }

  const extension = allowedTypes.get(file.type) ?? "jpg";
  const fileName = `${randomUUID()}.${extension}`;
  const uploadsDirectory = path.join(process.cwd(), "public", "uploads", "streamers");
  const filePath = path.join(uploadsDirectory, fileName);

  await fs.mkdir(uploadsDirectory, { recursive: true });
  await fs.writeFile(filePath, Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({
    message: "تم رفع الصورة بنجاح.",
    url: `/uploads/streamers/${fileName}`,
  });
}
