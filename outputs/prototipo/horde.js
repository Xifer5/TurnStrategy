// Rama de la horda, capítulos IV a VII (outputs/campana-rama-horda-capitulos-04-08.md).
// Por dentro son los capítulos 14 a 17, para no mezclarse con la rama de las reliquias.
// Cada uno es un conjunto de datos: castillo base, posiciones que vencer y escenas.

const hordeChapter = () => state.chapter >= 14;
const hordeBranch = () => Boolean(state.flags?.choseStay);
// Hasta qué capítulo común llega la historia: en la horda no ha pasado nada de la rama de las reliquias.
const mainChapter = () => hordeBranch() ? Math.min(state.chapter, 3) : state.chapter;
const HORDE_LORD = 'Kharzug';
const DWARF_KING = 'Bórek';

// --- Enanos. Pintados por el autor (work/make-dwarf-paint.py). ---
// [clave, nombre, nivel, coste, por semana, silueta equivalente, papel, combate]
const DWARF_REGULAR = [
  ['dwarfWarriors', 'Guerreros enanos', 1, { gold: 55 }, 12, 'spearmen', 'Duros de tumbar', { hp: 11, attack: 5, defense: 6, damage: [2, 3], speed: 4 }],
  ['dwarfCrossbows', 'Ballesteros', 2, { gold: 90 }, 7, 'archers', 'Disparo que pesa', { hp: 9, attack: 7, defense: 5, damage: [2, 4], speed: 4, shots: 12 }],
  ['dwarfShields', 'Portaescudos', 3, { gold: 110 }, 6, 'pikes', 'Un muro', { hp: 18, attack: 6, defense: 11, damage: [2, 4], speed: 3 }],
  ['dwarfRiders', 'Jinetes de carnero', 4, { gold: 190 }, 3, 'knights', 'Embisten', { hp: 30, attack: 9, defense: 9, damage: [5, 8], speed: 6, abilities: ['charge'] }],
  ['dwarfCannon', 'Cañón de forja', 5, { gold: 260, wood: 2 }, 1, 'trebuchets', 'Derriba puertas', { hp: 40, attack: 11, defense: 8, damage: [10, 14], speed: 2, shots: 8, abilities: ['noRangePenalty', 'breaker'] }],
  ['dwarfGolem', 'Gólem rúnico', 6, { gold: 480, stone: 2 }, 1, 'griffins', 'No se cansa', { hp: 70, attack: 12, defense: 13, damage: [10, 14], speed: 4 }]
];
// [clave, nombre, desde, precio de mejorar, combate]
const DWARF_EVOLVED = [
  ['dwarfBreakers', 'Rompehachas', 'dwarfWarriors', 22, { hp: 14, attack: 8, defense: 7, damage: [3, 4], speed: 5 }],
  ['dwarfArbalests', 'Ballesteros de hierro', 'dwarfCrossbows', 32, { hp: 11, attack: 9, defense: 6, damage: [3, 5], speed: 4, shots: 18 }],
  ['dwarfWardens', 'Guardias de la puerta', 'dwarfShields', 34, { hp: 24, attack: 8, defense: 14, damage: [3, 5], speed: 4 }],
  ['dwarfWarRams', 'Carneros de guerra', 'dwarfRiders', 50, { hp: 40, attack: 11, defense: 11, damage: [6, 10], speed: 7, abilities: ['charge'] }],
  ['dwarfRuneCannon', 'Cañón rúnico', 'dwarfCannon', 75, { hp: 52, attack: 13, defense: 10, damage: [13, 18], speed: 2, shots: 12, abilities: ['noRangePenalty', 'breaker'] }],
  ['dwarfColossus', 'Coloso de runas', 'dwarfGolem', 100, { hp: 95, attack: 14, defense: 16, damage: [13, 18], speed: 5 }]
];
const dwarfRegular = id => DWARF_REGULAR.find(entry => entry[0] === id);
const dwarfUnits = [
  ...DWARF_REGULAR.map(([id, name, tier, , , , role, battle]) => ({ id, name, tier, role, battle: { id: `d-${id}`, ...battle } })),
  ...DWARF_EVOLVED.map(([id, name, from, , battle]) => ({ id, name, tier: dwarfRegular(from)[2], role: dwarfRegular(from)[6], battle: { id: `d-${id}`, ...battle } }))
];
extraUnits.push(...dwarfUnits);
for (const unit of dwarfUnits) unitNameById.set(unit.id, unit.name);
for (const unit of dwarfUnits) spriteArt[unit.id] = `art/enanos/${unit.id}.webp`;
const dwarfEvolutions = DWARF_EVOLVED.map(([id, name, from, perUnit]) => ({
  from, to: id, perUnit, fromName: dwarfRegular(from)[1], toName: name, desc: '+vida, ataque y defensa'
}));
const dwarfTroops = list => ({
  avatar: list[0][0],
  troops: list.map(([kind, count]) => ({ ...dwarfUnits.find(unit => unit.id === kind).battle, kind, name: unitNameById.get(kind), count }))
});
const DWARF_DWELLING = [
  ['dwarfMine', 'Barracas de la mina', {}, true], ['dwarfRange', 'Galería de tiro', { gold: 300, wood: 3 }],
  ['dwarfForgeHall', 'Sala de escudos', { gold: 380, stone: 4 }], ['dwarfPens', 'Establo de carneros', { gold: 480, wood: 4, stone: 2 }],
  ['dwarfFoundry', 'Fundición', { gold: 700, wood: 4, stone: 6 }], ['dwarfRunes', 'Taller de runas', { gold: 900, stone: 6, essence: 2 }]
];
// Las barracas mejoradas usan de momento el dibujo de la base (outputs/prompts-enanos.md).
const DWARF_ART = {
  dwarfMine2: 'dwarfMine', dwarfRange2: 'dwarfRange', dwarfForgeHall2: 'dwarfForgeHall',
  dwarfPens2: 'dwarfPens', dwarfFoundry2: 'dwarfFoundry', dwarfRunes2: 'dwarfRunes'
};
const dwarfArt = id => `art/enanos/edificio-${DWARF_ART[id] || id}.webp`;
const dwarfItem = (id, name, desc, cost, effects, extra = {}) => ({ id, name, desc, cost, effects, artFile: dwarfArt(id), needs: [], ...extra });
function dwarfChain(levels, needs = [], always = false) {
  return levels.map(([id, name, desc, cost, effects], index) => dwarfItem(id, name, desc, cost, effects,
    index ? { upgradeOf: levels[index - 1][0], needs: [levels[index - 1][0]] } : { needs, always }));
}
// [mejora, tropas extra por semana, coste]
const DWARF_UPGRADE = [
  ['Barracas hondas', 4, { gold: 320, wood: 3, stone: 3 }], ['Galería larga', 3, { gold: 350, wood: 4, stone: 2 }],
  ['Sala del muro', 2, { gold: 450, wood: 4, stone: 4 }], ['Establo de guerra', 1, { gold: 450, wood: 4, stone: 3 }],
  ['Gran fundición', 1, { gold: 450, wood: 5, stone: 4 }], ['Forja de los antiguos', 1, { gold: 650, wood: 4, stone: 5, essence: 2 }]
];
const dwarfBuildings = [
  ...dwarfChain([
    ['dwarfHall', 'Sala del consejo', 'Nivel 1: 500 de oro al día.', {}, { income: 500 }],
    ['dwarfHall2', 'Cámara del oro', 'Nivel 2: 750 de oro al día.', { gold: 500, wood: 2, stone: 2 }, { income: 750 }],
    ['dwarfHall3', 'Trono bajo la montaña', 'Nivel 3: 1000 de oro al día.', { gold: 1200, wood: 4, stone: 5 }, { income: 1000 }],
    ['dwarfHall4', 'Corona de la montaña', 'Nivel 4: 1500 de oro al día.', { gold: 2800, wood: 6, stone: 8, essence: 2 }, { income: 1500 }]
  ], [], true),
  ...dwarfChain([
    ['dwarfGate', 'Puerta de piedra', 'Nivel 1: las tropas crecen a su ritmo.', {}, { growthMultiplier: 1 }],
    ['dwarfGate2', 'Muro de la montaña', 'Nivel 2: +50% de tropas cada semana.', { gold: 900, stone: 8 }, { growthMultiplier: 1.5 }],
    ['dwarfGate3', 'Bastión de granito', 'Nivel 3: +75% de tropas cada semana.', { gold: 1200, wood: 3, stone: 8 }, { growthMultiplier: 1.75 }],
    ['dwarfGate4', 'Fortaleza del corazón', 'Nivel 4: el doble de tropas cada semana.', { gold: 2000, wood: 6, stone: 8, essence: 1 }, { growthMultiplier: 2 }]
  ], [], true),
  ...DWARF_DWELLING.flatMap(([id, name, cost, always], index) => {
    const [upgrade, extra, upgradeCost] = DWARF_UPGRADE[index];
    return dwarfChain([
      [id, name, `Recluta ${DWARF_REGULAR[index][1].toLowerCase()}.`, cost],
      [`${id}2`, upgrade, `+${extra} por semana.`, upgradeCost, { weeklyGrowth: { [DWARF_REGULAR[index][0]]: extra } }]
    ], [], always);
  }),
  ...dwarfChain([
    ['dwarfDrill', 'Patio de juramentos', 'Permite mejorar las tropas enanas.', { gold: 400, wood: 3, stone: 4 }],
    ['dwarfDrill2', 'Gran patio de juramentos', 'Mejorar tropas cuesta un 20% menos.', { gold: 450, wood: 3, stone: 4 }, { evolutionDiscount: 0.2 }]
  ], ['dwarfMine']),
  dwarfItem('market', 'Mercado', 'Compra y vende madera, piedra y esencia.', { gold: 400, wood: 3 }, undefined, { needs: ['dwarfHall'] }),
  ...dwarfChain([
    ['mageGuild', 'Piedra de runas', 'Enseña los hechizos de nivel 1.', { gold: 500, wood: 3, stone: 3 }],
    ['mageGuild2', 'Sala de las runas', 'Enseña los hechizos de nivel 2.', { gold: 900, stone: 4, essence: 2 }],
    ['mageGuild3', 'Archivo tallado', 'Enseña el nivel 3 a quien tenga Erudición básica.', { gold: 1100, stone: 5, essence: 3 }],
    ['mageGuild4', 'Cámara del eco', 'Enseña el nivel 4 a quien tenga Erudición avanzada.', { gold: 1400, stone: 5, essence: 4 }],
    ['mageGuild5', 'Corazón rúnico', 'Enseña el nivel 5 a quien tenga Erudición experta.', { gold: 1800, stone: 6, essence: 5 }]
  ], ['dwarfHall'])
];
const DWARF_CITY = {
  catalog: dwarfBuildings, evolutions: dwarfEvolutions, hall: 'dwarfHall', fort: 'dwarfGate', training: 'dwarfDrill', look: 'dwarf',
  units: DWARF_REGULAR.map(([id, name, tier, cost, growth], index) => ({ id, name, tier, cost, growth, building: DWARF_DWELLING[index][0] }))
};

// --- Lo que trae cada castillo, por pueblo. ---
const HORDE_CITY = {
  orc: {
    art: 'art/orc/castillo-consejo.webp',
    prebuilt: ['orcHall', 'orcFort', 'raiderCamp', 'warHunt', 'bonePit', 'boarPens', 'market'],
    stock: { clanRaiders: 26, clanArchers: 16, clanBreakers: 10, clanBoars: 6 }
  },
  dwarf: {
    art: 'art/enanos/castillo.webp',
    prebuilt: ['dwarfHall', 'dwarfHall2', 'dwarfGate', 'dwarfMine', 'dwarfRange', 'dwarfForgeHall', 'dwarfPens', 'dwarfFoundry', 'dwarfRunes', 'market'],
    stock: { dwarfWarriors: 30, dwarfCrossbows: 20, dwarfShields: 14, dwarfRiders: 6, dwarfCannon: 2, dwarfGolem: 2 }
  }
};

// --- Los cuatro capítulos. ---
const HORDE = {
  14: {
    roman: 'IV', at: '3,3', name: 'Un lugar en la horda', region: 'La estela de la horda', city: 'orc', castle: 'Castillo cedido',
    army: { clanRaiders: 30, clanArchers: 16, clanBoars: 6 }, resources: { gold: 7000, wood: 20, stone: 20, essence: 5 },
    need: 90,
    foes: [
      { id: 'h4Clan', at: '31,18', name: 'Clan Garra de Hierro', desc: 'El clan de Vorga. Quien quiera hablar con Kharzug pasa antes por ellos.', title: ['PRUEBA · ANTE LA HORDA', 'El clan de la prueba'],
        troops: () => factionEncounter('orc', [['bonebreakers', 24], ['warArchers', 22], ['boarRiders', 10], ['raiders', 36]]), reward: { gold: 1200, text: 'El otro clan cede. El lord quiere oírte.' },
        boss: { name: 'Vorga', attack: 1, defense: 1, trait: 'Sus tropas pegan y aguantan algo más.' }, step: 'Gana la prueba ante el otro clan', hint: 'Al sureste, al final del rastro.' }
    ],
    ending: ['Mara tiene un sitio en el mando de la horda.', 'La horda marcha contra un reino enano bajo la cordillera de BurunHavok.'], next: 15
  },
  15: {
    roman: 'V', at: '3,11', name: 'La guerra que cada uno espera', region: 'Las puertas de BurunHavok', city: 'orc', castle: 'Castillo de la expedición',
    army: { clanRaiders: 46, clanArchers: 28, clanBreakers: 18, clanBoars: 12 }, resources: { gold: 8000, wood: 22, stone: 22, essence: 6 },
   
    foes: [
      { id: 'h5GateA', at: '18,4', name: 'Puerta del norte', desc: 'Durna manda aquí, y ya esperaba orcos.', title: ['ASEDIO · BURUNHAVOK', 'Puerta del norte'], base: 'gate1',
        troops: () => dwarfTroops([['dwarfWarriors', 36], ['dwarfCrossbows', 18], ['dwarfShields', 12]]), reward: { gold: 900, text: 'La puerta del norte cae. Los supervivientes quedan en tus manos.' }, step: 'Toma la puerta del norte', hint: 'Al norte del camino.' },
      { id: 'h5GateB', at: '18,18', name: 'Puerta del sur', desc: 'Harlok cierra el otro paso.', title: ['ASEDIO · BURUNHAVOK', 'Puerta del sur'], base: 'towerOne',
        troops: () => dwarfTroops([['dwarfWarriors', 30], ['dwarfCrossbows', 16], ['dwarfShields', 14], ['dwarfRiders', 6]]), reward: { gold: 900, text: 'La puerta del sur cae.' }, step: 'Toma la puerta del sur', hint: 'Al sur del camino.' },
      { id: 'h5Hold', at: '31,11', name: 'Fortaleza de los pasos', desc: 'Quien mande aquí sabrá adónde ha ido el rey.', title: ['ASEDIO · BURUNHAVOK', 'Fortaleza de los pasos'], base: 'lookout', after: ['h5GateA', 'h5GateB'],
        troops: () => dwarfTroops([['dwarfShields', 24], ['dwarfCrossbows', 24], ['dwarfWarriors', 36], ['dwarfCannon', 2], ['dwarfGolem', 2]]), reward: { gold: 1500, essence: 2, text: 'La fortaleza se rinde.' },
        boss: { name: 'Rógin', attack: 0, defense: 2, gateHp: 1, trait: 'Sus tropas resisten más y la puerta aguanta un golpe extra.' }, step: 'Toma la Fortaleza de los pasos', hint: 'Antes hay que tener las dos puertas.' }
    ],
    ending: ['Los enanos se preparaban contra un ataque orco apoyado por fuerzas oscuras: lo mismo que la horda temía de ellos.', 'Mara envía a la horda que no ataque: llevará la prueba del engaño.', 'El rey enano ha partido a MinasUrght a por la Gran Esmeralda.'], next: 16
  },
  16: {
    roman: 'VI', at: '3,23', name: 'El destello de MinasUrght', region: 'El camino a MinasUrght', city: 'dwarf', castle: 'Castillo enano de paso',
    army: { clanRaiders: 30, clanArchers: 20, clanBreakers: 12, clanBoars: 8, dwarfWarriors: 20, dwarfCrossbows: 12 }, resources: { gold: 8000, wood: 22, stone: 22, essence: 6 },
   
    foes: [
      { id: 'h6FortA', at: '18,14', name: 'Bastión del escudo', desc: 'Brinna no ha recibido ningún mensaje; sus órdenes son cerrar el paso.', title: ['ASEDIO · MINASURGHT', 'Bastión del escudo'], base: 'gate1',
        troops: () => dwarfTroops([['dwarfShields', 24], ['dwarfCrossbows', 20], ['dwarfWarriors', 34]]), reward: { gold: 1000, text: 'El bastión cae. Sus órdenes hablaban de una invasión ya en marcha.' }, step: 'Supera el Bastión del escudo', hint: 'En el primer recodo de la subida.' },
      { id: 'h6FortB', at: '20,7', name: 'Bastión de la forja', desc: 'Odrik no cree a una humana que llega con orcos.', title: ['ASEDIO · MINASURGHT', 'Bastión de la forja'], base: 'towerTwo',
        troops: () => dwarfTroops([['dwarfRiders', 14], ['dwarfCrossbows', 22], ['dwarfShields', 18], ['dwarfCannon', 2], ['dwarfGolem', 3]]), reward: { gold: 1500, essence: 2, text: 'El bastión cae. El camino al rey queda libre.' },
        boss: { name: 'Odrik', attack: 1, defense: 1, trait: 'Sus cañones y ballestas pegan más.' }, step: 'Supera el Bastión de la forja', hint: 'Más arriba, en el siguiente recodo.' }
    ],
    goal: { at: '34,3', name: 'La cámara de la esmeralda', desc: 'Allí ha llegado el rey enano.', action: 'Alcanzar al rey →', flag: 'h6King', after: ['h6FortA', 'h6FortB'], step: 'Alcanza al rey enano', hint: 'Al fondo, tras los dos bastiones.' },
    ending: ['La Gran Esmeralda ha desaparecido. El rey enano está gravemente herido.', 'No habrá guerra entre la horda y los enanos.', 'Orcos y enanos prometen ayuda si Mara descubre quién los manipuló.'], next: 17
  },
  17: {
    roman: 'VII', at: '36,25', name: 'La noticia que llegó antes', region: 'El camino de vuelta', city: 'orc', castle: 'Último campamento del clan',
    army: { clanRaiders: 40, clanArchers: 26, clanBreakers: 16, clanBoars: 10, dwarfWarriors: 16, dwarfCrossbows: 10 }, resources: { gold: 6000, wood: 16, stone: 16, essence: 4 },
   
    foes: [
      { id: 'h7Demons', at: '24,16', name: 'Sabuesos en el camino', desc: 'No deberían estar tan cerca del reino.', title: ['CAMINO DE VUELTA', 'Demonios en el camino'],
        troops: () => demonTroops([['demonHound', 30], ['demonImp', 40]]), reward: { gold: 700, text: 'El camino sigue.' }, step: 'Abre paso entre los demonios', hint: 'Camino adelante.' },
      { id: 'h7Block', at: '16,10', name: 'El corte del camino', desc: 'Alguien no quiere que llegues.', title: ['CAMINO DE VUELTA', 'El corte del camino'], after: ['h7Demons'],
        troops: () => demonTroops([['demonBrute', 24], ['demonImp', 50], ['demonWing', 10]]), reward: { gold: 1000, essence: 1, text: 'Al otro lado hay un jinete de la corte.' }, step: 'Rompe el corte del camino', hint: 'Más adelante.' }
    ],
    goal: { at: '3,3', name: 'Mensajero de la corte', desc: 'Trae noticias del rey.', action: 'Recibir las noticias →', flag: 'h7News', after: ['h7Block'], step: 'Recibe las noticias de la corte', hint: 'Al final del camino.' },
    ending: ['El rey no estaba envenenado: estaba maldecido.', 'Fujur reunió las tres piezas y el rey fue dado por salvado.', 'Los demonios avanzan sobre el reino. Orcos y enanos han prometido ayuda.'], next: 8
  }
};
const hordeData = () => HORDE[state.chapter];
const hordeFlags = data => [...data.foes.map(foe => foe.id), ...(data.goal ? [data.goal.flag] : [])];
for (const data of Object.values(HORDE)) for (const foe of data.foes) {
  Object.defineProperty(enemyGarrisons, foe.id, { value: foe.troops(), enumerable: true, writable: true, configurable: true });
  encounterFlags[foe.id] = foe.id;
  rewards[foe.id] = foe.reward;
  CombatRules.addScenario(foe.id, foe.base || 'orcScouts');
  if (foe.boss) BOSSES[foe.id] = foe.boss;
}
const hordeTitles = () => Object.fromEntries(Object.values(HORDE).flatMap(data => data.foes.map(foe => [foe.id, foe.title])));

// --- Castillo, mapa y bloqueos. ---
// Las posiciones que son fortalezas quedan como castillos tuyos al vencerlas: [pueblo, nombre corto].
const HORDE_FORTS = {
  h4Clan: ['orc', 'Garra'], h5GateA: ['dwarf', 'Norte'], h5GateB: ['dwarf', 'Sur'], h5Hold: ['dwarf', 'Pasos'],
  h6FortA: ['dwarf', 'Escudo'], h6FortB: ['dwarf', 'Forja']
};
// Traen menos reclutas que el castillo de partida.
const FORT_STOCK = {
  orc: { clanRaiders: 12, clanArchers: 8, clanBoars: 3 },
  dwarf: { dwarfWarriors: 12, dwarfCrossbows: 8, dwarfShields: 6, dwarfRiders: 2 }
};
for (const [id, [people]] of Object.entries(HORDE_FORTS)) {
  CLAN_PREBUILT[id] = HORDE_CITY[people].prebuilt;
  CLAN_START_STOCK[id] = FORT_STOCK[people];
}
const hordeCastle = (id, at, flag, name, short, people) => ({ id, at, flag, name, short, art: HORDE_CITY[people].art, ...(people === 'dwarf' ? { culture: 'dwarf' } : {}) });
const hordeCastles = () => {
  const data = hordeData();
  return [hordeCastle(`horde${state.chapter}`, data.at, 'hordeBase', data.castle, 'Base', data.city),
    ...data.foes.filter(foe => HORDE_FORTS[foe.id]).map(foe => hordeCastle(foe.id, foe.at, foe.id, foe.name, HORDE_FORTS[foe.id][1], HORDE_FORTS[foe.id][0]))];
};
const hordeHome = (chapter = state.chapter) => { const [x, y] = HORDE[chapter].at.split(',').map(Number); return { x, y }; };
// Una partida guardada antes de repartir los objetivos puede quedar sobre una montaña.
const hordeStranded = () => hordeChapter() && ['mountain', 'water'].includes(terrainAt(state.hero.x, state.hero.y));
for (const [chapter, data] of Object.entries(HORDE)) {
  CLAN_PREBUILT[`horde${chapter}`] = HORDE_CITY[data.city].prebuilt;
  CLAN_START_STOCK[`horde${chapter}`] = HORDE_CITY[data.city].stock;
}
const armySize = () => armyGroups().reduce((sum, unit) => sum + state.army[unit.id], 0);
const hordeBlocked = scenario => {
  if (!hordeChapter()) return '';
  const data = hordeData(), foe = data.foes.find(entry => entry.id === scenario);
  if (!foe) return '';
  if (data.need && armySize() < data.need) return `La horda no recibe a quien llega con un puñado. Reúne ${data.need} soldados (llevas ${armySize()}).`;
  if (foe.after?.some(flag => !state.flags[flag])) return 'Todavía hay posiciones que cierran el paso.';
  return '';
};
// Dónde está cada recurso y campamento en los mapas dibujados (maps/campana.js).
const HORDE_SPOTS = {
  14: { mine: ['5,6', '12,10', '19,11', '26,16', '30,5'], pile: ['3,16', '14,6'], chest: ['8,19', '28,3', '21,16', '32,20'], camp: ['13,13', '20,6', '29,9'] },
  15: { mine: ['4,4', '12,6', '24,3', '12,16', '25,19'], pile: ['4,18', '32,6'], chest: ['2,2', '24,6', '32,15', '16,21'], camp: ['11,3', '22,19', '29,7'] },
  16: { mine: ['9,24', '27,18', '7,9', '28,10', '9,2'], pile: ['34,22', '2,14'], chest: ['2,2', '34,9', '24,24', '17,24'], camp: ['22,23', '13,11', '24,4'] },
  17: { mine: ['5,6', '12,10', '19,11', '26,16', '30,5'], pile: ['3,16', '36,8'], chest: ['8,19', '28,3', '21,16', '36,20'], camp: ['34,23', '20,6', '29,9'] }
};
function hordeMap(chapter) {
  const data = HORDE[chapter], [, , rank, people] = MAP_GROWTH[chapter], terrain = drawnTerrain(DRAWN_ROWS[chapter]);
  const w = DRAWN_ROWS[chapter][0].length, h = DRAWN_ROWS[chapter].length, start = hordeHome(chapter);
  // Los jefes de la horda aún no tienen retrato pintado: su inicial.
  for (const foe of data.foes) if (foe.boss) PORTRAITS[foe.boss.name] ||= initialPortrait(foe.boss.name[0], '#5a3a1c');
  const places = { [data.at]: { ...site(data.castle, 'stronghold', 'Tu base. Recluta antes de avanzar.'), art: HORDE_CITY[data.city].art } };
  for (const foe of data.foes) places[foe.at] = site(foe.name, 'tower', foe.desc, foe.id);
  if (data.goal) places[data.goal.at] = site(data.goal.name, 'ruins', data.goal.desc);
  places[data.extra.at] = { ...site(data.extra.name, 'ruins', data.extra.desc), extra: true };
  const spots = HORDE_SPOTS[chapter];
  const mines = [['Mina', 'gold'], ['Aserradero', 'wood'], ['Cantera', 'stone'], ['Veta azul', 'essence']];
  spots.mine.forEach((at, i) => { const [name, type] = mines[i % mines.length]; places[at] = site(name, type, 'Nadie la defiende. De momento.'); });
  spots.chest.forEach((at, i) => { places[at] = { name: ['Provisiones', 'Arca olvidada', 'Cofre perdido', 'Tributo sin recoger'][i % 4], type: 'chest', gold: 600 + rank * 100, description: 'Lo que dejó otra columna.' }; });
  spots.pile.forEach((at, i) => { places[at] = { name: 'Acopio abandonado', type: 'pile', resource: i ? 'stone' : 'wood', amount: 4 + rank, description: 'Alguien lo juntó y no volvió.' }; });
  spots.camp.forEach((at, i) => { places[at] = wildCamp(chapter, i, people, rank); });
  // Restos en el camino, lejos de la salida.
  const road = [];
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (terrain[key(x, y)] === 'road' && Math.abs(x - start.x) + Math.abs(y - start.y) > 6) road.push([x, y]);
  roadFinds(places, terrain, road, chapter, 4);
  return { w, h, locations: places, terrain };
}

// --- Llegada ---
function startHordeChapter(chapter) {
  const data = HORDE[chapter];
  if (isLieutenant()) swapHeroes();
  returnBenchItems();
  setChapterMap(chapter);
  const entry = hordeHome(chapter), castle = `horde${chapter}`;
  const empty = Object.fromEntries(armyUnits().map(unit => [unit.id, 0]));
  Object.assign(state, {
    chapter, screen: 'map', leader: 'mara', bench: null, hero: { ...entry }, selected: { ...entry }, lastSafePosition: { ...entry },
    destination: null, asleep: false, battle: null, lastBuildDay: {}, army: { ...empty, ...data.army },
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(), world: initialWorld(),
    resources: { ...data.resources }
  });
  state.clan.cities ||= {};
  delete state.clan.cities[castle];
  delete state.garrisons[castle];
  for (const foe of data.foes) { delete state.clan.cities[foe.id]; delete state.garrisons[foe.id]; }
  Object.assign(state.clan, { chief: null, takenDays: [], horde: { day: state.day }, morale: Math.max(1, state.clan.morale ?? 0) });
  Object.assign(state.flags, { pendingEnding: false, hordeBase: true, hordeDone: false, ...Object.fromEntries(hordeFlags(data).map(flag => [flag, false])) });
  for (const id of data.scenes) state.flags[`scene_${id}`] = false;
  for (const flag of Object.keys(state.flags)) if (flag.startsWith(`wild_${chapter}_`)) delete state.flags[flag];
  takeStronghold(castle);
  state.move = maxMove();
  state.heroMagic = maxMagic();
  // La horda pisa tierra que no conoce: se descubre al andar. A la vuelta, el camino ya se sabe.
  revealAround(entry.x, entry.y);
  if (chapter === 17) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (terrainAt(x, y) === 'road') state.revealed.add(key(x, y));
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderResources(); renderMap(); showScreen('map'); saveGame(true);
  for (const id of data.open) playScene(id);
  if (chapter === 14 && !state.study?.family) openHordeStudy();
}
// El brujo ocupa el lugar de los dos maestros: enseña una familia, sin bastón.
function openHordeStudy() {
  dialogOf('Lo que sabe el brujo', el('p', '', 'No es ninguno de tus maestros. Te enseñará una de las dos cosas.'),
    ...Object.entries(FAMILY_STUDIES).map(([id, study]) => {
      const card = el('div', 'study-card'), buttons = el('div', 'study-actions');
      buttons.append(choiceButton('Aprender', 'sheet-main', () => { chooseFamily(id); closeChamber(); }));
      card.append(el('h3', '', `Magia ${study.name.toLowerCase()}`), el('p', '', study.gain), buttons);
      return card;
    }));
}
function startHordeDirect(chapter) {
  startChapterThreeDirect();
  for (const id of CHAPTER_THREE_SCENES) state.flags[`scene_${id}`] = true;
  sceneQueue.length = 0;
  document.querySelector('#scene-dialog').close();
  Object.assign(state.flags, { sorcererBeaten: true, choseStay: true, choseReturn: false });
  Object.assign(state.heroStats, { level: Math.max(chapter - 8, state.heroStats.level), attack: Math.max(chapter - 11, state.heroStats.attack), defense: Math.max(chapter - 11, state.heroStats.defense) });
  if (chapter > 14) {
    state.study = null;
    chooseFamily('elemental');
  }
  if (chapter === 8) startChapterEight();
  else startHordeChapter(chapter);
}
function confirmHorde(chapter) {
  if (!window.confirm(`¿Empezar el capítulo ${chapter === 8 ? 'VIII' : HORDE[chapter].roman}? Guarda antes en una ranura si quieres conservar este.`)) return;
  closeChamber();
  document.querySelector('#choice-dialog').close();
  if (chapter === 8) startChapterEight();
  else startHordeChapter(chapter);
}

// --- Avance ---
const hordeDone = data => hordeFlags(data).every(flag => state.flags[flag]);
function hordeScenes() {
  for (const [flag, ids] of Object.entries(hordeData().after)) if (state.flags[flag]) for (const id of ids) playScene(id);
}
function visitHordeExtra() {
  const extra = hordeData()?.extra;
  if (!extra || key(state.hero.x, state.hero.y) !== extra.at || state.flags[`scene_${extra.scene}`]) return false;
  for (const [resource, amount] of Object.entries(extra.reward)) state.resources[resource] += amount;
  playScene(extra.scene);
  notify(extra.text);
  renderResources(); renderMap(); saveGame(true);
  return true;
}
function openHordeFindings() {
  state.flags.pendingEnding = false;
  // El resumen queda debajo: las escenas se abren encima y se leen antes.
  if (hordeDone(hordeData())) openHordeEnding();
  hordeScenes();
  saveGame(true);
}
function openHordeEnding() {
  const data = hordeData();
  if (!hordeDone(data)) return;
  if (!state.flags.hordeDone) { state.flags.hordeDone = true; saveGame(true); renderMap(); }
  const list = el('ul');
  list.append(...data.ending.map(text => el('li', '', text)));
  dialogOf(`Fin del capítulo ${data.roman}`, list,
    choiceButton(`Seguir al capítulo ${data.next === 8 ? 'VIII' : HORDE[data.next].roman} →`, 'sheet-main', () => confirmHorde(data.next)),
    choiceButton('Volver al menú principal', 'choice-again', () => { closeChamber(); showOpeningScreen(); }),
    choiceButton('Quedarse en el mapa', 'choice-again', closeChamber));
}
function reachHordeGoal() {
  const goal = hordeData()?.goal;
  if (!goal || key(state.hero.x, state.hero.y) !== goal.at || goal.after.some(flag => !state.flags[flag])) return false;
  state.flags[goal.flag] = true;
  renderMap();
  openHordeFindings();
  return true;
}
function hordeAction(loc) {
  const data = hordeData(), goal = data.goal, extra = data.extra;
  if (loc.name === extra.name) {
    return state.flags[`scene_${extra.scene}`] ? { text: 'Ya has estado aquí', run: visitHordeExtra, disabled: true } : { text: extra.action, run: visitHordeExtra };
  }
  if (state.flags.hordeDone && (loc.type === 'ruins' || loc.type === 'tower' || (!goal && loc.guard === data.foes.at(-1).id))) return { text: 'Ver el final del capítulo →', run: openHordeEnding };
  if (goal && loc.name === goal.name) {
    return goal.after.every(flag => state.flags[flag]) ? { text: goal.action, run: reachHordeGoal } : { text: 'Todavía no se puede llegar', run: reachHordeGoal, disabled: true };
  }
  return null;
}

// --- Panel de misión y crónica ---
function hordeGoals() {
  const data = hordeData(), goals = [];
  if (data.need) goals.push({ done: armySize() >= data.need || Boolean(state.flags.h4Clan), text: `Reúne ${data.need} soldados (llevas ${armySize()})`, next: 'Recluta en tu castillo.', target: data.at });
  for (const foe of data.foes) goals.push({ done: Boolean(state.flags[foe.id]), text: foe.step, next: foe.hint, target: foe.at });
  if (data.goal) goals.push({ done: Boolean(state.flags[data.goal.flag]), text: data.goal.step, next: data.goal.hint, target: data.goal.at });
  return goals;
}
function renderHordeObjectives() {
  const data = hordeData(), goals = hordeGoals(), pending = goals.find(goal => !goal.done);
  document.querySelector('.chapter-tag').textContent = `0${state.chapter - 10}`;
  document.querySelector('#mission-name').textContent = data.name;
  document.querySelector('#mission-copy').textContent = data.scenes.length ? SCENES[data.scenes[0]].title : '';
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = el('div', `objective${goal.done ? ' done' : ''}`), check = el('span', 'objective-check');
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    row.append(check, el('span', '', goal.text));
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending?.next || `Capítulo ${data.roman} completado.`;
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending;
  locate.textContent = 'Mostrar destino en el mapa';
  locate.onclick = pending ? () => focusMissionTarget(pending.target) : null;
  document.querySelector('#optional-objective').replaceChildren(el('span', '', 'RAMA DE LA HORDA'), el('p', '', state.flags[`scene_${data.extra.scene}`] ? 'Fujur busca las reliquias lejos de aquí. Mara no sabe cómo le va.' : `Fuera del camino: ${data.extra.name}.`));
}
// Lo vivido en la rama: cada capítulo completo o en curso, con sus escenas vistas.
function chronicleHorde() {
  const reached = state.chapter === 8 ? 17 : state.chapter;
  return Object.entries(HORDE).filter(([chapter]) => Number(chapter) <= reached).flatMap(([, data]) => {
    const list = el('ol');
    list.append(...data.scenes.filter(id => state.flags[`scene_${id}`]).map(id => {
      const item = el('li');
      item.append(el('b', '', SCENES[id].title), chronicleScene(id));
      return item;
    }));
    return [el('h3', '', `Capítulo ${data.roman} · ${data.name}`), list];
  });
}

// --- Acceso desde el menú ---
function openHordeMenu() {
  dialogOf('Rama de la horda', el('p', '', 'Mara se quedó con los clanes. Elige por dónde empezar.'),
    ...[14, 15, 16, 17, 8].map(chapter => choiceButton(chapter === 8 ? 'Capítulo VIII · La victoria inquieta' : `Capítulo ${HORDE[chapter].roman} · ${HORDE[chapter].name}`, 'sheet-main', () => {
      let hasSave = false;
      try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
      if (hasSave && !window.confirm('Esto reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
      closeChamber();
      setTitleOpen(false);
      startHordeDirect(chapter);
    })), choiceButton('Cancelar', 'choice-again', closeChamber));
}
document.querySelector('#start-horde').addEventListener('click', openHordeMenu);
