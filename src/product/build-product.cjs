// Builds src/web-design/index.html - the dark "Веб и мобильные" page - from the files in src/product.
// Fonts and images referenced as assets/... are embedded, so the page opens straight from disk;
// the publish step in ../../build.cjs moves them back out into dist/assets.
const fs = require('node:fs');
const path = require('node:path');

const here = __dirname;
const src = path.join(here, '..');
const read = name => fs.readFileSync(path.join(here, name), 'utf8').replace(/\r\n/g, '\n').trim();
const mimes = { '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const cache = new Map();
function dataUri(relative) {
  if (!cache.has(relative)) {
    const file = path.join(src, relative);
    if (!fs.existsSync(file)) throw new Error('Missing asset for product page: ' + relative);
    const mime = mimes[path.extname(file).toLowerCase()] || 'application/octet-stream';
    cache.set(relative, `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`);
  }
  return cache.get(relative);
}

const site = JSON.parse(fs.readFileSync(path.join(src, 'site.json'), 'utf8'));
const page = site.product || {};
const css = read('product.css').replace(/url\('(assets\/[^']+)'\)/g, (_, rel) => `url('${dataUri(rel)}')`);
const body = read('product.html').replace(/(src|href)="(assets\/[^"]+)"/g, (_, attr, rel) => `${attr}="${dataUri(rel)}"`);
const data = read('projects-data.js').split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n')
  .replace(/'(assets\/[^']+)'/g, (_, rel) => `'${dataUri(rel)}'`);
const script = read('product.js').replace(/'(assets\/product\/[^']+\.(?:webp|png|jpg|svg))'/g, (_, rel) => `'${dataUri(rel)}'`);

const html = `<!doctype html>
<html lang="ru" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>${page.title || 'Константин Муратов - веб и мобильные'}</title>
  <style>
${css}
  </style>
</head>
<body>
${body}
<script>
${data}
</script>
<script>
${script}
</script>
</body>
</html>
`;
fs.mkdirSync(path.join(src, 'web-design'), { recursive: true });
fs.writeFileSync(path.join(src, 'web-design', 'index.html'), html, 'utf8');
console.log('Product page updated');
