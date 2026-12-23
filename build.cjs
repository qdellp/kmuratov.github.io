const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const output = path.join(root, 'dist');
const paths = [
  '.nojekyll', 'CNAME', 'index.html', 'style.css', 'app.js', 'tunnel.js',
  'assets', 'projects', 'preview', 'b2b', 'web-design', 'gallery',
  'all-projects.html', 'landing.html', 'product.html',
  'apple-touch-icon.png', 'favicon-32.png', 'favicon-48.png',
  'favicon.svg', 'icon-512.png', 'og-b2b.jpg', 'og-image.png', 'og-web.jpg',
  'portfolio.png', 'robots.txt', 'sitemap.xml'
];
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const entry of paths) {
  fs.cpSync(path.join(root, entry), path.join(output, entry), { recursive: true });
}
console.log('dist/ — актуальная версия портфолио, включая кейс Unitess');
