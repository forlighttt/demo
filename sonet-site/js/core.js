/* Общая часть всех страниц: тема, шапка, подвал, просмотр фото, поиск, каменная шапка */
(function () {
  const S = window.SONET, root = document.documentElement;
  const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const page = document.body.dataset.page;
  const tel = p => 'tel:' + p.replace(/[^\d+]/g, '');

  /* ---------- Яндекс.Метрика (счётчики старого сайта) и иконка ---------- */
  (function (m, e, t, r, i, k, a) { m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); }; m[i].l = 1 * new Date(); k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a); })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
  [92563357, 12541201].forEach(id => ym(id, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true }));
  if (!document.querySelector('link[rel=icon]')) document.head.insertAdjacentHTML('beforeend', '<link rel="icon" href="https://sonetjalu.ru/favicon.ico">');

  /* ---------- загрузка скрипта по требованию ---------- */
  const loadJS = src => new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = r; s.onerror = r; document.body.appendChild(s); });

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
  const closeNav = () => { mnav.classList.remove('open'); document.body.style.overflow = ''; };
  matchMedia('(min-width:861px)').addEventListener('change', e => e.matches && closeNav());
  mnav.addEventListener('click', e => e.target.closest('a') && closeNav());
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
  function ph(it, cls, style) {
    return `<div class="ph ${cls || ''}" style="${style || ''}"><img loading="lazy" decoding="async" alt="" ${it.r ? `data-r="${it.r.join(',')}"` : ''} src="${S.full(it.id)}"></div>`;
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
    const want = lbIdx, pre = new Image();
    pre.onload = pre.onerror = () => { if (want !== lbIdx) return; lbi.src = src; lbi.style.opacity = 1; };
    pre.src = src;
    [1, -1].forEach(d => { const n = lbList[(lbIdx + d + lbList.length) % lbList.length]; if (n) new Image().src = S.full(n.id); });
    lbc.textContent = (lbList[lbIdx].t ? lbList[lbIdx].t + ' · ' : '') + (lbIdx + 1) + ' / ' + lbList.length;
  }
  function lbOpen(list, i) { lbList = list; lb.classList.add('open'); document.body.style.overflow = 'hidden'; lbShow(i); }
  function lbClose() { lb.classList.remove('open'); document.body.style.overflow = ''; }
  $('.x', lb).onclick = lbClose; $('.pv', lb).onclick = () => lbShow(lbIdx - 1); $('.nx', lb).onclick = () => lbShow(lbIdx + 1);
  lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a.gi')) e.preventDefault(); }, true);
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
    return `<a class="gi" href="${S.full(it.id)}" data-i="${i}">${photo && it.r ? ph(it) : `<div class="pr ${it.dk ? 'dkp' : ''} ${it.raw ? 'rawp' : ''}"><img loading="lazy" decoding="async" alt="" src="${S.full(it.id)}"></div>`}<p>${it.t}${sub ? `<br><span style="opacity:.7">${sub}</span>` : ''}</p></a>`;
  }
  const searchBox = ph => `<label class="sb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" inputmode="search" placeholder="${ph}" autocomplete="off"><button type="button" aria-label="Очистить">✕</button></label>`;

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

  /* общие инструменты для скриптов страниц (js/pages/*.js) */
  window.App = { S, root, page, $, $$, tel, themeCbs, loadJS, ph, initPh, reveal, lbOpen, match, itemHTML, searchBox,
    band: $('.phead') };
})();