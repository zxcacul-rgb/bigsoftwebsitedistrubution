/* ─────────────────────────────────────────────
   شريط الشعارات تحت الواجهة الأولى — عدّل هنا فقط.
   title : الجملة فوق الشريط
   note  : السطر الصغير تحته (اتركه "" لإخفائه)
   rows  : ثلاثة صفوف. لكل شعار:
           file  اسم الصورة داخل assets/img/logos (webp أو png أو svg بخلفية شفافة)
           name  اسم العلامة
           w, h  العرض والارتفاع المعروضان بالبكسل
   عندما تجمع شعارات زبائنك الفعليين، ضعها هنا وغيّر title إلى
   «يوزّعون مع BIGSOFT DISTRIBUTION» واحذف note.
   ───────────────────────────────────────────── */
window.LOGOS = {
  title: "مهما كانت العلامة التي توزّعها",
  note: "الشعارات ملك لأصحابها، وتظهر كأمثلة على سلع تُوزَّع في الجزائر.",
  rows: [
   [
    { file: "cevital.webp", name: "Cevital", w: 172, h: 43 },
    { file: "cocacola.webp", name: "Coca-Cola", w: 160, h: 50 },
    { file: "soummam.webp", name: "Soummam", w: 118, h: 64 },
    { file: "ramy.webp", name: "Ramy", w: 122, h: 64 },
    { file: "nescafe.webp", name: "Nescafé", w: 172, h: 42 },
    { file: "condor.webp", name: "Condor", w: 158, h: 53 },
    { file: "kinder.webp", name: "Kinder", w: 152, h: 48 },
    { file: "hamoud.webp", name: "Hamoud Boualem", w: 123, h: 66 },
    { file: "president.webp", name: "Président", w: 112, h: 63 },
   ],
   [
    { file: "palmary.webp", name: "Palmary", w: 127, h: 64 },
    { file: "pepsi.webp", name: "Pepsi", w: 80, h: 80 },
    { file: "rouiba.webp", name: "Rouiba", w: 109, h: 67 },
    { file: "danone.webp", name: "Danone", w: 158, h: 49 },
    { file: "faderco.webp", name: "Faderco", w: 99, h: 80 },
    { file: "lipton.webp", name: "Lipton", w: 124, h: 57 },
    { file: "loreal.webp", name: "L'Oréal", w: 172, h: 31 },
    { file: "bimo.webp", name: "Bimo", w: 150, h: 49 },
    { file: "redbull.webp", name: "Red Bull", w: 172, h: 41 },
   ],
   [
    { file: "safina.webp", name: "Safina", w: 81, h: 80 },
    { file: "fanta.webp", name: "Fanta", w: 100, h: 72 },
    { file: "candia.webp", name: "Candia", w: 141, h: 56 },
    { file: "nutella.webp", name: "Nutella", w: 172, h: 44 },
    { file: "henkel.webp", name: "Henkel", w: 111, h: 62 },
    { file: "vache.webp", name: "La vache qui rit", w: 106, h: 77 },
    { file: "sprite.webp", name: "Sprite", w: 144, h: 55 },
    { file: "pg.webp", name: "P&G", w: 133, h: 58 },
    { file: "unilever.webp", name: "Unilever", w: 172, h: 37 },
   ],
  ],
};
