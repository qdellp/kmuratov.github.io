const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const projects = require('../src/analogue/projects.cjs');
const read = path => fs.readFileSync(path, 'utf8');
const html = read('dist/index.html');
const css = read('src/analogue/style.css');
// Scan static markup separately from JavaScript.
const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

test('All project sheets and links are present', () => {
  assert.equal(new Set(projects.map(p => p.id)).size, 12);
  for (const project of projects) {
    assert.ok(html.includes('data-id="' + project.id + '"'));
    assert.ok(html.includes('id="case-' + project.id + '"'));
    assert.ok(project.result && project.scope && project.role);
    for (const url of [project.link, project.site].filter(Boolean)) assert.ok(html.includes(url));
  }
  assert.equal(html.match(/hh.ru\/resume\//g).length, 2);
  assert.equal(html.match(/class="scan"/g).length, projects.length);
});

test('Local resources, domain and production metadata', () => {
  for (const [,file] of markup.matchAll(/(?:src="|href="|url\(')([^"']+)/g)) {
    if (!/^(?:#|https:|mailto:)/.test(file)) assert.ok(fs.statSync('dist/' + file).size > 0, file);
  }
  const domain = read('dist/CNAME').trim();
  assert.ok(html.includes('https://' + domain + '/og-image.png'));
  assert.ok(fs.existsSync('dist/.nojekyll'));
  assert.ok(read('dist/sitemap.xml').includes('<loc>https://' + domain + '/</loc>'));
  assert.doesNotMatch(html, /flow-venue|\/nda\//);
});

test('Legacy URLs work in a subdirectory', () => {
  for (const [file, track] of Object.entries({
    'b2b/index.html':'b2b', 'b2b/all-projects.html':'b2b', 'all-projects.html':'b2b',
    'web-design/index.html':'web', 'product.html':'web', 'landing.html':''
  })) {
    const target = read('dist/' + file).match(/location.replace\("(.+?)"\)/)[1];
    const base = 'https://example.org/portfolio/';
    assert.equal(new URL(target,base + file).href,base + (track ? '?track=' + track + '#work' : ''));
  }
});

test('Analogue palette, type, radii and shadow', () => {
  const palette = ['#000000','#1c1c1c','#ffffff','#ededed','#b8b8b8','#7a7a7a','#a6a6a6','#1654ff'];
  const baseStyles = css
    .replace(/#sky:not\(\.painted\)\s*\{[^}]*\}/g, '')
    .replace(/#contacts \.contact-scene\s*\{[^}]*\}/g, '')
    .replace(/\.contact-link(?:::[a-z]+)?\s*\{[^}]*\}/g, '')
    .replace(/nav\[data-logo-project="[^"]+"\]\s*\{[^}]*\}/g, '');
  assert.deepEqual([...new Set(baseStyles.match(/#[0-9a-f]{6}\b/gi))].sort(), palette.sort());
  for (const [,r,g,b] of baseStyles.matchAll(/rgba?\((\d+),(\d+),(\d+)/g)) assert.ok(r===g && r===b);
  for (const [,r] of css.matchAll(/border-radius: ([^;]+);/g)) assert.match(r,/^(10|13|100|1000)px$/);
  assert.doesNotMatch(baseStyles, /(?:font|font-weight):\s*(?:[6-9]00|bold)|gradient\(|underline|text-shadow|drop-shadow/);
  assert.equal(baseStyles.match(/box-shadow/g).length,1);
  assert.match(css,/nav\s*\{[^}]*box-shadow:/);
  assert.doesNotMatch(html, /class="lcd"|END\.OF\.FILE/);
  const hero = html.match(/<header[\s\S]*?<\/header>/)[0];
  assert.doesNotMatch(hero, /class="edges"|IDX\.|Константин Муратов/);
  assert.doesNotMatch(html, /lucide|fontawesome/i);
  assert.doesNotMatch(markup.replace(/<footer[\s\S]*?<\/footer>/, ''), /<svg/i);
});

test('Fixed contact link and spacing after the gallery', () => {
  assert.match(html, /<a class="contact-link" href="#contacts">Связаться<\/a>/);
  assert.match(html, /<footer id="contacts">/);
  assert.match(css, /\.contact-link\s*\{[^}]*position: fixed;[^}]*backdrop-filter: blur\(/);
  assert.match(css, /\.contact-link:hover\s*\{[^}]*--spin: running/);
  assert.match(css, /@keyframes prism-turn/);
  assert.ok(css.includes('html:not(.locked) nav.in-work:not(.keyboard) + .contact-link'));
  assert.match(html, /<\/nav>\s*<a class="contact-link"/);
  assert.match(css, /#about \{ margin-top: calc\(5 \* var\(--gap\)\)/);
});

test('Shared desktop width for the work header and covers and scroll-driven navigation', () => {
  assert.match(css, /#work\s*\{[^}]*--gutter: 100px/);
  assert.match(css, /#work\s*\{[^}]*max-width: 128dvh;/);
  assert.match(css, /\.card\s*\{[^}]*width: 100%/);
  assert.doesNotMatch(css, /data-slot|\.visual\.compact/);
  assert.match(css, /nav\s*\{[^}]*backdrop-filter: blur\(24px\)/);
  assert.match(css, /\.stage\s*\{[^}]*position: sticky/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(html, /class="nav-case" aria-haspopup="dialog"/);
  const app = read('src/analogue/app.js');
  assert.match(app, /const line = innerHeight \/ 2/);
  assert.match(app, /rect.top <= line && gallery.bottom > line/);
});

test('Image-only covers keep titles accessible and descriptions in the sheets', () => {
  const covers = [...html.matchAll(/<button class="card"([^>]+)>([\s\S]*?)<\/button>/g)];
  assert.equal(covers.length, projects.length);
  covers.forEach(([,attrs,body], i) => {
    assert.ok(attrs.includes('aria-label="' + projects[i].title + '"'));
    assert.equal(attrs.includes('data-logo-src='), !projects[i].nda);
    assert.match(attrs, /data-name="[^"]+"/);
    assert.match(body, /<img [^>]+src="/);
    assert.equal(body.replace(/<[^>]+>/g,'').trim(), '');
    assert.ok(html.includes('<p class="summary sub">' + projects[i].summary + '</p>'));
  });
  assert.doesNotMatch(html, /class="(?:caption|cursor)"/);
  assert.match(css, /@keyframes cover-in\s*\{\s*from \{ opacity: 0; transform: scale\(\.84\)/);
});

test('All three shader surfaces have a WebGL 1 path and a static alternative', () => {
  const shaders = read('src/analogue/tunnel.js');
  for (const id of ['light','glass','sky']) assert.ok(html.includes('<canvas id="' + id + '"'));
  assert.match(shaders, /getContext\('webgl2'/);
  assert.match(shaders, /getContext\('webgl'/);
  assert.doesNotMatch(shaders, /getContext\('2d'/);
  assert.match(shaders, /gl.drawArrays/);
  assert.match(shaders, /if \(skyVisible && drawSky\) drawSky/);
  assert.match(css, /#sky:not\(\.painted\)[\s\S]*?radial-gradient/);
  assert.match(shaders, /devicePixelRatio/);
  assert.match(shaders, /webglcontextrestored/);
  assert.match(css, /#light:not\(\.painted\).*poster\.webp/);
});

test('4:3 gallery covers are reused in project sheets', () => {
  assert.match(css, /\.card \.frame\s*\{[^}]*aspect-ratio: 4\/3/);
  const page = read('index.html');
  const previews = [...page.matchAll(/src="src\/analogue\/previews\/([\w-]+)\.webp"/g)];
  assert.deepEqual(previews.map(m => m[1]), ['unitess','jet-ai','axgrid','moneetize','moya-bron','y00ts','querypal','orbt','travel','casting']);
  assert.doesNotMatch(page.slice(page.indexOf('<template')), /analogue\/previews\//);
});

test('Sheets have no secondary images and keep external links together', () => {
  for (const project of projects) {
    const sheet = html.split('<template id="case-' + project.id + '">')[1].split('</template>')[0];
    assert.doesNotMatch(sheet, /<img|class="extras"/);
    const actions = sheet.split('class="pills project-actions">')[1].split('</div>')[0];
    for (const url of [project.link, project.site].filter(Boolean)) assert.ok(actions.includes(url));
    assert.doesNotMatch(sheet.split('class="pills case-links">')[1], /href=/);
  }
});

test('Project popup keeps the gallery visible and supports reduced motion', () => {
  assert.match(css, /dialog\s*\{[^}]*width: min\(940px, 86vw\)[^}]*max-height: 86vh/);
  assert.match(css, /dialog::backdrop\s*\{[^}]*backdrop-filter: blur/);
  assert.match(css, /@media \(prefers-reduced-motion:no-preference\)\s*\{\s*dialog\[open\]/);
  assert.match(read('src/analogue/app.js'), /modal.addEventListener\('cancel'/);
});

test('Russian navigation and a single title per project', () => {
  for (const phrase of [
    'Проекты', 'Связаться', 'Сложные интерфейсы — просто.', 'От прототипа до дизайн-ревью',
    'Дашборд роялти y00ts', 'Сервис для путешествий (NDA)', 'Платформа для кастингов (NDA)',
    'CV (B2B и продукты)', 'CV (Веб и диджитал)'
  ]) assert.ok(html.includes(phrase), phrase);
  assert.ok(html.includes('<span class="period">2025–2026</span><a href="https://unitess.ru/">Unitess</a>'));
  assert.doesNotMatch(html, /id="case-label"/);
  assert.equal(html.match(/id="case-title"/g).length, projects.length);
});

test('Skills, experience and contacts have independent viewport sections', () => {
  assert.match(css, /#about, \.experience, #contacts \{[^}]*min-height: 100dvh/);
  assert.match(html, /<\/section>\s*<section class="wrap experience"/);
  const footer = html.split('<footer id="contacts">')[1].split('</footer>')[0];
  for (const href of ['mailto:', 'https://t.me/', 'https://www.behance.net/', 'https://designer.ru/']) {
    assert.ok(footer.includes('href="' + href));
  }
  assert.equal(footer.match(/hh.ru\/resume\//g).length, 2);
});

test('Contact navigation, reversible scene, icons and credits', () => {
  const app = read('src/analogue/app.js');
  const nav = html.match(/<nav[\s\S]*?<\/nav>/)[0];
  assert.match(nav, /<a href="#contacts">Связаться<\/a>/);
  assert.doesNotMatch(nav, /Обо мне/);
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];
  assert.match(footer, /<small>kmuratov.com<\/small><small>2026<\/small>/);
  assert.match(footer, /class="contact-scene"/);
  assert.match(footer, /class="contact-brand"[^>]+aria-label="K\.MURATOV"/);
  const buttons = [...footer.matchAll(/<a [^>]+>([\s\S]*?)<\/a>/g)];
  assert.equal(buttons.length, 6);
  for (const [, body] of buttons) assert.match(body, /<svg aria-hidden="true"/);
  assert.match(css, /\.contact-content #email \{[^}]*backdrop-filter: blur\(8px\)/);
  const revealTargets = app.match(/querySelectorAll\('([^']+)'\)\.forEach\(el => reveal\.observe\(el\)\)/)[1];
  assert.doesNotMatch(revealTargets, /\.contact-content|\.pills|\.resumes|\.contact-channels/);
  assert.match(app, /animation.playbackRate = expanded \? 1 : -1/);
  assert.match(app, /contactprogress.*detail: 1 - shrink/);
  assert.match(read('src/analogue/tunnel.js'), /mix\(graphite,color,smoothstep/);
  assert.match(css, /#sky:not\(\.painted\).*--contact-progress/);
  assert.match(app, /contactScene.style.transform = shrink .*1 - \.2 \* shrink/);
  assert.match(app, /const expanded = shrink <= \.2;/);
  assert.match(app, /contactScene.classList.toggle\('expanded', expanded\)/);
});

test('Only cover previews use a custom mouse pointer', () => {
  assert.doesNotMatch(html, /cursor-refraction|has-lens/);
  assert.match(markup, /class="project-pointer" aria-hidden="true"><span>просмотреть/);
  assert.match(css, /\.project-pointer \{[^}]*pointer-events: none;/);
  assert.match(css, /\.stack.tracking \.card \.frame \{ cursor: none;/);
  assert.match(html, /pointerType !== 'mouse'/);
});
