const projects = require('./projects.cjs');
const tracks = {all:'Все', b2b:'B2B и продукты', web:'Веб и диджитал'};
const jobs = [
  ['2025–2026', 'Unitess', 'UX/UI-дизайнер', 'ERP для сертификации', 'https://unitess.ru/'],
  ['2025–2026', 'Geex-Arts', 'UX/UI-дизайнер', 'Веб-сервисы и продуктовые интерфейсы', 'https://geex-arts.com/'],
  ['2024–2025', 'AxGrid', 'UX/UI-дизайнер', 'B2B-система управления оборудованием', 'https://axgrid.com/'],
  ['2024–2025', 'Talentum', 'Графический дизайнер', 'Графика и анимация', 'https://talentum.id/'],
  ['2024', 'Моя Бронь', 'UX/UI-дизайнер', 'Сервис бронирования отелей', 'https://moyabron.ru/'],
  ['2023–2024', 'КРОК', 'Системный администратор', 'Администрирование Linux-инфраструктуры', 'https://www.croc.ru/']
];

function cover(p) {
  const src = p.logo ? 'assets/product/brands/' + p.id + '.svg' :
    (p.track === 'b2b' ? 'analogue/' : 'assets/product/covers/') + p.id + '.webp';
  const size = p.logo ? 'logo ' + p.id : p.track === 'b2b' ? 'wide' : 'square';
  return `<span class="frame ${size}"><img loading="lazy" decoding="async" src="${src}" alt="${p.alt || p.title}"></span>`;
}

// Cards and project sheets share a single cover.
const previews = {
  unitess: 'Дашборд Unitess на рабочем месте в лаборатории',
  'jet-ai': 'Страница AI Agents на экране ноутбука',
  axgrid: 'Каталог игр AxGrid на экране ноутбука',
  moneetize: 'Панели Moneetize на фоне гор и побережья',
  'moya-bron': 'Поиск отелей в сервисе «Моя Бронь» на экране ноутбука',
  y00ts: 'Дашборд роялти y00ts на экране планшета',
  querypal: 'Дашборд QueryPal на экране ноутбука на голубом и розовом фоне',
  orbt: 'Логотип ORBT на синем фоне',
  travel: 'Размытая обложка сервиса для путешествий',
  casting: 'Размытая обложка платформы для кастингов'
};

const mobilePreviews = new Set(['unitess', 'jet-ai', 'axgrid', 'moneetize', 'moya-bron', 'y00ts', 'querypal']);

function card(p) {
  const mobile = mobilePreviews.has(p.id)
    ? `<source media="(max-width:767px)" srcset="analogue/previews/mobile/${p.id}.webp">`
    : '';
  const preview = previews[p.id]
    ? `<picture class="frame preview">${mobile}<img loading="lazy" decoding="async" src="analogue/previews/${p.id}.webp" alt="${previews[p.id]}"></picture>`
    : cover(p);
  const name = p.id === 'y00ts' ? 'y00ts' : p.title.split(' — ')[0];
  const logo = p.nda ? '' : ` data-logo-src="analogue/logos/${p.id}.svg"`;
  return `<button class="card" data-id="${p.id}" data-track="${p.track}" data-name="${name}"${logo}
    aria-label="${p.title}" aria-haspopup="dialog">${preview}</button>`;
}

function blueprint() {
  return `<div class="map" aria-hidden="true">
    <div class="bounds">
      <span>surface.paper</span><span>pad: 24px</span>
      <div class="guide"><span>type.heading.40</span><span>text.graphite</span></div>
      <div class="guide"><span>surface.mist</span><span>gap: 10px</span></div>
      <span>radius: 10px</span>
    </div>
  </div>`;
}

function sheet(p) {
  const system = !previews[p.id] && (p.track === 'b2b' || p.system);
  const meta = [p.domain || tracks[p.track], p.year, p.status].filter(Boolean).join(' · ');
  const tools = system ? `<div class="pills modes" role="group" aria-label="Режим просмотра">
    <button class="pill" aria-pressed="true" data-map="off">View: UI</button>
    <button class="pill" aria-pressed="false" data-map="on">View: Token Map</button>
  </div>` : '';
  const media = `${tools}<div class="visual ${p.id}">${system ? blueprint() : ''}</div>`;
  return `<template id="case-${p.id}">
    <div class="pills project-actions">
      ${p.link ? '<a class="pill" href="' + p.link + '" target="_blank" rel="noopener noreferrer">Behance</a>' : ''}
      ${p.site ? '<a class="pill" href="' + p.site + '" target="_blank" rel="noopener noreferrer">' + (p.siteLabel || 'Сайт проекта') + '</a>' : ''}
    </div>
    <p class="meta">${meta}</p>
    <h2 id="case-title" tabindex="-1">${p.title}</h2>
    <p class="summary sub">${p.summary}</p>
    ${media}
    <dl class="scan" aria-label="Коротко о проекте">
      <div><dt>Роль</dt><dd>${p.role}</dd></div>
      <div><dt>Масштаб</dt><dd>${p.scope}</dd></div>
      <div><dt>Результат</dt><dd>${p.result}</dd></div>
    </dl>
    <article><h3>Задача и ограничения</h3><p>${p.problem}</p></article>
    <article><h3>Структура и ключевые решения</h3><p>${p.decision}</p></article>
    <article><h3>Реализация и результат</h3><p>${p.impact}</p></article>
    <div class="pills case-links">
      <button class="pill" id="next">Следующий проект</button>
    </div>
  </template>`;
}

module.exports = {
  count: projects.length,
  filters: Object.entries(tracks).map(([id, label]) =>
    `<button class="pill" aria-pressed="${id === 'all'}" data-filter="${id}">${label}</button>`
  ).join(''),
  cards: projects.map(card).join('\n'),
  cases: projects.map(sheet).join('\n'),
  timeline: jobs.map(([years, company, role, scope, url]) =>
    `<li><span class="period">${years}</span><a href="${url}">${company}</a><span class="job-role">${role}</span><span class="job-scope">${scope}</span></li>`).join('\n')
};
