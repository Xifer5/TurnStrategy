"""Prepara los retratos de jefes demonios y de la horda pintados por el autor.

Uso: python work/make-boss-portraits.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'elfos' / 'dwarf' / 'retratos'
ART = ROOT / 'outputs' / 'prototipo' / 'art' / 'retratos'

# nombre en el juego: final del nombre del original elegido (había dos versiones de cada uno)
PORTRAITS = {
    'general': 'd2c5c778', 'carcelera': '367e2ca6', 'capataz': '1dd343f7',
    'vorga': '3a267778', 'rogin': '0781e303', 'odrik': '63c9da3c', 'velda': '91d561e0',
    'durna': '2ee2117d', 'brinna': 'e9b88bf6', 'alda': '31d40264',
}

for name, suffix in PORTRAITS.items():
    image = Image.open(next(SOURCES.glob(f'*{suffix}.jpg'))).convert('RGB').resize((320, 320), Image.LANCZOS)
    image.save(ART / f'{name}.webp', 'WEBP', quality=88, method=6)
print('Listo:', len(PORTRAITS), 'retratos')
