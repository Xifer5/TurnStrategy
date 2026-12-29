"""Genera los dibujos del mapa (outputs/prototipo/art/mapa) a partir del arte que ya hay.

Uso: python work/make-map-art.py
No descarga ni genera nada: recorta, repite sin costuras y quita el fondo.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'outputs' / 'prototipo' / 'art'
OUT = ART / 'mapa'
OUT.mkdir(exist_ok=True)


def save(image, name):
    image.save(OUT / f'{name}.webp', 'WEBP', quality=88, method=6)


def seamless(tile, band=56):
    """Funde cada borde con el opuesto para que la textura se repita sin costuras."""
    data = np.asarray(tile, dtype=np.float32)
    for axis in (0, 1):
        size = data.shape[axis]
        head = np.take(data, range(band), axis=axis)
        tail = np.take(data, range(size - band, size), axis=axis)
        shape = [1, 1, 1]
        shape[axis] = band
        fade = np.linspace(0, 1, band, dtype=np.float32).reshape(shape)
        mixed = tail * (1 - fade) + head * fade
        rest = np.take(data, range(band, size - band), axis=axis)
        data = np.concatenate([mixed, rest], axis=axis)
    return Image.fromarray(data.clip(0, 255).astype(np.uint8))


atlas = Image.open(ART / 'terrain.webp').convert('RGB')
CELLS = {'llanura': (0, 0), 'bosque': (1, 0), 'colina': (2, 0), 'pantano': (0, 1), 'agua': (1, 1), 'camino': (2, 1)}
ground = {}
for name, (col, row) in CELLS.items():
    cell = atlas.crop((col * 256 + 2, row * 256 + 2, col * 256 + 254, row * 256 + 254))
    ground[name] = seamless(cell).resize((512, 512), Image.LANCZOS)
    save(ground[name], name)


# --- Piezas pintadas por el autor (outputs/artes2), sobre fondo blanco ---
SOURCES = ART.parent.parent / 'artes2'
PIECES = {  # destino: (final del nombre del original, lado en píxeles, margen)
    'montana-1': ('99df5223', 256, 0.0),
    'montana-2': ('a3647ae6', 256, 0.0),
    'montana-3': ('2fc2f7c2', 256, 0.0),
    'cofre': ('3a396d5c', 256, 0.04),
    'oro': ('ed1edcdc', 256, 0.04),
    'castillo-elfo': ('458fbbc3', 320, 0.02),
}


def cutout(path, holes=False):
    """Quita el blanco unido al borde (y, con holes, el que asoma entre torres)."""
    rgb = Image.open(path).convert('RGB')
    light = Image.fromarray(((np.asarray(rgb).min(axis=2) > 234) * 255).astype(np.uint8))
    framed = Image.new('L', (rgb.width + 2, rgb.height + 2), 255)
    framed.paste(light, (1, 1))
    ImageDraw.floodfill(framed, (0, 0), 128)
    background = np.asarray(framed.crop((1, 1, rgb.width + 1, rgb.height + 1))) == 128
    if holes:
        pure = Image.fromarray(((np.asarray(rgb).min(axis=2) > 248) * 255).astype(np.uint8))
        background |= np.asarray(pure.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))) > 0
    alpha = Image.fromarray(np.where(background, 0, 255).astype(np.uint8))
    # Se come el halo claro del contorno y suaviza el recorte.
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    image = rgb.convert('RGBA')
    image.putalpha(alpha)
    return image.crop(alpha.point(lambda value: 255 if value > 24 else 0).getbbox())


def painted(name, suffix, side, margin):
    matches = list(SOURCES.glob(f'*{suffix}.jpg'))
    if not matches:
        print(f'Falta el original de {name} (*{suffix}.jpg): se deja como está.')
        return
    piece = cutout(matches[0], holes=name == 'castillo-elfo')
    if name == 'montana-3':  # La cresta llega a los lados del lienzo: se difumina el corte.
        ramp = np.clip(np.minimum(np.arange(piece.width), np.arange(piece.width)[::-1]) / (piece.width * 0.09), 0, 1)
        piece.putalpha(Image.fromarray((np.asarray(piece.getchannel('A'), np.float32) * ramp).astype(np.uint8)))
    inner = round(side * (1 - 2 * margin))
    piece.thumbnail((inner, inner), Image.LANCZOS)
    canvas = Image.new('RGBA', (side, side))
    canvas.paste(piece, ((side - piece.width) // 2, side - round(side * margin) - piece.height))
    save(canvas, name)


for name, spec in PIECES.items():
    painted(name, *spec)

# --- Castillos de la escaramuza ---
places = Image.open(ART / 'map-places.webp').convert('RGBA')
third = (places.width // 3, places.height // 3)
human = places.crop((0, 0, *third))
save(human.resize((256, 256), Image.LANCZOS), 'castillo-humano')

print('Listo:', ', '.join(sorted(path.name for path in OUT.iterdir())))
