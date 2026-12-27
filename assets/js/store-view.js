/* شكل تطبيق المتجر: يرسم الشاشات كما يرسمها التطبيق نفسه (bigsoftdemo/lib/design).
   كل القياسات بوحدة dp الحقيقية، والصفحة تُصغّرها دفعة واحدة.
   ⚠️ أي قيمة تُضاف هنا تُضاف أيضاً في design.dart وفي DESIGN داخل server/store-demo/worker.mjs */
const StoreView = (() => {
  /* ───── التصميم ───── */
  const DEFAULTS = {
    c: '#1f9d74', b: '', bg: 'gray', header: 'full', login: 'clean', hello: 'سجّل الدخول لعرض المنتجات',
    home: ['banner', 'families', 'products'], banner: 'color', say: 'أهلاً بك في متجرنا',
    fam: 'card', prod: 'grid', buy: 'text', corner: 'soft', nav: 'pill',
  };

  /* ───── الألوان: نفس حساب design.dart ───── */
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const lum = (a) => { const [r, g, b] = a.map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const white = (a) => 1.05 / (lum(a) + .05); // تباين الأبيض فوق اللون
  const on = (h) => white(rgb(h)) >= 3 ? '#ffffff' : '#1c1f1d';
  const safe = (h, k) => { let a = rgb(h); while (white(a) < k) a = a.map((v) => v * .96); return hex(a); };
  const mix = (h, t, k) => { const a = rgb(h), b = rgb(t); return hex(a.map((v, i) => v * k + b[i] * (1 - k))); };
  const BG = { gray: '#f5f6f3', white: '#ffffff', cream: '#fbf6ec', cool: '#eef3f8' };
  const back = (d, k = d.bg) => BG[k] || mix(d.c, '#ffffff', .08);
  const R = { square: [4, 4, 6, 6], soft: [14, 14, 18, 16], round: [28, 28, 26, 22] }; // زر، حقل، بطاقة، بطاقة صغيرة

  const vars = (d) => {
    const b = d.b || d.c, r = R[d.corner];
    return { '--c': d.c, '--on': on(d.c), '--cd': mix(d.c, '#000000', .78), '--a': safe(d.c, 3), '--s': safe(d.c, 4.5), '--b': b, '--onb': on(b), '--bg': back(d), '--rb': r[0] + 'px', '--rf': r[1] + 'px', '--rc': r[2] + 'px', '--rs': r[3] + 'px' };
  };

  /* ───── الأيقونات (Material، كما في التطبيق) ───── */
  const I = {
    menu: 'M3.9 18H20a1 1 0 0 0 0-2H3.900a1 1 0 0 0 0 2zM3.900 13H20a1 1 0 0 0 0-2H3.900a1 1 0 0 0 0 2zM3 7a1 1 0 0 0 .900 1H20a1 1 0 0 0 0-2H3.900A1 1 0 0 0 3 7z',
    search: 'M15.500 14h-.800l-.300-.300a6.500 6.500 0 1 0-.700.700l.300.300v.800l4.200 4.200a1.060 1.060 0 0 0 1.500-1.500zM9.500 14a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9z',
    cart: 'M15.500 13c.800 0 1.400-.400 1.800-1l3.500-6.500A1 1 0 0 0 20 4H5.200l-1-2H1v2h2l3.600 7.600L5.200 14c-.700 1.300.200 3 1.700 3h12v-2h-12l1.200-2zM6.100 6h12.200l-2.800 5h-7zM7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    home: 'M12 5.700l5 4.500V18h-2v-6H9v6H7v-7.800zM12 3L2 12h3v8h6v-6h2v6h6v-8h3z',
    grid: 'M5 11h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2zm0 10h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2zM13 5v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2zm2 16h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2z',
    user: 'M12 5.900a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200m0 9c3 0 6.100 1.460 6.100 2.100v1.100H5.900V17c0-.640 3.130-2.100 6.100-2.100M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 9c-2.670 0-8 1.340-8 4v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2c0-2.660-5.330-4-8-4z',
    lock: 'M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2M9 6a3 3 0 0 1 6 0v2H9zm9 14H6V10h12zm-6-3a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
    eye: 'M12 6a9.770 9.770 0 0 1 8.820 5.500 9.770 9.770 0 0 1-17.640 0A9.770 9.770 0 0 1 12 6m0-2C7 4 2.730 7.110 1 11.500 2.730 15.890 7 19 12 19s9.270-3.110 11-7.500C21.270 7.110 17 4 12 4m0 5a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5m0-2a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9',
    plus: 'M18 13h-5v5a1 1 0 0 1-2 0v-5H6a1 1 0 0 1 0-2h5V6a1 1 0 0 1 2 0v5h5a1 1 0 0 1 0 2z',
    back: 'M4 12a1 1 0 0 0 1 1h11.170l-4.880 4.880a1 1 0 0 0 1.410 1.420l6.590-6.590a1 1 0 0 0 0-1.410L12.710 4.700a1 1 0 0 0-1.420 1.410L16.170 11H5a1 1 0 0 0-1 1z',
    go: 'M14.710 6.710a1 1 0 0 0-1.410 0L8.710 11.300a1 1 0 0 0 0 1.410l4.590 4.590a1 1 0 0 0 1.410-1.410L10.830 12l3.880-3.880a1 1 0 0 0 0-1.410z',
  };
  const ic = (n, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor"><path d="${I[n]}"/></svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /* ───── سلعة الأمثلة: نفس sample_catalog.dart ───── */
  const IMG = 'assets/img/store/';
  const FAMILIES = [['drinks', 'مشروبات'], ['dairy', 'ألبان'], ['sweets', 'حلويات'], ['food', 'مواد غذائية'], ['clean', 'منظفات'], ['care', 'عناية']];
  const PRODUCTS = [['juice', 'عصير برتقال 1 لتر', 160], ['biscuit', 'بسكويت بالشوكولاطة', 60], ['milk', 'حليب 1 لتر', 110], ['dish', 'سائل الأواني 750 مل', 190], ['oil', 'زيت المائدة 5 لتر', 650], ['shampoo', 'شامبو 400 مل', 320], ['yogurt', 'ياغورت بالفراولة', 35], ['chocolate', 'شوكولاطة بالحليب', 130], ['water', 'ماء معدني 1.5 لتر', 45], ['pasta', 'معكرونة 500 غ', 75], ['powder', 'مسحوق الغسيل 3 كغ', 720], ['tissue', 'مناديل ورقية', 95]];
  const img = (k) => `<img src="${IMG}${k}.webp" alt="" draggable="false">`;

  /* ───── الأجزاء ───── */
  const header = (d, s, title) => `<div class="hd h-${d.header}" data-e="header"><div class="ab">${ic(title ? 'back' : 'menu')}<span class="tt">${title ? '' : `<img class="lg" src="${s.logo}" alt="">`}<b>${esc(title || s.name)}</b></span>${title || d.header !== 'search' ? ic('search') : ''}<span class="ct">طلبيتي${ic('cart', 20)}</span></div>${!title && d.header === 'search' ? `<div class="sr">${ic('search', 21)}ابحث عن منتج</div>` : ''}</div>`;
  const banner = (d, s) => d.banner === 'photo' && s.photos.banner
    ? `<div class="bn ph" data-e="banner"><img src="${s.photos.banner}" alt="">${d.say ? `<b>${esc(d.say)}</b>` : ''}</div>`
    : `<div class="bn" data-e="banner"><b>${esc(d.say || s.name)}</b><img src="${IMG}basket.webp" alt=""></div>`;
  const families = (d, n = 6) => `<div class="fm f-${d.fam}" data-e="families">${FAMILIES.slice(0, n).map(([k, t]) => `<div>${img('f-' + k)}<b>${t}</b>${d.fam === 'row' ? ic('go', 20) : ''}</div>`).join('')}</div>`;
  const buy = (d) => d.buy === 'plus' || d.prod === 'mini' ? `<i class="bp" data-e="buy">${ic('plus', 22)}</i>` : `<i class="bt${d.buy === 'line' ? ' ln' : ''}" data-e="buy">${ic('plus', 18)}${d.prod === 'line' ? 'أضف' : 'أضف إلى السلة'}</i>`;
  const products = (d, n = 6, from = 0) => `<div class="pr p-${d.prod} y-${d.buy}" data-e="products">${PRODUCTS.slice(from, from + n).map(([k, t, v]) => `<div>${img('p-' + k)}<span><b>${t}</b><em>${v}.00 <small>دج</small></em>${buy(d)}</span></div>`).join('')}</div>`;
  const nav = (d, at = 0) => `<div class="nv n-${d.nav}" data-e="nav"><div>${[['home', 'الرئيسية'], ['grid', 'التصنيفات'], ['search', 'بحث'], ['user', 'حسابي']].map(([k, t], i) => `<span class="${i === at ? 'on' : ''}"><i>${ic(k, 22)}</i>${t}</span>`).join('')}</div></div>`;
  const head = (t, all) => `<h4>${t}${all ? '<u>عرض الكل</u>' : ''}</h4>`;

  /* ───── الشاشات ───── */
  const login = (d, s) => {
    const field = (i, t, e = '') => `<div class="fd">${ic(i, 20)}<span>${t}</span>${e}</div>`;
    const who = `<div class="who"><img class="lg" src="${s.logo}" alt=""><b>${esc(s.name)}</b>${d.hello ? `<p>${esc(d.hello)}</p>` : ''}</div>`;
    const form = `<div class="fo">${field('user', 'اسم المستخدم')}${field('lock', 'كلمة السر', ic('eye', 20))}<i class="bg" data-e="buy">دخول</i></div>`;
    const kind = d.login === 'photo' && !s.photos.login ? 'card' : d.login;
    return `<div class="li l-${kind}" data-e="login">${kind === 'photo' ? `<img class="cover" src="${s.photos.login}" alt="">` : ''}<div>${who}${form}</div></div>`;
  };
  const home = (d, s, n = 6) => {
    const part = { banner: () => banner(d, s), families: () => head('التصنيفات') + families(d), products: () => head('المنتجات', true) + products(d, n) };
    return header(d, s) + `<div class="bd" data-e="bg">${d.home.map((k) => `<section data-part="${k}">${part[k]()}</section>`).join('')}</div>` + nav(d);
  };
  const list = (d, s) => header(d, s, 'المنتجات') + `<div class="bd" data-e="bg"><section data-part="products">${products(d, 12)}</section></div>` + nav(d, 1);

  return { DEFAULTS, vars, on, back, esc, ic, header, banner, families, products, nav, login, home, list };
})();
