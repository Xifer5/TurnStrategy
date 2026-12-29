"""Pasa las hojas de estilo a los tokens de tokens.css. Se ejecutó una vez; sirve para repasar CSS nuevo."""
import glob
import io
import os
import re
from pathlib import Path

P = str(Path(__file__).resolve().parent.parent / 'outputs' / 'prototipo') + '/'
tok = open(P + 'tokens.css', encoding='utf-8').read()
palette = dict(re.findall(r'(--(?:[a-z]+-\d+|on-gold)):\s*(#[0-9a-f]{6})', tok))


def lab(h):
    f = lambda c: ((c + .055) / 1.055) ** 2.4 if c > .04045 else c / 12.92
    r, g, b = (f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
    x = (r * .4124 + g * .3576 + b * .1805) / .95047
    y = r * .2126 + g * .7152 + b * .0722
    z = (r * .0193 + g * .1192 + b * .9505) / 1.08883
    k = lambda t: t ** (1 / 3) if t > .008856 else 7.787 * t + 16 / 116
    return 116 * k(y) - 16, 500 * (k(x) - k(y)), 200 * (k(y) - k(z))


labs = {n: lab(h[1:]) for n, h in palette.items()}
kept, changed = [], 0


def color(m):
    global changed
    h, a = m.group(1).lower(), ''
    if len(h) in (3, 4):
        h = ''.join(c * 2 for c in h)
    if len(h) == 8:
        h, a = h[:6], h[6:]
    if len(h) != 6 or (h in ('000000', 'ffffff') and a):
        return m.group(0)
    value = lab(h)
    name, distance = min(((n, sum((p - q) ** 2 for p, q in zip(value, v)) ** .5) for n, v in labs.items()), key=lambda x: x[1])
    if distance > 24:
        kept.append(h)
        return m.group(0)
    changed += 1
    return f'color-mix(in srgb, var({name}) {round(int(a, 16) / 2.55)}%, transparent)' if a else f'var({name})'


TEXT = {11: '--text-xs', 12: '--text-s', 14: '--text-m', 16: '--text-l', 20: '--text-xl', 26: '--text-xxl'}


def size(v):
    v = 11 if v <= 11 else 12 if v < 13 else 14 if v <= 14 else 16 if v <= 17 else 18 if v == 18 else 20 if v <= 22 else 26 if v <= 28 else v
    return f'var({TEXT[v]})' if v in TEXT else f'{v:g}px'


def radius(m):
    v = int(m.group(2))
    return 'border-radius:' + m.group(1) + ('var(--radius-s)' if v <= 4 else 'var(--radius-m)' if v <= 8 else 'var(--radius-l)' if v <= 16 else f'{v}px')


# Se quedan fuera la propia paleta y los colores del terreno.
for f in glob.glob(P + '*.css'):
    if os.path.basename(f) in ('tokens.css', 'buttons.css', 'iconos.css', 'art.css', 'map-terrain.css'):
        continue
    t = io.open(f, encoding='utf-8', newline='').read()
    t = re.sub(r"'Playfair Display',\s*(?:Georgia,\s*)?serif", 'var(--font-title)', t, flags=re.I)
    t = re.sub(r"font-family:\s*'DM Sans',\s*sans-serif", 'font-family:var(--font-body)', t)
    t = t.replace('font-family: "Roboto", "Segoe UI", system-ui, sans-serif', 'font-family: var(--font-body)')
    t = re.sub(r'font-family:\s*"Segoe UI Symbol",\s*sans-serif', 'font-family: var(--font-body)', t)
    t = re.sub(r'system-ui,\s*sans-serif(?=\s*[;}])', 'var(--font-body)', t)
    t = re.sub(r'(font-size:\s*)(\d+(?:\.\d+)?)px', lambda m: m.group(1) + size(float(m.group(2))), t)
    t = re.sub(r'(font:\s*(?:\d{3}\s+)?)(\d+)px', lambda m: m.group(1) + size(int(m.group(2))), t)
    t = re.sub(r'border-radius:(\s*)(\d+)px(?=\s*[;}!])', radius, t)
    t = re.sub(r':[^;{}]*(?=[;}])', lambda m: re.sub(r'#([0-9a-fA-F]{3,8})\b', color, m.group(0)), t)
    io.open(f, 'w', encoding='utf-8', newline='').write(t)
print('colores cambiados', changed, '| sin tocar', len(kept), sorted(set(kept)))
