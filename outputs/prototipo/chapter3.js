// Capítulo III: las Tierras Calladas, el campamento, los tres tótems y el santuario del brujo.
// El cierre y la bifurcación están en ending3.js.
const SORCERER = 'Ozag'; // nombre provisional
const CAMP = { x: 7, y: 7 };

function chapterThreeMap() {
  const w = 24, h = 14, terrain = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) terrain[key(x, y)] = 'plains';
  const box = (kind, x0, y0, x1, y1) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) terrain[key(x, y)] = kind;
  };
  // El desfiladero es la única entrada al santuario.
  [[0,0,23,0],[0,1,3,1],[15,1,23,4],[15,10,23,13],[16,5,18,5],[16,9,18,9],[0,9,0,10]].forEach(a => box('mountain', ...a));
  [[8,3,9,4],[14,4,14,5],[14,9,14,9]].forEach(a => box('hill', ...a));
  [[2,3,4,5],[9,10,11,12],[17,6,18,6]].forEach(a => box('forest', ...a));
  box('marsh', 7, 10, 8, 12);
  [[1,7,21,7],[7,8,7,11],[12,3,12,6],[13,8,13,10]].forEach(a => box('road', ...a));
  const totem = (name, guard, description) => ({ ...site(name, 'totem', description, guard), art: 'art/orc/shaman-1.webp' });
  const ruins = (name, description) => ({ name, type: 'ruins', description });
  const places = {
    '7,7': { name: 'Campamento de los clanes', type: 'camp', description: 'Tu base. Aquí llegan los reclutas de tus cuatro castillos y esperan los jefes.', art: 'art/orc/raiders-2.webp' },
    '12,2': totem('Tótem de Hueso', 'totemBone', `Mientras siga en pie, ${SORCERER} podrá levantar a parte de sus caídos.`),
    '13,11': totem('Tótem de Humo', 'totemSmoke', `Mientras siga en pie, su humo cegará a tus tiradores en el santuario.`),
    '7,11': totem('Tótem de Voz', 'totemVoice', `Mientras siga en pie, tus tropas del clan dudarán de ti ante ${SORCERER}.`),
    '2,2': ruins('Puesto abandonado del norte', 'Las hogueras llevan semanas apagadas. Las huellas de carros no van hacia el paso de los humanos.'),
    '3,12': ruins('Almacén vacío', 'Se llevaron el grano, las puntas y las mantas de invierno. Esto no fue una huida: alguien preparó un viaje largo.'),
    '14,12': ruins('Llamada de concentración', 'Un poste con marcas de todos los clanes. Señalan un punto de reunión muy lejos de aquí.'),
    '21,7': { name: `Santuario de ${SORCERER}`, type: 'lair', guard: 'sorcerer', description: 'Los cautivos están dentro, atados a tres piedras. El brujo no caerá mientras sigan encendidas.', art: 'art/orc/shaman-2.webp' },
    '15,7': site('Guardia del desfiladero', 'orcCamp', 'Obedecen al brujo y no preguntan.', 'pass3'),
    '10,5': site('Vigías de la ceniza', 'orcCamp', 'Vigilan la subida al tótem del norte.', 'watch3'),
    '4,7': site('Mina de los ancestros', 'gold', 'Nadie la trabaja desde hace tiempo.'),
    '11,9': site('Bosque mudo', 'wood', 'Ni un pájaro.'),
    '14,2': site('Cantera del silencio', 'stone', 'Bloques a medio cortar.'),
    '19,7': site('Pozo azul', 'essence', 'Esencia que mana junto al santuario.'),
    '5,9': { name: 'Zurrón olvidado', type: 'chest', gold: 500, description: 'Provisiones de alguien que no volvió.' },
    '11,2': { name: 'Ofrenda a los dioses', type: 'chest', gold: 600, description: 'Sigue intacta. Nadie vino a recogerla.' }
  };
  return { w, h, locations: places, terrain };
}

// --- Jefe acompañante: uno de los tres camina con Mara y le presta su ventaja. ---
const COMPANIONS = {
  corrals: { name: 'Jefa de los Corrales', perk: 'Jinetes y saqueadores del clan avanzan una casilla más.' },
  forge: { name: 'Maestro forjador', perk: '+2 de defensa a todas tus tropas.' },
  council: { name: 'Portavoz del Consejo', perk: '+1 de moral.' }
};
const companion = () => state.chapter === 3 && !isLieutenant() ? state.clan?.companion || null : null;
const withCompanion = hero => {
  const id = companion();
  if (id === 'forge') return { ...hero, defense: hero.defense + 2 };
  if (id === 'council') return { ...hero, morale: (hero.morale || 0) + 1 };
  return hero;
};
const companionSpeed = kind => companion() === 'corrals' && ['clanRaiders', 'clanBoars', 'clanDevastators', 'clanStormRiders'].includes(kind) ? 1 : 0;

// --- El ritual avanza: un nivel por semana, hasta tres. Reforzará al brujo en el combate final. ---
const ritualLevel = () => state.chapter === 3 ? Math.min(3, 1 + Math.floor((state.day - state.clan.ch3Day) / 7)) : 0;

// --- Combates ---
// Lo que cada tótem en pie y el avance del ritual le dan al brujo.
const ritualFor = scenario => scenario !== 'sorcerer' ? null
  : { level: ritualLevel() || 1, bone: !state.flags.totemBone, smoke: !state.flags.totemSmoke, voice: !state.flags.totemVoice };
Object.assign(encounterFlags, { totemBone: 'totemBone', totemSmoke: 'totemSmoke', totemVoice: 'totemVoice', watch3: 'watch3', pass3: 'pass3', sorcerer: 'sorcererBeaten' });
Object.assign(enemyGarrisons, {
  sorcerer: (() => {
    const guard = factionEncounter('orc', [['bonebreakers', 14], ['warArchers', 18], ['raiders', 29], ['boarRiders', 6]]);
    guard.troops.forEach((troop, i) => Object.assign(troop, { x: 12, y: [2, 4, 6, 8][i] }));
    guard.troops.push({ kind: 'sorcerer', name: SORCERER, count: 1, hp: 160, attack: 2, defense: 6, damage: [1, 2], speed: 1, ritualist: true, x: 14, y: 5 });
    return guard;
  })(),
  totemBone: factionEncounter('orc', [['bonebreakers', 21], ['warArchers', 23], ['raiders', 36]]),
  totemSmoke: factionEncounter('orc', [['warArchers', 37], ['raiders', 31], ['boarRiders', 7]]),
  totemVoice: factionEncounter('orc', [['boarRiders', 12], ['bonebreakers', 12], ['raiders', 25]]),
  watch3: factionEncounter('orc', [['raiders', 34], ['warArchers', 17]]),
  pass3: factionEncounter('orc', [['bonebreakers', 18], ['boarRiders', 9], ['raiders', 29]])
});
Object.assign(rewards, {
  totemBone: { gold: 500, text: `El Tótem de Hueso se quiebra. ${SORCERER} ya no podrá levantar a sus caídos.` },
  totemSmoke: { gold: 500, text: 'El Tótem de Humo se apaga. Tus tiradores verán con claridad en el santuario.' },
  totemVoice: { gold: 500, text: 'El Tótem de Voz cae. Los clanes que te siguen no dudarán ante el brujo.' },
  watch3: { gold: 250, text: 'Los vigías se dispersan. Ganas 250 de oro.' },
  sorcerer: { gold: 800, text: `${SORCERER} cae de rodillas. Está vencido, no muerto: las ataduras de los cautivos se apagan. Dentro esperan los cautivos.` },
  pass3: { gold: 350, text: 'El desfiladero queda abierto. Ganas 350 de oro.' }
});
Object.assign(SCENES, {
  sorcerer: { title: `El santuario de ${SORCERER}`, lines: [
    [SORCERER, 'No os acerquéis a las piedras. No sabéis lo que interrumpís.'],
    ['Mara', 'Sé a quién tenéis atado a ellas.']
  ] },
  quietArrival: { title: 'Las Tierras Calladas', lines: [
    ['Gorak', 'Aquí antes había humo en cada colina. No me gusta este silencio.'],
    ['Mara', `Los cautivos están al final de este camino. ${SORCERER} también.`]
  ] },
  totemBone: { title: 'Tótem de Hueso', lines: [
    ['Custodio del osario', 'Aquí descansan los nuestros. Él nos pidió que no descansaran todavía.'],
    ['Mara', 'Entonces apartaos.']
  ] },
  totemSmoke: { title: 'Tótem de Humo', lines: [
    ['Acechador', 'No nos verás hasta que sea tarde.'],
    ['Mara', 'Me basta con ver el tótem.']
  ] },
  totemVoice: { title: 'Tótem de Voz', lines: [
    ['Jefe disidente', 'Te llamaron señora de clan. A mí no me preguntaron.'],
    ['Mara', 'Te lo pregunto ahora.']
  ] }
});

// --- Cómo se llega ---
function startChapterThree() {
  if (isLieutenant()) swapHeroes();
  setChapterMap(3);
  const entry = { x: 1, y: 7 };
  Object.assign(state, {
    chapter: 3, screen: 'map', hero: { ...entry }, selected: { ...entry }, lastSafePosition: { ...entry },
    destination: null, asleep: false, battle: null,
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(), world: initialWorld()
  });
  if (state.bench) Object.assign(state.bench, { hero: { ...entry }, lastSafePosition: { ...entry }, destination: null, move: MAX_MOVE });
  Object.assign(state.clan, { ch3Day: state.day, companion: null, chief: null });
  for (const id of ['quietArrival', 'sorcerer', 'totemBone', 'totemSmoke', 'totemVoice', ...CHAPTER_THREE_SCENES]) state.flags[`scene_${id}`] = false;
  Object.assign(state.flags, { pendingEnding: false, sorcererBeaten: false, choseReturn: false, choseStay: false, totemBone: false, totemSmoke: false, totemVoice: false, watch3: false, pass3: false });
  state.move = maxMove();
  state.heroMagic = maxMagic();
  revealAround(entry.x, entry.y);
  revealAround(CAMP.x, CAMP.y);
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderMap(); showScreen('map'); saveGame(true);
  playScene('quietArrival');
}
function confirmSorcererRoad() {
  if (window.confirm('¿Seguir el camino del brujo y empezar el capítulo III? No podrás volver a las tierras de los clanes. Guarda antes en una ranura si quieres conservar el capítulo II.')) startChapterThree();
}
// Atajo desde la portada: cuatro castillos tomados y un ejército de ejemplo.
function startChapterThreeDirect() {
  startChapterTwoDirect();
  for (const castle of STRONGHOLDS) { state.flags[castle.flag] = true; takeStronghold(castle.id); }
  crownMara();
  // Las escenas del capítulo II quedan vistas: no deben asomar en el III.
  for (const id of Object.keys(SCENES)) if (!id.startsWith('totem') && !id.startsWith('c3') && !['quietArrival', 'sorcerer'].includes(id)) state.flags[`scene_${id}`] = true;
  sceneQueue.length = 0;
  document.querySelector('#scene-dialog').close();
  Object.assign(state.army, { spearmen: 18, archers: 14, swordsmen: 6, clanRaiders: 34, clanArchers: 22, clanBoars: 8, clanBreakers: 10 });
  Object.assign(state.heroStats, { level: 7, attack: 4, defense: 4 });
  state.resources.gold = 3000;
  startChapterThree();
}

// --- Campamento: los reclutas de los cuatro castillos, en un solo sitio. ---
const heroAtCamp = () => state.chapter === 3 && state.hero.x === CAMP.x && state.hero.y === CAMP.y;
const campStock = kind => Object.values(state.clan.cities).reduce((sum, city) => sum + (city.stock[kind] || 0), 0);
function recruitAtCamp(kind, amount) {
  const unit = clanRecruits.find(entry => entry.id === kind);
  if (!heroAtCamp() || !unit) return 0;
  if (!hasRoom(state.army, kind)) { notify(`No caben más de ${ARMY_SLOTS} grupos.`); return 0; }
  const count = Math.min(amount, campStock(kind), affordableCount(unit.cost));
  if (count < 1) return 0;
  for (const [resource, value] of Object.entries(scaledCost(unit.cost, count))) state.resources[resource] -= value;
  let left = count;
  for (const city of Object.values(state.clan.cities)) {
    const take = Math.min(left, city.stock[kind] || 0);
    if (take) { city.stock[kind] -= take; left -= take; }
  }
  state.army[kind] = (state.army[kind] || 0) + count;
  renderResources(); saveGame(true);
  return count;
}
function renderCamp() {
  const make = (tag, className, text) => Object.assign(document.createElement(tag), { className: className || '', textContent: text ?? '' });
  const button = (text, disabled, onclick) => Object.assign(make('button', '', text), { type: 'button', disabled, onclick });
  document.querySelector('#camp-companions').replaceChildren(...Object.entries(COMPANIONS).map(([id, boss]) => {
    const card = button('', isLieutenant(), () => { state.clan.companion = state.clan.companion === id ? null : id; saveGame(true); renderCamp(); });
    card.className = 'camp-companion';
    card.setAttribute('aria-pressed', String(state.clan.companion === id));
    card.append(portraitImg(boss.name), make('strong', '', boss.name), make('span', '', boss.perk));
    return card;
  }));
  document.querySelector('#camp-recruits').replaceChildren(...clanRecruits.map(unit => {
    const stock = campStock(unit.id), most = Math.min(stock, affordableCount(unit.cost));
    const row = make('div', 'camp-row');
    row.append(unitSprite(unit.id), make('span', 'camp-unit', `${unit.name} · ${costText(unit.cost)}`), make('b', '', String(stock)),
      button('+1', most < 1, () => { recruitAtCamp(unit.id, 1); renderCamp(); renderMap(); }),
      button(most > 1 ? `+${most}` : 'Todos', most < 2, () => { recruitAtCamp(unit.id, most); renderCamp(); renderMap(); }));
    return row;
  }));
}
function openCamp() {
  if (!heroAtCamp()) return;
  renderCamp();
  document.querySelector('#camp-dialog').showModal();
}

// --- Panel de misión ---
function chapterThreeGoals() {
  const flags = state.flags, seen = k => state.visited.has(k);
  const down = ['totemBone', 'totemSmoke', 'totemVoice'].filter(id => flags[id]).length;
  const proofs = ['2,2', '3,12', '14,12'].filter(seen).length;
  return [
    { done: seen(key(CAMP.x, CAMP.y)), text: 'Llega al campamento', next: 'Sigue el camino hasta el campamento de los clanes.', target: key(CAMP.x, CAMP.y) },
    { done: down === 3, text: `Opcional: derriba los tótems (${down}/3)`, next: 'Cada tótem caído quita una ventaja al brujo.', target: '7,11' },
    { done: proofs === 3, text: `Opcional: examina los puestos abandonados (${proofs}/3)`, next: 'Busca qué pasó en estas tierras.', target: '2,2' },
    { done: flags.sorcererBeaten, text: `Vence a ${SORCERER} en su santuario`, next: 'Cruza el desfiladero hacia el este y apaga las tres piedras.', target: '21,7' },
    { done: Boolean(chosenPath()), text: 'Decide el camino', next: 'Vuelve al santuario y decide: el rey o la horda.', target: '21,7' }
  ];
}
function renderChapterThreeObjectives() {
  const goals = chapterThreeGoals(), level = ritualLevel();
  const pending = !goals[0].done ? goals[0] : !goals[3].done ? goals[3] : !goals[4].done ? goals[4] : null;
  document.querySelector('.chapter-tag').textContent = '03';
  document.querySelector('#mission-name').textContent = 'La voz que queda';
  document.querySelector('#mission-copy').textContent = state.flags.sorcererBeaten ? 'Los cautivos están libres. Dos peticiones esperan respuesta.' : `El brujo ${SORCERER} retiene a los cautivos. El ritual avanza: nivel ${level} de 3${level < 3 ? ', sube cada semana' : ''}.`;
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = document.createElement('div'), check = document.createElement('span'), text = document.createElement('span');
    row.className = `objective${goal.done ? ' done' : ''}`;
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    check.className = 'objective-check';
    text.textContent = goal.text;
    row.append(check, text);
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending?.next || 'Capítulo III completado.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending || !state.revealed.has(pending.target);
  locate.textContent = 'Mostrar destino en el mapa';
  locate.onclick = pending ? () => focusMissionTarget(pending.target) : null;
  document.querySelector('#optional-objective').replaceChildren();
}
document.querySelector('#start-chapter-three').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar en el capítulo III reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  document.querySelector('#opening-modal').hidden = true;
  startChapterThreeDirect();
});
