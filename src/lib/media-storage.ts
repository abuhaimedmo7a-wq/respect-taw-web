import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

const maxFileSize = 5 * 1024 * 1024;
let cloudinaryReady = false;

type UploadFolder = "avatars" | "streamers";

function getCloudinaryCredentials() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return {
    cloudName,
    apiKey,
    apiSecret,
  };
}

function isCloudinaryConfigured() {
  return Boolean(getCloudinaryCredentials());
}

function ensureCloudinary() {
  if (cloudinaryReady) {
    return cloudinary;
  }

  const credentials = getCloudinaryCredentials();

  if (!credentials) {
    throw new Error("Cloudinary credentials are missing.");
  }

  cloudinary.config({
    cloud_name: credentials.cloudName,
    api_key: credentials.apiKey,
    api_secret: credentials.apiSecret,
    secure: true,
  });

  cloudinaryReady = true;

  return cloudinary;
}

function validateImageFile(file: File) {
  if (!allowedTypes.has(file.type)) {
    throw new Error("نوع الملف غير مدعوم. ارفع صورة بصيغة JPG أو PNG أو WEBP أو AVIF.");
  }

  if (file.size > maxFileSize) {
    throw new Error("حجم الصورة يجب أن يكون أقل من 5MB.");
  }
}

async function uploadToCloudinary(file: File, folder: UploadFolder) {
  const service = ensureCloudinary();
  const buffer = Buffer.from(await file.arrayBuffer());

  return new Promise<string>((resolve, reject) => {
    const stream = service.uploader.upload_stream(
      {
        folder: `respect-taw/${folder}`,
        resource_type: "image",
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(new Error("تعذر رفع الصورة إلى Cloudinary."));
          return;
        }

        resolve(result.secure_url);
      },
    );

    stream.end(buffer);
  });
}

async function uploadToLocalDisk(file: File, folder: UploadFolder) {
  const extension = allowedTypes.get(file.type) ?? "jpg";
  const fileName = `${randomUUID()}.${extension}`;
  const uploadsDirectory = path.join(process.cwd(), "public", "uploads", folder);
  const filePath = path.join(uploadsDirectory, fileName);

  await fs.mkdir(uploadsDirectory, { recursive: true });
  await fs.writeFile(filePath, Buffer.from(await file.arrayBuffer()));

  return `/uploads/${folder}/${fileName}`;
}

export async function uploadImageAsset(file: File, folder: UploadFolder) {
  validateImageFile(file);

  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(file, folder);
  }

  if (process.env.VERCEL) {
    throw new Error("لرفع الصور على النسخة العامة، اربط Cloudinary أولًا ثم أعد النشر.");
  }

  return uploadToLocalDisk(file, folder);
}
