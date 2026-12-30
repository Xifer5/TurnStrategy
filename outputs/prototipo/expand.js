// Mapas cada vez más grandes. Lo ya escrito no se mueve: la tierra nueva se añade al este y al
// sur, detrás de un muro con una sola puerta, con minas, cofres y campamentos opcionales.

// capítulo: [ancho, alto, orden en la campaña, pueblo de los campamentos, casilla de partida]
const MAP_GROWTH = {
  1: [26, 16, 1, 'raiders', '2,4'], 2: [30, 18, 2, 'clans', '1,9'], 3: [32, 19, 3, 'clans', '6,9'],
  4: [34, 20, 4, null, '17,10'], 5: [35, 21, 5, 'raiders', '3,10'], 6: [37, 30, 6, 'raiders', '3,19'],
  7: [39, 30, 7, 'demons', '19,4'], 8: [40, 31, 8, 'demons', '6,24'],
  14: [34, 22, 4, 'clans', '3,3'], 15: [35, 23, 5, 'dwarves', '3,11'], 16: [37, 26, 6, 'dwarves', '3,23'], 17: [39, 28, 7, 'demons', '36,25']
};
// Donde se llega con poco ejército, los campamentos son más pequeños.
const WILD_SIZE = { 14: 12 };
const WILD_GUARDS = {
  raiders: { names: ['Bandidos del monte', 'Desertores armados', 'Salteadores'], build: n => factionEncounter('orc', [['raiders', n], ['warArchers', Math.ceil(n / 2)]]) },
  clans: { names: ['Clan sin amo', 'Cazadores de la linde', 'Exiliados'], build: n => factionEncounter('orc', [['raiders', n], ['warArchers', Math.ceil(n / 2)], ['boarRiders', Math.ceil(n / 5)]]) },
  dwarves: { names: ['Buscadores armados', 'Guardia olvidada', 'Mineros rebeldes'], build: n => dwarfTroops([['dwarfWarriors', n], ['dwarfCrossbows', Math.ceil(n / 2)]]) },
  demons: { names: ['Rezagados del abismo', 'Jauría suelta', 'Saqueo demoníaco'], build: n => demonTroops([['demonImp', n], ['demonHound', Math.ceil(n / 2)]]) }
};

// Un guardián opcional: se registra como combate y da su botín una vez.
function wildCamp(chapter, index, people, rank) {
  const camps = WILD_GUARDS[people], id = `wild_${chapter}_${index}`, name = camps.names[index % camps.names.length];
  enemyGarrisons[id] = camps.build((WILD_SIZE[chapter] || 8 + rank * 5) + (index + 1) * 3);
  encounterFlags[id] = id;
  rewards[id] = { gold: 400 + rank * 150, essence: index ? 1 : 0, text: `${name} ya no cierran el paso.` };
  CombatRules.addScenario(id, 'orcScouts');
  return { name, type: 'orcCamp', guard: id, description: 'Opcional: guardan su botín y no van a moverse.' };
}

// Hallazgos junto al camino, para que las marchas largas tengan algo que ver. No tocan la trama.
const ROAD_FINDS = [
  ['Carreta volcada', 'wood', 4, 'Los ejes siguen buenos. Quien la llevaba se fue a pie.'],
  ['Mojón caído', 'stone', 4, 'Marcaba una frontera que ya nadie discute. La piedra todavía sirve.'],
  ['Alforja perdida', 'gold', 250, 'Dentro hay monedas y una carta sin terminar.'],
  ['Hoguera fría', 'wood', 3, 'Alguien durmió aquí deprisa y dejó la leña cortada.'],
  ['Piedra que late', 'essence', 1, 'Está tibia, aunque lleva la mañana a la sombra.'],
  ['Ofrenda junto al camino', 'gold', 150, 'Unas monedas bajo tres piedras apiladas, para quien venga con más necesidad.']
];
function roadFinds(locations, terrain, spots, chapter, count) {
  const free = spots.filter(([x, y]) => terrain[`${x},${y}`] === 'road' && !locations[`${x},${y}`]);
  for (let i = 0; i < count && free.length >= count; i++) {
    const [x, y] = free[Math.floor((i + 0.5) * free.length / count)];
    const [name, resource, amount, description] = ROAD_FINDS[(chapter + i) % ROAD_FINDS.length];
    locations[`${x},${y}`] = { name, type: 'pile', resource, amount, description };
  }
}

// Los capítulos dibujados a mano (maps/campana.js) traen su tamaño: aquí solo se añade lo opcional.
function drawnExtras(map, chapter) {
  const [, , rank, people] = MAP_GROWTH[chapter];
  const terrain = { ...map.terrain }, locations = { ...map.locations };
  const mines = { 'Veta apartada': 'gold', 'Talas lejanas': 'wood', 'Cantera del confín': 'stone', 'Grieta azul': 'essence' };
  for (const [name, k] of Object.entries(DRAWN_EXTRAS[chapter])) {
    if (mines[name]) locations[k] = { name, type: mines[name], description: 'En tierras que nadie ha reclamado.' };
    else if (name.startsWith('Cofre')) locations[k] = { name: 'Cofre perdido', type: 'chest', gold: 300 + rank * 150, description: 'Lejos de todo camino conocido.' };
    else if (name.startsWith('Acopio')) locations[k] = { name, type: 'pile', resource: 'wood', amount: 4 + rank, description: 'Alguien lo juntó y no volvió.' };
    else locations[k] = wildCamp(chapter, Number(name.slice(4)), people, rank);
  }
  const roads = Object.keys(terrain).filter(k => terrain[k] === 'road').map(k => k.split(',').map(Number));
  roadFinds(locations, terrain, roads, chapter, 3);
  return { w: map.w, h: map.h, terrain, locations };
}

// La horda dibuja sus propios mapas grandes (horde.js).
function expandMap(map, chapter) {
  if (DRAWN_EXTRAS[chapter]) return drawnExtras(map, chapter);
  const growth = MAP_GROWTH[chapter];
  if (!growth || chapter >= 14) return map;
  const [w, h, rank, people, start] = growth;
  const oldW = map.w, oldH = map.h, terrain = { ...map.terrain }, locations = { ...map.locations };
  const at = (x, y) => `${x},${y}`;
  const ground = (x, y) => terrain[at(x, y)] || terrainAt(x, y);
  const solid = (x, y) => ['mountain', 'water'].includes(ground(x, y));
  const shut = loc => loc && (loc.guard || ['closed', 'stronghold', 'tower'].includes(loc.type));
  // Lo que ya se alcanza andando desde la partida, sin vencer a nadie.
  const reach = () => {
    const seen = new Set([start]), queue = [start.split(',').map(Number)];
    while (queue.length) {
      const [cx, cy] = queue.shift();
      for (const [x, y] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
        const k = at(x, y);
        if (x < 0 || y < 0 || x >= oldW || y >= oldH || seen.has(k) || solid(x, y) || shut(map.locations[k])) continue;
        seen.add(k);
        queue.push([x, y]);
      }
    }
    return seen;
  };
  // La puerta: el hueco más corto en el borde que no abre ningún atajo dentro del mapa antiguo.
  const before = reach();
  const doors = [
    ...Array.from({ length: oldH - 2 }, (_, i) => ({ wall: [oldW, i + 1], step: [-1, 0] })),
    ...Array.from({ length: oldW - 2 }, (_, i) => ({ wall: [i + 1, oldH], step: [0, -1] }))
  ];
  let gate = null;
  for (const door of doors) {
    const carve = [];
    let [x, y] = [door.wall[0] + door.step[0], door.wall[1] + door.step[1]];
    while (x > 0 && y > 0 && ground(x, y) === 'mountain' && !map.locations[at(x, y)]) { carve.push(at(x, y)); x += door.step[0]; y += door.step[1]; }
    if (!before.has(at(x, y))) continue;
    const saved = carve.map(k => terrain[k]);
    carve.forEach(k => { terrain[k] = 'road'; });
    const after = reach();
    carve.forEach((k, i) => { terrain[k] = saved[i]; });
    if ([...after].some(k => !before.has(k) && !carve.includes(k))) continue;
    if (!gate || carve.length < gate.carve.length) gate = { ...door, carve };
  }
  if (!gate) return map;

  // Terreno nuevo: llanura con bosques, lomas y peñas repetibles.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (x < oldW && y < oldH) continue;
    const n = (Math.floor(x / 2) * 31 + Math.floor(y / 2) * 17 + chapter * 7) % 11;
    terrain[at(x, y)] = x === w - 1 || y === h - 1 ? 'mountain' : n < 2 ? 'forest' : n === 2 ? 'hill' : n === 3 ? 'mountain' : 'plains';
  }
  for (let x = 0; x <= oldW; x++) terrain[at(x, oldH)] = 'mountain';
  for (let y = 0; y <= oldH; y++) terrain[at(oldW, y)] = 'mountain';
  for (const k of [at(...gate.wall), ...gate.carve]) terrain[k] = 'road';

  // Un camino en ele recorre la tierra nueva.
  const ry = oldH + 1 + Math.floor((h - oldH - 3) / 2), cx = oldW + 1 + Math.floor((w - oldW - 3) / 2);
  const road = [];
  for (let x = 2; x <= cx; x++) road.push([x, ry]);
  for (let y = ry - 1; y >= 2; y--) road.push([cx, y]);
  const [gx, gy] = gate.wall;
  const spur = gx === oldW
    ? Array.from({ length: cx - oldW }, (_, i) => [oldW + 1 + i, gy])
    : Array.from({ length: ry - oldH }, (_, i) => [gx, oldH + 1 + i]);
  for (const [x, y] of [...road, ...spur]) terrain[at(x, y)] = 'road';

  // Sitios junto al camino, repartidos de punta a punta.
  const plan = ['mine', 'chest', 'camp', 'pile', 'mine', 'chest', 'camp', 'mine', 'pile', 'chest', 'camp', 'mine', 'chest', 'camp'].slice(0, 5 + rank);
  const mines = [['Veta apartada', 'gold'], ['Talas lejanas', 'wood'], ['Cantera del confín', 'stone'], ['Grieta azul', 'essence']];
  let mine = 0, camp = 0;
  plan.forEach((kind, index) => {
    const [x, y] = road[Math.floor((index + 0.5) * road.length / plan.length)];
    // Arriba o abajo del tramo horizontal; a los lados del vertical, alternando.
    const side = index % 2 ? 1 : -1;
    let px = x, py = y;
    if (y === ry && x < cx) py = y + side; else px = x + side;
    let k = at(px, py);
    if (locations[k] || px >= w - 1 || py >= h - 1 || (px <= oldW && py <= oldH)) { px = x; py = y; k = at(px, py); }
    if (locations[k]) return;
    terrain[k] = terrain[k] === 'road' ? 'road' : 'plains';
    if (kind === 'mine') {
      const [name, type] = mines[mine++ % mines.length];
      locations[k] = { name, type, description: 'En tierras que nadie ha reclamado.' };
    } else if (kind === 'chest') locations[k] = { name: 'Cofre perdido', type: 'chest', gold: 300 + rank * 150, description: 'Lejos de todo camino conocido.' };
    else if (kind === 'pile') locations[k] = { name: 'Acopio abandonado', type: 'pile', resource: index % 4 < 2 ? 'wood' : 'stone', amount: 4 + rank, description: 'Alguien lo juntó y no volvió.' };
    else if (people) locations[k] = wildCamp(chapter, camp++, people, rank);
  });
  roadFinds(locations, terrain, road.filter(([x, y]) => x > oldW || y > oldH), chapter, 3);
  return { w, h, terrain, locations };
}
