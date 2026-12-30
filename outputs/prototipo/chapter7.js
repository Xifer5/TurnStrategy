// Capítulo VII: los castillos que quedaron. Diseño en outputs/diseno-capitulo-07.md.
// Un solo mapa: arriba la superficie, con dos castillos aliados; abajo, los dominios demoníacos.
// Mara manda el castillo que elijas; Fujur, el otro.

const seven = () => state.clan.seven;
const FUJUR = {
  name: 'Fujur', cost: 0, escort: {}, attack: 5, defense: 5, magic: 0, power: 1, schools: {}, morale: 2, sprite: 'knights',
  title: 'Enviado del rey', trait: ['Guerrero', 'No sabe magia. Pega fuerte, aguanta mucho y sube la moral de sus tropas. Si cae, vuelve a su castillo a rehacerse.']
};
const SEVEN_ROCK_ROW = 4;

// --- Los dos castillos ---
const SEVEN_CASTLES = [
  { id: 'sevenHuman', at: '3,1', flag: 'sevenHumanOwned', name: 'Castillo de la Alianza', short: 'Alianza', art: 'art/mapa/castillo-humano.webp', culture: 'human' },
  { id: 'sevenElf', at: '16,1', flag: 'sevenElfOwned', name: 'Castillo del Dosel', short: 'Dosel', art: 'art/mapa/castillo-elfo.webp', culture: 'elf' }
];
// Las fortalezas demoníacas, una vez tomadas, sirven al pueblo de quien las conquistó.
const sevenFort = (id, at, flag, name, short, art) => ({
  id, at, flag, name, short, art,
  get culture() { return state.clan?.seven?.forts?.[id] || 'human'; }
});
const SEVEN_FORTS = [
  sevenFort('ember', '3,9', 'emberTaken', 'Fortaleza de la Brasa', 'Brasa', 'art/mapa/castillo-humano.webp'),
  sevenFort('chains', '16,9', 'chainsTaken', 'Fortaleza de los Grilletes', 'Grilletes', 'art/mapa/castillo-humano.webp'),
  sevenFort('sunken', '9,11', 'relicTaken', 'Fortaleza Hundida', 'Hundida', 'art/mapa/castillo-humano.webp')
];
const SEVEN_FORT_CITY = {
  human: { built: ['townHall', 'fort', 'barracks', 'gallery'], stock: { spearmen: 14, archers: 10, swordsmen: 6 } },
  elf: { built: ['elfHall', 'elfFort', 'scoutLodge', 'bowGrove', 'oakGuard'], stock: { elfScouts: 14, elfArchers: 10, elfGuards: 5 } }
};
for (const fort of SEVEN_FORTS) { CLAN_PREBUILT[fort.id] = SEVEN_FORT_CITY.human.built; CLAN_START_STOCK[fort.id] = SEVEN_FORT_CITY.human.stock; }
function claimSevenFort(id) {
  const command = seven()?.command;
  if (!command || !SEVEN_FORTS.some(fort => fort.id === id)) return;
  const people = isLieutenant() ? otherCommand(command) : command;
  (seven().forts ||= {})[id] = people;
  CLAN_PREBUILT[id] = SEVEN_FORT_CITY[people].built;
  CLAN_START_STOCK[id] = SEVEN_FORT_CITY[people].stock;
}
const SEVEN_COMMANDS = {
  human: {
    castle: SEVEN_CASTLES[0], label: 'Mara manda el castillo humano', gain: 'Lanceros, arqueros, espadachines y caballeros. Fujur conduce a los elfos.',
    army: { spearmen: 40, archers: 28, swordsmen: 18, knights: 8 }
  },
  elf: {
    castle: SEVEN_CASTLES[1], label: 'Mara manda el castillo élfico', gain: 'Exploradores, arqueros, guardianes y jinetes ciervo. Fujur conduce a los humanos.',
    army: { elfScouts: 40, elfArchers: 28, elfGuards: 16, elfStags: 7 }
  }
};
Object.assign(CLAN_PREBUILT, {
  sevenHuman: ['townHall', 'fort', 'barracks', 'gallery', 'stables', 'market'],
  sevenElf: ['elfHall', 'elfFort', 'scoutLodge', 'bowGrove', 'oakGuard', 'stagGlade', 'market']
});
Object.assign(CLAN_START_STOCK, {
  sevenHuman: { spearmen: 30, archers: 20, swordsmen: 14, knights: 6 },
  sevenElf: { elfScouts: 30, elfArchers: 18, elfGuards: 12, elfStags: 5 }
});
const otherCommand = id => id === 'human' ? 'elf' : 'human';
// El castillo del héroe que se está moviendo: el suyo, para volver si cae.
function sevenHome() {
  const command = seven()?.command;
  if (!command) return { x: 9, y: 2 };
  const [x, y] = SEVEN_COMMANDS[isLieutenant() ? otherCommand(command) : command].castle.at.split(',').map(Number);
  return { x, y };
}

// --- Demonios. Dibujos en art/demonios (work/make-demon-paint.py). ---
const DEMONS = {
  demonImp: ['Diablillos de brasa', 'diablillo', { hp: 8, attack: 6, defense: 4, damage: [2, 4], speed: 5, shots: 14 }],
  demonBrute: ['Brutos del pozo', 'bruto', { hp: 32, attack: 10, defense: 10, damage: [5, 8], speed: 4 }],
  demonHound: ['Sabuesos', 'sabueso', { hp: 16, attack: 9, defense: 6, damage: [3, 5], speed: 8 }],
  demonWing: ['Alados', 'alado', { hp: 40, attack: 11, defense: 9, damage: [7, 10], speed: 8, abilities: ['flying'] }],
  demonGeneral: ['General de segundo rango', 'general', { hp: 320, attack: 14, defense: 13, damage: [22, 30], speed: 5 }]
};
for (const [kind, [name, art]] of Object.entries(DEMONS)) { spriteArt[kind] = `art/demonios/${art}.webp`; unitNameById.set(kind, name); }
const demonTroops = list => ({ avatar: list[0][0], troops: list.map(([kind, count]) => ({ kind, name: DEMONS[kind][0], count, ...DEMONS[kind][2] })) });

Object.assign(enemyGarrisons, {
  rift: demonTroops([['demonImp', 30], ['demonHound', 14]]),
  emberRoad: demonTroops([['demonHound', 20], ['demonBrute', 8]]),
  chainRoad: demonTroops([['demonImp', 40], ['demonWing', 5]]),
  ember: demonTroops([['demonBrute', 21], ['demonImp', 50], ['demonHound', 23], ['demonWing', 6]]),
  chains: demonTroops([['demonBrute', 25], ['demonImp', 56], ['demonWing', 10]]),
  sunken: demonTroops([['demonBrute', 26], ['demonImp', 50], ['demonHound', 23], ['demonWing', 10], ['demonGeneral', 1]])
});
Object.assign(encounterFlags, { rift: 'riftOpen', emberRoad: 'emberRoad', chainRoad: 'chainRoad', ember: 'emberTaken', chains: 'chainsTaken', sunken: 'relicTaken' });
Object.assign(rewards, {
  rift: { gold: 500, text: 'La grieta queda abierta. Debajo hay un cielo de piedra.' },
  emberRoad: { gold: 500, text: 'El camino de la Brasa queda libre.' },
  chainRoad: { gold: 500, text: 'El camino de los Grilletes queda libre.' },
  ember: { gold: 1500, essence: 2, text: 'La Fortaleza de la Brasa ha caído. En su sala de órdenes quedan tablillas.' },
  chains: { gold: 1500, essence: 2, text: 'La Fortaleza de los Grilletes ha caído. Los cuarteles están vacíos desde hace mucho.' },
  sunken: { gold: 2500, text: 'El general cae. La tercera reliquia está en la sala de abajo.' }
});
for (const id of ['rift', 'emberRoad', 'chainRoad']) CombatRules.addScenario(id, 'orcScouts');
CombatRules.addScenario('ember', 'gate1');
CombatRules.addScenario('chains', 'towerTwo');
CombatRules.addScenario('sunken', 'lookout');
Object.assign(BOSSES, {
  ember: { name: 'Capataz de la Brasa', attack: 1, defense: 0, fast: ['demonHound'], haste: 1, trait: 'Sus sabuesos avanzan una casilla más.' },
  chains: { name: 'Carcelera de los Grilletes', attack: 0, defense: 2, gateHp: 1, trait: 'Sus tropas resisten más y la puerta aguanta un golpe extra.' },
  sunken: { name: 'General de segundo rango', attack: 2, defense: 2, morale: 1, trait: 'Moral alta. Lo que le dejaron, lo defiende.' }
});

const sevenBlocked = scenario => {
  if (state.chapter !== 7) return '';
  if (!seven().command) return 'Antes hay que repartir los dos castillos.';
  if (scenario === 'sunken' && !(state.flags.emberTaken && state.flags.chainsTaken)) return 'La Fortaleza Hundida está sellada mientras las otras dos sigan en pie.';
  return '';
};

// --- Mapa ---
function chapterSevenMap() {
  for (const name of [BOSSES.ember.name, BOSSES.chains.name, BOSSES.sunken.name]) PORTRAITS[name] ||= initialPortrait(name[0], '#6e2016');
  const w = 20, h = 13, terrain = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) terrain[key(x, y)] = 'plains';
  const box = (kind, x0, y0, x1, y1) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) terrain[key(x, y)] = kind;
  };
  // Superficie.
  [[6,3,7,3],[11,0,13,0]].forEach(a => box('forest', ...a));
  [[0,0,0,3],[19,0,19,3]].forEach(a => box('hill', ...a));
  box('mountain', 0, SEVEN_ROCK_ROW, 19, SEVEN_ROCK_ROW);
  // Abajo: roca, lava (agua) y calzadas.
  [[0,5,0,12],[19,5,19,12],[5,6,6,6],[13,6,14,6],[6,10,7,12],[12,10,13,12]].forEach(a => box('mountain', ...a));
  [[1,11,4,12],[15,11,18,12]].forEach(a => box('water', ...a));
  [[3,2,16,2],[9,3,9,10],[3,8,16,8],[3,9,3,9],[16,9,16,9]].forEach(a => box('road', ...a));
  terrain['9,4'] = 'road';
  const fortress = (name, at, guard, description) => ({ [at]: { ...site(name, 'tower', description, guard), art: 'art/demonios/fortaleza.webp' } });
  const places = {
    ...Object.fromEntries(SEVEN_CASTLES.map(castle => [castle.at, { ...site(castle.name, 'stronghold', 'Un castillo aliado junto al acceso. Recluta antes de bajar.'), art: castle.art }])),
    '9,4': site('La grieta', 'orcCamp', 'El único paso hacia abajo. Algo lo vigila.', 'rift'),
    '6,8': site('Guardia de la calzada oeste', 'orcCamp', 'Sabuesos sueltos en el camino.', 'emberRoad'),
    '12,8': site('Guardia de la calzada este', 'orcCamp', 'Alados sobre el camino.', 'chainRoad'),
    ...fortress('Fortaleza de la Brasa', '3,9', 'ember', 'Arde por dentro sin consumirse.'),
    ...fortress('Fortaleza de los Grilletes', '16,9', 'chains', 'De sus murallas cuelgan cadenas vacías.'),
    ...fortress('Fortaleza Hundida', '9,11', 'sunken', 'La más honda. Sellada mientras las otras dos sigan en pie.'),
    '6,1': site('Mina de la frontera', 'gold', 'La Alianza la abandonó hace poco.'),
    '1,3': site('Aserradero', 'wood', 'Todavía huele a resina.'),
    '18,3': site('Cantera vieja', 'stone', 'Piedra de las primeras murallas.'),
    '13,3': site('Manantial', 'essence', 'El último antes de bajar.'),
    '9,0': { name: 'Carro de la corona', type: 'chest', gold: 1500, description: 'Lo último que pudo enviar la corte.' },
    '1,6': { name: 'Botín abandonado', type: 'chest', gold: 1200, description: 'Nadie volvió a por él.' },
    '18,6': { name: 'Arca de hueso', type: 'chest', gold: 1200, description: 'Cerrada con un sello que no conoces.' },
    '10,6': site('Grieta de esencia', 'essence', 'La esencia mana caliente de la roca.')
  };
  return { w, h, locations: places, terrain };
}

// --- Escenas ---
Object.assign(SCENES, {
  c7Meet: { title: 'Dos mandos y una misión', lines: [
    ['', 'En la boca de la grieta hay dos castillos, uno de piedra y otro de madera viva. Entre ambos espera un hombre joven que no lleva ni un libro.'],
    ['Fujur', 'Tú eres la del anillo. Yo llevo desde el primer día buscando esto. Me alegro de no tener que hacerlo solo.'],
    ['Mara', '¿Sabes qué hay abajo?'],
    ['Fujur', 'Demonios. Y algo que el rey necesita. Con eso me basta para empezar.'],
    ['', 'Mientras habla, un soldado cojea al pasar. Fujur lo ve antes que ella y le acerca su propio banco sin interrumpirse.'],
    ['Fujur', 'Hay dos castillos y somos dos. Tú eliges. A mí dame gente y un sitio donde ponerme delante.']
  ] },
  rift: { title: 'El descenso', lines: [
    ['', 'La Alianza no ha visto un demonio desde la Tercera Gran Guerra. Mara solo los conoce por textos, y ninguno decía que olieran a fragua.']
  ] },
  c7Below: { title: 'Lo que había en los libros', lines: [
    ['', 'Debajo hay calzadas, fortalezas y ríos de fuego. No es una madriguera. Es un reino.'],
    ['Mara', 'Los archivos lo llaman «dominios». Creí que era una manera de hablar.'],
    ['Fujur', 'Grande o pequeño, se entra por el mismo sitio.'],
    ['', 'Un explorador vuelve herido. El demonio que lo persigue llega hasta una piedra tallada, intenta cruzar y se detiene con un grito. El explorador ya está al otro lado.'],
    ['Mara', 'Algo de lo que hicieron los antiguos todavía los retiene. Nosotros podemos entrar. Ellos no pueden salir.']
  ] },
  c7Orders: { title: 'Las tablillas de la Brasa', lines: [
    ['', 'Órdenes grabadas en pizarra, apiladas por años. Las de abajo están gastadas. Mara reconoce la forma de las fechas y tiene que contarlas dos veces.'],
    ['Mara', 'Llevan siglos preparando algo. El mismo sello en todas.'],
    ['Fujur', '¿Preparando qué?'],
    ['Mara', 'No lo dicen. Solo dicen que falta poco.']
  ] },
  c7Musters: { title: 'Los cuarteles vacíos', lines: [
    ['', 'Hay sitio para un ejército veinte veces mayor que el que han vencido. Las listas de tropa siguen colgadas, con casi todos los nombres tachados.'],
    ['Mara', 'No han muerto. Los tachados pone que han partido.'],
    ['Fujur', 'Mejor para nosotros.'],
    ['Mara', '¿Partido adónde?']
  ] },
  sunken: { title: 'La Fortaleza Hundida', lines: [
    ['', 'Solo queda un estandarte en pie, y no es el del que manda aquí abajo. Es el de alguien que se quedó.'],
    ['General de segundo rango', 'Llegáis tarde a casi todo. A esto, no. Venid a cogerlo.']
  ] },
  c7Relic: { title: 'La tercera reliquia', lines: [
    ['Fujur', 'Tres. Ya tenemos las tres.'],
    ['', 'Levanta la reliquia. Detrás de él, la noticia empieza a pasar de soldado en soldado.'],
    ['Mara', '¿Por qué estaba aquí?'],
    ['Fujur', 'Porque todavía no habíamos llegado a buscarla.'],
    ['Mara', 'No. ¿Por qué se la dejaron a él? Si el demonio se llevó su ejército, podía llevársela también.'],
    ['Fujur', 'Podemos preguntárselo cuando el rey esté a salvo.']
  ] },
  c7Doubt: { title: 'Primero el rey', lines: [
    ['', 'Otra vez una victoria que parecía explicarlo todo. Otra vez una fuerza que se había marchado antes de que llegaran.'],
    ['Mara', 'En territorio orco llamé grandeza a no saber contra quién estaba luchando. Aquí, al menos, sé que falta algo. ¿Basta con notarlo?'],
    ['', 'Podía pedir que buscaran más: cada orden, cada pasadizo, cada explicación. Pero no sabía cuánto tiempo le quedaba al rey.'],
    ['Mara', 'Primero el rey. Las preguntas las guardo. No quiero descubrir después que elegí mal, pero tengo que elegir ahora.']
  ] }
});

// --- Llegada ---
function startChapterSeven() {
  if (isLieutenant()) swapHeroes();
  returnBenchItems();
  setChapterMap(7);
  const entry = { x: 9, y: 2 };
  Object.assign(state, {
    chapter: 7, screen: 'map', leader: 'mara', bench: null, hero: { ...entry }, selected: { ...entry }, lastSafePosition: { ...entry },
    destination: null, asleep: false, battle: null, lastBuildDay: {},
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(), world: initialWorld()
  });
  for (const castle of SEVEN_CASTLES) { delete state.clan.cities?.[castle.id]; delete state.garrisons[castle.id]; state.flags[castle.flag] = false; }
  for (const fort of SEVEN_FORTS) { delete state.clan.cities?.[fort.id]; delete state.garrisons[fort.id]; }
  state.clan.cities ||= {};
  Object.assign(state.clan, { chief: null, takenDays: [], seven: { day: state.day, command: null, letters: 0 } });
  Object.assign(state.flags, { pendingEnding: false, riftOpen: false, emberRoad: false, chainRoad: false, emberTaken: false, chainsTaken: false, relicTaken: false, chapterSevenDone: false });
  for (const id of ['c7Meet', 'rift', 'c7Below', 'c7Orders', 'c7Musters', 'sunken', 'c7Relic', 'c7Doubt']) state.flags[`scene_${id}`] = false;
  for (const unit of armyUnits()) state.army[unit.id] = 0;
  // Sin reparto no hay marcha.
  state.move = 0;
  state.heroMagic = maxMagic();
  for (let y = 0; y < SEVEN_ROCK_ROW; y++) for (let x = 0; x < W; x++) state.revealed.add(key(x, y));
  state.revealed.add('9,4');
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderMap(); showScreen('map'); saveGame(true);
  openCommandChoice();
  playScene('c7Meet');
}
function openCommandChoice() {
  if (state.chapter !== 7 || seven().command) return;
  dialogOf('Repartir los castillos', el('p', '', 'Mara manda uno y Fujur el otro. Cada héroe recluta en el suyo; si se juntan, pueden pasarse tropas. Fujur no sabe magia.'),
    ...Object.entries(SEVEN_COMMANDS).map(([id, command]) => {
      const card = el('div', 'study-card'), buttons = el('div', 'study-actions');
      buttons.append(choiceButton('Elegir', 'sheet-main', () => chooseCommand(id)));
      card.append(el('h3', '', command.label), el('p', '', command.gain), buttons);
      return card;
    }));
}
function chooseCommand(id) {
  if (state.chapter !== 7 || seven().command || !SEVEN_COMMANDS[id]) return false;
  const mine = SEVEN_COMMANDS[id], theirs = SEVEN_COMMANDS[otherCommand(id)];
  seven().command = id;
  for (const castle of SEVEN_CASTLES) { state.flags[castle.flag] = true; takeStronghold(castle.id); }
  const spot = castle => { const [x, y] = castle.at.split(',').map(Number); return { x, y }; };
  const empty = Object.fromEntries(armyUnits().map(unit => [unit.id, 0]));
  Object.assign(state, { hero: spot(mine.castle), selected: spot(mine.castle), lastSafePosition: spot(mine.castle), army: { ...empty, ...mine.army }, move: maxMove() });
  state.bench = { hero: spot(theirs.castle), army: { ...empty, ...theirs.army }, move: MAX_MOVE, asleep: false, destination: null, lastSafePosition: spot(theirs.castle), equipment: emptyEquipment() };
  closeChamber();
  centerMapAt(state.hero.x, state.hero.y);
  renderResources(); renderMap(); saveGame(true);
  notify('Fujur toma el otro castillo.');
  return true;
}
function startChapterSevenDirect() {
  startChapterSixDirect();
  sceneQueue.length = 0;
  document.querySelector('#scene-dialog').close();
  Object.assign(state.flags, { lakeDark: true, sierraDark: true, mirrorTaken: true, hydroBeaten: true, chapterSixDone: true });
  state.clan.six.fate = 'counselor';
  Object.assign(state.heroStats, { level: Math.max(7, state.heroStats.level), attack: Math.max(4, state.heroStats.attack), defense: Math.max(4, state.heroStats.defense) });
  state.resources = { gold: 8000, wood: 24, stone: 24, essence: 6 };
  startChapterSeven();
}
function confirmDescent() {
  if (!window.confirm('¿Empezar el capítulo VII? Guarda antes en una ranura si quieres conservar el capítulo VI.')) return;
  closeChamber();
  state.resources.gold += 3000;
  startChapterSeven();
}

// --- Cada semana, noticias del rey. ---
const SEVEN_LETTERS = [
  'Mirlo del consejero: el rey sigue en estasis. Los sanadores aguantan.',
  'Mirlo del consejero: ya son dos los sanadores que no se levantan.',
  'Mirlo de tu maestro: solo pregunta si has comido. La letra le tiembla.',
  'Mirlo del consejero: el camino de vuelta es largo. No lo olvides.'
];
function sevenDay(events) {
  const week = Math.floor((state.day - seven().day) / 7);
  while (seven().letters < Math.min(week, SEVEN_LETTERS.length)) events.lines.push(SEVEN_LETTERS[seven().letters++]);
}

// Lo que se descubre al volver al mapa tras un combate.
function afterSevenBattle(scenario) {
  if (scenario === 'ember' || scenario === 'chains' || scenario === 'rift' || scenario === 'sunken') state.flags.pendingEnding = true;
}
function openSevenFindings() {
  state.flags.pendingEnding = false;
  // El resumen queda debajo: las escenas se abren encima y se leen antes.
  if (state.flags.relicTaken) openSevenEnding();
  if (state.flags.riftOpen) playScene('c7Below');
  if (state.flags.emberTaken) playScene('c7Orders');
  if (state.flags.chainsTaken) playScene('c7Musters');
  if (state.flags.relicTaken) { playScene('c7Relic'); playScene('c7Doubt'); }
  saveGame(true);
}
function openSevenEnding() {
  if (!state.flags.relicTaken) return;
  if (!state.flags.chapterSevenDone) { state.flags.chapterSevenDone = true; saveGame(true); renderMap(); }
  const list = el('ul');
  list.append(...[
    'Las tres reliquias están al alcance de la expedición. La tercera la lleva Fujur.',
    'El demonio principal y sus fuerzas no estaban. Conspira desde hace siglos y le falta poco.',
    `Mara mandó el castillo ${seven().command === 'elf' ? 'élfico' : 'humano'}.`,
    `Días desde que empezó el descenso: ${state.day - seven().day + 1}.`
  ].map(text => el('li', '', text)));
  dialogOf('Fin del capítulo VII', list, choiceButton('Regresar ante el rey →', 'sheet-main', confirmReturn),
    choiceButton('Volver al menú principal', 'choice-again', () => { closeChamber(); showOpeningScreen(); }),
    choiceButton('Seguir abajo', 'choice-again', closeChamber));
}
function chapterSevenAction(loc) {
  if (!seven().command) return { text: 'Repartir los castillos →', run: openCommandChoice };
  if (loc.guard === 'sunken' && state.flags.relicTaken) return { text: 'Ver el final del capítulo →', run: openSevenEnding };
  return null;
}

// --- Panel de misión y crónica ---
function chapterSevenGoals() {
  const flags = state.flags;
  return [
    { done: Boolean(seven().command), text: 'Reparte los dos castillos', next: 'Elige cuál manda Mara.', target: '9,2' },
    { done: Boolean(flags.riftOpen), text: 'Abre la grieta', next: 'Recluta en ambos castillos y baja por el centro.', target: '9,4' },
    { done: Boolean(flags.emberTaken), text: 'Toma la Fortaleza de la Brasa', next: 'Abajo, al oeste.', target: '3,9' },
    { done: Boolean(flags.chainsTaken), text: 'Toma la Fortaleza de los Grilletes', next: 'Abajo, al este.', target: '16,9' },
    { done: Boolean(flags.relicTaken), text: 'Recupera la tercera reliquia', next: 'En la Fortaleza Hundida, al fondo.', target: '9,11' }
  ];
}
function renderChapterSevenObjectives() {
  const goals = chapterSevenGoals(), pending = goals.find(goal => !goal.done), weeks = seven().letters;
  document.querySelector('.chapter-tag').textContent = '07';
  document.querySelector('#mission-name').textContent = 'Los castillos que quedaron';
  document.querySelector('#mission-copy').textContent = weeks ? SEVEN_LETTERS[weeks - 1] : 'Reúne el ejército más grande que puedas y baja. El rey no puede esperar siempre.';
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = el('div', `objective${goal.done ? ' done' : ''}`), check = el('span', 'objective-check');
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    row.append(check, el('span', '', goal.text));
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending?.next || 'Capítulo VII completado. Toca volver ante el rey: capítulo VIII.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending;
  locate.textContent = seven().command ? 'Mostrar destino en el mapa' : 'Repartir los castillos';
  locate.onclick = !seven().command ? openCommandChoice : pending ? () => focusMissionTarget(pending.target) : null;
  document.querySelector('#optional-objective').replaceChildren(el('span', '', 'MANDOS'),
    el('p', '', seven().command ? `Mara manda el castillo ${seven().command === 'elf' ? 'élfico' : 'humano'}; Fujur, el otro. Alterna entre ellos desde el panel de héroes.` : 'Todavía sin repartir.'));
}
function chronicleChapterSeven() {
  const flags = state.flags, list = el('ol');
  const steps = [
    [true, 'Fujur', 'Otro de los enviados del primer día. No sabe magia ni se detiene ante una duda que no le impida actuar, y ve a un soldado cojo antes que nadie.', 'c7Meet'],
    [seven().command, 'El reparto', `Mara toma el castillo ${seven().command === 'elf' ? 'élfico' : 'humano'} y Fujur el otro.`],
    [flags.riftOpen, 'El descenso', 'El reino que la Alianza solo conocía por textos existe.', 'c7Below'],
    [flags.emberTaken, 'Las tablillas', 'Órdenes de siglos con el mismo sello. Lo que preparan está casi listo.', 'c7Orders'],
    [flags.chainsTaken, 'Los cuarteles vacíos', 'El ejército principal no ha muerto: ha partido.', 'c7Musters'],
    [flags.relicTaken, 'La tercera reliquia', 'La toma Fujur. Mara pregunta por qué la dejaron allí.', 'c7Relic'],
    [flags.relicTaken, 'Lo que decidió', 'Aplazó las preguntas: primero el rey. No quedó convencida.', 'c7Doubt']
  ];
  list.append(...steps.filter(([done]) => done).map(([, name, text, scene]) => {
    const item = el('li');
    item.append(el('b', '', name), el('p', '', text));
    if (scene && flags[`scene_${scene}`]) item.append(chronicleScene(scene));
    return item;
  }));
  return [el('h3', '', 'Capítulo VII · Los castillos que quedaron'), list];
}
document.querySelector('#start-chapter-seven').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar en el capítulo VII reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  setTitleOpen(false);
  startChapterSevenDirect();
});
