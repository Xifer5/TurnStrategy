"""Prepara el pueblo orco: fondo de la panorámica y edificios sin fondo (outputs/artes2/castillos/orc).

Uso: python work/make-orc-town.py
"""
import ast
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'castillos' / 'orc'
ART = ROOT / 'outputs' / 'prototipo' / 'art' / 'orc'
SIZE = 512

# Mismo recorte que las unidades.
tree = ast.parse((ROOT / 'work' / 'make-unit-art.py').read_text(encoding='utf-8'))
exec(compile(ast.Module([n for n in tree.body if getattr(n, 'name', '') == 'cutout'], []), 'cutout', 'exec'))

BACKGROUND = 'daae674f'
# archivo del juego: final del nombre del original elegido
BUILDINGS = {
    'hall-1': 'a57edf8b', 'hall-2': 'f12ab6ef', 'hall-3': 'e454e3f0', 'hall-4': '5967565a',
    'fort-1': 'dc766db7', 'fort-2': '03704225', 'fort-3': '3d697010', 'fort-4': 'c4d3bd54',
    'raiders-1': '60665dfc', 'raiders-2': 'ac7cca33', 'hunt-1': '4157abee', 'hunt-2': '111d2a8a',
    'pit-1': '9b0f1aab', 'pit-2': '5f76374f', 'drill-1': 'f1dcda97', 'drill-2': 'eddf5f8b',
    'boars-1': '4b02bbcb', 'boars-2': 'b260fc60', 'forge-1': 'dfab4de8', 'forge-2': '13c380a5',
    'nest-1': '2c15055a', 'nest-2': 'b2f720cb', 'market-1': '0399cdec',
    'shaman-1': 'c0e63046', 'shaman-2': '3e51c325',
}


def source(suffix):
    return next(SOURCES.glob(f'*{suffix}.jpg'))


for name, suffix in BUILDINGS.items():
    image = cutout(source(suffix))
    image.thumbnail((SIZE, SIZE), Image.LANCZOS)
    # Lienzo cuadrado con el edificio apoyado abajo.
    canvas = Image.new('RGBA', (SIZE, SIZE))
    canvas.paste(image, ((SIZE - image.width) // 2, SIZE - image.height))
    canvas.save(ART / f'{name}.webp', 'WEBP', quality=88, method=6)
Image.open(source(BACKGROUND)).convert('RGB').save(ART / 'fondo.webp', 'WEBP', quality=85, method=6)
print('Listo:', len(BUILDINGS), 'edificios y el fondo')
