// Refresh the editable presentation fragments in the standalone demo.
const fs = require('node:fs');
const path = require('node:path');
const mobileType = require('./mobile-type.cjs');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\r\n/g, '\n').trim();
const target = path.join(__dirname, 'index.html');
let html = fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
const siteTitle=JSON.parse(read('site.json')).title;
html=html.replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+siteTitle+'</title>');
if (!html.includes('id="presentation-scroll"')) {
  html = html.replace('<main class="stage"', '<div class="presentation-scroll" id="presentation-scroll">\n  <main class="stage"');
  html = html.replace('</main>', '</main>\n  </div>');
}
const cssStart = html.indexOf('/* SYSTEM HERO */');
const cssEnd = html.indexOf('</style>', cssStart);
if (cssStart < 0 || cssEnd < 0) throw new Error('Presentation style markers are missing');
const head = html.slice(0, cssStart).replace(/<style>([\s\S]*)$/, (_, css) => '<style>' + mobileType(css));
html = head + '/* SYSTEM HERO */\n' +
  mobileType(
  ['hero.css', 'illustrations.css', 'shell.css', 'projects.css', 'capabilities.css', 'capabilities-runway.css', 'process.css', 'about-sphere.css', 'covers.css', 'hero-intro.css', 'loader.css', 'overlays.css', 'section-entrance.css', 'sphere-tethers.css', 'section-scroll.css', 'hover.css', 'sphere-settings.css', 'mobile.css', 'web-preview.css', 'contact-glow.css', 'preview-gradient.css', 'hero-demo.css', 'section-align.css'].map(read).join('\n\n')).replace("url('assets/JetBrainsMono-Variable.ttf')", () => "url('data:font/ttf;base64," + fs.readFileSync(path.join(__dirname, 'assets/JetBrainsMono-Variable.ttf')).toString('base64') + "')").replace("url('assets/preview/Syne-Variable.ttf')", () => "url('data:font/ttf;base64," + fs.readFileSync(path.join(__dirname, 'assets/preview/Syne-Variable.ttf')).toString('base64') + "')") + '\n\n' + read('mobile-typography.css') + '\n  ' + html.slice(cssEnd);
if (html.includes('<!-- SITE_LOADER_START -->')) html = html.replace(/<!-- SITE_LOADER_START -->[\s\S]*?<!-- SITE_LOADER_END -->/,() => read('loader.html'));
else html = html.replace(/<body\b[^>]*>/,tag => tag + '\n' + read('loader.html'));
html = html.replace(/<header class="header site-header">[\s\S]*?<\/header>/, () => read('shell.html'));
const hero = read('hero.html').replace('<!-- SYSTEM_ILLUSTRATIONS -->', read('illustrations.html'));
if (!/<section class="hero"[\s\S]*?<\/section>/.test(html)) throw new Error('Presentation section is missing');
html = html.replace(/<section class="hero"[\s\S]*?<\/section>/, () => hero.trimStart());
const projects = '<!-- SELECTED_PROJECTS_START -->\n' + read('glass-filter.html') + '\n' + require('./design-sources/build-covers.cjs')(read('projects.html').replace('<!-- CAPABILITIES_DEMOS -->', () => read('capabilities.html')).replace('<!-- PROCESS_THREAD -->', () => read('process.html')).replace('<!-- WEB_PREVIEW -->', () => read('web-preview.html'))) + '\n' + read('sphere-settings.html') + '\n<!-- SELECTED_PROJECTS_END -->';
if (html.includes('<!-- SELECTED_PROJECTS_START -->')) {
  html = html.replace(/<!-- SELECTED_PROJECTS_START -->[\s\S]*?<!-- SELECTED_PROJECTS_END -->/, () => projects);
} else html = html.replace('</main>', () => projects + '\n  </main>');
const scripts = ['background.js', 'hero.js', 'illustrations.js', 'projects.js', 'shell.js'];
const oldScripts = [...html.matchAll(/<script>[\s\S]*?<\/script>/g)];
if (oldScripts.length < 3 || oldScripts.length > 5) throw new Error('Unexpected presentation script count');
const first = oldScripts[0], last = oldScripts[oldScripts.length - 1];
html = html.slice(0, first.index) + scripts.map(name => '<script>\n' + (name === 'background.js' ? read('mobile-viewport.js')+'\n' : '') + read(name) + (name === 'projects.js' ? '\n' + read('capabilities.js') + '\n' + read('capabilities-runway.js') + '\n' + read('process.js') + '\n' + read('research-geometry.js') + '\n' + read('process-kit.js') + '\n' + read('about-sphere.js') + '\n' + read('sphere-tethers.js') + '\n' + read('company-experience.js') + '\n' + read('contact-actions.js') + '\n' + read('contact-glow.js') + '\n' + read('section-entrance.js') + '\n' + read('section-scroll.js') + '\n' + read('web-preview.js') + '\n' + read('preview-gradient.js') + '\n' + read('web-preview-iron.js') + '\n' + read('sphere-settings.js') : '') + (name === 'shell.js' ? '\n' + read('header-glass.js') + '\n' + read('overlays.js') + '\n' + read('loader.js') + '\n' + read('hero-intro.js') + '\n' + read('hero-demo.js') : '') + '\n  </script>').join('\n  ') + html.slice(last.index + last[0].length);
const defaults = JSON.parse(read('defaults.json'));
html = html.replace(/(<label\b[^>]*for="radius"[^>]*>)[^<]*/, '$1Длина хвоста ');
const value = id => ['bloom', 'opacity', 'waves'].includes(id) ? Math.round(defaults[id] * 100) : defaults[id];
html = html.replace(/<html\b[^>]*>/, tag => tag.replace(/data-theme="[^"]*"/, 'data-theme="' + defaults.theme + '"'));
html = html.replace(/--accent:\s*#[0-9a-f]{6}(?:;\s*--accent-ink:\s*#[0-9a-f]{6})?/i, '--accent: ' + defaults.accent + '; --accent-ink: #201c35');
html = html.replace(/<input\b[^>]*>/g, tag => {
  const id = tag.match(/\bid="([^"]+)"/)?.[1];
  if (!(id in defaults)) return tag;
  if (id === 'motion') {
    const clean = tag.replace(/\schecked\b/, '');
    return defaults.motion ? clean.replace(/>$/, ' checked>') : clean;
  }
  return tag.replace(/\bvalue="[^"]*"/, 'value="' + value(id) + '"');
});
html = html.replace(/<output\b([^>]*)>[\s\S]*?<\/output>/g, (tag, attributes) => {
  const id = attributes.match(/\bid="([^"]+)-out"/)?.[1];
  if (!(id in defaults)) return tag;
  const suffix = ['radius', 'size'].includes(id) ? ' px' : id === 'changeSeconds' ? ' сек' : ['accent', 'waveColor'].includes(id) ? '' : '%';
  return '<output' + attributes + '>' + String(value(id)).toUpperCase() + suffix + '</output>';
});
html = html.replace(/(<span\b[^>]*id="cycle-label"[^>]*>)[^<]*/, '$1' + defaults.changePercent + '% букв / ' + defaults.changeSeconds + ' сек');
html = html.replace(/<button\b[^>]*data-theme="([^"]+)"[^>]*>/g, (tag, theme) => tag.replace(/aria-pressed="[^"]*"/, 'aria-pressed="' + String(theme === defaults.theme) + '"'));
const assetCache = new Map();
html = html.replace(/src="(assets\/(?:figma|brands|preview)\/[^\"]+)"/g, (_, relative) => {
  if (!assetCache.has(relative)) {
    const mime = relative.endsWith('.svg') ? 'image/svg+xml' : /\.jpe?g$/i.test(relative) ? 'image/jpeg' : 'image/png';
    assetCache.set(relative, `data:${mime};base64,${fs.readFileSync(path.join(__dirname, relative)).toString('base64')}`);
  }
  return `src="${assetCache.get(relative)}"`;
});
html = html.replace(/<html\b[^>]*>/,tag => {
  const classes = new Set((tag.match(/class="([^"]*)"/)?.[1] || '').split(/\s+/).filter(Boolean));
  classes.add('hero-intro-pending'); classes.add('site-loading');
  return /class="/.test(tag) ? tag.replace(/class="[^"]*"/,`class="${[...classes].join(' ')}"`) : tag.replace('>',` class="${[...classes].join(' ')}">`);
});
fs.writeFileSync(target, html, 'utf8');
// A separate, self-contained gallery reuses the same real project covers.
const gridStart = html.indexOf('<div class="projects-grid">') + '<div class="projects-grid">'.length;
const gridEnd = html.indexOf('<div class="projects-footer">', gridStart);
if (gridStart < 26 || gridEnd < 0) throw new Error('Project gallery markup is missing');
const galleryCards = html.slice(gridStart, gridEnd).replace(/<\/div>\s*<\/div>\s*<\/div>\s*$/, '');
const galleryHead = html.match(/<head>[\s\S]*?<\/head>/)[0]
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Все проекты · '+siteTitle+'</title>')
  .replace('</head>', `<style>\n${mobileType(read('all-projects.css'))}\n${read('mobile-typography.css')}\n</style>\n</head>`);
const gallery = `<!doctype html><html lang="ru" data-theme="light" class="site-loading">${galleryHead}<body class="all-projects-page">${read('loader.html')}${read('glass-filter.html')}
<header class="header site-header is-scrolled"><a class="wordmark" href="index.html">K.MURATOV</a><a class="home-link" href="index.html">← На главную</a></header>
<main class="all-projects-main"><h1>Все проекты</h1><div class="projects-grid">${galleryCards}</div>
<footer class="all-projects-footer"><span>UX/UI · B2B · Системный подход</span><a href="https://www.behance.net/Sterax/" target="_blank" rel="noopener noreferrer">Работы на Behance ↗</a></footer></main>
<script>${read('all-projects.js')}\n${read('header-glass.js')}\n${read('overlays.js')}\n${read('loader.js')}</script></body></html>`;
fs.writeFileSync(path.join(__dirname, 'all-projects.html'), gallery, 'utf8');
console.log('Standalone demo updated');
