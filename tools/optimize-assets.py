#!/usr/bin/env python3
"""Prepare light versions of the heavy images and fonts embedded in the site.

The site build (`npm run build`) works on plain Node.js without packages, so the
heavy lifting (WebP, font subsetting) happens here once and the results are
stored in `src/assets/optimized/`. The publish step in `build.cjs` picks them up
by the content hash of the original file.

When to run: after adding or replacing images or fonts.
    npm run build                     # builds the pages with the new files
    python3 tools/optimize-assets.py  # creates light versions for new files
    npm run build                     # publishes dist/ with the light versions

Requirements: Python 3, `pip install pillow fonttools brotli`.
A file without a light version still works: it is published unchanged.
"""
import base64
import hashlib
import io
import re
import sys
from pathlib import Path

from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
OUT = SRC / 'assets' / 'optimized'
PAGES = [SRC / 'index.html', SRC / 'all-projects.html']

# Longest side for raster images. Covers are shown at roughly 400-1000 CSS px,
# so 2000 px stays sharp on Retina screens, including enlarged project views.
MAX_SIDE = 2000
WEBP_QUALITY = 88

# Glyphs kept in fonts: Latin, Cyrillic, punctuation, arrows, math, box drawing,
# geometric shapes. Any other character found on the pages is kept as well.
UNICODE_RANGES = [
    (0x0020, 0x007E), (0x00A0, 0x024F), (0x0300, 0x036F), (0x0400, 0x052F),
    (0x2000, 0x206F), (0x20A0, 0x20BF), (0x2100, 0x214F), (0x2190, 0x21FF),
    (0x2200, 0x22FF), (0x2300, 0x23FF), (0x2500, 0x25FF), (0x2600, 0x26FF),
    (0x2700, 0x27BF), (0xFB00, 0xFB06),
]

DATA_URI = re.compile(r'data:([a-z]+/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)')


def content_key(raw: bytes) -> str:
    return hashlib.sha1(raw).hexdigest()[:16]


def page_characters(texts):
    chars = set()
    for text in texts:
        chars.update(DATA_URI.sub('', text))
    return {ord(c) for c in chars if ord(c) >= 0x20}


def optimize_image(raw: bytes):
    image = Image.open(io.BytesIO(raw))
    image.load()
    if max(image.size) > MAX_SIDE:
        image.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    has_alpha = image.mode in ('RGBA', 'LA', 'PA') or (image.mode == 'P' and 'transparency' in image.info)
    image = image.convert('RGBA' if has_alpha else 'RGB')
    lossy, lossless = io.BytesIO(), io.BytesIO()
    image.save(lossy, 'WEBP', quality=WEBP_QUALITY, method=6)
    image.save(lossless, 'WEBP', lossless=True, method=6)
    # Lossless keeps UI screenshots and logos pixel-exact; use it when it costs little.
    best = lossless if lossless.tell() <= lossy.tell() * 1.2 else lossy
    return best.getvalue()


def optimize_font(raw: bytes, unicodes):
    font = TTFont(io.BytesIO(raw))
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['*']
    options.name_IDs = ['*']
    options.notdef_outline = True
    options.glyph_names = False
    options.hinting = False
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(font)
    out = io.BytesIO()
    font.flavor = 'woff2'
    font.save(out)
    return out.getvalue()


def main():
    missing = [p for p in PAGES if not p.exists()]
    if missing:
        sys.exit('Run `npm run build` first: ' + ', '.join(map(str, missing)))
    texts = [p.read_text('utf8') for p in PAGES]
    unicodes = page_characters(texts)
    for start, end in UNICODE_RANGES:
        unicodes.update(range(start, end + 1))

    OUT.mkdir(parents=True, exist_ok=True)
    seen, before, after = set(), 0, 0
    for text in texts:
        for mime, data in DATA_URI.findall(text):
            raw = base64.b64decode(data)
            key = content_key(raw)
            if key in seen:
                continue
            seen.add(key)
            if mime in ('image/png', 'image/jpeg'):
                target, make = OUT / f'{key}.webp', lambda: optimize_image(raw)
            elif mime in ('font/ttf', 'font/woff2', 'font/otf'):
                target, make = OUT / f'{key}.woff2', lambda: optimize_font(raw, unicodes)
            else:
                continue
            if not target.exists():
                result = make()
                if len(result) >= len(raw):
                    continue  # the original is already lighter
                target.write_bytes(result)
            before += len(raw)
            after += target.stat().st_size
            print(f'{mime:12} {len(raw)/1024:8.0f} KB -> {target.stat().st_size/1024:6.0f} KB  {target.name}')
    print(f'\nTotal: {before/1e6:.2f} MB -> {after/1e6:.2f} MB')


if __name__ == '__main__':
    main()
