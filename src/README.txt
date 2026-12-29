مصدر الخريطة والشاحنة ثلاثية الأبعاد. الموقع لا يحتاج هذا المجلد ليعمل، بل يستعمل assets/js/map3d.js الجاهز.
لإعادة البناء بعد تعديل هنا:
  npm i three@0.188 esbuild
  npx esbuild src/map3d.js --bundle --minify --format=iife --global-name=Map3D --target=es2020 --outfile=assets/js/map3d.js

نسخة الهاتف (assets/js/lite.js) تستعمل رسومات جاهزة من assets/img/lite بدل الخريطة الحية.
بعد أي تعديل في الخريطة أو الشاحنة أو شاشات ui.js أعد توليدها:
  node serve.js            في نافذة
  node src/phone-art.mjs   في نافذة أخرى

صفحة «إدارة متجري»: manage.html + assets/js/manage.js + assets/css/manage.css
تتصل بخادم المتاجر https://www.bigsoft.top/api/ (مشروع DigiSoftApp01/bigwebstore).
إذا تغيّر نطاق هذا الموقع: أضفه إلى BWS_PANEL_ORIGINS في bigwebstore/wrangler.jsonc وأعد نشر الخادم، وإلا رُفض الاتصال.
محلياً: serve.js يمرّر store-api/ إلى الخادم نفسه (أو إلى STORE_API إن ضُبط).
الشرح المتحرك «كيف أدخل؟»: assets/js/manage-help.js (نصوص الخطوات في أعلى الملف). يُحمَّل عند الضغط على الزر فقط.
شاشات التطبيق داخل الشرح: assets/js/manage-app.js، نسخة مطابقة من شاشات bigsoftmobile. إذا تغيّرت شاشة «إضافة مستخدم» في التطبيق فحدّثها هناك.

صفحة «تفصيل أكثر عن نظام التوزيع»: system.html + assets/css/system.css + assets/js/system.js + assets/js/system-ui.js
النصوص في system.html (قائمة steps2). الشاشات والمنتجات والأسعار في أعلى system-ui.js (المصفوفة P)، منقولة من شاشات bigsoftPC وbigsoftmobile وbigsoftstore وbigwebstore.
العرض يعمل بزر تشغيل، والصوت assets/audio/system.mp3 هو الساعة التي تقوده. النص المقروء في src/voice-script.txt.
إذا تغيّر الصوت: حدّث في system.js بداية كل فقرة (VOICE) ولحظة كل ضغطة (KEY). مكان الكاميرا في shot.
برنامج الحاسوب منشور في Microsoft Store (29-12-2026)، ورابطه في index.html وabout.html وsystem.html. جملة «سيتوفّر قريباً» قُصّت من الصوت.
إذا تغيّر ملف الصوت ارفع رقم ?v= في VOICE.src أيضاً، وإلا سمع الزائر القديم بتوقيت الجديد.
للفحص: system.html?check ثم SYSDBG.to(الوقت) في الطرفية.

صفحة «عن BIGSOFT» المقسّمة: about.html + assets/css/about.css + assets/js/about.js
  الأقسام: نظام التوزيع (#system) ← تطبيق المتجر (#app) ← الموقع (#site) ← فيديو الشرح (#video) ← تواصل معنا (#contact).
  زر إنشاء الموقع مطفأ في about.html.
  خيار «متجر وحده / مربوط بنظام التوزيع» بـCSS وحده بلا JavaScript.
  الشرح يعمل داخل الصفحة: about.js يفتح system.html?in في إطار، ويشغّله بـ startFilm عند الضغط.
  صور الأقسام من شاشاتنا: node src/home-art.mjs يعيد توليدها في assets/img/home.
عند تعديل style.css أو system.css أو about.css أو about.js أو system.js ارفع رقم ?v= في الصفحات.
