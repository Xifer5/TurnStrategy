// Manadas de bestias: aparecen al azar en cada capítulo, no persiguen y son opcionales.
// Quien siga el camino del druida puede domarlas; quien siga el de la magia se queda con su esencia.
let beastsEnabled = true;
const BEASTS = {
  beastWolf: { name: 'Lobos del umbral', icon: '🐺', base: 8, ground: 'forest', hp: 10, attack: 6, defense: 4, damage: [2, 4], speed: 7 },
  beastBear: { name: 'Osos pardos', icon: '🐻', base: 3, ground: 'hill', hp: 30, attack: 9, defense: 8, damage: [5, 8], speed: 4 },
  beastSerpent: { name: 'Serpientes de ciénaga', icon: '🐍', base: 6, ground: 'marsh', hp: 14, attack: 7, defense: 5, damage: [3, 5], speed: 4 },
  beastStag: { name: 'Ciervos blancos', icon: '🦌', base: 5, ground: 'plains', hp: 18, attack: 7, defense: 6, damage: [3, 6], speed: 7 },
  beastEagle: { name: 'Águilas de risco', icon: '🦅', base: 4, ground: 'plains', hp: 16, attack: 8, defense: 5, damage: [3, 6], speed: 8, abilities: ['flying'] }
};
for (const [id, { name, icon, base, ground, ...battle }] of Object.entries(BEASTS)) {
  extraUnits.push({ id, name, category: 'beast', tier: 3, role: 'Bestia domada', icon, battle: { id: `b-${id}`, ...battle } });
  unitNameById.set(id, name);
  spriteArt[id] = `art/bestias/${id}.webp`;
}
const BEAST_MOST = 5, BEAST_LEAST = 3, TAME_MAGIC = 4, TAME_RESPECT = 2;
for (let n = 0; n < BEAST_MOST; n++) CombatRules.addScenario(`beast${n}`, 'orcScouts');

const isBeastFight = scenario => /^beast\d$/.test(scenario || '');
const beastPack = scenario => state.wild?.packs[Number(scenario.slice(5))];
const beastAt = (x, y) => state.wild?.packs.findIndex(pack => !pack.gone && pack.x === x && pack.y === y) ?? -1;
function beastLocation(x, y) {
  const index = beastAt(x, y);
  if (index < 0) return null;
  const kind = state.wild.packs[index].kind;
  return { name: BEASTS[kind].name, type: 'beast', art: spriteArt[kind], guard: `beast${index}`, description: 'Una manada salvaje. No te seguirá: acércate solo si quieres medirte con ella.' };
}
function beastGarrison(scenario) {
  const pack = beastPack(scenario), { name, icon, base, ground, ...battle } = BEASTS[pack.kind];
  return { avatar: pack.kind, troops: [{ id: `b-${pack.kind}`, ...battle, kind: pack.kind, name, count: pack.count }] };
}

// Cuánto pesa la historia en el tamaño de una manada: los capítulos de la Horda van a la par.
const beastStage = () => Math.max(1, state.chapter >= 14 ? state.chapter - 10 : state.chapter);
const beastSignature = () => `${state.chapter}:${W}x${H}`;
// Casillas con las ocho vecinas libres: una manada ahí nunca cierra el paso.
function beastSpots() {
  const open = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !['water', 'mountain'].includes(terrainAt(x, y)) && !locations[key(x, y)];
  const reached = new Set([key(state.hero.x, state.hero.y)]), queue = [{ ...state.hero }];
  while (queue.length) {
    const from = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = from.x + dx, y = from.y + dy, id = key(x, y);
      if (x < 0 || y < 0 || x >= W || y >= H || reached.has(id) || ['water', 'mountain'].includes(terrainAt(x, y))) continue;
      reached.add(id);
      queue.push({ x, y });
    }
  }
  const spots = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!reached.has(key(x, y)) || terrainAt(x, y) === 'road' || Math.abs(x - state.hero.x) + Math.abs(y - state.hero.y) < 6) continue;
    let clear = true;
    for (let dy = -1; dy <= 1 && clear; dy++) for (let dx = -1; dx <= 1 && clear; dx++) clear = open(x + dx, y + dy);
    if (clear) spots.push({ x, y });
  }
  return spots;
}
// Se sortean una vez por capítulo y se guardan con la partida, para que recargar no las cambie.
function syncBeasts(random = Math.random) {
  if (!beastsEnabled || !state.campaignStarted || (!state.chapter && !state.skirmish) || state.wild?.sig === beastSignature()) return;
  const pick = list => list[Math.floor(random() * list.length)];
  const spots = beastSpots(), packs = [];
  const wanted = BEAST_LEAST + Math.floor(random() * (BEAST_MOST - BEAST_LEAST + 1));
  for (let tries = 0; packs.length < wanted && spots.length && tries < 200; tries++) {
    const spot = pick(spots);
    if (packs.some(pack => Math.abs(pack.x - spot.x) + Math.abs(pack.y - spot.y) < 6)) continue;
    const ground = terrainAt(spot.x, spot.y);
    const fitting = Object.keys(BEASTS).filter(id => BEASTS[id].ground === ground);
    const kind = pick(fitting.length ? fitting : Object.keys(BEASTS));
    packs.push({ ...spot, kind, count: Math.round(BEASTS[kind].base * (1 + 0.25 * (beastStage() - 1))), gone: false });
  }
  state.wild = { sig: beastSignature(), packs };
}

// --- El camino de Mara ---
// El bastón decide; la Horda no tiene bastones y decide la familia de magia del brujo.
function beastPath() {
  if (state.chapter === 0 && state.skirmish) return 'druid';
  if (state.study?.staff) return state.study.staff === 'druid' ? 'druid' : 'mage';
  if (state.flags.choseStay && state.study?.family) return state.study.family === 'arcane' ? 'druid' : 'mage';
  return null;
}
const herdWeight = (kind, count) => (armyUnits().find(unit => unit.id === kind)?.battle.hp || 0) * count;
// Devuelve por qué no se puede domar, o una cadena vacía.
function tameBlocked(scenario) {
  const pack = beastPack(scenario);
  if (state.heroMagic < TAME_MAGIC) return `Hacen falta ${TAME_MAGIC} de magia.`;
  const mine = Object.entries(state.army).reduce((sum, [kind, count]) => sum + herdWeight(kind, count || 0), 0);
  if (mine < herdWeight(pack.kind, pack.count) * TAME_RESPECT) return 'Tu ejército todavía no les impone respeto.';
  if (!hasRoom(state.army, pack.kind)) return `No caben más de ${ARMY_SLOTS} grupos.`;
  return '';
}
function tameBeasts(scenario) {
  const pack = beastPack(scenario);
  if (!pack || pack.gone || tameBlocked(scenario)) return 0;
  const joined = Math.ceil(pack.count / 2);
  state.heroMagic -= TAME_MAGIC;
  state.army[pack.kind] = (state.army[pack.kind] || 0) + joined;
  pack.gone = true;
  gainExperience(80);
  return joined;
}
function beastVictory(battle) {
  const pack = beastPack(battle.scenario), name = BEASTS[pack.kind].name;
  pack.gone = true;
  tellBeastLore();
  if (beastPath() !== 'mage') return { gold: 100 + 25 * beastStage(), text: `${name} se dispersan. Ganas ${100 + 25 * beastStage()} de oro.` };
  state.drained = (state.drained || 0) + 1;
  let growth = '';
  if (state.drained % 2 === 0) {
    const stat = state.drained % 4 === 0 ? 'knowledge' : 'power';
    state.heroStats[stat] += 1;
    growth = ` La esencia acumulada te da +1 de ${PRIMARY_NAMES[stat]}.`;
  }
  return { gold: 0, essence: 1, text: `Te quedas con la esencia de ${name.toLowerCase()}: +1 esencia.${growth}` };
}
// El druida elige antes de pelear; cerrar la ventana es retirarse.
function openBeastChoice(scenario, returnPosition) {
  const pack = beastPack(scenario), blocked = tameBlocked(scenario), dialog = document.querySelector('#chamber-dialog');
  let chosen = false;
  const close = () => { chosen = true; closeChamber(); };
  const tame = choiceButton(`Domar · ${TAME_MAGIC} de magia`, 'sheet-main', () => {
    const joined = tameBeasts(scenario);
    if (!joined) return;
    close();
    renderMap(); saveGame(true); openLevelUp();
    notify(`${joined} ${BEASTS[pack.kind].name.toLowerCase()} se unen a tu ejército.`);
  });
  tame.disabled = Boolean(blocked);
  const fight = choiceButton('Combatir', 'sheet-choice', () => { close(); startBattle(scenario, returnPosition, true); });
  const leave = choiceButton('Retirarse', 'sheet-choice', () => closeChamber());
  dialog.addEventListener('close', () => {
    if (chosen) return;
    state.hero = { ...returnPosition };
    renderMap(); saveGame(true);
  }, { once: true });
  dialogOf(`${pack.count} ${BEASTS[pack.kind].name.toLowerCase()}`,
    el('p', '', `${state.chapter === 0 ? 'La manada te mide.' : 'El bastón las reconoce.'} Puedes calmarlas y sumar ${Math.ceil(pack.count / 2)} a tu ejército; las que caigan no se podrán reclutar.`),
    el('p', 'choice-label', blocked), tame, fight, leave);
}

// --- La manada viaja con Mara ---
// Cada capítulo reparte un ejército nuevo; las bestias domadas no son de nadie más y la siguen.
function herdArmies() { return [state.army, state.bench?.army, ...Object.values(state.garrisons || {})].filter(Boolean); }
function countHerd() {
  const herd = { ...(state.herd || {}) };
  for (const army of herdArmies()) for (const kind of Object.keys(BEASTS)) if (army[kind]) herd[kind] = (herd[kind] || 0) + army[kind];
  return herd;
}
// Las que no quepan esperan en la reserva hasta el siguiente cambio.
function bringHerd(herd) {
  for (const army of herdArmies()) for (const kind of Object.keys(BEASTS)) if (army[kind]) army[kind] = 0;
  state.herd = {};
  for (const [kind, count] of Object.entries(herd)) {
    if (hasRoom(state.army, kind)) state.army[kind] = count;
    else state.herd[kind] = count;
  }
}
const keepHerd = change => function (...args) {
  const herd = countHerd(), result = change.apply(this, args);
  if (result === false || !Object.keys(herd).length) return result;
  bringHerd(herd);
  renderMap(); saveGame(true);
  const waiting = Object.keys(state.herd).length ? ' Algunas no caben y esperan.' : '';
  notify(`Tu manada te sigue.${waiting}`);
  return result;
};
startChapterTwo = keepHerd(startChapterTwo);
startChapterThree = keepHerd(startChapterThree);
startChapterFour = keepHerd(startChapterFour);
startChapterFive = keepHerd(startChapterFive);
startChapterSix = keepHerd(startChapterSix);
startChapterSeven = keepHerd(startChapterSeven);
startChapterEight = keepHerd(startChapterEight);
startHordeChapter = keepHerd(startHordeChapter);
// En el VII y en el VIII de la Horda el ejército se reparte después de empezar.
chooseCommand = keepHerd(chooseCommand);
chooseEightCastles = keepHerd(chooseEightCastles);

// --- Antes del druida ---
// En el II o en el III, la primera manada vencida le recuerda a Mara algo que todavía no sabe hacer.
const beastLore = (speaker, line) => ({ title: 'Lo que dicen los animales', lines: [
  ['Narración', 'La manada no vuelve a levantarse. Mara tarda en apartar la vista.'],
  [speaker, line],
  ['Mara', 'Eso me lo dijo alguien. Un verano entero sin enseñarme un solo conjuro: solo a callarme.'],
  ['Mara', 'Todavía no sé escuchar así. Él habría sabido qué estaban diciendo.']
] });
SCENES.c2Beasts = beastLore('Cazador del clan', 'Mi abuela no habría peleado. Apoyaba la vara en el suelo, les hablaba bajo y se echaban. Decía que un animal que hace ruido está diciendo algo.');
SCENES.c3Beasts = beastLore('Gorak', 'En mi clan había una vieja que no habría peleado. Apoyaba la vara en el suelo, les hablaba bajo y se echaban. Decía que un animal que hace ruido está diciendo algo.');
function tellBeastLore() {
  if (state.flags.beastLore || ![2, 3].includes(state.chapter) || beastPath()) return;
  state.flags.beastLore = true;
  playScene(`c${state.chapter}Beasts`);
}
