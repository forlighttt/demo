/* Страница раздела: галерея с вкладками, поиском и «Показать ещё»; текстовые разделы */
(function () {
  const { S, root, $, $$, tel, themeCbs, loadJS, ph, initPh, reveal, lbOpen, match, searchBox } = window.App;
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


  const slug = new URLSearchParams(location.search).get('c') || 'raboty';
  const c = S.cats.find(x => x.slug === slug);
  if (!c) { location.replace('catalog.html'); return; }
  document.title = c.name + ' — Сонет, памятники в Донецке';
  const md = $('meta[name=description]'); if (md) md.content = (c.text || c.name + ' — компания «Сонет», г. Донецк.').slice(0, 160);
  $('#crumb').textContent = c.name;
  $('#title').textContent = c.name;
  $('#lead').textContent = c.text || '';
  const body = $('#body');
  if (c.page) {
    $('#lead').remove();
    body.innerHTML = PAGES[c.page](c);
    if (c.page === 'opt') {
      const l = ids => ids.map(id => ({ id, r: null }));
      $('#optg').innerHTML = l(['330_7002343', '331_2362769', '332_527498']).map((it, i) => `<a class="gi" href="${S.full(it.id)}" data-i="${i}">${ph(it)}</a>`).join('');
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
      if (reset && query && !list.length) grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><img src="img/angel-still.webp" alt="" width="180" height="224" loading="lazy"><p class="mu">Ничего не найдено. Номера есть на каждом фото — или позвоните, подберём: <a class="lnk" href="${S.phone.main[1]}">${S.phone.main[0]}</a></p></div>`;
      const chunk = list.slice(shown, shown + PER);
      grid.insertAdjacentHTML('beforeend', chunk.map((it, j) => {
        const i = shown + j;
        const isPhoto = c.photos && it.r;
        return `<a class="gi" href="${S.full(it.id)}" data-i="${i}">${isPhoto ? ph(it) : `<div class="pr ${c.dark ? 'dkp' : ''} ${it.raw ? 'rawp' : ''}"><img loading="lazy" decoding="async" alt="" src="${S.full(it.id)}"></div>`}<p>${it.t}</p></a>`;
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

  /* ангел памяти в шапке страницы ритуальной продукции */
  const band = App.band;
  if (band && slug === 'ritual') {
    band.classList.add('ph-angel');
    const box = document.createElement('div'); box.className = 'pa-view';
    box.innerHTML = '<div class="st-glow"></div><div class="st-floor"></div><canvas></canvas><p class="pa-cap">3D-иллюстрация. Не является изделием компании «Сонет»</p>';
    band.appendChild(box);
    (async () => {
      await loadJS('models/angel.js'); await loadJS('js/statue3d.js');
      const v = window.Statue3D && await Statue3D.mount($('canvas', box), { theme: root.dataset.theme, track: band }).catch(() => null);
      if (v) { box.classList.add('on'); themeCbs.push(t => v.setTheme(t)); } else box.remove();
    })();
  }
  reveal(document);
})();
