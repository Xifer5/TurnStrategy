// Capítulo VI: las visiones de Hydro. Diseño en outputs/diseno-capitulo-06.md.
// Se juega en el mismo bosque del V, con sus cuatro castillos ya en manos de Mara.

// Nombre PROVISIONAL del demonio: falta que el creador elija el definitivo. Solo se cambia aquí.
const DEMON_NAME = 'Nhazir';
const SIX_LATE_DAYS = 35;
const six = () => state.clan.six;

// --- Guarniciones. Las tropas con «mirage» son espejismos. ---
const mirageTroop = (id, count) => ({ ...elfTroops([[id, count]]).troops[0], mirage: true });
const withMirages = (real, ghosts) => ({ avatar: real[0][0], troops: [...elfTroops(real).troops, ...ghosts.map(([id, count]) => mirageTroop(id, count))] });
Object.assign(enemyGarrisons, {
  lakeBeacon: elfTroops([['elfGuards', 30], ['elfMoon', 28], ['elfStags', 10]]),
  sierraBeacon: elfTroops([['elfOakwards', 24], ['elfArchers', 40], ['elfStags', 11]]),
  mirrorGate: withMirages([['elfGuards', 30], ['elfMoon', 26], ['elfScouts', 36]], [['elfStags', 14], ['elfDragon', 3]]),
  hydroTower: withMirages([['elfOakwards', 40], ['elfMoon', 42], ['elfGladeRiders', 16], ['elfRootWatch', 3], ['elfAncient', 3]], [['elfDragon', 4], ['elfGuards', 30]])
});
Object.assign(encounterFlags, { lakeBeacon: 'lakeDark', sierraBeacon: 'sierraDark', mirrorGate: 'mirrorTaken', hydroTower: 'hydroBeaten' });
Object.assign(rewards, {
  lakeBeacon: { gold: 600, text: 'El Faro del Lago se apaga. Hydro ya no podrá levantar espejismos.' },
  sierraBeacon: { gold: 600, text: 'El Faro de la Sierra se apaga. Hydro pierde la mitad de sus conjuros y ya no puede llamar a la tormenta.' },
  mirrorGate: { gold: 900, essence: 2, text: 'La Puerta de los espejos cae. El camino a la torre está abierto.' },
  hydroTower: { gold: 1500, text: 'La torre es tuya. Hydro no ha muerto. Está sentado entre sus papeles.' }
});
BOSSES.hydroTower = { name: 'Hydro', attack: 2, defense: 2, morale: 1, trait: 'Levanta espejismos y lanza hechizos desde la torre.' };

// Lo que Hydro y sus faros ponen en cada combate.
function seerFor(scenario) {
  if (state.chapter !== 6 || !['mirrorGate', 'hydroTower'].includes(scenario)) return null;
  const staff = state.study?.staff, tower = scenario === 'hydroTower';
  return {
    casts: tower ? (state.flags.sierraDark ? 3 : 6) : 0,
    copies: tower && !state.flags.lakeDark,
    storm: tower && !state.flags.sierraDark ? 5 : 0,
    warn: staff === 'mage' ? 2 : 1,
    animals: isLieutenant() || state.flags.lakeDark ? 0 : staff === 'druid' ? 3 : 2
  };
}
const sixGarrison = (scenario, troops) => state.chapter === 6 && state.flags.lakeDark ? troops.filter(troop => !troop.mirage) : troops;
const sixBlocked = scenario => {
  if (state.chapter !== 6) return '';
  if (scenario === 'hydroTower' && !state.flags.mirrorTaken) return 'La Puerta de los espejos sigue cerrando el paso.';
  if (isLieutenant() && ['mirrorGate', 'hydroTower'].includes(scenario)) return 'A la torre tiene que entrar Mara.';
  return '';
};

// --- Mapa ---
// El bosque del V, ahora tuyo, con la sierra, el lago y la torre al norte.
function chapterSixMap() {
  const south = chapterFiveMap().locations, places = {};
  for (const [at, place] of Object.entries(south)) if (!['32,2', '12,16', '20,6'].includes(at)) places[elfShift(at, ELF_NORTH)] = place;
  placeElfCastles(ELF_NORTH);
  for (const castle of ELF_CASTLES) places[castle.at] = { ...places[castle.at], description: 'Sus puertas están abiertas. Las casas entregan las tropas que su confianza permite.' };
  places['9,6'] = site('Faro del Lago', 'tower', 'Su luz sobre el agua sostiene los espejismos. Apagarlo es opcional.', 'lakeBeacon');
  places['29,6'] = site('Faro de la Sierra', 'tower', 'De aquí saca Hydro parte de su fuerza. Apagarlo es opcional.', 'sierraBeacon');
  places['18,5'] = site('Puerta de los espejos', 'tower', 'Guarda el único paso a la torre. No todo lo que se ve en sus murallas está ahí.', 'mirrorGate');
  places['18,2'] = site('Torre de Hydro', 'tower', 'Dentro están las dos reliquias, y quien cree que las protege de ti.', 'hydroTower');
  return { w: 37, h: 30, locations: places, terrain: drawnTerrain(DRAWN_ROWS[6]) };
}

// --- Escenas ---
Object.assign(SCENES, {
  c6Start: { title: 'Lo que hace falta', get lines() { return [
    ['', 'Desde la muralla del último castillo se ve la torre. De noche tiene demasiadas luces.'],
    ['Capitana Ilvane', 'Ese es su ejército. Parte de él. No sé decirte cuánto está ahí de verdad, y los míos tampoco.'],
    ['Mara', '¿Espejismos?'],
    ['Capitana Ilvane', 'Los hacía de niña para mí, pájaros de colores. Nunca le vi hacer un soldado.'],
    ['Capitana Ilvane', 'Los exploradores los huelen de cerca. Los animales tampoco se dejan engañar. Y míralo bien antes de gastar una flecha: lo que no existe no lleva cuenta de sus muertos.'],
    ['', 'Esta vez no basta con repetir lo que funcionó contra una retaguardia. Mara manda pedir todo lo que las casas quieran darle.']
  ]; } },
  mirrorGate: { title: 'La Puerta de los espejos', lines: [
    ['', 'Sobre las murallas hay más jinetes de los que caben. Uno de ellos no hace sombra.'],
    ['Capitana Ilvane', 'No te fíes de la cuenta. Acércales un explorador.']
  ] },
  hydroTower: { title: 'La torre', lines: [
    ['Hydro', 'Ya has llegado. Te he visto llegar tantas veces que casi me alegra que sea la de verdad.'],
    ['Mara', 'Devuelve las reliquias. El rey se muere.'],
    ['Hydro', 'Sí. Eso también lo he visto. Y he visto lo que arde después, si te las doy.']
  ] },
  c6Fallen: { title: 'Después del último golpe', lines: [
    ['', 'Las luces de la torre se apagan una a una. Muchos de los que defendían las escaleras ya no están; otros nunca estuvieron.'],
    ['', 'Hydro no pide nada. Mira a Mara como si fuera ella quien no existe.'],
    ['Hydro', 'Entonces ya es tarde. He perdido contra ellos.'],
    ['Mara', 'Has perdido contra mí.'],
    ['Hydro', '¿Estás segura de que hay diferencia?']
  ] },
  c6Visions: { title: 'Lo que ha visto', lines: [
    ['Hydro', 'Empezó durmiendo. Te veía entrar en el bosque al frente de un ejército. Los árboles ardiendo. Las reliquias en unas manos sin luz.'],
    ['Hydro', 'Y entonces entraste en el bosque al frente de un ejército.'],
    ['', 'Parte de lo que vio ocurrió. Por eso creyó el resto.'],
    ['Capitana Ilvane', 'Maestro, ¿por qué no me lo contó?'],
    ['Hydro', 'Porque en una de ellas tú estabas a su lado.'],
    ['', 'La capitana se queda muy quieta. Está a su lado.']
  ] },
  c6Name: { title: 'Un nombre que regresa', lines: [
    ['Mara', '¿Quién te enseñaba esas cosas?'],
    ['Hydro', 'Nunca me pidió nada. Solo decía su nombre antes de irse, como quien se despide de un amigo.'],
    ['Hydro', `${DEMON_NAME}.`],
    ['', 'Mara lo ha oído antes. En un santuario, de la boca de un orco muy viejo que creía que todavía le respondía algo.'],
    ['', 'Y lo ha leído. En los archivos de la ciudadela, en una lista muy vieja de los que mandaban bajo tierra. Es el nombre de un demonio.'],
    ['', 'Entre los papeles de Hydro hay un cántico para el cetro. Termina una vuelta después que el que copió el consejero.'],
    ['Mara', 'El brujo dijo ese nombre. Yo escuché «espíritu» y lo guardé con las cosas que no entendía de sus dioses. ¿Cuántas decisiones tomamos él, Hydro y yo sin saber quién estaba hablando?']
  ] },
  c6Papers: { title: 'Los papeles de la torre', lines: [
    ['', 'Meses de visiones, fechadas y firmadas como los libros de custodia. Las primeras son anteriores al atentado contra el rey.'],
    ['Mara', 'Eso no dice quién lo maldijo.'],
    ['Capitana Ilvane', 'Dice que alguien llevaba tiempo preparando a quién creería cada uno.'],
    ['', 'En la última hoja, una pregunta de Hydro sobre la tercera reliquia y la respuesta que anotó al despertar: está abajo.'],
    ['', '¿Por qué le diría eso un demonio? Mara no lo sabe. Aun así, abajo es el único sitio al que puede ir.']
  ] }
});

// --- Llegada ---
function startChapterSix() {
  if (isLieutenant()) swapHeroes();
  setChapterMap(6);
  const entry = elfHome();
  Object.assign(state, {
    chapter: 6, screen: 'map', leader: 'mara', hero: { ...entry }, selected: { ...entry }, lastSafePosition: { ...entry },
    destination: null, asleep: false, battle: null, lastBuildDay: {},
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(), world: initialWorld()
  });
  if (state.bench) Object.assign(state.bench, { hero: { ...entry }, lastSafePosition: { ...entry }, destination: null });
  Object.assign(state.clan, { chief: null, six: { day: state.day, letters: 0, houses: false, fate: null } });
  Object.assign(state.flags, { pendingEnding: false, lakeDark: false, sierraDark: false, mirrorTaken: false, hydroBeaten: false, chapterSixDone: false });
  for (const id of ['c6Start', 'mirrorGate', 'hydroTower', 'c6Fallen', 'c6Visions', 'c6Name', 'c6Papers']) state.flags[`scene_${id}`] = false;
  state.move = maxMove();
  state.heroMagic = maxMagic();
  revealAround(entry.x, entry.y);
  // Tus tierras se conocen; el norte está por descubrir.
  for (let y = ELF_NORTH + 1; y < H; y++) for (let x = 0; x < W; x++) state.revealed.add(key(x, y));
  for (const at of ['9,6', '29,6', '18,5', '18,2']) state.revealed.add(at);
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderMap(); showScreen('map'); saveGame(true);
  playScene('c6Start');
}
function startChapterSixDirect() {
  startChapterFiveDirect();
  sceneQueue.length = 0;
  document.querySelector('#scene-dialog').close();
  for (const castle of HOSTILE_ELF) { state.flags[castle.flag] = true; takeStronghold(castle.id); }
  Object.assign(state.clan.five, { trust: 3, choices: ['free', 'disarm', 'free'], byCastle: { roots: 'free', river: 'disarm', lookout: 'free' }, pending: null });
  state.flags.chapterFiveDone = true;
  Object.assign(state.army, { elfGuards: 24, elfMoon: 20, elfGladeRiders: 8, elfDragon: 2 });
  state.resources = { gold: 6000, wood: 16, stone: 16, essence: 4 };
  startChapterSix();
}
function confirmHydroRoad() {
  if (!window.confirm('¿Empezar el capítulo VI? Guarda antes en una ranura si quieres conservar el capítulo V.')) return;
  closeChamber();
  startChapterSix();
}

// --- Las casas envían una compañía, una sola vez. El que perdió sus reservas no envía. ---
function callHouses() {
  if (state.chapter !== 6 || six().houses || isLieutenant()) return false;
  const chosen = five().byCastle || {};
  const sending = ELF_CASTLES.filter(castle => chosen[castle.id] !== 'take');
  const freed = Object.values(chosen).filter(choice => choice === 'free').length;
  const gift = { elfScouts: 10 * sending.length, elfArchers: 6 * sending.length, ...(freed ? { elfStags: 3 * freed } : {}) };
  for (const [unit, count] of Object.entries(gift)) state.army[unit] = (state.army[unit] || 0) + count;
  six().houses = true;
  saveGame(true); renderMap();
  const list = el('ul');
  list.append(...Object.entries(gift).map(([unit, count]) => el('li', '', `+${count} ${unitNameById.get(unit).toLowerCase()}`)));
  dialogOf('La llamada a las casas',
    el('p', '', `${sending.length} de 4 castillos envían su compañía.${freed ? ' Con ella vuelven jinetes a los que dejaste marchar con sus armas.' : ''}`),
    list, choiceButton('Seguir', 'sheet-main', closeChamber));
  return true;
}

// --- Cada semana, noticias del rey. ---
const SIX_LETTERS = [
  'Carta del consejero: los sanadores ya se relevan cada tres horas.',
  'Carta del consejero: un sanador no se ha levantado de su turno.',
  'Carta de tu maestro: «no quiero apurarte». Lo ha escrito dos veces y lo ha tachado una.',
  'Carta del consejero: las marcas ya no se esconden entre latido y latido.',
  'Carta del consejero: la hija mayor duerme junto a la puerta. Hydro ha tenido tiempo de reforzar la torre.',
  'Carta del consejero: queda poco. No dice cuánto porque no lo sabe.'
];
function sixDay(events) {
  const week = Math.floor((state.day - six().day) / 7);
  while (six().letters < Math.min(week, SIX_LETTERS.length)) events.lines.push(SIX_LETTERS[six().letters++]);
}

// --- La decisión sobre Hydro ---
const HYDRO_FATES = {
  counselor: { label: 'Llevarlo ante el consejero', gain: 'Lo que ha visto llegará a quien puede entenderlo.', lose: 'La capitana Ilvane se va a escoltarlo.' },
  people: { label: 'Dejarlo con los suyos', gain: 'La capitana sigue contigo y su casa envía guardianes.', lose: 'Nadie sabe si las visiones han terminado.' },
  jail: { label: 'Encerrarlo y juzgarlo aquí', gain: '+1 de Confianza de las casas que perdieron gente.', lose: 'Lo que aún sabía se queda con él.' }
};
function openHydroFate() {
  if (state.chapter !== 6 || !state.flags.hydroBeaten || six().fate) return;
  dialogOf('Qué hacer con Hydro', el('p', '', 'Las dos reliquias están en tus manos. Él espera sentado. La capitana no lo mira.'),
    ...(five().confided ? [el('p', '', '«Me pediste que te parara si lo veía», dice Ilvane en voz baja. «No te estoy parando. Te lo recuerdo».')] : []),
    ...Object.entries(HYDRO_FATES).map(([id, fate]) => {
      const card = el('div', 'study-card'), buttons = el('div', 'study-actions');
      buttons.append(choiceButton('Elegir', 'sheet-main', () => decideHydro(id)));
      card.append(el('h3', '', fate.label), el('p', '', fate.gain), el('p', 'study-lose', fate.lose), buttons);
      return card;
    }));
}
function decideHydro(id) {
  if (state.chapter !== 6 || !state.flags.hydroBeaten || six().fate || !HYDRO_FATES[id]) return false;
  six().fate = id;
  state.flags.pendingEnding = false;
  state.flags.chapterSixDone = true;
  if (id === 'counselor' && state.bench) {
    if (isLieutenant()) swapHeroes();
    returnBenchItems();
    state.bench = null;
  }
  if (id === 'people') state.army.elfOakwards = (state.army.elfOakwards || 0) + 10;
  if (id === 'jail') changeTrust(1);
  closeChamber();
  saveGame(true); renderMap();
  openSixEnding();
  return true;
}
// La revelación va por delante; la decisión queda debajo esperando.
function openSixRevelation() {
  if (six().fate) return openSixEnding();
  openHydroFate();
  for (const id of ['c6Fallen', 'c6Visions', 'c6Name', 'c6Papers']) playScene(id);
}
function openSixEnding() {
  if (!state.flags.chapterSixDone) return;
  const list = el('ul');
  list.append(...[
    'Las dos reliquias élficas van contigo. La tercera está abajo.',
    `El nombre: ${DEMON_NAME} (provisional).`,
    `Hydro: ${HYDRO_FATES[six().fate].label.toLowerCase()}.`,
    `Faros apagados: ${[state.flags.lakeDark, state.flags.sierraDark].filter(Boolean).length} de 2.`,
    `Ejército: ${armyGroups().map(unit => `${state.army[unit.id]} ${unit.name.toLowerCase()}`).join(', ') || 'nadie'}.`
  ].map(text => el('li', '', text)));
  dialogOf('Fin del capítulo VI', list, choiceButton('Partir al capítulo VII →', 'sheet-main', confirmDescent),
    choiceButton('Volver al menú principal', 'choice-again', () => { closeChamber(); showOpeningScreen(); }),
    choiceButton('Seguir en el bosque', 'choice-again', closeChamber));
}
function chapterSixAction(loc) {
  if (loc.guard !== 'hydroTower' || !state.flags.hydroBeaten) return null;
  return six().fate ? { text: 'Ver el final del capítulo →', run: openSixEnding } : { text: 'Decidir qué hacer con Hydro →', run: openHydroFate };
}

// --- Panel de misión y crónica ---
function chapterSixGoals() {
  const flags = state.flags;
  return [
    { done: Boolean(flags.mirrorTaken), text: 'Cruza la Puerta de los espejos', next: 'Al norte. Lleva exploradores delante.', target: '18,5' },
    { done: Boolean(flags.hydroBeaten), text: 'Toma la torre de Hydro', next: 'Al norte, tras la puerta.', target: '18,2' },
    { done: Boolean(flags.chapterSixDone), text: 'Decide qué hacer con Hydro', next: 'Hydro espera en la torre.', target: '18,2' }
  ];
}
function renderChapterSixObjectives() {
  const goals = chapterSixGoals(), pending = goals.find(goal => !goal.done), weeks = six().letters;
  document.querySelector('.chapter-tag').textContent = '06';
  document.querySelector('#mission-name').textContent = 'Las visiones de Hydro';
  document.querySelector('#mission-copy').textContent = `Confianza de los elfos: ${trust()} de 5.${weeks ? ` ${SIX_LETTERS[weeks - 1]}` : ' No hay plazo fijo, pero el rey no puede esperar siempre.'}`;
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = el('div', `objective${goal.done ? ' done' : ''}`), check = el('span', 'objective-check');
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    row.append(check, el('span', '', goal.text));
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending?.next || 'Capítulo VI completado. La tercera reliquia está abajo: capítulo VII.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending;
  locate.textContent = 'Mostrar destino en el mapa';
  locate.onclick = pending ? () => focusMissionTarget(pending.target) : null;
  const beacon = (flag, name) => el('p', '', `${state.flags[flag] ? '✓' : '·'} Apagar el ${name}`);
  document.querySelector('#optional-objective').replaceChildren(el('span', '', 'OPCIONAL'),
    beacon('lakeDark', 'Faro del Lago'), beacon('sierraDark', 'Faro de la Sierra'),
    six().houses ? el('p', '', '✓ Las casas han respondido.') : choiceButton('Llamar a las casas', '', callHouses));
}
function chronicleChapterSix() {
  const flags = state.flags, list = el('ol');
  const steps = [
    [true, 'La torre con demasiadas luces', 'Con los cuatro castillos a su lado, Mara reúne el mayor ejército que ha mandado. No sabe cuánto del que tiene delante existe.', 'c6Start'],
    [flags.lakeDark, 'El Faro del Lago', 'Apagado su reflejo, lo que queda en las murallas es lo que hay.'],
    [flags.sierraDark, 'El Faro de la Sierra', 'Sin esa luz no puede llamar a la tormenta, y le queda la mitad de sus conjuros.'],
    [flags.mirrorTaken, 'La Puerta de los espejos', 'Aprendió a mirar antes de disparar.', 'mirrorGate'],
    [flags.hydroBeaten, 'Hydro vencido', 'No era un traidor que quisiera las reliquias para sí. Creía estar salvándolas de ella.', 'c6Fallen'],
    [flags.hydroBeaten, 'Lo que vio', 'Visiones con algo de verdad dentro. Por eso creyó el resto.', 'c6Visions'],
    [flags.hydroBeaten, 'El nombre', `${DEMON_NAME} (provisional): el mismo que dijo el brujo orco. No era un espíritu.`, 'c6Name'],
    [flags.hydroBeaten, 'Los papeles', 'Las visiones empezaron antes del atentado. La tercera reliquia está abajo.', 'c6Papers'],
    [six().fate, 'La decisión', HYDRO_FATES[six().fate]?.label]
  ];
  list.append(...steps.filter(([done]) => done).map(([, name, text, scene]) => {
    const item = el('li');
    item.append(el('b', '', name), el('p', '', text));
    if (scene === 'c6Name') item.prepend(chronicleFace(DEMON_NAME));
    if (scene && flags[`scene_${scene}`]) item.append(chronicleScene(scene));
    // Al oír el nombre, se puede volver a la noche del brujo.
    if (scene === 'c6Name' && flags.scene_c3Why) item.append(chronicleScene('c3Why'));
    return item;
  }));
  return [el('h3', '', 'Capítulo VI · Las visiones de Hydro'), list];
}
document.querySelector('#start-chapter-six').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar en el capítulo VI reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  setTitleOpen(false);
  startChapterSixDirect();
});
