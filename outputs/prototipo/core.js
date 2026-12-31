// Datos del capítulo, estado de la partida y reglas de movimiento.

// El mapa del capítulo I está en maps/capitulo-01.js, en el formato de mapa.
const chapterOneMap = MapFormat.read(CHAPTER_ONE_DATA);
const locations = { ...chapterOneMap.locations };
let W = chapterOneMap.w;
let H = chapterOneMap.h;
const MAX_MOVE = 12;
const SAVE_KEY = 'cantoalba-save-v2';
const contentData = window.STRATEGY_CONTENT;
const maraProfile = contentData.heroProfiles.mara;
function chapterFlags() {
  return {
    bastionReady: false, armyReady: false, villageAsked: false, villageHelped: false, trailFound: false,
    banditsDefeated: false, goldGuardDefeated: false, crystalGuardDefeated: false, orcScoutsDefeated: false,
    towerOneTaken: false, lomasCleared: false, dawnCleared: false, towerTwoTaken: false, gateTaken: false, corralsTaken: false, forgeTaken: false, councilTaken: false, chapterTwoComplete: false, chiefBeaten: false, sorcererBeaten: false, curseKnown: false, ringGiven: false, choseReturn: false, choseStay: false, totemBone: false, totemSmoke: false, totemVoice: false, watch3: false, pass3: false, studiedElemental: false, pendingEnding: false, chapterComplete: false
  };
}
function initialWorld() { return { growth: 0, raid: null, lostSites: [] }; }
function createInitialState() {
  const startingHero = maraProfile.starting;
  return {
    screen: 'map', difficulty: chosenDifficulty(), growthFrom: null, mapRev: 5, chapter: 1, day: 1, move: MAX_MOVE, asleep: false, destination: null, campaignStarted: false,
    leader: 'mara', bench: null, lastBuildDay: {}, garrisons: { cantoalba: {} },
    resources: { gold: 700, wood: 8, stone: 6, essence: 1 },
    hero: { ...chapterOneMap.start }, lastSafePosition: { ...chapterOneMap.start }, heroHP: startingHero.hp, heroMaxHP: startingHero.hp, heroMagic: startingHero.magic, heroMaxMagic: startingHero.magic, heroStats: { power: 1, knowledge: 1, ...startingHero.stats, pendingChoice: false }, selected: { ...chapterOneMap.start },
    army: { spearmen: 8, archers: 4, pikes: 0, royalArchers: 0, swordsmen: 0, knights: 0, trebuchets: 0, griffins: 0, champions: 0, oathKnights: 0, royalTrebuchets: 0, royalGriffins: 0 }, recruitStock: { spearmen: 12, archers: 0, swordsmen: 8, knights: 0, trebuchets: 0, griffins: 0 }, buildings: new Set(['townHall', 'barracks', 'fort']), inventory: ['apprentice_robe'],
    equipment: { helmet: null, armor: null, pants: null, boots: null, gloves: null, rightWeapon: null, leftHand: null, amulet: null, rightRing: null, leftRing: null },
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(),
    flags: chapterFlags(), world: initialWorld(), skills: {}, spells: ['spark', 'heal', 'haste', 'shield'],
    magicSchools: { ...startingHero.magicSchools }, battle: null, clan: null, expedition: null, study: null, skirmish: null, wild: null, drained: 0, herd: {}, captains: null
  };
}
const state = createInitialState();

const encounterFlags = {
  lomasGuard: 'lomasCleared', dawnGuard: 'dawnCleared',
  quarryBandits: 'banditsDefeated', goldBandits: 'goldGuardDefeated', crystals: 'crystalGuardDefeated',
  orcScouts: 'orcScoutsDefeated', towerOne: 'towerOneTaken', towerTwo: 'towerTwoTaken'
};

const terrainOverrides = { ...chapterOneMap.terrain };

const terrainSymbols = { mountain: '▲', forest: '♧', hill: '⌃', marsh: '≈', water: '∿', road: '·', plains: '' };
const equipmentSlots = [
  ['helmet','Casco'],['armor','Armadura'],['pants','Pantalón'],['boots','Botas'],['gloves','Guantes'],
  ['rightWeapon','Arma derecha'],['leftHand','Mano izquierda'],['amulet','Amuleto'],['rightRing','Anillo derecho'],['leftRing','Anillo izquierdo']
];
const itemCatalog = {
  apprentice_robe: { name: 'Túnica de aprendiz', slot: 'armor', icon: '🥋', description: '+1 Sabiduría', bonuses: { knowledge: 1 } },
  watcher_ring: { name: 'Anillo del Vigía', slot: 'rightRing', icon: '💍', description: '+1 Ataque', bonuses: { attack: 1 } },
  mason_helmet: { name: 'Casco de cantero', slot: 'helmet', icon: '⛑', description: '+1 Defensa', bonuses: { defense: 1 } },
  elven_brooch: { name: 'Broche élfico', slot: 'amulet', icon: '🍃', description: '+1 Sabiduría', bonuses: { knowledge: 1 } },
  road_boots: { name: 'Botas de camino', slot: 'boots', icon: '🥾', description: '+2 de movimiento al día', bonuses: { move: 2 } },
  blue_stone: { name: 'Piedra de Luz Azul', slot: 'leftHand', icon: '💎', description: '+1 Potencia', bonuses: { power: 1 } },
  scout_gloves: { name: 'Guantes de la avanzada', slot: 'gloves', icon: '🧤', description: '+1 Defensa', bonuses: { defense: 1 } },
  tower_blade: { name: 'Daga del alcaide', slot: 'rightWeapon', icon: '🗡', description: '+1 Ataque', bonuses: { attack: 1 } }
};
function giveItem(id) {
  if (state.inventory.includes(id) || [state.equipment, state.bench?.equipment].some(worn => Object.values(worn || {}).includes(id))) return '';
  state.inventory.push(id);
  return ` Encuentras: ${itemCatalog[id].name}.`;
}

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
// Cuánto se ve: el héroe (menos en el III, donde se anda más a ciegas) y lo que ya es tuyo.
const HERO_SIGHT = 5, DIM_SIGHT = 4, CASTLE_SIGHT = 6, FORT_SIGHT = 5, SITE_SIGHT = 3;
function revealHoldings() {
  // La pantalla puede redibujarse antes de que carguen los castillos.
  if (typeof takenStrongholds !== 'function') return;
  const see = (at, reach) => { const [x, y] = at.split(',').map(Number); revealAround(x, y, reach); };
  const castles = takenStrongholds().filter(castle => locations[castle.at]?.type === 'stronghold').map(castle => castle.at);
  for (const [at, place] of Object.entries(locations)) {
    if (place.type === 'castle' || castles.includes(at)) see(at, CASTLE_SIGHT);
    else if (place.type === 'tower' && place.guard && state.flags[encounterFlags[place.guard]]) see(at, FORT_SIGHT);
  }
  for (const at of state.ownedSites) see(at, SITE_SIGHT);
}
function revealAround(x, y, reach = state.chapter === 3 ? DIM_SIGHT : HERO_SIGHT) {
  const side = Math.max(2, reach - 1);
  for (let yy = Math.max(0, y - side); yy <= Math.min(H - 1, y + side); yy++) {
    for (let xx = Math.max(0, x - side); xx <= Math.min(W - 1, x + side); xx++) {
      if (Math.abs(xx - x) + Math.abs(yy - y) <= reach) state.revealed.add(key(xx, yy));
    }
  }
}
function pathTo(tx, ty, budget = state.move) {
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
      if (['water', 'mountain'].includes(terrainAt(x, y))) continue;
      const cost = cur.cost + moveCost(x, y);
      if (cost > budget || (best.has(k) && best.get(k) <= cost)) continue;
      best.set(k, cost);
      queue.push({ x, y, cost, path: [...cur.path, { x, y, cost }] });
    }
  }
  return null;
}
function tileLocation(x, y) {
  const raid = state.world.raid;
  const enemy = rivalLocation(x, y);
  if (enemy) return enemy;
  if (chiefAt(key(x, y))) return chiefLocation();
  if (raid && raid.x === x && raid.y === y) return raidLocation();
  const captain = warlordLocation(x, y);
  if (captain) return captain;
  return locations[key(x, y)] || beastLocation(x, y) || undefined;
}
function hostileEncounter(location) {
  return location?.guard && (location.guard === 'raid' || !state.flags[encounterFlags[location.guard]]) ? location.guard : null;
}

function skillRank(id) { return state.skills?.[id] || 0; }
// Cada héroe lleva sus objetos: state.equipment son los del héroe activo; la mochila es común.
function equipmentBonus(stat, equipment = state.equipment) {
  return Object.values(equipment || {}).reduce((sum, itemId) => sum + (itemCatalog[itemId]?.bonuses?.[stat] || 0), 0);
}
function effectiveHeroStat(stat) { return (state.heroStats[stat] ?? 1) + equipmentBonus(stat); }
const maraEquipment = () => isLieutenant() ? state.bench.equipment : state.equipment;
// La magia es de Mara aunque en ese momento se esté moviendo el otro héroe.
function maxMagic() { return state.heroMaxMagic + 3 * ((state.heroStats.knowledge ?? 1) + equipmentBonus('knowledge', maraEquipment()) - 1) + 3 * skillRank('scholar'); }
const isLieutenant = () => state.leader === 'lieutenant';
function moveLimit(lieutenant, equipment) { return MAX_MOVE + equipmentBonus('move', equipment) + (lieutenant ? 0 : 2 * skillRank('logistics')); }
function maxMove() { return moveLimit(isLieutenant(), state.equipment); }
function heroMorale() { return (state.flags.bastionReady ? 1 : 0) + skillRank('leadership'); }
function heroLuck() { return (state.flags.villageHelped ? 1 : 0) + skillRank('luck'); }

const unitSpriteOrder = [
  'hero', 'spearmen', 'archers', 'pikes',
  'royalArchers', 'swordsmen', 'knights', 'trebuchets',
  'griffins', 'enemyArchers', 'raiders', 'sentinel',
  'wisp', 'ashguards', 'fortArchers', 'warden'
];

// Tropas sin dibujo propio todavía: toman prestado otro, teñido.
const spriteAliases = {};
const spriteArt = {}; // tropas con imagen propia
for (const id of ['champions', 'oathKnights', 'royalTrebuchets', 'royalGriffins']) spriteArt[id] = `art/humanos/tropa-${id}.webp`;
function unitSprite(kind) {
  const alias = spriteAliases[kind];
  if (alias) { const borrowed = unitSprite(alias.base); borrowed.style.filter = alias.filter; return borrowed; }
  const index = Math.max(0, unitSpriteOrder.indexOf(kind));
  const sprite = document.createElement('span');
  sprite.className = 'unit-sprite';
  sprite.style.backgroundPosition = `${(index % 4) * 100 / 3}% ${Math.floor(index / 4) * 100 / 3}%`;
  // Las tropas orcas tienen su propia lámina.
  const orc = ['orcRaider', 'orcArcher', 'orcBreaker', 'orcBoar'].indexOf({ clanRaiders: 'orcRaider', clanArchers: 'orcArcher', clanBoars: 'orcBoar', clanBreakers: 'orcBreaker', clanDevastators: 'orcRaider', clanStalkers: 'orcArcher', clanLinebreakers: 'orcBreaker', clanStormRiders: 'orcBoar' }[kind] || kind);
  if (orc >= 0) Object.assign(sprite.style, { backgroundImage: 'url("art/orcos.webp")', backgroundSize: '400% 100%', backgroundPosition: `${orc * 100 / 3}% 0` });
  if (kind === 'sorcerer') Object.assign(sprite.style, { backgroundImage: 'url("art/orc/shaman-2.webp")', backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '50%' });
  // Arietes y rocs del clan tienen dibujo propio.
  const own = { clanRam: 'ariete', clanAssaultRam: 'ariete-2', clanRoc: 'roc', clanAncientRoc: 'roc-2' }[kind];
  if (own) Object.assign(sprite.style, { backgroundImage: `url("art/orc/${own}.webp")`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' });
  if (spriteArt[kind]) Object.assign(sprite.style, { backgroundImage: `url("${spriteArt[kind]}")`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' });
  sprite.setAttribute('aria-hidden', 'true');
  return sprite;
}
