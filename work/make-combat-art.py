"""Dibuja las piezas de combate que aún no tienen pintura: muro, puerta y escombros (SVG).

Uso: python work/make-combat-art.py. Las rocas salen de las montañas pintadas (art/mapa).
"""
import random
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'outputs' / 'prototipo' / 'art' / 'combate'
OUT.mkdir(exist_ok=True)
INK = '#1b1a14'


def stone(x, y, w, h, tone):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{tone}" stroke="{INK}" stroke-width="1.6"/>'
            f'<path d="M{x + 3} {y + 3}h{w - 7}" stroke="#d9d2bd" stroke-opacity=".45" stroke-width="2"/>')


def wall():
    random.seed(7)
    parts = ['<ellipse cx="50" cy="100" rx="42" ry="9" fill="#000" fill-opacity=".45"/>']
    for x in (12, 40, 68):
        parts.append(stone(x, 16, 20, 18, '#8d877a'))
    for row, y in enumerate(range(32, 96, 16)):
        x = 8
        widths = [30, 26, 28] if row % 2 else [20, 32, 32]
        for width in widths:
            parts.append(stone(x, y, width, 16, random.choice(['#8d877a', '#7c776b', '#99927f', '#6f6b60'])))
            x += width
    return parts


def gate(damaged):
    parts = ['<ellipse cx="50" cy="102" rx="44" ry="9" fill="#000" fill-opacity=".45"/>']
    for index, x in enumerate(range(14, 80, 12)):
        top = 24 - (8 if index in (2, 3) else 4 if index in (1, 4) else 0)
        tone = '#7a5230' if index % 2 else '#8c6138'
        parts.append(f'<path d="M{x} 98V{top + 8}l6-9 6 9V98z" fill="{tone}" stroke="{INK}" stroke-width="1.8"/>')
        parts.append(f'<path d="M{x + 3} {top + 12}V92" stroke="#3f2815" stroke-width="1.2"/>')
    for y in (42, 74):
        parts.append(f'<rect x="10" y="{y}" width="80" height="9" rx="2" fill="#4b4a47" stroke="{INK}" stroke-width="1.6"/>')
        parts += [f'<circle cx="{x}" cy="{y + 4.5}" r="2" fill="#c9bd92"/>' for x in range(17, 90, 13)]
    if damaged:
        parts.append(f'<path d="M38 22l12 24-9 10 16 18-6 24 M70 40l-12 14 10 14" fill="none" stroke="{INK}" stroke-width="6"/>')
        parts.append('<path d="M38 22l12 24-9 10 16 18-6 24 M70 40l-12 14 10 14" fill="none" stroke="#d99a55" stroke-width="1.5"/>')
    return parts


def rubble():
    random.seed(3)
    parts = ['<ellipse cx="50" cy="84" rx="40" ry="12" fill="#000" fill-opacity=".35"/>']
    for x, y, r in ((30, 80, 12), (52, 72, 15), (72, 82, 11), (44, 88, 9), (63, 90, 8), (22, 90, 6)):
        points = ' '.join(f'{x + dx * r * random.uniform(.8, 1.2):.0f},{y + dy * r * random.uniform(.6, .9):.0f}'
                          for dx, dy in ((-1, .3), (-.6, -.8), (.3, -1), (1, -.2), (.7, .7), (-.3, .9)))
        parts.append(f'<polygon points="{points}" fill="{random.choice(["#8d877a", "#726d62", "#7a5230"])}" stroke="{INK}" stroke-width="1.6"/>')
    return parts


for name, parts in (('muro', wall()), ('puerta', gate(False)), ('puerta-rota', gate(True)), ('escombros', rubble())):
    (OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 115">{"".join(parts)}</svg>\n', encoding='utf-8')
print('Listo')
