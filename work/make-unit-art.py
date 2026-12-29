"""Recorta las tropas pintadas por el autor (outputs/artes2/elfos) a outputs/prototipo/art/elfos.

Uso: python work/make-unit-art.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUTPUTS = Path(__file__).resolve().parent.parent / 'outputs'
SOURCES = OUTPUTS / 'artes2' / 'elfos'
OUT = OUTPUTS / 'prototipo' / 'art' / 'elfos'
OUT.mkdir(exist_ok=True)

# clave de la tropa: final del nombre del original elegido
UNITS = {
    'elfScouts': '0954c3b0', 'elfRangers': 'a0c62b6c',
    'elfArchers': 'b3744928', 'elfMoon': '21ac9510',
    'elfGuards': '754d3c55', 'elfOakwards': '84414bde',
    'elfStags': '9cd2e781', 'elfGladeRiders': '0a26c2a7',
    'elfBallista': 'cb636220', 'elfRootWatch': '05a55a82',
    'elfDragon': '0934a9c7', 'elfAncient': '7a12653f',
}


def cutout(path):
    """Quita el blanco del borde y los huecos blancos lisos (entre cuerdas, patas o raíces)."""
    rgb = Image.open(path).convert('RGB')
    lowest = np.asarray(rgb).min(axis=2)
    framed = Image.new('L', (rgb.width + 2, rgb.height + 2), 255)
    framed.paste(Image.fromarray(((lowest > 234) * 255).astype(np.uint8)), (1, 1))
    ImageDraw.floodfill(framed, (0, 0), 128)
    background = np.asarray(framed.crop((1, 1, rgb.width + 1, rgb.height + 1))) == 128
    # Huecos encerrados: manchas grandes de blanco liso, como el del fondo.
    pure = Image.fromarray((((lowest > 246) & ~background) * 255).astype(np.uint8))
    pure = pure.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    while True:
        rest = np.argwhere(np.asarray(pure) == 255)
        if not len(rest):
            break
        ImageDraw.floodfill(pure, (int(rest[0][1]), int(rest[0][0])), 128)
        spot = np.asarray(pure) == 128
        if spot.sum() > 250 and lowest[spot].mean() > 250:
            background |= np.asarray(Image.fromarray((spot * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
        ImageDraw.floodfill(pure, (int(rest[0][1]), int(rest[0][0])), 64)
    alpha = Image.fromarray(np.where(background, 0, 255).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    image = rgb.convert('RGBA')
    image.putalpha(alpha)
    return image.crop(alpha.point(lambda value: 255 if value > 24 else 0).getbbox())


for name, suffix in UNITS.items():
    matches = list(SOURCES.glob(f'*{suffix}.jpg'))
    if not matches:
        print(f'Falta el original de {name} (*{suffix}.jpg).')
        continue
    piece = cutout(matches[0])
    piece.thumbnail((252, 252), Image.LANCZOS)
    canvas = Image.new('RGBA', (256, 256))
    canvas.paste(piece, ((256 - piece.width) // 2, 254 - piece.height))
    canvas.save(OUT / f'{name}.webp', 'WEBP', quality=90, method=6)
print('Listo:', len(list(OUT.glob('*.webp'))), 'tropas')
