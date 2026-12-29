"""Genera los dibujos del mapa (outputs/prototipo/art/mapa) a partir del arte que ya hay.

Uso: python work/make-map-art.py
No descarga ni genera nada fuera: recorta, repite sin costuras y dibuja con código.
"""
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

ART = Path(__file__).resolve().parent.parent / 'outputs' / 'prototipo' / 'art'
OUT = ART / 'mapa'
OUT.mkdir(exist_ok=True)
random.seed(7)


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


def mountain(seed):
    """Macizo pintado con la roca de la textura de colinas: ladera iluminada, sombra y nieve."""
    rng = random.Random(seed)
    size = 512
    rock = ImageEnhance.Color(atlas.crop((596, 4, 700, 92)).resize((size, size), Image.BICUBIC)).enhance(0.35)
    rock = rock.filter(ImageFilter.UnsharpMask(3, 90, 2))
    canvas = Image.new('RGBA', (size, size))
    peaks = [(rng.randint(120, 180), rng.randint(150, 200), 190), (rng.randint(330, 400), rng.randint(130, 185), 200),
             (rng.randint(230, 290), rng.randint(40, 80), 250)]
    for px, py, half in peaks:
        base = 478
        ridge = [(px - half, base)]
        for i in range(1, 6):
            t = i / 6
            ridge.append((px - half + half * t + rng.randint(-14, 14), base - (base - py) * t + rng.randint(-16, 16)))
        ridge.append((px, py))
        for i in range(1, 6):
            t = i / 6
            ridge.append((px + half * t + rng.randint(-14, 14), py + (base - py) * t + rng.randint(-16, 16)))
        ridge += [(px + half, base), (px + half * 0.3, base + 20), (px - half * 0.4, base + 14)]
        mask = Image.new('L', (size, size))
        ImageDraw.Draw(mask).polygon(ridge, fill=255)
        crest = [(px, py)]
        x, y = px, py
        while y < base + 30:
            x += rng.randint(-20, 34)
            y += rng.randint(45, 75)
            crest.append((x, y))
        shade = Image.new('L', (size, size))
        ImageDraw.Draw(shade).polygon(crest + [(size, size), (size, py)], fill=255)
        lit = ImageEnhance.Brightness(rock).enhance(1.22)
        dark = Image.blend(ImageEnhance.Brightness(rock).enhance(0.62), Image.new('RGB', rock.size, (52, 62, 92)), 0.28)
        face = Image.composite(dark, lit, shade)
        snow_mask = Image.new('L', (size, size))
        line = py + (base - py) * 0.3
        fringe = [(px - half, py - 40), (px + half, py - 40)]
        for i in range(9, -1, -1):
            fringe.append((px - half * 0.55 + half * 1.1 * i / 9, line + (30 if i % 2 else -16) + rng.randint(-10, 10)))
        ImageDraw.Draw(snow_mask).polygon(fringe, fill=255)
        snow = Image.composite(Image.new('RGB', rock.size, (168, 186, 214)), Image.new('RGB', rock.size, (244, 246, 248)), shade)
        face = Image.composite(Image.blend(snow, face, 0.12), face, snow_mask)
        outline = mask.filter(ImageFilter.MaxFilter(7))
        canvas.paste((40, 36, 34, 255), (0, 0), ImageChops.subtract(outline, mask))
        canvas.paste(face, (0, 0), mask)
    # La base se desvanece sobre el suelo.
    alpha = np.asarray(canvas.getchannel('A'), dtype=np.float32)
    fade = np.clip((500 - np.arange(size)) / 60, 0, 1).reshape(size, 1)
    canvas.putalpha(Image.fromarray((alpha * fade).astype(np.uint8)))
    shadow = Image.new('RGBA', (size, size))
    ImageDraw.Draw(shadow).ellipse((30, 400, 500, 508), fill=(14, 20, 12, 120))
    shadow = shadow.filter(ImageFilter.GaussianBlur(14))
    shadow.alpha_composite(canvas)
    return shadow.resize((192, 192), Image.LANCZOS)


for number, seed in enumerate((3, 11, 29), 1):
    save(mountain(seed), f'montana-{number}')


# --- Cofre y oro suelto, dibujados a cuatro veces su tamaño ---
def shadow_base(size=768):
    image = Image.new('RGBA', (size, size))
    ImageDraw.Draw(image).ellipse((70, 540, 700, 700), fill=(10, 14, 8, 150))
    return image.filter(ImageFilter.GaussianBlur(22))


def gradient(size, top, bottom):
    ramp = np.linspace(0, 1, size[1], dtype=np.float32).reshape(-1, 1, 1)
    rows = np.array(top, np.float32) * (1 - ramp) + np.array(bottom, np.float32) * ramp
    return Image.fromarray(np.repeat(rows, size[0], axis=1).astype(np.uint8), 'RGB')


def fill(image, draw_mask, top, bottom, outline=13):
    mask = Image.new('L', image.size)
    draw_mask(ImageDraw.Draw(mask))
    box = mask.getbbox()
    paint = Image.new('RGB', image.size)
    paint.paste(gradient((box[2] - box[0], box[3] - box[1]), top, bottom), box[:2])
    image.paste((38, 22, 10, 255), (0, 0), mask.filter(ImageFilter.MaxFilter(outline)))
    image.paste(paint, (0, 0), mask)


def coin(image, x, y, r=54):
    fill(image, lambda d: d.ellipse((x - r, y - r * .52, x + r, y + r * .72), fill=255), (176, 122, 30), (120, 78, 16), 9)
    fill(image, lambda d: d.ellipse((x - r, y - r * .72, x + r, y + r * .44), fill=255), (255, 232, 128), (219, 160, 40), 9)
    ImageDraw.Draw(image).arc((x - r * .6, y - r * .48, x + r * .6, y + r * .22), 150, 320, fill=(255, 250, 214, 255), width=9)


def chest():
    image = shadow_base()
    fill(image, lambda d: d.rounded_rectangle((150, 350, 620, 620), 34, fill=255), (158, 94, 42), (88, 46, 18))
    for x, y in ((250, 330), (330, 300), (430, 305), (520, 330), (380, 340), (290, 355), (470, 355)):
        coin(image, x, y, 56)
    fill(image, lambda d: d.chord((140, 130, 630, 470), 180, 360, fill=255), (192, 126, 58), (112, 62, 26))
    fill(image, lambda d: d.rectangle((140, 296, 630, 350), fill=255), (255, 222, 112), (170, 116, 30))
    for x in (212, 522):
        fill(image, lambda d: d.rectangle((x, 170 if x > 300 else 170, x + 46, 612), fill=255), (250, 214, 104), (150, 100, 28))
    draw = ImageDraw.Draw(image)
    for y in (460, 540):
        draw.line((262, y, 512, y), fill=(70, 36, 14, 255), width=9)
    fill(image, lambda d: d.rounded_rectangle((340, 322, 430, 440), 20, fill=255), (255, 236, 140), (184, 128, 34))
    draw.ellipse((370, 355, 400, 385), fill=(52, 30, 12, 255))
    draw.rectangle((378, 378, 392, 412), fill=(52, 30, 12, 255))
    return image.resize((192, 192), Image.LANCZOS)


def pile():
    image = shadow_base()
    for row, count, y in ((0, 5, 590), (1, 4, 530), (2, 3, 470), (3, 2, 410), (4, 1, 352)):
        for i in range(count):
            x = 384 + (i - (count - 1) / 2) * 112 + random.randint(-16, 16)
            coin(image, x, y + random.randint(-12, 12), 70)
    for x, y in ((150, 640), (630, 628), (560, 660)):
        coin(image, x, y, 46)
    draw = ImageDraw.Draw(image)
    for x, y, r in ((250, 300, 44), (560, 380, 30), (420, 240, 24)):
        draw.polygon([(x, y - r), (x + r * .24, y - r * .24), (x + r, y), (x + r * .24, y + r * .24), (x, y + r),
                      (x - r * .24, y + r * .24), (x - r, y), (x - r * .24, y - r * .24)], fill=(255, 250, 220, 255))
    return image.resize((192, 192), Image.LANCZOS)


save(chest(), 'cofre')
save(pile(), 'oro')

# --- Castillos de la escaramuza ---
places = Image.open(ART / 'map-places.webp').convert('RGBA')
third = (places.width // 3, places.height // 3)
human = places.crop((0, 0, *third))
save(human.resize((256, 256), Image.LANCZOS), 'castillo-humano')

# El élfico es provisional: el mismo dibujo con piedra clara y tejados azulados.
hsv = np.asarray(human.convert('RGB').convert('HSV'), dtype=np.int16).copy()
hue, sat = hsv[..., 0], hsv[..., 1]
colored = sat > 70
hue[colored & (hue > 45) & (hue < 120)] = 132          # verdes de tejado y estandarte → azul verdoso
hsv[..., 2] = np.where(~colored, np.minimum(255, hsv[..., 2] * 1.14), hsv[..., 2])
elf = Image.fromarray(hsv.clip(0, 255).astype(np.uint8), 'HSV').convert('RGBA')
elf.putalpha(human.getchannel('A'))
save(elf.resize((256, 256), Image.LANCZOS), 'castillo-elfo')
print('Listo:', ', '.join(sorted(path.name for path in OUT.iterdir())))
