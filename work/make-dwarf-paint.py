"""Prepara los enanos pintados por el autor (outputs/artes2/elfos/dwarf).

Uso: python work/make-dwarf-paint.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'elfos' / 'dwarf'
ART = ROOT / 'outputs' / 'prototipo' / 'art'
OUT = ART / 'enanos'

# El recorte es el mismo de las tropas élficas (sin volver a generarlas).
source = (ROOT / 'work' / 'make-unit-art.py').read_text(encoding='utf-8')
scope = {'__file__': str(ROOT / 'work' / 'make-unit-art.py')}
exec(source.split('for name, suffix in UNITS.items():')[0], scope)
cutout = scope['cutout']

# nombre en el juego: final del nombre del original elegido
SPRITES = {
    'dwarfWarriors': '142c634b', 'dwarfCrossbows': 'e063411c', 'dwarfShields': 'f2519d7e',
    'dwarfRiders': 'f252a691', 'dwarfCannon': '700c58f9', 'dwarfGolem': '28f7f3dc',
    'castillo': '0cb1b16f',
}
BUILDINGS = {
    'dwarfHall': 'dd52f02f', 'dwarfHall2': '95a7199f', 'dwarfHall3': '6651f8e4',
    'dwarfGate': '83ed3215', 'dwarfGate2': 'a0fcca2a',
    'dwarfMine': 'c2d3830e', 'dwarfRange': '4fad98c6', 'dwarfForgeHall': 'e1c15a81',
    'dwarfPens': '3c77af65', 'dwarfFoundry': '721d4c4e', 'dwarfRunes': 'd1cd0aa1',
    'market': '746a8afc',
}
PORTRAITS = {'lord': 'e6c1722c', 'rey-enano': '146a5937'}


def original(suffix):
    return next(SOURCES.glob(f'*{suffix}.jpg'))


for name, suffix in SPRITES.items():
    piece = cutout(original(suffix))
    piece.thumbnail((252, 252), Image.LANCZOS)
    canvas = Image.new('RGBA', (256, 256))
    canvas.paste(piece, ((256 - piece.width) // 2, 254 - piece.height))
    canvas.save(OUT / f'{name}.webp', 'WEBP', quality=90, method=6)
for name, suffix in BUILDINGS.items():
    image = cutout(original(suffix))  # sin el fondo blanco, para que asienten en la tarjeta
    image.thumbnail((640, 640), Image.LANCZOS)
    image.save(OUT / f'edificio-{name}.webp', 'WEBP', quality=86, method=6)
for name, suffix in PORTRAITS.items():
    image = Image.open(original(suffix)).convert('RGB').resize((320, 320), Image.LANCZOS)
    image.save(ART / 'retratos' / f'{name}.webp', 'WEBP', quality=88, method=6)
print('Listo:', len(SPRITES), 'dibujos,', len(BUILDINGS), 'edificios y', len(PORTRAITS), 'retratos')
