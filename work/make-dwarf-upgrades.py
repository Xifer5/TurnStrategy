"""Prepara las tropas mejoradas, el gremio y las mejoras del pueblo enano (outputs/artes2/castillos/dwarf).

Uso: python work/make-dwarf-upgrades.py
"""
import ast
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'castillos' / 'dwarf'
OUT = ROOT / 'outputs' / 'prototipo' / 'art' / 'enanos'

# Mismo recorte que las unidades.
tree = ast.parse((ROOT / 'work' / 'make-unit-art.py').read_text(encoding='utf-8'))
exec(compile(ast.Module([n for n in tree.body if getattr(n, 'name', '') == 'cutout'], []), 'cutout', 'exec'))

# nombre en el juego: final del nombre del original elegido
SPRITES = {
    'dwarfBreakers': '373f8be0', 'dwarfArbalests': '463699ac', 'dwarfWardens': '088d57cd',
    'dwarfWarRams': 'd2e97638', 'dwarfRuneCannon': 'c85f6d97', 'dwarfColossus': '2fdbe21c',
}
BUILDINGS = {
    'mageGuild': '9f13aa9a', 'mageGuild2': '36f9d5f8', 'mageGuild3': '85d5c1ec',
    'mageGuild4': '68b956df', 'mageGuild5': 'd5d72b8b',
    'dwarfDrill': '6fce0961', 'dwarfDrill2': '371db790',
    'dwarfHall4': '5e9e84c6', 'dwarfGate3': 'e919ceef', 'dwarfGate4': '1e7edf5a',
}


def original(suffix):
    return next(SOURCES.glob(f'*{suffix}.jpg'))


for name, suffix in SPRITES.items():
    piece = cutout(original(suffix))
    piece.thumbnail((252, 252), Image.LANCZOS)
    canvas = Image.new('RGBA', (256, 256))
    canvas.paste(piece, ((256 - piece.width) // 2, 254 - piece.height))
    canvas.save(OUT / f'{name}.webp', 'WEBP', quality=90, method=6)
for name, suffix in BUILDINGS.items():
    image = cutout(original(suffix))
    image.thumbnail((640, 640), Image.LANCZOS)
    image.save(OUT / f'edificio-{name}.webp', 'WEBP', quality=86, method=6)
print('Listo:', len(SPRITES), 'tropas y', len(BUILDINGS), 'edificios')
