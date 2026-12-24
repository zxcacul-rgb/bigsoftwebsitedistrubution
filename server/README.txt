واجهة المراجعات: الفيديوات والتعليقات
=====================================

1) الفيديوات
   أ. ارفع الفيديو إلى Cloudflare، بإحدى الطريقتين:
      - R2: ارفع ملف mp4 (بترميز H.264) إلى حاوية عامة، وانسخ رابطه العام.
      - Stream: ارفع الفيديو وانسخ رابطه، مثل
        https://customer-xxxx.cloudflarestream.com/معرف_الفيديو/watch
   ب. افتح assets/js/reviews.js وضع الرابط في خانة video، واكتب اسم الزبون ومدينته.

2) التعليقات (تعمل على جهازك مباشرة عند تشغيل: node serve.js)
   تُحفظ محلياً في .local/comments.db وهي منفصلة عن تعليقات الموقع المنشور.

3) النشر على Cloudflare، من داخل مجلد الموقع:
   أ. npx wrangler d1 create bigsoft-reviews
      انسخ database_id الذي يظهر وضعه في wrangler.jsonc
   ب. في wrangler.jsonc ضع معرّف حسابك (User UID) في ADMIN_UIDS لتستطيع حذف أي تعليق.
      تجده في Firebase Console ثم Authentication ثم Users.
   ج. npx wrangler deploy
   الجدول يُنشأ وحده عند أول زيارة.

الأمان: كلمة المرور تذهب من المتصفح إلى Firebase مباشرة ولا تمرّ بهذا الخادم.
حدود التعليق: 600 حرف، و5 تعليقات في اليوم لكل حساب.
