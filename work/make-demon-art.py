# Dibujos PROVISIONALES de los demonios y su fortaleza (SVG propios), hasta que haya pinturas.
import pathlib
out = pathlib.Path(__file__).resolve().parent.parent / 'outputs/prototipo/art/demonios'
EYE = '#ffc04a'

def svg(body):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
            '<g stroke="#1b0705" stroke-width="2.5" stroke-linejoin="round">' + body + '</g></svg>')
def path(d, fill): return f'<path d="{d}" fill="{fill}"/>'
def eyes(x, y, gap, r=2.6):
    return ''.join(f'<circle cx="{x+i*gap}" cy="{y}" r="{r}" fill="{EYE}" stroke="none"/>' for i in (0, 1))

art = {
  # Pequeño, con cuernos, lanza brasas.
  'diablillo': path('M36 92L42 72L34 62L40 44L60 44L66 62L58 72L64 92L54 92L50 78L46 92Z', '#a8341f')
    + path('M38 44C32 30 36 22 50 22C64 22 68 30 62 44Z', '#c2462a') + path('M39 28L28 10L45 23Z', '#3a1610') + path('M61 28L72 10L55 23Z', '#3a1610')
    + eyes(44, 33, 12) + '<circle cx="78" cy="52" r="9" fill="#ff8a2a"/>' + path('M63 52L74 54L62 60Z', '#c2462a'),
  # Ancho y pesado, con maza.
  'bruto': path('M22 94L28 66L14 56L22 34L40 28L62 28L80 36L88 58L74 66L80 94L62 94L52 74L42 94Z', '#6e2a20')
    + path('M38 30C36 14 66 14 64 30L58 40L44 40Z', '#8c3626') + path('M39 22C26 20 22 10 24 4C30 12 36 14 44 16Z', '#d8c7a0')
    + path('M63 22C76 20 80 10 78 4C72 12 66 14 58 16Z', '#d8c7a0') + eyes(46, 27, 11)
    + path('M82 52L90 90L96 88L88 50Z', '#4a3322') + '<circle cx="93" cy="90" r="8" fill="#55504c"/>',
  # Bestia baja y rápida.
  'sabueso': path('M8 56L22 44L46 40L62 44L68 30L76 40L84 28L86 46L96 56L94 66L76 66L68 60L66 88L58 88L56 68L38 68L30 88L22 88L26 66L14 62L4 70Z', '#7c2a1c')
    + path('M26 44L30 30L36 42L42 26L48 40L54 28L60 42Z', '#2a100b') + eyes(78, 50, 9, 2.4) + path('M80 62L84 70L88 63L92 70L94 63Z', '#e8dcc0'),
  # Alas abiertas.
  'alado': path('M48 40L30 16L4 22L14 34L6 46L20 46L18 62L32 54L44 62Z', '#4b1b2a') + path('M52 40L70 16L96 22L86 34L94 46L80 46L82 62L68 54L56 62Z', '#4b1b2a')
    + path('M40 40L60 40L62 70L56 72L60 92L52 92L50 76L48 92L40 92L44 72L38 70Z', '#8f2d22')
    + path('M40 40C38 24 62 24 60 40Z', '#a63a28') + path('M41 30L34 14L48 27Z', '#d8c7a0') + path('M59 30L66 14L52 27Z', '#d8c7a0') + eyes(45, 33, 10),
  # General de segundo rango: armadura, corona de cuernos y espada.
  'general': path('M50 30L18 44L10 92L30 84L34 94L50 86L66 94L70 84L90 92L82 44Z', '#2b0f14')
    + path('M32 92L36 66L26 52L34 38L66 38L74 52L64 66L68 92L56 92L50 74L44 92Z', '#3d3b45')
    + path('M38 40L50 58L62 40Z', '#9c2b1e') + path('M38 34C36 18 64 18 62 34L56 42L44 42Z', '#a5402c')
    + path('M40 24L26 6L44 18L50 2L56 18L74 6L60 24Z', '#c9a24a') + eyes(45, 30, 10)
    + path('M80 14L86 14L86 70L83 78L80 70Z', '#c7ccd1') + path('M72 70L94 70L94 76L72 76Z', '#7a5a2a'),
  'fortaleza': path('M8 92L12 46L20 50L18 24L26 34L30 14L36 36L40 44L44 28L50 6L56 28L60 44L64 36L70 14L74 34L82 24L80 50L88 46L92 92Z', '#3a1c1c')
    + path('M12 92L22 70L34 76L50 66L66 76L78 70L88 92Z', '#241012') + path('M40 92L40 74C40 62 60 62 60 74L60 92Z', '#ff7a1f')
    + ''.join(f'<rect x="{x}" y="{y}" width="5" height="9" fill="{EYE}" stroke="none"/>' for x, y in [(22,56),(73,56),(47,42),(32,62),(63,62)]),
}
out.mkdir(parents=True, exist_ok=True)
for name, body in art.items():
    (out / f'{name}.svg').write_text(svg(body), encoding='utf-8')
print(len(art), 'dibujos')
