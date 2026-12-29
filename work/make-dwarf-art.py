"""Dibujos PROVISIONALES de los enanos (hasta que el autor pinte los suyos).

Uso: python work/make-dwarf-art.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'outputs' / 'prototipo' / 'art' / 'enanos'
OUT.mkdir(exist_ok=True)
INK, SKIN, BEARD, STEEL, GOLD, BLUE = '#1c1712', '#d9a47a', '#b4632c', '#9aa4ae', '#d8b04a', '#355b7d'


def svg(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><g stroke="{INK}" stroke-width="3" stroke-linejoin="round">{body}</g></svg>'


def dwarf(extra='', behind=''):
    return svg(f'{behind}<path d="M42 122v-16h14v16zM72 122v-16h14v16z" fill="#4a3526"/>'
               f'<path d="M36 108 40 66h48l4 42z" fill="{BLUE}"/><circle cx="64" cy="46" r="17" fill="{SKIN}"/>'
               f'<path d="M45 48q19 12 38 0l-6 36-13 10-13-10z" fill="{BEARD}"/>'
               f'<path d="M44 40q2-24 20-24t20 24z" fill="{STEEL}"/><path d="M60 14h8v26h-8z" fill="{GOLD}"/>{extra}')


ART = {
    'dwarfWarriors': dwarf(f'<path d="M98 116V44" fill="none" stroke-width="7"/><path d="M98 44q22 6 16 30l-16-10z" fill="{STEEL}"/>'),
    'dwarfCrossbows': dwarf(f'<path d="M20 76h70M24 58q-16 18 0 38" fill="none" stroke-width="6"/>'),
    'dwarfShields': dwarf(f'<path d="M14 58h36v44l-18 16-18-16z" fill="{STEEL}"/><circle cx="32" cy="82" r="8" fill="{GOLD}"/>'),
    'dwarfRiders': dwarf(behind='<path d="M12 110q-6-34 34-34h44l28-18 2 32-18 12v20h-12v-14H46v14H34v-14z" fill="#8a7a66"/><path d="M112 66q14-14 2-24" fill="none" stroke-width="6"/>'),
    'dwarfCannon': svg(f'<path d="M24 82 104 40l12 22-78 42z" fill="#5d6670"/><circle cx="48" cy="102" r="22" fill="#7a5a38"/><circle cx="48" cy="102" r="7" fill="{GOLD}"/>'),
    'dwarfGolem': svg(f'<path d="M30 122v-30h22v30zM76 122v-30h22v30zM26 94l4-52h68l4 52zM6 46h24v44H8zM98 46h24l-2 44H98zM46 14h36v28H46z" fill="#8d8f93"/>'
                      f'<path d="M52 24h8v7h-8zM68 24h8v7h-8z" fill="#8fe0ff"/><path d="m52 56 12 22 12-22" fill="none" stroke="#8fe0ff"/>'),
    'castillo': svg(f'<path d="M4 120 34 30l18 34 14-52 20 50 12-30 26 88z" fill="#70757c"/><path d="M36 120V76h16v10h8V76h16v10h8V76h16v44z" fill="#9aa4ae"/>'
                    f'<path d="M56 120v-18q8-14 20 0v18z" fill="#3a2a1c"/><path d="M58 30h16v8H58z" fill="{GOLD}"/>'),
    'edificio': svg(f'<path d="M14 120V62l50-38 50 38v58z" fill="#8d8f93"/><path d="M8 66 64 22l56 44" fill="none" stroke-width="9"/>'
                    f'<path d="M48 120V88q16-20 32 0v32z" fill="#3a2a1c"/><path d="M26 76h14v14H26zM90 76h14v14H90z" fill="{GOLD}"/>'),
}
for name, text in ART.items():
    (OUT / f'{name}.svg').write_text(text, encoding='utf-8')
print('Listo:', len(ART), 'dibujos')
