/* صفحة «عن BIGSOFT»: الأقسام في about.html، والشرح يعمل داخل الصفحة نفسها (system.html?in في إطار) */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, PHONE = '213793916579';
  const seen = (el, fn, o) => new IntersectionObserver((es) => fn(es.at(-1).isIntersecting), o).observe(el);
  $$('[data-truck]').forEach((e) => (e.innerHTML = UI.truck()));
  $$('[data-wa]').forEach((a) => { a.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(a.dataset.wa)}`; a.target = '_blank'; a.rel = 'noopener'; });

  /* المنظومة: نبضات على الخطوط بين الحاسوب والهواتف، ولا تتحرّك إلا وهي ظاهرة */
  seen($('#sys'), (v) => $('#sys').classList.toggle('live', v));

  /* فيديو الشرح: يُجهَّز حين يقترب الزائر منه، ويبدأ في مكانه عند الضغط */
  { const box = $('#fbox'), cov = $('#fcov'); let fr = null;
    const make = () => { if (fr) return; fr = document.createElement('iframe'); fr.title = 'شرح نظام التوزيع'; fr.allow = 'autoplay'; fr.src = 'system.html?in'; box.prepend(fr); };
    seen(box, (v) => v && make(), { rootMargin: '500px 0px' });
    const go = () => {
      make(); cov.dataset.go = '1';
      /* إن لم يجهز بعد يبدأ وحده حين يجهز (system.js)، والزر ينبض إلى ذلك الحين */
      if (fr.contentWindow?.startFilm) fr.contentWindow.startFilm(); else fr.dataset.go = '1';
      fr.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    };
    cov.addEventListener('click', go);
    /* ضغط الزائر قبل أن يصل هذا الملف */
    if (cov.dataset.go) go();
  }

  /* الشاحنة التي تعبر الطريق في آخر الصفحة */
  if (!calm) {
    const rt = $('#rtruck'), rd = $('.road'), wh = $$('.wh', rt); let runs = [], on = false, W0 = 0;
    const roll = () => {
      if (rd.clientWidth === W0) return; W0 = rd.clientWidth; runs.forEach((a) => a.cancel());
      const tw = rt.offsetWidth, W = W0 + tw * 1.6, o = { duration: 4000 + W * 4, iterations: Infinity }, turn = (W / ((32 * tw) / 392)) * 57.2958;
      runs = [rt.animate([{ transform: `translate3d(${-tw * 1.3}px,0,0)` }, { transform: `translate3d(${W - tw * 1.3}px,0,0)` }], o), ...wh.map((w) => w.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${turn}deg)` }], o))];
      if (!on) runs.forEach((a) => a.pause());
    };
    roll(); addEventListener('resize', roll);
    seen(rd, (v) => { on = v; runs.forEach((a) => (v ? a.play() : a.pause())); });
  }
})();
