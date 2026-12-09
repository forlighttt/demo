(function () {
  const S = window.SONET, root = document.documentElement;
  const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const page = document.body.dataset.page;
  const tel = p => 'tel:' + p.replace(/[^\d+]/g, '');

  /* ---------- Яндекс.Метрика (счётчики старого сайта) и иконка ---------- */
  (function (m, e, t, r, i, k, a) { m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); }; m[i].l = 1 * new Date(); k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a); })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
  [92563357, 12541201].forEach(id => ym(id, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true }));
  if (!document.querySelector('link[rel=icon]')) document.head.insertAdjacentHTML('beforeend', '<link rel="icon" href="https://sonetjalu.ru/favicon.ico">');

  /* ---------- тема ---------- */
  let theme = null;
  try { theme = localStorage.getItem('sonet-theme'); } catch (e) {}
  root.dataset.theme = theme || 'dark';
  const themeCbs = [];
  function toggleTheme() {
    const v = $('#veil');
    v.style.opacity = 1;
    setTimeout(() => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('sonet-theme', root.dataset.theme); } catch (e) {}
      themeCbs.forEach(f => f(root.dataset.theme));
      v.style.opacity = 0;
    }, 320);
  }

  /* ---------- шапка и подвал ---------- */
  const NAV = [
    ['catalog.html', 'Каталог', 'catalog'],
    ['category.html?c=raboty', 'Наши работы', 'raboty'],
    ['category.html?c=udalenno', 'Заказ удалённо', 'udalenno'],
    ['category.html?c=opt', 'Оптовикам', 'opt'],
    ['contacts.html', 'Контакты', 'contacts']
  ];
  const cur = page === 'category' ? new URLSearchParams(location.search).get('c') : page;
  const sun = '<svg class="su" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="mo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  document.body.insertAdjacentHTML('afterbegin', `
<div id="veil" style="position:fixed;inset:0;background:var(--bg);z-index:99;pointer-events:none;opacity:0;transition:opacity .32s"></div>
<header class="hdr" id="hdr"><div class="w hd">
 <a class="lg" href="index.html" aria-label="Сонет — на главную"><img src="${S.logo}" alt="Сонет"></a>
 <nav class="nav">${NAV.map(n => `<a href="${n[0]}" class="${cur === n[2] || (cur && cur !== 'raboty' && cur !== 'udalenno' && cur !== 'opt' && page === 'category' && n[2] === 'catalog') ? 'on' : ''}">${n[1]}</a>`).join('')}</nav>
 <div class="hr"><a class="tel" href="${S.phone.main[1]}">${S.phone.main[0]}</a>
  <button class="ic" id="tg" aria-label="Сменить тему">${sun}</button>
  <button class="ic burger" id="bg" aria-label="Меню"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 8h16M4 16h16"/></svg></button></div>
</div></header>
<div class="mnav" id="mnav"><a href="index.html">Главная</a>${NAV.map(n => `<a href="${n[0]}">${n[1]}</a>`).join('')}
 <div class="mi"><a href="${S.phone.main[1]}" style="font-size:22px;color:var(--tx)">${S.phone.main[0]}</a><span>г. Донецк, ул. Светлого Пути, 1</span><span>Пн–Пт 8:00–17:00, Сб 8:00–13:00</span></div></div>`);
  document.body.insertAdjacentHTML('beforeend', `
<footer class="ft"><div class="w"><div class="fg">
 <div><img src="${S.logo}" alt="Сонет"><p>Компания «Сонет Жалю», г. Донецк, ДНР.<br>Изготовление и продажа памятников.</p></div>
 <div><b>Каталог</b>${S.cats.slice(0, 7).map(c => `<a href="category.html?c=${c.slug}">${c.name}</a>`).join('')}</div>
 <div><b>Разделы</b><a href="index.html">Главная</a><a href="catalog.html">Каталог</a><a href="category.html?c=opt">Оптовое предложение</a><a href="category.html?c=raboty">Наши работы</a><a href="contacts.html">Контакты</a></div>
 <div><b>Связь</b><a href="${S.phone.main[1]}">${S.phone.main[0]}</a><a href="${S.phone.second[1]}">${S.phone.second[0]}</a><a href="mailto:${S.email}">${S.email}</a><a href="${S.tg}" target="_blank" rel="noopener">Telegram</a><span style="display:block;margin-top:10px">г. Донецк, ул. Светлого Пути, 1 (основной офис)<br>пн–пт: с 8:00 до 17:00<br>сб: с 8:00 до 13:00</span><a class="lnk" style="display:inline-block" href="contacts.html">все адреса продаж в ДНР</a></div>
</div>
<p class="disc">Обращаем ваше внимание на то, что данный интернет-сайт носит исключительно информационный характер и ни при каких условиях не является публичной офертой, определяемой положениями Статьи 437 (2) Гражданского кодекса Российской Федерации. Для получения подробной информации о наличии и стоимости указанных товаров и (или) услуг, пожалуйста, обращайтесь к менеджерам отдела клиентского обслуживания по телефонам, указанным в контактах. Пользуясь (на сайте) формой обратной связи или регистрацией, вы соглашаетесь с тем, что мы будем хранить указанную вами персональную информацию. Мы не предоставляем вашу личную информацию третьим лицам, кроме случаев, предусмотренных законодательством.</p>
<div class="fb"><span>Компания «Сонет Жалю» г. Донецк, ДНР. © 2005–${new Date().getFullYear()}. Все права защищены</span><a class="lnk" href="policy.html">Политика конфиденциальности</a></div></div></footer>
<a class="fab" href="${S.phone.main[1]}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>Позвонить</a>
<div class="lb" id="lb"><button class="x" aria-label="Закрыть">✕</button><button class="pv" aria-label="Назад">←</button><img alt=""><button class="nx" aria-label="Вперёд">→</button><div class="cnt"></div></div>`);

  $('#tg').onclick = toggleTheme;
  const mnav = $('#mnav');
  $('#bg').onclick = () => { mnav.classList.toggle('open'); document.body.style.overflow = mnav.classList.contains('open') ? 'hidden' : ''; };
  const hdr = $('#hdr');
  addEventListener('scroll', () => hdr.classList.toggle('sc', scrollY > 60), { passive: true });

  /* ---------- фильтр, убирающий белый фон у фото изделий ---------- */
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="ko" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -8 -8 -8 23.2 0"/></filter></svg>');
  const tiles = {};
  function setTile() {
    if (!window.Granite) return;
    const t = root.dataset.theme;
    if (!(t in tiles)) tiles[t] = Granite.bake(t === 'dark' ? 'dark' : 'light', 520, 520);
    if (tiles[t]) root.style.setProperty('--tile-img', `url(${tiles[t]})`);
  }
  themeCbs.push(setTile);

  /* ---------- фото с обрезкой белых полей ---------- */
  const ro = window.ResizeObserver ? new ResizeObserver(es => es.forEach(e => fit(e.target))) : null;
  function fit(box) {
    const img = box.querySelector('img');
    if (!img || !img.naturalWidth) return;
    const r = img.dataset.r ? img.dataset.r.split(',').map(Number) : [0, 0, 1, 1];
    const nw = img.naturalWidth, nh = img.naturalHeight, W = box.clientWidth, H = box.clientHeight;
    const cw = (r[2] - r[0]) * nw, ch = (r[3] - r[1]) * nh;
    const k = Math.max(W / cw, H / ch);
    img.style.width = nw * k + 'px'; img.style.height = nh * k + 'px';
    img.style.left = (-r[0] * nw * k + (W - cw * k) / 2) + 'px';
    img.style.top = (-r[1] * nh * k + (H - ch * k) / 2) + 'px';
  }
  function ph(it, cls, style, big) {
    return `<div class="ph ${cls || ''}" style="${style || ''}"><img loading="lazy" alt="" ${it.r ? `data-r="${it.r.join(',')}"` : ''} src="${big ? S.full(it.id) : S.full(it.id)}"></div>`;
  }
  function initPh(scope) {
    $$('.ph', scope).forEach(box => {
      const img = box.querySelector('img');
      if (box.dataset.ok) return; box.dataset.ok = 1;
      if (img.complete && img.naturalWidth) fit(box); else img.addEventListener('load', () => fit(box));
      ro && ro.observe(box);
    });
  }

  /* ---------- появление при прокрутке ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  const ioW = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll(':scope > .wipe').forEach(w => w.classList.add('on')); ioW.unobserve(e.target); } }), { threshold: .2 });
  function reveal(scope) {
    $$('.rv,.gi', scope).forEach(el => io.observe(el));
    $$('.wipe', scope).forEach(el => ioW.observe(el.parentElement));
  }

  /* ---------- лайтбокс ---------- */
  const lb = $('#lb'), lbi = $('img', lb), lbc = $('.cnt', lb);
  let lbList = [], lbIdx = 0;
  function lbShow(i) {
    lbIdx = (i + lbList.length) % lbList.length;
    lbi.style.opacity = 0;
    const src = S.full(lbList[lbIdx].id);
    const it = lbList[lbIdx]; lb.classList.toggle('ko', !it.r && !it.dk && !it.raw);
    const pre = new Image(); pre.onload = () => { lbi.src = src; lbi.style.opacity = 1; }; pre.src = src;
    lbc.textContent = (lbList[lbIdx].t ? lbList[lbIdx].t + ' · ' : '') + (lbIdx + 1) + ' / ' + lbList.length;
  }
  function lbOpen(list, i) { lbList = list; lb.classList.add('open'); document.body.style.overflow = 'hidden'; lbShow(i); }
  function lbClose() { lb.classList.remove('open'); document.body.style.overflow = ''; }
  $('.x', lb).onclick = lbClose; $('.pv', lb).onclick = () => lbShow(lbIdx - 1); $('.nx', lb).onclick = () => lbShow(lbIdx + 1);
  lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
  addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowLeft') lbShow(lbIdx - 1); if (e.key === 'ArrowRight') lbShow(lbIdx + 1); });
  let tx0 = null;
  lb.addEventListener('touchstart', e => tx0 = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { if (tx0 === null) return; const dx = e.changedTouches[0].clientX - tx0; if (Math.abs(dx) > 50) lbShow(lbIdx + (dx < 0 ? 1 : -1)); tx0 = null; });

  /* ---------- поиск по номеру и названию ---------- */
  const norm = s => s.toLowerCase().replace(/ё/g, 'е');
  function match(it, q) {
    q = norm(q.trim()); if (!q) return true;
    const t = norm(it.t || '');
    if (/^(2026|2024)$/.test(q)) return t.includes(q);
    if (/^\d+$/.test(q)) return (t.match(/\d+/g) || []).some(n => +n === +q && !/^(2026|2024)$/.test(n));
    return q.split(/\s+/).every(w => t.includes(w));
  }
  function itemHTML(it, i, photo, sub) {
    return `<a class="gi" data-i="${i}">${photo && it.r ? ph(it) : `<div class="pr ${it.dk ? 'dkp' : ''} ${it.raw ? 'rawp' : ''}"><img loading="lazy" alt="" src="${S.full(it.id)}"></div>`}<p>${it.t}${sub ? `<br><span style="opacity:.7">${sub}</span>` : ''}</p></a>`;
  }
  const searchBox = ph => `<label class="sb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" inputmode="search" placeholder="${ph}" autocomplete="off"><button type="button" aria-label="Очистить">✕</button></label>`;

  /* ================= ГЛАВНАЯ ================= */
  if (page === 'home') {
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

    // 3D-статуя: модель грузится, только когда раздел близко
    const stv = $('#angel');
    if (stv) {
      const loadS = src => new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = r; s.onerror = r; document.body.appendChild(s); });
      const ioS = new IntersectionObserver(async es => {
        if (!es.some(e => e.isIntersecting)) return; ioS.disconnect();
        await loadS('assets/angel-model.js'); await loadS('assets/angel3d.js');
        const v = window.Angel3D && Angel3D.mount(stv, { track: $('#statue') });
        if (!v) $('#statue').style.display = 'none';
      }, { rootMargin: '600px 0px' });
      ioS.observe(stv);
    }

    // лента работ
    const pick = ['556_1266873', '554_5419718', '562_7233729', '555_615809', '520_6353923', '480_6048500', '551_2505135', '559_6213486', '558_4807619', '447_7230829'];
    const all = Object.entries(S.works).flatMap(([g, l]) => l.map((it, i) => Object.assign({ g, n: i + 1 }, it)));
    const sel = pick.map(id => all.find(x => x.id === id)).filter(Boolean);
    $('#track').innerHTML = sel.map((it, i) => `<a class="wk" href="category.html?c=raboty" data-i="${i}">${ph(it, '', '', true)}<p><b>№${String(it.n).padStart(2, '0')}</b><span class="mu">${it.g.replace(' год','')}</span></p></a>`).join('');
    $$('#track .wk').forEach(a => a.addEventListener('click', e => { e.preventDefault(); lbOpen(sel.map(x => ({ id: x.id, t: 'Работа №' + x.n + ', ' + x.g })), +a.dataset.i); }));
    const total = Object.values(S.works).reduce((s, l) => s + l.length, 0);
    $('#wcount').textContent = total + ' работ в галерее';
    $('[data-n="213"]').dataset.n = total;

    // каталог
    const cl = S.cats.filter(c => c.slug !== 'raboty');
    $('#cl').innerHTML = cl.map((c, i) => `<a class="cr rv" href="category.html?c=${c.slug}"><span class="no">${String(i + 1).padStart(2, '0')}</span><span class="nm">${c.name}</span><span class="ar">→</span></a>`).join('');

    // производство
    $('#phs').innerHTML =
      ph({ id: '470_5281362', r: [.172, .005, .824, .992] }, 'px', 'left:0;top:0;width:62%;height:48%', true) +
      ph({ id: '441_3224694', r: [.005, .172, .992, .824] }, 'px', 'right:0;top:24%;width:46%;height:38%', true) +
      ph({ id: '421_4922534', r: [.005, .172, .992, .824] }, 'px', 'left:8%;top:56%;width:52%;height:40%', true);

    // горизонтальная прокрутка и параллакс
    const hz = $('.hz'), tr = $('#track'), pg = $('#pg'), pxs = $$('#phs .ph');
    const mq = matchMedia('(max-width:860px)');
    function onS() {
      if (!mq.matches) {
        const r = hz.getBoundingClientRect(), max = hz.offsetHeight - innerHeight;
        const k = Math.min(1, Math.max(0, -r.top / max));
        tr.style.transform = `translate3d(${-k * (tr.scrollWidth - innerWidth + 80)}px,0,0)`;
        pg.style.width = k * 100 + '%';
      }
      $$('[data-par]').forEach(el => { const r = el.parentElement.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2; el.style.translate = `0 ${c * +el.dataset.par}px`; });
      $$('.slab').forEach(el => { const r = el.getBoundingClientRect(); const k = 1 - (r.top + r.height / 2) / innerHeight; el.style.setProperty('--sh', (k * 220 - 110) + '%'); });
      pxs.forEach((b, i) => { const r = b.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2; b.style.transform = `translate3d(0,${-c * [.10, .2, .06][i]}px,0)`; });
    }
    addEventListener('scroll', onS, { passive: true }); addEventListener('resize', onS); onS();

    // счётчики
    const io2 = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io2.unobserve(e.target);
      const el = e.target, N = +el.dataset.n, suf = el.dataset.s || '', t0 = performance.now();
      (function f() { const k = Math.min(1, (performance.now() - t0) / 1800); el.textContent = Math.round(N * (1 - Math.pow(1 - k, 4))) + (k === 1 ? suf : ''); if (k < 1) requestAnimationFrame(f); })();
    }), { threshold: .6 });
    $$('[data-n]').forEach(el => io2.observe(el));
  }

  /* ================= КАТАЛОГ ================= */
  if (page === 'catalog') {
    const all = S.cats.flatMap(c => (c.items ? [['', c.items]] : c.groups ? Object.entries(c.groups) : []).flatMap(([g, l]) => l.map(it => Object.assign({ cat: c, g, dk: !!c.dark }, it))));
    $('#srch').innerHTML = searchBox('Поиск по номеру или названию, например «011» или «иконы»');
    const inp = $('#srch input'), res = $('#res'), cards = $('#cards');
    let found = [];
    function run() {
      const q = inp.value;
      $('#srch').classList.toggle('has', !!q);
      if (!q.trim()) { res.innerHTML = ''; res.style.display = 'none'; cards.style.display = ''; return; }
      found = all.filter(it => match(it, q));
      cards.style.display = 'none'; res.style.display = '';
      res.innerHTML = found.length ? `<p class="mu" style="margin-bottom:20px">Найдено: ${found.length}</p><div class="grid">${found.slice(0, 120).map((it, i) => itemHTML(it, i, it.cat.photos, it.cat.name + (it.g && it.cat.slug !== 'raboty' ? ' · ' + it.g : ''))).join('')}</div>` : `<p class="mu">Ничего не найдено. Попробуйте другой номер или позвоните нам: <a class="lnk" href="${S.phone.main[1]}">${S.phone.main[0]}</a></p>`;
      initPh(res); reveal(res);
      $$('.gi', res).forEach(el => el.onclick = () => lbOpen(found, +el.dataset.i));
    }
    inp.addEventListener('input', run);
    $('#srch button').onclick = () => { inp.value = ''; run(); inp.focus(); };
    $('#cards').innerHTML = S.cats.map(c => {
      const n = c.items ? c.items.length : c.groups ? Object.values(c.groups).reduce((s, l) => s + l.length, 0) : 0;
      return `<a class="cc rv" href="category.html?c=${c.slug}"><div class="im" ${c.dark ? 'style="background:#000"' : ''}><img loading="lazy" src="${S.cover(c.cover)}" alt=""></div><div class="b"><b>${c.name}</b><span>${n ? n + ' фото' : 'подробнее'} →</span></div></a>`;
    }).join('');
  }

  /* ================= РАЗДЕЛ ================= */
  const PAGES = {
    opt: c => `<div class="two"><div class="prose rv">
      <ul><li>Всегда в наличии большой ассортимент гранитных деталей</li><li>Принимаются заказы на нестандартные изделия и детали из гранита</li><li>Широкий выбор гранита различных месторождений</li><li>Возможна доставка и погрузка</li></ul>
      <p>Мы поставляем гранитные памятники в Донецке оптом. У нас имеется специальное предложение для предпринимателей и юридических лиц.</p>
      <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:30px" id="optg"></div></div>
      <div class="card rv"><div class="cap">Оптовый склад гранита</div><div class="h3" style="margin-top:10px">Максим</div>
      <a class="big" style="font-size:34px" href="${S.phone.opt[1]}">${S.phone.opt[0]}</a>
      <a class="btn f" href="${S.phone.opt[1]}">Позвонить <i>→</i></a><a class="btn" href="contacts.html">Адрес склада</a></div></div>`,
    udalenno: c => `<div class="two"><div class="prose rv">
      <p>Наше предприятие «Сонет» имеет большой опыт в изготовлении гранитных памятников и облагораживании участков на кладбище по удалённому заказу. Вы имеете возможность сделать заказ (выбрать нужную модель памятника, оформление, монтаж), находясь в любой точке мира. Для этого вам необходимо связаться с Ярославом.</p>
      <p>После просчёта всех работ и уточнения всех деталей вашего заказа вам будут предоставлены данные и выставлен счёт на оплату 50% стоимости заказа.</p>
      <p>После получения предоплаты мы изготавливаем памятник в оговорённый срок. Как только памятник изготовлен, вам будет отправлен фотоотчёт готового памятника или памятника, уже установленного на участке, после чего вы оплачиваете остаток суммы заказа.</p>
      <div class="nums" style="margin-top:20px"><div><b style="font-size:54px">Бессрочно</b><span>гарантия на памятник</span></div><div><b style="font-size:54px">5 лет</b><span>гарантия на установку</span></div></div></div>
      <div class="card rv"><div class="cap">Удалённый заказ</div><div class="h3" style="margin-top:10px">Ярослав</div>
      <p class="mu">Для удалённого заказа свяжитесь с Ярославом в Telegram или по e-mail.</p>
      <a class="btn f" href="${S.tg}" target="_blank" rel="noopener">Написать в Telegram <i>→</i></a><a class="btn" href="mailto:${S.email}">${S.email}</a></div></div>`,
    ritual: c => `<div class="two"><div class="prose rv">
      <p>У компании «Сонет» работает оптовый магазин ритуальной продукции. Магазин находится по адресу: ДНР, г. Донецк, проспект Красногвардейский, 3.</p><p>В нашем оптовом магазине вы можете купить любые ритуальные товары и принадлежности:</p>
      <ul><li>Искусственные цветы</li><li>Фурнитура и обивка для гробов</li><li>Одежда и обувь для погребения</li><li>Похоронно-ритуальные комплекты</li><li>Изделия из искусственной хвои</li><li>Венки, гробы</li><li>И многое-многое другое</li></ul>
      <p>Если вы работаете в сфере оказания ритуальных услуг в любом городе ДНР, ЛНР или России и хотели бы сотрудничать с нами — пожалуйста, звоните! Обсудим с вами формы возможного сотрудничества.</p></div>
      <div class="card rv"><div class="cap">По вопросам приобретения ритуальной продукции или сотрудничества</div><div class="h3" style="margin-top:10px">Мария</div>
      <a class="big" style="font-size:34px" href="${S.phone.ritual[1]}">${S.phone.ritual[0]}</a><br><a class="mu" href="tel:+79495062002">+7 (949) 506-20-02</a>
      <a class="btn f" href="${S.phone.ritual[1]}">Позвонить <i>→</i></a><a class="btn" href="contacts.html">Все адреса</a></div></div>`
  };

  if (page === 'category') {
    const slug = new URLSearchParams(location.search).get('c') || 'raboty';
    const c = S.cats.find(x => x.slug === slug) || S.cats[0];
    document.title = c.name + ' — Сонет, памятники в Донецке';
    $('#crumb').textContent = c.name;
    $('#title').textContent = c.name;
    $('#lead').textContent = c.text || '';
    const body = $('#body');
    if (c.page) {
      $('#lead').remove();
      body.innerHTML = PAGES[c.page](c);
      if (c.page === 'opt') {
        const l = ids => ids.map(id => ({ id, r: null }));
        $('#optg').innerHTML = l(['330_7002343', '331_2362769', '332_527498']).map((it, i) => `<a class="gi" data-i="${i}">${ph(it)}</a>`).join('');
        initPh($('#optg'));
        $$('#optg .gi').forEach(a => a.onclick = () => lbOpen(l(['330_7002343', '331_2362769', '332_527498']), +a.dataset.i));
      }
      reveal(body);
    } else {
      const groups = c.groups || { 'Все': c.items };
      const names = Object.keys(groups);
      let curG = names[0], shown = 0, list = [];
      const PER = 24;
      body.innerHTML = `${searchBox('Поиск по номеру, например «011»')}${names.length > 1 ? `<div class="tabs">${(c.photos ? ['Все'] : []).concat(names).map((n, i) => `<button class="tab ${i === 0 ? 'on' : ''}" data-g="${n}">${n}<sup>${n === 'Все' ? Object.values(groups).reduce((s, l) => s + l.length, 0) : groups[n].length}</sup></button>`).join('')}</div>` : ''}
        <div class="grid ${c.dark ? 'dk' : ''}" id="grid"></div><div class="more"><button class="btn" id="more">Показать ещё <i>↓</i></button></div>`;
      if (c.photos) curG = 'Все';
      const gq = new URLSearchParams(location.search).get('g');
      if (gq && groups[gq]) { curG = gq; $$('.tab', body).forEach(b => b.classList.toggle('on', b.dataset.g === gq)); }
      let query = '';
      const grid = $('#grid'), more = $('#more');
      function getList(g) {
        if (g === 'Все' || g === null) return Object.entries(groups).flatMap(([gn, l]) => l.map((it, i) => Object.assign({ t: label(gn, i), dk: !!c.dark }, it)));
        return groups[g].map((it, i) => Object.assign({ t: label(g, i), dk: !!c.dark }, it));
      }
      function label(g, i) { const n = String(i + 1).padStart(2, '0'); return c.photos ? (/^\d|^До/.test(g) ? 'Работа №' + n + ', ' + g : g + ' №' + n) : (g === 'Все' ? c.name : g) + ' ' + n; }
      function render(reset) {
        if (reset) { grid.innerHTML = ''; shown = 0; list = query ? getList(c.photos || names.length > 1 ? (c.photos ? 'Все' : null) : curG).filter(it => match(it, query)) : getList(curG); }
        if (reset && query && !list.length) grid.innerHTML = `<p class="mu" style="grid-column:1/-1">Ничего не найдено. Номера есть на каждом фото — или позвоните: <a class="lnk" href="${S.phone.main[1]}">${S.phone.main[0]}</a></p>`;
        const chunk = list.slice(shown, shown + PER);
        grid.insertAdjacentHTML('beforeend', chunk.map((it, j) => {
          const i = shown + j;
          const isPhoto = c.photos && it.r;
          return `<a class="gi" data-i="${i}">${isPhoto ? ph(it) : `<div class="pr ${c.dark ? 'dkp' : ''} ${it.raw ? 'rawp' : ''}"><img loading="lazy" alt="" src="${S.full(it.id)}"></div>`}<p>${it.t}</p></a>`;
        }).join(''));
        shown += chunk.length;
        more.parentElement.style.display = shown < list.length ? '' : 'none';
        initPh(grid); reveal(grid);
        $$('.gi', grid).forEach(a => { if (!a.onclick) a.onclick = () => lbOpen(list, +a.dataset.i); });
      }
      more.onclick = () => render(false);
      const sinp = $('.sb input', body);
      sinp.addEventListener('input', () => { query = sinp.value; $('.sb', body).classList.toggle('has', !!query); $$('.tab', body).forEach(b => b.style.opacity = query ? .4 : ''); render(true); });
      $('.sb button', body).onclick = () => { sinp.value = ''; sinp.dispatchEvent(new Event('input')); sinp.focus(); };
      $$('.tab', body).forEach(b => b.onclick = () => { $$('.tab', body).forEach(x => x.classList.remove('on')); b.classList.add('on'); curG = b.dataset.g; render(true); });
      render(true);
    }
  }

  /* ================= КОНТАКТЫ ================= */
  if (page === 'contacts') {
    const mapSrc = a => 'https://yandex.ru/map-widget/v1/?text=' + encodeURIComponent(a) + '&z=16';
    $('#pl').innerHTML = S.points.map((p, i) => `<div class="pt rv ${i === 0 ? 'sel' : ''}" data-i="${i}"><span class="nm">${p.n}</span><span class="ad">${p.a}${p.d ? ', ' + p.d : ''}</span><span class="tl">${p.p.map(x => `<a href="${tel(x)}">${x}</a>`).join('')}</span></div>`).join('');
    $('#ppl').innerHTML = S.people.map(p => `<div class="rv"><span>${p.r}</span><b>${p.n}</b><a href="${tel(p.p)}">${p.p}</a></div>`).join('') +
      `<div class="rv"><span>Единый e-mail</span><b>Почта</b><a href="mailto:${S.email}">${S.email}</a></div>`;
    const fr = $('#mapf'); fr.src = mapSrc(S.points[0].a);
    $$('.pt').forEach(el => el.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      $$('.pt').forEach(x => x.classList.remove('sel')); el.classList.add('sel');
      fr.src = mapSrc(S.points[+el.dataset.i].a);
      if (innerWidth < 860) $('.pts .map').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
  }

  /* ---------- шапка внутренних страниц из живого гранита ---------- */
  const top = $('.ph-top');
  if (top && window.Granite) {
    const band = document.createElement('div'); band.className = 'phead';
    top.parentNode.insertBefore(band, top);
    band.innerHTML = '<canvas class="stone"></canvas>';
    band.appendChild(top);
    const h1 = $('h1', top);
    if (h1) { h1.classList.remove('rv'); h1.innerHTML = `<span class="eng">${h1.innerHTML}</span>`; }
    Granite.start();
    const st = Granite.mount($('canvas', band), root.dataset.theme, { auto: true, track: band, tilt: true });
    themeCbs.push(t => st && st.setPal(t));
  }
  if (window.Granite) setTile();

  initPh(document); reveal(document);
})();
