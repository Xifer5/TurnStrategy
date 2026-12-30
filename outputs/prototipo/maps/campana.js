// Mapas de la campaña dibujados a mano. Cada capítulo tiene su forma: I un valle que se estrecha,
// II una encrucijada, III un anillo alrededor del santuario.
// Terreno: . llanura · = camino · F bosque · H colina · S pantano · ~ agua · M montaña
const DRAWN_ROWS = {
  2: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMM...MMMMHHHHHHMM..~........M',
    'MMM...MMMM......MM..~........M',
    'MMMFF.MMMM..=...MM..~......==M',
    'MMMFF.MMMMH.=..HMM..~......=.M',
    'M..FF.MMMMH.=..HMM..~.MMMMM=.M',
    'M.....MMMMMM=.MMMM..~......=MM',
    'M.....MM....=.......~..HHHH=MM',
    'M.....MM....=.......~..HHHH=MM',
    'M===================~=======MM',
    'M.....MM....=.......~..HHHHHMM',
    'M.FFF.MMF...=.......~..HHHHHMM',
    'M.FFF.MMF...=.......~.......MM',
    'M.....MMF...=.......~........M',
    'MMMM..MM....=......S~.FFFF...M',
    'MMMM..MM.......SSFFS~.FFFF...M',
    'MMMM..MM.......SSFFS~.FFFF...M',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ],
  3: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'M..........................SSS.M',
    'M.........=================SSS.M',
    'M......HH.=...............=....M',
    'M......HH.=...MMMMMMMMMHH.=..MMM',
    'M..MMMM...=..MMMMMMMMMMHH.=..MMM',
    'M..MMMM...=..MMMMMMMMMMHH.=..MMM',
    'M.........=..MMMM.....MM..=....M',
    'M.........=..MMM......MM..=....M',
    'M===================..MM..=====M',
    'M.........=..MMM......MM..=....M',
    'MFF.......=..MMM.....MMM..=....M',
    'MFFMMMM...=..MMMMMMMMMMHH.=..MMM',
    'MFFMMMM...=..MMMMMMMMMMHH.=..MMM',
    'MFF.......=...MMMMMMMMM...=..MMM',
    'M.........=...............=....M',
    'M.....SSS.============FFF==....M',
    'M.....SSS.............FFF......M',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ]
};
function drawnTerrain(rows) {
  const names = { '.': 'plains', '=': 'road', F: 'forest', H: 'hill', S: 'marsh', '~': 'water', M: 'mountain' };
  return Object.fromEntries(rows.flatMap((row, y) => [...row].map((letter, x) => [`${x},${y}`, names[letter]])));
}
// Minas, cofres y campamentos opcionales de cada mapa.
const DRAWN_EXTRAS = {
  1: {"Veta apartada": "1,12", "Talas lejanas": "2,8", "Cofre perdido": "1,1", "Cofre perdido 2": "18,11", "Acopio abandonado": "13,6", "CAMP0": "14,13"},
  2: {"Veta apartada": "1,7", "Talas lejanas": "19,2", "Cantera del confín": "27,15", "Cofre perdido": "5,1", "Cofre perdido 2": "27,13", "Cofre perdido 3": "9,14", "Acopio abandonado": "4,15", "CAMP0": "18,12", "CAMP1": "25,3"},
  3: {"Veta apartada": "29,16", "Talas lejanas": "2,13", "Cantera del confín": "29,3", "Grieta azul": "28,11", "Cofre perdido": "23,16", "Cofre perdido 2": "28,7", "Cofre perdido 3": "7,6", "Acopio abandonado": "13,2", "CAMP0": "24,8", "CAMP1": "26,11"}
};

// Lo que se descubre al vencer: [x, y, alcance].
const REVEAL_AFTER = {
  gate1: [6, 9, 7], corrals: [12, 14, 6], forge: [12, 3, 6],
  totemBone: [18, 2, 7], totemSmoke: [26, 14, 7], totemVoice: [14, 16, 7]
};
function revealSector(scenario) {
  const sector = REVEAL_AFTER[scenario];
  if (sector && [2, 3].includes(state.chapter)) revealAround(...sector);
}

// --- Partidas guardadas con los mapas anteriores ---
const MAP_REV = 2;
const MAP_MOVES = {"1": {"2,4": "2,4", "4,1": "4,1", "6,1": "7,1", "7,5": "9,8", "8,9": "8,13", "9,1": "9,3", "0,3": "1,3", "1,6": "1,5", "4,6": "5,7", "5,3": "5,3", "6,6": "9,11", "10,8": "13,11", "13,3": "13,3", "14,1": "16,1", "14,8": "16,13", "13,10": "18,13", "14,10": "13,14", "13,4": "18,8", "16,5": "20,8", "18,5": "23,8", "19,5": "25,8", "3,2": "3,2", "7,9": "7,10", "11,2": "13,2", "15,9": "10,14", "3,5": "3,6", "9,6": "10,6", "11,7": "14,8", "15,3": "16,4", "4,13": "1,12", "10,14": "1,1", "20,14": "13,6", "21,9": "2,8", "23,4": "18,11"}, "2": {"6,7": "6,9", "10,11": "12,14", "12,2": "12,3", "16,7": "20,9", "21,7": "25,9", "23,4": "28,3", "4,5": "4,7", "13,11": "17,14", "19,5": "23,13", "4,9": "9,15", "7,3": "14,5", "10,4": "11,2", "14,2": "15,2", "3,8": "3,13", "8,6": "9,8", "12,9": "18,4", "14,5": "15,12", "18,9": "23,3", "8,8": "12,11", "10,9": "9,12", "11,5": "12,6", "15,7": "19,9", "4,15": "1,7", "10,16": "5,1", "21,16": "4,15", "25,15": "19,2", "27,10": "27,13"}, "3": {"7,7": "6,9", "12,2": "18,2", "13,11": "26,14", "7,11": "14,16", "2,2": "2,2", "3,12": "3,16", "14,12": "30,9", "21,7": "19,9", "15,7": "14,9", "10,5": "10,4", "4,7": "4,4", "11,9": "8,14", "14,2": "24,2", "19,7": "17,11", "5,9": "8,11", "11,2": "8,2", "4,15": "29,16", "9,17": "23,16", "19,17": "13,2", "24,15": "2,13", "28,14": "28,7", "28,4": "29,3"}};
// El héroe vuelve a la entrada; ejército, recursos y conquistas se conservan.
function migrateDrawnMap(saved) {
  state.mapRev = MAP_REV;
  const table = MAP_MOVES[state.chapter];
  if (saved.mapRev === MAP_REV || !table) return false;
  const move = list => [...list].map(k => table[k]).filter(Boolean);
  for (const name of ['visited', 'gathered', 'ownedSites']) state[name] = new Set(move(state[name]));
  state.world.lostSites = move(state.world.lostSites || []);
  state.world.raid = null;
  if (state.clan) state.clan.chief = null;
  state.battle = null;
  if (state.screen === 'battle') state.screen = 'map';
  const home = homeBase();
  for (const holder of [state, state.bench]) {
    if (!holder) continue;
    Object.assign(holder, { hero: { ...home }, lastSafePosition: { ...home }, destination: null });
  }
  state.selected = { ...home };
  state.revealed = new Set();
  revealAround(home.x, home.y);
  state.visited.add(key(home.x, home.y));
  centerMapAt(home.x, home.y);
  return true;
}
