# Respect Taw | ريسبكت تاو

موقع عربي احترافي كامل لسيرفر رول بلاي مبني باستخدام `Next.js + TypeScript + Tailwind CSS + Prisma + NextAuth` مع دعم RTL كامل، لوحة تحكم إدارية، ومحتوى ديناميكي قابل للتطوير.

## المميزات

- واجهة عربية فخمة ومتجاوبة مع الجوال والكمبيوتر
- صفحة رئيسية احترافية بمحتوى قابل للتعديل من لوحة التحكم
- صفحة قوانين ديناميكية
- صفحة استريمرز ببطاقات أنيقة وروابط مباشرة
- تسجيل دخول وإنشاء حساب وتسجيل خروج
- حماية للمسارات الإدارية
- تشفير كلمات المرور باستخدام `bcryptjs`
- إجبار حساب `Super Admin` على تغيير كلمة المرور عند أول تسجيل دخول
- لوحة تحكم لإدارة:
  - إعدادات الصفحة الرئيسية
  - القوانين
  - الاستريمرز
  - المستخدمين
  - حالة السيرفر
- قاعدة بيانات SQLite للتجربة مع Prisma Schema منظم

## التقنيات

- `Next.js 16`
- `React 19`
- `TypeScript`
- `Tailwind CSS 4`
- `Prisma 7`
- `NextAuth`
- `SQLite`

## الحساب الإداري الافتراضي

- `username`: `taw1234567`
- كلمة المرور تأتي من المتغير:
  - `SUPER_ADMIN_PASSWORD`
- عند أول تسجيل دخول سيتم تحويل الحساب إلى صفحة تغيير كلمة المرور إجباريًا

## ملف البيئة

انسخ الملف:

```bash
.env.example
```

إلى:

```bash
.env
```

ثم عدّل القيم التالية:

```env
DATABASE_URL="file:./prisma/dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
SUPER_ADMIN_PASSWORD="replace-with-a-strong-super-admin-password"
```

وللنشر العام الدائم على سيرفر حقيقي استخدم:

```bash
.env.production.example
```

ثم أنشئ ملف:

```bash
.env.production
```

## التشغيل خطوة بخطوة

1. تثبيت الاعتماديات:

```bash
npm install
```

2. تهيئة قاعدة البيانات وإضافة البيانات الأساسية:

```bash
npm run db:setup
```

3. تشغيل المشروع محليًا:

```bash
npm run dev
```

4. فتح الموقع:

```text
http://localhost:3000
```

## التشغيل بدون CMD

إذا كنت على ويندوز، فصار عندك الآن مشغّل رسومي فعلي مبني على واجهة ويندوز بدل `HTA` القديم:

- [Respect-Taw-Launcher.hta](C:/Users/abuha/Documents/Playground/respect-taw-web/Respect-Taw-Launcher.hta)
- [launch-respect-taw.vbs](C:/Users/abuha/Documents/Playground/respect-taw-web/launch-respect-taw.vbs)

الطريقة:

1. ثبّت الاعتماديات مرة واحدة عبر `npm install`
2. جهّز قاعدة البيانات مرة واحدة عبر `npm run db:setup`
3. افتح `Respect-Taw-Launcher.hta` مباشرة أو شغّل `launch-respect-taw.vbs`
4. من الواجهة اختر:
   - `تشغيل الموقع`
   - `إعادة التشغيل`
   - `فتح الموقع`
   - `إيقاف الموقع`
   - `فتح السجلات`

ملاحظات:

- هذه الطريقة لا تفتح `CMD` وتعمل من خلال نافذة تشغيل خاصة بالمشروع
- ملف `launch-respect-taw.vbs` يفتح الآن مشغّل ويندوز الحقيقي الموجود في `scripts/show-respect-taw-launcher.ps1`
- السجلات تحفظ داخل مجلد `.runtime`
- إذا كان الموقع شغال بالفعل، تستطيع فتحه مباشرة من نفس المشغّل
- ملف [stop-respect-taw.vbs](C:/Users/abuha/Documents/Playground/respect-taw-web/stop-respect-taw.vbs) ما زال متوفرًا كإيقاف سريع

## رابط دائم عام

تم تجهيز المشروع الآن لمسار نشر دائم على `VPS + Docker + Caddy` بدون تغيير قاعدة البيانات الحالية.

الملفات الخاصة بهذا المسار:

- [Dockerfile](C:/Users/abuha/Documents/Playground/respect-taw-web/Dockerfile)
- [docker-compose.public.yml](C:/Users/abuha/Documents/Playground/respect-taw-web/docker-compose.public.yml)
- [Caddyfile](C:/Users/abuha/Documents/Playground/respect-taw-web/deploy/Caddyfile)
- [.env.production.example](C:/Users/abuha/Documents/Playground/respect-taw-web/.env.production.example)

المطلوب منك على السيرفر:

1. اربط الدومين بعنوان IP الخاص بالسيرفر
2. انسخ المشروع إلى السيرفر
3. أنشئ ملف `.env.production` من المثال
4. شغّل:

```bash
docker compose --env-file .env.production -f docker-compose.public.yml up -d --build
```

بعدها سيعمل:

- التطبيق على حاوية مستقلة
- `Caddy` كواجهة عامة مع HTTPS تلقائي
- قاعدة البيانات SQLite داخل volume دائم
- مجلد الصور المرفوعة داخل volume دائم

ملاحظات مهمة:

- استخدم في `.env.production` هذه القيم بالصيغة الصحيحة:

```env
DOMAIN="example.com"
ADMIN_EMAIL="admin@example.com"
DATABASE_URL="file:./data/prod.db"
NEXTAUTH_URL="https://example.com"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
SUPER_ADMIN_PASSWORD="replace-with-a-strong-super-admin-password"
```

- التشغيل الإنتاجي سيقوم تلقائيًا بـ:
  - إنشاء الجداول إذا لم تكن موجودة
  - إنشاء الحساب الإداري الأساسي إذا لم يكن موجودًا
  - إضافة البيانات الأساسية فقط عند أول تشغيل
- لن يعيد ضبط المحتوى في كل مرة مثل `db:seed`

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

## هيكل المشروع

```text
respect-taw-web/
  prisma/
    bootstrap.ts
    default-content.ts
    schema.prisma
    seed.ts
    setup.ts
  scripts/
    launcher-common.ps1
    launcher-status.ps1
    restart-respect-taw-hidden.ps1
    show-respect-taw-launcher.ps1
    start-respect-taw-hidden.ps1
    stop-respect-taw-hidden.ps1
  src/
    app/
      (public)/
      (auth)/
      dashboard/
      api/
    components/
      auth/
      dashboard/
      layout/
      sections/
      ui/
    generated/
    lib/
    types/
  Respect-Taw-Launcher.hta
  launch-respect-taw.vbs
  stop-respect-taw.vbs
  .env.example
  next.config.mjs
  package.json
```

## الصفحات المتوفرة

- `/` الرئيسية
- `/rules` القوانين
- `/streamers` قائمة الاستريمر
- `/login` تسجيل الدخول
- `/register` إنشاء حساب
- `/change-password` تغيير كلمة المرور الأول
- `/dashboard` لوحة التحكم
- `/dashboard/settings` إعدادات الموقع
- `/dashboard/rules` إدارة القوانين
- `/dashboard/streamers` إدارة الاستريمرز
- `/dashboard/users` إدارة المستخدمين
- `/dashboard/server-status` حالة السيرفر

## ملاحظات

- جميع النصوص والواجهات باتجاه `RTL`
- القوانين والاستريمرز وإعدادات الصفحة الرئيسية مخزنة في قاعدة البيانات
- المسارات الإدارية محمية على مستوى الصفحات وواجهات الـ API
- يمكن استبدال SQLite لاحقًا بقاعدة بيانات أخرى عبر Prisma إذا رغبت في تطوير المشروع أكثر
