«إنشاء متجري (نسخة تجريبية)»
============================
الصفحة:   create.html + assets/js/create.js + assets/js/qr.js + assets/css/create.css  (زرّها أسفل manage.html)
التطبيق:  مشروع Flutter مستقل: DigiSoftApp01/bigsoftdemo  (نسخة من bigsoftstore بلا دخول ولا ارتباط بمتجر)
الخادم:   worker.mjs (+ apk.mjs)، ينشر على www.bigsoft.top/demo-app/*

كيف يعمل؟
  1) build-base.mjs يقسم ملف APK إلى جزء ثابت (base/) وأماكن الشعار والاسم.
  2) عند كل إنشاء يكتب الخادم ذيلاً صغيراً فيه الشعار والاسم واللون، ويوقّع الملف. لا بناء ولا انتظار.
  3) كل النسخ لها نفس اسم الحزمة com.bigsoft.storedemo ونفس مفتاح التوقيع عمداً:
     هكذا يبقى معرّف الهاتف نفسه مهما حذف الزبون التطبيق أو أنشأ غيره، فلا يعود عدّاد الـ7 أيام.

⚠️ المفتاح: ‎.local/store-demo/key.json  — ليس في Git. انسخه إلى مكان آمن.
   ضياعه أو تغييره = يعود العدّاد لكل الهواتف، ولا يقبل الهاتف تثبيت نسخة جديدة فوق القديمة.

تحديث التطبيق
  cd DigiSoftApp01/bigsoftdemo
  flutter build apk --release --target-platform android-arm,android-arm64
  node server/store-demo/build-base.mjs <مسار app-release.apk>
  ثم أعد نشر الخادم. الروابط القديمة تبقى تعمل: يجدّد الخادم التطبيق على النسخة الحديثة عند أول فتح (المدة لا تتغيّر).

النشر أول مرة (الحساب الذي فيه bigsoft.top — تأكد بـ wrangler whoami)
  cd server/store-demo
  npx wrangler d1 create bigsoft-store-demo          ← ضع database_id في wrangler.jsonc
  npx wrangler kv namespace create STORE_DEMO         ← ضع id في wrangler.jsonc
  npx wrangler deploy
  npx wrangler secret put SIGN_KEY   (ثم SIGN_CERT ثم SIGN_SPKI) من key.json
  الجداول تُنشأ وحدها عند أول طلب.

إعطاء هاتف مدة جديدة (استثناء): احذف سطره من جدول trials في D1. العمود app فيه رمز التطبيق الذي أنشأه.

التجربة محلياً:  node serve.js  ثم http://localhost:5178/create.html
  للمحاكي ابنِ التطبيق مع:  --target-platform android-x64 --dart-define=DEMO_API=http://10.0.2.2:5178/demo-app
