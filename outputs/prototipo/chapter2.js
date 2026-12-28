// Capítulo II, primer tramo: el mapa de los clanes, la Puerta de Adentro y el mando.
// Diseño completo en outputs/diseno-capitulo-02.md.

// --- Tropas del clan (claves propias para no confundirlas con los saqueadores enemigos) ---
const orcUnit = id => contentData.factions.orc.units.find(unit => unit.id === id);
const clanUnits = [['clanRaiders', 'raiders', 'Saqueadores del clan'], ['clanArchers', 'warArchers', 'Arqueros del clan']]
  .map(([id, source, name]) => ({ ...orcUnit(source), id, name, clan: true }));
for (const unit of clanUnits) unitNameById.set(unit.id, unit.name);
const armyUnits = () => [...humanFactionData.units, ...clanUnits];
function battleArmy() {
  return armyUnits().filter(unit => (state.army[unit.id] || 0) > 0).map(unit => ({
    ...unit.battle, kind: unit.id, name: unit.name, count: state.army[unit.id],
    ...(unit.clan ? { morale: state.clan?.morale ?? -1 } : {})
  }));
}

// --- Mapas por capítulo ---
const CHAPTER_ONE_MAP = { w: W, h: H, locations: { ...locations }, terrain: { ...terrainOverrides } };
const later = text => ({ type: 'closed', description: text });
const site = (name, type, description, guard) => ({ name, type, description, ...(guard ? { guard } : {}) });

function chapterTwoMap() {
  const w = 24, h = 14, terrain = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) terrain[key(x, y)] = 'plains';
  const box = (kind, x0, y0, x1, y1) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) terrain[key(x, y)] = kind;
  };
  [[0,0,23,0],[0,1,4,3],[0,11,3,13],[0,4,0,5],[0,9,0,10],[8,1,9,4],[15,1,15,2],[21,1,23,2]].forEach(a => box('mountain', ...a));
  [[10,1,14,3],[18,2,20,3]].forEach(a => box('hill', ...a));
  [[3,9,6,12],[5,3,7,4],[18,10,21,12]].forEach(a => box('forest', ...a));
  box('marsh', 14, 10, 15, 13);
  // Caminos.
  [[1,7,15,7],[17,7,21,7],[9,8,9,11],[10,11,11,11],[11,2,11,6],[12,2,12,2],[21,4,21,6],[22,4,23,4]].forEach(a => box('road', ...a));
  // El río parte el mapa; el puente está cerrado hasta vencer a los Corrales y la Forja.
  box('water', 16, 1, 16, 13); box('water', 17, 11, 17, 13);
  const places = {
    '6,7': site('Puerta de Adentro', 'stronghold', 'El primer castillo de los clanes. Aquí no hay mercado ni reclutas para quien no lo haya tomado.', 'gate1'),
    '10,11': { name: 'Los Corrales', ...later('Los jinetes de jabalí observan desde la empalizada. Este castillo llega en la siguiente entrega.') },
    '12,2': { name: 'La Forja', ...later('Humo y martillos tras una muralla doble. Este castillo llega en la siguiente entrega.') },
    '16,7': { name: 'Puente del Consejo', ...later('El Consejo solo recibe a quien haya vencido a los Corrales y a la Forja.') },
    '21,7': { name: 'Fortaleza del Consejo', ...later('Al otro lado del río. Aún no hay forma de llegar.') },
    '23,4': { name: 'Camino del brujo', ...later('Nadie en los clanes habla de adónde lleva.') },
    '4,5': site('Veta del camino', 'gold', 'Los clanes la dejaron a medio explotar.'),
    '13,11': site('Mina del pantano', 'gold', 'Oro difícil, pero oro.'),
    '19,5': site('Mina del Consejo', 'gold', 'Pertenece al Consejo.'),
    '4,9': site('Talas del sur', 'wood', 'Troncos marcados con signos de clan.'),
    '7,3': site('Bosque de las hachas', 'wood', 'Un aserradero sin guardia.'),
    '10,4': site('Cantera negra', 'stone', 'La piedra de la que viven las forjas.'),
    '14,2': site('Grietas azules', 'essence', 'Esencia entre las rocas.'),
    '3,8': { name: 'Carro volcado', type: 'chest', gold: 300, description: 'Víveres y monedas de una caravana.' },
    '8,6': { name: 'Escondite de saqueo', type: 'chest', gold: 400, description: 'Alguien pensaba volver a por él.' },
    '12,9': { name: 'Ofrenda abandonada', type: 'chest', gold: 450, description: 'Nadie se atreve a tocarla. Mara sí.' },
    '14,5': { name: 'Leña de guerra', type: 'pile', resource: 'wood', amount: 5, description: 'Apilada para un asedio que no llegó.' },
    '18,9': { name: 'Bloques sueltos', type: 'pile', resource: 'stone', amount: 5, description: 'Al otro lado del río.' },
    '8,8': site('Cobradores del paso', 'orcCamp', 'Exigen peaje a quien use el camino del sur.', 'clanRoad1'),
    '10,9': site('Cazadores sin clan', 'orcCamp', 'No obedecen a nadie.', 'clanRoad2'),
    '11,5': site('Centinelas de la Forja', 'orcCamp', 'Vigilan la subida a la montaña.', 'clanRoad3'),
    '15,7': site('Guardia del puente', 'orcCamp', 'Nadie cruza sin permiso del Consejo.', 'clanRoad4')
  };
  return { w, h, locations: places, terrain };
}
function setChapterMap(chapter) {
  const map = chapter === 2 ? chapterTwoMap() : CHAPTER_ONE_MAP;
  W = map.w; H = map.h;
  document.querySelector('#map-dialog-title').textContent = chapter === 2 ? 'Tierras de los clanes' : 'Mapa de Cantoalba';
  for (const target of [locations, terrainOverrides]) for (const k of Object.keys(target)) delete target[k];
  Object.assign(locations, map.locations);
  Object.assign(terrainOverrides, map.terrain);
}
function homeBase() {
  if (state.chapter !== 2) return { x: 2, y: 4 };
  return state.flags.gateTaken ? { x: 6, y: 7 } : { x: 1, y: 7 };
}

// --- Combates del capítulo II ---
Object.assign(encounterFlags, { gate1: 'gateTaken', clanRoad1: 'clanRoad1', clanRoad2: 'clanRoad2', clanRoad3: 'clanRoad3', clanRoad4: 'clanRoad4' });
Object.assign(enemyGarrisons, {
  gate1: factionEncounter('orc', [['bonebreakers', 7], ['warArchers', 10], ['raiders', 16]]),
  clanRoad1: factionEncounter('orc', [['raiders', 12], ['warArchers', 4]]),
  clanRoad2: factionEncounter('orc', [['warArchers', 10], ['boarRiders', 2]]),
  clanRoad3: factionEncounter('orc', [['bonebreakers', 6], ['warArchers', 8]]),
  clanRoad4: factionEncounter('orc', [['bonebreakers', 8], ['boarRiders', 5], ['raiders', 16]])
});
Object.assign(rewards, {
  gate1: { gold: 500, text: 'La Puerta de Adentro es tuya. Los saqueadores y arqueros del clan esperan órdenes; entra en el castillo.' },
  clanRoad1: { gold: 150, text: 'El paso del sur queda libre. Ganas 150 de oro.' },
  clanRoad2: { gold: 180, text: 'Los cazadores se dispersan. Ganas 180 de oro.' },
  clanRoad3: { gold: 220, text: 'La subida a la Forja queda despejada. Ganas 220 de oro.' },
  clanRoad4: { gold: 300, text: 'La guardia del puente se retira. El puente sigue cerrado.' }
});

// --- Paso al capítulo II ---
// Expedición mínima: nadie llega sin posibilidad de tomar el primer castillo.
const MINIMUM = [['spearmen', ['spearmen', 'pikes'], 24], ['archers', ['archers', 'royalArchers'], 16], ['swordsmen', ['swordsmen', 'knights'], 8]];
function regroupExpedition() {
  let added = 0;
  for (const [id, family, minimum] of MINIMUM) {
    const have = family.reduce((sum, kind) => sum + (state.army[kind] || 0), 0);
    if (have < minimum) { state.army[id] = (state.army[id] || 0) + minimum - have; added += minimum - have; }
  }
  return added;
}
function startChapterTwo() {
  setChapterMap(2);
  const entry = { x: 1, y: 7 };
  Object.assign(state, {
    chapter: 2, screen: 'map', hero: { ...entry }, selected: { ...entry }, lastSafePosition: { ...entry },
    destination: null, asleep: false, battle: null,
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(), world: initialWorld(),
    clan: { morale: -1, stock: { clanRaiders: 0, clanArchers: 0 }, recruitDay: null, incident: null }
  });
  Object.assign(state.flags, { pendingEnding: false, gateTaken: false, clanRoad1: false, clanRoad2: false, clanRoad3: false, clanRoad4: false });
  // Cruza lo que se puede cargar; Cantoalba no envía nada más.
  state.resources = {
    gold: Math.min(1000, state.resources.gold), wood: Math.min(10, state.resources.wood),
    stone: Math.min(10, state.resources.stone), essence: Math.min(3, state.resources.essence)
  };
  for (const unit of clanUnits) state.army[unit.id] = 0;
  const added = regroupExpedition();
  state.move = maxMove();
  state.heroMagic = maxMagic();
  revealAround(entry.x, entry.y);
  revealAround(6, 7);
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderMap(); showScreen('map'); saveGame(true);
  playScene('clanArrival');
  if (added) notify(`Los rezagados de Cantoalba alcanzan a la expedición: ${added} soldados más.`);
}
function confirmCrossing() {
  if (window.confirm('¿Cruzar el paso y empezar el capítulo II? No podrás volver a Cantoalba. Guarda antes en una ranura si quieres conservar el capítulo I.')) startChapterTwo();
}
// Atajo desde la portada, con una expedición de ejemplo.
function startChapterTwoDirect() {
  Object.assign(state, createInitialState());
  state.campaignStarted = true;
  Object.assign(state.flags, { bastionReady: true, armyReady: true, towerOneTaken: true, towerTwoTaken: true, chapterComplete: true, trailFound: true });
  Object.assign(state.army, { spearmen: 30, archers: 20, swordsmen: 10 });
  Object.assign(state.heroStats, { level: 4, attack: 3, defense: 3 });
  state.resources.gold = 1000;
  startChapterTwo();
}

// --- La Puerta de Adentro: reclutas y mercado ---
const CLAN_GROWTH = { clanRaiders: 14, clanArchers: 9 };
const STRONGHOLD_INCOME = 600;
function takeStronghold() {
  state.clan.stock = { clanRaiders: 20, clanArchers: 12 };
}
function atStronghold() {
  return state.chapter === 2 && state.flags.gateTaken && key(state.hero.x, state.hero.y) === '6,7';
}
function renderStronghold() {
  document.querySelector('#stronghold-note').textContent =
    `Tienes ${state.resources.gold} de oro · +${STRONGHOLD_INCOME} al día. Moral de las tropas del clan: ${state.clan.morale < 0 ? `${state.clan.morale} (pueden perder el turno)` : state.clan.morale}.`;
  document.querySelector('#stronghold-list').replaceChildren(...clanUnits.map(unit => {
    const stock = state.clan.stock[unit.id] || 0;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'stronghold-unit';
    const text = document.createElement('span');
    text.textContent = `${unit.name} · ${unit.recruit.cost.gold} de oro · ${stock} disponibles (+${CLAN_GROWTH[unit.id]}/semana) · contigo: ${state.army[unit.id] || 0}`;
    button.append(unitSprite(unit.id), text);
    button.onclick = () => recruitClan(unit);
    return button;
  }));
}
function recruitClan(unit) {
  const max = Math.min(state.clan.stock[unit.id] || 0, affordableCount(unit.recruit.cost));
  const stats = unit.battle;
  let quantity = max;
  showCastleDetail({
    title: `Reclutar ${unit.name.toLowerCase()}`, art: unitSprite(unit.id), description: unit.role,
    facts: [['Precio', `${unit.recruit.cost.gold} de oro por unidad`], ['Ataque · defensa', `${stats.attack} · ${stats.defense}`],
      ['Daño', `${stats.damage[0]}–${stats.damage[1]}`], ['Vida · velocidad', `${stats.hp} · ${stats.speed}`]],
    action: 'Reclutar',
    reason: max < 1 ? (state.clan.stock[unit.id] ? 'No te alcanza el oro.' : 'No quedan reclutas hasta la semana que viene.') : '',
    controls: () => {
      if (max > 0) quantityControls(max, 'Cantidad', count => {
        quantity = count;
        document.querySelector('#castle-detail-action').textContent = `Reclutar ${count} · ${count * unit.recruit.cost.gold} oro`;
        return 'Se unen al ejército de Mara.';
      }, null, max);
    },
    confirm: () => {
      if (!atStronghold() || quantity < 1 || quantity > (state.clan.stock[unit.id] || 0) || !canAfford(scaledCost(unit.recruit.cost, quantity))) return;
      state.resources.gold -= quantity * unit.recruit.cost.gold;
      state.clan.stock[unit.id] -= quantity;
      state.army[unit.id] = (state.army[unit.id] || 0) + quantity;
      state.clan.recruitDay ??= state.day;
      renderMap(); renderStronghold(); saveGame(true);
    }
  });
}
function openStronghold() {
  if (!atStronghold()) return;
  renderStronghold();
  const dialog = document.querySelector('#stronghold-dialog');
  if (!dialog.open) dialog.showModal();
}

// --- El primer incidente de mando ---
// Ocurre siempre (canon): la elección es cómo lo vive Mara.
function maybeIncident() {
  const clan = state.clan;
  if (state.chapter !== 2 || !clan || clan.incident || clan.recruitDay == null || state.day <= clan.recruitDay) return;
  const dialog = document.querySelector('#incident-dialog');
  if (!dialog.open) dialog.showModal();
}
function resolveIncident(choice) {
  if (!state.clan || state.clan.incident) return;
  state.clan.incident = choice;
  state.clan.morale = 0;
  document.querySelector('#incident-dialog').close();
  renderMap(); saveGame(true);
  notify('Desde esa tarde las tropas del clan obedecen: su moral sube a 0.');
}
for (const button of document.querySelectorAll('[data-incident]')) button.addEventListener('click', () => resolveIncident(button.dataset.incident));
document.querySelector('#incident-dialog').addEventListener('cancel', event => event.preventDefault());
document.querySelector('#stronghold-market').addEventListener('click', () => openMarket());

// --- Objetivos del panel de misión ---
function chapterTwoGoals() {
  const clan = state.clan;
  return [
    { done: state.flags.gateTaken, text: 'Toma la Puerta de Adentro', next: 'Avanza por el camino y asalta el primer castillo.', target: '6,7' },
    { done: clan?.recruitDay != null, text: 'Recluta tropas del clan', next: 'Entra en la Puerta de Adentro y recluta.', target: '6,7' },
    { done: Boolean(clan?.incident), text: 'Hazte obedecer', next: 'Termina el día con tus nuevos reclutas.', target: '6,7' }
  ];
}

Object.assign(SCENES, {
  clanArrival: { title: 'Al otro lado del paso', lines: [
    ['Narración', 'No hay camino de vuelta con refuerzos. Lo que cruzó es todo lo que hay.'],
    ['Mara', 'Los clanes solo escuchan a quien ya ha ganado. Empezaremos por la puerta que tenemos delante.']
  ] },
  gate1: { title: 'La Puerta de Adentro', lines: [
    ['Guardia orco', 'Los humanos mandan en su lado de la montaña. Aquí no.'],
    ['Mara', 'Entonces habrá que enseñarlo.']
  ] }
});

function renderChapterTwoObjectives() {
  const goals = chapterTwoGoals(), pending = goals.find(goal => !goal.done);
  document.querySelector('.chapter-tag').textContent = '02';
  document.querySelector('#mission-name').textContent = 'La ley de los cuatro clanes';
  document.querySelector('#mission-copy').textContent = 'Sin refuerzos humanos. Los clanes solo escuchan a quien ya ha ganado: toma su primer castillo y hazte obedecer.';
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = document.createElement('div'), check = document.createElement('span'), text = document.createElement('span');
    row.className = `objective${goal.done ? ' done' : ''}`;
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    check.className = 'objective-check';
    text.textContent = goal.text;
    row.append(check, text);
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending?.next || 'Primer tramo completado. Los Corrales y la Forja llegan en la siguiente entrega.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending || !state.revealed.has(pending.target);
  locate.textContent = 'Mostrar destino en el mapa';
  locate.onclick = pending ? () => focusMissionTarget(pending.target) : null;
  document.querySelector('#optional-objective').replaceChildren();
}
