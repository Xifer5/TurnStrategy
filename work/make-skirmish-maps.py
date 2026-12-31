# Genera outputs/prototipo/maps/escaramuzas.js: terreno por manchas, caminos entre castillos y piezas.
import json, random

def build(name, desc, w, h, seed, mine, foe, castles, extra, blobs, barrier=None):
    rng = random.Random(seed)
    g = [['.'] * w for _ in range(h)]
    for x in range(w): g[0][x] = g[h-1][x] = 'M'
    for y in range(h): g[y][0] = g[y][w-1] = 'M'
    for letter, count, size in blobs:
        for _ in range(count):
            x, y = rng.randrange(2, w-2), rng.randrange(2, h-2)
            for _ in range(size):
                g[y][x] = letter
                dx, dy = rng.choice([(1,0),(-1,0),(0,1),(0,-1)])
                x, y = min(w-2, max(1, x+dx)), min(h-2, max(1, y+dy))
    if barrier:  # una franja que solo se cruza por los caminos
        letter, col = barrier
        for y in range(1, h-1):
            off = rng.choice([0, 0, 1])
            g[y][col+off] = g[y][col+off+1] = letter
    def road(a, b):
        x, y = a
        while x != b[0]:
            g[y][x] = '='; x += 1 if b[0] > x else -1
        while y != b[1]:
            g[y][x] = '='; y += 1 if b[1] > y else -1
        g[y][x] = '='
    at = [c[0] for c in castles]
    hub = (w//2, h//2)
    for c in at: road(c, hub)
    road(at[0], at[1])
    pieces = []
    for pos, faction, owner, strength, title in castles:
        p = {'tipo': 'castillo', 'en': list(pos), 'faccion': faction, 'nombre': title}
        if owner: p['dueno'] = owner
        if strength: p['fuerza'] = strength
        pieces.append(p)
    used = {tuple(c) for c in at}
    for pos, piece in extra:
        x, y = pos
        # la casilla libre más cercana
        spot = min(((i, j) for j in range(1, h-1) for i in range(1, w-1) if (i, j) not in used and g[j][i] not in '~M'), key=lambda c: (abs(c[0]-x)+abs(c[1]-y), c))
        used.add(spot)
        pieces.append({**piece, 'en': list(spot)})
    # cada pieza queda unida al resto
    def reach():
        seen = {at[0]}; todo = [at[0]]
        for cx, cy in todo:
            for n in ((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
                if n not in seen and g[n[1]][n[0]] not in '~M': seen.add(n); todo.append(n)
        return seen
    for p in pieces:
        if tuple(p['en']) not in reach(): road(tuple(p['en']), hub)
    return {'formato': 1, 'nombre': name, 'descripcion': desc, 'ancho': w, 'alto': h, 'terreno': [''.join(r) for r in g],
        'jugadores': [{'id': 'j1', 'faccion': mine, 'control': 'persona', 'heroeEn': list(at[0])}, {'id': 'j2', 'faccion': foe, 'control': 'maquina', 'heroeEn': list(at[1])}],
        'piezas': pieces, 'victoria': {'tipo': 'castillos'}}

def mine_(r, n): return {'tipo': 'mina', 'recurso': r, 'nombre': n}
def guard(f, s, n): return {'tipo': 'guardian', 'faccion': f, 'fuerza': s, 'nombre': n}
def chest(o, n): return {'tipo': 'cofre', 'oro': o, 'nombre': n}
def pile(r, c, n): return {'tipo': 'recurso', 'recurso': r, 'cantidad': c, 'nombre': n}
def place(c, n): return {'tipo': 'lugar', 'clase': c, 'nombre': n}

def standard(w, h, a, b, guards):
    """Minas y servicios cerca de cada salida, y guardianes y tesoros hacia el centro."""
    out = []
    for (x, y), side in ((a, 1), (b, -1)):
        out += [((x+3*side, y-3), mine_('oro', 'Mina de oro')), ((x+2*side, y+3), mine_('madera', 'Serrería')),
                ((x+5*side, y+2), mine_('piedra', 'Cantera')), ((x+2*side, y-2), place('house', 'Casa de la aldea')),
                ((x+4*side, y+4), pile('madera', 6, 'Leña apilada')), ((x+6*side, y-4), chest(600, 'Cofre olvidado'))]
    cx, cy = w//2, h//2
    out += [((cx, cy), place('market', 'Mercado del cruce')), ((cx, cy-3), place('spring', 'Manantial antiguo')),
            ((cx-2, cy+2), place('guardpost', 'Vigía del cruce')), ((cx+3, cy-4), mine_('esencia', 'Cristales')),
            ((cx-3, cy+4), mine_('oro', 'Mina del centro')), ((cx+2, cy+3), chest(900, 'Cofre del cruce'))]
    for n, (f, s, title) in enumerate(guards):
        spots = [(cx-4, cy), (cx+4, cy), (cx+3, cy+4), (cx-3, cy-4), (cx, cy+5), (cx+1, cy-5)]
        out.append((spots[n], guard(f, s, title)))
    return out

maps = []
w, h = 28, 18
maps.append(build('La corona de piedra', 'Los enanos defienden sus galerías y la horda baja de las colinas. En medio, tres castillos sin señor esperan al primero que llegue.', w, h, 3,
    'enano', 'orco', [((3,9), 'enano', 'j1', None, 'Puerta Granito'), ((24,8), 'orco', 'j2', 'fuerte', 'Colmillo Rojo'), ((13,2), 'humano', None, 'media', 'Torreón del Alto'), ((14,15), 'demonio', None, 'fuerte', 'Sima Negra'), ((7,3), 'enano', None, 'debil', 'Fragua Vieja')],
    standard(w, h, (3,9), (24,8), [('orco','media','Saqueadores'), ('enano','debil','Desertores'), ('demonio','media','Cosas del pozo'), ('humano','debil','Salteadores')]),
    [('H', 9, 14), ('F', 6, 10), ('M', 7, 8)]))
maps.append(build('El bosque que arde', 'Algo abrió una grieta al este del bosque élfico. Lo que sale de ella no negocia.', w, h, 11,
    'elfo', 'demonio', [((3,8), 'elfo', 'j1', None, 'Claro de Plata'), ((24,9), 'demonio', 'j2', 'fuerte', 'La Grieta'), ((9,15), 'elfo', None, 'debil', 'Atalaya Verde'), ((18,2), 'enano', None, 'media', 'Paso de Hierro'), ((12,3), 'orco', None, 'media', 'Campamento Gris')],
    standard(w, h, (3,8), (24,9), [('demonio','debil','Avanzada'), ('demonio','media','Jauría'), ('orco','debil','Rezagados'), ('elfo','media','Arqueros sin capitán')]),
    [('F', 16, 14), ('S', 4, 9), ('~', 3, 10), ('H', 3, 8)]))
maps.append(build('El vado de los clanes', 'Un río parte el valle. Los clanes orcos quieren el bosque y los elfos quieren que se vayan.', 28, 18, 21,
    'orco', 'elfo', [((3,5), 'orco', 'j1', None, 'Fuerte Ceniza'), ((24,12), 'elfo', 'j2', 'fuerte', 'Ramas Altas'), ((4,14), 'orco', None, 'debil', 'Corral Viejo'), ((23,3), 'humano', None, 'media', 'Molino Fuerte'), ((19,14), 'enano', None, 'media', 'Cueva del Río')],
    standard(28, 18, (3,5), (24,12), [('elfo','debil','Centinelas'), ('orco','media','Clan sin jefe'), ('humano','media','Mercenarios'), ('elfo','media','Guardia del vado')]),
    [('F', 9, 12), ('H', 4, 9), ('S', 3, 7)], barrier=('~', 13)))
maps.append(build('La marcha del abismo', 'Esta vez mandas tú a los demonios. El reino humano tiene murallas, mercados y mucho miedo.', 28, 18, 31,
    'demonio', 'humano', [((3,9), 'demonio', 'j1', None, 'Boca del Abismo'), ((24,8), 'humano', 'j2', 'fuerte', 'Ciudad Blanca'), ((12,15), 'demonio', None, 'debil', 'Forja Hundida'), ((15,2), 'elfo', None, 'media', 'Jardín Callado'), ((19,14), 'orco', None, 'media', 'Huesos Rotos')],
    standard(28, 18, (3,9), (24,8), [('humano','debil','Milicia'), ('humano','media','Lanceros del camino'), ('orco','media','Carroñeros'), ('demonio','media','Desatados')]),
    [('S', 6, 10), ('M', 8, 9), ('~', 3, 9), ('F', 5, 10)]))
w, h = 36, 24
maps.append(build('Las cinco coronas', 'Cinco pueblos y ocho castillos en el mapa grande. Solo quien los reúna podrá frenar al señor del abismo.', w, h, 41,
    'humano', 'demonio', [((3,12), 'humano', 'j1', None, 'Villa Real'), ((32,11), 'demonio', 'j2', 'muy-fuerte', 'Trono de Ceniza'), ((10,3), 'elfo', None, 'fuerte', 'Bosque del Norte'), ((10,20), 'enano', None, 'fuerte', 'Salón de la Montaña'), ((18,4), 'orco', None, 'media', 'Estandarte Roto'), ((18,19), 'humano', None, 'media', 'Puerto del Sur'), ((27,3), 'enano', None, 'media', 'Mina Perdida'), ((27,20), 'elfo', None, 'media', 'Ruinas Blancas')],
    standard(w, h, (3,12), (32,11), [('orco','media','Horda errante'), ('demonio','fuerte','Vanguardia'), ('demonio','media','Sabuesos'), ('humano','media','Compañía libre'), ('enano','media','Guardia del túnel'), ('elfo','media','Exiliados')])
    + [((15,11), place('spring','Manantial del oeste')), ((22,12), place('market','Feria del este')), ((8,9), mine_('oro','Mina real')), ((28,15), mine_('oro','Mina de brasa'))],
    [('F', 14, 16), ('H', 10, 14), ('M', 12, 10), ('~', 5, 14), ('S', 5, 9)]))

with open('outputs/prototipo/maps/escaramuzas.js', 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Escaramuzas del juego. Generado por work/make-skirmish-maps.py: se cambia allí.\n')
    f.write('const SKIRMISH_MAPS = [\n  SKIRMISH_ONE_DATA,\n' + ',\n'.join('  ' + json.dumps(m, ensure_ascii=False, separators=(',', ':')) for m in maps) + '\n];\n')
