"""Prepara el pueblo élfico: fondo y edificios sin fondo (outputs/artes2/castillos/elf).

Uso: python work/make-elf-town.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'castillos' / 'elf'
ART = ROOT / 'outputs' / 'prototipo' / 'art' / 'elfos-edificios'
SIZE = 512
BACKGROUND = '07641c1b'
# id del edificio: final del nombre del original elegido
BUILDINGS = {
    'elfHall': '9a977311', 'elfHall2': 'bf404254', 'elfHall3': '1d084203', 'elfHall4': '493221c5',
    'elfFort': '25770da2', 'elfFort2': '27208dd0', 'elfFort3': 'e4963843', 'elfFort4': '7710e931',
    'scoutLodge': 'f1649733', 'scoutLodge2': 'bc40390d', 'bowGrove': '685065dc', 'bowGrove2': '0de1bc44',
    'oakGuard': '42ae24d9', 'oakGuard2': '189cfc8f', 'stagGlade': '676c8a66', 'stagGlade2': 'aef3a4e3',
    'rootWorks': 'c440bb11', 'rootWorks2': '344d8abe', 'dragonCrown': '9dcd2a58', 'dragonCrown2': '5ad8dfdb',
    'elfDrill': '93f03d9c', 'elfDrill2': 'aafaf4aa', 'market': '0472b34b',
    'mageGuild': '7b567061', 'mageGuild2': '1d8dfc90',
}


def cutout(path):
    """Como el de las unidades, pero quita también los huecos blancos pequeños entre hojas y raíces."""
    rgb = Image.open(path).convert('RGB')
    lowest = np.asarray(rgb).min(axis=2)
    framed = Image.new('L', (rgb.width + 2, rgb.height + 2), 255)
    framed.paste(Image.fromarray(((lowest > 234) * 255).astype(np.uint8)), (1, 1))
    ImageDraw.floodfill(framed, (0, 0), 128)
    background = np.array(framed.crop((1, 1, rgb.width + 1, rgb.height + 1))) == 128
    rest = set(map(tuple, np.argwhere((lowest > 244) & ~background)))
    while rest:
        spot, edge = [], [rest.pop()]
        while edge:
            y, x = edge.pop()
            spot.append((y, x))
            for near in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if near in rest:
                    rest.remove(near)
                    edge.append(near)
        rows, columns = zip(*spot)
        if len(spot) > 30 and lowest[rows, columns].mean() > 249:
            background[rows, columns] = True
    alpha = Image.fromarray(np.where(background, 0, 255).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    image = rgb.convert('RGBA')
    image.putalpha(alpha)
    return image.crop(alpha.point(lambda value: 255 if value > 24 else 0).getbbox())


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
