const W = 20;
const H = 12;
const MAX_MOVE = 12;
const SAVE_KEY = 'cantoalba-save-v1';
const contentData = window.STRATEGY_CONTENT;
const maraProfile = contentData.heroProfiles.mara;
function createInitialState() {
  const startingHero = maraProfile.starting;
  return {
    screen: 'map', chapter: 1, day: 1, move: MAX_MOVE, campaignStarted: false,
    activeCastle: 'cantoalba', lastBuildDay: {}, cenizaBuildings: [], garrisons: { cantoalba: {}, ceniza: {} },
    resources: { gold: 700, wood: 8, stone: 6, essence: 1 },
    hero: { ...startingHero.position }, lastSafePosition: { ...startingHero.position }, heroHP: startingHero.hp, heroMaxHP: startingHero.hp, heroMagic: startingHero.magic, heroMaxMagic: startingHero.magic, heroStats: { ...startingHero.stats, pendingChoice: false }, selected: { ...startingHero.position },
    army: { spearmen: 8, archers: 4, pikes: 0, royalArchers: 0, swordsmen: 0, knights: 0, trebuchets: 0, griffins: 0 }, recruitStock: { spearmen: 12, archers: 0, swordsmen: 8, knights: 0, trebuchets: 0, griffins: 0 }, buildings: new Set(['townHall', 'barracks']), inventory: [],
    equipment: { helmet: null, armor: null, pants: null, boots: null, gloves: null, rightWeapon: null, leftHand: null, amulet: null, rightRing: null, leftRing: null },
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(),
    flags: { caravanFound: false, encounterWon: false, survivors: false, tablet: false, studiedElemental: false, pendingEnding: false, endingSeen: false, chapterUnlocked: false, ruinsFound: false, ruinsGuardiansDefeated: false, runeRecovered: false, chapter2Complete: false, orcScoutsDefeated: false, fortressCaptured: false },
    magicSchools: { ...startingHero.magicSchools }, battle: null
  };
}
const state = createInitialState();

const locations = {
  '2,4': { name: 'Bastión de Cantoalba', type: 'castle', description: 'Una fortaleza de frontera resguardada entre colinas. Es tu base de operaciones.' },
  '4,1': { name: 'Atalaya del vigía', type: 'artifact', description: 'La torre está derruida, pero un pequeño anillo de plata sigue oculto entre las piedras.' },
  '6,1': { name: 'Santuario de las brasas', type: 'study', description: 'Las runas del altar enseñan a concentrar la energía elemental. Una ofrenda de esencia puede profundizar la maestría.' },
  '5,3': { name: 'Claro de los leñadores', type: 'wood', description: 'Árboles marcados para tala. Puedes reunir madera para las obras del bastión.' },
  '7,5': { name: 'Rastro de la caravana', type: 'caravan', description: 'Ruedas partidas y huellas se pierden entre los matorrales. Hay voces débiles al otro lado del arroyo.' },
  '9,1': { name: 'Mina de piedra gris', type: 'stone', description: 'Una vieja cantera de la frontera. Aún queda piedra aprovechable.' },
  '10,2': { name: 'Observatorio antiguo', type: 'observatory', description: 'La cúpula está abierta al cielo. Una tablilla tallada brilla entre los escombros.' },
  '11,0': { name: 'Umbral de las ruinas', type: 'ruins', description: 'Un arco de piedra se hunde en la ladera. Un sello cubre la entrada, y una luz late bajo sus runas.' },
  '9,6': { name: 'Campamento de la avanzada', type: 'orcCamp', description: 'Una patrulla orca vigila un paso lateral. Sus exploradores también buscan rastros de los sellos.' },
  '0,3': { name: 'Mina de oro del Oeste', type: 'gold', description: 'Una veta de oro junto al camino occidental. Reclámala para financiar las obras de Cantoalba.' },
  '1,6': { name: 'Aserradero del Robledal', type: 'wood', description: 'Un campamento maderero cercano al bastión. Produce madera para construir y mejorar edificios.' },
  '4,6': { name: 'Cantera de Cantoalba', type: 'stone', description: 'Piedra de buena calidad al sur del castillo, lista para levantar murallas y nuevas torres.' },
  '6,6': { name: 'Cristales del Arroyo', type: 'essence', description: 'Cristales de esencia afloran junto al arroyo. Su producción permite estudiar magia y ampliar el aviario.' },
  '10,8': { name: 'Mina de oro del Valle', type: 'gold', description: 'Una explotación aurífera al final de la ruta del valle.' },
  '13,3': { name: 'Aserradero de Pinos Altos', type: 'wood', description: 'Una reserva de madera en los bosques de la frontera oriental.' },
  '14,1': { name: 'Yacimiento de Luz Azul', type: 'essence', description: 'Una veta de cristales que alimenta los estudios arcanos y las obras más avanzadas.' },
  '15,8': { name: 'Cantera de las Lomas', type: 'stone', description: 'Amplios bancos de piedra abastecen las ampliaciones de la ciudad.' },
  '18,3': { name: 'Mina de oro del Amanecer', type: 'gold', description: 'Las colinas del este esconden una tercera fuente de oro para el reino.' },
  '18,10': { name: 'Cristales de la Frontera', type: 'essence', description: 'Un yacimiento remoto que asegura esencia para las construcciones míticas.' },
  '8,1': { name: 'Bastión de Ceniza', type: 'fortress', description: 'Una fortaleza fronteriza controlada por los guardianes. Sus almenas dominan el paso hacia la montaña.' }
};

const terrainOverrides = {
  '2,4': 'road', '3,4': 'road', '4,4': 'road', '5,4': 'road', '6,4': 'road', '7,4': 'road',
  '7,5': 'marsh', '8,5': 'marsh', '8,4': 'water', '8,3': 'water', '9,1': 'hill', '10,2': 'hill',
  '5,3': 'forest', '4,2': 'forest', '3,2': 'forest', '9,3': 'forest', '4,1': 'hill', '9,6': 'hill', '11,0': 'hill', '8,1': 'hill'
};
// Caminos transitables hacia las explotaciones y las nuevas regiones.
for (let x = 0; x < W; x++) terrainOverrides[key(x, 7)] = 'road';
for (let y = 0; y < H; y++) terrainOverrides[key(12, y)] = 'road';
for (const [x, y] of [[0,3],[0,4],[1,4],[1,5],[1,6],[4,5],[4,6],[6,5],[6,6],[9,7],[10,8],[13,3],[14,1],[15,8],[18,3],[18,10]]) terrainOverrides[key(x,y)] = 'road';

const terrainSymbols = { forest: '♧', hill: '⌃', marsh: '≈', water: '∿', road: '·', plains: '' };
const equipmentSlots = [
  ['helmet','Casco'],['armor','Armadura'],['pants','Pantalón'],['boots','Botas'],['gloves','Guantes'],
  ['rightWeapon','Arma derecha'],['leftHand','Mano izquierda'],['amulet','Amuleto'],['rightRing','Anillo derecho'],['leftRing','Anillo izquierdo']
];
const itemCatalog = {
  watcher_ring: { name: 'Anillo del Vigía', slot: 'rightRing', description: '+1 Ataque', bonuses: { attack: 1 } }
};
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
function pathTo(tx, ty) {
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
      if (terrainAt(x, y) === 'water') continue;
      const cost = cur.cost + moveCost(x, y);
      if (cost > state.move || (best.has(k) && best.get(k) <= cost)) continue;
      best.set(k, cost);
      queue.push({ x, y, cost, path: [...cur.path, { x, y }] });
    }
  }
  return null;
}
function tileLocation(x, y) {
  if (['11,0','8,1'].includes(key(x,y)) && state.chapter < 2) return null;
  if (key(x,y) === '9,6' && state.chapter < 2) return null;
  return locations[key(x, y)];
}
function hostileEncounter(location) {
  if (location?.type === 'caravan' && !state.flags.encounterWon) return 'caravan';
  if (location?.type === 'ruins' && !state.flags.ruinsGuardiansDefeated && !state.flags.runeRecovered) return 'ruins';
  if (location?.type === 'orcCamp' && !state.flags.orcScoutsDefeated) return 'orcScouts';
  if (location?.type === 'fortress' && !state.flags.fortressCaptured) return 'fortress';
  return null;
}
const mapPlaces = {
  castle: { atlas: 0, label: 'Castillo' },
  stone: { atlas: 1, label: 'Cantera' },
  wood: { atlas: 2, label: 'Aserradero' },
  gold: { atlas: 1, label: 'Mina de oro' },
  essence: { atlas: 1, label: 'Yacimiento de esencia' },
  artifact: { atlas: 3, label: 'Atalaya' },
  study: { atlas: 4, label: 'Santuario' },
  observatory: { atlas: 5, label: 'Observatorio' },
  caravan: { atlas: 6, label: 'Caravana' },
  orcCamp: { atlas: 6, label: 'Campamento orco' },
  ruins: { atlas: 7, label: 'Ruinas' },
  fortress: { atlas: 8, label: 'Fortaleza' }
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
  return loc.type === 'castle' || state.ownedSites.has(id) ? 'owned' : '';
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
  document.querySelector('#map-region-label').textContent = state.chapter >= 2 ? 'BAJO LA MONTAÑA' : 'FRONTERA NORTE';
  document.querySelector('#map-region-title').textContent = state.chapter >= 2 ? 'Laderas del Umbral' : 'Tierras de Cantoalba';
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
        tile.setAttribute('aria-label', `Guardiana, ${tile.getAttribute('aria-label')}`);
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
  renderHeroInfo();
  renderMinimap();
  markRoute(pathTo(state.selected.x, state.selected.y));
  updateRouteStatus(state.selected.x, state.selected.y);
  document.querySelector('[data-castle="ceniza"]').hidden = !state.flags.fortressCaptured;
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
  const route = pathTo(state.selected.x, state.selected.y);
  if (route) markRoute(route);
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
    status.textContent = `Estás aquí · ${state.move} de ${MAX_MOVE} movimientos restantes.`;
  } else {
    const route = pathTo(x, y);
    status.textContent = route
      ? `Ruta disponible · ${route.cost} ${route.cost === 1 ? 'movimiento' : 'movimientos'}.`
      : terrainAt(x, y) === 'water'
        ? 'Sin ruta · el agua bloquea el paso.'
        : 'Sin ruta · agua, niebla u otro bloqueo impiden llegar con el movimiento restante.';
  }
}
function previewRoute(x, y) {
  clearRoutePreview();
  markRoute(pathTo(x, y));
  updateRouteStatus(x, y);
}
mapGrid.addEventListener('pointerleave', clearRoutePreview);
function terrainName(t) { return ({forest:'bosque',hill:'colina',marsh:'pantano',water:'agua',road:'camino',plains:'llanura'})[t]; }

function selectTile(x, y) {
  const k = key(x, y);
  if (!state.revealed.has(k)) { notify('Esa zona aún está cubierta por la niebla.'); return; }
  state.selected = {x, y};
  renderMap();
  selectPanel('map', 'location-card');
  if (x === state.hero.x && y === state.hero.y) {
    const loc = tileLocation(x, y);
    if (loc?.type === 'castle') openCastle('cantoalba');
    else if (loc?.type === 'fortress' && state.flags.fortressCaptured) openCastle('ceniza');
  }
  saveGame(true);
}
function travelToSelection() {
  const { x, y } = state.selected;
  const route = pathTo(x, y);
  if (!route || route.cost <= 0) {
    notify('No hay una ruta disponible para ese destino.');
    renderMap();
    return;
  }
  state.move -= route.cost;
  const previousPosition = { ...state.hero };
  state.hero = { x, y };
  centerMapAt(x, y);
  state.visited.add(key(x, y));
  revealAround(x, y);
  const loc = tileLocation(x, y);
  const encounter = hostileEncounter(loc);
  if (encounter) {
    state.lastSafePosition = previousPosition;
    if (encounter === 'caravan') state.flags.caravanFound = true;
    if (encounter === 'ruins') state.flags.ruinsFound = true;
  } else {
    state.lastSafePosition = { x, y };
  }
  renderMap();
  if (loc?.type === 'castle') {
    openCastle('cantoalba');
    saveGame(true);
    return;
  }
  if (loc?.type === 'fortress' && state.flags.fortressCaptured) {
    openCastle('ceniza');
    saveGame(true);
    return;
  }
  if (encounter) {
    startBattle(encounter, previousPosition);
    return;
  }
  notify(loc ? `Llegaste a ${loc.name}. Revisa la acción disponible en el panel.` : `Movimiento completado. Coste: ${route.cost}.`);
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
    } else {
      desc.textContent = 'No hay una ruta disponible: la casilla está bloqueada o supera el movimiento restante.';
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
      desc.textContent += ' Selecciona una casilla dentro del alcance o espera al siguiente día para recuperar movimiento.';
      action.textContent = 'Sin ruta disponible';
      action.disabled = true;
      return;
    }
    const entersCastle = loc.type === 'castle' || (loc.type === 'fortress' && state.flags.fortressCaptured);
    action.textContent = encounter
      ? `Avanzar y combatir · ${route.cost} mov.`
      : entersCastle ? `Mover y entrar al bastión · ${route.cost} mov.` : `Mover para interactuar · ${route.cost} mov.`;
    action.disabled = false;
    action.onclick = travelToSelection;
    return;
  }
  if (loc.type === 'castle') {
    action.textContent = 'Entrar al castillo →'; action.onclick = () => openCastle('cantoalba');
  } else if (loc.type === 'fortress') {
    if (state.flags.fortressCaptured) { action.textContent = 'Entrar al Bastión de Ceniza'; action.onclick = () => openCastle('ceniza'); }
    else { action.textContent = 'Asaltar el Bastión de Ceniza'; action.onclick = () => startBattle('fortress'); }
  } else if (resourceSites[loc.type]) {
    const site = resourceSites[loc.type];
    if (state.ownedSites.has(k)) { action.textContent = `Controlado · +${site.daily} ${site.label}/día`; action.disabled = true; action.onclick = null; }
    else { action.textContent = `Reclamar · +${site.initial} ${site.label}`; action.onclick = () => claimSite(k); }
  } else if (loc.type === 'caravan' && !state.flags.survivors && state.chapter === 1) {
    if (!state.flags.caravanFound) {
      action.textContent = 'Revisar el lugar';
      action.onclick = () => { state.flags.caravanFound = true; notify('El rastro conduce a los saqueadores.'); renderMap(); saveGame(true); };
    } else if (!state.flags.encounterWon) {
      action.textContent = 'Enfrentar a los saqueadores';
      action.onclick = () => startBattle('caravan');
    } else {
      action.textContent = 'Rescatar supervivientes';
      action.onclick = () => { state.flags.survivors = true; state.resources.gold += 120; notify('Los supervivientes están a salvo. Ganaste 120 de oro.'); renderMap(); saveGame(true); };
    }
  } else if (loc.type === 'artifact' && !state.gathered.has(k)) {
    action.textContent = 'Recoger el anillo';
    action.onclick = () => { state.inventory.push('watcher_ring'); state.gathered.add(k); state.visited.add(k); notify('Encontraste el Anillo del Vigía. Puedes equiparlo desde la ficha del héroe.'); renderMap(); saveGame(true); };
  } else if (loc.type === 'study' && !state.flags.studiedElemental) {
    action.textContent = 'Estudiar Elemental · 1 esencia';
    action.disabled = state.resources.essence < 1;
    action.title = action.disabled ? 'Necesitas 1 de esencia.' : '';
    action.onclick = () => {
      if (state.resources.essence < 1) return;
      state.resources.essence -= 1; state.magicSchools.elemental = Math.min(3, state.magicSchools.elemental + 1); state.flags.studiedElemental = true;
      notify('Estudio completado: la maestría Elemental aumentó. Chispa arcana ahora es más potente.'); renderMap(); saveGame(true);
    };
  } else if (loc.type === 'study') {
    action.textContent = 'Santuario estudiado'; action.disabled = true; action.onclick = null;
  } else if (loc.type === 'ruins' && !state.flags.ruinsFound) {
    action.textContent = 'Examinar el sello';
    action.onclick = () => { state.flags.ruinsFound = true; notify('Las runas reaccionan a la tablilla. Guardianes de piedra despiertan para proteger el fragmento.'); renderMap(); saveGame(true); };
  } else if (loc.type === 'ruins' && !state.flags.ruinsGuardiansDefeated) {
    action.textContent = 'Enfrentar a los guardianes';
    action.onclick = () => startBattle('ruins');
  } else if (loc.type === 'ruins' && !state.flags.runeRecovered) {
    action.textContent = 'Recuperar el fragmento';
    action.onclick = () => { state.flags.runeRecovered = true; state.flags.chapter2Complete = true; state.flags.pendingEnding = true; renderMap(); saveGame(true); openStoryEnding(); };
  } else if (loc.type === 'orcCamp' && !state.flags.orcScoutsDefeated) {
    action.textContent = 'Enfrentar a la avanzada orca';
    action.onclick = () => startBattle('orcScouts');
  } else if (loc.type === 'orcCamp') {
    action.textContent = 'Avanzada orca derrotada'; action.disabled = true; action.onclick = null;
  } else if (loc.type === 'observatory' && !state.flags.tablet) {
    action.textContent = 'Recuperar la tablilla'; action.onclick = () => { state.flags.tablet = true; state.flags.chapterUnlocked = true; state.flags.pendingEnding = true; notify('La tablilla revela símbolos de los antiguos sellos. ¡Objetivo principal completado!'); renderMap(); saveGame(true); openStoryEnding(); };
  } else {
    action.textContent = loc.type === 'caravan'
      ? state.flags.survivors ? 'Supervivientes rescatados' : 'La caravana quedó atrás'
      : 'Ya explorado';
    action.disabled = true; action.onclick = null;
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
function renderObjectives() {
  const chapterTwo = state.chapter >= 2;
  document.querySelector('.chapter-tag').textContent = chapterTwo ? '02' : '01';
  document.querySelector('#mission-name').textContent = chapterTwo ? 'Las ruinas bajo la montaña' : 'La ruta desaparecida';
  document.querySelector('#mission-copy').textContent = chapterTwo
    ? 'La tablilla te condujo a un sello bajo la montaña. Encuentra la entrada y recupera el fragmento que responde a sus runas.'
    : 'La caravana del norte dejó de enviar señales. Explora la ruta y averigua qué ocurrió.';
  document.querySelector('#objective-caravan-text').textContent = chapterTwo
    ? state.flags.ruinsFound ? 'Entrada de las ruinas localizada' : 'Encuentra la entrada de las ruinas'
    : state.flags.caravanFound ? 'Rastro de la caravana localizado' : 'Encuentra el rastro de la caravana';
  document.querySelector('#objective-observatory-text').textContent = chapterTwo
    ? !state.flags.ruinsFound ? 'Derrota a los guardianes y recupera el fragmento'
      : !state.flags.ruinsGuardiansDefeated ? 'Derrota a los guardianes de piedra'
      : !state.flags.runeRecovered ? 'Recupera el fragmento del sello' : 'Fragmento del sello recuperado'
    : 'Encuentra la tablilla del observatorio';
  document.querySelector('#objective-caravan').classList.toggle('done', chapterTwo ? state.flags.ruinsFound : state.flags.caravanFound);
  document.querySelector('#objective-observatory').classList.toggle('done', chapterTwo ? state.flags.runeRecovered : state.flags.tablet);
  const firstObjective = document.querySelector('#objective-caravan');
  const secondObjective = document.querySelector('#objective-observatory');
  const firstDone = chapterTwo ? state.flags.ruinsFound : state.flags.caravanFound;
  const secondDone = chapterTwo ? state.flags.runeRecovered : state.flags.tablet;
  firstObjective.setAttribute('aria-label', `${firstDone ? 'Completado' : 'Pendiente'}: ${document.querySelector('#objective-caravan-text').textContent}`);
  secondObjective.setAttribute('aria-label', `${secondDone ? 'Completado' : 'Pendiente'}: ${document.querySelector('#objective-observatory-text').textContent}`);
  let nextText;
  let nextTarget = null;
  if (chapterTwo) {
    if (state.flags.chapter2Complete || state.flags.runeRecovered) nextText = 'Capítulo completado. El fragmento señala una amenaza más allá de la frontera.';
    else if (!state.flags.ruinsFound) { nextText = 'Encuentra el Umbral de las ruinas bajo la montaña.'; nextTarget = '11,0'; }
    else if (!state.flags.ruinsGuardiansDefeated) { nextText = 'Vuelve a la entrada y derrota a los guardianes de piedra.'; nextTarget = '11,0'; }
    else { nextText = 'Regresa al Umbral y recupera el fragmento del sello.'; nextTarget = '11,0'; }
  } else if (!state.flags.caravanFound) {
    nextText = 'Encuentra el rastro de la caravana en el valle norte.';
    nextTarget = '7,5';
  } else if (!state.flags.encounterWon) {
    nextText = 'Los saqueadores siguen en el lugar. Vuelve al rastro y enfréntalos.';
    nextTarget = '7,5';
  } else if (!state.flags.tablet) {
    nextText = 'Ve al Observatorio antiguo y recupera la tablilla.';
    nextTarget = '10,2';
  } else {
    nextText = 'La tablilla está a salvo. Continúa desde la escena para comenzar el siguiente capítulo.';
  }
  document.querySelector('#mission-next-copy').textContent = nextText;
  const locate = document.querySelector('#mission-locate');
  const canLocate = Boolean(nextTarget && state.revealed.has(nextTarget));
  locate.hidden = !canLocate;
  locate.onclick = canLocate ? () => focusMissionTarget(nextTarget) : null;
  const optional = document.querySelector('#optional-objective');
  optional.hidden = false;
  optional.querySelector('span').textContent = chapterTwo ? 'OPCIONAL · CONTROL DE TERRITORIO' : 'OPCIONAL';
  const optionalDone = chapterTwo ? state.flags.fortressCaptured : state.flags.survivors;
  optional.querySelector('p').textContent = chapterTwo
    ? optionalDone ? 'Bastión de Ceniza conquistado · +50 oro al día.' : 'Conquista el Bastión de Ceniza para obtener +50 oro al día.'
    : optionalDone ? 'Supervivientes rescatados · +120 oro.' : 'Rescata a los supervivientes de la caravana.';
  optional.classList.toggle('optional-done', optionalDone);
  optional.setAttribute('aria-label', `${optionalDone ? 'Objetivo opcional completado' : 'Objetivo opcional'}: ${optional.querySelector('p').textContent}`);
  const card = document.querySelector('.mission-card');
  let finish = document.querySelector('.mission-complete');
  const completed = chapterTwo ? state.flags.chapter2Complete : state.flags.tablet;
  if (!completed && finish) { finish.remove(); finish = null; }
  if (completed && !finish) {
    finish = document.createElement('div'); finish.className = 'mission-complete';
    finish.innerHTML = chapterTwo ? '<strong>✦ Capítulo II completado</strong><span>El fragmento señala una amenaza más allá de la frontera.</span>' : '<strong>✦ Misión completada</strong><span>Capítulo II desbloqueado: Las ruinas bajo la montaña.</span>';
    card.append(finish);
  }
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
function effectiveHeroStat(stat) { return state.heroStats[stat] + equipmentBonus(stat); }
function renderHeroInfo() {
  const stats = state.heroStats;
  document.querySelector('#hero-level').textContent = `NIVEL ${stats.level}`;
  document.querySelector('#hero-attack').textContent = `${effectiveHeroStat('attack')}${equipmentBonus('attack') ? ' ✧' : ''}`;
  document.querySelector('#hero-defense').textContent = `${effectiveHeroStat('defense')}${equipmentBonus('defense') ? ' ✧' : ''}`;
  document.querySelector('#hero-life').innerHTML = `${state.heroHP} <i>/ ${state.heroMaxHP}</i>`;
  document.querySelector('#hero-xp').textContent = `${stats.xp} / ${stats.nextXp}`;
  document.querySelector('#xp-fill').style.width = `${Math.min(100, stats.xp / stats.nextXp * 100)}%`;
  document.querySelector('#hero-magic').textContent = `${state.heroMagic} / ${state.heroMaxMagic}`;
  document.querySelector('#hero-stamina').textContent = `${stats.stamina} / ${stats.maxStamina}`;
}
function renderEquipment() {
  const slots = document.querySelector('#equipment-slots');
  slots.innerHTML = '';
  for (const [slot, label] of equipmentSlots) {
    const itemId = state.equipment[slot], item = itemCatalog[itemId];
    const candidate = state.inventory.find(id => itemCatalog[id]?.slot === slot);
    const row = document.createElement('div'); row.className = 'equipment-slot';
    const info = document.createElement('div');
    info.innerHTML = `<small>${label.toUpperCase()}</small><strong>${item ? `${item.name} · ${item.description}` : 'Vacío'}</strong>`;
    const button = document.createElement('button'); button.disabled = !item && !candidate; button.textContent = item ? 'Quitar' : candidate ? 'Equipar' : 'Vacío';
    button.addEventListener('click', () => {
      if (state.equipment[slot]) { state.inventory.push(state.equipment[slot]); state.equipment[slot] = null; }
      else { const index = state.inventory.findIndex(id => itemCatalog[id]?.slot === slot); if (index >= 0) state.equipment[slot] = state.inventory.splice(index,1)[0]; }
      renderEquipment(); renderHeroInfo(); saveGame(true);
    });
    row.append(info,button); slots.append(row);
  }
  const note = document.querySelector('#inventory-note');
  const found = state.inventory.map(id => itemCatalog[id]?.name).filter(Boolean);
  note.textContent = found.length ? `En la mochila: ${found.join(', ')}. Selecciona “Equipar” en el espacio correspondiente.` : 'Mochila vacía. Los objetos encontrados en el mapa aparecerán aquí.';
}
function openEquipment() {
  renderEquipment();
  document.querySelector('#equipment-modal').hidden = false;
}
function renderMagic() {
  const schools = document.querySelector('#magic-schools'); schools.innerHTML = '';
  const rankName = rank => ['Sin aprender','Iniciado','Adepto','Maestro'][rank] || 'Sin aprender';
  const data = [
    ['elemental','Elemental',`Chispa arcana: ${10 + Math.max(0,state.magicSchools.elemental-1)*4} de daño.`,true],
    ['vital','Vital',`Remiendo: restaura ${8 + Math.max(0,state.magicSchools.vital-1)*4} de vida.`,true],
    ['umbral','Umbral','Debilita enemigos y altera su iniciativa.',false],
    ['arcane','Arcana','Exploración, detección y movimiento mágico.',false]
  ];
  for (const [id,name,description,known] of data) {
    const rank = state.magicSchools[id] || 0, row = document.createElement('div');
    row.className = `magic-school${known?'':' locked'}`;
    row.innerHTML = `<div><strong>${name}</strong><small>${known ? description : 'Escuela aún no aprendida.'}</small></div><span class="magic-rank">${rankName(rank)}</span>`;
    schools.append(row);
  }
  document.querySelector('#magic-points').textContent = `${state.heroMagic} / ${state.heroMaxMagic}`;
}
function openMagic() {
  renderMagic(); document.querySelector('#magic-modal').hidden = false;
}
function openStoryEnding() {
  if (!state.flags.pendingEnding) return;
  if (state.chapter === 1) {
    document.querySelector('#story-title').textContent = 'La tablilla del observatorio';
    document.querySelector('#chapter-unlock-label').textContent = 'CAPÍTULO II DESBLOQUEADO';
    document.querySelector('#chapter-unlock-title').textContent = 'Las ruinas bajo la montaña';
    document.querySelector('#close-story').innerHTML = 'Comenzar capítulo II <span>→</span>';
    document.querySelector('#story-text').textContent = state.flags.survivors
      ? 'Ivara, una de las supervivientes, reconoce el símbolo grabado en la tablilla: lo vio en los escudos de quienes atacaron la caravana. Al otro lado del valle, una luz responde desde la montaña. La Guardiana ordena preparar la marcha; ahora saben dónde buscar el siguiente sello.'
      : 'Sin supervivientes que interrogar, la tablilla es la única pista. Sus marcas describen un sello antiguo bajo la montaña, y una luz responde desde el valle. La Guardiana ordena preparar la marcha: alguien ha encontrado el camino antes que ellos.';
  } else {
    document.querySelector('#story-title').textContent = 'El fragmento del umbral';
    document.querySelector('#chapter-unlock-label').textContent = 'CAPÍTULO II COMPLETADO';
    document.querySelector('#chapter-unlock-title').textContent = 'La luz ya cruzó la frontera';
    document.querySelector('#close-story').innerHTML = 'Volver al mapa <span>→</span>';
    document.querySelector('#story-text').textContent = 'Al retirar el fragmento, el sello se apaga. Una voz antigua resuena bajo la montaña y nombra tres fortalezas que han caído en silencio. La tablilla y el fragmento juntos señalan el camino hacia el este; la amenaza acaba de despertar.';
  }
  document.querySelector('#story-modal').hidden = false;
}
document.querySelector('#close-story').addEventListener('click', () => {
  state.flags.pendingEnding = false; state.flags.endingSeen = true;
  document.querySelector('#story-modal').hidden = true;
  if (state.chapter === 1) {
    state.chapter = 2; state.move = MAX_MOVE; state.selected = { ...state.hero }; revealAround(state.hero.x,state.hero.y); renderMap(); showScreen('map');
    saveGame(true); notify('Comienza el capítulo II: Las ruinas bajo la montaña.');
  } else {
    saveGame(true); notify('Capítulo II completado. La campaña continúa hacia el este.');
  }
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
      revealed: new Set(saved.revealed || []), visited: new Set(saved.visited || []), gathered: new Set(saved.gathered || []), ownedSites: new Set(saved.ownedSites || []), buildings: new Set(saved.buildings || [])
    });
    state.campaignStarted = true;
    state.resources = { gold: 0, wood: 0, stone: 0, essence: 0, ...saved.resources };
    centerMapAt(state.hero.x, state.hero.y);
    lastCityWork = null;
    state.activeCastle = saved.activeCastle === 'ceniza' && saved.flags?.fortressCaptured ? 'ceniza' : 'cantoalba';
    state.lastBuildDay = { ...saved.lastBuildDay };
    state.cenizaBuildings = Array.isArray(saved.cenizaBuildings) ? [...saved.cenizaBuildings] : [];
    state.garrisons = { cantoalba: { ...saved.garrisons?.cantoalba }, ceniza: { ...saved.garrisons?.ceniza } };
    if (state.revealed.size === 0) {
      revealAround(state.hero.x, state.hero.y);
      state.visited.add(key(state.hero.x, state.hero.y));
    }
    state.chapter = saved.chapter || 1;
    state.army = { spearmen:0, archers:0, pikes:0, royalArchers:0, swordsmen:0, knights:0, trebuchets:0, griffins:0, ...(saved.army || {}) };
    state.recruitStock = { ...(saved.recruitStock || {}) };
    for (const unit of recruitData) {
      if (state.recruitStock[unit.id] == null) state.recruitStock[unit.id] = state.buildings.has(unit.building) ? weeklyGrowth(unit) : 0;
    }
    if (!state.heroStats) state.heroStats = { level: 1, xp: 0, nextXp: 100, attack: 2, defense: 2, stamina: 5, maxStamina: 5, pendingChoice: false };
    if (!state.heroMaxHP) state.heroMaxHP = 18;
    if (!state.heroMaxMagic) state.heroMaxMagic = 6;
    if (!state.inventory) state.inventory = [];
    if (!state.equipment) state.equipment = { helmet: null, armor: null, pants: null, boots: null, gloves: null, rightWeapon: null, leftHand: null, amulet: null, rightRing: null, leftRing: null };
    if (!state.magicSchools) state.magicSchools = { elemental: 1, vital: 1, umbral: 0, arcane: 0 };
  state.flags = { caravanFound:false, encounterWon:false, survivors:false, tablet:false, studiedElemental:false, pendingEnding:false, endingSeen:false, chapterUnlocked:false, ruinsFound:false, ruinsGuardiansDefeated:false, runeRecovered:false, chapter2Complete:false, orcScoutsDefeated:false, fortressCaptured:false, ...(saved.flags || {}) };
    if (state.battle) {
      const config = battleScenarioConfig[state.battle.scenario] || battleScenarioConfig.caravan;
      state.battle.scenario ||= 'caravan'; state.battle.width ||= config.width; state.battle.height ||= config.height; state.battle.obstacles ||= config.obstacles;
    }
    if (saved.lastSafePosition) state.lastSafePosition = { ...saved.lastSafePosition };
    else {
      const heroOnHostileTile = hostileEncounter(tileLocation(state.hero.x, state.hero.y));
      state.lastSafePosition = state.battle || heroOnHostileTile ? { x: 2, y: 4 } : { ...state.hero };
    }
    if (state.battle) {
      state.battle.returnPosition ||= { ...state.lastSafePosition };
      if (state.battle.result && !state.battle.returnApplied) {
        const battle = state.battle;
        if (battle.result === 'retreat') {
          state.army = { ...battle.originalArmy };
          for (const unit of battle.units || []) {
            if (unit.side === 'player' && unit.kind !== 'hero') state.army[unit.kind] = unit.alive ? unit.count : 0;
          }
          const hero = battle.units?.find(unit => unit.id === 'p-hero');
          state.heroHP = Math.max(1, hero ? hero.hpTotal : state.heroHP);
          state.hero = { ...battle.returnPosition };
          state.selected = { ...battle.returnPosition };
          state.lastSafePosition = { ...battle.returnPosition };
        } else if (battle.result === 'defeat') {
          state.hero = { x: 2, y: 4 };
          state.selected = { x: 2, y: 4 };
          state.lastSafePosition = { x: 2, y: 4 };
          state.heroHP = Math.min(state.heroMaxHP, 8);
          state.move = 0;
        } else if (battle.result === 'victory') {
          state.lastSafePosition = { ...state.hero };
        }
        battle.returnApplied = true;
      }
    }
    document.querySelectorAll('.modal-backdrop').forEach(modal => { modal.hidden = true; });
    document.querySelector('#battle-effects').replaceChildren();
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
    : 'Explora, fortalece el bastión y descubre qué está despertando bajo la montaña.';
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
  renderMap(); showScreen('map'); saveGame(true); notify('Campaña iniciada.');
});
document.querySelector('#continue-campaign').addEventListener('click', () => {
  document.querySelector('#opening-modal').hidden = true;
  loadGame();
});
function showScreen(screen) {
  hideEnemyPreview();
  if (screen !== 'battle') document.querySelector('#battle-effects').replaceChildren();
  state.screen = screen;
  document.querySelector('.app-shell').dataset.screen = screen;
  document.querySelector('#end-day').hidden = screen !== 'map';
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  document.querySelector(`#${screen}-screen`).classList.add('active');
  document.querySelector('#screen-title').textContent = screen === 'map' ? (state.chapter >= 2 ? 'Las ruinas bajo la montaña' : 'La ruta desaparecida') : screen === 'castle' ? castleName(state.activeCastle) : 'Combate hexagonal';
  if (screen === 'castle') renderCastle();
  if (screen === 'battle' && state.battle) renderBattle();
}

let castlePage = 0;
let selectedCitySlot = 'townHall';
let lastCityWork = null;
let cityFollowSelection = false;
function castleName(id) {
  return id === 'ceniza' ? 'Bastión de Ceniza' : 'Bastión de Cantoalba';
}
function castleIncome(id) {
  if (id === 'cantoalba') return state.buildings.has('civicHall') ? 150 : 100;
  return 50 + (state.cenizaBuildings.includes('storehouse') ? 25 : 0)
    + (state.cenizaBuildings.includes('tollgate') ? 25 : 0)
    + (state.cenizaBuildings.includes('fortifiedStorehouse') ? 25 : 0)
    + (state.cenizaBuildings.includes('tradeGate') ? 25 : 0);
}
function openCastle(id) {
  if (state.screen !== 'map' || (id === 'ceniza' && !state.flags.fortressCaptured)) return;
  state.activeCastle = id;
  castlePage = 0;
  selectPanel('castle', 'castle-overview');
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
document.querySelector('.hero-selector').addEventListener('click', locateHero);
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
  if (group === 'castle') {
    if (id === 'castle-overview') cityFollowSelection = true;
    const guidance = {
      'castle-overview': 'Pulsa un edificio para reclutar o consultar su mejora. Construir muestra los próximos edificios y lo que necesitas.',
      'castle-buildings': 'Elige un edificio para ver su beneficio, coste y requisitos. Puedes confirmar una construcción por día.',
      'castle-recruit': 'Selecciona una tropa, elige cuántas reclutar y si se quedan en el castillo o viajan con Mara. La reserva crece cada semana.',
      'castle-garrison': 'Castillo a la izquierda, Mara a la derecha. Elige una dirección y la cantidad que quieres trasladar.',
      'castle-evolve': 'Mejora las tropas disponibles. Cada evolución indica sus requisitos y el oro que consume.'
    };
    document.querySelector('#castle-flow-hint').textContent = id === 'castle-overview' && lastCityWork?.castleId === state.activeCastle && lastCityWork.day === state.day
      ? `✓ ${lastCityWork.name} ${lastCityWork.upgraded ? 'mejorado' : 'construido'}. ${lastCityWork.benefit}` : guidance[id] || '';
  }
}
for (const group of ['map', 'castle']) {
  document.querySelectorAll(`[data-${group}-panel]`).forEach(button => {
    button.addEventListener('click', () => {
      selectPanel(group, button.getAttribute('aria-controls'));
      if (group === 'castle') {
        castlePage = 0;
        renderCastlePage();
      }
    });
  });
}
function renderCastlePage() {
  const panel = document.querySelector('.castle-section:not([hidden])');
  const city = panel.id === 'castle-overview';
  const list = city ? document.querySelector('#city-skyline') : panel.querySelector(':scope > div:last-child');
  const rows = [...list.children];
  const columns = city ? (innerWidth >= 1100 ? 3 : 2) : ['castle-buildings', 'castle-recruit'].includes(panel.id) ? (innerWidth >= 1100 ? 3 : innerWidth >= 700 ? 2 : 1) : 1;
  const area = document.querySelector('.castle-columns').clientHeight;
  const rowHeight = city ? 158 : ['castle-buildings', 'castle-recruit'].includes(panel.id) ? (innerWidth >= 1100 ? 152 : 174) : panel.id === 'castle-garrison' ? (innerWidth < 700 ? 160 : 104) : 116;
  const pageSize = columns * Math.max(1, Math.floor((area - (city ? 70 : 68)) / rowHeight));
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  if (city && cityFollowSelection) {
    const index = rows.findIndex(row => row.dataset.slot === selectedCitySlot);
    castlePage = Math.floor(Math.max(0, index) / pageSize);
    cityFollowSelection = false;
  }
  castlePage = Math.min(castlePage, pageCount - 1);
  rows.forEach((row, index) => { row.hidden = Math.floor(index / pageSize) !== castlePage; });
  document.querySelector('.castle-pages').hidden = pageCount < 2;
  document.querySelector('#castle-page').textContent = `${castlePage + 1} / ${pageCount}${innerWidth >= 700 ? ' · ' + rows.length + ' fichas' : ''}`;
  document.querySelector('#castle-prev').disabled = castlePage === 0;
  document.querySelector('#castle-next').disabled = castlePage >= pageCount - 1;
}
document.querySelector('#city-open-works').addEventListener('click', () => {
  document.querySelector('[data-castle-panel="castle-buildings"]').click();
});
document.querySelector('#castle-prev').addEventListener('click', () => { castlePage--; renderCastlePage(); });
document.querySelector('#castle-next').addEventListener('click', () => { castlePage++; renderCastlePage(); });
window.matchMedia('(min-width: 840px) and (min-height: 640px)').addEventListener('change', () => {
  if (state.screen === 'castle') renderCastlePage();
});
document.querySelectorAll('.back-to-map').forEach(button => button.addEventListener('click', () => showScreen('map')));
document.querySelector('#end-day').addEventListener('click', () => {
  if (state.battle && !state.battle.result) return;
  const production = siteProduction();
  const previousWeek = Math.floor((state.day - 1) / 7) + 1;
  state.day += 1; state.move = MAX_MOVE;
  for (const [resource, amount] of Object.entries(production)) state.resources[resource] += amount;
  const weekNumber = Math.floor((state.day - 1) / 7) + 1;
  const newWeek = weekNumber > previousWeek;
  if (newWeek) replenishRecruitStock();
  state.heroMagic = Math.min(state.heroMaxMagic, state.heroMagic + 2); state.heroStats.stamina = state.heroStats.maxStamina;
  revealAround(state.hero.x, state.hero.y); renderMap(); saveGame(true);
  notify(`Día ${state.day}: ingresos recibidos · ${MAX_MOVE} movimientos.${newWeek ? ' Reservas renovadas.' : ''}`);
});
document.querySelector('#save-game').addEventListener('click', () => saveGame(false));
document.querySelector('#load-game').addEventListener('click', loadGame);
document.querySelector('#equipment-info').addEventListener('click', openEquipment);
document.querySelector('#close-equipment').addEventListener('click', () => { document.querySelector('#equipment-modal').hidden = true; });
document.querySelector('#equipment-modal').addEventListener('click', event => { if (event.target.id === 'equipment-modal') event.currentTarget.hidden = true; });
document.querySelector('#magic-info').addEventListener('click', openMagic);
document.querySelector('#close-magic').addEventListener('click', () => { document.querySelector('#magic-modal').hidden = true; });
document.querySelector('#magic-modal').addEventListener('click', event => { if (event.target.id === 'magic-modal') event.currentTarget.hidden = true; });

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
  return unit.growth + buildingData.reduce((sum, building) => sum + (state.buildings.has(building.id) ? building.effects?.weeklyGrowth?.[unit.id] || 0 : 0), 0);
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
function addRecruitStockForBuilding(buildingId) {
  const upgrade = buildingData.find(building => building.id === buildingId);
  for (const unit of recruitData) {
    const added = unit.building === buildingId ? weeklyGrowth(unit) : upgrade?.effects?.weeklyGrowth?.[unit.id] || 0;
    if (added) state.recruitStock[unit.id] = (state.recruitStock[unit.id] || 0) + added;
  }
}
const playerDefs = humanFactionData.units.map(unit => {
  const battle = unit.battle;
  return [unit.id, battle.id, battle.name || unit.name, battle.position.x, battle.position.y,
    battle.hp, battle.initiative, battle.movement, battle.range, battle.power, battle.icon];
});
const unitNameById = new Map(humanFactionData.units.map(unit => [unit.id, unit.name]));
const evolveData = humanFactionData.evolutions.map(evolution => ({
  ...evolution, fromName: unitNameById.get(evolution.from), toName: unitNameById.get(evolution.to)
}));
const costText = cost => Object.entries(cost).map(([k,v]) => `${v} ${({gold:'oro',wood:'madera',stone:'piedra',essence:'esencia'})[k]}`).join(' · ') || 'Inicial';
function canAfford(cost) { return Object.entries(cost).every(([k,v]) => state.resources[k] >= v); }
const buildingArtOrder = ['townHall', 'barracks', 'gallery', 'stables', 'workshop', 'aerie', 'training', 'storehouse', 'tollgate'];
function buildingArt(item) {
  const art = document.createElement('span');
  const index = buildingArtOrder.indexOf(item.upgradeOf || item.id);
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
function castlePanel(id) {
  castlePage = 0;
  selectPanel('castle', id);
  renderCastlePage();
}
document.querySelectorAll('[data-army-overview]').forEach(button => {
  button.onclick = () => castlePanel('castle-garrison');
});
function scaledCost(cost, amount) {
  return Object.fromEntries(Object.entries(cost).map(([resource, value]) => [resource, value * amount]));
}
function affordableCount(cost) {
  return Math.max(0, Math.min(...Object.entries(cost).filter(([, value]) => value > 0)
    .map(([resource, value]) => Math.floor((state.resources[resource] || 0) / value))));
}
function quantityControls(max, label, update, destinationOptions) {
  const container = document.querySelector('#castle-detail-controls');
  const field = document.createElement('label');
  field.className = 'quantity-label';
  field.textContent = label;
  const bar = document.createElement('div'); bar.className = 'quantity-bar';
  const input = document.createElement('input');
  input.type = 'number'; input.min = '1'; input.max = String(max); input.step = '1'; input.value = '1';
  input.setAttribute('aria-label', label);
  const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', 'Reducir cantidad');
  const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', 'Aumentar cantidad');
  const all = document.createElement('button'); all.type = 'button'; all.textContent = `Máximo (${max})`;
  bar.append(minus, input, plus, all); field.append(bar); container.append(field);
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
    document.querySelector('#castle-detail-action').disabled = !valid;
    document.querySelector('#castle-detail-reason').textContent = valid ? '' : `Elige una cantidad entre 1 y ${max}.`;
    if (valid) preview.textContent = update(count, destination?.value);
    minus.disabled = !valid || count <= 1; plus.disabled = !valid || count >= max;
  };
  input.oninput = refresh;
  minus.onclick = () => { input.value = String(Math.max(1, Number(input.value) - 1)); refresh(); };
  plus.onclick = () => { input.value = String(Math.min(max, Number(input.value) + 1)); refresh(); };
  all.onclick = () => { input.value = String(max); refresh(); };
  if (destination) destination.onchange = refresh;
  refresh();
}
function renderGarrison(id) {
  const list = document.querySelector('#garrison-list');
  const troops = state.garrisons[id];
  const present = heroAtCastle(id);
  document.querySelector('#garrison-help').textContent = present
    ? 'Mara presente · conserva al menos 1 tropa'
    : 'Mara está fuera · tráela al castillo para trasladar';
  list.replaceChildren();
  for (const [kind, , name] of playerDefs) {
    const stationed = troops[kind] || 0;
    const available = state.army[kind] || 0;
    if (!stationed && !available) continue;
    const row = document.createElement('div'); row.className = 'garrison-row';
    const title = document.createElement('div'); title.className = 'garrison-unit'; title.append(unitSprite(kind), document.createTextNode(name));
    const castle = document.createElement('div'); castle.className = 'army-quantity'; castle.innerHTML = `<small>En el castillo</small><strong>${stationed}</strong>`;
    const hero = document.createElement('div'); hero.className = 'army-quantity'; hero.innerHTML = `<small>Con Mara</small><strong>${available}</strong>`;
    const actions = document.createElement('div'); actions.className = 'transfer-actions';
    for (const [label, toHero] of [['← Dejar', false], ['Llevar →', true]]) {
      const max = toHero ? stationed : Math.min(available, totalArmy() - 1);
      const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.disabled = !present || max <= 0;
      button.title = !present ? 'Mara debe estar presente.' : max <= 0 ? (toHero ? 'No hay tropas en el castillo.' : 'Mara debe conservar al menos una tropa.') : `Elegir cantidad de ${name.toLowerCase()}`;
      button.onclick = () => {
        let quantity = 1;
        showCastleDetail({ title: `${toHero ? 'Llevar' : 'Dejar'} ${name.toLowerCase()}`, art: unitSprite(kind),
          description: toHero ? 'Estas tropas saldrán del castillo y acompañarán a Mara.' : 'Estas tropas se quedarán defendiendo el castillo.',
          facts: [['En el castillo', stationed], ['Con Mara', available]], action: 'Confirmar traslado',
          controls: () => quantityControls(max, 'Cantidad a trasladar', count => {
            quantity = count;
            return `Resultado: castillo ${stationed + (toHero ? -count : count)} · Mara ${available + (toHero ? count : -count)}`;
          }),
          confirm: () => {
            const current = toHero ? (troops[kind] || 0) : Math.min(state.army[kind] || 0, totalArmy() - 1);
            if (!heroAtCastle(id) || quantity < 1 || quantity > current) return;
            troops[kind] = (troops[kind] || 0) + (toHero ? -quantity : quantity);
            state.army[kind] = (state.army[kind] || 0) + (toHero ? quantity : -quantity);
            renderCastle(); renderArmyCount(); saveGame(true);
            notify(`${quantity} ${name.toLowerCase()} ${toHero ? 'acompañan a Mara' : 'se quedan en el castillo'}.`);
          }
        });
      };
      actions.append(button);
    }
    row.append(title, castle, actions, hero); list.append(row);
  }
  if (!list.children.length) list.textContent = 'Todavía no hay tropas. Recluta para formar la guarnición.';
}
function revealCompletedBuilding(item, catalog, animate) {
  const tile = document.querySelector(`#city-skyline [data-slot="${item.upgradeOf || item.id}"]`);
  if (!tile || tile.hidden) return;
  tile.focus({ preventScroll: true });
  // The text and completed-state styling work immediately, including keyboard use.
  if (!animate) return;
  const art = tile.querySelector('.building-art');
  const before = buildingArt(item.upgradeOf ? catalog.find(entry => entry.id === item.upgradeOf) : item);
  before.classList.add('city-art-before');
  if (!item.upgradeOf) before.classList.add('city-art-unbuilt');
  art.append(before);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const options = { duration: reduce ? 150 : 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' };
  const dissolve = before.animate([{ opacity: 1 }, { opacity: 0 }], options);
  dissolve.onfinish = () => before.remove();
  if (!reduce) art.animate([{ opacity: .7, transform: 'scale(0.96)' }, { opacity: 1, transform: 'scale(1)' }], options);
}
function renderCityOverview(catalog, buildings, builtToday, castleId, actions) {
  const skyline = document.querySelector('#city-skyline');
  const detail = document.querySelector('#city-building-detail');
  const cityView = document.querySelector('#castle-overview');
  const cityImage = castleId === 'cantoalba' && buildings.has('civicHall') ? 'art/ayuntamiento-nivel-2.png' : castleId === 'ceniza' && buildings.has('tradeGate') ? 'art/tollgate-nivel-2.png' : null;
  if (cityImage) cityView.style.setProperty('--city-art', `url("${cityImage}")`);
  else cityView.style.removeProperty('--city-art');
  const slots = catalog.filter(item => !item.upgradeOf);
  const builtCount = slots.filter(item => buildings.has(item.id)).length;
  const upgradeCount = catalog.filter(item => item.upgradeOf && buildings.has(item.id)).length;
  const development = (builtCount + upgradeCount) / (slots.length * 2);
  const stage = development >= .85 ? 3 : development >= .6 ? 2 : development >= .3 ? 1 : 0;
  document.querySelector('#castle-overview').dataset.development = String(stage);
  document.querySelector('#city-growth').textContent = ['Puesto fronterizo', 'Villa fortificada', 'Ciudadela', 'Capital de frontera'][stage];
  document.querySelector('#city-growth-meter').value = builtCount + upgradeCount;
  document.querySelector('#city-growth-meter').max = slots.length * 2;
  document.querySelector('#city-growth-meter').setAttribute('aria-valuetext', `${builtCount} edificios y ${upgradeCount} mejoras, de ${slots.length} posibles de cada uno`);
  document.querySelector('#city-progress').textContent = `${builtCount} de ${slots.length} edificios · ${upgradeCount} mejora${upgradeCount === 1 ? "" : "s"}`;
  if (!slots.some(item => item.id === selectedCitySlot)) selectedCitySlot = slots[0]?.id;
  const select = (base, openOnMobile = false) => {
    selectedCitySlot = base.id;
    const built = buildings.has(base.id);
    const completedUpgrade = catalog.find(item => item.upgradeOf === base.id && buildings.has(item.id));
    const current = completedUpgrade || base;
    const next = built ? catalog.find(item => item.upgradeOf === base.id && !buildings.has(item.id)) : base;
    const recruits = castleId === 'cantoalba' ? recruitData.filter(unit => unit.building === base.id) : [];
    for (const tile of skyline.children) tile.setAttribute('aria-pressed', String(tile.dataset.slot === base.id));
    const justCompleted = lastCityWork?.castleId === castleId && lastCityWork.day === state.day && lastCityWork.slot === base.id;
    const level = !built ? 'Por construir' : completedUpgrade ? 'Nivel 2 · Mejorado' : 'Nivel 1 · Construido';
    const facts = [['Estado', level], ['Beneficio', built ? current.desc : 'Construye este edificio para activarlo.']];
    if (next) {
      facts.push([built ? 'Siguiente mejora' : 'Construcción', next.name], ['Beneficio al completar', next.desc], ['Coste', costText(next.cost)]);
      facts.push(['Requisitos', (next.needs || []).map(required => `${buildings.has(required) ? '✓' : 'Falta'} ${catalog.find(item => item.id === required)?.name || required}`).join(' · ') || 'Ninguno']);
    }
    const status = next ? (next.needs || []).some(required => !buildings.has(required)) ? 'Requisitos pendientes' : builtToday ? 'Obra disponible el próximo día' : !canAfford(next.cost) ? 'Recursos insuficientes' : '✓ Puedes construir hoy' : 'Sin más mejoras disponibles';
    const action = next ? (built ? 'Ver mejora · Nivel 2' : 'Ver construcción') : recruits.length ? 'Reclutar tropas' : base.id === 'training' ? 'Evolucionar tropas' : 'Ver ficha';
    const activate = () => {
      if (next) actions.get(next.id)();
      else if (recruits.length) {
        castlePanel('castle-recruit');
        const index = recruitData.findIndex(unit => unit.building === base.id);
        const visible = [...document.querySelector('#recruit-list').children].filter(row => !row.hidden).length || 1;
        castlePage = Math.floor(index / visible); renderCastlePage();
      } else if (base.id === 'training' && castleId === 'cantoalba') castlePanel('castle-evolve');
      else actions.get(current.id)();
    };
    detail.replaceChildren();
    const heading = document.createElement('h3'); heading.textContent = current.name;
    const stateLabel = document.createElement('span'); stateLabel.className = 'city-level-label'; stateLabel.textContent = level;
    const description = document.createElement('p'); description.textContent = built ? current.desc : base.desc; description.hidden = Boolean(next);
    const progression = document.createElement('div'); progression.className = 'city-progression';
    progression.textContent = next ? built ? 'Nivel I → Nivel II' : 'Parcela vacía → Nivel 1' : completedUpgrade ? '✓ Nivel 1 → ✓ Nivel 2' : '✓ Edificio en funcionamiento';
    const nextDescription = document.createElement('p'); nextDescription.className = 'city-next-description';
    nextDescription.textContent = next ? `${next.desc} Coste: ${costText(next.cost)}.` : recruits.length ? recruits.map(unit => `${unit.name}: ${state.recruitStock[unit.id] || 0} para reclutar`).join(' · ') : 'Consulta la ficha para ver sus detalles.';
    const availability = document.createElement('small'); availability.className = 'city-availability'; availability.textContent = status; availability.hidden = !next;
    nextDescription.hidden = !next && !recruits.length;
    const button = document.createElement('button'); button.type = 'button'; button.className = 'primary-action'; button.textContent = action; button.onclick = activate;
    if (justCompleted) {
      progression.classList.add('city-completion-message');
      progression.textContent = completedUpgrade ? '✓ Mejora terminada · Nivel I → II' : '✓ Construcción terminada hoy';
    }
    detail.append(stateLabel, heading, description, progression, nextDescription, availability);
    const cityActions = document.createElement('div'); cityActions.className = 'city-action-row'; cityActions.append(button); detail.append(cityActions);
    if (built && next && (recruits.length || base.id === 'training')) {
      const use = document.createElement('button'); use.type = 'button'; use.className = 'city-use-building secondary-action';
      use.textContent = recruits.length ? 'Reclutar tropas' : 'Evolucionar tropas';
      use.onclick = () => castlePanel(recruits.length ? 'castle-recruit' : 'castle-evolve');
      cityActions.append(use);
    }
    if (openOnMobile && innerWidth < 840) {
      showCastleDetail({title: current.name, art: buildingArt(current), description: built ? current.desc : base.desc,
        facts, action, confirm: activate, controls: () => {
          const info = document.createElement('p'); info.className = 'city-availability'; info.textContent = status;
          document.querySelector('#castle-detail-controls').append(info);
          if (built && next && (recruits.length || base.id === 'training')) {
            const use = document.createElement('button'); use.type = 'button'; use.className = 'secondary-action'; use.textContent = recruits.length ? 'Reclutar tropas' : 'Evolucionar tropas';
            use.onclick = () => { document.querySelector('#castle-detail').close(); castlePanel(recruits.length ? 'castle-recruit' : 'castle-evolve'); };
            document.querySelector('#castle-detail-controls').append(use);
          }
        }});
    }
  };
  for (const base of slots) {
    const built = buildings.has(base.id);
    const completedUpgrade = catalog.find(item => item.upgradeOf === base.id && buildings.has(item.id));
    const current = completedUpgrade || base;
    const next = catalog.find(item => item.upgradeOf === base.id && !buildings.has(item.id));
    const tile = document.createElement('button'); tile.type = 'button'; tile.className = 'city-building';
    const justCompleted = lastCityWork?.castleId === castleId && lastCityWork.day === state.day && lastCityWork.slot === base.id;
    tile.classList.toggle('city-work-complete', justCompleted);
    tile.dataset.slot = base.id; tile.dataset.state = built ? completedUpgrade ? 'upgraded' : 'built' : 'planned';
    tile.setAttribute('aria-pressed', String(base.id === selectedCitySlot));
    const badge = document.createElement('span'); badge.className = 'city-level-badge'; badge.textContent = built ? completedUpgrade ? 'II' : 'I' : '+';
    const label = document.createElement('strong'); label.textContent = current.name;
    const hint = document.createElement('small'); hint.textContent = !built ? 'Por construir' : completedUpgrade ? '✓ Mejorado · Nivel 2' : next ? '↑ Mejora disponible' : '✓ Construido · Nivel 1';
    if (justCompleted) hint.textContent = completedUpgrade ? '✓ Mejorado hoy · Nivel II' : '✓ Construido hoy · Nivel I';
    tile.append(buildingArt(current), badge, label, hint);
    tile.setAttribute('aria-label', `${current.name}. ${hint.textContent}`);
    tile.onclick = () => select(base, true);
    skyline.append(tile);
  }
  const active = slots.find(item => item.id === selectedCitySlot);
  if (active) select(active);
}
function renderCastle() {
  const id = state.activeCastle;
  const isCeniza = id === 'ceniza';
  const buildings = isCeniza ? new Set(state.cenizaBuildings) : state.buildings;
  const builtToday = state.lastBuildDay[id] === state.day;
  document.querySelector('#castle-screen').dataset.castle = id;
  document.querySelector('#castle-name').textContent = castleName(id);
  document.querySelector('#castle-income').textContent = `Ingreso diario · ${castleIncome(id)} de oro`;
  document.querySelector('#castle-build-status').textContent = builtToday
    ? 'Construcción del día completada'
    : '1 construcción disponible hoy';
  document.querySelectorAll('[data-castle-panel="castle-recruit"], [data-castle-panel="castle-evolve"]')
    .forEach(button => { button.hidden = isCeniza; });
  if (isCeniza && (!document.querySelector('#castle-recruit').hidden || !document.querySelector('#castle-evolve').hidden)) {
    selectPanel('castle', 'castle-overview');
  }
  const buildingList = document.querySelector('#building-list');
  const recruitList = document.querySelector('#recruit-list');
  const skyline = document.querySelector('#city-skyline');
  buildingList.innerHTML = '';
  skyline.replaceChildren();
  const catalog = isCeniza ? cenizaBuildingData : buildingData;
  const buildingActions = new Map();
  const orderedCatalog = [...catalog].sort((a, b) => {
    const rank = item => buildings.has(item.id) ? 3 : (item.needs || []).some(required => !buildings.has(required)) ? 2 : item.upgradeOf ? 0 : 1;
    return rank(a) - rank(b);
  });
  for (const item of orderedCatalog) {
    const built = buildings.has(item.id);
    const missing = (item.needs || []).filter(requirement => !buildings.has(requirement));
    const reason = built ? 'Ya construido' : missing.length ? 'Requisitos pendientes'
      : builtToday ? 'Disponible el próximo día' : !canAfford(item.cost) ? 'Recursos insuficientes' : '';
    const facts = [
      ['Coste', costText(item.cost)],
      ['Tus recursos', costText(state.resources)],
      ['Obra del día', builtToday ? 'Ya utilizada · espera al siguiente día' : 'Disponible · 1 construcción o mejora'],
      ['Requisitos', (item.needs || []).map(required => {
        const name = catalog.find(entry => entry.id === required)?.name || required;
        return `${name} (${buildings.has(required) ? 'listo' : 'pendiente'})`;
      }).join(', ') || 'Ninguno']
    ];
    const inspect = () => showCastleDetail({
      title: item.name, art: buildingArt(item), description: item.desc, facts,
      action: item.upgradeOf ? 'Confirmar mejora' : 'Confirmar construcción', reason,
      confirm: ({ animate = true } = {}) => {
        if (state.activeCastle !== id || state.lastBuildDay[id] === state.day
            || buildings.has(item.id) || missing.length || !canAfford(item.cost)) return;
        for (const [resource, amount] of Object.entries(item.cost)) state.resources[resource] -= amount;
        buildings.add(item.id);
        selectedCitySlot = item.upgradeOf || item.id;
        addRecruitStockForBuilding(item.id);
        if (isCeniza) state.cenizaBuildings = [...buildings];
        state.lastBuildDay[id] = state.day;
        lastCityWork = { castleId: id, day: state.day, slot: selectedCitySlot, name: item.name, upgraded: Boolean(item.upgradeOf), benefit: item.desc };
        selectPanel('castle', 'castle-overview');
        renderResources(); renderCastle(); saveGame(true);
        revealCompletedBuilding(item, catalog, animate);
        notify(`✓ ${item.upgradeOf ? 'Mejora' : 'Construcción'} terminada en la ciudad.`);
      }
    });
    buildingActions.set(item.id, inspect);
    const card = document.createElement('button');
    card.className = 'building-card';
    card.dataset.building = item.id;
    card.dataset.status = built ? 'built' : reason ? 'locked' : 'ready';
    card.append(buildingArt(item));
    const name = document.createElement('strong');
    const meta = document.createElement('small');
    name.textContent = item.name;
    meta.textContent = built ? '✓ Construido' : costText(item.cost);
    const requirements = document.createElement('small');
    requirements.textContent = (item.needs || []).map(required => `${buildings.has(required) ? '✓' : 'Falta'} ${catalog.find(entry => entry.id === required)?.name || required}`).join(' · ') || 'Sin requisitos previos';
    const benefit = document.createElement('small'); benefit.textContent = item.desc;
    const cta = document.createElement('span'); cta.className = 'card-cta';
    cta.textContent = built ? 'Ver edificio →' : reason ? `${reason} · Ver →` : item.upgradeOf ? 'Mejorar edificio →' : 'Construir edificio →';
    card.append(name, meta, benefit, requirements, cta);
    card.onclick = inspect;
    buildingList.append(card);
  }
  renderCityOverview(catalog, buildings, builtToday, id, buildingActions);
  const physicalCount = catalog.filter(item => !item.upgradeOf && buildings.has(item.id)).length;
  document.querySelector('#building-count').textContent = `${physicalCount} edificios · ${catalog.filter(item => item.upgradeOf && buildings.has(item.id)).length} mejoras`;
  const stationedCount = Object.values(state.garrisons[id]).reduce((sum, count) => sum + count, 0);
  document.querySelector('#castle-stock-total').textContent = isCeniza ? '—' : recruitData.reduce((sum, unit) => sum + (state.recruitStock[unit.id] || 0), 0);
  document.querySelector('#castle-garrison-total').textContent = stationedCount;
  document.querySelector('#castle-hero-total').textContent = totalArmy();
  document.querySelector('#castle-hero-presence').textContent = heroAtCastle(id) ? 'Mara está aquí' : 'Mara está fuera';
  document.querySelector('#castle-army-count').textContent = `${totalArmy()} con Mara · ${stationedCount} en el castillo`;
  renderGarrison(id);
  if (isCeniza) {
    renderCastlePage();
    return;
  }
  recruitList.innerHTML = '';
  for (const unit of recruitData) {
    const available = state.recruitStock[unit.id] || 0;
    const building = buildingData.find(item => item.upgradeOf === unit.building && state.buildings.has(item.id))
      || buildingData.find(item => item.id === unit.building);
    const built = state.buildings.has(unit.building);
    const row = document.createElement('button'); row.type = 'button'; row.className = 'recruit-card';
    row.dataset.status = built && available > 0 ? 'ready' : 'locked';
    const portrait = document.createElement('span'); portrait.className = 'recruit-portrait'; portrait.append(unitSprite(unit.id));
    const details = document.createElement('div');
    details.innerHTML = `<strong>${unit.name}</strong><span class="stock-number">${available} <small>disponibles · +${weeklyGrowth(unit)}/semana</small></span><small>${costText(unit.cost)} / unidad</small><small>${built ? '✓' : 'Falta'} ${building.name}</small><span class="card-cta">${!built ? 'Ver requisito →' : 'Elegir cantidad →'}</span>`;
    row.append(portrait, details);
    row.onclick = () => {
      const [, , , , , hp, initiative, move, range, power] = playerDefs.find(([kind]) => kind === unit.id);
      const max = Math.min(state.recruitStock[unit.id] || 0, affordableCount(unit.cost));
      const reason = !built ? `Construye ${building.name} para desbloquear esta unidad.` : available < 1 ? 'La reserva se repone al comenzar la próxima semana.' : max < 1 ? 'Recursos insuficientes para reclutar 1 unidad.' : '';
      let quantity = 1, target = 'castle';
      showCastleDetail({ title: unit.name, art: unitSprite(unit.id),
        description: `Recluta en ${building.name}. Las tropas de la guarnición se quedan aquí; las de Mara viajan con ella.`,
        facts: [['Precio por unidad', costText(unit.cost)], ['Reserva para reclutar', `${available} · +${weeklyGrowth(unit)} cada semana`],
          ['En este castillo', state.garrisons[id][unit.id] || 0], ['Con Mara', state.army[unit.id] || 0],
          ['Vida · iniciativa', `${hp} · ${initiative}`], ['Daño base por unidad', `~${power} · varía con el héroe y las defensas`], ['Movimiento · alcance', `${move} · ${range} hexágonos`]],
        action: 'Confirmar reclutamiento', reason,
        controls: reason ? () => {
          if (!built) {
            const link = document.createElement('button'); link.className = 'secondary-action'; link.textContent = `Ver ${building.name}`;
            link.onclick = () => { document.querySelector('#castle-detail').close(); castlePanel('castle-buildings'); document.querySelector(`[data-building="${building.id}"]`)?.click(); };
            document.querySelector('#castle-detail-controls').append(link);
          }
        } : () => quantityControls(max, 'Cantidad a reclutar', (count, destination) => {
          quantity = count; target = destination;
          document.querySelector('#castle-detail-action').textContent = `Reclutar ${count} · ${costText(scaledCost(unit.cost, count))}`;
          const current = destination === 'hero' ? state.army[unit.id] || 0 : state.garrisons[id][unit.id] || 0;
          return `${destination === 'hero' ? 'Con Mara' : 'En el castillo'}: ${current} → ${current + count}. Reserva restante: ${available - count}.`;
        }, [['castle', `Guarnición · ${castleName(id)}`], ...(heroAtCastle(id) ? [['hero', 'Ejército de Mara · viajan con ella']] : [])]),
        confirm: () => {
          const cost = scaledCost(unit.cost, quantity);
          if (state.activeCastle !== id || !state.buildings.has(unit.building) || !Number.isInteger(quantity) || quantity < 1
            || (state.recruitStock[unit.id] || 0) < quantity || !canAfford(cost) || (target === 'hero' && !heroAtCastle(id))) return;
          for (const [resource, value] of Object.entries(cost)) state.resources[resource] -= value;
          const army = target === 'hero' ? state.army : state.garrisons[id];
          army[unit.id] = (army[unit.id] || 0) + quantity; state.recruitStock[unit.id] -= quantity;
          renderResources(); renderCastle(); renderArmyCount(); saveGame(true);
          notify(`${quantity} ${unit.name.toLowerCase()} reclutados ${target === 'hero' ? 'para Mara' : 'en la guarnición'}.`);
        }
      });
    };
    recruitList.append(row);
  }
  const evolveList = document.querySelector('#evolve-list'); evolveList.innerHTML = '';
  for (const unit of evolveData) {
    const count = state.army[unit.from] || 0, cost = count * evolutionUnitCost(unit);
    const row = document.createElement('div'); row.className = 'evolve-row';
    const info = document.createElement('div'); info.innerHTML = `<strong>${unit.fromName} → ${unit.toName}</strong><small>${unit.desc} · ${count} disponibles · ${cost} oro</small>`;
    const button = document.createElement('button'); button.className = 'evolve-button'; button.textContent = 'Evolucionar';
    const atCastle = state.hero.x === 2 && state.hero.y === 4;
    const ready = state.buildings.has('training') && count > 0 && canAfford({gold:cost}) && atCastle;
    button.disabled = !ready;
    const blocked = !state.buildings.has('training') ? 'Falta: Patio de armas' : !atCastle ? 'Mara debe estar en Cantoalba' : count < 1 ? `No hay ${unit.fromName.toLowerCase()} con Mara` : !canAfford({gold:cost}) ? 'Oro insuficiente' : '';
    button.title = blocked;
    const reason = document.createElement('small'); reason.className = 'evolve-reason'; reason.textContent = blocked || '✓ Requisitos completos'; info.append(reason);
    button.addEventListener('click', () => {
      if (!ready) return;
      showCastleDetail({ title: unit.toName, art: unitSprite(unit.to), description: unit.desc,
        facts: [['Tropas a evolucionar', `${count} ${unit.fromName.toLowerCase()} con Mara`], ['Coste total', `${cost} de oro`], ['Requisito', state.buildings.has('warAcademy') ? '✓ Academia de Armas · descuento del 20%' : '✓ Patio de armas']],
        action: `Evolucionar ${count} tropas`, confirm: () => {
          if (!heroAtCastle('cantoalba') || !state.buildings.has('training') || state.army[unit.from] !== count || !canAfford({gold:cost})) return;
          state.resources.gold -= cost; state.army[unit.from] = 0; state.army[unit.to] = (state.army[unit.to] || 0) + count;
          renderResources(); renderCastle(); renderArmyCount(); saveGame(true); notify(`${count} ${unit.fromName.toLowerCase()} evolucionaron a ${unit.toName.toLowerCase()}.`);
        }
      });
    });
    row.append(info,button); evolveList.append(row);
  }
  renderCastlePage();
}
function totalArmy() { return Object.values(state.army).reduce((sum, n) => sum + n, 0); }
function renderArmyCount() {
  const el = document.querySelector('#castle-army-count');
  if (el) el.textContent = `${totalArmy()} con Mara · ${Object.values(state.garrisons[state.activeCastle] || {}).reduce((sum, count) => sum + count, 0)} en el castillo`;
  const hero = document.querySelector('#hero-army-count');
  if (hero) hero.textContent = `${totalArmy()} unidades`;
  const stacks = document.querySelector('#hero-army-stacks');
  stacks.replaceChildren();
  for (const [kind, count] of Object.entries(state.army)) {
    if (!count) continue;
    const name = recruitData.find(unit => unit.id === kind)?.name
      || evolveData.find(unit => unit.to === kind)?.toName || kind;
    const row = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = `${count} · ${name}`;
    row.append(unitSprite(kind), label);
    stacks.append(row);
  }
}

const battleScenarioConfig = {
  caravan: { width:8, height:6, obstacles:['3,2','4,3'] },
  ruins: { width:10, height:8, obstacles:['3,2','4,2','5,3','6,4','4,5','7,5'] },
  orcScouts: { width:8, height:6, obstacles:['3,2','4,3','5,2'] },
  fortress: { width:12, height:10, obstacles:['2,4','3,4','4,4','5,4','6,4','8,4','9,4','10,4'] }
};
function factionEncounter(factionId, encounterId) {
  const faction = contentData.factions[factionId];
  const encounter = faction.encounters[encounterId];
  const unitsById = new Map(faction.units.map(unit => [unit.id, unit]));
  return {
    avatar: unitsById.get(encounter.avatarUnitId).battle.spriteKey || encounter.avatarUnitId,
    troops: encounter.groups.map((group, index) => {
      const unit = unitsById.get(group.unitId);
      const battle = unit.battle;
      return {
        id: `e-${factionId}-${encounterId}-${index}`, kind: battle.spriteKey || unit.id,
        name: unit.name, x: group.position.x, y: group.position.y, count: group.count,
        hp: battle.hp, initiative: battle.initiative, movement: battle.movement,
        range: battle.range, power: battle.power, icon: battle.icon
      };
    })
  };
}
const enemyGarrisons = {
  caravan: {
    avatar: 'raiders',
    troops: [
      { id: 'e-bow', kind: 'enemyArchers', name: 'Arqueros saqueadores', x: 3, y: 0, count: 4, hp: 3, initiative: 4, movement: 2, range: 3, power: 1.35, icon: '➶' },
      { id: 'e-raider', kind: 'raiders', name: 'Saqueadores', x: 4, y: 0, count: 6, hp: 4, initiative: 3, movement: 2, range: 1, power: 1.35, icon: '⚔' }
    ]
  },
  ruins: {
    avatar: 'sentinel',
    troops: [
      { id: 'e-sentinel', kind: 'sentinel', name: 'Custodios de piedra', x: 7, y: 0, count: 5, hp: 6, initiative: 2, movement: 1, range: 1, power: 1.55, icon: '▰' },
      { id: 'e-wisp', kind: 'wisp', name: 'Brasas del sello', x: 5, y: 1, count: 3, hp: 4, initiative: 4, movement: 2, range: 2, power: 1.4, icon: '✧' }
    ]
  },
  orcScouts: factionEncounter('orc', 'scouts'),
  fortress: {
    avatar: 'warden',
    troops: [
      { id: 'e-ashguard', kind: 'ashguards', name: 'Guardias de Ceniza', x: 4, y: 0, count: 8, hp: 6, initiative: 3, movement: 2, range: 1, power: 1.3, icon: '▰' },
      { id: 'e-fortbow', kind: 'fortArchers', name: 'Arqueros del bastión', x: 7, y: 0, count: 5, hp: 4, initiative: 4, movement: 2, range: 4, power: 1.3, icon: '➶' },
      { id: 'e-warden', kind: 'warden', name: 'Alcaide de hierro', x: 9, y: 1, count: 1, hp: 20, initiative: 2, movement: 2, range: 1, power: 5, icon: '♜' }
    ]
  }
};
function makeBattleUnit(id, name, side, x, y, count, hpEach, initiative, move, range, power, icon, kind) {
  return { id, name, side, x, y, count, hpEach, hpTotal: count * hpEach, initiative, move, range, power, icon, kind, alive: true, moved: false };
}
function startBattle(scenario = 'caravan', returnPosition = state.lastSafePosition) {
  document.querySelector('#battle-effects').replaceChildren();
  const config = battleScenarioConfig[scenario] || battleScenarioConfig.caravan;
  const shift = config.height - 6;
  const heroUnit = makeBattleUnit('p-hero', 'Guardiana', 'player', 3, 5 + shift, 1, state.heroMaxHP, 3, 2, 0, 0, '♟', 'hero');
  heroUnit.hpTotal = state.heroHP;
  const garrison = enemyGarrisons[scenario] || enemyGarrisons.caravan;
  const enemies = garrison.troops.map(troop => makeBattleUnit(
    troop.id, troop.name, 'enemy', troop.x, troop.y, troop.count, troop.hp,
    troop.initiative, troop.movement, troop.range, troop.power, troop.icon, troop.kind
  ));
  const allies = playerDefs.filter(([kind]) => (state.army[kind] || 0) > 0).map(([kind,id,name,x,y,hp,initiative,move,range,power,icon]) => makeBattleUnit(id,name,'player',x,y+shift,state.army[kind],hp,initiative,move,range,power,icon,kind));
  const units = [...allies, heroUnit, ...enemies];
  state.battle = { scenario, width:config.width, height:config.height, obstacles:config.obstacles, units, round: 1, order: [], index: 0, activeId: null, selectedId: null, targetMode: null, returnPosition: { ...(returnPosition || { x: 2, y: 4 }) }, log: scenario === 'ruins' ? 'Los guardianes despiertan. La iniciativa más alta actúa primero.' : scenario === 'fortress' ? 'El Bastión de Ceniza resiste. Busca el paso entre sus defensas.' : 'La emboscada comienza. La iniciativa más alta actúa primero.', result: null, originalArmy: { ...state.army } };
  beginRound();
  showScreen('battle');
  saveGame(true);
}
function aliveUnits(side) { return state.battle.units.filter(unit => unit.alive && (!side || unit.side === side)); }
function battleUnit(id) { return state.battle?.units.find(unit => unit.id === id); }
function axial(x, y) { return { q: x - (y - (y & 1)) / 2, r: y }; }
function hexDistance(a, b) {
  const aa = axial(a.x, a.y), bb = axial(b.x, b.y);
  return (Math.abs(aa.q - bb.q) + Math.abs(aa.r - bb.r) + Math.abs((-aa.q-aa.r)-(-bb.q-bb.r))) / 2;
}
function hexNeighbors(x, y) {
  const deltas = y % 2 === 0
    ? [[-1,0],[1,0],[-1,-1],[0,-1],[-1,1],[0,1]]
    : [[-1,0],[1,0],[0,-1],[1,-1],[0,1],[1,1]];
  return deltas.map(([dx,dy]) => ({x:x+dx,y:y+dy})).filter(p => p.x >= 0 && p.x < state.battle.width && p.y >= 0 && p.y < state.battle.height);
}
function unitAt(x, y) { return aliveUnits().find(unit => unit.x === x && unit.y === y); }
function isBlocked(x, y, ignoreUnit = null) {
  return state.battle.obstacles.includes(key(x,y)) || aliveUnits().some(unit => unit.id !== ignoreUnit && unit.x === x && unit.y === y);
}
function reachableCells(unit, maxSteps = unit.move) {
  const queue = [{x:unit.x,y:unit.y,d:0}], seen = new Map([[key(unit.x,unit.y),0]]), out = [];
  while (queue.length) {
    const cur = queue.shift();
    for (const p of hexNeighbors(cur.x,cur.y)) {
      const k = key(p.x,p.y), d = cur.d + 1;
      if (d > maxSteps || isBlocked(p.x,p.y,unit.id) || (seen.has(k) && seen.get(k) <= d)) continue;
      seen.set(k,d); out.push({...p,d}); queue.push({...p,d});
    }
  }
  return out;
}
function nextStepToward(unit, target) {
  const options = reachableCells(unit, unit.move).sort((a,b) => hexDistance(a,target)-hexDistance(b,target) || a.d-b.d);
  return options.find(p => hexDistance(p,target) < hexDistance(unit,target)) || null;
}
function beginRound() {
  const b = state.battle;
  b.order = aliveUnits().sort((a,b) => b.initiative-a.initiative || (a.side === b.side ? a.id.localeCompare(b.id) : a.side === 'player' ? -1 : 1)).map(unit => unit.id);
  b.index = 0; b.round += b.round === 1 && b.order.length ? 0 : 1;
  for (const unit of b.units) unit.moved = false;
  b.activeId = b.order[0] || null;
  runEnemyTurns();
}
function runEnemyTurns() {
  const b = state.battle;
  if (!b || b.result) return renderBattle();
  if (aliveUnits('enemy').length === 0) return endBattle('victory');
  if (aliveUnits('player').filter(unit => unit.kind !== 'hero').length === 0) return endBattle('defeat');
  if (b.index >= b.order.length) { b.round += 1; b.index = 0; b.order = aliveUnits().sort((a,b) => b.initiative-a.initiative || (a.side === b.side ? a.id.localeCompare(b.id) : a.side === 'player' ? -1 : 1)).map(unit => unit.id); for (const unit of b.units) unit.moved = false; }
  b.activeId = b.order[b.index];
  const active = battleUnit(b.activeId);
  if (!active || !active.alive) { b.index += 1; return runEnemyTurns(); }
  if (active.side === 'enemy') {
    enemyAct(active);
    b.index += 1;
    return runEnemyTurns();
  }
  b.selectedId = active.id; b.targetMode = null; renderBattle();
}
function beginPlayerNext() {
  const b = state.battle;
  b.index += 1;
  runEnemyTurns();
}
function applyDamage(target, amount) {
  target.hpTotal = Math.max(0, target.hpTotal - amount);
  target.count = target.hpTotal > 0 ? Math.ceil(target.hpTotal / target.hpEach) : 0;
  target.alive = target.hpTotal > 0;
  return amount;
}
function attackDamage(attacker, target) {
  let raw = attacker.count * attacker.power;
  if (attacker.side === 'player' && attacker.kind !== 'hero') raw *= 1 + effectiveHeroStat('attack') * 0.05;
  if (target.side === 'player' && attacker.side === 'enemy') raw *= Math.max(0.55, 1 - effectiveHeroStat('defense') * 0.04);
  return Math.max(1, Math.round(raw));
}
function attack(attacker, target) {
  const damage = attackDamage(attacker, target);
  const lost = Math.min(damage, target.hpTotal);
  applyDamage(target, damage);
  queueBattleEffect(attacker, target, attacker.range > 1 ? 'ranged' : 'melee', lost);
  state.battle.log = `${attacker.name} inflige ${damage} de daño a ${target.name}${target.alive ? ` (${target.count} restantes)` : ': unidad eliminada'}.`;
  if (attacker.side === 'player') {
    state.battle.playerLog = state.battle.log;
    notify(state.battle.playerLog);
  }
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
  if (button.dataset.upgrade === 'elemental') state.magicSchools.elemental = Math.min(3, state.magicSchools.elemental + 1);
  state.heroStats.pendingChoice = false;
  document.querySelector('#level-up-modal').hidden = true;
  renderMap(); saveGame(true); notify(`Mejora aplicada: +1 ${button.dataset.upgrade === 'attack' ? 'Ataque' : 'Defensa'}.`);
}));
function enemyAct(unit) {
  const targets = aliveUnits('player').sort((a,b) => hexDistance(unit,a)-hexDistance(unit,b));
  if (!targets.length) return;
  let target = targets.find(p => hexDistance(unit,p) <= unit.range);
  if (!target) {
    const primary = targets[0], step = nextStepToward(unit, primary);
    if (step) { unit.x = step.x; unit.y = step.y; }
    target = aliveUnits('player').filter(p => hexDistance(unit,p) <= unit.range).sort((a,b) => hexDistance(unit,a)-hexDistance(unit,b))[0];
  }
  if (target) attack(unit,target);
  else state.battle.log = `${unit.name} avanza para buscar alcance.`;
}
function endBattle(result) {
  const b = state.battle;
  if (!b || b.result) return;
  b.result = result; b.activeId = null; b.targetMode = null;
  if (result === 'victory') {
    if (b.scenario === 'ruins') state.flags.ruinsGuardiansDefeated = true;
    else if (b.scenario === 'fortress') { state.flags.fortressCaptured = true; state.ownedSites.add('8,1'); }
    else if (b.scenario === 'orcScouts') state.flags.orcScoutsDefeated = true;
    else state.flags.encounterWon = true;
    for (const unit of aliveUnits('player')) if (unit.kind !== 'hero') state.army[unit.kind] = unit.count;
    for (const unit of b.units) if (unit.side === 'player' && unit.kind !== 'hero' && !unit.alive) state.army[unit.kind] = 0;
    const hero = battleUnit('p-hero'); state.heroHP = hero?.hpTotal || 1;
    state.lastSafePosition = { ...state.hero };
    state.resources.gold += b.scenario === 'ruins' ? 80 : b.scenario === 'fortress' ? 150 : b.scenario === 'orcScouts' ? 130 : 100;
    gainExperience(120);
    if (b.scenario === 'ruins') { state.resources.essence += 1; b.log = 'Los guardianes caen. Recuperas 80 de oro y 1 esencia del altar.'; }
    else if (b.scenario === 'fortress') b.log = 'El Bastión de Ceniza cae bajo tu mando. Ganas 150 de oro y +50 oro por día.';
    else if (b.scenario === 'orcScouts') b.log = 'La avanzada orca abandona el paso. Ganas 130 de oro y aseguras la ruta lateral.';
    else b.log = 'Los saqueadores se dispersan. La ruta queda despejada y ganaste 100 de oro.';
    b.log += ` Conservas ${totalArmy()} tropas supervivientes.`;
  } else if (result === 'retreat') {
    state.army = { ...b.originalArmy };
    for (const unit of b.units) {
      if (unit.side === 'player' && unit.kind !== 'hero') state.army[unit.kind] = unit.alive ? unit.count : 0;
    }
    const safePosition = b.returnPosition || state.lastSafePosition || { x: 2, y: 4 };
    const hero = battleUnit('p-hero');
    state.heroHP = Math.max(1, hero ? hero.hpTotal : state.heroHP);
    state.hero = { ...safePosition };
    state.selected = { ...safePosition };
    state.lastSafePosition = { ...safePosition };
    const safeLocation = tileLocation(safePosition.x, safePosition.y)?.name || terrainName(terrainAt(safePosition.x, safePosition.y));
    b.log = `Retirada. Mara vuelve a ${safeLocation}. Conservas las tropas supervivientes y pierdes las bajas. El enemigo sigue en el mapa; no recibes recompensa. Te quedan ${state.move} movimientos.`;
  } else {
    const home = { x: 2, y: 4 };
    state.army = { ...b.originalArmy };
    state.heroHP = Math.min(state.heroMaxHP, 8);
    state.hero = { ...home };
    state.selected = { ...home };
    state.lastSafePosition = { ...home };
    state.move = 0;
    b.log = `Derrota. Mara regresa a Cantoalba con ${state.heroHP} de ${state.heroMaxHP} de vida. El ejército se reorganiza con sus efectivos previos; no hay recompensa y el enemigo sigue en su puesto.`;
  }
  b.returnApplied = true;
  saveGame(true);
  renderBattle();
}
const battleSpells = {
  spark: { name: 'Chispa arcana', symbol: '✧', cost: 3, range: 3, school: 'elemental', base: 10 },
  heal: { name: 'Remiendo', symbol: '✚', cost: 3, range: 2, school: 'vital', base: 8 }
};
function spellPower(spell) {
  return spell.base + Math.max(0, state.magicSchools[spell.school] - 1) * 4;
}
function battleTargets(active, mode) {
  if (active?.side !== 'player') return [];
  if (!mode) return active.kind === 'hero' ? [] : aliveUnits('enemy').filter(unit => hexDistance(active, unit) <= active.range);
  const spell = battleSpells[mode];
  if (active.kind !== 'hero' || !spell || state.heroMagic < spell.cost) return [];
  return aliveUnits(mode === 'spark' ? 'enemy' : 'player').filter(unit =>
    hexDistance(active, unit) <= spell.range &&
    (mode === 'spark' || (unit.kind !== 'hero' && unit.hpTotal < unit.count * unit.hpEach)));
}
function battleCellClick(x,y) {
  const b = state.battle, active = battleUnit(b.activeId), occupant = unitAt(x,y);
  if (!active || active.side !== 'player' || b.result) return;
  if (b.targetMode) {
    const spell = battleSpells[b.targetMode];
    if (!battleTargets(active, b.targetMode).includes(occupant)) {
      notify('Elige un objetivo marcado o cancela el hechizo.');
      return;
    }
    const power = spellPower(spell);
    state.heroMagic -= spell.cost;
    if (b.targetMode === 'spark') {
      const lost = Math.min(power, occupant.hpTotal);
      applyDamage(occupant, power);
      queueBattleEffect(active, occupant, 'spark', lost);
      b.log = `Chispa arcana inflige ${power} de daño a ${occupant.name}.`;
    } else {
      const restored = Math.min(power, occupant.count * occupant.hpEach - occupant.hpTotal);
      occupant.hpTotal += restored;
      queueBattleEffect(active, occupant, 'heal', restored);
      b.log = `Remiendo restaura ${restored} de vida a ${occupant.name}.`;
    }
    b.playerLog = b.log;
    notify(b.playerLog);
    b.targetMode = null;
    beginPlayerNext();
    return;
  }
  if (occupant?.side === 'player') {
    if (occupant.id === active.id) { b.selectedId = active.id; b.targetMode = null; renderBattle(); }
    else notify('Espera a que llegue el turno de esa unidad.');
    return;
  }
  if (occupant?.side === 'enemy') {
    if (active.kind === 'hero') { notify('El héroe debe usar magia para atacar.'); return; }
    if (battleTargets(active, null).includes(occupant)) { attack(active,occupant); beginPlayerNext(); }
    else notify(`Fuera de alcance: mueve ${active.name} antes de atacar o acércate con otra unidad. Alcance: ${active.range} hexágonos.`);
    return;
  }
  if (active.moved) { notify('Esta unidad ya se movió. Ataca o termina su activación.'); return; }
  const path = reachableCells(active,active.move).find(p => p.x === x && p.y === y);
  if (!path) { notify('Casilla bloqueada o fuera del movimiento.'); return; }
  active.x = x; active.y = y; active.moved = true; b.log = `${active.name} se mueve.`; renderBattle();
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

const pendingBattleEffects = new WeakMap();
const effectSymbols = { melee: '⚔', ranged: '⊕', spark: '✧', heal: '✚' };
function queueBattleEffect(source, target, type, amount) {
  const battle = state.battle;
  const pending = pendingBattleEffects.get(battle) || [];
  pending.push({ from: { x: source.x, y: source.y }, to: { x: target.x, y: target.y }, type, amount });
  pendingBattleEffects.set(battle, pending);
}
function showBattleEffects(board, battle) {
  const pending = pendingBattleEffects.get(battle);
  if (!pending?.length || !board.getBoundingClientRect().width) return;
  pendingBattleEffects.delete(battle);
  const layer = document.querySelector('#battle-effects');
  const bounds = layer.getBoundingClientRect();
  const center = ({ x, y }) => {
    const cell = board.querySelector(`[data-x="${x}"][data-y="${y}"]`);
    const rect = cell.getBoundingClientRect();
    return { x: rect.left + rect.width / 2 - bounds.left, y: rect.top + rect.height / 2 - bounds.top, size: rect.width };
  };
  pending.forEach(({ from, to, type, amount }, index) => {
    const start = center(from);
    const end = center(to);
    const delay = index * 125;
    const effect = document.createElement('div');
    effect.className = `combat-effect combat-effect--${type}`;
    effect.style.setProperty('--effect-delay', `${delay}ms`);
    const impact = document.createElement('div');
    impact.className = 'combat-impact';
    impact.style.left = `${end.x}px`;
    impact.style.top = `${end.y}px`;
    impact.style.setProperty('--effect-size', `${Math.max(18, end.size * .9)}px`);
    const mark = document.createElement('span');
    mark.className = 'combat-impact-mark';
    mark.textContent = effectSymbols[type];
    const value = document.createElement('strong');
    value.className = 'combat-impact-value';
    value.textContent = `${type === 'heal' ? '+' : '−'}${amount}`;
    impact.append(mark, value);
    effect.append(impact);
    if (type === 'ranged' || type === 'spark') {
      const trail = document.createElement('span');
      trail.className = 'combat-trail';
      trail.style.left = `${start.x}px`;
      trail.style.top = `${start.y}px`;
      trail.style.setProperty('--travel-x', `${end.x - start.x}px`);
      trail.style.setProperty('--travel-y', `${end.y - start.y}px`);
      trail.style.setProperty('--travel-angle', `${Math.atan2(end.y - start.y, end.x - start.x)}rad`);
      effect.append(trail);
    }
    layer.append(effect);
    window.setTimeout(() => effect.remove(), delay + 720);
  });
}

function renderBattle() {
  const b = state.battle;
  if (!b) return;
  const board = document.querySelector('#battle-board');
  const keepBoardFocus = board.contains(document.activeElement);
  board.replaceChildren();
  board.dataset.scenario = b.scenario;
  board.style.setProperty('--columns', b.width);
  board.style.setProperty('--rows', b.height);
  const active = battleUnit(b.activeId);
  const mode = b.targetMode;
  const reachable = active?.side === 'player' && !active.moved && !mode
    ? new Set(reachableCells(active).map(cell => key(cell.x, cell.y))) : new Set();
  const targets = new Set(battleTargets(active, mode));
  const preview = document.querySelector('#target-preview');
  let activeCell;
  preview.textContent = b.playerLog || 'Pasa el cursor o enfoca una unidad para ver su acción.';
  for (let y=0;y<b.height;y++) {
    const row=document.createElement('div');row.className='hex-row';
    for(let x=0;x<b.width;x++){
      const cell=document.createElement('button');cell.type='button';cell.className='hex';
      const k = key(x, y), occupant = unitAt(x, y);
      const current = Boolean(active && occupant?.id === active.id);
      cell.dataset.x = x;
      cell.dataset.y = y;
      cell.tabIndex = current ? 0 : -1;
      if (current) activeCell = cell;
      if(b.obstacles.includes(k)){cell.classList.add('obstacle');cell.innerHTML='<span>▲</span><small class="hex-label">ROCA</small>';}
      const canMove = reachable.has(k);
      if(canMove)cell.classList.add('reachable');
      const label = occupant
        ? `${occupant.name} · ${occupant.kind === 'hero' ? occupant.hpTotal + ' de vida' : occupant.count + ' unidades'}`
        : b.obstacles.includes(k) ? 'Obstáculo' : 'Hexágono libre';
      let actionLabel = '';
      let symbol = '';
      if (current) {
        actionLabel = 'Unidad activa';
        symbol = '◆';
      } else if (canMove) {
        const attackCount = active.kind === 'hero' ? 0
          : aliveUnits('enemy').filter(unit => hexDistance({ x, y }, unit) <= active.range).length;
        actionLabel = attackCount ? `Mover aquí · ${attackCount} objetivos desde esa casilla` : 'Mover aquí';
        symbol = '●';
      } else if (targets.has(occupant)) {
        if (mode) {
          const spell = battleSpells[mode];
          const effect = mode === 'heal'
            ? `cura ${Math.min(spellPower(spell), occupant.count * occupant.hpEach - occupant.hpTotal)}`
            : `${spellPower(spell)} de daño`;
          actionLabel = `${spell.name} sobre ${occupant.name} · ${effect}`;
          cell.classList.add('spell-target');
          symbol = spell.symbol;
        } else {
          actionLabel = `Atacar a ${occupant.name} · ${attackDamage(active, occupant)} de daño`;
          cell.classList.add('attack-target');
          symbol = '⊕';
        }
      } else if (occupant?.side === 'enemy' && active?.side === 'player' && !mode && active.kind !== 'hero') {
        actionLabel = 'Fuera de alcance';
        cell.classList.add('out-of-range');
      }
      cell.setAttribute('aria-label', [label, actionLabel, `columna ${x + 1}, fila ${y + 1}`].filter(Boolean).join(', '));
      if (occupant) {
        cell.classList.add('has-unit', occupant.side === 'enemy' ? 'enemy-unit' : 'player-unit');
        cell.classList.toggle('active-unit', occupant.id === b.activeId);
        cell.classList.toggle('selected-unit', occupant.id === b.selectedId);
        cell.append(unitSprite(occupant.kind));
        if (occupant.kind !== 'hero') {
          const count = document.createElement('span');
          count.className = 'stack-count';
          count.textContent = occupant.count;
          cell.append(count);
        }
      }
      if (symbol) {
        const marker = document.createElement('span');
        marker.className = 'tactical-marker';
        marker.setAttribute('aria-hidden', 'true');
        marker.textContent = symbol;
        cell.append(marker);
      }
      if (occupant || actionLabel) cell.title = actionLabel || label;
      const inspect = () => { preview.textContent = actionLabel || label; };
      cell.addEventListener('pointerenter', inspect);
      cell.addEventListener('focus', inspect);
      cell.addEventListener('click',()=>battleCellClick(x,y));row.append(cell);
    }
    board.append(row);
  }
  document.querySelector('#round-number').textContent=b.round;
  document.querySelector('#battle-size').textContent=`${b.width} × ${b.height}`;
  document.querySelector('#battle-label').textContent=b.scenario==='ruins'?'ENCUENTRO · UMBRAL DE LAS RUINAS':b.scenario==='fortress'?'ASEDIO · BASTIÓN DE CENIZA':b.scenario==='orcScouts'?'ENCUENTRO · PASO LATERAL':'ENCUENTRO · RUTA NORTE';
  document.querySelector('#battle-title').textContent=b.scenario==='ruins'?'Guardianes del sello':b.scenario==='fortress'?'Asalto al bastión':b.scenario==='orcScouts'?'Avanzada orca':'Emboscada de saqueadores';
  document.querySelector('#enemy-count').textContent=aliveUnits('enemy').reduce((sum,u)=>sum+u.count,0);
  document.querySelector('#player-count').textContent=aliveUnits('player').filter(u=>u.kind!=='hero').reduce((sum,u)=>sum+u.count,0);
  const activeLabel = active ? `Turno de ${active.name}` : 'Combate resuelto';
  document.querySelector('#active-name').textContent=activeLabel;
  const portrait = document.querySelector('#active-portrait');
  portrait.replaceChildren(...(active ? [unitSprite(active.kind)] : []));
  portrait.hidden = !active;
  let hint = 'Vuelve al mapa para continuar.';
  if (active?.side === 'enemy') {
    hint = `${active.name} está actuando. Observa su movimiento y prepara la respuesta de tu siguiente unidad.`;
  } else if (mode) {
    hint = targets.size
      ? `${battleSpells[mode].name}: elige un objetivo marcado con ${battleSpells[mode].symbol}.`
      : mode === 'heal' ? 'No hay tropas aliadas heridas al alcance.' : 'No hay enemigos al alcance del hechizo.';
  } else if (active?.kind === 'hero') {
    hint = active.moved ? 'Elige un hechizo o termina su acción.' : 'Muévete a ● o elige un hechizo.';
  } else if (active) {
    hint = targets.size ? 'Pulsa ⊕ sobre el enemigo marcado para atacar.' : 'Ningún enemigo está al alcance de esta unidad.';
    if (reachable.size) hint += targets.size ? ' También puedes moverte a ●.' : ' Muévete a ● para acercarte.';
    else if (!targets.size && active.moved) hint += ' Ya se movió; termina su acción o espera a que vuelva su turno.';
  }
  document.querySelector('#active-hint').textContent = hint;
  const list=document.querySelector('#initiative-list');list.innerHTML='';
  for (const [index, id] of b.order.entries()) {
    const unit = battleUnit(id);
    if (!unit?.alive) continue;
    const token = document.createElement('span');
    token.className = `initiative-token${unit.side === 'enemy' ? ' enemy' : ''}${id === b.activeId ? ' active' : ''}`;
    token.textContent = `${id === b.activeId ? '◆ ' : index < b.index ? '✓ ' : ''}${unit.name}`;
    list.append(token);
  }
  document.querySelector('#battle-log').textContent = [...new Set([b.playerLog, b.log].filter(Boolean))].join(' ');
  const isHero=active?.kind==='hero'&&active.side==='player'&&!b.result;
  document.querySelector('#spell-controls').hidden = !isHero;
  document.querySelector('#spell-magic').textContent = `Magia de Mara: ${state.heroMagic} / ${state.heroMaxMagic}`;
  for (const [id, spell] of Object.entries(battleSpells)) {
    const button = document.querySelector(`#cast-${id}`);
    button.disabled = !isHero || state.heroMagic < spell.cost;
    button.setAttribute('aria-pressed', String(id === mode));
    button.innerHTML = `${spell.symbol} ${spell.name}<small>${spell.cost} magia · alcance ${spell.range} · ${id === 'spark' ? 'daño' : 'cura'} ${spellPower(spell)}</small>`;
  }
  document.querySelector('#cancel-spell').hidden = !mode;
  document.querySelector('#end-activation').hidden = Boolean(mode);
  document.querySelector('#end-activation').disabled=!active||active.side!=='player'||!!b.result;
  document.querySelector('#retreat-battle').disabled=!!b.result;
  document.querySelector('#battle-result').hidden=!b.result;
  if (keepBoardFocus && activeCell) activeCell.focus({ preventScroll: true });
  if(b.result){const box=document.querySelector('#battle-result');const resultTitle=b.result==='victory'?'Victoria':b.result==='retreat'?'Retirada':'Derrota';box.innerHTML=`<strong>${resultTitle}</strong><span>${b.log}</span><button id="return-campaign">Volver al mapa</button>`;document.querySelector('#return-campaign').addEventListener('click',()=>{state.battle=null;showScreen('map');renderMap();saveGame(true);openLevelUp();});}
  showBattleEffects(board, b);
}
document.querySelector('#end-activation').addEventListener('click',()=>{if(state.battle&&!state.battle.result)beginPlayerNext();});
for (const [id, spell] of Object.entries(battleSpells)) {
  document.querySelector(`#cast-${id}`).addEventListener('click', () => {
    if (state.battle?.activeId !== 'p-hero' || state.heroMagic < spell.cost) return;
    state.battle.targetMode = state.battle.targetMode === id ? null : id;
    renderBattle();
  });
}
document.querySelector('#cancel-spell').addEventListener('click', () => {
  const oldMode = state.battle.targetMode;
  state.battle.targetMode = null;
  renderBattle();
  document.querySelector(`#cast-${oldMode}`)?.focus({ preventScroll: true });
});
document.querySelector('#battle-board').addEventListener('keydown', event => {
  const movement = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (event.key === 'Escape' && state.battle?.targetMode) {
    document.querySelector('#cancel-spell').click();
    return;
  }
  const current = event.target.closest('.hex');
  if (!movement || !current) return;
  event.preventDefault();
  const next = event.currentTarget.querySelector(`[data-x="${Number(current.dataset.x) + movement[0]}"][data-y="${Number(current.dataset.y) + movement[1]}"]`);
  if (next) {
    current.tabIndex = -1;
    next.tabIndex = 0;
    next.focus({ preventScroll: true });
  }
});
document.querySelector('#retreat-battle').addEventListener('click',()=>endBattle('retreat'));

revealAround(state.hero.x, state.hero.y);
state.visited.add(key(state.hero.x, state.hero.y));
renderMap();
refreshSaveStatus();
showOpeningScreen();

new ResizeObserver(() => { if (state.screen === 'castle') renderCastlePage(); }).observe(document.querySelector('.castle-columns'));

matchMedia('(max-width: 599px)').addEventListener('change', () => { if (state.screen === 'map') { centerMapAt(state.hero.x, state.hero.y); renderMap(); } });
