// Datos del capítulo, estado de la partida y reglas de movimiento.

let W = 20;
let H = 12;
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
    screen: 'map', chapter: 1, day: 1, move: MAX_MOVE, asleep: false, destination: null, campaignStarted: false,
    leader: 'mara', bench: null, lastBuildDay: {}, garrisons: { cantoalba: {} },
    resources: { gold: 700, wood: 8, stone: 6, essence: 1 },
    hero: { ...startingHero.position }, lastSafePosition: { ...startingHero.position }, heroHP: startingHero.hp, heroMaxHP: startingHero.hp, heroMagic: startingHero.magic, heroMaxMagic: startingHero.magic, heroStats: { power: 1, knowledge: 1, ...startingHero.stats, pendingChoice: false }, selected: { ...startingHero.position },
    army: { spearmen: 8, archers: 4, pikes: 0, royalArchers: 0, swordsmen: 0, knights: 0, trebuchets: 0, griffins: 0 }, recruitStock: { spearmen: 12, archers: 0, swordsmen: 8, knights: 0, trebuchets: 0, griffins: 0 }, buildings: new Set(['townHall', 'barracks', 'fort']), inventory: ['apprentice_robe'],
    equipment: { helmet: null, armor: null, pants: null, boots: null, gloves: null, rightWeapon: null, leftHand: null, amulet: null, rightRing: null, leftRing: null },
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(),
    flags: chapterFlags(), world: initialWorld(), skills: {}, spells: ['spark', 'heal', 'haste', 'shield'],
    magicSchools: { ...startingHero.magicSchools }, battle: null, clan: null, expedition: null, study: null
  };
}
const state = createInitialState();

// Capítulo I: Cantoalba al oeste, la frontera orca al este, cerrada por dos torres.
const locations = {
  '2,4': { name: 'Bastión de Cantoalba', type: 'castle', description: 'El bastión más pobre del reino: la puerta no cierra, el almacén está casi vacío y apenas hay donde entrenar.' },
  '4,1': { name: 'Atalaya del vigía', type: 'artifact', description: 'La torre está derruida, pero un pequeño anillo de plata sigue oculto entre las piedras.' },
  '6,1': { name: 'Santuario de las brasas', type: 'study', description: 'Las runas del altar enseñan a concentrar la energía elemental. Una ofrenda de esencia puede profundizar la maestría.' },
  '7,5': { name: 'Aldea del Vado', type: 'village', description: 'Sus canteros llevan meses sin trabajar: unos saqueadores ocuparon la cantera gris, al norte.' },
  '8,9': { name: 'Rastro del consejero', type: 'trail', description: 'Un campamento apagado junto al camino del sur. Alguien talló en un tronco una marca de trazo élfico.' },
  '9,1': { name: 'Cantera gris de la aldea', type: 'stone', guard: 'quarryBandits', description: 'La cantera de la que vivía la Aldea del Vado. Aún queda piedra aprovechable.' },
  '0,3': { name: 'Mina de oro del Oeste', type: 'gold', description: 'Una veta de oro junto al camino occidental. Reclámala para financiar las obras de Cantoalba.' },
  '1,6': { name: 'Aserradero del Robledal', type: 'wood', description: 'Un campamento maderero abandonado, cercano al bastión.' },
  '4,6': { name: 'Cantera de Cantoalba', type: 'stone', description: 'Piedra de buena calidad al sur del bastión.' },
  '5,3': { name: 'Claro de los leñadores', type: 'wood', description: 'Árboles marcados para tala, a un paso del camino.' },
  '6,6': { name: 'Cristales del Arroyo', type: 'essence', description: 'Cristales de esencia afloran junto al arroyo.' },
  '10,8': { name: 'Mina de oro del Valle', type: 'gold', guard: 'goldBandits', description: 'La explotación más rica al oeste de las torres.' },
  '13,3': { name: 'Aserradero de Pinos Altos', type: 'wood', description: 'Una reserva de madera en los bosques de la frontera.' },
  '14,1': { name: 'Yacimiento de Luz Azul', type: 'essence', guard: 'crystals', description: 'Una veta de cristales. Algo antiguo se mueve entre ellos.' },
  '14,8': { name: 'Cantera de las Lomas', type: 'stone', description: 'Amplios bancos de piedra para las ampliaciones del bastión.' },
  '13,10': { name: 'Mina de oro del Amanecer', type: 'gold', description: 'Las colinas del sureste esconden otra fuente de oro.' },
  '14,10': { name: 'Cristales de la Frontera', type: 'essence', description: 'Un yacimiento remoto para las obras más avanzadas.' },
  '13,4': { name: 'Avanzada orca', type: 'orcCamp', guard: 'orcScouts', description: 'Una patrulla vigila los accesos al paso.' },
  '16,5': { name: 'Torre de la entrada', type: 'tower', guard: 'towerOne', description: 'La primera de las dos torres que cierran el paso. Sin la segunda, el camino sigue sin ser seguro.' },
  '18,5': { name: 'Torre de la salida', type: 'tower', guard: 'towerTwo', description: 'Domina la boca oriental del paso. Si cae, el camino queda abierto.' },
  '19,5': { name: 'Tierras orcas', type: 'frontier', description: 'Un territorio que Mara no conoce y que ningún otro ejército quiere pisar.' }
};
// Cofres, montones y guardias menores.
Object.assign(locations, {
  '3,2': { name: 'Cofre del leñador', type: 'chest', gold: 300, description: 'Un cofre escondido entre las raíces.' },
  '7,9': { name: 'Cofre del camino', type: 'chest', gold: 400, description: 'Cayó de una carreta que nunca volvió.' },
  '11,2': { name: 'Cofre de la frontera', type: 'chest', gold: 500, description: 'Sellado con una marca antigua.' },
  '15,9': { name: 'Cofre enterrado', type: 'chest', gold: 600, description: 'Alguien lo enterró con prisa.' },
  '3,5': { name: 'Leña apilada', type: 'pile', resource: 'wood', amount: 4, description: 'Troncos secos junto al camino.' },
  '9,6': { name: 'Bloques abandonados', type: 'pile', resource: 'stone', amount: 4, description: 'Piedra ya cortada.' },
  '11,7': { name: 'Bolsa perdida', type: 'pile', resource: 'gold', amount: 150, description: 'Monedas desparramadas.' },
  '15,3': { name: 'Esquirlas de esencia', type: 'pile', resource: 'essence', amount: 2, description: 'Brillan entre la hierba.' }
});
Object.assign(locations['14,8'], { guard: 'lomasGuard' });
Object.assign(locations['13,10'], { guard: 'dawnGuard' });
const encounterFlags = {
  lomasGuard: 'lomasCleared', dawnGuard: 'dawnCleared',
  quarryBandits: 'banditsDefeated', goldBandits: 'goldGuardDefeated', crystals: 'crystalGuardDefeated',
  orcScouts: 'orcScoutsDefeated', towerOne: 'towerOneTaken', towerTwo: 'towerTwoTaken'
};

const terrainOverrides = {
  '2,4': 'road', '3,4': 'road', '4,4': 'road', '5,4': 'road', '6,4': 'road', '7,4': 'road',
  '7,5': 'road', '8,5': 'marsh', '8,4': 'water', '8,3': 'water', '9,1': 'hill',
  '5,3': 'forest', '4,2': 'forest', '3,2': 'forest', '9,3': 'forest', '4,1': 'hill'
};
// Caminos transitables hacia las explotaciones y el paso.
for (let x = 0; x < W; x++) terrainOverrides[key(x, 7)] = 'road';
for (let y = 0; y < H; y++) terrainOverrides[key(12, y)] = 'road';
for (let x = 12; x < W; x++) terrainOverrides[key(x, 5)] = 'road';
for (const [x, y] of [[0,3],[0,4],[1,4],[1,5],[1,6],[4,5],[4,6],[6,5],[6,6],[8,8],[8,9],[9,7],[10,8],[13,3],[13,4],[14,1],[14,8],[13,10],[14,10]]) terrainOverrides[key(x,y)] = 'road';
// La cordillera cierra el este: solo se cruza por el paso de la fila 6.
for (let x = 16; x <= 18; x++) for (let y = 0; y < H; y++) if (y !== 5) terrainOverrides[key(x, y)] = 'mountain';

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
function revealAround(x, y) {
  for (let yy = Math.max(0, y - 2); yy <= Math.min(H - 1, y + 2); yy++) {
    for (let xx = Math.max(0, x - 2); xx <= Math.min(W - 1, x + 2); xx++) {
      if (Math.abs(xx - x) + Math.abs(yy - y) <= 3) state.revealed.add(key(xx, yy));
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
  if (chiefAt(key(x, y))) return chiefLocation();
  return raid && raid.x === x && raid.y === y ? raidLocation() : locations[key(x, y)];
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
  sprite.setAttribute('aria-hidden', 'true');
  return sprite;
}
