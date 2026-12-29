"""Prepara los retratos pintados por el autor (outputs/artes2/elfos/retratos).

Uso: python work/make-portraits.py
"""
from pathlib import Path

from PIL import Image

OUTPUTS = Path(__file__).resolve().parent.parent / 'outputs'
SOURCES = OUTPUTS / 'artes2' / 'elfos' / 'retratos'
OUT = OUTPUTS / 'prototipo' / 'art' / 'retratos'

# nombre de archivo en el juego: final del nombre del original elegido
PORTRAITS = {
    'consejero': '2aa7f627', 'ilvane': '2c58d65b', 'maestro': 'b5f404f2', 'druida': 'ba966a1a',
    'hydro': '2e0fb0ad', 'elen': '2027d9ea', 'ozag': '889756f9', 'nhazir': 'a18551c3', 'rey': '03b6a784',
    'torvel': '896463fa', 'nerys': '2394b3e9', 'aelar': '7cad51d9', 'archivista': '8bf875b4',
    'vecina': '059b54ad', 'disidente': '04a841d4', 'urzag': '394d3aeb', 'aldemar': '4d575f94',
    'saelin': '7aebcafe',
}

for name, suffix in PORTRAITS.items():
    matches = list(SOURCES.glob(f'*{suffix}.jpg'))
    if not matches:
        print(f'Falta el original de {name} (*{suffix}.jpg).')
        continue
    image = Image.open(matches[0]).convert('RGB').resize((320, 320), Image.LANCZOS)
    image.save(OUT / f'{name}.webp', 'WEBP', quality=88, method=6)
print('Listo:', len(PORTRAITS), 'retratos')
