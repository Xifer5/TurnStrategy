// Formato de mapa (etapa 1 del editor, outputs/diseno-editor-de-mapas.md).
// Un mapa es solo datos: aquí se revisa y se convierte en lo que usa el juego. Nada del archivo se ejecuta.
const MapFormat = (() => {
  const VERSION = 1;
  const TERRAIN = { '.': 'plains', '=': 'road', F: 'forest', H: 'hill', S: 'marsh', '~': 'water', M: 'mountain' };
  const BLOCKED = ['~', 'M'];
  const RESOURCES = { oro: 'gold', madera: 'wood', piedra: 'stone', esencia: 'essence' };
  const FACTIONS = ['humano', 'orco', 'elfo', 'enano', 'demonio'];
  // Piezas de historia: solo las usa la campaña, no las ofrece el editor.
  const STORY_PLACES = ['artifact', 'study', 'village', 'trail', 'orcCamp', 'tower', 'frontier'];
  // Lugares con servicio, que sí se pueden poner en cualquier mapa.
  const SERVICES = { market: 'Mercado', spring: 'Manantial', house: 'Casa', guardpost: 'Guardia' };
  const STRENGTHS = ['debil', 'media', 'fuerte', 'muy-fuerte'];
  const PIECES = ['castillo', 'mina', 'cofre', 'recurso', 'guardian', 'lugar'];

  const at = ([x, y]) => `${x},${y}`;
  const isText = value => typeof value === 'string' && !/[<>]/.test(value);
  const isAmount = value => Number.isInteger(value) && value > 0;

  // Casillas a las que se llega andando desde una posición, sin contar guardianes.
  function walkable(data, from) {
    const seen = new Set([at(from)]), queue = [from];
    while (queue.length) {
      const [cx, cy] = queue.shift();
      for (const [x, y] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
        if (x < 0 || y < 0 || x >= data.ancho || y >= data.alto || seen.has(at([x, y])) || BLOCKED.includes(data.terreno[y][x])) continue;
        seen.add(at([x, y]));
        queue.push([x, y]);
      }
    }
    return seen;
  }

  // Pasos andando desde una casilla hasta cada una de las que se alcanzan.
  function steps(data, from) {
    const found = new Map([[at(from), 0]]), queue = [from];
    while (queue.length) {
      const [cx, cy] = queue.shift();
      for (const [x, y] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
        if (x < 0 || y < 0 || x >= data.ancho || y >= data.alto || found.has(at([x, y])) || BLOCKED.includes(data.terreno[y][x])) continue;
        found.set(at([x, y]), found.get(at([cx, cy])) + 1);
        queue.push([x, y]);
      }
    }
    return found;
  }

  // Devuelve { errors, warnings }. Con errores el mapa no se puede jugar.
  function check(data) {
    const errors = [], warnings = [], fail = message => errors.push(message);
    if (!data || typeof data !== 'object') return { errors: ['No es un mapa.'], warnings };
    if (data.formato !== VERSION) fail(`Formato ${data.formato} desconocido; este juego lee el ${VERSION}.`);
    if (!isText(data.nombre) || !data.nombre) fail('Falta el nombre del mapa.');
    const { ancho, alto, terreno } = data;
    if (!isAmount(ancho) || !isAmount(alto) || ancho > 64 || alto > 64) fail('El tamaño del mapa no es válido.');
    else if (!Array.isArray(terreno) || terreno.length !== alto || terreno.some(row => typeof row !== 'string' || row.length !== ancho || [...row].some(letter => !Object.hasOwn(TERRAIN, letter)))) fail('El terreno no coincide con el tamaño o tiene letras desconocidas.');
    if (data.descripcion !== undefined && !isText(data.descripcion)) fail('La descripción no es válida.');
    if (!Array.isArray(data.jugadores) || !data.jugadores.length) fail('No hay ningún jugador.');
    if (!Array.isArray(data.piezas)) fail('Falta la lista de piezas.');
    if (!['historia', 'castillos'].includes(data.victoria?.tipo)) fail('La condición de victoria no existe.');
    if (errors.length) return { errors, warnings };

    const inside = cell => Array.isArray(cell) && cell.length === 2 && cell.every(Number.isInteger) && cell[0] >= 0 && cell[1] >= 0 && cell[0] < ancho && cell[1] < alto;
    const solid = cell => BLOCKED.includes(terreno[cell[1]][cell[0]]);
    const taken = new Set(), ids = new Set();
    for (const piece of data.piezas) {
      const where = inside(piece?.en) ? ` en ${at(piece.en)}` : '';
      if (!PIECES.includes(piece?.tipo)) { fail(`Pieza desconocida${where}.`); continue; }
      if (!where) { fail(`Una pieza (${piece.tipo}) está fuera del mapa.`); continue; }
      if (taken.has(at(piece.en))) fail(`Hay dos piezas${where}.`);
      taken.add(at(piece.en));
      if (solid(piece.en)) fail(`Hay una pieza sobre agua o montaña${where}.`);
      if (['nombre', 'descripcion', 'guardia'].some(field => piece[field] !== undefined && !isText(piece[field]))) fail(`Un texto no es válido${where}.`);
      if (['mina', 'recurso'].includes(piece.tipo) && !Object.hasOwn(RESOURCES, piece.recurso)) fail(`Recurso desconocido${where}.`);
      if (piece.tipo === 'recurso' && !isAmount(piece.cantidad)) fail(`Falta la cantidad${where}.`);
      if (piece.tipo === 'cofre' && !isAmount(piece.oro)) fail(`Falta el oro del cofre${where}.`);
      if (piece.tipo === 'castillo' && !FACTIONS.includes(piece.faccion)) fail(`Facción desconocida${where}.`);
      if (piece.tipo === 'lugar' && !STORY_PLACES.includes(piece.clase) && !Object.hasOwn(SERVICES, piece.clase)) fail(`Lugar desconocido${where}.`);
      // Un guardián se describe por facción y fuerza; la campaña puede nombrar una guarnición concreta.
      if (piece.tipo === 'guardian' && !piece.guardia && !(FACTIONS.includes(piece.faccion) && STRENGTHS.includes(piece.fuerza))) fail(`A un guardián le faltan facción o fuerza${where}.`);
      if (piece.tipo === 'castillo' && piece.fuerza !== undefined && !STRENGTHS.includes(piece.fuerza)) fail(`Fuerza desconocida${where}.`);
      if (piece.tipo === 'castillo' && piece.dueno !== undefined && !data.jugadores.some(player => player?.id === piece.dueno)) fail(`El dueño del castillo no es un jugador${where}.`);
    }
    for (const player of data.jugadores) {
      if (!isText(player?.id) || ids.has(player.id)) fail('Hay jugadores sin nombre o repetidos.');
      ids.add(player?.id);
      if (!FACTIONS.includes(player?.faccion)) fail(`Facción desconocida en ${player?.id}.`);
      if (!inside(player?.heroeEn) || solid(player.heroeEn)) fail(`El héroe de ${player?.id} no empieza en una casilla válida.`);
      if (!data.piezas.some(piece => piece?.tipo === 'castillo' && piece.dueno === player?.id)) fail(`${player?.id} no tiene castillo.`);
    }
    if (data.victoria.tipo === 'castillos' && data.jugadores.length < 2) fail('Para tomar castillos enemigos hacen falta dos jugadores.');
    const starts = new Set();
    for (const player of data.jugadores) if (inside(player?.heroeEn)) {
      const cell = at(player.heroeEn), piece = data.piezas.find(entry => Array.isArray(entry?.en) && at(entry.en) === cell);
      if (starts.has(cell)) fail(`Los dos héroes empiezan en la misma casilla (${cell}).`);
      starts.add(cell);
      if (piece && !(piece.tipo === 'castillo' && piece.dueno === player.id)) fail(`El héroe de ${player.id} empieza encima de otra pieza (${cell}).`);
    }
    if (errors.length) return { errors, warnings };

    for (const player of data.jugadores) {
      const reach = walkable(data, player.heroeEn);
      for (const piece of data.piezas) {
        if (reach.has(at(piece.en))) continue;
        const message = `${player.id} no puede llegar a ${piece.nombre || piece.tipo} (${at(piece.en)}).`;
        (piece.tipo === 'castillo' ? errors : warnings).push(message);
      }
    }
    // Consejos para que la partida sea jugable; no impiden jugar.
    if (data.victoria.tipo === 'castillos') for (const player of data.jugadores) {
      const found = steps(data, player.heroeEn);
      if (!data.piezas.some(piece => piece.tipo === 'mina' && piece.recurso === 'oro' && found.get(at(piece.en)) <= 16)) warnings.push(`${player.id} no tiene ninguna mina de oro cerca.`);
      for (const piece of data.piezas) if (piece.tipo === 'guardian' && ['fuerte', 'muy-fuerte'].includes(piece.fuerza) && found.get(at(piece.en)) <= 3) warnings.push(`Hay un guardián ${piece.fuerza} pegado a la salida de ${player.id} (${at(piece.en)}).`);
    }
    return { errors, warnings };
  }

  function location(piece) {
    const type = { castillo: 'castle', cofre: 'chest', recurso: 'pile', guardian: 'orcCamp' }[piece.tipo]
      || (piece.tipo === 'mina' ? RESOURCES[piece.recurso] : piece.clase);
    const fallback = { castillo: 'Castillo', mina: `Mina de ${piece.recurso}`, cofre: 'Cofre', recurso: 'Recurso suelto', guardian: 'Guardianes' }[piece.tipo] || SERVICES[piece.clase];
    return {
      name: piece.nombre || fallback || 'Lugar', type, description: piece.descripcion || '',
      ...(piece.guardia ? { guard: piece.guardia } : {}),
      ...(piece.tipo === 'cofre' ? { gold: piece.oro } : {}),
      ...(piece.tipo === 'recurso' ? { resource: RESOURCES[piece.recurso], amount: piece.cantidad } : {})
    };
  }

  // Convierte los datos en el mapa del juego: tamaño, lugares, terreno y salida del héroe.
  function read(data) {
    const { errors } = check(data);
    if (errors.length) throw new Error(`Mapa no válido: ${errors.join(' ')}`);
    const terrain = {};
    data.terreno.forEach((row, y) => [...row].forEach((letter, x) => { terrain[`${x},${y}`] = TERRAIN[letter]; }));
    const [x, y] = data.jugadores[0].heroeEn;
    return { w: data.ancho, h: data.alto, terrain, locations: Object.fromEntries(data.piezas.map(piece => [at(piece.en), location(piece)])), start: { x, y } };
  }

  return { VERSION, check, read };
})();
