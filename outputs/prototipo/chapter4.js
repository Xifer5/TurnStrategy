// Capítulo IV, primer tramo: la ciudadela, el examen del rey, las reliquias, los maestros y el anillo.
// Estudios, bastón y lecciones de prueba llegan en el siguiente tramo.
const MASTER_PLACES = { druid: '2,2', mage: '12,2' };
const VISIT_DAYS = 3;
const GOLD_CARRIED = 1500;

function chapterFourMap() {
  const w = 15, h = 11, terrain = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) terrain[key(x, y)] = 'plains';
  const box = (kind, x0, y0, x1, y1) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) terrain[key(x, y)] = kind;
  };
  [[0,0,0,3],[5,0,9,1],[14,7,14,10]].forEach(a => box('mountain', ...a));
  [[1,0,4,3],[0,8,4,10]].forEach(a => box('forest', ...a));
  box('hill', 11, 8, 12, 10);
  [[2,5,13,5],[7,6,7,8],[2,2,2,4],[12,2,12,4]].forEach(a => box('road', ...a));
  const places = {
    '7,5': { name: 'Cámara del rey', type: 'chamber', description: 'El rey sigue en estasis. Los sanadores llevan turnos sin relevo.' },
    '7,8': { name: 'Archivo', type: 'archive', description: 'Inventarios y crónicas. Puede que digan algo de las reliquias.' },
    [MASTER_PLACES.druid]: { name: 'Claro del druida', type: 'glade', description: 'Tu maestro del bosque.' },
    [MASTER_PLACES.mage]: { name: 'Torre del mago', type: 'spire', description: 'Tu maestro del reino.' },
    '2,5': { name: 'Cantoalba', type: 'home', description: 'El bastión que levantaste.', art: 'art/cantoalba.webp' },
    '13,5': { name: 'Camino élfico', type: 'closed', description: 'Lleva a los reinos élficos. Antes de partir faltan el anillo y el bastón.' }
  };
  return { w, h, locations: places, terrain };
}

Object.assign(SCENES, {
  c4Arrive: { title: 'El regreso', lines: [
    ['', 'La ciudadela sigue en pie, pero nadie habla en voz alta. El consejo gobierna y el rey no ha despertado.'],
    ['Consejero', 'Llévame a su cámara.']
  ] },
  c4Curse: { title: 'Un diagnóstico distinto', lines: [
    ['Consejero', 'Habéis tratado de encontrar una sustancia. Habéis buscado su rastro, su origen, aquello que pudiera neutralizarla.'],
    ['Mara', 'Mi maestro temía que fuera un veneno antiguo.'],
    ['Consejero', 'Fue una sospecha razonable. Pero esto no es un veneno.'],
    ['Mara', 'Entonces, ¿qué le han hecho?'],
    ['Consejero', 'Lo han maldecido.']
  ] },
  c4Relics: { title: 'Las tres reliquias', lines: [
    ['Consejero', 'Para curarlo harán falta tres reliquias.'],
    ['Consejero', 'Dos están en los reinos élficos. De la tercera no sé nada.'],
    ['Mara', 'Entonces empezamos por las dos que sabemos dónde buscar.']
  ] },
  c4Ring: { title: 'El anillo', lines: [
    ['Consejero', 'Yo me quedo con él. Alguien que conozca esta maldición tiene que velarlo.'],
    ['Consejero', 'Toma mi anillo. Hay un bastión que te reconocerá como aliada cuando lo vea.'],
    ['Mara', '¿Solo uno?'],
    ['Consejero', 'No puedo prometerte más.']
  ] },
  c4Archive: { title: 'El archivo', lines: [
    ['Archivista', 'Dos de esos objetos figuran en inventarios élficos antiguos. El tercero no aparece en ninguno.'],
    ['Archivista', 'Y los elfos no abren sus puertas a un humano sin una razón que puedan comprobar.']
  ] },
  c4Home: { title: 'Cantoalba', lines: [
    ['Capitana Elen', 'Seguimos aquí. Volviste con menos ruido del que esperaba.'],
    ['Mara', 'He vuelto distinta. Todavía no sé cómo.'],
    ['Capitana Elen', 'Cuando vayas a marcharte, tendrás a quien llevar.']
  ] }
});
itemCatalog.left_hand_ring = { name: 'Anillo de la Mano Izquierda', slot: 'leftRing', icon: '💍', description: 'Credencial ante un bastión élfico. +1 Sabiduría', bonuses: { knowledge: 1 } };

// --- El examen: tres cosas que mirar. No se puede fallar. ---
const EXAM_CLUES = [
  { id: 'pulse', title: 'El pulso de la estasis', text: 'El consejero escucha un rato largo. «Los vuestros han hecho bien su trabajo: lo sostienen».' },
  { id: 'hands', title: 'Las manos del rey', text: 'Ni manchas ni quemaduras. Nada que haya entrado por la piel o por la boca ha dejado rastro.' },
  { id: 'notes', title: 'Las notas de los sanadores', text: 'Cada antídoto que probaron está anotado. Ninguno hizo nada, ni para bien ni para mal.' }
];

// --- Los maestros: Mara puede contar lo que le pasa, una parte o nada. ---
const MASTERS = {
  druid: {
    name: 'El druida', scene: 'Claro del druida',
    open: [['Mara', 'Hay algo que quería contarte desde antes de volver. Ahora que estoy aquí, preferiría hablar de cualquier otra cosa.'], ['El druida', 'Entonces empieza por eso.']],
    replies: {
      all: [['Mara', 'Me dio miedo descubrir que podía gustarme hacer daño. Y luego supe a quiénes vencí, y me había sentido grande.'], ['', 'El druida no responde enseguida. Tampoco aparta la vista.'], ['El druida', 'No voy a decirte que no importa. Vuelve. Lo hablaremos las veces que haga falta.']],
      part: [['Mara', 'Me dio miedo descubrir que podía gustarme hacer daño.'], ['El druida', 'Te ha costado decirlo. Cuando quieras contar el resto, sigo aquí.']],
      none: [['Mara', '¿Cómo ha estado el bosque?'], ['El druida', 'Creciendo sin preguntarnos. Siéntate un rato.']]
    }
  },
  mage: {
    name: 'El maestro mago', scene: 'Torre del mago',
    open: [['El maestro mago', 'Has ido más lejos de lo que yo habría sabido enseñarte. Cuéntame.']],
    replies: {
      all: [['Mara', 'Vencí a viejos y a muchachos y creí que era una gran guerrera. Y antes descubrí que me gustaba castigar.'], ['El maestro mago', 'Te envié con muy poco. Esa parte me corresponde a mí; la otra no puedo quitártela.']],
      part: [['Mara', 'Las tierras que crucé no tenían a su ejército. Yo creí que las había vencido por buena.'], ['El maestro mago', 'Saberlo ahora duele. No saberlo nunca habría sido peor.']],
      none: [['Mara', 'He traído al consejero. Lo demás puede esperar.'], ['El maestro mago', 'Como quieras. La puerta no se cierra.']]
    }
  }
};
const TELL_OPTIONS = [['all', 'Contarlo todo'], ['part', 'Contar una parte'], ['none', 'Hablar de otra cosa']];

// --- Jornadas: cada visita opcional nueva cuesta una. ---
const chapterFour = () => state.clan.four;
const visited4 = id => chapterFour().visits.includes(id);
const daysLeft = () => VISIT_DAYS - chapterFour().visits.length;
function spendVisit(id) {
  if (visited4(id)) return true;
  if (daysLeft() <= 0) return false;
  chapterFour().visits.push(id);
  return true;
}
function replayScene(id) { state.flags[`scene_${id}`] = false; playScene(id); }

function dialogOf(title, ...nodes) {
  const dialog = document.querySelector('#chamber-dialog');
  document.querySelector('#chamber-title').textContent = title;
  document.querySelector('#chamber-body').replaceChildren(...nodes);
  if (!dialog.open) dialog.showModal();
}
const el = (tag, className, text) => Object.assign(document.createElement(tag), { className: className || '', textContent: text ?? '' });
const choiceButton = (text, className, onclick) => Object.assign(el('button', className, text), { type: 'button', onclick });
const closeChamber = () => document.querySelector('#chamber-dialog').close();

function openChamber() {
  const four = chapterFour();
  if (state.flags.curseKnown) {
    if (!state.flags.ringGiven) {
      giveItem('left_hand_ring');
      state.flags.ringGiven = true;
      playScene('c4Ring');
    } else replayScene('c4Ring');
    saveGame(true); renderMap();
    return;
  }
  const note = el('p', 'choice-answer');
  note.setAttribute('role', 'status');
  const clues = el('div', 'choice-questions');
  clues.append(...EXAM_CLUES.map(clue => choiceButton(`${four.clues.includes(clue.id) ? '✓ ' : ''}${clue.title}`, '', () => {
    if (!four.clues.includes(clue.id)) four.clues.push(clue.id);
    saveGame(true); openChamber();
    document.querySelector('#chamber-body [role="status"]').textContent = clue.text;
  })));
  const ask = choiceButton('Preguntar qué le han hecho', 'sheet-main', () => {
    closeChamber();
    state.flags.curseKnown = true;
    playScene('c4Curse'); playScene('c4Relics');
    saveGame(true); renderMap();
  });
  ask.disabled = four.clues.length < EXAM_CLUES.length;
  dialogOf('El examen', el('p', 'choice-label', `MIRA LAS TRES COSAS · ${four.clues.length}/3`), clues, note, ask,
    choiceButton('Salir', 'choice-again', closeChamber));
}

function openMaster(id) {
  const master = MASTERS[id];
  if (!state.flags.curseKnown) return notify('Antes hay que saber qué le pasa al rey.');
  if (!spendVisit(id)) return notify('No quedan jornadas antes de que la estasis flaquee.');
  saveGame(true); renderMap();
  const told = chapterFour().told[id];
  const lines = el('div');
  lines.append(...dialogueLines(told ? [...master.open, ...master.replies[told]] : master.open));
  const options = el('div', 'choice-questions');
  if (!told) options.append(...TELL_OPTIONS.map(([option, label]) => choiceButton(label, '', () => {
    chapterFour().told[id] = option;
    saveGame(true); openMaster(id);
  })));
  dialogOf(master.scene, lines, options, choiceButton(told ? 'Despedirse' : 'Todavía no', 'choice-again', closeChamber));
}

function visitPlace(id, scene) {
  if (!state.flags.curseKnown) return notify('Antes hay que saber qué le pasa al rey.');
  if (!spendVisit(id)) return notify('No quedan jornadas antes de que la estasis flaquee.');
  replayScene(scene);
  saveGame(true); renderMap();
}
const visitLabel = (id, text) => visited4(id) ? `${text} →` : daysLeft() > 0 ? `${text} · 1 jornada` : 'No quedan jornadas';
// Qué hace el botón de acción en cada lugar de la ciudadela.
function chapterFourAction(loc) {
  if (loc.type === 'chamber') return { text: !state.flags.curseKnown ? 'Examinar al rey →' : state.flags.ringGiven ? 'Hablar del anillo →' : 'Hablar con el consejero →', run: openChamber };
  const visit = { archive: ['archive', 'Consultar el archivo', () => visitPlace('archive', 'c4Archive')], home: ['home', 'Volver a Cantoalba', () => visitPlace('home', 'c4Home')],
    glade: ['druid', 'Ver al druida', () => openMaster('druid')], spire: ['mage', 'Ver al maestro mago', () => openMaster('mage')] }[loc.type];
  if (!visit) return null;
  const [id, text, run] = visit;
  return { text: state.flags.curseKnown ? visitLabel(id, text) : 'Primero, la cámara del rey', run, disabled: !state.flags.curseKnown || (!visited4(id) && daysLeft() <= 0) };
}

// --- Cómo se llega ---
function startChapterFour() {
  if (isLieutenant()) swapHeroes();
  returnBenchItems();
  setChapterMap(4);
  const entry = { x: 10, y: 5 };
  Object.assign(state, {
    chapter: 4, screen: 'map', leader: 'mara', bench: null, hero: { ...entry }, selected: { ...entry }, lastSafePosition: { ...entry },
    destination: null, asleep: false, battle: null,
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(), world: initialWorld()
  });
  // Las tropas del clan se quedan en su tierra.
  for (const unit of clanUnits) state.army[unit.id] = 0;
  state.resources.gold = Math.min(GOLD_CARRIED, state.resources.gold);
  state.clan.four = { clues: [], visits: [], told: {} };
  for (const id of ['c4Arrive', 'c4Curse', 'c4Relics', 'c4Ring', 'c4Archive', 'c4Home']) state.flags[`scene_${id}`] = false;
  Object.assign(state.flags, { pendingEnding: false, curseKnown: false, ringGiven: false });
  state.move = maxMove();
  state.heroMagic = maxMagic();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) state.revealed.add(key(x, y));
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderMap(); showScreen('map'); saveGame(true);
  playScene('c4Arrive');
}
function confirmReturnRoad() {
  if (!window.confirm('¿Empezar el capítulo IV? No podrás volver a las tierras orcas y las tropas del clan se quedan. Guarda antes en una ranura si quieres conservar el capítulo III.')) return;
  document.querySelector('#choice-dialog').close();
  startChapterFour();
}
function startChapterFourDirect() {
  startChapterThreeDirect();
  for (const id of CHAPTER_THREE_SCENES) state.flags[`scene_${id}`] = true;
  sceneQueue.length = 0;
  document.querySelector('#scene-dialog').close();
  state.flags.sorcererBeaten = true;
  state.flags.choseReturn = true;
  startChapterFour();
}

// --- Panel de misión y crónica ---
function chapterFourGoals() {
  const flags = state.flags;
  return [
    { done: Boolean(flags.curseKnown), text: 'Examina al rey con el consejero', next: 'Ve a la cámara del rey.', target: '7,5' },
    { done: Boolean(flags.ringGiven), text: 'Recibe el anillo', next: 'Habla con el consejero en la cámara.', target: '7,5' },
    { done: daysLeft() === 0, text: `Opcional: visitas (${chapterFour().visits.length}/3 jornadas)`, next: 'Los maestros, el archivo y Cantoalba: no da tiempo a todo.', target: MASTER_PLACES.druid }
  ];
}
function renderChapterFourObjectives() {
  const goals = chapterFourGoals(), pending = goals.find(goal => !goal.done);
  document.querySelector('.chapter-tag').textContent = '04';
  document.querySelector('#mission-name').textContent = 'Lo que el tiempo no cura';
  document.querySelector('#mission-copy').textContent = state.flags.curseKnown
    ? `El rey está maldecido. Reliquias: ◇ ◇ ◇ (dos en reinos élficos, una sin paradero). Jornadas libres: ${daysLeft()}.`
    : 'Mara ha vuelto con el consejero. Falta saber qué tiene el rey.';
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = el('div', `objective${goal.done ? ' done' : ''}`), check = el('span', 'objective-check');
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    row.append(check, el('span', '', goal.text));
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending?.next || 'Primer tramo completado. Estudios y bastón llegan en la siguiente entrega.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending;
  locate.textContent = 'Mostrar destino en el mapa';
  locate.onclick = pending ? () => focusMissionTarget(pending.target) : null;
  document.querySelector('#optional-objective').replaceChildren();
}
function chronicleChapterFour() {
  const flags = state.flags, told = chapterFour().told;
  const HOW = { all: 'Mara lo contó todo.', part: 'Mara contó una parte.', none: 'Mara habló de otra cosa.' };
  const list = el('ol');
  const steps = [
    [true, 'El regreso', 'Mara vuelve con el consejero a una corte que espera.', 'c4Arrive'],
    [flags.curseKnown, 'No era un veneno', 'El rey ha sido maldecido.', 'c4Curse'],
    [flags.curseKnown, 'Tres reliquias', 'Dos en reinos élficos; la tercera, sin paradero.', 'c4Relics'],
    [flags.ringGiven, 'El anillo', 'El consejero se queda y entrega su anillo.', 'c4Ring'],
    [told.druid, 'El druida', HOW[told.druid]],
    [told.mage, 'El maestro mago', HOW[told.mage]]
  ];
  list.append(...steps.filter(([done]) => done).map(([, name, text, scene]) => {
    const item = el('li');
    item.append(el('b', '', name), el('p', '', text));
    if (scene && flags[`scene_${scene}`]) item.append(chronicleScene(scene));
    return item;
  }));
  return [el('h3', '', 'Capítulo IV · Lo que el tiempo no cura'), list];
}
document.querySelector('#start-chapter-four').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar en el capítulo IV reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  document.querySelector('#opening-modal').hidden = true;
  startChapterFourDirect();
});
