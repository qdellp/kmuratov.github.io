#!/usr/bin/env python3
"""Render the browser-tab icons and the link-preview image into src/meta/.

Run once, or again after changing the texts below:
    python3 tools/make-meta.py
Requires: pip install playwright && python3 -m playwright install chromium
The build (npm run build) copies src/meta/* next to the published pages and
adds the matching <head> tags.
"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'src' / 'assets'
OUT = ROOT / 'src' / 'meta'

ACCENT = '#6f5cff'
INK = '#121826'
MUTED = '#596476'
BG = '#f5f6f8'

def font_url(path, kind):
    import base64
    return f"data:font/{kind};base64," + base64.b64encode(path.read_bytes()).decode()

FONTS = f"""
@font-face {{ font-family: 'Syne'; src: url('{font_url(ASSETS / 'preview' / 'Syne-Variable.ttf', 'ttf')}'); font-weight: 400 800; }}
@font-face {{ font-family: 'Inter'; src: url('{font_url(ASSETS / 'Inter-Regular.woff2', 'woff2')}'); }}
@font-face {{ font-family: 'Mono'; src: url('{font_url(ASSETS / 'JetBrainsMono-Regular.woff2', 'woff2')}'); }}
"""

# Tab icon: the "K." of the wordmark on the brand purple.
ICON_SVG = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="15" fill="{ACCENT}"/>
  <text x="31" y="45.5" text-anchor="middle" font-family="Syne, Arial, sans-serif" font-weight="700"
        font-size="38" letter-spacing="-2.5" fill="#fff">K.</text>
</svg>"""

# Link preview (1200x630): wordmark, the site's hero line, role and address.
OG_HTML = f"""<!doctype html><html><head><meta charset="utf-8"><style>
{FONTS}
html, body {{ margin: 0; width: 1200px; height: 630px; overflow: hidden; }}
body {{ background: {BG}; font-family: Inter, Arial, sans-serif; color: {INK}; position: relative; }}
.glow {{ position: absolute; inset: 0;
  background: radial-gradient(ellipse 60% 70% at 92% 105%, #b3a9fe88, transparent 70%),
              radial-gradient(ellipse 45% 55% at 100% 0%, #9ee3fd55, transparent 70%); }}
.grid {{ position: absolute; inset: 0; opacity: .5;
  background-image: radial-gradient(#c9cfdb 1.2px, transparent 1.2px); background-size: 28px 28px;
  -webkit-mask-image: linear-gradient(90deg, transparent 35%, #000 100%); }}
.wrap {{ position: absolute; inset: 64px 72px; display: flex; flex-direction: column; }}
.brand {{ display: flex; align-items: center; gap: 14px; }}
.wordmark {{ font-family: Syne; font-weight: 650; font-size: 38px; letter-spacing: -.055em; }}
.tag {{ font-family: Inter; font-size: 22px; padding: 6px 13px; border-radius: 12px; background: #e6e9ef; color: {INK}; }}
h1 {{ margin: auto 0 0; font-weight: 400; font-size: 104px; line-height: 1.02; letter-spacing: -.045em; }}
.role {{ margin-top: 26px; font-size: 32px; color: {MUTED}; letter-spacing: -.01em; }}
.foot {{ margin-top: 40px; display: flex; justify-content: space-between; align-items: center;
  font-family: Mono; font-size: 22px; letter-spacing: .04em; color: {MUTED}; }}
.foot b {{ font-weight: 400; color: {ACCENT}; }}
</style></head><body>
<div class="glow"></div><div class="grid"></div>
<div class="wrap">
  <div class="brand"><span class="wordmark">K.MURATOV</span><span class="tag">B2B</span></div>
  <h1>Сложное — понятно.</h1>
  <div class="role">UX/UI-дизайнер · ERP, CRM и SaaS-интерфейсы, дизайн-системы</div>
  <div class="foot"><span>UX/UI · B2B · СИСТЕМНЫЙ ПОДХОД</span><b>kmuratov.com</b></div>
</div>
</body></html>"""


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    # Tab icon source: src/meta/favicon.svg (Kostya's own mark); PNG sizes are rendered from it.
    icon_svg = (OUT / 'favicon.svg').read_text('utf8')
    icon_page = f"<!doctype html><html><head><style>html,body{{margin:0;background:transparent}} svg{{display:block;width:100vw;height:100vh}}</style></head><body>{icon_svg}</body></html>"
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        # Render once large and downscale: Chromium enforces a minimum window
        # size, so rendering straight at 32/48px crops the icon's rounded corners.
        page = await browser.new_page(viewport={'width': 1024, 'height': 1024})
        await page.set_content(icon_page)
        master = OUT / '_icon-master.png'
        await page.screenshot(path=str(master), omit_background=True)
        await page.close()
        from PIL import Image
        big = Image.open(master).convert('RGBA')
        for name, size in [('favicon-32.png', 32), ('favicon-48.png', 48), ('apple-touch-icon.png', 180), ('icon-512.png', 512)]:
            big.resize((size, size), Image.LANCZOS).save(OUT / name, optimize=True)
        master.unlink()
        page = await browser.new_page(viewport={'width': 1200, 'height': 630})
        await page.set_content(OG_HTML)
        await page.evaluate('document.fonts.ready')
        await page.wait_for_timeout(300)
        await page.screenshot(path=str(OUT / 'og-image.png'))
        await browser.close()
    print('Written to', OUT)


if __name__ == '__main__':
    asyncio.run(main())
