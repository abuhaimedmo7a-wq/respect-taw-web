import { z } from "zod";
import { Role, UserStatus } from "@/generated/prisma/client";

const usernameSchema = z
  .string()
  .min(4, "اسم المستخدم يجب أن يكون 4 أحرف على الأقل.")
  .max(24, "اسم المستخدم طويل جدًا.")
  .regex(/^[a-zA-Z0-9_]+$/, "اسم المستخدم يجب أن يحتوي على حروف إنجليزية أو أرقام أو الشرطة السفلية فقط.");

const passwordSchema = z
  .string()
  .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل.")
  .max(72, "كلمة المرور طويلة جدًا.");

const numberFromUnknown = z.preprocess(
  (value) => {
    if (typeof value === "number") {
      return value;
    }

    if (typeof value === "string" && value.trim() !== "") {
      return Number(value);
    }

    return 0;
  },
  z.number().int().min(0, "القيمة يجب أن تكون رقمًا صحيحًا موجبًا."),
);

const emptyToUndefined = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}, z.string().url("الرجاء إدخال رابط صحيح.").optional());

const emptyStringToUndefined = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}, z.string().optional());

const optionalUrlOrPath = emptyStringToUndefined.refine((value) => {
  if (!value) {
    return true;
  }

  if (value.startsWith("/")) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}, "الرجاء إدخال رابط صحيح أو مسار صورة مرفوعة.");

const booleanFromUnknown = z.preprocess((value) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return value === "true" || value === "on";
  }

  return false;
}, z.boolean());

export const loginSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

export const registerSchema = z
  .object({
    username: usernameSchema,
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "تأكيد كلمة المرور غير مطابق.",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: passwordSchema,
    newPassword: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "تأكيد كلمة المرور الجديدة غير مطابق.",
    path: ["confirmPassword"],
  })
  .refine((values) => values.currentPassword !== values.newPassword, {
    message: "كلمة المرور الجديدة يجب أن تكون مختلفة عن الحالية.",
    path: ["newPassword"],
  });

export const siteSettingsSchema = z.object({
  serverName: z
    .string()
    .min(3, "اسم السيرفر قصير جدًا.")
    .max(80, "اسم السيرفر طويل جدًا."),
  brandArabic: z
    .string()
    .min(2, "الاسم العربي مطلوب.")
    .max(80, "الاسم العربي طويل جدًا."),
  heroBadge: z
    .string()
    .min(3, "الشارة الرئيسية مطلوبة.")
    .max(120, "الشارة طويلة جدًا."),
  heroTitle: z
    .string()
    .min(10, "العنوان الرئيسي قصير جدًا.")
    .max(180, "العنوان الرئيسي طويل جدًا."),
  heroDescription: z
    .string()
    .min(20, "وصف الواجهة الرئيسية قصير جدًا.")
    .max(500, "وصف الواجهة الرئيسية طويل جدًا."),
  welcomeTitle: z
    .string()
    .min(5, "عنوان الترحيب مطلوب.")
    .max(150, "عنوان الترحيب طويل جدًا."),
  welcomeDescription: z
    .string()
    .min(20, "نص الترحيب قصير جدًا.")
    .max(600, "نص الترحيب طويل جدًا."),
  footerDescription: z
    .string()
    .min(10, "وصف الفوتر قصير جدًا.")
    .max(240, "وصف الفوتر طويل جدًا."),
  discordUrl: emptyToUndefined,
  rulesNotice: z
    .string()
    .min(10, "تنويه القوانين قصير جدًا.")
    .max(400, "تنويه القوانين طويل جدًا."),
});

export const ruleSchema = z.object({
  title: z
    .string()
    .min(3, "عنوان القانون قصير جدًا.")
    .max(120, "عنوان القانون طويل جدًا."),
  content: z
    .string()
    .min(10, "وصف القانون قصير جدًا.")
    .max(1000, "وصف القانون طويل جدًا."),
  sortOrder: numberFromUnknown,
});

export const streamerSchema = z.object({
  name: z
    .string()
    .min(2, "اسم الاستريمر مطلوب.")
    .max(80, "اسم الاستريمر طويل جدًا."),
  channelUrl: z.string().url("الرجاء إدخال رابط قناة صحيح."),
  imageUrl: optionalUrlOrPath,
  description: z
    .string()
    .min(10, "الوصف قصير جدًا.")
    .max(400, "الوصف طويل جدًا."),
  sortOrder: numberFromUnknown,
  isActive: z.boolean(),
});

export const userUpdateSchema = z.object({
  role: z.nativeEnum(Role),
  status: z.nativeEnum(UserStatus),
  canManageSettings: booleanFromUnknown,
  canManageRules: booleanFromUnknown,
  canManageStreamers: booleanFromUnknown,
  canManageUsers: booleanFromUnknown,
  canManageServer: booleanFromUnknown,
  canUploadMedia: booleanFromUnknown,
});

export const serverStatusSchema = z.object({
  isServerOnline: booleanFromUnknown,
  playersOnline: numberFromUnknown,
  maxPlayers: z.preprocess(
    (value) => {
      if (typeof value === "number") {
        return value;
      }

      if (typeof value === "string" && value.trim() !== "") {
        return Number(value);
      }

      return 1;
    },
    z.number().int().min(1, "الحد الأقصى للاعبين يجب أن يكون 1 على الأقل."),
  ),
  serverStatusTitle: z
    .string()
    .min(3, "عنوان حالة السيرفر قصير جدًا.")
    .max(120, "عنوان حالة السيرفر طويل جدًا."),
  serverStatusBody: z
    .string()
    .min(10, "وصف حالة السيرفر قصير جدًا.")
    .max(400, "وصف حالة السيرفر طويل جدًا."),
  serverIp: z
    .string()
    .max(120, "قيمة العنوان أو كود الدخول طويلة جدًا.")
    .optional()
    .or(z.literal("")),
  connectUrl: emptyToUndefined,
});

export const profileUpdateSchema = z.object({
  avatarUrl: optionalUrlOrPath,
  bio: z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return undefined;
      }

      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    },
    z.string().max(220, "النبذة طويلة جدًا.").optional(),
  ),
});
