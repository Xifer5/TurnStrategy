// Capítulo II: el mapa de los clanes, sus castillos, el puente y el mando.
// Diseño completo en outputs/diseno-capitulo-02.md.

// --- Tropas del clan (claves propias para no confundirlas con los saqueadores enemigos) ---
const orcUnit = id => contentData.factions.orc.units.find(unit => unit.id === id);
const clanUnits = [['clanRaiders', 'raiders', 'Saqueadores del clan'], ['clanArchers', 'warArchers', 'Arqueros del clan'],
  ['clanBoars', 'boarRiders', 'Jinetes del clan'], ['clanBreakers', 'bonebreakers', 'Quebrantahuesos del clan'], ['clanRam', 'batteringRam', 'Ariete del clan']]
  .map(([id, source, name]) => ({ ...orcUnit(source), id, name, clan: true }));
// El ariete derriba una puerta mucho más deprisa que la infantería.
const ram = clanUnits.find(unit => unit.id === 'clanRam');
ram.battle = { ...ram.battle, abilities: ['breaker'] };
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
    '10,11': site('Los Corrales', 'stronghold', 'Llanura abierta y muchos jabalíes. Quien los tenga, se mueve deprisa.', 'corrals'),
    '12,2': site('La Forja', 'stronghold', 'Humo y martillos tras una puerta doble. De aquí salen las armas de los clanes.', 'forge'),
    '16,7': { name: 'Puente del Consejo', ...later('El Consejo solo recibe a quien haya vencido a los Corrales y a la Forja.') },
    '21,7': { name: 'Fortaleza del Consejo', ...later('El Consejo de los clanes. Su asalto llega en la siguiente entrega.') },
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
Object.assign(encounterFlags, { gate1: 'gateTaken', corrals: 'corralsTaken', forge: 'forgeTaken', clanRoad1: 'clanRoad1', clanRoad2: 'clanRoad2', clanRoad3: 'clanRoad3', clanRoad4: 'clanRoad4' });
Object.assign(enemyGarrisons, {
  gate1: factionEncounter('orc', [['bonebreakers', 7], ['warArchers', 10], ['raiders', 16]]),
  corrals: factionEncounter('orc', [['boarRiders', 8], ['raiders', 18], ['warArchers', 8]]),
  forge: factionEncounter('orc', [['bonebreakers', 11], ['warArchers', 12], ['raiders', 10]]),
  clanRoad1: factionEncounter('orc', [['raiders', 12], ['warArchers', 4]]),
  clanRoad2: factionEncounter('orc', [['warArchers', 10], ['boarRiders', 2]]),
  clanRoad3: factionEncounter('orc', [['bonebreakers', 6], ['warArchers', 8]]),
  clanRoad4: factionEncounter('orc', [['bonebreakers', 8], ['boarRiders', 5], ['raiders', 16]])
});
Object.assign(rewards, {
  gate1: { gold: 500, text: 'La Puerta de Adentro es tuya. Los saqueadores y arqueros del clan esperan órdenes; entra en el castillo.' },
  corrals: { gold: 600, text: 'Los Corrales son tuyos. Un jefe recuerda a alguien que compró monturas para un viaje muy largo.' },
  forge: { gold: 600, text: 'La Forja es tuya. En un yunque quedan grilletes finos, hechos para manos élficas.' },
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
    clan: { morale: -1, stock: {}, recruitDay: null, incident: null, orders: {}, takenDays: [], moraleDue: [], lastIncidentDay: 0 }
  });
  Object.assign(state.flags, { pendingEnding: false, gateTaken: false, corralsTaken: false, forgeTaken: false, clanRoad1: false, clanRoad2: false, clanRoad3: false, clanRoad4: false });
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

// --- Castillos de los clanes: reclutas y mercado ---
const CLAN_GROWTH = { clanRaiders: 14, clanArchers: 9, clanBoars: 3, clanBreakers: 6, clanRam: 1 };
const STRONGHOLDS = [
  { id: 'gate1', at: '6,7', flag: 'gateTaken', name: 'Puerta de Adentro', short: 'Puerta', income: 600, stock: { clanRaiders: 20, clanArchers: 12 } },
  { id: 'corrals', at: '10,11', flag: 'corralsTaken', name: 'Los Corrales', short: 'Corral', income: 500, stock: { clanBoars: 6 } },
  { id: 'forge', at: '12,2', flag: 'forgeTaken', name: 'La Forja', short: 'Forja', income: 500, stock: { clanBreakers: 10, clanRam: 1 } }
];
const ARMY_LIMIT = 8;
const takenStrongholds = () => STRONGHOLDS.filter(castle => state.flags[castle.flag]);
const strongholdIncome = () => takenStrongholds().reduce((sum, castle) => sum + castle.income, 0);
// Completa los datos que no tenían las partidas guardadas en el primer tramo.
function normalizeClan() {
  const clan = state.clan;
  clan.orders ??= {};
  clan.moraleDue ??= [];
  clan.takenDays ??= takenStrongholds().map(() => state.day);
  clan.lastIncidentDay ??= 0;
  return clan;
}
function takeStronghold(id) {
  const castle = STRONGHOLDS.find(entry => entry.id === id), clan = normalizeClan();
  for (const [unit, count] of Object.entries(castle.stock)) clan.stock[unit] = (clan.stock[unit] || 0) + count;
  clan.takenDays.push(state.day);
  revealAround(10, 11);
  revealAround(12, 2);
  if (state.flags.corralsTaken && state.flags.forgeTaken) {
    syncBridge();
    revealAround(16, 7);
    playScene('bridgeOpen');
  }
}
function growClanStock() {
  let grew = false;
  for (const castle of takenStrongholds()) for (const unit of Object.keys(castle.stock)) {
    state.clan.stock[unit] = (state.clan.stock[unit] || 0) + CLAN_GROWTH[unit];
    grew = true;
  }
  return grew;
}
// El puente solo se abre cuando los Corrales y la Forja han caído.
function syncBridge() {
  if (state.chapter !== 2 || !state.flags.corralsTaken || !state.flags.forgeTaken) return;
  terrainOverrides['16,7'] = 'road';
  locations['16,7'] = { name: 'Puente del Consejo', type: 'bridge', description: 'El Consejo ha bajado la cadena. El camino del este está abierto.' };
}
function strongholdHere() {
  if (state.chapter !== 2) return null;
  return takenStrongholds().find(castle => castle.at === key(state.hero.x, state.hero.y)) || null;
}
const atStronghold = () => Boolean(strongholdHere());
const armyGroups = () => armyUnits().filter(unit => (state.army[unit.id] || 0) > 0);
const moraleText = morale => morale < 0 ? `${morale} (pueden perder el turno)` : morale > 0 ? `+${morale} (pueden actuar dos veces)` : '0';
function renderStronghold() {
  const castle = strongholdHere(), clan = normalizeClan();
  if (!castle) return;
  const full = armyGroups().length >= ARMY_LIMIT;
  document.querySelector('#stronghold-title').textContent = castle.name;
  document.querySelector('#stronghold-note').textContent =
    `Tienes ${state.resources.gold} de oro · tus castillos dan +${strongholdIncome()} al día. Moral del clan: ${moraleText(clan.morale)}.`;
  const rows = clanUnits.filter(unit => unit.id in castle.stock).map(unit => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'stronghold-unit';
    const text = document.createElement('span');
    text.textContent = `${unit.name} · ${costText(unit.recruit.cost)} · ${clan.stock[unit.id] || 0} disponibles (+${CLAN_GROWTH[unit.id]}/semana) · contigo: ${state.army[unit.id] || 0}`;
    button.append(unitSprite(unit.id), text);
    button.onclick = () => recruitClan(unit);
    return button;
  });
  // Con los ocho huecos llenos hay que elegir quién se queda fuera.
  if (full) {
    const note = document.createElement('p');
    note.textContent = `Tu ejército ya tiene ${ARMY_LIMIT} grupos. Para sumar otro tipo de tropa, despide uno:`;
    rows.push(note, ...armyGroups().map(unit => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `Despedir ${state.army[unit.id]} ${unit.name.toLowerCase()}`;
      button.onclick = () => {
        if (!window.confirm(`¿Despedir ${state.army[unit.id]} ${unit.name.toLowerCase()}? No volverán.`)) return;
        state.army[unit.id] = 0;
        renderMap(); renderStronghold(); saveGame(true);
      };
      return button;
    }));
  }
  document.querySelector('#stronghold-list').replaceChildren(...rows);
}
function recruitClan(unit) {
  const max = Math.min(state.clan.stock[unit.id] || 0, affordableCount(unit.recruit.cost));
  const noRoom = !state.army[unit.id] && armyGroups().length >= ARMY_LIMIT;
  const stats = unit.battle;
  let quantity = max;
  showCastleDetail({
    title: `Reclutar ${unit.name.toLowerCase()}`, art: unitSprite(unit.id), description: unit.role,
    facts: [['Precio', `${costText(unit.recruit.cost)} por unidad`], ['Ataque · defensa', `${stats.attack} · ${stats.defense}`],
      ['Daño', `${stats.damage[0]}–${stats.damage[1]}`], ['Vida · velocidad', `${stats.hp} · ${stats.speed}`]],
    action: 'Reclutar',
    reason: noRoom ? `Tu ejército ya tiene ${ARMY_LIMIT} grupos.` : max < 1 ? (state.clan.stock[unit.id] ? 'No te alcanzan los recursos.' : 'No quedan reclutas hasta la semana que viene.') : '',
    controls: () => {
      if (max > 0 && !noRoom) quantityControls(max, 'Cantidad', count => {
        quantity = count;
        document.querySelector('#castle-detail-action').textContent = `Reclutar ${count} · ${costText(scaledCost(unit.recruit.cost, count))}`;
        return 'Se unen al ejército de Mara.';
      }, null, max);
    },
    confirm: () => {
      const cost = scaledCost(unit.recruit.cost, quantity);
      if (!atStronghold() || noRoom || quantity < 1 || quantity > (state.clan.stock[unit.id] || 0) || !canAfford(cost)) return;
      for (const [resource, value] of Object.entries(cost)) state.resources[resource] -= value;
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
// Lista de castillos del panel: en el capítulo II, los que ya son tuyos.
const cantoalbaSlot = document.querySelector('[data-castle]');
function renderCastleRoster() {
  const list = document.querySelector('#owned-castles');
  if (state.chapter !== 2) { list.replaceChildren(cantoalbaSlot); return; }
  list.replaceChildren(...takenStrongholds().map(castle => {
    const button = document.createElement('button'), art = document.createElement('span'), name = document.createElement('span');
    button.type = 'button';
    button.className = 'roster-slot';
    art.className = 'roster-portrait castle-portrait';
    name.className = 'roster-name';
    name.textContent = castle.short;
    button.append(art, name);
    button.onclick = () => strongholdHere() === castle ? openStronghold() : focusMissionTarget(castle.at);
    return button;
  }));
}

// --- Incidentes de mando ---
// El primero ocurre siempre (canon); en los siguientes se elige cómo manda Mara.
const SETTLE_COST = 300, SETTLE_DAYS = 3, MORALE_CAP = 2;
const COMMAND_CHOICES = [
  { id: 'punish', label: 'Castigar delante de todos · moral +1' },
  { id: 'settle', label: `Resolverlo · ${SETTLE_COST} de oro y el día · moral +1 en ${SETTLE_DAYS} días` }
];
const INCIDENTS = [
  { title: 'La primera orden', choices: [{ id: 'look', label: 'Apartar la mirada' }, { id: 'stay', label: 'Quedarse hasta el final' }], lines: [
    ['', 'Dos grupos del clan siguen a golpes por un saco de grano después de que Mara ordenara parar. El resto mira qué hará.'],
    ['Saqueador', 'Aquí manda quien se hace obedecer.'],
    ['Mara', 'El que ha levantado la mano después de mi orden. Al poste. Ahora.'],
    ['', 'El patio calla. Mara nota ese silencio, y que no le desagrada. Lo que siente es un gusto claro, y eso la asusta.']
  ] },
  { title: 'El desafío', choices: COMMAND_CHOICES, lines: [
    ['', 'Un jefe de clan se planta delante de la tropa formada y no baja la voz.'],
    ['Jefe', 'Mandas porque tienes humanos detrás. Sin ellos no eres nada.'],
    ['', 'Todos esperan. Mara ya sabe lo que sentiría si lo resolviera por las malas.']
  ] },
  { title: 'Dos clanes', choices: COMMAND_CHOICES, lines: [
    ['', 'Reclutas de dos castillos se pelean por las monturas. Ya hay sangre y los dos jefes miran hacia Mara.'],
    ['Jefa de los Corrales', 'Decide. Y que se note que has decidido tú.']
  ] }
];
// Número del incidente pendiente (1 a 3) o 0 si hoy no toca ninguno.
function dueIncident() {
  const clan = normalizeClan();
  if (state.day <= clan.lastIncidentDay) return 0;
  const after = n => clan.takenDays.length >= n && state.day > clan.takenDays[n - 1];
  if (!clan.incident) return (clan.recruitDay != null && state.day > clan.recruitDay) || after(2) ? 1 : 0;
  if (!clan.orders[2]) return after(2) ? 2 : 0;
  if (!clan.orders[3]) return after(3) ? 3 : 0;
  return 0;
}
let openIncident = 0;
function maybeIncident() {
  if (state.chapter !== 2 || !state.clan) return;
  const clan = normalizeClan();
  const due = clan.moraleDue.filter(day => day <= state.day);
  if (due.length) {
    clan.moraleDue = clan.moraleDue.filter(day => day > state.day);
    clan.morale = Math.min(MORALE_CAP, clan.morale + due.length);
    renderMap(); saveGame(true);
  }
  const number = dueIncident();
  const dialog = document.querySelector('#incident-dialog');
  if (!number || dialog.open) return;
  openIncident = number;
  const incident = INCIDENTS[number - 1];
  document.querySelector('#incident-title').textContent = incident.title;
  document.querySelector('#incident-lines').replaceChildren(...incident.lines.map(([who, text]) => {
    const line = document.createElement('p'), name = document.createElement('b');
    name.textContent = who ? `${who}: ` : '';
    line.append(name, document.createTextNode(text));
    return line;
  }));
  document.querySelector('#incident-choices').replaceChildren(...incident.choices.map(choice => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice.label;
    button.disabled = choice.id === 'settle' && state.resources.gold < SETTLE_COST;
    button.onclick = () => resolveIncident(choice.id);
    return button;
  }));
  dialog.showModal();
}
function resolveIncident(choice) {
  const number = openIncident || (state.clan && dueIncident());
  if (!number) return;
  const clan = state.clan;
  let message;
  if (number === 1) {
    clan.incident = choice;
    clan.morale = Math.min(MORALE_CAP, clan.morale + 1);
    message = 'Desde esa tarde las tropas del clan obedecen: su moral sube.';
  } else if (choice === 'settle') {
    if (state.resources.gold < SETTLE_COST) return;
    clan.orders[number] = choice;
    state.resources.gold -= SETTLE_COST;
    state.move = 0;
    clan.moraleDue.push(state.day + SETTLE_DAYS);
    message = 'Mara reparte, escucha y decide sin castigar. Se pierde el día; el respeto tardará un poco más.';
  } else {
    clan.orders[number] = 'punish';
    clan.morale = Math.min(MORALE_CAP, clan.morale + 1);
    message = 'La orden se cumple en el acto. Mara vuelve a sentir aquello, y esta vez lo reconoce antes.';
  }
  clan.lastIncidentDay = state.day;
  openIncident = 0;
  document.querySelector('#incident-dialog').close();
  renderMap(); saveGame(true);
  notify(message);
}
document.querySelector('#incident-dialog').addEventListener('cancel', event => event.preventDefault());
document.querySelector('#stronghold-market').addEventListener('click', () => openMarket());

// --- Objetivos del panel de misión ---
function chapterTwoGoals() {
  const clan = state.clan, flags = state.flags;
  return [
    { done: flags.gateTaken, text: 'Toma la Puerta de Adentro', next: 'Avanza por el camino y asalta el primer castillo.', target: '6,7' },
    { done: clan?.recruitDay != null, text: 'Recluta tropas del clan', next: 'Entra en la Puerta de Adentro y recluta.', target: '6,7' },
    { done: Boolean(clan?.incident), text: 'Hazte obedecer', next: 'Termina el día con tus nuevos reclutas.', target: '6,7' },
    { done: flags.corralsTaken, text: 'Toma los Corrales', next: 'Baja al sur y toma los Corrales. El orden con la Forja es libre.', target: '10,11' },
    { done: flags.forgeTaken, text: 'Toma la Forja', next: 'Sube al norte y toma la Forja. Lleva refuerzos: su puerta es doble.', target: '12,2' }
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
  ] },
  corrals: { title: 'Los Corrales', lines: [
    ['Jefa de los Corrales', 'En llanura no hay muro que te esconda, ni a ti ni a mí.'],
    ['Mara', 'Mejor. Así verán todos cómo acaba.']
  ] },
  forge: { title: 'La Forja', lines: [
    ['Maestro forjador', 'Esta puerta la hice yo. Dos hojas, y ninguna ha cedido nunca.'],
    ['Mara', 'Habrá que traer algo que no le hayas visto hacer.']
  ] },
  bridgeOpen: { title: 'El puente', lines: [
    ['Narración', 'Con dos castillos vencidos, el Consejo baja la cadena del puente. Ya no puede fingir que no la ha visto llegar.'],
    ['Mara', 'Ahora sí van a recibirnos.']
  ] }
});

function renderChapterTwoObjectives() {
  const goals = chapterTwoGoals(), pending = goals.find(goal => !goal.done);
  document.querySelector('.chapter-tag').textContent = '02';
  document.querySelector('#mission-name').textContent = 'La ley de los cuatro clanes';
  document.querySelector('#mission-copy').textContent = 'Sin refuerzos humanos. Los clanes solo escuchan a quien ya ha ganado: toma sus castillos y hazte obedecer.';
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = document.createElement('div'), check = document.createElement('span'), text = document.createElement('span');
    row.className = `objective${goal.done ? ' done' : ''}`;
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    check.className = 'objective-check';
    text.textContent = goal.text;
    row.append(check, text);
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending?.next || 'El puente está abierto. La Fortaleza del Consejo llega en la siguiente entrega.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending || !state.revealed.has(pending.target);
  locate.textContent = 'Mostrar destino en el mapa';
  locate.onclick = pending ? () => focusMissionTarget(pending.target) : null;
  document.querySelector('#optional-objective').replaceChildren();
}
