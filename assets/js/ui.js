/* مكوّنات الواجهة: الشاحنة، الخريطة، iPhone 17، شاشة الحاسوب، شاشات البرنامج */
window.UI = (() => {
  const ico = (k, c, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="color:${c}">${ICO[k]}</svg>`;

  /* ── الشاحنة: نفس هندسة اللوغو، مقسّمة لأجزاء تتحرك ── */
  const wheel = (cx) => `<g transform="translate(${cx} 351) skewX(-6.7)"><g class="wh">
      <path fill-rule="evenodd" d="M0-32A32 32 0 1 1 0 32 32 32 0 0 1 0-32ZM0-12.2A12.2 12.2 0 1 0 0 12.2 12.2 12.2 0 0 0 0-12.2Z"/>
      <g class="glint" fill="none" stroke-linecap="round" stroke-width="4.5"><path d="M0-22A22 22 0 0 1 19-11"/><path d="M19 11A22 22 0 0 1 0 22"/><path d="M-19 11A22 22 0 0 1-19-11"/></g></g></g>`;
  const truck = () => `<svg viewBox="60 118 392 270" fill="currentColor"><path class="under" d="M134 131H313Q326 131 326 146L324 171H385Q408 171 421 195L444 256L444 310L438 338Q437 349 424 349H103Q92 349 92 338L93 309H78A9 9 0 0 1 78 290H100V262A10 10 0 0 1 102 242H105V214H94A10 10 0 0 1 94 194H103Q110 194 111 186L116 146Q118 131 134 131Z"/><g class="chas"><path d="M91 327H119.5Q113 338 113 351H103Q90 351 91 338ZM203 327H327Q320 338 319 351H207.5Q208 338 203 327ZM409 327H440.5L439 338Q437 351 424 351H414Q414 338 409 327Z"/></g>
    <g class="bod"><g class="stk"><rect y="192" height="24" rx="12"/><rect y="240" height="24" rx="12"/><rect y="288" height="23" rx="11.5"/></g><path d="M134 129H313Q330 129 328 146L308 311H191Q178 304 164 304T137 311H78A11.5 11.5 0 0 1 78 288H110A12 12 0 0 0 110 264H102A12 12 0 0 1 102 240H116A12 12 0 0 0 116 216H94A12 12 0 0 1 94 192H103Q108 192 109 186L114.5 146Q116 129 134 129Z"/><path d="M341 169H385Q408 169 421 193H388Q374 193 372.5 207L368.5 239Q367 256 383 256H445L446 272H430A8 8 0 0 0 430 288H445L443 311H396Q383 304 370 304T342 311H323Z"/><path d="M387.5 209H427L439 241H383.5Z"/></g>${wheel(160)}${wheel(366)}</svg>`;

  /* ── الخريطة ── */
  const C = DZ.c;
  const G = '#12a424', O = '#f08a00', R = '#e23b3b';
  const PIN = 'M0 0C-6-9-10-14-10-20.5a10 10 0 1 1 20 0C10-14 6-9 0 0Z';
  const curve = (keys) => { // Catmull-Rom بين المدن
    const p = keys.map((k) => C[k]); let d = `M${p[0]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c, t = 6.5;
      d += `C${b[0] + (c[0] - a[0]) / t} ${b[1] + (c[1] - a[1]) / t} ${c[0] - (e[0] - b[0]) / t} ${c[1] - (e[1] - b[1]) / t} ${c}`;
    }
    return d;
  };
  const ROADS = [['tlemcen', 'oran', 'chlef', 'alger', 'setif', 'constantine', 'annaba'], ['alger', 'djelfa', 'ghardaia', 'elgolea', 'insalah', 'tam'], ['oran', 'naama', 'bechar', 'adrar'], ['ghardaia', 'ouargla', 'hassi', 'illizi', 'djanet'], ['constantine', 'batna', 'biskra', 'touggourt', 'ouargla'], ['bechar', 'tindouf']];
  const land = `<path class="land" d="${DZ.d}"/>`;
  const roads = `<g class="roads">${ROADS.map((r) => `<path d="${curve(r)}"/>`).join('')}</g>`;
  const miniMap = (box, pins, route, s) => `<svg class="mm" viewBox="${box}" preserveAspectRatio="xMidYMid slice">${land}${roads}
    ${route ? `<path class="rt0" d="${curve(route)}"/><path class="rt" pathLength="100" d="${curve(route)}"/>` : ''}
    ${pins.map(([k, c, dx = 0, dy = 0]) => `<g transform="translate(${C[k][0] + dx} ${C[k][1] + dy}) scale(${s})"><path d="${PIN}" fill="${c}" stroke="#fff" stroke-width="1.6"/><circle cy="-20" r="3.6" fill="#fff"/></g>`).join('')}</svg>`;

  /* ── iPhone 17 Pro: جسم ألمنيوم، سُمك حقيقي، هضبة كاميرات بعرض الظهر ── */
  const TH = 50;
  const phone = (color, screens) => {
    const n = 9; let L = '';
    for (let i = 0; i < n; i++) L += `<i class="edge${i === 0 || i === n - 1 ? ' lip' : ''}" style="transform:translateZ(${(TH / 2 - (i * TH) / (n - 1)).toFixed(1)}px)"></i>`;
    const wall = (x, r) => `<i class="wall" style="left:${x}px;transform:rotateY(${r}deg)"></i>`;
    const btn = (side, y, h) => `<i class="key ${side}" style="top:${y}px;height:${h}px"></i>`;
    return `<div class="iph ${color}">${L}${wall(-TH / 2, 90)}${wall(430 - TH / 2, 90)}
      ${btn('l', 176, 34)}${btn('l', 246, 66)}${btn('l', 328, 66)}${btn('r', 270, 104)}${btn('r', 560, 74)}
      <div class="back"><div class="plat"><b></b><b></b><b></b><u></u><s></s></div><div class="glass"></div></div>
      <div class="front"><div class="scr" dir="rtl">${screens.map((h, i) => `<div class="sc${i ? '' : ' on'}">${h}</div>`).join('')}
        <div class="sbar" dir="ltr"><span>9:41</span><span><svg width="19" height="13" viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg><em></em></span></div><div class="isl"></div><div class="hb"></div></div><div class="gl"></div></div></div>`;
  };

  /* ── شاشات الهاتف (402 × 874) ── */
  const word = `<span class="bsw" dir="ltr"><b>BIG</b><i>SOFT</i></span>`;
  const chev = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const sync = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2f7fe6" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5A8 8 0 0 0 6.2 6.3L4 8.5M4 3.5v5h5M4 12.5a8 8 0 0 0 13.8 5.2l2.2-2.2M20 20.5v-5h-5"/></svg>`;
  const mHome = () => `<div class="m m-home"><div class="mt"><span>${sync}</span>${word}<span class="q">?</span></div>
    <div class="uc"><div class="ur"><span class="av">ك</span><span><b>كريم</b><small>موزّع، المنطقة الشرقية</small></span><em>مباشر</em></div>
      <div class="us"><span><b data-n="186400">186,400</b><small>المبيعات</small></span><span><b data-n="38">38</b><small>الفواتير</small></span><span><b data-n="12">12</b><small>التسديدات</small></span></div></div>
    <div class="mg">${['inv', 'cash', 'cust', 'ord', 'buy', 'sup', 'pay', 'stock', 'map', 'users', 'set', 'board'].map((k) => `<div><span style="background:${MOD[k][2]}">${ico(k, MOD[k][1], 28)}</span>${MOD[k][0]}</div>`).join('')}</div>
    <div class="mb" dir="ltr"><span class="v">${ico('cash', '#fff', 24)}Vente</span><span class="p">${ico('board', '#fff', 24)}Pré-vente</span></div></div>`;
  const head = (t) => `<div class="mh"><span class="bk">${chev}</span><b>${t}</b></div>`;
  const mMap = () => `<div class="m m-map">${miniMap('330 -178 440 640', [['alger', G], ['oran', G], ['chlef', G], ['tlemcen', R], ['setif', O], ['constantine', R], ['annaba', R], ['djelfa', G], ['biskra', O], ['tiaret', G], ['ghardaia', R], ['bechar', R], ['ouargla', R], ['saida', O], ['bejaia', G, 6, 0]], ['oran', 'chlef', 'alger', 'setif', 'constantine'], .82)}
    ${head('خريطة التوزيع')}
    <div class="lg"><span><i style="background:${G}"></i>تم البيع</span><span><i style="background:${O}"></i>طلبية</span><span><i style="background:${R}"></i>لم يُوزَّع</span></div>
    <div class="sh"><div class="sr"><span class="av o">ك</span><span><b>كريم</b><small>في الطريق إلى الزبون التالي</small></span><em>مباشر</em></div>
      <div class="pg"><i style="width:66.6%"></i></div><div class="pt"><span>8 من 12 زيارة</span><span>بقي 4</span></div>
      <div class="nx"><span style="color:${R}">${ico('gps', R, 22)}</span><span><small>الوجهة القادمة</small><b>سوبيرات البركة</b></span></div></div></div>`;
  const li = (a, b, c, col = '#1b1f26') => `<div class="li"><span><b>${a}</b><small>${b}</small></span><strong style="color:${col}">${c}</strong></div>`;
  const mLoad = () => `<div class="m">${head('شحن إلى شاحنة كريم')}
    <div class="ft"><span><small>من</small><b>المخزن الرئيسي</b></span>${ico('sup', '#00897b', 34)}<span><small>إلى</small><b>شاحنة كريم</b></span></div>
    <div class="card">${li('ماء معدني 1.5 ل', 'صندوق من 6', '40 صندوق')}${li('عصير برتقال 1 ل', 'صندوق من 8', '25 صندوق')}${li('حليب 1 ل', 'صندوق من 12', '30 صندوق')}${li('قهوة 250 غ', 'صندوق من 20', '10 صناديق')}${li('زيت مائدة 5 ل', 'صندوق من 4', '15 صندوق')}</div>
    <div class="card sm">${li('مجموع الشحنة', '5 منتجات', '120 صندوق', '#00897b')}</div><div class="cta" style="background:#00897b">تأكيد الشحن</div></div>`;
  const mInv = () => `<div class="m">${head('فاتورة بيع')}
    <div class="okc"><span>✓</span><div><b>تم التسليم</b><small>سوبيرات النور، بواسطة كريم</small></div></div>
    <div class="card">${li('ماء معدني 1.5 ل', '10 صناديق × 210', '2,100')}${li('حليب 1 ل', '5 صناديق × 1,080', '5,400')}${li('قهوة 250 غ', '2 صندوق × 5,000', '10,000')}${li('عصير برتقال 1 ل', '4 صناديق × 1,000', '4,000')}</div>
    <div class="card sm">${li('المجموع', '', '21,500 دج')}${li('المدفوع', '', '17,500 دج', G)}${li('الباقي (دين)', 'يُضاف إلى حساب الزبون', '4,000 دج', R)}</div><div class="cta" style="background:#2f7fe6">طباعة الوصل</div></div>`;
  const mDay = () => `<div class="m">${head('يومية كريم')}
    <div class="tot"><small>مجموع البيع</small><b>186,400 دج</b></div>
    <div class="card">${li('المبلغ المستلم', '', '150,000 دج', G)}${li('الباقي (ديون)', '', '36,400 دج', R)}${li('الفواتير', '', '38')}${li('زبائن وُزّع لهم', '', '34')}</div>
    <div class="card sm">${li('سلعة بقيت في الشاحنة', 'ترجع إلى المخزن الرئيسي', '18 صندوق', '#f08a00')}</div><div class="cta" style="background:#12841f">استلام المبلغ وإغلاق اليومية</div></div>`;

  /* ── شاشة الحاسوب (1440 × 900): لوحة التوزيع ── */
  const D = [['كريم', '#d81b60', 186400, 150000, 38], ['سمير', '#00897b', 142750, 120750, 31], ['ياسين', '#f08a00', 98300, 80300, 22], ['نذير', '#5e35b1', 71550, 61550, 17]];
  const f = (n) => n.toLocaleString('en-US');
  const H = [22, 41, 68, 77, 59, 36, 48, 71, 52, 25]; // 08:00 → 17:00
  const desk = () => {
    const X = (i) => 20 + i * 52, Y = (v) => 132 - v * 1.45; let d = `M${X(0)} ${Y(H[0])}`;
    for (let i = 1; i < H.length; i++) d += `C${X(i) - 26} ${Y(H[i - 1])} ${X(i) - 26} ${Y(H[i])} ${X(i)} ${Y(H[i])}`;
    const k = (t, n, c, ic, u = ' دج') => `<div class="kp"><span style="background:${c}1c">${ico(ic, c, 30)}</span><div><small>${t}</small><b><em data-n="${n}">${f(n)}</em>${u}</b></div></div>`;
    return `<div class="d" dir="rtl"><div class="db">${word}<span class="tb">${ico('board', '#43a047', 20)}لوحة التوزيع</span><span class="tb off">الزبائن</span><span class="tb off">المخزون</span><span class="sp"></span><span class="usr">المدير</span>${sync}<span class="wc" dir="ltr"><i></i><i></i><i></i></span></div>
      <div class="dh"><h4>لوحة التوزيع</h4><span class="pl on">اليوم</span><span class="pl">7 أيام</span><span class="pl">آخر شهر</span><span class="pl">هذه السنة</span></div>
      <div class="kps">${k('مجموع البيع', 499000, '#12a424', 'inv')}${k('المبالغ المحصّلة', 412600, '#f08a00', 'cash')}${k('الباقي (ديون)', 86400, '#d81b60', 'pay')}${k('الفواتير', 108, '#3949ab', 'exp', '')}</div>
      <div class="dg"><div class="pn mapn"><h5>خريطة التوزيع<span>4 موزّعين مباشر</span></h5>${miniMap('190 -34 640 520', [['alger', G], ['oran', G], ['tlemcen', G], ['mostaganem', G], ['chlef', G], ['setif', O], ['bejaia', G], ['constantine', R], ['annaba', R], ['tebessa', O], ['batna', R], ['biskra', O], ['djelfa', G], ['tiaret', G], ['saida', O], ['laghouat', G], ['ghardaia', G], ['ouargla', R], ['hassi', R], ['eloued', R], ['bechar', O], ['naama', R], ['elgolea', R], ['adrar', R], ['timimoun', O]], ['tlemcen', 'oran', 'chlef', 'alger', 'djelfa', 'laghouat', 'ghardaia'], .8)}</div>
        <div class="col"><div class="pn"><h5>المبيعات حسب الساعة</h5><svg class="ch" viewBox="0 0 508 160" dir="ltr"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2f55d4" stop-opacity=".26"/><stop offset="1" stop-color="#2f55d4" stop-opacity="0"/></linearGradient></defs><path d="M20 132H488" stroke="#dfe4ea"/><path class="ar" d="${d}V132H20Z" fill="url(#cg)"/><path class="ln2" pathLength="100" d="${d}" fill="none" stroke="#2f55d4" stroke-width="3.2" stroke-linecap="round"/>${[0, 3, 6, 9].map((i) => `<text x="${X(i)}" y="154" text-anchor="middle">${String(8 + i).padStart(2, '0')}:00</text>`).join('')}</svg></div>
        <div class="pn tb1"><table><thead><tr><th>الموزّع</th><th>البيع</th><th>المستلم</th><th>الباقي</th><th>التحصيل</th></tr></thead><tbody>${D.map(([n, c, a, b]) => `<tr><td><i style="background:${c}">${n[0]}</i>${n}</td><td>${f(a)}</td><td style="color:#12841f">${f(b)}</td><td style="color:#c62828">${f(a - b)}</td><td><span class="br"><i style="width:${Math.round(b / a * 100)}%"></i></span>${Math.round(b / a * 100)}%</td></tr>`).join('')}</tbody></table></div></div></div></div>`;
  };
  const monitor = () => `<div class="mstand"><i class="neck"></i><i class="foot"></i></div><div class="mbody"><div class="mscr">${desk()}<div class="dim"></div></div></div>`;

  return { ico, truck, phone, monitor, curve, land, roads, C, mHome, mMap, mLoad, mInv, mDay };
})();
