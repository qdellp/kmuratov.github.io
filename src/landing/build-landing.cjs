// Builds src/landing.html - the one-screen entry page that splits into B2B and Web & App -
// from the files in src/landing. Assets are embedded the same way as for the other pages.
const fs = require('node:fs');
const path = require('node:path');

const here = __dirname;
const src = path.join(here, '..');
const read = name => fs.readFileSync(path.join(here, name), 'utf8').replace(/\r\n/g, '\n').trim();
const mimes = { '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const cache = new Map();
function dataUri(relative) {
  if (!cache.has(relative)) {
    const file = path.join(src, relative);
    if (!fs.existsSync(file)) throw new Error('Missing asset for landing page: ' + relative);
    cache.set(relative, `data:${mimes[path.extname(file).toLowerCase()] || 'application/octet-stream'};base64,${fs.readFileSync(file).toString('base64')}`);
  }
  return cache.get(relative);
}
const site = JSON.parse(fs.readFileSync(path.join(src, 'site.json'), 'utf8'));
const page = site.landing || {};
const css = read('landing.css').replace(/url\('(assets\/[^']+)'\)/g, (_, rel) => `url('${dataUri(rel)}')`);
const body = read('landing.html').replace(/(src|href)="(assets\/[^"]+)"/g, (_, attr, rel) => `${attr}="${dataUri(rel)}"`);
const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${page.title || site.title}</title>
  <style>
${css}
  </style>
</head>
<body data-mode="split">
${body}
<script>
${read('landing.js')}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(src, 'landing.html'), html, 'utf8');
console.log('Landing page updated');
