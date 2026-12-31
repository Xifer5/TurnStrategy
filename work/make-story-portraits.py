"""Prepara los retratos de la historia pintados por el autor (outputs/artes2/castillos/retratos).

Uso: python work/make-story-portraits.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'castillos' / 'retratos'
OUT = ROOT / 'outputs' / 'prototipo' / 'art' / 'retratos'

# nombre en el juego: final del nombre del original elegido
PORTRAITS = {
    'rodan': 'ffa9c68e', 'harlok': '375740da', 'torm': '3964ef48', 'dorin': 'b283c756', 'ghazza': '60e31df0',
    'capataz': 'cdfd4853', 'carcelera': '4664ac81', 'general': 'afccb6d6',
}

for name, suffix in PORTRAITS.items():
    image = Image.open(next(SOURCES.glob(f'*{suffix}.jpg'))).convert('RGB').resize((320, 320), Image.LANCZOS)
    image.save(OUT / f'{name}.webp', 'WEBP', quality=88, method=6)
print('Listo:', len(PORTRAITS), 'retratos')
