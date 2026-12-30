"""Prepara los demonios, Fujur y Ardan pintados por el autor (outputs/artes2/elfos/deamons).

Uso: python work/make-demon-paint.py
"""
import runpy
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'elfos' / 'deamons'
ART = ROOT / 'outputs' / 'prototipo' / 'art'

# El recorte es el mismo de las tropas élficas (sin volver a generarlas).
source = (ROOT / 'work' / 'make-unit-art.py').read_text(encoding='utf-8')
scope = {'__file__': str(ROOT / 'work' / 'make-unit-art.py')}
exec(source.split('for name, suffix in UNITS.items():')[0], scope)
cutout = scope['cutout']

# nombre en el juego: final del nombre del original elegido
SPRITES = {
    'diablillo': '150a6c2c', 'bruto': '8fc7f53d', 'sabueso': '3010394c',
    'alado': '7c5a6dca', 'general': 'b4c06e0a', 'fortaleza': '9a30488d',
}
PORTRAITS = {
    'fujur': 'e71af350', 'ardan': '341dca6a', 'azuzador': '3f9c7e07',
    'cortacaminos': 'fc02b98a', 'portero': '6d385c34', 'capitan': 'e179ceab',
}


def original(suffix):
    return next(SOURCES.glob(f'*{suffix}.jpg'))


for name, suffix in SPRITES.items():
    piece = cutout(original(suffix))
    piece.thumbnail((252, 252), Image.LANCZOS)
    # Están pintados mirando a la izquierda; el juego espera que miren a la derecha y voltea al enemigo.
    if name != 'fortaleza':
        piece = ImageOps.mirror(piece)
    canvas = Image.new('RGBA', (256, 256))
    canvas.paste(piece, ((256 - piece.width) // 2, 254 - piece.height))
    canvas.save(ART / 'demonios' / f'{name}.webp', 'WEBP', quality=90, method=6)
for name, suffix in PORTRAITS.items():
    image = Image.open(original(suffix)).convert('RGB').resize((320, 320), Image.LANCZOS)
    image.save(ART / 'retratos' / f'{name}.webp', 'WEBP', quality=88, method=6)
print('Listo:', len(SPRITES), 'dibujos y', len(PORTRAITS), 'retratos')
