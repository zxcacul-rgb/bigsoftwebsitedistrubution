مصدر الخريطة والشاحنة ثلاثية الأبعاد. الموقع لا يحتاج هذا المجلد ليعمل، بل يستعمل assets/js/map3d.js الجاهز.
لإعادة البناء بعد تعديل هنا:
  npm i three@0.188 esbuild
  npx esbuild src/map3d.js --bundle --minify --format=iife --global-name=Map3D --target=es2020 --outfile=assets/js/map3d.js
