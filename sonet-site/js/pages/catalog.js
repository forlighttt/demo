/* Каталог: карточки разделов и общий поиск по номеру */
(function () {
  const { S, $, $$, initPh, reveal, lbOpen, match, itemHTML, searchBox } = window.App;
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
    res.innerHTML = found.length ? `<p class="mu" style="margin-bottom:20px">Найдено: ${found.length}${found.length > 120 ? ' · показаны первые 120, уточните запрос' : ''}</p><div class="grid">${found.slice(0, 120).map((it, i) => itemHTML(it, i, it.cat.photos, it.cat.name + (it.g && it.cat.slug !== 'raboty' ? ' · ' + it.g : ''))).join('')}</div>` : `<div class="empty"><img src="img/angel-still.webp" alt="" width="180" height="224" loading="lazy"><p class="mu">Ничего не найдено. Попробуйте другой номер или позвоните нам — подберём: <a class="lnk" href="${S.phone.main[1]}">${S.phone.main[0]}</a></p></div>`;
    initPh(res); reveal(res);
    $$('.gi', res).forEach(el => el.onclick = () => lbOpen(found, +el.dataset.i));
  }
  inp.addEventListener('input', run);
  $('#srch button').onclick = () => { inp.value = ''; run(); inp.focus(); };
  $('#cards').innerHTML = S.cats.map(c => {
    const n = c.items ? c.items.length : c.groups ? Object.values(c.groups).reduce((s, l) => s + l.length, 0) : 0;
    return `<a class="cc rv" href="category.html?c=${c.slug}"><div class="im" ${c.dark ? 'style="background:#000"' : ''}><img loading="lazy" src="${S.cover(c.cover)}" alt=""></div><div class="b"><b>${c.name}</b><span>${n ? n + ' фото' : 'подробнее'} →</span></div></a>`;
  }).join('');
  reveal(document);
})();
