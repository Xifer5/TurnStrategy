// Pantalla de mapa: casillas, minimapa, panel del lugar, objetivos y órdenes.

const mapGrid = document.querySelector('#map-grid');
const tileRefs = new Map();
const overviewTiles = new Map();
let toastTimer;
const mapCamera = { x: 0, y: 0, mode: 'near' };

// Qué terreno tapa a cuál en las orillas: el de número mayor entra sobre el vecino.
const TERRAIN_DEPTH = { water: 0, marsh: 1, road: 2, plains: 3, mountain: 3, hill: 4, forest: 5 };
const TERRAIN_SIDES = [['top', 0, -1], ['right', 1, 0], ['bottom', 0, 1], ['left', -1, 0]];
// Coloca la casilla dentro de la textura y funde sus orillas. kindAt da null fuera del mapa y 'fog' en lo no visto.
function dressTerrain(tile, x, y, kindAt) {
  tile.classList.add(`wx${x % 4}`, `wy${y % 4}`);
  const own = kindAt(x, y);
  for (const [side, dx, dy] of TERRAIN_SIDES) {
    const other = kindAt(x + dx, y + dy);
    if (!other || (other !== 'fog' && !(TERRAIN_DEPTH[other] > TERRAIN_DEPTH[own]))) continue;
    if (other === 'mountain') continue;
    const edge = document.createElement('i');
    edge.className = `terrain-edge edge-${other} edge-${side}`;
    tile.append(edge);
  }
}
const mapPlaces = {
  castle: { atlas: 0, label: 'Castillo' },
  stronghold: { atlas: 8, label: 'Castillo de clan' },
  camp: { atlas: 8, label: 'Campamento' },
  chamber: { atlas: 0, label: 'La corte' },
  archive: { atlas: 4, label: 'Archivo' },
  glade: { atlas: 2, label: 'Maestro' },
  spire: { atlas: 3, label: 'Maestro' },
  home: { atlas: 0, label: 'Bastión' },
  totem: { atlas: 4, label: 'Tótem' },
  ruins: { atlas: 6, label: 'Rastro' },
  lair: { atlas: 4, label: 'Santuario del brujo' },
  sorcererRoad: { atlas: 6, label: 'Camino' },
  closed: { atlas: 7, label: 'Aún cerrado' },
  bridge: { atlas: 7, label: 'Puente' },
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
  frontier: { atlas: 7, label: 'Frontera' },
  chest: { atlas: 0, label: 'Cofre' },
  pile: { atlas: 0, label: 'Recurso suelto' },
  raid: { atlas: 0, label: 'Incursión' }
};

function mapPlaceArt(type, image) {
  const art = document.createElement('span');
  const { atlas } = mapPlaces[type];
  art.className = `map-place-art map-place-${type}`;
  art.style.backgroundPosition = `${atlas % 3 * 50}% ${Math.floor(atlas / 3) * 50}%`;
  if (image) Object.assign(art.style, { backgroundImage: `url("${image}")`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' });
  art.setAttribute('aria-hidden', 'true');
  return art;
}
function mapPlaceStatus(loc, id) {
  if (hostileEncounter(loc)) return 'hostile';
  if (state.chapter === 8 && loc.name === LINDE.name && !state.flags[LINDE.flag]) return '';
  return ['castle', 'tower', 'stronghold'].includes(loc.type) || state.ownedSites.has(id) ? 'owned' : '';
}
function mapPlaceLabel(loc, status) {
  return [hordeChapter() && loc.type === 'stronghold' ? 'Tu castillo' : hordeChapter() && loc.type === 'tower' ? 'Posición' : hordeChapter() && loc.type === 'ruins' ? (loc.extra ? 'Desvío' : 'Destino') : state.chapter === 0 && loc.type === 'orcCamp' ? 'Guardianes' : state.chapter === 0 && loc.type === 'stronghold' ? 'Castillo' : elfChapter() && loc.type === 'stronghold' ? 'Castillo élfico' : state.chapter === 6 && loc.type === 'tower' ? 'Posición de Hydro' : state.chapter === 7 && loc.type === 'tower' ? 'Fortaleza demoníaca' : state.chapter === 7 && loc.type === 'stronghold' ? 'Castillo aliado' : state.chapter === 8 && loc.type === 'tower' ? 'Posición enemiga' : state.chapter === 8 && loc.type === 'camp' ? 'Refugiados' : state.chapter === 8 && loc.type === 'stronghold' ? (loc.name === LINDE.name && !state.flags[LINDE.flag] ? 'Bastión neutral' : 'Castillo aliado') : mapPlaces[loc.type].label, status === 'hostile' ? 'Enemigos' : status === 'owned' ? 'Controlado' : '', state.chapter === 0 && state.skirmish.rival?.sites.includes(key(state.selected.x, state.selected.y)) ? 'Del rival' : ''].filter(Boolean).join(' · ');
}
function hideEnemyPreview() {
  document.querySelector('#enemy-preview').hidden = true;
}
function showEnemyPreview(tile, location, scenario) {
  const preview = document.querySelector('#enemy-preview');
  const garrison = garrisonFor(scenario);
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
  const result = forecast(scenario), outlook = document.createElement('p');
  outlook.className = `outlook ${result.level}`;
  outlook.textContent = result.text;
  preview.replaceChildren(title, summary, list, outlook);
  preview.hidden = false;
  const cell = tile.getBoundingClientRect();
  const { width, height } = preview.getBoundingClientRect();
  const margin = 8;
  const preferredLeft = cell.right + width + margin <= window.innerWidth ? cell.right + margin : cell.left - width - margin;
  preview.style.left = `${Math.max(margin, Math.min(preferredLeft, window.innerWidth - width - margin))}px`;
  preview.style.top = `${Math.max(margin, Math.min(cell.top, window.innerHeight - height - margin))}px`;
}

// La vista cercana muestra tantas casillas como quepan: así el mapa usa todo el alto disponible.
function nearMapSize() {
  const frame = document.querySelector('.map-frame');
  const { clientWidth: w, clientHeight: h } = frame;
  if (!w || !h) return nearSize;
  const tile = innerWidth < 600 ? 44 : Math.max(56, Math.min(84, w / 12));
  const width = Math.max(7, Math.min(W, Math.round(w / tile)));
  nearSize = { width, height: Math.max(5, Math.min(H, Math.floor(h / (w / width) + 0.35))) };
  return nearSize;
}
let nearSize = { width: 12, height: 8 };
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
  syncBridge();
  syncForts();
  syncEnding();
  hideEnemyPreview();
  document.querySelector('#map-region-label').textContent = state.chapter === 0 ? 'ESCARAMUZA' : hordeChapter() ? `CAPÍTULO ${hordeData().roman}` : state.chapter === 8 ? 'CAPÍTULO VIII' : state.chapter === 7 ? 'CAPÍTULO VII' : state.chapter === 6 ? 'CAPÍTULO VI' : state.chapter === 5 ? 'CAPÍTULO V' : state.chapter === 4 ? 'CAPÍTULO IV' : state.chapter === 3 ? 'CAPÍTULO III' : state.chapter === 2 ? 'CAPÍTULO II' : 'CAPÍTULO I';
  document.querySelector('#map-region-title').textContent = state.chapter === 0 ? state.skirmish.map.nombre : hordeChapter() ? hordeData().region : state.chapter === 8 ? 'El reino' : state.chapter === 7 ? 'La grieta' : elfChapter() ? 'El bosque élfico' : state.chapter === 4 ? 'La ciudadela' : state.chapter === 3 ? 'Las Tierras Calladas' : state.chapter === 2 ? 'Tierras de los clanes' : 'Tierras de Cantoalba';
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
    tile.className = `tile terrain-${terrain}${known ? '' : ' fog'}${state.chapter === 7 && y > SEVEN_ROCK_ROW ? ' under' : ''}`;
    tile.setAttribute('role', 'gridcell');
    tile.setAttribute('aria-label', known ? `${terrainName(terrain)}, columna ${x + 1}, fila ${y + 1}` : 'Terreno cubierto por niebla');
    if (known) {
      dressTerrain(tile, x, y, (cx, cy) => cx < 0 || cy < 0 || cx >= W || cy >= H ? null : state.revealed.has(key(cx, cy)) ? terrainAt(cx, cy) : 'fog');
      const loc = tileLocation(x, y);
      if (loc && !(state.gathered.has(k) && ['chest', 'pile'].includes(loc.type))) {
        const status = mapPlaceStatus(loc, k);
        const label = `${loc.name} · ${mapPlaceLabel(loc, status)}`;
        const encounter = hostileEncounter(loc);
        const roster = encounter ? garrisonFor(encounter).troops.map(troop => `${troop.name}: ${troop.count}`).join(', ') : '';
        if (!encounter) tile.title = label;
        tile.setAttribute('aria-label', [label, roster, `columna ${x + 1}, fila ${y + 1}`].filter(Boolean).join(', '));
        tile.classList.add('place-tile');
        tile.append(mapPlaceArt(loc.type, loc.art));
        if (resourceSites[loc.type]) {
          const resourceMark = document.createElement('span'); resourceMark.className = `resource-map-mark resource-${loc.type}`; resourceMark.textContent = ({gold:'◆',wood:'♧',stone:'▰',essence:'✧'})[loc.type]; resourceMark.setAttribute('aria-hidden','true'); tile.append(resourceMark);
        }
        if (encounter) {
          tile.classList.add('hostile-tile');
          const avatar = unitSprite(garrisonFor(encounter).avatar);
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
      if (loc?.type === 'castle' || loc?.type === 'stronghold') tile.classList.add('castle-tile');
      if (state.chapter >= 7 && loc?.type === 'tower' && loc.art) tile.classList.add('fortress-tile');
      if (x === state.hero.x && y === state.hero.y) {
        tile.classList.add('hero-tile');
        tile.append(leaderSprite(isLieutenant()));
        tile.setAttribute('aria-label', `${leaderName()}, ${tile.getAttribute('aria-label')}`);
      } else if (benchAt(k)) {
        const other = leaderSprite(!isLieutenant());
        other.classList.add('bench-hero');
        tile.classList.add('hero-tile');
        tile.append(other);
        tile.setAttribute('aria-label', `${benchName()}, ${tile.getAttribute('aria-label')}`);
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
  renderCastleRoster();
  renderResources();
  renderLocation();
  renderObjectives();
  renderArmyCount();
  document.querySelector('#movement-max').textContent = maxMove();
  document.querySelector('#movement-bar').style.width = `${Math.min(100, state.move / maxMove() * 100)}%`;
  renderMinimap();
  markRoute(pathTo(state.selected.x, state.selected.y, Infinity));
  renderOrders();
  renderHeroRoster();
  updateRouteStatus(state.selected.x, state.selected.y);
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
    if (loc?.type === 'castle') openCastle();
    if (loc?.type === 'stronghold') openStronghold();
    if (loc?.type === 'camp') openCamp();
    if (state.chapter === 4 && loc?.type === 'chamber' && !state.flags.curseKnown) openChamber();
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
    notify(full?.path.length ? `${leaderName()} no tiene movimiento suficiente hoy. Termina el día para continuar.` : 'No hay una ruta disponible para ese destino.');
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
  if (loc && collect(loc, key(x, y))) { renderMap(); saveGame(true); openLevelUp(); return; }
  if (loc?.type === 'castle') {
    openCastle();
    saveGame(true);
    return;
  }
  if (encounter) {
    startBattle(encounter, previousPosition);
    return;
  }
  notify(!arrived ? `${leaderName()} avanza hacia su destino. Pulsa Mover cuando recupere movimiento.` : loc ? `Llegaste a ${loc.name}. Revisa la acción disponible en el panel.` : `Movimiento completado. Coste: ${cost}.`);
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
  const outlookLine = document.querySelector('#location-outlook');
  const guard = loc && state.revealed.has(k) && state.army ? hostileEncounter(loc) : null;
  outlookLine.hidden = !guard;
  if (guard) { const result = forecast(guard); outlookLine.textContent = result.level === 'bad' ? `${result.text} Recluta más o espera otra semana.` : result.text; outlookLine.className = `outlook ${result.level}`; }
  action.title = '';
  action.onclick = null;
  const atHero = state.selected.x === state.hero.x && state.selected.y === state.hero.y;
  const route = atHero ? null : pathTo(state.selected.x, state.selected.y);
  const knownPlace = Boolean(loc && state.revealed.has(k));
  art.hidden = !knownPlace;
  art.replaceChildren(...(knownPlace ? [mapPlaceArt(loc.type, loc.art)] : []));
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
      desc.textContent = `${leaderName()} está aquí. Selecciona otra casilla para revisar la ruta y cuánto movimiento costará.`;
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
  if (loc.type === 'stronghold' && !hostileEncounter(loc) && !atHero && !benchAt(k)) desc.textContent += obeysFromAfar(castleList().find(castle => castle.at === k)) ? ' Puedes construir y reclutar desde el panel Castillos.' : remoteOrders() ? ' Puedes ordenar obras desde el panel Castillos.' : ` ${farWarning()}`;
  const site = resourceSites[loc.type];
  if (site) desc.textContent += state.ownedSites.has(k) ? ` Bajo tu control: +${site.daily} ${site.label} al día.` : ` Al reclamar: +${site.initial} ${site.label}; después +${site.daily} al día.`;
  action.disabled = false;
  action.title = '';
  action.onclick = null;
  const encounter = hostileEncounter(loc);
  if (encounter) {
    enemyDetails.hidden = false;
    const troops = garrisonFor(encounter).troops;
    const total = troops.reduce((sum, troop) => sum + troop.count, 0);
    enemySummary.textContent = `Ver guarnición · ${total} enemigos en ${troops.length} grupos`;
    const foe = foeFor(guard);
    if (foe) {
      desc.textContent += ` Al mando, ${foeLine(foe)}`;
      art.replaceChildren(portraitImg(foe.name));
    }
    else if (guard === 'corrals') desc.textContent += ' La Jefa está fuera: su castillo no la tiene ahora.';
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
  const court = hordeChapter() ? hordeAction(loc) : state.chapter === 4 ? chapterFourAction(loc) : state.chapter === 5 ? chapterFiveAction(loc) : state.chapter === 6 ? chapterSixAction(loc) : state.chapter === 7 ? chapterSevenAction(loc) : state.chapter === 8 ? chapterEightAction(loc) : null;
  if (court) {
    action.textContent = court.text; action.disabled = Boolean(court.disabled); action.onclick = court.run;
  } else if (loc.type === 'castle') {
    action.textContent = 'Entrar al castillo →'; action.onclick = () => openCastle();
  } else if (encounter) {
    action.textContent = 'Combatir'; action.onclick = () => startBattle(encounter);
  } else if (loc.type === 'stronghold') {
    action.textContent = 'Entrar al castillo →'; action.onclick = openStronghold;
  } else if (loc.type === 'lair' && state.flags.sorcererBeaten) {
    action.textContent = chosenPath() ? 'Ver la decisión →' : 'Decidir el camino →'; action.onclick = openChoice;
  } else if (loc.type === 'camp') {
    action.textContent = 'Entrar al campamento →'; action.onclick = openCamp;
  } else if (loc.type === 'sorcererRoad') {
    action.textContent = 'Seguir al brujo · capítulo III →'; action.onclick = confirmSorcererRoad;
  } else if (loc.type === 'frontier' && state.flags.chapterComplete) {
    action.textContent = 'Cruzar al capítulo II →'; action.onclick = confirmCrossing;
  } else if (resourceSites[loc.type]) {
    const site = resourceSites[loc.type];
    if (state.ownedSites.has(k)) { action.textContent = `Controlado · +${site.daily} ${site.label}/día`; action.disabled = true; }
    else { action.textContent = `Reclamar · +${site.initial} ${site.label}`; action.onclick = () => claimSite(k); }
  } else if (['chest', 'pile'].includes(loc.type) && !state.gathered.has(k)) {
    action.textContent = loc.type === 'chest' ? 'Abrir el cofre' : 'Recoger';
    action.onclick = () => { collect(loc, k); renderMap(); saveGame(true); };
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
    action.onclick = () => { playScene('village'); state.flags.villageAsked = true; revealAround(9, 1); notify('«Sin la cantera no comemos». Marcaron en tu mapa dónde acampan los saqueadores.'); renderMap(); saveGame(true); };
  } else if (loc.type === 'trail' && !state.flags.trailFound) {
    action.textContent = 'Preguntar al cuervo';
    action.onclick = () => {
      playScene('trail'); state.flags.trailFound = true; gainExperience(60);
      const gift = giveItem('elven_brooch');
      desc.textContent = '';
      notify('El cuervo vio a un viajero de orejas en punta seguir hacia el este, rumbo a las torres. La marca del tronco es suya.' + gift);
      renderMap(); saveGame(true); openLevelUp();
    };
  } else {
    action.textContent = {
      study: 'Santuario estudiado', artifact: 'Atalaya explorada', orcCamp: 'Avanzada derrotada', tower: 'Torre tomada',
      closed: 'Todavía no disponible',
      bridge: 'El puente está abierto',
      village: state.flags.villageHelped ? 'La cantera vuelve a trabajar' : 'La aldea espera noticias de la cantera',
      trail: 'Rastro confirmado: sigue al este', frontier: state.flags.chapterComplete ? 'El paso está abierto' : 'Toma las dos torres'
    }[loc.type] || 'Ya explorado';
    action.disabled = true;
  }
}
function gather(resource, amount, k) {
  state.resources[resource] += amount; state.gathered.add(k); state.visited.add(k);
  notify(`Recolectaste ${amount} de ${{ wood: 'madera', stone: 'piedra', gold: 'oro', essence: 'esencia' }[resource]}.`); renderMap(); saveGame(true);
}
function claimSite(k) {
  const loc = locations[k], site = resourceSites[loc?.type];
  if (!site || state.ownedSites.has(k) || key(state.hero.x, state.hero.y) !== k || !state.revealed.has(k)) return false;
  const retaken = state.world.lostSites.includes(k);
  if (state.chapter === 0 && state.skirmish.rival) state.skirmish.rival.sites = state.skirmish.rival.sites.filter(at => at !== k);
  state.ownedSites.add(k); state.visited.add(k); if (!retaken) state.resources[loc.type] += site.initial;
  renderMap(); saveGame(true); notify(`Controlado: +${site.daily} ${site.label}/día.${retaken ? '' : ` Recibes ${site.initial}.`}`);
  return true;
}

function builtWorks() {
  return [...state.buildings].filter(id => !['townHall', 'barracks', 'fort'].includes(id)).length;
}
function renderObjectives() {
  if (state.chapter === 0) { renderSkirmishObjectives(); return; }
  if (hordeChapter()) { renderHordeObjectives(); return; }
  if (state.chapter === 2) { renderChapterTwoObjectives(); return; }
  if (state.chapter === 3) { renderChapterThreeObjectives(); return; }
  if (state.chapter === 4) { renderChapterFourObjectives(); return; }
  if (state.chapter === 5) { renderChapterFiveObjectives(); return; }
  if (state.chapter === 6) { renderChapterSixObjectives(); return; }
  if (state.chapter === 7) { renderChapterSevenObjectives(); return; }
  if (state.chapter === 8) { renderChapterEightObjectives(); return; }
  // Las metas de preparación quedan cumplidas aunque después haya bajas.
  if (builtWorks() >= 2) state.flags.bastionReady = true;
  // El ejército está listo cuando puede con la primera torre, no por número de soldados.
  const strength = state.flags.towerOneTaken ? null : forecast('towerOne');
  if (state.flags.towerOneTaken || strength.level === 'good') state.flags.armyReady = true;
  const flags = state.flags;
  document.querySelector('.chapter-tag').textContent = '01';
  document.querySelector('#mission-name').textContent = 'Un bastión en ruinas';
  document.querySelector('#mission-copy').textContent = 'El consejero elfo partió a territorio orco y es la mejor pista para el rey. Reconstruye Cantoalba, forma un ejército y abre el paso.';
  const goals = [
    { done: flags.bastionReady, text: `Repara Cantoalba: levanta 2 obras${flags.bastionReady ? '' : ` (${builtWorks()}/2)`}`, next: 'Entra en Cantoalba y levanta dos obras.', target: '2,4' },
    { done: flags.armyReady, text: `Prepara un ejército capaz de tomar la primera torre${flags.armyReady ? '' : ` (ahora: ${strength.level === 'even' ? 'parejo' : 'muy débil'})`}`, next: 'Recluta en Cantoalba, pasa las tropas a Mara y mejora los cuarteles.', target: '2,4' },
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
  locate.hidden = !canLocate && !flags.chapterComplete;
  locate.textContent = flags.chapterComplete ? 'Cruzar al capítulo II →' : 'Mostrar destino en el mapa';
  locate.onclick = flags.chapterComplete ? confirmCrossing : canLocate ? () => focusMissionTarget(nextTarget) : null;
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

function notify(message) {
  const el = document.querySelector('#toast'); el.textContent = message;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.textContent = ''; }, 4000);
}

function showScreen(screen) {
  hideEnemyPreview();
  state.screen = screen;
  document.querySelector('.app-shell').dataset.screen = screen;
  document.querySelector('#end-day').hidden = screen !== 'map';
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  document.querySelector(`#${screen}-screen`).classList.add('active');
  document.querySelector('#screen-title').textContent = screen === 'map' ? (state.chapter === 0 ? 'Escaramuza' : hordeChapter() ? hordeData().name : state.chapter === 8 ? 'La victoria inquieta' : state.chapter === 7 ? 'Los castillos que quedaron' : state.chapter === 6 ? 'Las visiones de Hydro' : state.chapter === 5 ? 'El anillo y la acusación' : state.chapter === 4 ? 'Lo que el tiempo no cura' : state.chapter === 3 ? 'La voz que queda' : state.chapter === 2 ? 'La ley de los cuatro clanes' : 'Un bastión en ruinas') : screen === 'castle' ? cityData().name : 'Combate';
  if (screen === 'castle') renderCastle();
  if (screen === 'battle' && state.battle) renderBattle();
}

let lastCityWork = null;
function castleIncome() {
  if (clanChapter()) return strongholdIncome();
  return Math.max(...contentData.factions.human.buildings.filter(item => state.buildings.has(item.id)).map(item => item.effects?.income || 0), 0);
}
function openCastle() {
  if (state.screen !== 'map') return;
  castleUi.selected = null;
  castleUi.split = false;
  showScreen('castle');
  if (state.chapter === 1) playScene('arrival');
  const learned = learnFromGuild();
  if (learned.length) { notify(`Mara aprende en el gremio: ${learned.join(', ')}.`); saveGame(true); }
}
document.querySelectorAll('[data-castle]').forEach(button => {
  button.addEventListener('click', openCastle);
});

function locateHero() {
  state.selected = { ...state.hero };
  centerMapAt(state.hero.x, state.hero.y);
  renderMap();
}
document.querySelector('#minimap').addEventListener('click', event => {
  // En pantallas pequeñas el minimapa se abre en grande para poder apuntar.
  if (innerWidth < 600) {
    document.querySelector('#big-minimap-grid').innerHTML = document.querySelector('#minimap-grid').innerHTML;
    const big = document.querySelector('#big-minimap-grid');
    big.style.setProperty('--world-columns', W); big.style.setProperty('--world-rows', H);
    document.querySelector('#map-dialog').showModal();
    return;
  }
  if (!event.detail) { locateHero(); return; }
  const rect = document.querySelector('#minimap-grid').getBoundingClientRect();
  const x = Math.max(0, Math.min(W - 1, Math.floor((event.clientX - rect.left) * W / rect.width)));
  const y = Math.max(0, Math.min(H - 1, Math.floor((event.clientY - rect.top) * H / rect.height)));
  mapCamera.mode = 'near'; centerMapAt(x, y); renderMap();
});
document.querySelector('#big-minimap').addEventListener('click', event => {
  const rect = document.querySelector('#big-minimap-grid').getBoundingClientRect();
  const x = event.detail ? Math.floor((event.clientX - rect.left) * W / rect.width) : state.hero.x;
  const y = event.detail ? Math.floor((event.clientY - rect.top) * H / rect.height) : state.hero.y;
  document.querySelector('#map-dialog').close();
  mapCamera.mode = 'near'; centerMapAt(Math.max(0, Math.min(W - 1, x)), Math.max(0, Math.min(H - 1, y))); renderMap();
});
new ResizeObserver(() => {
  if (state.screen !== 'map') return;
  const before = `${nearSize.width}x${nearSize.height}`, size = nearMapSize();
  if (mapCamera.mode === 'near' && `${size.width}x${size.height}` !== before) { centerMapAt(state.hero.x, state.hero.y); renderMap(); }
}).observe(document.querySelector('.map-frame'));
document.querySelector('#map-view-toggle').addEventListener('click', () => {
  mapCamera.mode = mapCamera.mode === 'all' ? 'near' : 'all';
  if (mapCamera.mode === 'near') centerMapAt(state.hero.x, state.hero.y);
  renderMap();
});
document.querySelector('#map-center-hero').addEventListener('click', locateHero);
// Atajo a lo que pide la misión, sin abrir el panel.
document.querySelector('#map-next-goal').addEventListener('click', () => {
  const locate = document.querySelector('#mission-locate');
  if (locate.hidden) notify('Todavía no hay un objetivo a la vista: sigue explorando.');
  else locate.click();
});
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
  if (event.key.toLowerCase() === 'h') { event.preventDefault(); openHeroSheet(); return; }
  const button = document.querySelector({ z: '#order-sleep', m: '#order-move', c: '#order-spells' }[event.key.toLowerCase()] || null);
  if (button && !button.disabled) { event.preventDefault(); button.click(); }
});

