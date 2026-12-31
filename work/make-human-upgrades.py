"""Prepara las cuatro mejoras humanas pintadas por el autor (outputs/artes2/castillos/human/evolu).

Uso: python work/make-human-upgrades.py
"""
import ast
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'castillos' / 'human' / 'evolu'
OUT = ROOT / 'outputs' / 'prototipo' / 'art' / 'humanos'

# Mismo recorte que las demás unidades.
tree = ast.parse((ROOT / 'work' / 'make-unit-art.py').read_text(encoding='utf-8'))
exec(compile(ast.Module([n for n in tree.body if getattr(n, 'name', '') == 'cutout'], []), 'cutout', 'exec'))

# nombre en el juego: final del nombre del original elegido
SPRITES = {'champions': '403b1dde', 'oathKnights': '41de7e0a', 'royalTrebuchets': 'a2024522', 'royalGriffins': '4834206d'}

for name, suffix in SPRITES.items():
    piece = cutout(next(SOURCES.glob(f'*{suffix}.jpg')))
    piece.thumbnail((252, 252), Image.LANCZOS)
    canvas = Image.new('RGBA', (256, 256))
    canvas.paste(piece, ((256 - piece.width) // 2, 254 - piece.height))
    canvas.save(OUT / f'tropa-{name}.webp', 'WEBP', quality=90, method=6)
print('Listo:', len(SPRITES), 'tropas')
