# Respect Taw | ريسبكت تاو

موقع عربي RTL لسيرفر رول بلاي مبني بـ `Next.js + TypeScript + Tailwind CSS + Prisma + NextAuth`.

## أهم المزايا

- واجهة عربية فخمة ومتجاوبة
- صفحات: الرئيسية، القوانين، الاستريمرز، تسجيل الدخول، إنشاء الحساب، الملف الشخصي، لوحة التحكم
- صلاحيات إدارية مفصلة
- حساب `Super Admin` افتراضي
- رفع صور للحسابات والاستريمرز
- جاهزية تشغيل محليًا، وعلى Vercel

## التقنيات

- `Next.js 16`
- `React 19`
- `TypeScript`
- `Tailwind CSS 4`
- `Prisma 7`
- `NextAuth`
- `Turso / libSQL` للنشر السحابي
- `Cloudinary` لرفع الصور على النسخة العامة

## الحساب الإداري الافتراضي

- `username`: `taw1234567`
- كلمة المرور تأتي من:
  - `SUPER_ADMIN_PASSWORD`
- عند أول تسجيل دخول سيتم إجبار الحساب على تغيير كلمة المرور

## التشغيل المحلي

1. انسخ:

```bash
.env.example
```

إلى:

```bash
.env
```

2. املأ القيم الأساسية:

```env
LOCAL_DATABASE_URL="file:./prisma/dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
SUPER_ADMIN_PASSWORD="replace-with-a-strong-super-admin-password"
```

3. ثبّت الحزم:

```bash
npm install
```

4. جهّز قاعدة البيانات والمحتوى الافتراضي:

```bash
npm run db:setup
```

5. شغّل المشروع:

```bash
npm run dev
```

6. افتح:

```text
http://localhost:3000
```

## النشر على Vercel

النسخة العامة على Vercel تحتاج:

- `Turso` بدل SQLite المحلي
- `Cloudinary` بدل حفظ الصور داخل `public/uploads`

### 1. أنشئ قاعدة Turso

أنشئ قاعدة جديدة من Turso ثم خذ:

- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`

المراجع الرسمية:

- [Prisma + Turso](https://docs.prisma.io/docs/v6/orm/overview/databases/turso)
- [Turso TypeScript SDK](https://docs.turso.tech/sdk/ts/quickstart)

### 2. أنشئ حساب Cloudinary

من لوحة Cloudinary خذ:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

المراجع الرسمية:

- [Cloudinary Node SDK](https://cloudinary.com/documentation/node_integration)
- [Cloudinary Uploads](https://cloudinary.com/documentation/node_image_and_video_upload)

### 3. أضف متغيرات البيئة في Vercel

استخدم الملف:

```bash
.env.vercel.example
```

وضع القيم التالية داخل Vercel:

```env
NEXTAUTH_URL="https://your-project.vercel.app"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
SUPER_ADMIN_PASSWORD="replace-with-a-strong-super-admin-password"
TURSO_DATABASE_URL="libsql://your-database-name.turso.io"
TURSO_AUTH_TOKEN="replace-with-your-turso-auth-token"
CLOUDINARY_CLOUD_NAME="replace-with-your-cloud-name"
CLOUDINARY_API_KEY="replace-with-your-cloudinary-api-key"
CLOUDINARY_API_SECRET="replace-with-your-cloudinary-api-secret"
```

### 4. أعد النشر

بعد إضافة القيم في Vercel:

- افتح المشروع
- ادخل `Settings > Environment Variables`
- أضف القيم
- ثم `Redeploy`

## أوامر مفيدة

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run db:push
npm run db:bootstrap
npm run db:seed
npm run db:studio
```

## ملاحظات مهمة

- محليًا يمكن للمشروع أن يعمل على ملف SQLite محلي عبر `LOCAL_DATABASE_URL`
- على Vercel يجب استخدام `Turso`
- رفع الصور على Vercel يتطلب `Cloudinary`
- جميع النصوص والواجهات تدعم `RTL`
