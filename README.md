# Souq (سوق) — متجر إلكتروني متكامل / E-commerce Full-Stack

موقع تجارة إلكترونية كامل (Frontend + Backend + قاعدة بيانات) بلغتين: العربية (RTL) والفرنسية.

## التقنيات / Stack

- **Next.js 14** (App Router, TypeScript) — frontend + backend في مشروع واحد
- **Prisma ORM** — SQLite للتطوير المحلي (بدون أي تثبيت)، قابل للتبديل إلى PostgreSQL للإنتاج بتعديل سطر واحد
- **NextAuth.js** — تسجيل دخول بالبريد/كلمة المرور (JWT)
- **next-intl** — موقع ثنائي اللغة (عربي RTL / فرنسي LTR) مع تبديل فوري
- **Stripe** — جاهز لتفعيل الدفع الحقيقي؛ يعمل حالياً بوضع تجريبي (mock) بدون مفاتيح
- **Tailwind CSS** + **Zustand** (سلة التسوق)

## المزايا المنجزة

- صفحة رئيسية + فئات (6) + منتجات (24 منتج تجريبي) + بحث وتصفية
- صفحة منتج: صور، تقييمات (إضافة تقييم بعد تسجيل الدخول)، منتجات ذات صلة
- سلة تسوق (drawer + صفحة كاملة) محفوظة محلياً
- تسجيل/دخول، صفحة "حسابي" مع سجل الطلبات
- إتمام شراء كامل: عنوان شحن → إنشاء طلب → خصم المخزون → تأكيد
- لوحة تحكم أدمن: إحصائيات، تنبيه نفاد المخزون، إدارة المنتجات (إضافة/تعديل/حذف)، إدارة الطلبات (تغيير الحالة)
- حساب أدمن وحساب عميل جاهزين بالبيانات التجريبية

## التشغيل المحلي / Local setup

```bash
npm install
cp .env.example .env          # موجود بالفعل بقيم افتراضية تعمل مباشرة
npx prisma generate
npx prisma db push            # ينشئ قاعدة بيانات SQLite (dev.db)
npm run db:seed                # يضيف الفئات، المنتجات، وحسابي الأدمن/العميل
npm run dev
```

افتح: http://localhost:3000 (تحويل تلقائي إلى /ar)

**حسابات تجريبية:**
- أدمن: `admin@souq.test` / `admin1234` → `/ar/admin`
- عميل: `client@souq.test` / `client1234`

## تدقيق شامل ثانٍ — السبب الجذري لمشكلة 404 / Second full audit — root cause of the 404s

**السبب الحرج (Critical):** ملف `middleware.ts` كان موجوداً في جذر المشروع، لكن كل الكود يعيش داخل `src/`. Next.js يتطلب أن يكون `middleware.ts` بداخل `src/` في هذه الحالة بالضبط — وإلا فإن الـ middleware لا يُشغَّل نهائياً. بدون middleware، لا يحصل next-intl على أي locale من الطلب، فيتساقط على fallback ويستدعي `notFound()` على **كل صفحة بدون استثناء**، وهو ما يطابق تماماً العارض الذي وصفته ("routes return 404"). **تم نقل الملف إلى `src/middleware.ts`** وتصحيح مسار الاستيراد النسبي بداخله.

ملخص كل ما تم فحصه وإصلاحه في هذه الجولة:

| # | الملف | المشكلة | الخطورة | الإصلاح |
|---|-------|---------|----------|---------|
| 1 | `middleware.ts` → `src/middleware.ts` | في جذر المشروع بدل `src/`، فلا يعمل أبداً مع بنية `src/app` → 404 على كل الصفحات | **حرجة (Critical)** | نقل الملف + تصحيح `import` النسبي |
| 2 | `src/i18n/request.ts` | يستدعي `notFound()` فوراً إذا غاب الـ locale، بدل fallback آمن (النمط القديم قبل next-intl 3.22) | متوسطة (Major) | الرجوع إلى `defaultLocale` كـ fallback، كما توصي توثيقات next-intl الحالية |
| 3 | `src/app/[locale]/layout.tsx` | غياب `setRequestLocale(locale)` مع وجود `generateStaticParams` — قد يسبب استخدام لغة خاطئة أثناء التحسين الساكن | منخفضة (Minor) | إضافة `setRequestLocale(locale)` |
| 4 | `src/lib/auth.ts` | `pages.signIn` مثبّت على `/ar/login` بغض النظر عن لغة المستخدم | منخفضة (Minor) | حذف الإعداد (التطبيق يتولى التوجيه بلغته الصحيحة بنفسه) |
| 5 | `package.json` | اعتماد غير مستخدم `@next-auth/prisma-adapter` (لا يوجد Prisma adapter فعلياً، فقط JWT + Credentials) | منخفضة (Minor) | إزالة الاعتماد |

**ما لم يكن فيه أي خطأ (تم فحصه وتأكيد سلامته):** بنية html/body بين `app/layout.tsx` (يمرّر children فقط) و `app/[locale]/layout.tsx` (يحتوي html/body) — صحيحة ومطابقة لنمط next-intl الموثّق. كل استخدامات `getTranslations({ locale })` في الصفحات تمرّر اللغة الصريحة من `params`. typing الخاص بـ `params`/`searchParams` متّسق مع Next.js 14 (غير async، كما في Next 15). كل استيرادات `@/...` تُحلّ بنجاح. كل المكونات التي تستخدم React hooks تحمل `'use client'`. لا يوجد استيراد من `next/router` (pages router) في مشروع App Router. تحقّقت أيضاً من Suspense boundary حول `useSearchParams()` في صفحة تسجيل الدخول (تم إصلاحها في الجولة السابقة وما تزال سليمة).

**التحقق الفعلي الذي قمت به:** أعدت `npm install` من الصفر، شغّلت `tsc --noEmit` (صفر أخطاء حقيقية) و`next lint` (صفر تحذيرات) بعد كل تعديل، وشغّلت `next build` فعلياً والذي تجاوز TypeScript والـ webpack compilation بالكامل، ولم يتوقف إلا عند تحميل خطوط Google Fonts (قيد شبكة في بيئتي فقط، كما هو الحال مع محرك Prisma).



تم اختبار المشروع محلياً وتم رصد وإصلاح المشاكل التالية:

1. **SQLite لا يدعم enums في Prisma.** تم تحويل `Role` و `OrderStatus` من enum إلى حقول `String` بقيم افتراضية (`"CUSTOMER"`, `"PENDING"`). الكود لم يكن يستورد هذه الـ enums مباشرة في أي مكان (كان يستخدم نصوصاً مباشرة مثل `'ADMIN'`)، فلم تكن هناك حاجة لأي تعديل في ملفات TypeScript.
2. **ملف `.env` الفعلي** مرفق الآن في الحزمة بقيم جاهزة للتشغيل المحلي مباشرة (لم يكن مرفقاً في التسليم السابق، فقط `.env.example`).
3. تم ترقية `next` إلى `14.2.35` (يصلح ثغرة أمنية معروفة في نسخة 14.2.5) و`@prisma/client`/`prisma` إلى `5.22.0` بالضبط كما طلبت.
4. تم اكتشاف وإصلاح خطأ Suspense: `useSearchParams()` في صفحة تسجيل الدخول بدون `<Suspense>` يسبب فشل `next build`. تم فصل النموذج إلى مكوّن مستقل ولفّه بـ Suspense.
5. تم اكتشاف وإصلاح خطأ في توجيه الدفع: روابط نجاح/إلغاء Stripe كانت مثبّتة على `/ar/...` بدل اللغة الفعلية للمستخدم. الآن يتم تمرير اللغة من صفحة الدفع إلى `/api/checkout` واستخدامها في الروابط.

**ما تم التحقق منه فعلياً:** فحص كامل بـ `tsc --noEmit` (بدون أي خطأ حقيقي) و `next lint` (بدون أي تحذير)، فحص جميع استيرادات `@/...` (لا يوجد استيراد معطّل)، فحص جميع المكونات التي تستخدم React hooks للتأكد من وجود `'use client'`، والتأكد من نجاح `npx prisma generate` في تجاوز خطوة التحقق من صحة الـ schema (نفس الأمر الذي كان يفشل سابقاً بسبب الـ enums أصبح يتجاوز هذه الخطوة بنجاح). كما شغّلت `next build` فعلياً وتجاوز فحص TypeScript والـ webpack بنجاح، ولم يتوقف إلا عند تحميل خطوط Google Fonts.

**ما لم أستطع اختباره فعلياً (قيود الشبكة في بيئتي):** بيئة العمل التي أستخدمها مقيّدة بقائمة نطاقات محددة لا تشمل `binaries.prisma.sh` (محرك Prisma) و لا `fonts.googleapis.com` (خطوط Google). هذا يعني أنني لم أتمكن من تشغيل `npx prisma generate` الكامل أو `next build` حتى النهاية أو تشغيل السيرفر فعلياً عندي. على جهازك بإنترنت عادي هذه الخطوات يجب أن تكتمل بدون أي تعديل إضافي — لكن إن واجهت أي خطأ آخر، أرسل لي رسالة الخطأ كاملة وسأصلحه فوراً.


## التبديل إلى PostgreSQL (إنتاج)

في `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"   // بدلاً من sqlite
  url      = env("DATABASE_URL")
}
```
وفي `.env`:
```
DATABASE_URL="postgresql://user:password@host:5432/souq"
```
ثم: `npx prisma db push` (أو `npx prisma migrate deploy` في الإنتاج).

## تفعيل الدفع الحقيقي عبر Stripe

في `.env` أضف:
```
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_..."
```
بمجرد إضافة `STRIPE_SECRET_KEY`، صفحة الدفع تتحول تلقائياً من الوضع التجريبي إلى Stripe Checkout الحقيقي (الكود في `src/app/api/checkout/route.ts` يتحقق من ذلك تلقائياً). فعّل webhook على `/api/webhooks/stripe` في لوحة Stripe لتأكيد الطلبات تلقائياً بعد الدفع.

## بنية المشروع

```
src/
  app/
    [locale]/          صفحات الموقع (ar/fr)
    api/                نقاط الـ backend (auth, checkout, admin, reviews...)
  components/           مكونات React القابلة لإعادة الاستخدام
  lib/                  prisma client, auth, stripe, cart store
  i18n/                 إعداد next-intl
messages/                ملفات الترجمة ar.json / fr.json
prisma/                  schema.prisma + seed.ts
```

## النشر / Deployment

يعمل مباشرة على **Vercel** (يكتشف Next.js تلقائياً). فقط أضف متغيرات البيئة في إعدادات المشروع وربط قاعدة بيانات PostgreSQL (مثل Vercel Postgres أو Supabase أو Neon).
