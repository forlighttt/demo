/* Контакты: адреса продаж, люди, карта */
(function () {
  const { S, $, $$, tel, reveal } = window.App;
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
  reveal(document);
})();
