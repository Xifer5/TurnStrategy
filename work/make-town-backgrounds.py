"""Prepara los fondos de la vista panorámica pintados por el autor (outputs/artes2/castillos).

Uso: python work/make-town-backgrounds.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'outputs' / 'artes2' / 'castillos'
ART = ROOT / 'outputs' / 'prototipo' / 'art'

# pueblo: final del nombre del original elegido
BACKGROUNDS = {'enanos': '66ff5fb8'}

for town, suffix in BACKGROUNDS.items():
    image = Image.open(next(SOURCES.glob(f'*{suffix}.jpg'))).convert('RGB')
    image.save(ART / town / 'fondo.webp', 'WEBP', quality=85, method=6)
print('Listo:', len(BACKGROUNDS), 'fondos')
