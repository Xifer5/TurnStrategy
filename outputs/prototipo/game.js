const W = 20;
const H = 12;
const MAX_MOVE = 12;
const ARMY_GOAL = 30;
const SAVE_KEY = 'cantoalba-save-v2';
const contentData = window.STRATEGY_CONTENT;
const maraProfile = contentData.heroProfiles.mara;
function chapterFlags() {
  return {
    bastionReady: false, armyReady: false, villageAsked: false, villageHelped: false, trailFound: false,
    banditsDefeated: false, goldGuardDefeated: false, crystalGuardDefeated: false, orcScoutsDefeated: false,
    towerOneTaken: false, towerTwoTaken: false, studiedElemental: false, pendingEnding: false, chapterComplete: false
  };
}
function createInitialState() {
  const startingHero = maraProfile.starting;
  return {
    screen: 'map', chapter: 1, day: 1, move: MAX_MOVE, asleep: false, destination: null, campaignStarted: false,
    activeCastle: 'cantoalba', lastBuildDay: {}, cenizaBuildings: [], garrisons: { cantoalba: {}, ceniza: {} },
    resources: { gold: 700, wood: 8, stone: 6, essence: 1 },
    hero: { ...startingHero.position }, lastSafePosition: { ...startingHero.position }, heroHP: startingHero.hp, heroMaxHP: startingHero.hp, heroMagic: startingHero.magic, heroMaxMagic: startingHero.magic, heroStats: { power: 1, knowledge: 1, ...startingHero.stats, pendingChoice: false }, selected: { ...startingHero.position },
    army: { spearmen: 8, archers: 4, pikes: 0, royalArchers: 0, swordsmen: 0, knights: 0, trebuchets: 0, griffins: 0 }, recruitStock: { spearmen: 12, archers: 0, swordsmen: 8, knights: 0, trebuchets: 0, griffins: 0 }, buildings: new Set(['townHall', 'barracks', 'fort']), inventory: ['apprentice_robe'],
    equipment: { helmet: null, armor: null, pants: null, boots: null, gloves: null, rightWeapon: null, leftHand: null, amulet: null, rightRing: null, leftRing: null },
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(),
    flags: chapterFlags(),
    magicSchools: { ...startingHero.magicSchools }, battle: null
  };
}
const state = createInitialState();

// Capítulo I: Cantoalba al oeste, la frontera orca al este, cerrada por dos torres.
const locations = {
  '2,4': { name: 'Bastión de Cantoalba', type: 'castle', description: 'El bastión más pobre del reino: la puerta no cierra, el almacén está casi vacío y apenas hay donde entrenar.' },
  '4,1': { name: 'Atalaya del vigía', type: 'artifact', description: 'La torre está derruida, pero un pequeño anillo de plata sigue oculto entre las piedras.' },
  '6,1': { name: 'Santuario de las brasas', type: 'study', description: 'Las runas del altar enseñan a concentrar la energía elemental. Una ofrenda de esencia puede profundizar la maestría.' },
  '7,5': { name: 'Aldea del Vado', type: 'village', description: 'Sus canteros llevan meses sin trabajar: unos saqueadores ocuparon la cantera gris, al norte.' },
  '8,9': { name: 'Rastro del consejero', type: 'trail', description: 'Un campamento apagado junto al camino del sur. Alguien talló en un tronco una marca de trazo élfico.' },
  '9,1': { name: 'Cantera gris de la aldea', type: 'stone', guard: 'quarryBandits', description: 'La cantera de la que vivía la Aldea del Vado. Aún queda piedra aprovechable.' },
  '0,3': { name: 'Mina de oro del Oeste', type: 'gold', description: 'Una veta de oro junto al camino occidental. Reclámala para financiar las obras de Cantoalba.' },
  '1,6': { name: 'Aserradero del Robledal', type: 'wood', description: 'Un campamento maderero abandonado, cercano al bastión.' },
  '4,6': { name: 'Cantera de Cantoalba', type: 'stone', description: 'Piedra de buena calidad al sur del bastión.' },
  '5,3': { name: 'Claro de los leñadores', type: 'wood', description: 'Árboles marcados para tala, a un paso del camino.' },
  '6,6': { name: 'Cristales del Arroyo', type: 'essence', description: 'Cristales de esencia afloran junto al arroyo.' },
  '10,8': { name: 'Mina de oro del Valle', type: 'gold', guard: 'goldBandits', description: 'La explotación más rica al oeste de las torres.' },
  '13,3': { name: 'Aserradero de Pinos Altos', type: 'wood', description: 'Una reserva de madera en los bosques de la frontera.' },
  '14,1': { name: 'Yacimiento de Luz Azul', type: 'essence', guard: 'crystals', description: 'Una veta de cristales. Algo antiguo se mueve entre ellos.' },
  '14,8': { name: 'Cantera de las Lomas', type: 'stone', description: 'Amplios bancos de piedra para las ampliaciones del bastión.' },
  '13,10': { name: 'Mina de oro del Amanecer', type: 'gold', description: 'Las colinas del sureste esconden otra fuente de oro.' },
  '14,10': { name: 'Cristales de la Frontera', type: 'essence', description: 'Un yacimiento remoto para las obras más avanzadas.' },
  '13,4': { name: 'Avanzada orca', type: 'orcCamp', guard: 'orcScouts', description: 'Una patrulla vigila los accesos al paso.' },
  '16,5': { name: 'Torre de la entrada', type: 'tower', guard: 'towerOne', description: 'La primera de las dos torres que cierran el paso. Sin la segunda, el camino sigue sin ser seguro.' },
  '18,5': { name: 'Torre de la salida', type: 'tower', guard: 'towerTwo', description: 'Domina la boca oriental del paso. Si cae, el camino queda abierto.' },
  '19,5': { name: 'Tierras orcas', type: 'frontier', description: 'Un territorio que Mara no conoce y que ningún otro ejército quiere pisar.' }
};
const encounterFlags = {
  quarryBandits: 'banditsDefeated', goldBandits: 'goldGuardDefeated', crystals: 'crystalGuardDefeated',
  orcScouts: 'orcScoutsDefeated', towerOne: 'towerOneTaken', towerTwo: 'towerTwoTaken'
};

const terrainOverrides = {
  '2,4': 'road', '3,4': 'road', '4,4': 'road', '5,4': 'road', '6,4': 'road', '7,4': 'road',
  '7,5': 'road', '8,5': 'marsh', '8,4': 'water', '8,3': 'water', '9,1': 'hill',
  '5,3': 'forest', '4,2': 'forest', '3,2': 'forest', '9,3': 'forest', '4,1': 'hill'
};
// Caminos transitables hacia las explotaciones y el paso.
for (let x = 0; x < W; x++) terrainOverrides[key(x, 7)] = 'road';
for (let y = 0; y < H; y++) terrainOverrides[key(12, y)] = 'road';
for (let x = 12; x < W; x++) terrainOverrides[key(x, 5)] = 'road';
for (const [x, y] of [[0,3],[0,4],[1,4],[1,5],[1,6],[4,5],[4,6],[6,5],[6,6],[8,8],[8,9],[9,7],[10,8],[13,3],[13,4],[14,1],[14,8],[13,10],[14,10]]) terrainOverrides[key(x,y)] = 'road';
// La cordillera cierra el este: solo se cruza por el paso de la fila 6.
for (let x = 16; x <= 18; x++) for (let y = 0; y < H; y++) if (y !== 5) terrainOverrides[key(x, y)] = 'mountain';

const terrainSymbols = { mountain: '▲', forest: '♧', hill: '⌃', marsh: '≈', water: '∿', road: '·', plains: '' };
const equipmentSlots = [
  ['helmet','Casco'],['armor','Armadura'],['pants','Pantalón'],['boots','Botas'],['gloves','Guantes'],
  ['rightWeapon','Arma derecha'],['leftHand','Mano izquierda'],['amulet','Amuleto'],['rightRing','Anillo derecho'],['leftRing','Anillo izquierdo']
];
const itemCatalog = {
  apprentice_robe: { name: 'Túnica de aprendiz', slot: 'armor', icon: '🥋', description: '+1 Sabiduría', bonuses: { knowledge: 1 } },
  watcher_ring: { name: 'Anillo del Vigía', slot: 'rightRing', icon: '💍', description: '+1 Ataque', bonuses: { attack: 1 } },
  mason_helmet: { name: 'Casco de cantero', slot: 'helmet', icon: '⛑', description: '+1 Defensa', bonuses: { defense: 1 } },
  elven_brooch: { name: 'Broche élfico', slot: 'amulet', icon: '🍃', description: '+1 Sabiduría', bonuses: { knowledge: 1 } },
  road_boots: { name: 'Botas de camino', slot: 'boots', icon: '🥾', description: '+2 de movimiento al día', bonuses: { move: 2 } },
  blue_stone: { name: 'Piedra de Luz Azul', slot: 'leftHand', icon: '💎', description: '+1 Potencia', bonuses: { power: 1 } },
  scout_gloves: { name: 'Guantes de la avanzada', slot: 'gloves', icon: '🧤', description: '+1 Defensa', bonuses: { defense: 1 } },
  tower_blade: { name: 'Daga del alcaide', slot: 'rightWeapon', icon: '🗡', description: '+1 Ataque', bonuses: { attack: 1 } }
};
function giveItem(id) {
  if (state.inventory.includes(id) || Object.values(state.equipment).includes(id)) return '';
  state.inventory.push(id);
  return ` Encuentras: ${itemCatalog[id].name}.`;
}
const mapGrid = document.querySelector('#map-grid');
const tileRefs = new Map();
const overviewTiles = new Map();
let toastTimer;
const mapCamera = { x: 0, y: 0, mode: 'near' };
const resourceSites = {
  wood: { label: 'madera', initial: 6, daily: 3 },
  stone: { label: 'piedra', initial: 6, daily: 3 },
  gold: { label: 'oro', initial: 120, daily: 200 },
  essence: { label: 'esencia', initial: 2, daily: 1 }
};

function key(x, y) { return `${x},${y}`; }
function terrainAt(x, y) {
  const k = key(x, y);
  if (terrainOverrides[k]) return terrainOverrides[k];
  const n = (x * 17 + y * 23 + x * y * 7) % 13;
  if (n < 3) return 'forest';
  if (n === 3 || n === 8) return 'hill';
  if (n === 6) return 'marsh';
  return 'plains';
}
function moveCost(x, y) {
  const terrain = terrainAt(x, y);
  return terrain === 'forest' || terrain === 'hill' ? 2 : terrain === 'marsh' ? 3 : 1;
}
function revealAround(x, y) {
  for (let yy = Math.max(0, y - 2); yy <= Math.min(H - 1, y + 2); yy++) {
    for (let xx = Math.max(0, x - 2); xx <= Math.min(W - 1, x + 2); xx++) {
      if (Math.abs(xx - x) + Math.abs(yy - y) <= 3) state.revealed.add(key(xx, yy));
    }
  }
}
function pathTo(tx, ty, budget = state.move) {
  const start = { x: state.hero.x, y: state.hero.y, cost: 0, path: [] };
  const queue = [start];
  const best = new Map([[key(start.x, start.y), 0]]);
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (cur.x === tx && cur.y === ty) return cur;
    if (cur.cost && hostileEncounter(tileLocation(cur.x, cur.y))) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cur.x + dx, y = cur.y + dy, k = key(x, y);
      if (x < 0 || y < 0 || x >= W || y >= H || !state.revealed.has(k)) continue;
      if (['water', 'mountain'].includes(terrainAt(x, y))) continue;
      const cost = cur.cost + moveCost(x, y);
      if (cost > budget || (best.has(k) && best.get(k) <= cost)) continue;
      best.set(k, cost);
      queue.push({ x, y, cost, path: [...cur.path, { x, y, cost }] });
    }
  }
  return null;
}
function tileLocation(x, y) {
  return locations[key(x, y)];
}
function hostileEncounter(location) {
  return location?.guard && !state.flags[encounterFlags[location.guard]] ? location.guard : null;
}
const mapPlaces = {
  castle: { atlas: 0, label: 'Castillo' },
  stone: { atlas: 1, label: 'Cantera' },
  wood: { atlas: 2, label: 'Aserradero' },
  gold: { atlas: 1, label: 'Mina de oro' },
  essence: { atlas: 1, label: 'Yacimiento de esencia' },
  artifact: { atlas: 3, label: 'Atalaya' },
  study: { atlas: 4, label: 'Santuario' },
  village: { atlas: 2, label: 'Aldea' },
  trail: { atlas: 6, label: 'Rastro' },
  orcCamp: { atlas: 6, label: 'Campamento orco' },
  tower: { atlas: 8, label: 'Torre orca' },
  frontier: { atlas: 7, label: 'Frontera' }
};
function mapPlaceArt(type) {
  const art = document.createElement('span');
  const { atlas } = mapPlaces[type];
  art.className = `map-place-art map-place-${type}`;
  art.style.backgroundPosition = `${atlas % 3 * 50}% ${Math.floor(atlas / 3) * 50}%`;
  art.setAttribute('aria-hidden', 'true');
  return art;
}
function mapPlaceStatus(loc, id) {
  if (hostileEncounter(loc)) return 'hostile';
  return loc.type === 'castle' || loc.type === 'tower' || state.ownedSites.has(id) ? 'owned' : '';
}
function mapPlaceLabel(loc, status) {
  return [mapPlaces[loc.type].label, status === 'hostile' ? 'Enemigos' : status === 'owned' ? 'Controlado' : ''].filter(Boolean).join(' · ');
}
function hideEnemyPreview() {
  document.querySelector('#enemy-preview').hidden = true;
}
function showEnemyPreview(tile, location, scenario) {
  const preview = document.querySelector('#enemy-preview');
  const garrison = enemyGarrisons[scenario];
  const title = document.createElement('strong');
  title.textContent = location.name;
  const summary = document.createElement('p');
  summary.textContent = `${garrison.troops.reduce((sum, troop) => sum + troop.count, 0)} enemigos · ${garrison.troops.length} grupos`;
  const list = document.createElement('ul');
  for (const troop of garrison.troops) {
    const row = document.createElement('li');
    const name = document.createElement('span');
    const count = document.createElement('strong');
    name.textContent = troop.name;
    count.textContent = troop.count;
    row.append(unitSprite(troop.kind), name, count);
    list.append(row);
  }
  preview.replaceChildren(title, summary, list);
  preview.hidden = false;
  const cell = tile.getBoundingClientRect();
  const { width, height } = preview.getBoundingClientRect();
  const margin = 8;
  const preferredLeft = cell.right + width + margin <= window.innerWidth ? cell.right + margin : cell.left - width - margin;
  preview.style.left = `${Math.max(margin, Math.min(preferredLeft, window.innerWidth - width - margin))}px`;
  preview.style.top = `${Math.max(margin, Math.min(cell.top, window.innerHeight - height - margin))}px`;
}

function nearMapSize() { return innerWidth < 600 ? { width: 8, height: 5 } : { width: 12, height: 8 }; }
function mapViewport() {
  const size = nearMapSize();
  mapCamera.x = Math.max(0, Math.min(W - size.width, mapCamera.x));
  mapCamera.y = Math.max(0, Math.min(H - size.height, mapCamera.y));
  return mapCamera.mode === 'all' ? { x: 0, y: 0, width: W, height: H } : { x: mapCamera.x, y: mapCamera.y, ...size };
}
function centerMapAt(x, y) {
  const size = nearMapSize();
  mapCamera.x = Math.max(0, Math.min(W - size.width, x - Math.floor(size.width / 2)));
  mapCamera.y = Math.max(0, Math.min(H - size.height, y - Math.floor(size.height / 2)));
}
function renderMap() {
  hideEnemyPreview();
  document.querySelector('#map-region-label').textContent = 'CAPÍTULO I';
  document.querySelector('#map-region-title').textContent = 'Tierras de Cantoalba';
  mapGrid.innerHTML = '';
  tileRefs.clear();
  const view = mapViewport();
  mapGrid.style.setProperty('--map-columns', view.width);
  mapGrid.style.setProperty('--map-rows', view.height);
  mapGrid.style.aspectRatio = `${view.width} / ${view.height}`;
  mapGrid.style.width = `min(100cqw, ${view.width * 100 / view.height}cqh)`;
  mapGrid.setAttribute('aria-label', `Mapa de aventura de ${W} por ${H}. Columnas ${view.x + 1} a ${view.x + view.width}, filas ${view.y + 1} a ${view.y + view.height}.`);
  document.querySelector('#map-view-toggle').textContent = mapCamera.mode === 'all' ? 'Acercar' : 'Ver todo';
  document.querySelector('#map-view-toggle').setAttribute('aria-pressed', String(mapCamera.mode === 'all'));
  for (const button of document.querySelectorAll('[data-map-pan]')) {
    const direction = button.dataset.mapPan;
    button.disabled = mapCamera.mode === 'all' || (direction === 'left' ? view.x === 0 : direction === 'right' ? view.x + view.width >= W : direction === 'up' ? view.y === 0 : view.y + view.height >= H);
  }
  for (let y = view.y; y < view.y + view.height; y++) for (let x = view.x; x < view.x + view.width; x++) {
    const k = key(x, y), known = state.revealed.has(k), terrain = terrainAt(x, y);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.dataset.x = x; tile.dataset.y = y;
    tile.className = `tile terrain-${terrain}${known ? '' : ' fog'}`;
    tile.setAttribute('role', 'gridcell');
    tile.setAttribute('aria-label', known ? `${terrainName(terrain)}, columna ${x + 1}, fila ${y + 1}` : 'Terreno cubierto por niebla');
    if (known) {
      const loc = tileLocation(x, y);
      if (loc) {
        const status = mapPlaceStatus(loc, k);
        const label = `${loc.name} · ${mapPlaceLabel(loc, status)}`;
        const encounter = hostileEncounter(loc);
        const roster = encounter ? enemyGarrisons[encounter].troops.map(troop => `${troop.name}: ${troop.count}`).join(', ') : '';
        if (!encounter) tile.title = label;
        tile.setAttribute('aria-label', [label, roster, `columna ${x + 1}, fila ${y + 1}`].filter(Boolean).join(', '));
        tile.classList.add('place-tile');
        tile.append(mapPlaceArt(loc.type));
        if (resourceSites[loc.type]) {
          const resourceMark = document.createElement('span'); resourceMark.className = `resource-map-mark resource-${loc.type}`; resourceMark.textContent = ({gold:'◆',wood:'♧',stone:'▰',essence:'✧'})[loc.type]; resourceMark.setAttribute('aria-hidden','true'); tile.append(resourceMark);
        }
        if (encounter) {
          tile.classList.add('hostile-tile');
          const avatar = unitSprite(enemyGarrisons[encounter].avatar);
          avatar.classList.add('enemy-map-avatar');
          tile.append(avatar);
          const inspect = () => showEnemyPreview(tile, loc, encounter);
          tile.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') inspect(); });
          tile.addEventListener('pointerleave', hideEnemyPreview);
          tile.addEventListener('focus', inspect);
          tile.addEventListener('blur', hideEnemyPreview);
          tile.addEventListener('keydown', event => { if (event.key === 'Escape') hideEnemyPreview(); });
        }
        if (status) {
          const badge = document.createElement('span');
          badge.className = `map-place-badge ${status}`;
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = status === 'hostile' ? '⚔' : '⚑';
          tile.append(badge);
        }
      } else if (terrainSymbols[terrain]) tile.innerHTML = `<span class="tile-symbol">${terrainSymbols[terrain]}</span>`;
      if (state.visited.has(k)) tile.classList.add('visited');
      if (state.ownedSites.has(k)) tile.classList.add('controlled');
      if (x === 2 && y === 4) tile.classList.add('castle-tile');
      if (x === state.hero.x && y === state.hero.y) {
        tile.classList.add('hero-tile');
        tile.append(unitSprite('hero'));
        tile.setAttribute('aria-label', `Mara, ${tile.getAttribute('aria-label')}`);
      }
      const path = pathTo(x, y);
      if (path && path.cost > 0) tile.classList.add('reachable');
      if (x === state.selected.x && y === state.selected.y) tile.classList.add('path-target');
    }
    tile.addEventListener('click', () => selectTile(x, y));
    tile.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') previewRoute(x, y); });
    tile.addEventListener('focus', () => previewRoute(x, y));
    tile.addEventListener('blur', clearRoutePreview);
    mapGrid.append(tile);
    tileRefs.set(k, tile);
  }
  document.querySelector('#movement-left').textContent = state.move;
  document.querySelector('#day-number').textContent = String(state.day).padStart(2, '0');
  const weekNumber = Math.floor((state.day - 1) / 7) + 1;
  const dayOfWeek = (state.day - 1) % 7 + 1;
  document.querySelector('#week-label').textContent = `SEMANA ${weekNumber} · DÍA ${dayOfWeek}`;
  renderResources();
  renderLocation();
  renderObjectives();
  renderArmyCount();
  document.querySelector('#movement-max').textContent = maxMove();
  renderMinimap();
  markRoute(pathTo(state.selected.x, state.selected.y, Infinity));
  renderOrders();
  updateRouteStatus(state.selected.x, state.selected.y);
  document.querySelector('[data-castle="ceniza"]').hidden = true;
}
function renderMinimap() {
  const grid = document.querySelector('#minimap-grid');
  grid.style.setProperty('--world-columns', W); grid.style.setProperty('--world-rows', H);
  const view = mapViewport();
  const cells = document.createDocumentFragment();
  overviewTiles.clear();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const id = key(x, y);
      const cell = document.createElement('span');
      if (x >= view.x && x < view.x + view.width && y >= view.y && y < view.y + view.height) cell.classList.add('mini-in-view');
      if (state.revealed.has(id)) {
        const loc = tileLocation(x, y);
        cell.dataset.terrain = terrainAt(x, y);
        if (loc) {
          const status = mapPlaceStatus(loc, id);
          cell.dataset.marker = status === 'owned' ? 'ally' : status || 'site';
        }
        if (x === state.hero.x && y === state.hero.y) cell.dataset.marker = 'hero';
        if (x === state.selected.x && y === state.selected.y) cell.classList.add('mini-selected');
      }
      overviewTiles.set(id, cell);
      cells.append(cell);
    }
  }
  grid.replaceChildren(cells);
  document.querySelector('#exploration-progress').textContent =
    `${Math.round(state.revealed.size * 100 / (W * H))}% explorado`;
}
function clearRoutePreview() {
  mapGrid.querySelectorAll('.route-step').forEach(tile => tile.classList.remove('route-step'));
  for (const cell of overviewTiles.values()) cell.classList.remove('mini-route');
  markRoute(pathTo(state.selected.x, state.selected.y, Infinity));
  updateRouteStatus(state.selected.x, state.selected.y);
}
function markRoute(route) {
  for (const step of route?.path || []) {
    const id = key(step.x, step.y);
    tileRefs.get(id)?.classList.add('route-step');
    overviewTiles.get(id)?.classList.add('mini-route');
  }
}
function updateRouteStatus(x, y) {
  const status = document.querySelector('#map-route-status');
  if (!status) return;
  if (!state.revealed.has(key(x, y))) {
    status.textContent = 'Zona cubierta · explora desde una casilla cercana.';
  } else if (x === state.hero.x && y === state.hero.y) {
    status.textContent = `Estás aquí · ${state.move} de ${maxMove()} movimientos restantes.`;
  } else {
    const route = pathTo(x, y), long = route || pathTo(x, y, Infinity);
    status.textContent = route
      ? `Ruta disponible · ${route.cost} ${route.cost === 1 ? 'movimiento' : 'movimientos'}.`
      : long ? `Ruta larga · ${long.cost} movimientos, ${travelDays(long)} días.`
      : terrainAt(x, y) === 'water'
        ? 'Sin ruta · el agua bloquea el paso.'
        : terrainAt(x, y) === 'mountain'
        ? 'Sin ruta · la cordillera solo se cruza por el paso.'
        : 'Sin ruta · agua, niebla u otro bloqueo impiden llegar con el movimiento restante.';
  }
}
function previewRoute(x, y) {
  clearRoutePreview();
  markRoute(pathTo(x, y, Infinity));
  updateRouteStatus(x, y);
}
mapGrid.addEventListener('pointerleave', clearRoutePreview);
function terrainName(t) { return ({mountain:'montaña',forest:'bosque',hill:'colina',marsh:'pantano',water:'agua',road:'camino',plains:'llanura'})[t]; }

function selectTile(x, y) {
  const k = key(x, y);
  if (!state.revealed.has(k)) { notify('Esa zona aún está cubierta por la niebla.'); return; }
  state.selected = {x, y};
  renderMap();
  selectPanel('map', 'location-card');
  if (x === state.hero.x && y === state.hero.y) {
    const loc = tileLocation(x, y);
    if (loc?.type === 'castle') openCastle('cantoalba');
  }
  saveGame(true);
}
function travelDays(route) {
  // Aproximación: lo que queda hoy y después días completos.
  return 1 + Math.ceil(Math.max(0, route.cost - state.move) / maxMove());
}
// Como en los clásicos: si no llega hoy, avanza lo que puede y recuerda el destino.
function travelToSelection() {
  const full = pathTo(state.selected.x, state.selected.y, Infinity);
  const steps = (full?.path || []).filter(step => step.cost <= state.move);
  if (!steps.length) {
    notify(full?.path.length ? 'Mara no tiene movimiento suficiente hoy. Termina el día para continuar.' : 'No hay una ruta disponible para ese destino.');
    renderMap();
    return;
  }
  const target = { ...state.selected };
  const { x, y, cost } = steps[steps.length - 1];
  const arrived = x === target.x && y === target.y;
  state.move -= cost;
  state.asleep = false;
  state.destination = arrived ? null : target;
  for (const step of steps) revealAround(step.x, step.y);
  const previousPosition = { ...state.hero };
  state.hero = { x, y };
  centerMapAt(x, y);
  state.visited.add(key(x, y));
  revealAround(x, y);
  const loc = tileLocation(x, y);
  const encounter = hostileEncounter(loc);
  if (encounter) {
    state.lastSafePosition = previousPosition;
  } else {
    state.lastSafePosition = { x, y };
  }
  renderMap();
  if (loc?.type === 'castle') {
    openCastle('cantoalba');
    saveGame(true);
    return;
  }
  if (encounter) {
    startBattle(encounter, previousPosition);
    return;
  }
  notify(!arrived ? 'Mara avanza hacia su destino. Pulsa Mover cuando recupere movimiento.' : loc ? `Llegaste a ${loc.name}. Revisa la acción disponible en el panel.` : `Movimiento completado. Coste: ${cost}.`);
  saveGame(true);
}

function renderLocation() {
  const k = key(state.selected.x, state.selected.y);
  const loc = tileLocation(state.selected.x, state.selected.y);
  const name = document.querySelector('#location-name');
  const desc = document.querySelector('#location-description');
  const action = document.querySelector('#location-action');
  const art = document.querySelector('#location-art');
  const type = document.querySelector('#location-type');
  const enemyDetails = document.querySelector('#location-enemy-details');
  const enemyRoster = document.querySelector('#location-enemy-roster');
  const enemySummary = document.querySelector('#location-enemy-summary');
  action.title = '';
  action.onclick = null;
  const atHero = state.selected.x === state.hero.x && state.selected.y === state.hero.y;
  const route = atHero ? null : pathTo(state.selected.x, state.selected.y);
  const knownPlace = Boolean(loc && state.revealed.has(k));
  art.hidden = !knownPlace;
  art.replaceChildren(...(knownPlace ? [mapPlaceArt(loc.type)] : []));
  type.textContent = knownPlace ? mapPlaceLabel(loc, mapPlaceStatus(loc, k)) : 'Terreno';
  type.classList.toggle('hostile', knownPlace && mapPlaceStatus(loc, k) === 'hostile');
  enemyDetails.hidden = true;
  enemyRoster.replaceChildren();
  if (!state.revealed.has(k)) {
    name.textContent = 'Terreno cubierto'; desc.textContent = 'Explora desde una casilla cercana para descubrir qué hay aquí.';
    action.textContent = 'Sin acción disponible'; action.disabled = true; action.onclick = null; return;
  }
  if (!loc) {
    name.textContent = terrainName(terrainAt(state.selected.x, state.selected.y));
    if (atHero) {
      desc.textContent = 'Mara está aquí. Selecciona otra casilla para revisar la ruta y cuánto movimiento costará.';
      action.textContent = `Estás aquí · ${state.move} movimientos restantes`;
      action.disabled = true;
      action.onclick = null;
    } else if (route) {
      desc.textContent = 'Terreno descubierto. Confirma el movimiento para llevar a Mara hasta esta casilla.';
      action.textContent = `Mover a esta casilla · ${route.cost} mov.`;
      action.disabled = false;
      action.onclick = travelToSelection;
    } else if (pathTo(state.selected.x, state.selected.y, Infinity)) {
      desc.textContent = 'Está más lejos de lo que Mara puede andar hoy. Avanzará lo posible y recordará el destino.';
      action.textContent = 'Avanzar hacia aquí';
      action.disabled = state.move < 1;
      action.onclick = travelToSelection;
    } else {
      desc.textContent = 'No hay una ruta disponible: la casilla está bloqueada.';
      action.textContent = 'Sin ruta disponible';
      action.disabled = true;
      action.onclick = null;
    }
    return;
  }
  name.textContent = loc.name;
  desc.textContent = loc.description;
  const site = resourceSites[loc.type];
  if (site) desc.textContent += state.ownedSites.has(k) ? ` Bajo tu control: +${site.daily} ${site.label} al día.` : ` Al reclamar: +${site.initial} ${site.label}; después +${site.daily} al día.`;
  action.disabled = false;
  action.title = '';
  action.onclick = null;
  const encounter = hostileEncounter(loc);
  if (encounter) {
    enemyDetails.hidden = false;
    const troops = enemyGarrisons[encounter].troops;
    const total = troops.reduce((sum, troop) => sum + troop.count, 0);
    enemySummary.textContent = `Ver guarnición · ${total} enemigos en ${troops.length} grupos`;
    for (const troop of troops) {
      const row = document.createElement('li');
      const count = document.createElement('strong');
      count.textContent = troop.count;
      row.append(unitSprite(troop.kind), document.createTextNode(troop.name), count);
      enemyRoster.append(row);
    }
  }
  if (!atHero) {
    if (!route) {
      const long = pathTo(state.selected.x, state.selected.y, Infinity);
      action.textContent = long ? `Avanzar hacia aquí · ${travelDays(long)} días` : 'Sin ruta disponible';
      action.disabled = !long || state.move < 1;
      action.onclick = travelToSelection;
      return;
    }
    const entersCastle = loc.type === 'castle';
    action.textContent = encounter
      ? `Avanzar y combatir · ${route.cost} mov.`
      : entersCastle ? `Mover y entrar al bastión · ${route.cost} mov.` : `Mover para interactuar · ${route.cost} mov.`;
    action.disabled = false;
    action.onclick = travelToSelection;
    return;
  }
  if (loc.type === 'castle') {
    action.textContent = 'Entrar al castillo →'; action.onclick = () => openCastle('cantoalba');
  } else if (encounter) {
    action.textContent = 'Combatir'; action.onclick = () => startBattle(encounter);
  } else if (resourceSites[loc.type]) {
    const site = resourceSites[loc.type];
    if (state.ownedSites.has(k)) { action.textContent = `Controlado · +${site.daily} ${site.label}/día`; action.disabled = true; }
    else { action.textContent = `Reclamar · +${site.initial} ${site.label}`; action.onclick = () => claimSite(k); }
  } else if (loc.type === 'artifact' && !state.gathered.has(k)) {
    action.textContent = 'Recoger el anillo';
    action.onclick = () => { giveItem('watcher_ring'); state.gathered.add(k); state.visited.add(k); notify('Encontraste el Anillo del Vigía. Equípalo en la ficha de Mara.'); renderMap(); saveGame(true); };
  } else if (loc.type === 'study' && !state.flags.studiedElemental) {
    action.textContent = 'Estudiar Elemental · 1 esencia';
    action.disabled = state.resources.essence < 1;
    action.title = action.disabled ? 'Necesitas 1 de esencia.' : '';
    action.onclick = () => {
      if (state.resources.essence < 1) return;
      state.resources.essence -= 1; state.magicSchools.elemental = Math.min(3, state.magicSchools.elemental + 1); state.flags.studiedElemental = true;
      notify('Estudio completado: la maestría Elemental aumentó. Chispa arcana ahora es más potente.'); renderMap(); saveGame(true);
    };
  } else if (loc.type === 'village' && !state.flags.villageHelped && state.flags.banditsDefeated) {
    action.textContent = 'Devolver la cantera a la aldea';
    action.onclick = () => {
      state.flags.villageHelped = true; state.resources.gold += 200; state.resources.wood += 4; state.recruitStock.spearmen += 6;
      const gift = giveItem('mason_helmet');
      notify('La aldea reabre la cantera: +200 de oro, +4 de madera y 6 voluntarios para reclutar como lanceros.' + gift); renderMap(); saveGame(true);
    };
  } else if (loc.type === 'village' && !state.flags.villageAsked && !state.flags.villageHelped) {
    action.textContent = 'Escuchar a la aldea';
    action.onclick = () => { state.flags.villageAsked = true; revealAround(9, 1); notify('«Sin la cantera no comemos». Marcaron en tu mapa dónde acampan los saqueadores.'); renderMap(); saveGame(true); };
  } else if (loc.type === 'trail' && !state.flags.trailFound) {
    action.textContent = 'Preguntar al cuervo';
    action.onclick = () => {
      state.flags.trailFound = true; gainExperience(60);
      const gift = giveItem('elven_brooch');
      desc.textContent = '';
      notify('El cuervo vio a un viajero de orejas en punta seguir hacia el este, rumbo a las torres. La marca del tronco es suya.' + gift);
      renderMap(); saveGame(true); openLevelUp();
    };
  } else {
    action.textContent = {
      study: 'Santuario estudiado', artifact: 'Atalaya explorada', orcCamp: 'Avanzada derrotada', tower: 'Torre tomada',
      village: state.flags.villageHelped ? 'La cantera vuelve a trabajar' : 'La aldea espera noticias de la cantera',
      trail: 'Rastro confirmado: sigue al este', frontier: state.flags.chapterComplete ? 'El paso está abierto' : 'Toma las dos torres'
    }[loc.type] || 'Ya explorado';
    action.disabled = true;
  }
}
function gather(resource, amount, k) {
  state.resources[resource] += amount; state.gathered.add(k); state.visited.add(k);
  notify(`Recolectaste ${amount} de ${resource === 'wood' ? 'madera' : 'piedra'}.`); renderMap(); saveGame(true);
}
function claimSite(k) {
  const loc = locations[k], site = resourceSites[loc?.type];
  if (!site || state.ownedSites.has(k) || key(state.hero.x, state.hero.y) !== k || !state.revealed.has(k)) return false;
  state.ownedSites.add(k); state.visited.add(k); state.resources[loc.type] += site.initial;
  renderMap(); saveGame(true); notify(`Controlado: +${site.daily} ${site.label}/día. Recibes ${site.initial}.`);
  return true;
}
function builtWorks() {
  return [...state.buildings].filter(id => !['townHall', 'barracks', 'fort'].includes(id)).length;
}
function renderObjectives() {
  // Las metas de preparación quedan cumplidas aunque después haya bajas.
  if (builtWorks() >= 2) state.flags.bastionReady = true;
  if (totalArmy() >= ARMY_GOAL) state.flags.armyReady = true;
  const flags = state.flags;
  document.querySelector('.chapter-tag').textContent = '01';
  document.querySelector('#mission-name').textContent = 'Un bastión en ruinas';
  document.querySelector('#mission-copy').textContent = 'El consejero elfo partió a territorio orco y es la mejor pista para el rey. Reconstruye Cantoalba, forma un ejército y abre el paso.';
  const goals = [
    { done: flags.bastionReady, text: `Repara Cantoalba: levanta 2 obras${flags.bastionReady ? '' : ` (${builtWorks()}/2)`}`, next: 'Entra en Cantoalba y levanta dos obras.', target: '2,4' },
    { done: flags.armyReady, text: `Forma un ejército de ${ARMY_GOAL} soldados${flags.armyReady ? '' : ` (${totalArmy()}/${ARMY_GOAL})`}`, next: 'Recluta en Cantoalba y pasa las tropas a Mara.', target: '2,4' },
    { done: flags.towerOneTaken, text: 'Toma la torre de la entrada', next: 'Ve al este y asalta la primera torre del paso.', target: '16,5' },
    { done: flags.towerTwoTaken, text: 'Toma la torre de la salida', next: 'Asalta la segunda torre para abrir el paso.', target: '18,5' }
  ];
  const rows = goals.map(goal => {
    const row = document.createElement('div');
    row.className = `objective${goal.done ? ' done' : ''}`;
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    const check = document.createElement('span');
    check.className = 'objective-check';
    const text = document.createElement('span');
    text.textContent = goal.text;
    row.append(check, text);
    return row;
  });
  document.querySelector('#objective-list').replaceChildren(...rows);
  const pending = goals.find(goal => !goal.done);
  const nextTarget = flags.chapterComplete ? null : pending?.target;
  document.querySelector('#mission-next-copy').textContent = flags.chapterComplete
    ? 'Capítulo completado. El paso hacia territorio orco está abierto.' : pending?.next || '';
  const locate = document.querySelector('#mission-locate');
  const canLocate = Boolean(nextTarget && state.revealed.has(nextTarget));
  locate.hidden = !canLocate;
  locate.onclick = canLocate ? () => focusMissionTarget(nextTarget) : null;
  const optional = [
    [flags.villageHelped, 'Ayuda a la Aldea del Vado a reabrir su cantera.'],
    [flags.trailFound, 'Encuentra un rastro del consejero.']
  ].map(([done, text]) => {
    const line = document.createElement('p');
    line.textContent = `${done ? '✓ ' : '· '}${text}`;
    line.setAttribute('aria-label', `${done ? 'Objetivo opcional completado' : 'Objetivo opcional'}: ${text}`);
    return line;
  });
  const title = document.createElement('span');
  title.textContent = 'OPCIONAL';
  document.querySelector('#optional-objective').replaceChildren(title, ...optional);
}
function focusMissionTarget(targetKey) {
  if (!state.revealed.has(targetKey)) return;
  const [x, y] = targetKey.split(',').map(Number);
  state.selected = { x, y };
  centerMapAt(x, y);
  renderMap();
  selectPanel('map', 'location-card');
  tileRefs.get(targetKey)?.focus({ preventScroll: true });
  saveGame(true);
}
function renderResources() {
  for (const [k, value] of Object.entries(state.resources)) document.querySelector(`#${k}`).textContent = value;
  const production = siteProduction();
  document.querySelector('.resource-note').textContent = `Por día: +${production.gold} oro · +${production.wood} madera · +${production.stone} piedra · +${production.essence} esencia`;
}
function siteProduction() {
  const production = { gold: castleIncome('cantoalba'), wood: 0, stone: 0, essence: 0 };
  for (const k of state.ownedSites) {
    const type = locations[k]?.type;
    if (resourceSites[type]) production[type] += resourceSites[type].daily;
    if (type === 'fortress') production.gold += castleIncome('ceniza');
  }
  return production;
}
function equipmentBonus(stat) {
  return Object.values(state.equipment || {}).reduce((sum, itemId) => sum + (itemCatalog[itemId]?.bonuses?.[stat] || 0), 0);
}
function effectiveHeroStat(stat) { return (state.heroStats[stat] ?? 1) + equipmentBonus(stat); }
function maxMagic() { return state.heroMaxMagic + 3 * (effectiveHeroStat('knowledge') - 1); }
function maxMove() { return MAX_MOVE + equipmentBonus('move'); }
function showStory({ eyebrow, title, text, label, next, button }) {
  document.querySelector('#story-eyebrow').textContent = eyebrow;
  document.querySelector('#story-title').textContent = title;
  document.querySelector('#story-text').textContent = text;
  document.querySelector('#chapter-unlock-label').textContent = label;
  document.querySelector('#chapter-unlock-title').textContent = next;
  document.querySelector('#close-story').innerHTML = `${button} <span>→</span>`;
  document.querySelector('#story-modal').hidden = false;
}
function openStoryIntro() {
  showStory({
    eyebrow: 'CAPÍTULO I · EL ENCARGO',
    title: 'El bastión más pobre',
    text: 'El rey está en estasis: la corte cree que lo han envenenado. Tu maestro sospecha un veneno antiguo, y quien podría reconocerlo, el consejero elfo, partió a territorio orco unos días antes para rescatar a unos elfos secuestrados. El general te entrega pocos hombres y un bastión casi en ruinas. «La puerta no cierra y el almacén está vacío —dice la capitana Elen—. Primero levantamos esto. Después, las dos torres que cierran el paso».',
    label: 'CAPÍTULO I', next: 'Un bastión en ruinas', button: 'Llegar a Cantoalba'
  });
}
function openStoryEnding() {
  if (!state.flags.pendingEnding) return;
  showStory({
    eyebrow: 'CAPÍTULO I · CIERRE',
    title: 'El paso está abierto',
    text: 'La segunda torre cae. Al otro lado hay tierras que Mara no conoce y un pueblo que no puede tratar como parte de su reino. Ningún otro ejército quiere entrar: no habrá refuerzos humanos. Una guarnición sostendrá Cantoalba y ella cruzará con quienes hayan sobrevivido, siguiendo el rastro del consejero.',
    label: 'PRÓXIMO CAPÍTULO · EN PREPARACIÓN', next: 'La ley de los cuatro clanes', button: 'Volver al mapa'
  });
}
document.querySelector('#close-story').addEventListener('click', () => {
  state.flags.pendingEnding = false;
  document.querySelector('#story-modal').hidden = true;
  saveGame(true);
  openLevelUp();
});
function notify(message) {
  const el = document.querySelector('#toast'); el.textContent = message;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.textContent = ''; }, 4000);
}
function refreshSaveStatus() {
  const el = document.querySelector('#save-status'), load = document.querySelector('#load-game');
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    load.disabled = !raw;
    if (!raw) { el.textContent = 'Sin guardado'; return; }
    const data = JSON.parse(raw);
    el.textContent = data.savedAt ? `Guardado ${new Date(data.savedAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}` : 'Guardado disponible';
  } catch { el.textContent = 'Guardado no disponible'; load.disabled = true; }
}
function saveGame(quiet = false) {
  const payload = {
    version: 4, savedAt: new Date().toISOString(),
    state: { ...state, revealed: [...state.revealed], visited: [...state.visited], gathered: [...state.gathered], ownedSites: [...state.ownedSites], buildings: [...state.buildings] }
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    refreshSaveStatus();
    if (!quiet) notify('Partida guardada en este navegador.');
    return true;
  } catch {
    if (!quiet) notify('No se pudo guardar. Revisa el almacenamiento del navegador.');
    return false;
  }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) { notify('Todavía no hay una partida guardada.'); return; }
    const payload = JSON.parse(raw);
    if (![1, 2, 3, 4].includes(payload.version) || !payload.state) { notify('Ese guardado no coincide con esta versión del prototipo.'); return; }
    const saved = payload.state;
    Object.assign(state, saved, {
      revealed: new Set(saved.revealed || []), visited: new Set(saved.visited || []), gathered: new Set(saved.gathered || []), ownedSites: new Set(saved.ownedSites || []), buildings: new Set([...(saved.buildings || []), 'fort'])
    });
    state.campaignStarted = true;
    state.resources = { gold: 0, wood: 0, stone: 0, essence: 0, ...saved.resources };
    centerMapAt(state.hero.x, state.hero.y);
    lastCityWork = null;
    state.activeCastle = 'cantoalba';
    state.lastBuildDay = { ...saved.lastBuildDay };
    state.cenizaBuildings = Array.isArray(saved.cenizaBuildings) ? [...saved.cenizaBuildings] : [];
    state.garrisons = { cantoalba: { ...saved.garrisons?.cantoalba }, ceniza: { ...saved.garrisons?.ceniza } };
    if (state.revealed.size === 0) {
      revealAround(state.hero.x, state.hero.y);
      state.visited.add(key(state.hero.x, state.hero.y));
    }
    state.chapter = saved.chapter || 1;
    state.asleep = Boolean(saved.asleep);
    state.destination = saved.destination || null;
    state.army = { spearmen:0, archers:0, pikes:0, royalArchers:0, swordsmen:0, knights:0, trebuchets:0, griffins:0, ...(saved.army || {}) };
    state.recruitStock = { ...(saved.recruitStock || {}) };
    for (const unit of recruitData) {
      if (state.recruitStock[unit.id] == null) state.recruitStock[unit.id] = state.buildings.has(unit.building) ? weeklyGrowth(unit) : 0;
    }
    if (!state.heroStats) state.heroStats = { level: 1, xp: 0, nextXp: 100, attack: 2, defense: 2, stamina: 5, maxStamina: 5, pendingChoice: false };
    if (!state.heroMaxHP) state.heroMaxHP = 18;
    if (!state.heroMaxMagic) state.heroMaxMagic = 6;
    if (!state.inventory) state.inventory = [];
    state.heroStats = { power: 1, knowledge: 1, ...state.heroStats };
    if (!state.equipment) state.equipment = { helmet: null, armor: null, pants: null, boots: null, gloves: null, rightWeapon: null, leftHand: null, amulet: null, rightRing: null, leftRing: null };
    if (!state.magicSchools) state.magicSchools = { elemental: 1, vital: 1, umbral: 0, arcane: 0 };
    state.flags = { ...chapterFlags(), ...(saved.flags || {}) };
    state.lastSafePosition = { ...(saved.lastSafePosition || (hostileEncounter(tileLocation(state.hero.x, state.hero.y)) ? { x: 2, y: 4 } : state.hero)) };
    if (state.battle && state.battle.version !== 2) {
      if (!state.battle.result) {
        state.hero = { ...state.lastSafePosition };
        state.selected = { ...state.lastSafePosition };
      }
      state.battle = null;
    }
    document.querySelectorAll('.modal-backdrop').forEach(modal => { modal.hidden = true; });
    if (state.screen === 'battle' && !state.battle) state.screen = 'map';
    renderMap(); showScreen(state.screen || 'map');
    if (state.flags.pendingEnding) openStoryEnding(); else openLevelUp();
    refreshSaveStatus(); notify('Partida cargada.');
  } catch {
    notify('No se pudo cargar la partida guardada.');
  }
}
function showOpeningScreen() {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* storage may be unavailable */ }
  const continueButton = document.querySelector('#continue-campaign');
  continueButton.hidden = !hasSave;
  document.querySelector('#start-new-campaign').textContent = hasSave ? 'Nueva campaña' : 'Comenzar campaña';
  document.querySelector('#opening-save-hint').textContent = hasSave
    ? 'Hay una partida guardada en este navegador. Puedes continuarla o empezar otra.'
    : 'Reconstruye Cantoalba, forma un ejército y abre el paso hacia territorio orco.';
  document.querySelector('#opening-modal').hidden = false;
}
document.querySelector('#start-new-campaign').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar una campaña nueva reemplazará la partida guardada de este navegador. ¿Continuar?')) return;
  try { localStorage.removeItem(SAVE_KEY); } catch { /* save is optional */ }
  Object.assign(state, createInitialState()); state.campaignStarted = true;
  lastCityWork = null;
  mapCamera.mode = 'near'; centerMapAt(state.hero.x, state.hero.y);
  revealAround(state.hero.x, state.hero.y);
  state.visited.add(key(state.hero.x, state.hero.y));
  document.querySelector('#opening-modal').hidden = true;
  renderMap(); showScreen('map'); saveGame(true); openStoryIntro();
});
document.querySelector('#continue-campaign').addEventListener('click', () => {
  document.querySelector('#opening-modal').hidden = true;
  loadGame();
});
function showScreen(screen) {
  hideEnemyPreview();
  state.screen = screen;
  document.querySelector('.app-shell').dataset.screen = screen;
  document.querySelector('#end-day').hidden = screen !== 'map';
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  document.querySelector(`#${screen}-screen`).classList.add('active');
  document.querySelector('#screen-title').textContent = screen === 'map' ? 'Un bastión en ruinas' : screen === 'castle' ? castleName(state.activeCastle) : 'Combate';
  if (screen === 'castle') renderCastle();
  if (screen === 'battle' && state.battle) renderBattle();
}

let lastCityWork = null;
function castleName(id) {
  return id === 'ceniza' ? 'Bastión de Ceniza' : 'Bastión de Cantoalba';
}
function castleIncome(id) {
  if (id === 'cantoalba') return Math.max(...contentData.factions.human.buildings.filter(item => state.buildings.has(item.id)).map(item => item.effects?.income || 0), 0);
  return 50 + (state.cenizaBuildings.includes('storehouse') ? 25 : 0)
    + (state.cenizaBuildings.includes('tollgate') ? 25 : 0)
    + (state.cenizaBuildings.includes('fortifiedStorehouse') ? 25 : 0)
    + (state.cenizaBuildings.includes('tradeGate') ? 25 : 0);
}
function openCastle(id) {
  if (state.screen !== 'map' || (id === 'ceniza' && !state.flags.fortressCaptured)) return;
  state.activeCastle = id;
  castleUi.selected = null;
  castleUi.split = false;
  showScreen('castle');
}
document.querySelectorAll('[data-castle]').forEach(button => {
  button.addEventListener('click', () => openCastle(button.dataset.castle));
});
function locateHero() {
  state.selected = { ...state.hero };
  centerMapAt(state.hero.x, state.hero.y);
  renderMap();
}
document.querySelector('#minimap').addEventListener('click', event => {
  if (!event.detail) { locateHero(); return; }
  const rect = document.querySelector('#minimap-grid').getBoundingClientRect();
  const x = Math.max(0, Math.min(W - 1, Math.floor((event.clientX - rect.left) * W / rect.width)));
  const y = Math.max(0, Math.min(H - 1, Math.floor((event.clientY - rect.top) * H / rect.height)));
  mapCamera.mode = 'near'; centerMapAt(x, y); renderMap();
});
document.querySelector('#map-view-toggle').addEventListener('click', () => {
  mapCamera.mode = mapCamera.mode === 'all' ? 'near' : 'all';
  if (mapCamera.mode === 'near') centerMapAt(state.hero.x, state.hero.y);
  renderMap();
});
document.querySelector('#map-center-hero').addEventListener('click', locateHero);
for (const button of document.querySelectorAll('[data-map-pan]')) button.addEventListener('click', () => {
  const direction = button.dataset.mapPan;
  const size = nearMapSize();
  mapCamera.x = Math.max(0, Math.min(W - size.width, mapCamera.x + (direction === 'left' ? -4 : direction === 'right' ? 4 : 0)));
  mapCamera.y = Math.max(0, Math.min(H - size.height, mapCamera.y + (direction === 'up' ? -3 : direction === 'down' ? 3 : 0)));
  renderMap();
});
mapGrid.addEventListener('keydown', event => {
  const delta = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
  const cell = event.target.closest('.tile'); if (!delta || !cell) return;
  event.preventDefault();
  const x = Number(cell.dataset.x) + delta[0], y = Number(cell.dataset.y) + delta[1];
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  if (!tileRefs.has(key(x,y))) { centerMapAt(x,y); renderMap(); }
  tileRefs.get(key(x,y))?.focus({preventScroll:true});
});
function selectPanel(group, id) {
  for (const button of document.querySelectorAll(`[data-${group}-panel]`)) {
    const active = button.getAttribute('aria-controls') === id;
    button.setAttribute('aria-pressed', String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
  }
}
document.querySelectorAll('[data-map-panel]').forEach(button => {
  button.addEventListener('click', () => selectPanel('map', button.getAttribute('aria-controls')));
});
document.querySelectorAll('.back-to-map').forEach(button => button.addEventListener('click', () => showScreen('map')));
function canStillMove() {
  return [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dy]) => pathTo(state.hero.x + dx, state.hero.y + dy));
}
// El destino de Mover es la casilla elegida o, si no hay otra, el que quedó pendiente.
function orderTarget() {
  const { x, y } = state.selected;
  return x === state.hero.x && y === state.hero.y ? state.destination : state.selected;
}
function renderOrders() {
  const sleep = document.querySelector('#order-sleep');
  sleep.setAttribute('aria-pressed', String(state.asleep));
  sleep.querySelector('span').textContent = state.asleep ? 'Despertar' : 'Dormir';
  document.querySelector('.hero-selector').classList.toggle('asleep', state.asleep);
  const target = orderTarget();
  const route = target && pathTo(target.x, target.y, Infinity);
  document.querySelector('#order-move').disabled = !route?.path.length || route.path[0].cost > state.move;
}
function toggleSleep() {
  state.asleep = !state.asleep;
  renderOrders(); saveGame(true);
  notify(state.asleep ? 'Mara descansa: podrás terminar el día sin aviso.' : 'Mara está despierta.');
}
function moveOrder() {
  const target = orderTarget();
  if (!target) return;
  state.selected = { x: target.x, y: target.y };
  travelToSelection();
}
document.querySelector('#order-sleep').addEventListener('click', toggleSleep);
document.querySelector('#order-move').addEventListener('click', moveOrder);
document.querySelector('#order-spells').addEventListener('click', () => openSpellbook());
document.addEventListener('keydown', event => {
  if (state.screen !== 'map' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (document.querySelector('.modal-backdrop:not([hidden]), dialog[open]') || event.target.matches?.('input, select, textarea')) return;
  const button = document.querySelector({ z: '#order-sleep', m: '#order-move', c: '#order-spells', h: '.hero-selector' }[event.key.toLowerCase()] || null);
  if (button && !button.disabled) { event.preventDefault(); button.click(); }
});
document.querySelector('#end-day').addEventListener('click', () => {
  if (state.battle && !state.battle.result) return;
  if (!state.asleep && canStillMove() && !window.confirm(`A Mara le quedan ${state.move} movimientos. ¿Terminar el día?`)) return;
  const production = siteProduction();
  const previousWeek = Math.floor((state.day - 1) / 7) + 1;
  state.day += 1; state.move = maxMove();
  for (const [resource, amount] of Object.entries(production)) state.resources[resource] += amount;
  const weekNumber = Math.floor((state.day - 1) / 7) + 1;
  const newWeek = weekNumber > previousWeek;
  if (newWeek) replenishRecruitStock();
  state.heroMagic = Math.min(maxMagic(), state.heroMagic + 2);
  revealAround(state.hero.x, state.hero.y); renderMap(); saveGame(true);
  notify(`Día ${state.day}: ingresos recibidos · ${maxMove()} movimientos.${newWeek ? ' Reservas renovadas.' : ''}`);
});
document.querySelector('#save-game').addEventListener('click', () => saveGame(false));
document.querySelector('#load-game').addEventListener('click', loadGame);



const humanFactionData = contentData.factions.human;
const buildingData = humanFactionData.buildings;
const cenizaBuildingData = [
  { id: 'storehouse', name: 'Almacén de la frontera', desc: '+25 de oro al día.', cost: { gold: 220, wood: 2 }, icon: '⌂' },
  { id: 'tollgate', name: 'Puesto de peaje', desc: '+25 de oro al día.', cost: { gold: 280, stone: 3 }, needs: ['storehouse'], icon: '◈' },
  { id: 'fortifiedStorehouse', name: 'Almacén Fortificado', artFile: 'art/storehouse-nivel-2.png', desc: 'Almacén ampliado: produce 50 de oro al día, +25 sobre el nivel I.', cost: { gold: 350, wood: 3, stone: 4 }, needs: ['storehouse'], upgradeOf: 'storehouse' },
  { id: 'tradeGate', name: 'Puerta del Comercio', artFile: 'art/tollgate-nivel-2.png', desc: 'Peaje ampliado: produce 50 de oro al día, +25 sobre el nivel I.', cost: { gold: 400, wood: 3, stone: 5 }, needs: ['tollgate'], upgradeOf: 'tollgate' }
];
const recruitData = humanFactionData.units.filter(unit => unit.recruit).map(unit => ({
  id: unit.id, name: unit.name, building: unit.buildingId, cost: unit.recruit.cost,
  amount: unit.recruit.groupSize, growth: unit.recruit.weeklyGrowth, icon: unit.icon
}));
function weeklyGrowth(unit) {
  const built = buildingData.filter(building => state.buildings.has(building.id));
  const base = unit.growth + built.reduce((sum, building) => sum + (building.effects?.weeklyGrowth?.[unit.id] || 0), 0);
  // La fortaleza multiplica todo el crecimiento; cuenta el nivel más alto construido.
  return Math.floor(base * Math.max(1, ...built.map(building => building.effects?.growthMultiplier || 1)));
}
// Primer edificio de una cadena de mejoras: identifica su parcela en la ciudad.
function slotOf(catalog, item) {
  return item.upgradeOf ? slotOf(catalog, catalog.find(entry => entry.id === item.upgradeOf)) : item.id;
}
function evolutionUnitCost(unit) {
  const discount = buildingData.reduce((max, building) => Math.max(max, state.buildings.has(building.id) ? building.effects?.evolutionDiscount || 0 : 0), 0);
  return Math.max(1, Math.floor(unit.perUnit * (1 - discount)));
}
function replenishRecruitStock() {
  for (const unit of recruitData) {
    if (!state.buildings.has(unit.building)) continue;
    state.recruitStock[unit.id] = (state.recruitStock[unit.id] || 0) + weeklyGrowth(unit);
  }
}
// Al terminar una obra, la reserva recibe la tropa nueva o el crecimiento extra.
function addRecruitStockForBuilding(buildingId, growthBefore) {
  for (const unit of recruitData) {
    if (!state.buildings.has(unit.building)) continue;
    const added = unit.building === buildingId ? weeklyGrowth(unit) : weeklyGrowth(unit) - growthBefore[unit.id];
    if (added > 0) state.recruitStock[unit.id] = (state.recruitStock[unit.id] || 0) + added;
  }
}
const unitNameById = new Map(humanFactionData.units.map(unit => [unit.id, unit.name]));
const evolveData = humanFactionData.evolutions.map(evolution => ({
  ...evolution, fromName: unitNameById.get(evolution.from), toName: unitNameById.get(evolution.to)
}));
const costText = cost => Object.entries(cost).map(([k,v]) => `${v} ${({gold:'oro',wood:'madera',stone:'piedra',essence:'esencia'})[k]}`).join(' · ') || 'Inicial';
function canAfford(cost) { return Object.entries(cost).every(([k,v]) => state.resources[k] >= v); }
const buildingArtOrder = ['townHall', 'barracks', 'gallery', 'stables', 'workshop', 'aerie', 'training', 'storehouse', 'tollgate'];
// La fortaleza reutiliza la ilustración de la puerta con torres.
const artIndexOf = item => {
  const slot = slotOf([...buildingData, ...cenizaBuildingData], item);
  return buildingArtOrder.indexOf(slot === 'fort' ? 'tollgate' : slot);
};
function buildingArt(item) {
  const art = document.createElement('span');
  const index = artIndexOf(item);
  art.className = 'building-art';
  art.dataset.level = item.upgradeOf ? '2' : '1';
  if (item.artFile) {
    art.classList.add('building-art-unique');
    art.style.backgroundImage = `url("${item.artFile}")`;
    art.style.backgroundSize = 'cover';
  }
  art.style.backgroundPosition = item.artFile ? 'center' : `${index % 3 * 50}% ${Math.floor(index / 3) * 50}%`;
  art.setAttribute('aria-hidden', 'true');
  return art;
}
function showCastleDetail({ title, art, description, facts, action, reason, confirm, controls }) {
  const dialog = document.querySelector('#castle-detail');
  document.querySelector('#castle-detail-title').textContent = title;
  document.querySelector('#castle-detail-art').replaceChildren(art);
  document.querySelector('#castle-detail-description').textContent = description;
  const list = document.querySelector('#castle-detail-facts');
  list.replaceChildren();
  for (const [label, value] of facts) {
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = label;
    detail.textContent = value;
    list.append(term, detail);
  }
  const button = document.querySelector('#castle-detail-action');
  document.querySelector('#castle-detail-controls').replaceChildren();
  document.querySelector('#castle-detail-reason').textContent = reason || '';
  button.textContent = action || 'Construido';
  button.disabled = Boolean(reason);
  button.onclick = event => {
    dialog.close();
    confirm({ animate: event.detail > 0 });
  };
  if (controls) controls();
  dialog.showModal();
}
function heroAtCastle(id) {
  return key(state.hero.x, state.hero.y) === (id === 'ceniza' ? '8,1' : '2,4');
}
function scaledCost(cost, amount) {
  return Object.fromEntries(Object.entries(cost).map(([resource, value]) => [resource, value * amount]));
}
function affordableCount(cost) {
  return Math.max(0, Math.min(...Object.entries(cost).filter(([, value]) => value > 0)
    .map(([resource, value]) => Math.floor((state.resources[resource] || 0) / value))));
}
function quantityControls(max, label, update, destinationOptions, initial = 1) {
  const container = document.querySelector('#castle-detail-controls');
  const field = document.createElement('label');
  field.className = 'quantity-label';
  field.textContent = label;
  const bar = document.createElement('div'); bar.className = 'quantity-bar';
  const input = document.createElement('input');
  input.type = 'number'; input.min = '1'; input.max = String(max); input.step = '1'; input.value = String(initial);
  const slider = document.createElement('input');
  slider.type = 'range'; slider.min = '1'; slider.max = String(max); slider.value = String(initial);
  slider.setAttribute('aria-label', `${label} (deslizador)`);
  input.setAttribute('aria-label', label);
  const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', 'Reducir cantidad');
  const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', 'Aumentar cantidad');
  const all = document.createElement('button'); all.type = 'button'; all.textContent = `Máximo (${max})`;
  bar.append(minus, input, plus, all); field.append(slider, bar); container.append(field);
  let destination;
  if (destinationOptions) {
    const target = document.createElement('label'); target.className = 'quantity-label'; target.textContent = 'Destino de los reclutas';
    destination = document.createElement('select'); destination.setAttribute('aria-label', 'Destino de los reclutas');
    for (const [value, label] of destinationOptions) {
      const option = document.createElement('option'); option.value = value; option.textContent = label; destination.append(option);
    }
    target.append(destination); container.append(target);
  }
  const preview = document.createElement('p'); preview.className = 'quantity-preview'; preview.setAttribute('aria-live', 'polite'); container.append(preview);
  const refresh = () => {
    const count = Number(input.value);
    const valid = Number.isInteger(count) && count >= 1 && count <= max;
    input.setAttribute('aria-invalid', String(!valid));
    if (valid) slider.value = String(count);
    document.querySelector('#castle-detail-action').disabled = !valid;
    document.querySelector('#castle-detail-reason').textContent = valid ? '' : `Elige una cantidad entre 1 y ${max}.`;
    if (valid) preview.textContent = update(count, destination?.value);
    minus.disabled = !valid || count <= 1; plus.disabled = !valid || count >= max;
  };
  input.oninput = refresh;
  slider.oninput = () => { input.value = slider.value; refresh(); };
  minus.onclick = () => { input.value = String(Math.max(1, Number(input.value) - 1)); refresh(); };
  plus.onclick = () => { input.value = String(Math.min(max, Number(input.value) + 1)); refresh(); };
  all.onclick = () => { input.value = String(max); refresh(); };
  if (destination) destination.onchange = refresh;
  refresh();
}
function totalArmy() { return Object.values(state.army).reduce((sum, n) => sum + n, 0); }
function renderArmyCount() {
  const el = document.querySelector('#castle-army-count');
  if (el) el.textContent = `${totalArmy()} con Mara · ${Object.values(state.garrisons[state.activeCastle] || {}).reduce((sum, count) => sum + count, 0)} en el castillo`;

}

function factionEncounter(factionId, groups) {
  const faction = contentData.factions[factionId];
  const unitsById = new Map(faction.units.map(unit => [unit.id, unit]));
  const troops = groups.map(([unitId, count]) => {
    const unit = unitsById.get(unitId);
    return { ...unit.battle, kind: unit.battle.spriteKey || unit.id, name: unit.name, count };
  });
  return { avatar: troops[0].kind, troops };
}
const banditArcher = count => ({ kind: 'enemyArchers', name: 'Arqueros saqueadores', count, hp: 6, attack: 5, defense: 3, damage: [2, 3], speed: 4, shots: 12 });
const bandit = count => ({ kind: 'raiders', name: 'Saqueadores', count, hp: 8, attack: 5, defense: 4, damage: [1, 3], speed: 5 });
const enemyGarrisons = {
  quarryBandits: { avatar: 'raiders', troops: [banditArcher(3), bandit(5)] },
  goldBandits: { avatar: 'enemyArchers', troops: [banditArcher(8), bandit(12)] },
  crystals: {
    avatar: 'sentinel',
    troops: [
      { kind: 'sentinel', name: 'Custodios de piedra', count: 7, hp: 20, attack: 7, defense: 9, damage: [3, 5], speed: 3 },
      { kind: 'wisp', name: 'Brasas azules', count: 10, hp: 9, attack: 7, defense: 4, damage: [2, 4], speed: 6, shots: 10 }
    ]
  },
  orcScouts: factionEncounter('orc', [['raiders', 8], ['warArchers', 6], ['bonebreakers', 4], ['boarRiders', 3]]),
  towerOne: factionEncounter('orc', [['bonebreakers', 12], ['warArchers', 15], ['raiders', 21]]),
  towerTwo: factionEncounter('orc', [['bonebreakers', 19], ['warArchers', 22], ['boarRiders', 8], ['raiders', 29]])
};
const rewards = {
  quarryBandits: { item: 'road_boots', gold: 100, text: 'Los saqueadores abandonan la cantera. Ganas 100 de oro; la aldea querrá saberlo.' },
  goldBandits: { gold: 200, text: 'La mina queda libre. Ganas 200 de oro y ya puedes reclamarla.' },
  crystals: { item: 'blue_stone', gold: 80, essence: 1, text: 'Los custodios se apagan. Ganas 80 de oro y 1 de esencia.' },
  orcScouts: { item: 'scout_gloves', gold: 130, text: 'La avanzada orca abandona los accesos. Ganas 130 de oro.' },
  towerOne: { item: 'tower_blade', gold: 250, text: 'La torre de la entrada es tuya. El paso sigue cerrado mientras resista la segunda.' },
  towerTwo: { gold: 400, text: 'La torre de la salida cae. El paso hacia territorio orco está abierto.' }
};
function startBattle(scenario, returnPosition = state.lastSafePosition) {
  const army = humanFactionData.units.filter(unit => (state.army[unit.id] || 0) > 0)
    .map(unit => ({ ...unit.battle, kind: unit.id, name: unit.name, count: state.army[unit.id] }));
  const garrison = enemyGarrisons[scenario];
  state.battle = CombatRules.create({
    scenario, army, enemies: garrison.troops,
    hero: {
      attack: effectiveHeroStat('attack'), defense: effectiveHeroStat('defense'),
      magic: state.heroMagic, power: effectiveHeroStat('power'), schools: { ...state.magicSchools },
      morale: state.flags.bastionReady ? 1 : 0, luck: state.flags.villageHelped ? 1 : 0
    },
    returnPosition: returnPosition || { x: 2, y: 4 }
  });
  showScreen('battle');
  saveGame(true);
}
function gainExperience(amount) {
  const stats = state.heroStats;
  stats.xp += amount;
  if (stats.xp >= stats.nextXp) {
    stats.xp -= stats.nextXp;
    stats.level += 1;
    stats.nextXp = Math.round(stats.nextXp * 1.5);
    stats.pendingChoice = true;
  }
}
function openLevelUp() {
  if (state.heroStats.pendingChoice) {
    document.querySelector('#level-up-modal').hidden = false;
    document.querySelector('[data-upgrade="elemental"]').disabled = state.magicSchools.elemental >= 3;
  }
}
document.querySelectorAll('.level-options button').forEach(button => button.addEventListener('click', () => {
  if (!state.heroStats.pendingChoice) return;
  if (button.dataset.upgrade === 'attack') state.heroStats.attack += 1;
  if (button.dataset.upgrade === 'defense') state.heroStats.defense += 1;
  if (button.dataset.upgrade === 'power') state.heroStats.power += 1;
  if (button.dataset.upgrade === 'knowledge') state.heroStats.knowledge += 1;
  if (button.dataset.upgrade === 'elemental') state.magicSchools.elemental = Math.min(3, state.magicSchools.elemental + 1);
  state.heroStats.pendingChoice = false;
  document.querySelector('#level-up-modal').hidden = true;
  renderMap(); saveGame(true); notify(`Mejora aplicada: +1 ${{ attack: 'Ataque', defense: 'Defensa', power: 'Potencia', knowledge: 'Sabiduría', elemental: 'Maestría elemental' }[button.dataset.upgrade]}.`);
}));
function endBattle(result) {
  const b = state.battle;
  if (!b || b.settled) return;
  b.settled = true;
  b.result = result;
  b.auto = false;
  b.activeId = null;
  const survivors = () => {
    for (const unit of b.units) if (unit.side === 'player') state.army[unit.kind] = unit.count;
  };
  if (result === 'victory') {
    const reward = rewards[b.scenario];
    state.flags[encounterFlags[b.scenario]] = true;
    survivors();
    state.lastSafePosition = { ...state.hero };
    state.resources.gold += reward.gold;
    state.resources.essence += reward.essence || 0;
    gainExperience(b.scenario.startsWith('tower') ? 200 : 120);
    b.summary = reward.text + (reward.item ? giveItem(reward.item) : '');
    if (b.scenario === 'towerTwo') { state.flags.chapterComplete = true; state.flags.pendingEnding = true; }
  } else {
    const home = result === 'retreat' ? b.returnPosition : { x: 2, y: 4 };
    if (result === 'retreat') survivors();
    else {
      // Perder cuesta el ejército entero; una escolta mínima evita quedar sin salida.
      for (const kind of Object.keys(state.army)) state.army[kind] = 0;
      state.army.spearmen = 3;
      state.move = 0;
    }
    state.hero = { ...home };
    state.selected = { ...home };
    state.lastSafePosition = { ...home };
    b.summary = result === 'retreat'
      ? `Mara se retira. El enemigo sigue en su puesto y no hay recompensa. Te quedan ${state.move} movimientos.`
      : 'Mara regresa a Cantoalba con una escolta de 3 lanceros. El enemigo sigue en su puesto.';
  }
  renderResources();
  saveGame(true);
}
const unitSpriteOrder = [
  'hero', 'spearmen', 'archers', 'pikes',
  'royalArchers', 'swordsmen', 'knights', 'trebuchets',
  'griffins', 'enemyArchers', 'raiders', 'sentinel',
  'wisp', 'ashguards', 'fortArchers', 'warden'
];

function unitSprite(kind) {
  const index = Math.max(0, unitSpriteOrder.indexOf(kind));
  const sprite = document.createElement('span');
  sprite.className = 'unit-sprite';
  sprite.style.backgroundPosition = `${(index % 4) * 100 / 3}% ${Math.floor(index / 4) * 100 / 3}%`;
  sprite.setAttribute('aria-hidden', 'true');
  return sprite;
}

revealAround(state.hero.x, state.hero.y);
state.visited.add(key(state.hero.x, state.hero.y));
renderMap();
refreshSaveStatus();
showOpeningScreen();

matchMedia('(max-width: 599px)').addEventListener('change', () => { if (state.screen === 'map') { centerMapAt(state.hero.x, state.hero.y); renderMap(); } });
