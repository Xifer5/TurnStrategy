"""Genera la fuente de iconos del juego (outputs/prototipo/iconos.css), sin dependencias.

Cada símbolo que ya usa el juego (⚔, 📖, 🛡...) se dibuja aquí en una rejilla de 24 x 24,
así todos comparten estilo y toman el color del texto. Uso: python work/make-icon-font.py
"""
import base64
import math
import struct
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'outputs' / 'prototipo' / 'iconos.css'


def area(points):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(points, points[1:] + points[:1]))


def P(*xy):  # polígono relleno
    pts = [(xy[i], xy[i + 1]) for i in range(0, len(xy), 2)]
    return pts if area(pts) > 0 else pts[::-1]


def H(shape):  # hueco
    return shape[::-1]


def C(x, y, r, ry=None, n=20):
    ry = r if ry is None else ry
    return P(*[v for i in range(n) for v in (x + r * math.cos(2 * math.pi * i / n), y + ry * math.sin(2 * math.pi * i / n))])


def L(x1, y1, x2, y2, w=2.2):  # trazo
    d = math.hypot(x2 - x1, y2 - y1)
    nx, ny = -(y2 - y1) / d * w / 2, (x2 - x1) / d * w / 2
    return P(x1 + nx, y1 + ny, x2 + nx, y2 + ny, x2 - nx, y2 - ny, x1 - nx, y1 - ny)


def S(x, y, r, inner, points):  # estrella
    return P(*[v for i in range(points * 2) for v in (
        x + (r if i % 2 == 0 else inner) * math.sin(math.pi * i / points),
        y - (r if i % 2 == 0 else inner) * math.cos(math.pi * i / points))])


def ring(x, y, r, w=2.2):
    return [C(x, y, r), H(C(x, y, r - w))]


shield = P(12, 2, 21, 5, 20, 14, 16, 19, 12, 22, 8, 19, 4, 14, 3, 5)
swords = [L(4, 4, 17, 17, 2.6), L(20, 4, 7, 17, 2.6), L(13, 19, 19, 13), L(5, 13, 11, 19), L(17, 17, 21, 21, 2.6), L(7, 17, 3, 21, 2.6)]
hammer = [L(5, 20, 15, 10, 3), P(11, 6, 15, 2, 22, 9, 18, 13)]
book = [P(2, 4, 8, 3, 11, 5, 11, 21, 8, 19, 2, 20), P(22, 4, 16, 3, 13, 5, 13, 21, 16, 19, 22, 20)]
hourglass = [L(5, 3, 19, 3), L(5, 21, 19, 21), P(6, 4, 18, 4, 13, 12, 18, 20, 6, 20, 11, 12)]
leaf = [P(4, 20, 4, 11, 9, 5, 21, 3, 19, 15, 13, 20), L(2, 22, 8, 16)]

ICONS = {
    '⚔': swords,
    '⚒': [L(4, 21, 16, 9, 2.8), L(20, 21, 8, 9, 2.8), P(12, 5, 16, 1, 22, 7, 18, 11), P(2, 7, 8, 1, 12, 5, 6, 11)],
    '🔨': hammer,
    '🪓': [L(5, 21, 17, 6, 2.6), P(13, 4, 18, 2, 22, 8, 20, 13, 17, 9)],
    '🗡': [P(20, 2, 22, 4, 10, 17, 7, 14), L(4, 12, 12, 20), L(8, 16, 3, 21, 2.8)],
    '➤': [P(3, 3, 22, 12, 3, 21, 7, 12)],
    '➶': [L(3, 21, 17, 7), P(12, 3, 21, 3, 21, 12), L(3, 16, 8, 16, 1.6), L(8, 16, 8, 21, 1.6)],
    '🏹': [P(4, 3, 14, 6, 18, 12, 14, 18, 4, 21, 12, 16, 14, 12, 12, 8), L(5, 4, 5, 20, 1.2), L(3, 12, 22, 12, 1.8), P(19, 8, 23, 12, 19, 16)],
    '✦': [S(12, 12, 11, 3.4, 4)],
    '✧': [S(12, 12, 11, 3.8, 4), H(S(12, 12, 5.5, 1.8, 4))],
    '★': [S(12, 13, 11, 4.6, 5)],
    '✹': [S(12, 12, 11, 6, 8)],
    '✺': [S(12, 12, 11, 7.5, 12)],
    '⚑': [L(5, 2, 5, 22), P(6, 3, 20, 5, 16, 9, 20, 13, 6, 14)],
    '✚': [P(9, 3, 15, 3, 15, 9, 21, 9, 21, 15, 15, 15, 15, 21, 9, 21, 9, 15, 3, 15, 3, 9, 9, 9)],
    '🛡': [shield, H(P(12, 5, 18, 7, 17.4, 13, 12, 19, 6.6, 13, 6, 7)), P(12, 7, 16, 8.4, 15.6, 12.6, 12, 16.6)],
    '⛊': [shield],
    '⛨': [shield, H(P(10.5, 6, 13.5, 6, 13.5, 9.5, 17, 9.5, 17, 12.5, 13.5, 12.5, 13.5, 18, 10.5, 18, 10.5, 12.5, 7, 12.5, 7, 9.5, 10.5, 9.5))],
    '📖': book,
    '📚': [P(3, 4, 8, 4, 8, 21, 3, 21), P(10, 6, 14, 6, 14, 21, 10, 21), P(15, 6, 19, 5, 23, 20, 19, 21)],
    '📜': [P(6, 3, 19, 3, 19, 18, 6, 18), H(L(9, 8, 16, 8, 1.4)), H(L(9, 12, 16, 12, 1.4)), C(6, 5, 3), C(18, 19, 3), P(6, 18, 18, 16, 18, 22, 6, 22)],
    '🗺': [P(2, 5, 8, 3, 8, 19, 2, 21), P(9, 3, 15, 5, 15, 21, 9, 19), P(16, 5, 22, 3, 22, 19, 16, 21)],
    '🔥': [P(12, 2, 16, 8, 19, 9, 20, 15, 17, 21, 12, 22, 7, 21, 4, 15, 6, 9, 9, 12), H(P(12, 12, 15, 17, 13.5, 20, 10.5, 20, 9, 17))],
    '🔊': [P(3, 9, 7, 9, 13, 4, 13, 20, 7, 15, 3, 15), L(16, 8, 18, 12), L(18, 12, 16, 16), L(19, 5, 22, 12), L(22, 12, 19, 19)],
    '🔇': [P(3, 9, 7, 9, 13, 4, 13, 20, 7, 15, 3, 15), L(16, 9, 22, 15), L(22, 9, 16, 15)],
    '💍': ring(12, 15, 7, 2.8) + [P(12, 1, 16, 5, 12, 9, 8, 5)],
    '🌿': [L(5, 22, 16, 6, 1.8), C(8, 11, 4, 2.6), C(16, 14, 4, 2.6), C(17, 5, 3.6, 2.8)],
    '🍃': leaf,
    '♧': [P(3, 8, 17, 5, 18, 15, 4, 18), C(18, 10, 4, 5), H(ring(18, 10, 2.6, 1)[0]), C(18, 10, 1.4), C(3.6, 13, 2.6, 5)],
    '▰': [P(3, 17, 6, 9, 12, 5, 18, 8, 22, 15, 19, 20, 7, 21), H(L(12, 6, 11, 13, 1.2)), H(L(11, 13, 19, 16, 1.2))],
    '◈': [P(12, 1, 23, 12, 12, 23, 1, 12), H(P(12, 5, 19, 12, 12, 19, 5, 12)), P(12, 8, 16, 12, 12, 16, 8, 12)],
    '💎': [P(6, 4, 18, 4, 22, 10, 12, 22, 2, 10), H(L(3, 10, 21, 10, 1.2))],
    '♣': [C(12, 7, 5), C(7, 14, 5), C(17, 14, 5), P(11, 14, 13, 14, 15, 22, 9, 22)],
    '✣': [C(12, 5.5, 4), C(12, 18.5, 4), C(5.5, 12, 4), C(18.5, 12, 4), C(12, 12, 3)],
    '♞': [P(6, 22, 8, 15, 12, 11, 7, 13, 3, 11, 9, 4, 12, 2, 13, 5, 18, 8, 20, 14, 19, 22)],
    '🥾': [P(7, 3, 15, 3, 14, 13, 21, 16, 22, 21, 6, 21), H(L(8, 17, 21, 19, 1))],
    '👣': [C(8, 8, 3.4, 5), C(8, 16, 2.4), C(16, 12, 3.4, 5), C(16, 20, 2.4)],
    '◎': ring(12, 12, 11) + ring(12, 12, 6) + [C(12, 12, 2)],
    '⇄': [L(4, 8, 18, 8), P(16, 3, 23, 8, 16, 13), L(6, 17, 20, 17), P(8, 12, 1, 17, 8, 22)],
    '🪄': [L(3, 21, 14, 10, 2.8), S(17, 7, 6, 2.2, 4), S(7, 6, 3, 1.1, 4)],
    '🔒': [C(12, 8, 6), H(C(12, 8, 3.6)), P(4, 10, 20, 10, 20, 22, 4, 22), H(C(12, 15, 2)), H(P(11, 15, 13, 15, 13, 19, 11, 19))],
    '⧖': hourglass,
    '⌛': hourglass,
    '☠': [C(12, 10, 9, 8), P(7, 14, 17, 14, 16, 21, 8, 21), H(C(8.5, 10, 2.6)), H(C(15.5, 10, 2.6)), H(P(12, 13, 13.5, 16, 10.5, 16))],
    '⚡': [P(13, 1, 4, 13, 11, 13, 9, 23, 20, 9, 13, 9)],
    '⛰': [P(1, 21, 9, 6, 13, 13, 16, 9, 23, 21)],
    '❄': [L(12, 2, 12, 22, 2), L(3.3, 7, 20.7, 17, 2), L(3.3, 17, 20.7, 7, 2)] + ring(12, 12, 5, 1.6),
    '♆': [L(12, 4, 12, 22), L(5, 6, 5, 11), L(5, 11, 19, 11), L(19, 11, 19, 6), P(12, 1, 15, 6, 9, 6), P(5, 2, 8, 7, 2, 7), P(19, 2, 22, 7, 16, 7), L(8, 18, 16, 18)],
    '🕊': [P(2, 14, 8, 12, 9, 3, 15, 11, 18, 8, 23, 9, 19, 12, 17, 18, 10, 19, 4, 22, 7, 16)],
    '👁': [P(1, 12, 6, 6, 12, 4, 18, 6, 23, 12, 18, 18, 12, 20, 6, 18), H(C(12, 12, 5.5)), C(12, 12, 3)],
    '🥋': [P(7, 3, 10, 3, 12, 7, 14, 3, 17, 3, 23, 8, 20, 12, 18, 11, 19, 22, 5, 22, 6, 11, 4, 12, 1, 8), H(L(6, 16, 18, 16, 1.6))],
    '⛑': [P(3, 14, 4, 8, 8, 4, 12, 3, 16, 4, 20, 8, 21, 14, 21, 21, 15, 21, 14, 14, 10, 14, 9, 21, 3, 21)],
    '🧤': [P(6, 10, 6, 4, 9, 3, 10, 9, 10, 2, 13, 2, 14, 9, 15, 3, 18, 4, 18, 11, 21, 9, 23, 11, 17, 18, 17, 22, 7, 22)],
    '☰': [L(3, 6, 21, 6, 2.6), L(3, 12, 21, 12, 2.6), L(3, 18, 21, 18, 2.6)],
    '☼': ring(12, 12, 5.5) + [L(12 + 7.5 * math.cos(i * math.pi / 4), 12 + 7.5 * math.sin(i * math.pi / 4), 12 + 11 * math.cos(i * math.pi / 4), 12 + 11 * math.sin(i * math.pi / 4), 2) for i in range(8)],
    '☾': [P(15, 2, 8, 4, 4, 9, 4, 15, 8, 20, 15, 22, 21, 18, 14, 18, 10, 14, 10, 9, 12, 5)],
    '✂': ring(6, 7, 4) + ring(6, 17, 4) + [L(9, 9, 22, 18), L(9, 15, 22, 6)],
    '⚙': [S(12, 12, 11.5, 8.5, 8), C(12, 12, 8.6), H(C(12, 12, 3.6))],
}


def glyph(contours):
    pts = [[(round(x * 40 + 20), round(800 - y * 40)) for x, y in contour] for contour in contours]
    if not pts:
        return b'', (0, 0, 0, 0), 0
    xs, ys = [x for c in pts for x, _ in c], [y for c in pts for _, y in c]
    box = (min(xs), min(ys), max(xs), max(ys))
    data = struct.pack('>hhhhh', len(pts), *box)
    end = -1
    for contour in pts:
        end += len(contour)
        data += struct.pack('>H', end)
    data += struct.pack('>H', 0)
    flat = [p for c in pts for p in c]
    data += bytes([1]) * len(flat)
    for axis in (0, 1):
        last = 0
        for point in flat:
            data += struct.pack('>h', point[axis] - last)
            last = point[axis]
    data += b'\0' * (-len(data) % 4)
    return data, box, len(flat)


def font():
    chars = sorted(ICONS, key=ord)
    glyphs = [glyph([])] + [glyph(ICONS[c]) for c in chars]
    count = len(glyphs)
    glyf, loca = b'', [0]
    for data, _, _ in glyphs:
        glyf += data
        loca.append(len(glyf))
    codes = [(ord(c), i + 1) for i, c in enumerate(chars)]
    bmp = [(c, g) for c, g in codes if c <= 0xFFFF] + [(0xFFFF, 0)]
    n = len(bmp)
    power = 2 ** int(math.log2(n))
    sub4 = struct.pack('>HHHHHHH', 4, 16 + 8 * n, 0, n * 2, power * 2, int(math.log2(power)), (n - power) * 2)
    sub4 += b''.join(struct.pack('>H', c) for c, _ in bmp) + b'\0\0'
    sub4 += b''.join(struct.pack('>H', c) for c, _ in bmp)
    sub4 += b''.join(struct.pack('>H', (g - c) % 65536) for c, g in bmp)
    sub4 += b'\0\0' * n
    sub12 = struct.pack('>HHIII', 12, 0, 16 + 12 * len(codes), 0, len(codes))
    sub12 += b''.join(struct.pack('>III', c, c, g) for c, g in codes)
    cmap = struct.pack('>HHHHIHHI', 0, 2, 3, 1, 20, 3, 10, 20 + len(sub4)) + sub4 + sub12
    name_records, strings = [], b''
    for name_id, text in ((1, 'Cenizas Iconos'), (2, 'Regular'), (3, 'CenizasIconos'), (4, 'Cenizas Iconos'), (5, 'Version 1.0'), (6, 'CenizasIconos')):
        encoded = text.encode('utf-16-be')
        name_records.append(struct.pack('>HHHHHH', 3, 1, 0x409, name_id, len(encoded), len(strings)))
        strings += encoded
    name = struct.pack('>HHH', 0, len(name_records), 6 + 12 * len(name_records)) + b''.join(name_records) + strings
    max_points = max(p for _, _, p in glyphs)
    max_contours = max(len(ICONS[c]) for c in chars)
    tables = {
        'OS/2': struct.pack('>HhHHHhhhhhhhhhhh10s4I4sHHHhhhHH', 3, 1000, 400, 5, 0, 650, 700, 0, 140, 650, 700, 0, 480, 50, 260, 0, bytes(10),
                            0, 0, 0, 0, b'NONE', 0x40, min(min(c for c, _ in codes), 0xFFFF), 0xFFFF, 800, -200, 0, 800, 200)
        + struct.pack('>IIhhHHH', 0, 0, 500, 700, 0, 32, 1),
        'cmap': cmap, 'glyf': glyf,
        'head': struct.pack('>IIIIHHqqhhhhHHhhh', 0x10000, 0x10000, 0, 0x5F0F3CF5, 0x000B, 1000, 0, 0, 0, -200, 1000, 800, 0, 8, 2, 1, 0),
        'hhea': struct.pack('>IhhhHhhhhhhhhhhhH', 0x10000, 800, -200, 0, 1000, 0, 0, 1000, 1, 0, 0, 0, 0, 0, 0, 0, count),
        'hmtx': b''.join(struct.pack('>Hh', 1000, box[0]) for _, box, _ in glyphs),
        'loca': b''.join(struct.pack('>I', offset) for offset in loca),
        'maxp': struct.pack('>IHHHHHHHHHHHHHH', 0x10000, count, max_points, max_contours, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0),
        'name': name,
        'post': struct.pack('>IIhhIIIII', 0x30000, 0, -100, 50, 0, 0, 0, 0, 0),
    }

    def checksum(data):
        data += b'\0' * (-len(data) % 4)
        return sum(struct.unpack(f'>{len(data) // 4}I', data)) & 0xFFFFFFFF

    total = len(tables)
    power = 2 ** int(math.log2(total))
    header = struct.pack('>IHHHH', 0x10000, total, power * 16, int(math.log2(power)), (total - power) * 16)
    offset, records, body = 12 + 16 * total, b'', b''
    for tag in sorted(tables):
        data = tables[tag]
        records += struct.pack('>4sIII', tag.encode(), checksum(data), offset, len(data))
        padded = data + b'\0' * (-len(data) % 4)
        body += padded
        offset += len(padded)
    out = bytearray(header + records + body)
    head_at = 12 + 16 * total + sum(len(tables[t]) + (-len(tables[t]) % 4) for t in sorted(tables) if t < 'head')
    struct.pack_into('>I', out, head_at + 8, (0xB1B0AFBA - checksum(bytes(out))) & 0xFFFFFFFF)
    return bytes(out)


data = font()
# Va incrustada: abriendo el juego como archivo, el navegador no deja cargar fuentes sueltas.
OUT.write_text("/* Generado por work/make-icon-font.py. No editar a mano. */\n"
               "@font-face { font-family: 'Cenizas Iconos'; src: url(data:font/ttf;base64,"
               f"{base64.b64encode(data).decode()}) format('truetype'); }}\n", encoding='utf-8')
print(len(ICONS), 'iconos,', len(data), 'bytes')
