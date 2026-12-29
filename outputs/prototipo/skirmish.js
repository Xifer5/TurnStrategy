// Escaramuza: un mapa en el formato de mapa, sin historia. Etapa 2 del editor.
// Se juega como «capítulo 0». El rival está en rival.js.
const SKIRMISH_TIERS = {
  humano: ['spearmen', 'archers', 'swordsmen', 'knights', 'griffins'],
  orco: ['clanRaiders', 'clanArchers', 'clanBreakers', 'clanBoars', 'clanRoc'],
  elfo: ['elfScouts', 'elfArchers', 'elfGuards', 'elfStags', 'elfDragon']
};
// Cuántas unidades de cada nivel tiene una guarnición según su fuerza.
const SKIRMISH_STRENGTH = { debil: [10, 6], media: [16, 10, 6], fuerte: [28, 18, 14, 4], 'muy-fuerte': [40, 28, 20, 8, 2] };
const SKIRMISH_REWARD = { debil: 200, media: 350, fuerte: 600, 'muy-fuerte': 900 };
const HUMAN_CITY = { catalog: buildingData, units: recruitData, evolutions: evolveData, hall: 'townHall', fort: 'fort', training: 'training', look: 'human' };
const SKIRMISH_FACTIONS = {
  humano: { city: HUMAN_CITY, art: 'art/mapa/castillo-humano.webp', built: ['townHall', 'fort', 'barracks'], stock: { spearmen: 12, swordsmen: 8 }, army: { spearmen: 40, archers: 25, swordsmen: 12 } },
  orco: { art: 'art/orc/castillo-puerta.webp', built: ['orcHall', 'orcFort', 'raiderCamp', 'warHunt', 'market'], stock: { clanRaiders: 14, clanArchers: 9 }, army: { clanRaiders: 40, clanArchers: 24, clanBreakers: 10 } },
  elfo: { city: ELF_CITY, art: 'art/mapa/castillo-elfo.webp', built: ['elfHall', 'elfFort', 'scoutLodge', 'bowGrove', 'market'], stock: { elfScouts: 14, elfArchers: 8 }, army: { elfScouts: 40, elfArchers: 24, elfGuards: 10 } }
};
const skirmish = () => state.skirmish;
const skirmishPlayer = () => skirmish().map.jugadores[0];

function skirmishCastles() {
  return skirmish().map.piezas.filter(piece => piece.tipo === 'castillo').map(piece => {
    const at = piece.en.join(','), faction = SKIRMISH_FACTIONS[piece.faccion], name = piece.nombre || 'Castillo';
    return { id: `c:${at}`, at, flag: `sk_c_${at}`, name, short: name.split(' ').pop(), art: faction.art, city: faction.city, faction: piece.faccion, strength: piece.fuerza || (piece.dueno ? 'fuerte' : 'media'), initialOwner: piece.dueno || null };
  });
}
const skirmishOwner = castle => skirmish().owners[castle.id];
// Los castillos que hay que quitarle al rival: los suyos ahora y los que tenía al empezar.
const skirmishTargets = () => skirmishCastles().filter(castle => skirmishOwner(castle) === rival().id || (castle.initialOwner && castle.initialOwner !== skirmishPlayer().id));
const skirmishWon = () => skirmishCastles().every(castle => skirmishOwner(castle) !== rival().id);

function strengthGarrison(faction, strength) {
  const counts = SKIRMISH_STRENGTH[strength], ids = SKIRMISH_TIERS[faction].slice(0, counts.length);
  const troops = skirmishTroops(Object.fromEntries(ids.map((id, index) => [id, counts[index]])));
  return { avatar: troops[0].kind, troops };
}
// Da de alta las guarniciones del mapa. Se repite al cargar una partida: es lo mismo cada vez.
function registerSkirmish() {
  nameRival();
  const add = (id, flag, faction, strength, layout, text) => {
    enemyGarrisons[id] = strengthGarrison(faction, strength);
    encounterFlags[id] = flag;
    rewards[id] = { gold: SKIRMISH_REWARD[strength], text: `${text} Ganas ${SKIRMISH_REWARD[strength]} de oro.` };
    CombatRules.addScenario(id, layout);
  };
  CombatRules.addScenario('rival', 'orcScouts');
  for (const castle of skirmishCastles()) {
    CLAN_PREBUILT[castle.id] = SKIRMISH_FACTIONS[castle.faction].built;
    CLAN_START_STOCK[castle.id] = SKIRMISH_FACTIONS[castle.faction].stock;
    add(castle.id, castle.flag, castle.faction, castle.strength, ['debil', 'media'].includes(castle.strength) ? 'towerOne' : 'gate1', `${castle.name} es tuyo.`);
  }
  for (const piece of skirmish().map.piezas) if (piece.tipo === 'guardian') {
    const at = piece.en.join(',');
    add(`g:${at}`, `sk_g_${at}`, piece.faccion, piece.fuerza, ['debil', 'media'].includes(piece.fuerza) ? 'quarryBandits' : 'orcScouts', 'El camino queda libre.');
  }
}
function skirmishMap() {
  registerSkirmish();
  const map = MapFormat.read(skirmish().map);
  for (const castle of skirmishCastles()) {
    const mine = castle.initialOwner === skirmishPlayer().id;
    map.locations[castle.at] = { name: castle.name, type: 'stronghold', art: castle.art, description: mine ? 'Tu castillo de partida.' : castle.initialOwner ? 'El castillo del enemigo.' : 'Un castillo sin señor. Quien lo tome, se lo queda.', guard: castle.id };
  }
  for (const piece of skirmish().map.piezas) if (piece.tipo === 'guardian') map.locations[piece.en.join(',')].guard = `g:${piece.en.join(',')}`;
  return map;
}
function skirmishTitle(scenario) {
  if (scenario === 'rival') return ['CAMPO ABIERTO', BOSSES.rival.name];
  if (!/^[cg]:/.test(scenario) || !skirmish()) return null;
  return [scenario.startsWith('c:') ? 'ASEDIO' : 'ENCUENTRO', locations[scenario.slice(2)]?.name || 'Combate'];
}

// Con «test» es una prueba desde el editor: no se guarda nada.
function startSkirmish(data, { test = false } = {}) {
  const { errors } = MapFormat.check(data);
  if (errors.length) { notify(`Ese mapa no se puede jugar. ${errors[0]}`); return false; }
  const map = JSON.parse(JSON.stringify(data));
  Object.assign(state, createInitialState(), { chapter: 0, campaignStarted: true, skirmish: { map, owners: {}, test }, clan: { cities: {}, morale: 0 } });
  setChapterMap(0);
  const player = skirmishPlayer(), [x, y] = player.heroeEn;
  Object.assign(state, { hero: { x, y }, selected: { x, y }, lastSafePosition: { x, y } });
  state.resources = { gold: 2000, wood: 10, stone: 10, essence: 2 };
  for (const kind of Object.keys(state.army)) state.army[kind] = 0;
  Object.assign(state.army, SKIRMISH_FACTIONS[player.faccion].army);
  for (const castle of skirmishCastles()) {
    state.skirmish.owners[castle.id] = castle.initialOwner;
    if (castle.initialOwner === player.id) { state.flags[castle.flag] = true; takeStronghold(castle.id); }
  }
  setupRival();
  lastCityWork = null;
  revealAround(x, y);
  state.visited.add(key(x, y));
  mapCamera.mode = 'near'; centerMapAt(x, y);
  renderMap(); showScreen('map'); saveGame(true);
  return true;
}
// Sin ejército no se pierde la partida: queda una escolta para volver a empezar.
function regroupSkirmish() {
  state.army[{ humano: 'spearmen', orco: 'clanRaiders', elfo: 'elfScouts' }[skirmishPlayer().faccion]] = 8;
}
// Vuelve a su primer castillo; sin ninguno, al punto de partida.
const skirmishHome = () => {
  const own = takenStrongholds()[0], [x, y] = own ? own.at.split(',').map(Number) : skirmishPlayer().heroeEn;
  return { x, y };
};

function renderSkirmishObjectives() {
  const targets = skirmishTargets(), pending = targets.find(castle => skirmishOwner(castle) !== skirmishPlayer().id);
  document.querySelector('.chapter-tag').textContent = '⚔';
  document.querySelector('#mission-name').textContent = skirmish().map.nombre;
  document.querySelector('#mission-copy').textContent = `Quítale a ${BOSSES.rival.name} todos sus castillos. No pierdas los tuyos.`;
  document.querySelector('#objective-list').replaceChildren(...targets.map(castle => {
    const done = skirmishOwner(castle) === skirmishPlayer().id, row = el('div', `objective${done ? ' done' : ''}`);
    row.setAttribute('aria-label', `${done ? 'Completado' : 'Pendiente'}: tomar ${castle.name}`);
    row.append(el('span', 'objective-check'), el('span', '', `Toma ${castle.name}`));
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending ? `Refuerza tu ejército y avanza hacia ${pending.name}.` : 'Has ganado la escaramuza.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending;
  locate.textContent = 'Mostrar destino en el mapa';
  locate.onclick = pending ? () => focusMissionTarget(pending.at) : null;
  document.querySelector('#optional-objective').replaceChildren(el('span', '', 'CASTILLOS'), el('p', '', `${takenStrongholds().length} de ${skirmishCastles().length} son tuyos.`));
}
function openSkirmishEnding() {
  if (state.skirmish.over === 'lost') { state.flags.pendingEnding = false; openSkirmishDefeat(); return; }
  if (!skirmishWon()) return;
  state.flags.pendingEnding = false;
  saveGame(true);
  dialogOf('Victoria', el('p', '', `Has ganado «${skirmish().map.nombre}» en ${state.day} días.`),
    choiceButton('Volver al menú principal', 'sheet-main', () => { closeChamber(); showOpeningScreen(); }),
    choiceButton('Seguir en el mapa', 'choice-again', closeChamber));
}
document.querySelector('#start-skirmish').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('La escaramuza reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  setTitleOpen(false);
  startSkirmish(SKIRMISH_ONE_DATA);
});
