/* Главная: живой гранит, памятник, лента работ, параллакс, счётчики */
(function () {
  const { S, root, $, $$, themeCbs, ph, initPh, reveal, lbOpen } = window.App;
  Granite.start();
  const hero = Granite.mount($('#stone'), root.dataset.theme, { auto: true, track: window, tilt: true });
  $$('.av').forEach(el => Granite.mount($('canvas', el), el.dataset.s, { track: el }));
  themeCbs.push(t => hero && hero.setPal(t));

  // 1. памятник поворачивается за курсором, блик скользит по нему
  const mon = $('.mon'), tilt = $('#tilt');
  if (mon && tilt && matchMedia('(hover:hover)').matches) {
    let mx = .5, my = .4, cx = .5, cy = .4;
    addEventListener('mousemove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; });
    (function tl() {
      cx += (mx - cx) * .06; cy += (my - cy) * .06;
      if (scrollY < innerHeight) {
        tilt.style.transform = `perspective(1400px) rotateY(${(cx - .5) * 7}deg) rotateX(${(.5 - cy) * 3}deg) translate3d(${(cx - .5) * 10}px,${(cy - .5) * 6}px,0)`;
        const r = mon.getBoundingClientRect();
        tilt.style.setProperty('--sx', ((mx * innerWidth - r.left) / r.width * 100) + '%');
        tilt.style.setProperty('--sy', ((my * innerHeight - r.top) / r.height * 100) + '%');
      }
      requestAnimationFrame(tl);
    })();
  }


  // лента работ
  const pick = ['556_1266873', '554_5419718', '562_7233729', '555_615809', '520_6353923', '480_6048500', '551_2505135', '559_6213486', '558_4807619', '447_7230829'];
  const all = Object.entries(S.works).flatMap(([g, l]) => l.map((it, i) => Object.assign({ g, n: i + 1 }, it)));
  const sel = pick.map(id => all.find(x => x.id === id)).filter(Boolean);
  $('#track').innerHTML = sel.map((it, i) => `<a class="wk" href="category.html?c=raboty" data-i="${i}">${ph(it)}<p><b>№${String(it.n).padStart(2, '0')}</b><span class="mu">${it.g.replace(' год','')}</span></p></a>`).join('');
  $$('#track .wk').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lbOpen(sel.map(x => ({ id: x.id, t: 'Работа №' + x.n + ', ' + x.g })), +a.dataset.i); }));
  const total = Object.values(S.works).reduce((s, l) => s + l.length, 0);
  $('#wcount').textContent = total + ' работ в галерее';
  const wn = $('[data-n="213"]'); if (wn) wn.dataset.n = total;

  // каталог
  const cl = S.cats.filter(c => c.slug !== 'raboty');
  $('#cl').innerHTML = cl.map((c, i) => `<a class="cr rv" href="category.html?c=${c.slug}"><span class="no">${String(i + 1).padStart(2, '0')}</span><span class="nm">${c.name}</span><span class="ar">→</span></a>`).join('');

  // производство
  $('#phs').innerHTML =
    ph({ id: '470_5281362', r: [.172, .005, .824, .992] }, 'px', 'left:0;top:0;width:62%;height:48%') +
    ph({ id: '441_3224694', r: [.005, .172, .992, .824] }, 'px', 'right:0;top:24%;width:46%;height:38%') +
    ph({ id: '421_4922534', r: [.005, .172, .992, .824] }, 'px', 'left:8%;top:56%;width:52%;height:40%');

  // горизонтальная прокрутка и параллакс
  const hz = $('.hz'), tr = $('#track'), pg = $('#pg'), pxs = $$('#phs .ph');
  const mq = matchMedia('(max-width:860px)');
  const pars = $$('[data-par]'), slabs = $$('.slab');
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onS(); }); } };
  function onS() {
    if (!mq.matches) {
      const r = hz.getBoundingClientRect(), max = hz.offsetHeight - innerHeight;
      const k = Math.min(1, Math.max(0, -r.top / max));
      tr.style.transform = `translate3d(${-k * (tr.scrollWidth - innerWidth + 80)}px,0,0)`;
      pg.style.width = k * 100 + '%';
    }
    pars.forEach(el => { const r = el.parentElement.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2; el.style.translate = `0 ${c * +el.dataset.par}px`; });
    slabs.forEach(el => { const r = el.getBoundingClientRect(); const k = 1 - (r.top + r.height / 2) / innerHeight; el.style.setProperty('--sh', (k * 220 - 110) + '%'); });
    pxs.forEach((b, i) => { const r = b.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2; b.style.transform = `translate3d(0,${-c * [.10, .2, .06][i]}px,0)`; });
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onS();

  // счётчики
  const io2 = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io2.unobserve(e.target);
    const el = e.target, N = +el.dataset.n, suf = el.dataset.s || '', t0 = performance.now();
    (function f() { const k = Math.min(1, (performance.now() - t0) / 1800); el.textContent = Math.round(N * (1 - Math.pow(1 - k, 4))) + (k === 1 ? suf : ''); if (k < 1) requestAnimationFrame(f); })();
  }), { threshold: .6 });
  $$('[data-n]').forEach(el => io2.observe(el));
  reveal(document); initPh(document);
})();
