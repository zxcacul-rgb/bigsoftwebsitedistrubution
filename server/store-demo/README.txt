«أنشئ تطبيق متجرك»
==================
الصفحة:   create.html + assets/js/create.js + assets/js/qr.js + assets/css/create.css + assets/css/base.css  (زرّها أسفل manage.html)
الحساب:   assets/js/account.js ← Firebase الخاص بـ BIGSOFT نفسه: حساب دخول (فيه رقم واتساب) + مستند باسم الزبون يظهر في المفعِّل
اللوحة:   assets/js/shop.js ← العائلات والمنتجات والأسعار، في متصفّح الزبون وحده (IndexedDB) حتى يُربط المتجر بقاعدته
المعاينة: assets/js/store-view.js + assets/css/store-view.css ترسم شاشات التطبيق بمقاساتها الحقيقية
التطبيق:  مشروع Flutter مستقل: DigiSoftApp01/bigsoftdemo  (منفصل تماماً عن bigsoftstore)
الخادم:   worker.mjs (+ apk.mjs)، ينشر على www.bigsoft.top/demo-app/*

كيف يعمل؟
  1) build-base.mjs يقسم ملف APK إلى جزء ثابت (base/) وأماكن الشعار والاسم والتصميم والصورتين.
  2) عند كل إنشاء يكتب الخادم ذيلاً صغيراً فيه الشعار والاسم والتصميم (demo.json) وصورتا الإعلان والدخول إن وُجدتا، ويوقّع الملف. لا بناء ولا انتظار.
  3) كل النسخ لها نفس اسم الحزمة com.bigsoft.storedemo ونفس مفتاح التوقيع عمداً:
     هكذا يُثبَّت التصميم الجديد فوق القديم مباشرة.

التصميم: نموذج واحد في ثلاثة أماكن. أي قيمة تُضاف في واحد تُضاف في الثلاثة:
  assets/js/store-view.js  ·  DESIGN في worker.mjs  ·  bigsoftdemo/lib/design/design.dart
  (الاختبار bigsoftdemo/test/design_test.dart يكشف أي اختلاف)

سلعة الأمثلة وصورها: من رسمنا. node src/store-art.mjs يعيد توليدها للموقع والتطبيق معاً.

رقم واتساب مكانه حساب الدخول وحده (photoUrl، رابط wa.me). السبب في CONTEXT.md.

لا مدة داخل التطبيق ولا حسابات: زر «دخول» يفتح التطبيق مباشرة، والطلبيات تبقى على الهاتف حتى يُربط بمتجر.

⚠️ المفتاح: ‎.local/store-demo/key.json  — ليس في Git. انسخه إلى مكان آمن.
   ضياعه أو تغييره = لا يقبل الهاتف تثبيت نسخة جديدة فوق القديمة.

تحديث التطبيق
  cd DigiSoftApp01/bigsoftdemo
  flutter build apk --release --target-platform android-arm,android-arm64
  node server/store-demo/build-base.mjs <مسار app-release.apk>
  ثم أعد نشر الخادم. الروابط القديمة تبقى تعمل: يجدّد الخادم التطبيق على النسخة الحديثة عند أول فتح.

النشر أول مرة (الحساب الذي فيه bigsoft.top — تأكد بـ wrangler whoami)
  cd server/store-demo
  npx wrangler d1 create bigsoft-store-demo          ← ضع database_id في wrangler.jsonc
  npx wrangler kv namespace create STORE_DEMO         ← ضع id في wrangler.jsonc
  npx wrangler deploy
  npx wrangler secret put SIGN_KEY   (ثم SIGN_CERT ثم SIGN_SPKI) من key.json
  الجداول تُنشأ وحدها عند أول طلب.

المسار /trial وجدول trials: باقيان للتطبيقات المثبّتة من النسخة 1.0.0 وحدها (كانت بمدة 7 أيام). احذفهما حين لا يبقى منها شيء.

التجربة محلياً:  node serve.js  ثم http://localhost:5178/create.html
  الحسابات هناك وهمية: يجيب serve.js بدل Firebase ويحفظها في .local/firebase.json. و OFF=1 يجرّب انقطاع Firestore.
  للمحاكي ابنِ التطبيق مع:  --target-platform android-x64
