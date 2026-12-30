// Mapas de la campaña dibujados a mano. Cada capítulo tiene su forma: I un valle que se estrecha,
// II una encrucijada, III un anillo alrededor del santuario, IV un puerto, V claros en el bosque
// y VI ese mismo bosque prolongado hacia el norte,
// VII la grieta y el abismo, VIII el reino partido por el río.
// Horda: 14 diagonal, 15 horquilla, 16 subida en zigzag, 17 la diagonal del 14 al revés.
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
  ],
  4: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MFFFFFFFFFFFHHHH........MM.....MMM',
    'MFF.....FFFFHHHH........MM...=.MMM',
    'MFF..=..FFFF............MM...=.MMM',
    'MFF..=..FFFF.....=============.MMM',
    'MFFFF=FFFFFF.....=......MMHHHHHHHM',
    'MFFFF=============..MM...........M',
    'M............MM..=..MM...........M',
    'M................=...............M',
    'M....===========================.M',
    'M....=...FFF.....=...............M',
    'M....=.......MM..=..MMFFF........M',
    'M....=.......MM..=..MMFFF..HHH...M',
    'M....=...........=.........HHH...M',
    'MSSSS=...........===========.....M',
    'M~~~~~~~~~=~~~~~~=~~~~~~=~~~~~...M',
    'M~~~~~~~~~=~~~~~~=~~~~~~=~~~~~~~~M',
    'M~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~M',
    'M~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~M',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ],
  5: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MFFFFFFFFMF.......MMFFFFF~FFFF....M',
    'MFF......MF.......MMFF...~FFFF..=.M',
    'MFF......MF...=...MMFF==.~FFF====.M',
    'MFF..=...MF...=...FFFF=..~FFF=....M',
    'MFF..=...MFFHH=========FF~FFF=FFFFM',
    'MFFFF=FFFFFF===HFFFF=FF~~~F..=..FFM',
    'MFFFF=FFFFFF=FFFF~~~=~~~FFF..=..FFM',
    'M....=.FF...=FFFF~~~=~~~FFF..=..FFM',
    'M......FF...=FFFF~~.=.~~FFF..=..FFM',
    'M..=================..~~FFFFF=FFFFM',
    'M......F=FFFFFFFF~~...~~FFFFF=FFFFM',
    'M......F=FFFFFFFF~~~~~~~~~FFF=FFFFM',
    'MFFFFFFF=FFFFFFFF~~~~~~~F~...=..FFM',
    'MFFFFFFF=FFFFFFFFFFFFFFFF~...=..FFM',
    'MFFF....=.FFFFF.......FFF~...=..FFM',
    'MFFF..========================..FFM',
    'MFFF......FFMMF...=...SSS~......FFM',
    'MFFF......FFMMF.......SSS~FFFFFFFFM',
    'MFFFFFFFFFFFMMF.......SSS~FFFFFFFFM',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ],
  6: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'M.FFFFF......MM.......MM......HHHH..M',
    'M.FFFFF......MM...=...MM......HHHH..M',
    'M.................=.................M',
    'MMMMMMMMMMMMMMMMMM=MMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMM=MMMMMMMMMMMMMMMMMM',
    'M.~~~~~~...~.FFF..=......MM..=..MMMMM',
    'M.~~~~~~.=====================..MMMMM',
    'M.~~~~~~~~~~.FFF..=........HHH..MMMMM',
    'M.................=.............MMMMM',
    'MFFFFFFFFMF.......=MFFFFF~FFFF....MMM',
    'MFF......MF.......=MFF...~FFFF..=.MMM',
    'MFF......MF...=...=MFF==.~FFF====.MMM',
    'MFF..=...MF...=====FFF=..~FFF=....MMM',
    'MFF..=...MFFHH=========FF~FFF=FFFFMMM',
    'MFFFF=FFFFFF===HFFFF=FF~~~F..=..FFMMM',
    'MFFFF=FFFFFF=FFFF~~~=~~~FFF..=..FFMMM',
    'M....=.FF...=FFFF~~~=~~~FFF..=..FFMMM',
    'M......FF...=FFFF~~.=.~~FFF..=..FFMMM',
    'M..=================..~~FFFFF=FFFFMMM',
    'M......F=FFFFFFFF~~...~~FFFFF=FFFFMMM',
    'M......F=FFFFFFFF~~~~~~~~~FFF=FFFFMMM',
    'MFFFFFFF=FFFFFFFF~~~~~~~F~...=..FFMMM',
    'MFFFFFFF=FFFFFFFFFFFFFFFF~...=..FFMMM',
    'MFFF....=.FFFFF.......FFF~...=..FFMMM',
    'MFFF..========================..FFMMM',
    'MFFF......FFMMF...=...SSS~......FFMMM',
    'MFFF......FFMMF.......SSS~FFFFFFFFMMM',
    'MFFFFFFFFFFFMMF.......SSS~FFFFFFFFMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ],
  7: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MHHHHHH......FFF........FFFFFFFFFFFFFFM',
    'MHHHHHH......FFF........FFFFFFFFFFFFFFM',
    'M.................................FFFFM',
    'M.......=======================...FFFFM',
    'M..................=..............FFFFM',
    'MHHH...............=..............FFFFM',
    'MHHH...............=..............FFFFM',
    'MHHH...............=..................M',
    'MMMMMMMMMMMMMMMMMMM=MMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMM=MMMMMMMMMMMMMMMMMMM',
    'MMMMMMM.....~~MMM..=..MMM~~.....MMMMMMM',
    'MMMMMMM.....~~.....=.....~~.....MMMMMMM',
    'M........MM.~~.....=.....~~.MM........M',
    'MSSS.....MM.~~SS...=...SS~~.MM.....SSSM',
    'MSSS........~~SS...=...SS~~........SSSM',
    'M...........~~.....=.....~~...........M',
    'M....=============================....M',
    'M....=......~~.....=.....~~......=....M',
    'M....=..HHH.~~.....=.....~~.HHH..=....M',
    'M....=..HHH.~~~~~~~=~~~~~~~.HHH..=....M',
    'M....=..HHH.~~~~~~~=~~~~~~~.HHH..=....M',
    'M....=......~~~~~~~=~~~~~~~......=....M',
    'M....=......~~~~~..=..~~~~~......=....M',
    'M...........~~~~~..=..~~~~~...........M',
    'M.MMM.......~~~~~..=..~~~~~.......MMMMM',
    'M.MMM...MMMM~~~~~.....~~~~~.......MMMMM',
    'M.MMM...MMMM~~~~~~~~~~~~~~~.......MMMMM',
    'M.MMM...MMMM~~~~~~~~~~~~~~~.......MMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ],
  8: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMM..FFFFFFF.~~...MM..........M',
    'MMMMMMMMMMMM..FFFFFFF.~~...MM..........M',
    'MMMMMMMMMMMM.FF....FF.~~...MM..........M',
    'MHHH.....HHH.FF..=.FF.~~...MM..........M',
    'M........HHH.FF..=.FF.~~...MM......=...M',
    'M.......=....FF..=.FF.~~...MM......=FFFM',
    'M.......=....FF..=.FF.~~...MM......=FFFM',
    'MMMMMM..=........=....~~...MM......=FFFM',
    'MMMMMM..============================...M',
    'MMMMMM..=MMM..........~~=..MM..........M',
    'M.......=MMM..........~~=..MM..........M',
    'M.......=..MM.........~~=..MMMMMMMMMMMMM',
    'M.......=..MM.........~~=..MMMMMMMMMMMMM',
    'M.......=HHHHH........~~=..............M',
    'M.......=HHHHH........~~=SSS......SSS..M',
    'M.......=HHHHH........~~=SSS......SSS..M',
    'MFFFF...=.............~~=SSS...........M',
    'MFFFF...=FFF..........~~=..............M',
    'MFFFF...=FFF..........~~=.....MMMMMMMMMM',
    'M.......=FFF..........~~=.....MMMMMMMMMM',
    'M.......=.............~~=.....MM.......M',
    'M.......=.............~~=.....MM.......M',
    'M.......=.............~~=.....MM.......M',
    'M.....=============================....M',
    'MHHHH.................~~......MM..=....M',
    'MHHHH.................~~FFF...MM..=....M',
    'MHHHH.................~~FFF...MM.SSSS..M',
    'M.......~~~~~~~~~~~~S.~~FFF...MM.SSSS..M',
    'M.......~~~~~~~~~~~~S.~~FFF...MM.SSSS..M',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ],
  14: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'M...............MMMMHMMMMMMHMMMMMM',
    'M...........FFF..MMHMMMMMM......MM',
    'M..=======..FFF....MMMMMMH......HM',
    'M........=..FFF......MMMHM...=..MM',
    'M........=............MHMM...=..MM',
    'M........=..............MMMMM=MMMM',
    'M........=................MMH=MMMM',
    'M........========...FFF....HM=MMMM',
    'M....HHH.=......=...FFF......=MMMM',
    'MM...HHH.=......=...FFF......=.MHM',
    'MMMF.HHH.=......=............=..MM',
    'MFMMM....=......=............=...M',
    'MMMMFM====......==============...M',
    'MMFMMM=FM...............=........M',
    'MM....=.................=........M',
    'MM....=...MSSSS.........=........M',
    'MF....=...MSSSS.........=........M',
    'MM........MMMMF.........========.M',
    'MM........MMFMMMM................M',
    'MM........FMMMMFMMM..............M',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ],
  15: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MSSS.FFFFMM..MM............HHHHHHHM',
    'MSSS.FFFF....MM............HHHHHHHM',
    'MSSS.FFFF..................HHHHHHHM',
    'M....FF=====================......M',
    'M......=...................=......M',
    'MMMMM..=..............MM...=......M',
    'MMMMM..=..............MM...=......M',
    'M......=.MMMMMMMMMMMMMMMMM.=......M',
    'M......=.MMMMMMMMMMMMMMMMM.=......M',
    'M......=.MMMMMMMMMMMMMMMMM.=......M',
    'M..=====.MMMMMMMMMMMMMMMMM.=====..M',
    'M......=.MMMMMMMMMMMMMMMMM.=......M',
    'M......=.MMMMMMMMMMMMMMMMM.=......M',
    'M......=.MMMMMMMMMMMMMMMMM.=......M',
    'MMMMM..=..............MM...=......M',
    'MMMMM..=..............MM...=......M',
    'M......=...................=......M',
    'M......======================..FFFM',
    'M....FFFF...............HH..=..FFFM',
    'M....FFFF....MM.........HH..=..FFFM',
    'M....FFFF....MM.........HH.....FFFM',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ],
  16: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MFFFF.........HHHHH.................M',
    'MFFFF...............................M',
    'M...............................===.M',
    'M...............................=...M',
    'M...............................=...M',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM..=...M',
    'MMMMMMMMMMMMMMMMMMM.=.MMMMMMMM..=...M',
    'MMMMMMMMMMMMMMMMMMM.=.MMMMMMMM..=.FFM',
    'M...................=...........=.FFM',
    'M...................=...........=.FFM',
    'M....============================.FFM',
    'MHH..=..............................M',
    'MHH..=..MMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MHH..=..MMMMMMMMM.=.MMMMMMMMMMMMMMMMM',
    'MHH..=..MMMMMMMMM.=.MMMMMMMMMMMMMMMMM',
    'MHH..=............=...............SSM',
    'M....============================.SSM',
    'M...............................=.SSM',
    'MMMMMMMMMMMM.MMMMMMMMMMMMMMMMM..=.SSM',
    'MMMMMMMMMMM.=.MMMMMMMMMMMMMMMM..=...M',
    'MMMMMMMMMMM.=.MMMMMMMMMMMMMMMM..=FFFM',
    'M...........=...................=FFFM',
    'M..==============================FFFM',
    'M................................FFFM',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
  ],
  17: [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'M...............MMMMHMMMMMMHMMMMM.HHHHM',
    'M...........FFF..MMHMMMMMM......M.HHHHM',
    'M..=======..FFF....MMMMMMH......H.HHHHM',
    'M........=..FFF......MMMHM...=..M.HHHHM',
    'M........=............MHMM...=..M.HHHHM',
    'M........=..............MMMMM=MMM.HHHHM',
    'M........=................MMH=MMM.....M',
    'M........========...FFF....HM=MMM.....M',
    'M....HHH.=......=...FFF......=MMM.....M',
    'MM...HHH.=......=...FFF......=.MH.....M',
    'MMMF.HHH.=......=............=..M.....M',
    'MFMMM....=......=............=......FFM',
    'MMMMFM====......==============......FFM',
    'MMFMMM=FM...............=...........FFM',
    'MM....=.................=...........FFM',
    'MM....=...MSSSS.........=...........FFM',
    'MF....=...MSSSS.........=...........FFM',
    'MM........MMMMF.........========....FFM',
    'MM........MMFMMMM..............=......M',
    'MM........FMMMMFMMM............=......M',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM=M.....M',
    'MMMMMMMMMMMMMMMMMMM.......MMM..=......M',
    'MMMMMMMMMMMMMMMMMMM.FFFFF.MMM..=......M',
    'MMMMMMMMMMMMMMMMMMM.FFFFF......=......M',
    'MMMMMMMMMMMMMMMMMMM.FFFFF......======.M',
    'MMMMMMMMMMMMMMMMMMM.FFFFF.............M',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'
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
  3: {"Veta apartada": "29,16", "Talas lejanas": "2,13", "Cantera del confín": "29,3", "Grieta azul": "28,11", "Cofre perdido": "23,16", "Cofre perdido 2": "28,7", "Cofre perdido 3": "7,6", "Acopio abandonado": "13,2", "CAMP0": "24,8", "CAMP1": "26,11"},
  4: {"Veta apartada": "2,8", "Talas lejanas": "10,2", "Cantera del confín": "30,6", "Cofre perdido": "10,13", "Cofre perdido 2": "24,13", "Acopio abandonado": "14,2", "Acopio abandonado 2": "27,11"},
  5: {"Veta apartada": "31,16", "Talas lejanas": "16,19", "Cantera del confín": "31,4", "Cofre perdido": "2,12", "Cofre perdido 2": "30,7", "Cofre perdido 3": "7,3", "Acopio abandonado": "4,18", "Acopio abandonado 2": "21,15", "CAMP0": "27,13", "CAMP1": "16,2"},
  6: {"Veta apartada": "33,28", "Talas lejanas": "16,28", "Cantera del confín": "31,13", "Cofre perdido": "4,2", "Cofre perdido 2": "33,3", "Cofre perdido 3": "2,21", "Acopio abandonado": "14,8", "Acopio abandonado 2": "28,8", "CAMP0": "27,22", "CAMP1": "24,7", "CAMP2": "9,2"},
  7: {"Veta apartada": "10,24", "Talas lejanas": "3,7", "Cantera del confín": "28,24", "Grieta azul": "21,14", "Cofre perdido": "2,23", "Cofre perdido 2": "36,23", "Cofre perdido 3": "20,24", "Acopio abandonado": "8,15", "Acopio abandonado 2": "30,15", "CAMP0": "7,20", "CAMP1": "31,20", "CAMP2": "16,18"},
  8: {"Veta apartada": "37,23", "Talas lejanas": "2,22", "Cantera del confín": "37,17", "Grieta azul": "26,3", "Cofre perdido": "19,26", "Cofre perdido 2": "4,6", "Cofre perdido 3": "36,14", "Cofre perdido 4": "25,28", "Acopio abandonado": "19,12", "Acopio abandonado 2": "27,21", "CAMP0": "26,18", "CAMP1": "32,16", "CAMP2": "31,3"}
};

// Lo que se descubre al vencer: [x, y, alcance].
const REVEAL_AFTER = {
  gate1: [6, 9, 7], corrals: [12, 14, 6], forge: [12, 3, 6],
  totemBone: [18, 2, 7], totemSmoke: [26, 14, 7], totemVoice: [14, 16, 7],
  lakeBeacon: [9, 6, 8], sierraBeacon: [29, 6, 8], mirrorGate: [18, 3, 5],
  rift: [19, 13, 6], emberRoad: [8, 20, 7], chainRoad: [30, 20, 7],
  eCorridor: [33, 7, 7], ePass: [34, 25, 6],
  h5GateA: [31,11, 4], h5GateB: [31,11, 4], h6FortA: [20,7, 5], h6FortB: [34,3, 5],
  h7Demons: [16,10, 5], h7Block: [3,3, 5]
};
function revealSector(scenario) {
  const sector = REVEAL_AFTER[scenario];
  if (sector && [2, 3, 6, 7, 8, 15, 16, 17].includes(state.chapter)) revealAround(...sector);
}

// --- Partidas guardadas con los mapas anteriores ---
// Con qué versión se redibujó cada capítulo: una partida anterior a ella se recoloca.
const MAP_REV = 5, MAP_DRAWN_IN = { 1: 2, 2: 2, 3: 2, 4: 3, 5: 3, 6: 3, 7: 4, 8: 4, 14: 5, 15: 5, 16: 5, 17: 5 };
const MAP_MOVES = {"1": {"2,4": "2,4", "4,1": "4,1", "6,1": "7,1", "7,5": "9,8", "8,9": "8,13", "9,1": "9,3", "0,3": "1,3", "1,6": "1,5", "4,6": "5,7", "5,3": "5,3", "6,6": "9,11", "10,8": "13,11", "13,3": "13,3", "14,1": "16,1", "14,8": "16,13", "13,10": "18,13", "14,10": "13,14", "13,4": "18,8", "16,5": "20,8", "18,5": "23,8", "19,5": "25,8", "3,2": "3,2", "7,9": "7,10", "11,2": "13,2", "15,9": "10,14", "3,5": "3,6", "9,6": "10,6", "11,7": "14,8", "15,3": "16,4", "4,13": "1,12", "10,14": "1,1", "20,14": "13,6", "21,9": "2,8", "23,4": "18,11"}, "2": {"6,7": "6,9", "10,11": "12,14", "12,2": "12,3", "16,7": "20,9", "21,7": "25,9", "23,4": "28,3", "4,5": "4,7", "13,11": "17,14", "19,5": "23,13", "4,9": "9,15", "7,3": "14,5", "10,4": "11,2", "14,2": "15,2", "3,8": "3,13", "8,6": "9,8", "12,9": "18,4", "14,5": "15,12", "18,9": "23,3", "8,8": "12,11", "10,9": "9,12", "11,5": "12,6", "15,7": "19,9", "4,15": "1,7", "10,16": "5,1", "21,16": "4,15", "25,15": "19,2", "27,10": "27,13"}, "3": {"7,7": "6,9", "12,2": "18,2", "13,11": "26,14", "7,11": "14,16", "2,2": "2,2", "3,12": "3,16", "14,12": "30,9", "21,7": "19,9", "15,7": "14,9", "10,5": "10,4", "4,7": "4,4", "11,9": "8,14", "14,2": "24,2", "19,7": "17,11", "5,9": "8,11", "11,2": "8,2", "4,15": "29,16", "9,17": "23,16", "19,17": "13,2", "24,15": "2,13", "28,14": "28,7", "28,4": "29,3"}, "4": {"7,5": "17,7", "7,8": "17,12", "2,2": "5,3", "12,2": "29,2", "2,5": "5,11", "13,5": "31,9", "4,14": "2,8", "8,16": "10,13", "16,16": "14,2", "20,14": "10,2", "25,15": "24,13", "25,7": "30,6", "23,3": "27,11"}, "5": {"2,9": "3,10", "17,9": "18,17", "15,5": "20,10", "6,2": "14,3", "18,2": "32,2", "12,9": "12,16", "15,3": "20,6", "4,9": "5,9", "13,2": "27,7", "7,8": "6,17", "2,4": "4,4", "14,8": "23,3", "5,8": "9,9", "10,2": "12,2", "18,4": "27,15", "4,15": "31,16", "8,17": "2,12", "16,17": "4,18", "20,15": "16,19", "24,17": "30,7", "28,11": "31,4", "26,7": "21,15", "28,3": "7,3"}, "6": {"2,9": "3,19", "17,9": "18,26", "15,5": "20,19", "6,2": "14,12", "4,9": "5,18", "13,2": "27,16", "7,8": "6,26", "2,4": "4,13", "14,8": "23,12", "5,8": "9,18", "10,2": "12,11", "18,4": "27,24", "11,7": "9,6", "17,6": "29,6", "12,2": "18,5", "18,2": "18,2", "3,15": "33,28", "7,17": "4,2", "15,17": "14,8", "18,15": "16,28", "22,17": "33,3", "29,15": "31,13", "27,11": "28,8", "29,7": "2,21"}, "7": {"3,1": "8,4", "16,1": "30,4", "9,4": "19,9", "6,8": "12,17", "12,8": "26,17", "3,9": "5,23", "16,9": "33,23", "9,11": "19,25", "6,1": "13,4", "1,3": "3,4", "18,3": "35,8", "13,3": "25,6", "9,0": "19,1", "1,6": "2,17", "18,6": "36,17", "10,6": "17,14", "3,16": "10,24", "7,18": "2,23", "14,18": "8,15", "18,16": "3,7", "21,18": "36,23", "28,18": "28,24", "28,14": "30,15", "30,10": "20,24", "30,3": "21,14"}, "8": {"3,10": "6,24", "3,3": "8,6", "11,2": "17,4", "17,3": "35,5", "15,3": "28,9", "9,10": "15,24", "16,10": "31,24", "19,12": "34,26", "6,10": "11,23", "7,3": "12,7", "3,7": "3,15", "11,7": "17,15", "1,7": "2,13", "20,2": "37,2", "3,17": "37,23", "7,19": "19,26", "14,19": "19,12", "17,17": "2,22", "21,19": "4,6", "27,19": "37,17", "29,17": "27,21", "31,14": "36,14", "31,7": "26,3", "29,3": "25,28"}, "14": {"30,13": "31,18", "5,4": "5,6", "3,16": "3,16", "10,17": "12,10", "13,5": "13,13", "3,2": "8,19", "16,2": "19,11", "14,14": "28,3", "19,16": "20,6", "22,4": "26,16", "24,13": "14,6", "31,17": "21,16", "28,6": "29,9", "31,3": "30,5", "21,9": "32,20"}, "15": {"16,3": "18,4", "17,17": "18,18", "31,9": "31,11", "6,5": "4,4", "4,16": "4,18", "11,18": "12,6", "13,5": "11,3", "3,3": "2,2", "17,3": "24,3", "15,15": "24,6", "20,17": "22,19", "23,4": "12,16", "25,14": "32,6", "32,18": "32,15", "29,7": "29,7", "32,3": "25,19", "22,9": "16,21"}, "16": {"17,3": "18,14", "23,18": "20,7", "33,9": "34,3", "6,5": "9,24", "4,17": "34,22", "11,19": "27,18", "14,5": "22,23", "3,3": "2,2", "18,3": "7,9", "16,16": "34,9", "21,18": "13,11", "24,4": "28,10", "27,15": "2,14", "33,19": "24,24", "30,7": "24,4", "34,3": "9,2", "23,10": "17,24"}, "17": {"15,8": "24,16", "26,15": "16,10", "36,19": "3,3", "6,5": "5,6", "4,18": "3,16", "12,20": "12,10", "15,6": "34,23", "3,3": "8,19", "19,3": "19,11", "16,17": "28,3", "22,18": "20,6", "26,5": "26,16", "28,15": "36,8", "35,20": "21,16", "32,7": "29,9", "36,3": "30,5", "24,10": "36,20"}};
// El héroe vuelve a la entrada; ejército, recursos y conquistas se conservan.
function migrateDrawnMap(saved) {
  state.mapRev = MAP_REV;
  const table = MAP_MOVES[state.chapter];
  if (!table || (saved.mapRev || 1) >= MAP_DRAWN_IN[state.chapter]) return false;
  const move = list => [...list].map(k => table[k]).filter(Boolean);
  for (const name of ['visited', 'gathered', 'ownedSites']) state[name] = new Set(move(state[name]));
  state.world.lostSites = move(state.world.lostSites || []);
  state.world.raid = null;
  if (state.clan) state.clan.chief = null;
  state.battle = null;
  if (state.screen === 'battle') state.screen = 'map';
  const home = homeBase(), leader = state.leader;
  state.leader = isLieutenant() ? 'mara' : 'lieutenant';
  const other = homeBase();
  state.leader = leader;
  for (const [holder, spot] of [[state, home], [state.bench, other]]) {
    if (!holder) continue;
    Object.assign(holder, { hero: { ...spot }, lastSafePosition: { ...spot }, destination: null });
  }
  state.selected = { ...home };
  state.revealed = new Set();
  revealAround(home.x, home.y);
  state.visited.add(key(home.x, home.y));
  centerMapAt(home.x, home.y);
  return true;
}
