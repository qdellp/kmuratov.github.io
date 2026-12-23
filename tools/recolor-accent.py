"""Unify accent purples to #6F5CFF.

accent hue band + saturated  -> #6f5cff, lighter tints become #6f5cff with
the opacity that keeps their brightness on white. Backgrounds get a solid
color-mix with white (= the tint over a 100% white underlay, nothing shows
through). Desaturated lavender greys and pink-leaning glows are left as is.
Usage: python3 recolor.py SRC_DIR [--apply]
"""
import re, sys, glob, colorsys, os
from collections import Counter

SRC = sys.argv[1]
APPLY = '--apply' in sys.argv
ACC = (111, 92, 255)

FILES = sorted(set(glob.glob(f'{SRC}/*.css') + glob.glob(f'{SRC}/*.js') + glob.glob(f'{SRC}/*.html')
                   + [f'{SRC}/defaults.json']) - {f'{SRC}/all-projects.html', f'{SRC}/contact-glow.css'})

HEX = re.compile(r'#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b')
RGB = re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)')


def classify(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    chroma = (max(r, g, b) - min(r, g, b)) / max(r, g, b, 1)
    if not (0.68 <= h <= 0.75 and s >= 0.55 and chroma >= 0.18 and 0.45 <= l <= 0.94):
        return None
    if l <= 0.69:
        return 1.0
    # opacity of the accent over white that gives the same green channel
    a = (255 - g) / (255 - ACC[1])
    return max(0.04, min(1.0, round(a, 2)))


def context(text, pos):
    start = max(text.rfind(';', 0, pos), text.rfind('{', 0, pos), text.rfind('\n', 0, pos))
    decl = text[start + 1:pos]
    prop = decl.split(':')[0].strip().lower() if ':' in decl else ''
    in_func = decl.count('(') > decl.count(')')
    return prop, in_func


def render(alpha, kind, prop, in_func, orig, translucent, tint):
    # Colors that were translucent stay translucent (accent + their opacity).
    # Opaque tints become the accent at the matching opacity over a solid white
    # underlay, i.e. one solid color, so nothing behind can show through.
    if translucent:
        if kind == 'js' and orig.startswith('#'):
            return '#6f5cff' + format(round(alpha * 255), '02x')
        return f'rgba(111,92,255,{alpha:g})'
    # Saturated purples are the accent itself; only pale tints stay a lighter shade.
    if tint >= 0.6:
        return '#6f5cff'
    mix = [round(255 - (255 - c) * tint) for c in ACC]
    return '#' + ''.join(format(c, '02x') for c in mix)


report = Counter()
for path in FILES:
    text = open(path, encoding='utf8').read()
    kind = 'js' if path.endswith(('.js', '.json')) else 'css'
    out, last, changes = [], 0, 0
    matches = sorted([(m, 'hex') for m in HEX.finditer(text)] + [(m, 'rgb') for m in RGB.finditer(text)], key=lambda x: x[0].start())
    for m, t in matches:
        if m.start() < last:
            continue
        if t == 'hex':
            h = m.group(1)
            if len(h) == 3:
                h = ''.join(c * 2 for c in h)
            r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
            oa = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        else:
            r, g, b = (int(m.group(i)) for i in (1, 2, 3))
            oa = float(m.group(4)) if m.group(4) else 1.0
        # skip base64 / ids: hex must be preceded by a CSS/JS-ish char
        prev = text[m.start() - 1] if m.start() else ' '
        if t == 'hex' and prev.isalnum():
            continue
        a = classify(r, g, b)
        if a is None:
            continue
        prop, in_func = context(text, m.start())
        alpha = round(a * oa, 3)
        new = render(alpha, kind, prop, in_func, m.group(0), oa < 0.995, a)
        if new.lower() == m.group(0).lower():
            continue
        out.append(text[last:m.start()]); out.append(new); last = m.end(); changes += 1
        report[(m.group(0).lower(), new, prop or '-')] += 1
    out.append(text[last:])
    if changes and APPLY:
        open(path, 'w', encoding='utf8').write(''.join(out))
    if changes:
        print(f'{os.path.basename(path):28} {changes}')
print()
for (old, new, prop), n in sorted(report.items(), key=lambda x: -x[1])[:200]:
    print(f'{old:12} -> {new:42} [{prop}] x{n}')
print('total', sum(report.values()))
