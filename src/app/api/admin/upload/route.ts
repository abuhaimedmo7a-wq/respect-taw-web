import { NextResponse } from "next/server";
import { canUploadMedia, getCurrentUser } from "@/lib/auth-guards";
import { uploadImageAsset } from "@/lib/media-storage";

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

  try {
    const url = await uploadImageAsset(file, "streamers");

    return NextResponse.json({
      message: "تم رفع الصورة بنجاح.",
      url,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذر رفع الصورة.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
