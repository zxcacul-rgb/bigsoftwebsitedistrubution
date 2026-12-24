مصدر الخريطة والشاحنة ثلاثية الأبعاد. الموقع لا يحتاج هذا المجلد ليعمل، بل يستعمل assets/js/map3d.js الجاهز.
لإعادة البناء بعد تعديل هنا:
  npm i three@0.188 esbuild
  npx esbuild src/map3d.js --bundle --minify --format=iife --global-name=Map3D --target=es2020 --outfile=assets/js/map3d.js

نسخة الهاتف (assets/js/lite.js) تستعمل رسومات جاهزة من assets/img/lite بدل الخريطة الحية.
بعد أي تعديل في الخريطة أو الشاحنة أو شاشات ui.js أعد توليدها:
  node serve.js            في نافذة
  node src/phone-art.mjs   في نافذة أخرى
