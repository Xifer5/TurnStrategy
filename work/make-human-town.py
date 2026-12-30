"""Prepara el pueblo humano: fondo de la panorámica y edificios sin fondo (outputs/artes2/castillos/human).

Uso: python work/make-human-town.py
"""
import ast
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'castillos' / 'human'
ART = ROOT / 'outputs' / 'prototipo' / 'art' / 'humanos'
SIZE = 512

# Mismo recorte que las unidades.
tree = ast.parse((ROOT / 'work' / 'make-unit-art.py').read_text(encoding='utf-8'))
exec(compile(ast.Module([n for n in tree.body if getattr(n, 'name', '') == 'cutout'], []), 'cutout', 'exec'))

BACKGROUND = 'd1320b35'
# id del edificio: final del nombre del original elegido
BUILDINGS = {
    'townHall': 'e4804692', 'civicHall': '1250b204', 'councilPalace': 'a1436f00', 'capitol': 'd032850d',
    'fort': 'e68f4c1b', 'citadel': '58edfa4d', 'stoneCastle': '27dcddad', 'royalKeep': 'ceefc422',
    'barracks': 'b9f08906', 'royalBarracks': '60fc2f72', 'gallery': '3c9e39f7', 'watchGallery': 'de287235',
    'stables': 'eb832aaf', 'royalStables': 'b1bfad3a', 'workshop': '9ea5cd18', 'siegeFoundry': 'ca1c51d2',
    'aerie': 'd378b378', 'griffinAerie': '57835672', 'training': 'efb88479', 'warAcademy': 'fce37f5b',
    'market': '6c17952c', 'mageGuild': '3deb5c2a', 'mageGuild2': '5bbfd502',
}


def source(suffix):
    return next(SOURCES.glob(f'*{suffix}.jpg'))


ART.mkdir(parents=True, exist_ok=True)
for name, suffix in BUILDINGS.items():
    image = cutout(source(suffix))
    image.thumbnail((SIZE, SIZE), Image.LANCZOS)
    # Lienzo cuadrado con el edificio apoyado abajo.
    canvas = Image.new('RGBA', (SIZE, SIZE))
    canvas.paste(image, ((SIZE - image.width) // 2, SIZE - image.height))
    canvas.save(ART / f'{name}.webp', 'WEBP', quality=88, method=6)
Image.open(source(BACKGROUND)).convert('RGB').save(ART / 'fondo.webp', 'WEBP', quality=85, method=6)
print('Listo:', len(BUILDINGS), 'edificios y el fondo')
