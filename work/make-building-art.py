"""Prepara los edificios élficos pintados por el autor (outputs/artes2/elfos/edificios).

Uso: python work/make-building-art.py
"""
from pathlib import Path

from PIL import Image

OUTPUTS = Path(__file__).resolve().parent.parent / 'outputs'
SOURCES = OUTPUTS / 'artes2' / 'elfos' / 'edificios'
OUT = OUTPUTS / 'prototipo' / 'art' / 'elfos-edificios'
OUT.mkdir(exist_ok=True)

# clave del edificio: final del nombre del original elegido
BUILDINGS = {
    'elfHall': '7e17edf0', 'elfHall2': 'a8533640', 'elfHall3': 'b0a54250', 'elfHall4': 'b742e14d',
    'elfFort': '2bdacae2', 'elfFort2': '5b5e3c40', 'elfFort3': '1c082f2a', 'elfFort4': 'b55bd1f8',
    'scoutLodge': '3f69a766', 'scoutLodge2': 'a041ccc7',
    'bowGrove': '70300a5c', 'bowGrove2': '3f45b333',
    'oakGuard': 'ae94114d', 'oakGuard2': 'addbd1f7',
    'stagGlade': '0502fb5c', 'stagGlade2': '562b6826',
    'rootWorks': '58affea0', 'rootWorks2': 'cc1ffbab',
    'dragonCrown': 'b422bfc6', 'dragonCrown2': 'e9ffff07',
    'elfDrill': 'fd8b05c0', 'elfDrill2': '488a22cb',
    'market': 'e809efc8',
    'mageGuild': '4a43cfe5', 'mageGuild2': '9db6c5d1',
    'fondo': 'd4f6a32c',
}

for name, suffix in BUILDINGS.items():
    matches = list(SOURCES.glob(f'*{suffix}.jpg'))
    if not matches:
        print(f'Falta el original de {name} (*{suffix}.jpg).')
        continue
    image = Image.open(matches[0]).convert('RGB')
    image.thumbnail((1264, 1264) if name == 'fondo' else (640, 640), Image.LANCZOS)
    image.save(OUT / f'{name}.webp', 'WEBP', quality=86, method=6)
print('Listo:', len(list(OUT.glob('*.webp'))), 'imágenes')
