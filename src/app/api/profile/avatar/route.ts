import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-guards";
import { uploadImageAsset } from "@/lib/media-storage";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ message: "غير مصرح." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ message: "لم يتم إرفاق ملف." }, { status: 400 });
  }

  try {
    const url = await uploadImageAsset(file, "avatars");

    return NextResponse.json({
      message: "تم رفع صورة الحساب بنجاح.",
      url,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذر رفع صورة الحساب.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
