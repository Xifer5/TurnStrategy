// Rama de la horda, capítulos IV a VII (outputs/campana-rama-horda-capitulos-04-08.md).
// Por dentro son los capítulos 14 a 17, para no mezclarse con la rama de las reliquias.
// Cada uno es un conjunto de datos: castillo base, posiciones que vencer y escenas.

const hordeChapter = () => state.chapter >= 14;
const hordeBranch = () => Boolean(state.flags?.choseStay);
// Hasta qué capítulo común llega la historia: en la horda no ha pasado nada de la rama de las reliquias.
const mainChapter = () => hordeBranch() ? Math.min(state.chapter, 3) : state.chapter;
const HORDE_LORD = 'Lord de la horda';
const DWARF_KING = 'Rey enano';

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
const dwarfUnits = DWARF_REGULAR.map(([id, name, tier, , , , role, battle]) => ({ id, name, tier, role, battle: { id: `d-${id}`, ...battle } }));
extraUnits.push(...dwarfUnits);
for (const unit of dwarfUnits) { unitNameById.set(unit.id, unit.name); spriteArt[unit.id] = `art/enanos/${unit.id}.webp`; }
const dwarfTroops = list => ({
  avatar: list[0][0],
  troops: list.map(([kind, count]) => ({ ...dwarfUnits.find(unit => unit.id === kind).battle, kind, name: unitNameById.get(kind), count }))
});
const DWARF_DWELLING = [
  ['dwarfMine', 'Barracas de la mina', {}, true], ['dwarfRange', 'Galería de tiro', { gold: 300, wood: 3 }],
  ['dwarfForgeHall', 'Sala de escudos', { gold: 380, stone: 4 }], ['dwarfPens', 'Establo de carneros', { gold: 480, wood: 4, stone: 2 }],
  ['dwarfFoundry', 'Fundición', { gold: 700, wood: 4, stone: 6 }], ['dwarfRunes', 'Taller de runas', { gold: 900, stone: 6, essence: 2 }]
];
const dwarfItem = (id, name, desc, cost, effects, extra = {}) => ({ id, name, desc, cost, effects, artFile: `art/enanos/edificio-${id}.webp`, needs: [], ...extra });
const dwarfChain = levels => levels.map((level, index) => dwarfItem(...level, index ? { upgradeOf: levels[index - 1][0], needs: [levels[index - 1][0]] } : { always: true }));
const dwarfBuildings = [
  ...dwarfChain([
    ['dwarfHall', 'Sala del consejo', 'Nivel 1: 500 de oro al día.', {}, { income: 500 }],
    ['dwarfHall2', 'Cámara del oro', 'Nivel 2: 750 de oro al día.', { gold: 500, wood: 2, stone: 2 }, { income: 750 }],
    ['dwarfHall3', 'Trono bajo la montaña', 'Nivel 3: 1000 de oro al día.', { gold: 1200, wood: 4, stone: 5 }, { income: 1000 }]
  ]),
  ...dwarfChain([
    ['dwarfGate', 'Puerta de piedra', 'Nivel 1: las tropas crecen a su ritmo.', {}, { growthMultiplier: 1 }],
    ['dwarfGate2', 'Muro de la montaña', 'Nivel 2: +50% de tropas cada semana.', { gold: 900, stone: 8 }, { growthMultiplier: 1.5 }]
  ]),
  ...DWARF_DWELLING.map(([id, name, cost, always], index) => dwarfItem(id, name, `Recluta ${DWARF_REGULAR[index][1].toLowerCase()}.`, cost, undefined, always ? { always } : {})),
  dwarfItem('market', 'Mercado', 'Compra y vende madera, piedra y esencia.', { gold: 400, wood: 3 }, undefined, { needs: ['dwarfHall'] })
];
const DWARF_CITY = {
  catalog: dwarfBuildings, evolutions: [], hall: 'dwarfHall', fort: 'dwarfGate', training: null, look: 'dwarf',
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
    roman: 'IV', name: 'Un lugar en la horda', region: 'La estela de la horda', city: 'orc', castle: 'Castillo cedido',
    army: { clanRaiders: 30, clanArchers: 16, clanBoars: 6 }, resources: { gold: 7000, wood: 20, stone: 20, essence: 5 },
    need: 90, scenes: ['h4Arrive', 'h4Clan', 'h4Audience'],
    foes: [
      { id: 'h4Clan', at: '15,6', name: 'El clan de la prueba', desc: 'Acampan junto a la horda. Quien quiera hablar con el lord pasa antes por ellos.', title: ['PRUEBA · ANTE LA HORDA', 'El clan de la prueba'],
        troops: () => factionEncounter('orc', [['bonebreakers', 30], ['warArchers', 28], ['boarRiders', 12], ['raiders', 45]]), reward: { gold: 1200, text: 'El otro clan cede. El lord quiere oírte.' },
        boss: { name: 'Jefe del clan rival', attack: 1, defense: 1, trait: 'Sus tropas pegan y aguantan algo más.' }, step: 'Gana la prueba ante el otro clan', hint: 'Al este, junto a la horda.' }
    ],
    ending: ['Mara tiene un sitio en el mando de la horda.', 'La horda marcha contra un reino enano bajo la cordillera de BurunHavok.'], next: 15
  },
  15: {
    roman: 'V', name: 'La guerra que cada uno espera', region: 'Las puertas de BurunHavok', city: 'orc', castle: 'Castillo de la expedición',
    army: { clanRaiders: 46, clanArchers: 28, clanBreakers: 18, clanBoars: 12 }, resources: { gold: 8000, wood: 22, stone: 22, essence: 6 },
    scenes: ['h5Offer', 'h5GateA', 'h5Truth', 'h5Message'],
    foes: [
      { id: 'h5GateA', at: '9,2', name: 'Puerta del norte', desc: 'Una guarnición enana que ya esperaba orcos.', title: ['ASEDIO · BURUNHAVOK', 'Puerta del norte'], base: 'gate1',
        troops: () => dwarfTroops([['dwarfWarriors', 36], ['dwarfCrossbows', 18], ['dwarfShields', 12]]), reward: { gold: 900, text: 'La puerta del norte cae. Los supervivientes quedan en tus manos.' }, step: 'Toma la puerta del norte', hint: 'Al norte del camino.' },
      { id: 'h5GateB', at: '9,10', name: 'Puerta del sur', desc: 'Cierra el otro paso.', title: ['ASEDIO · BURUNHAVOK', 'Puerta del sur'], base: 'towerOne',
        troops: () => dwarfTroops([['dwarfWarriors', 30], ['dwarfCrossbows', 16], ['dwarfShields', 14], ['dwarfRiders', 6]]), reward: { gold: 900, text: 'La puerta del sur cae.' }, step: 'Toma la puerta del sur', hint: 'Al sur del camino.' },
      { id: 'h5Hold', at: '16,6', name: 'Fortaleza de los pasos', desc: 'Quien mande aquí sabrá adónde ha ido el rey.', title: ['ASEDIO · BURUNHAVOK', 'Fortaleza de los pasos'], base: 'lookout', after: ['h5GateA', 'h5GateB'],
        troops: () => dwarfTroops([['dwarfShields', 24], ['dwarfCrossbows', 24], ['dwarfWarriors', 36], ['dwarfCannon', 2], ['dwarfGolem', 2]]), reward: { gold: 1500, essence: 2, text: 'La fortaleza se rinde.' },
        boss: { name: 'Alcaide enano', attack: 0, defense: 2, gateHp: 1, trait: 'Sus tropas resisten más y la puerta aguanta un golpe extra.' }, step: 'Toma la Fortaleza de los pasos', hint: 'Antes hay que tener las dos puertas.' }
    ],
    ending: ['Los enanos se preparaban contra un ataque orco apoyado por fuerzas oscuras: lo mismo que la horda temía de ellos.', 'Mara envía a la horda que no ataque: llevará la prueba del engaño.', 'El rey enano ha partido a MinasUrght a por la Gran Esmeralda.'], next: 16
  },
  16: {
    roman: 'VI', name: 'El destello de MinasUrght', region: 'El camino a MinasUrght', city: 'dwarf', castle: 'Castillo enano de paso',
    army: { clanRaiders: 30, clanArchers: 20, clanBreakers: 12, clanBoars: 8, dwarfWarriors: 20, dwarfCrossbows: 12 }, resources: { gold: 8000, wood: 22, stone: 22, essence: 6 },
    scenes: ['h6Arrive', 'h6FortA', 'h6Emerald', 'h6Truce'],
    foes: [
      { id: 'h6FortA', at: '9,3', name: 'Bastión del escudo', desc: 'No ha recibido ningún mensaje y sus órdenes son cerrar el paso.', title: ['ASEDIO · MINASURGHT', 'Bastión del escudo'], base: 'gate1',
        troops: () => dwarfTroops([['dwarfShields', 24], ['dwarfCrossbows', 20], ['dwarfWarriors', 34]]), reward: { gold: 1000, text: 'El bastión cae. Sus órdenes hablaban de una invasión ya en marcha.' }, step: 'Supera el Bastión del escudo', hint: 'Camino del norte.' },
      { id: 'h6FortB', at: '11,9', name: 'Bastión de la forja', desc: 'Su mando no cree a una humana que llega con orcos.', title: ['ASEDIO · MINASURGHT', 'Bastión de la forja'], base: 'towerTwo',
        troops: () => dwarfTroops([['dwarfRiders', 14], ['dwarfCrossbows', 22], ['dwarfShields', 18], ['dwarfCannon', 2], ['dwarfGolem', 3]]), reward: { gold: 1500, essence: 2, text: 'El bastión cae. El camino al rey queda libre.' },
        boss: { name: 'Maestro artillero', attack: 1, defense: 1, trait: 'Sus cañones y ballestas pegan más.' }, step: 'Supera el Bastión de la forja', hint: 'Camino del sur.' }
    ],
    goal: { at: '16,6', name: 'La cámara de la esmeralda', desc: 'Allí ha llegado el rey enano.', action: 'Alcanzar al rey →', flag: 'h6King', after: ['h6FortA', 'h6FortB'], step: 'Alcanza al rey enano', hint: 'Al fondo, tras los dos bastiones.' },
    ending: ['La Gran Esmeralda ha desaparecido. El rey enano está gravemente herido.', 'No habrá guerra entre la horda y los enanos.', 'Orcos y enanos prometen ayuda si Mara descubre quién los manipuló.'], next: 17
  },
  17: {
    roman: 'VII', name: 'La noticia que llegó antes', region: 'El camino de vuelta', city: 'orc', castle: 'Último campamento del clan',
    army: { clanRaiders: 40, clanArchers: 26, clanBreakers: 16, clanBoars: 10, dwarfWarriors: 16, dwarfCrossbows: 10 }, resources: { gold: 6000, wood: 16, stone: 16, essence: 4 },
    scenes: ['h7Road', 'h7Demons', 'h7News', 'h7Thought'],
    foes: [
      { id: 'h7Demons', at: '8,6', name: 'Sabuesos en el camino', desc: 'No deberían estar tan cerca del reino.', title: ['CAMINO DE VUELTA', 'Demonios en el camino'],
        troops: () => demonTroops([['demonHound', 30], ['demonImp', 40]]), reward: { gold: 700, text: 'El camino sigue.' }, step: 'Abre paso entre los demonios', hint: 'Camino adelante.' },
      { id: 'h7Block', at: '13,6', name: 'El corte del camino', desc: 'Alguien no quiere que llegues.', title: ['CAMINO DE VUELTA', 'El corte del camino'], after: ['h7Demons'],
        troops: () => demonTroops([['demonBrute', 24], ['demonImp', 50], ['demonWing', 10]]), reward: { gold: 1000, essence: 1, text: 'Al otro lado hay un jinete de la corte.' }, step: 'Rompe el corte del camino', hint: 'Más adelante.' }
    ],
    goal: { at: '17,6', name: 'Mensajero de la corte', desc: 'Trae noticias del rey.', action: 'Recibir las noticias →', flag: 'h7News', after: ['h7Block'], step: 'Recibe las noticias de la corte', hint: 'Al final del camino.' },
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
const HORDE_AT = '2,6';
const hordeCastles = () => [{ id: `horde${state.chapter}`, at: HORDE_AT, flag: 'hordeBase', name: hordeData().castle, short: 'Base', art: HORDE_CITY[hordeData().city].art, ...(hordeData().city === 'dwarf' ? { culture: 'dwarf' } : {}) }];
const hordeHome = () => ({ x: 2, y: 6 });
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
function hordeMap(chapter) {
  const data = HORDE[chapter], w = 20, h = 13, terrain = {};
  // Los jefes de la horda aún no tienen retrato pintado: su inicial.
  for (const foe of data.foes) if (foe.boss) PORTRAITS[foe.boss.name] ||= initialPortrait(foe.boss.name[0], '#5a3a1c');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) terrain[key(x, y)] = 'plains';
  const box = (kind, x0, y0, x1, y1) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) terrain[key(x, y)] = kind;
  };
  [[0,0,19,0],[0,12,19,12],[0,1,0,11]].forEach(a => box('mountain', ...a));
  [[4,1,5,3],[12,4,13,4],[5,8,6,9],[14,10,16,11]].forEach(a => box('forest', ...a));
  [[chapter === 17 ? 'hill' : 'mountain', 18, 1, 19, 4], ['hill', 18, 8, 19, 11], ['hill', 6, 4, 7, 4]].forEach(a => box(...a));
  const spots = [...data.foes.map(foe => foe.at), ...(data.goal ? [data.goal.at] : [])];
  box('road', 2, 6, 17, 6);
  for (const at of spots) {
    const [x, y] = at.split(',').map(Number);
    box('road', x, Math.min(y, 6), x, Math.max(y, 6));
  }
  const places = {
    [HORDE_AT]: { ...site(data.castle, 'stronghold', 'Tu base. Recluta antes de avanzar.'), art: HORDE_CITY[data.city].art },
    '5,4': site('Mina', 'gold', 'Oro para la marcha.'),
    '5,10': site('Aserradero', 'wood', 'Madera del camino.'),
    '12,2': site('Cantera', 'stone', 'Piedra suelta.'),
    '13,11': site('Veta azul', 'essence', 'Esencia en la roca.'),
    '2,2': { name: 'Provisiones', type: 'chest', gold: 1200, description: 'Lo que dejó otra columna.' },
    '17,10': { name: 'Arca olvidada', type: 'chest', gold: 1200, description: 'Nadie volvió a por ella.' }
  };
  for (const foe of data.foes) places[foe.at] = site(foe.name, 'tower', foe.desc, foe.id);
  if (data.goal) places[data.goal.at] = site(data.goal.name, 'ruins', data.goal.desc);
  return { w, h, locations: places, terrain };
}

// --- Escenas. ---
Object.assign(SCENES, {
  h4Arrive: { title: 'Un castillo para continuar', lines: [
    ['', 'El consejero parte hacia la corte con los guerreros humanos de escolta. Mara se queda con los clanes que la nombraron.'],
    ['', 'La horda le concede un castillo. No es un ejército: es un sitio desde el que reunirlo, y la horda ya está en marcha.'],
    ['Ozag', 'Antes de que corras tras ellos: elige qué vas a aprender de mí.']
  ] },
  h4Clan: { title: 'Ser señora de clan no basta', lines: [
    [HORDE_LORD, 'Tu título vale en tus cuatro fuertes. Aquí todavía no eres nadie. Ese clan dirá si mereces hablar.']
  ] },
  h4Audience: { title: 'El destino de la marcha', lines: [
    ['', 'El otro clan cede. Con el brujo a su lado, Mara explica la advertencia del gran mal y que quizá marchan contra quien no es.'],
    ['Mara', 'Si sabemos que viene una amenaza, necesitamos saber contra quién vamos a luchar.'],
    [HORDE_LORD, 'Los enanos se están preparando.'],
    ['Mara', 'Eso no me dice qué creen que viene hacia ellos.']
  ] },
  h5Offer: { title: 'Ofrecerse como prueba', lines: [
    ['Mara', 'Si los enanos no son el enemigo, podéis gastar vuestra fuerza mientras quien os amenazó espera. Dejadme averiguarlo.'],
    [HORDE_LORD, '¿Y si lo son?'],
    ['Mara', 'Entonces yo seré quien llegue primero. No toda la horda.'],
    ['', 'El lord acepta. Detrás de ella marchan orcos que también pueden morir por esa frase.']
  ] },
  h5GateA: { title: 'La primera puerta', lines: [
    ['', 'Los enanos ven orcos y cierran. Para ellos es el ataque que les habían anunciado. No hay ocasión de explicar nada antes de la sangre.'],
    ['', 'Mara perdona a los que quedan. Eso no devuelve a los demás.']
  ] },
  h5Truth: { title: 'Advertencias enfrentadas', lines: [
    ['', 'El alcaide escucha porque ya no puede hacer otra cosa. Les dijeron que la horda venía a destruirlos, apoyada por fuerzas oscuras.'],
    ['Mara', 'A la horda le dijeron lo mismo de vosotros.'],
    ['', 'El rey enano ha partido hacia MinasUrght a buscar la Gran Esmeralda. Le revelaron dónde está. Cree que con ella podrá impedir que los aniquilen.'],
    ['Mara', '¿Quién le dijo dónde buscar?']
  ] },
  h5Message: { title: 'No ataquéis', lines: [
    ['', 'Le dejan seguir. Mara envía a la horda un jinete con su sello de clan y el testimonio de ambos lados: que no ataquen. Llevará prueba del engaño.']
  ] },
  h6Arrive: { title: 'Un aliado no son todas las guarniciones', lines: [
    ['', 'La fortaleza de los pasos le presta un castillo. Más adentro nadie ha recibido el mensaje, y quien lo ha oído no tiene por qué creerlo.']
  ] },
  h6FortA: { title: 'Órdenes escritas', lines: [
    ['', 'En la sala de guardia, la orden sigue clavada: la horda ya marcha, no se parlamenta. Alguien la escribió antes de que la horda saliera.']
  ] },
  h6Emerald: { title: 'El destello', lines: [
    ['', 'Cuando Mara llega, el rey ya tiene la Gran Esmeralda en las manos. La gema brilla.'],
    ['', 'La luz es blanca y no hace ruido hasta después. Cuando se apaga, la esmeralda no está. A su alrededor hay familiares y amigos del rey que no vuelven a levantarse.'],
    [DWARF_KING, '¿La tienen ellos?'],
    ['Mara', 'No lo sé.'],
    [DWARF_KING, 'Si la horda sabe cómo estamos…'],
    ['Mara', 'Por eso tienen que saber qué os ha pasado. Alguien quería que tuvierais miedo unos de otros antes de llegar hasta aquí.']
  ] },
  h6Truce: { title: 'Una tregua y dos promesas', lines: [
    ['', 'Mara cuenta, ante los clanes y las guarniciones, que a su propio rey también lo atacaron, y que todo podría estar unido.'],
    ['', 'No habrá guerra. Se conocen demasiado para fiarse, pero ninguno quiere ser el títere de un tercero.'],
    [DWARF_KING, 'Dinos quién fue y tendrás hachas.'],
    [HORDE_LORD, 'Y la horda.']
  ] },
  h7Road: { title: 'El camino de vuelta', lines: [
    ['', 'Vuelve con una guerra que no ocurrió y una esmeralda que no pudo retener. Los primeros demonios aparecen antes que las primeras aldeas.']
  ] },
  h7Demons: { title: 'En los libros', lines: [
    ['', 'Nadie en la columna había visto uno. Los enanos dejan de discutir con los orcos el resto del día.']
  ] },
  h7News: { title: 'La noticia', lines: [
    ['', 'El mensajero trae un pliego de la corte. El rey no estaba envenenado: estaba maldecido.'],
    ['', 'Fujur encontró las tres piezas de un artefacto contra la maldición. La Mano Izquierda volvió con la escolta humana, y con el maestro mago hizo el rito. El rey fue dado por salvado hace unos días.'],
    ['', 'Desde entonces llegan noticias de demonios que se acercan. A Mara se le pide prepararse para una gran batalla.']
  ] },
  h7Thought: { title: 'Dos misiones', lines: [
    ['', 'Había imaginado volver con pruebas. Explicar por qué me quedé, por qué valía la pena no regresar antes.'],
    ['', 'Fujur había encontrado las piezas. El rey había despertado. Durante un momento quise creer que, esta vez, las dos misiones habían terminado bien.'],
    ['', 'Después vi que también había demonios en nuestro camino.']
  ] }
});

// --- Llegada ---
function startHordeChapter(chapter) {
  const data = HORDE[chapter];
  if (isLieutenant()) swapHeroes();
  returnBenchItems();
  setChapterMap(chapter);
  const entry = hordeHome(), castle = `horde${chapter}`;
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
  Object.assign(state.clan, { chief: null, takenDays: [], horde: { day: state.day }, morale: Math.max(1, state.clan.morale ?? 0) });
  Object.assign(state.flags, { pendingEnding: false, hordeBase: true, hordeDone: false, ...Object.fromEntries(hordeFlags(data).map(flag => [flag, false])) });
  for (const id of data.scenes) state.flags[`scene_${id}`] = false;
  takeStronghold(castle);
  state.move = maxMove();
  state.heroMagic = maxMagic();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) state.revealed.add(key(x, y));
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderResources(); renderMap(); showScreen('map'); saveGame(true);
  playScene(data.scenes[0]);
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
  const data = hordeData(), flags = state.flags;
  if (state.chapter === 14 && flags.h4Clan) playScene('h4Audience');
  if (state.chapter === 15) {
    if (flags.h5GateA || flags.h5GateB) playScene('h5GateA');
    if (flags.h5Hold) { playScene('h5Truth'); playScene('h5Message'); }
  }
  if (state.chapter === 16) {
    if (flags.h6FortA) playScene('h6FortA');
    if (flags.h6King) { playScene('h6Emerald'); playScene('h6Truce'); }
  }
  if (state.chapter === 17) {
    if (flags.h7Demons) playScene('h7Demons');
    if (flags.h7News) { playScene('h7News'); playScene('h7Thought'); }
  }
  return data;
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
  const data = hordeData(), goal = data.goal;
  if (state.flags.hordeDone && (loc.type === 'ruins' || loc.type === 'tower')) return { text: 'Ver el final del capítulo →', run: openHordeEnding };
  if (goal && loc.name === goal.name) {
    return goal.after.every(flag => state.flags[flag]) ? { text: goal.action, run: reachHordeGoal } : { text: 'Todavía no se puede llegar', run: reachHordeGoal, disabled: true };
  }
  return null;
}

// --- Panel de misión y crónica ---
function hordeGoals() {
  const data = hordeData(), goals = [];
  if (data.need) goals.push({ done: armySize() >= data.need || Boolean(state.flags.h4Clan), text: `Reúne ${data.need} soldados (llevas ${armySize()})`, next: 'Recluta en tu castillo.', target: HORDE_AT });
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
  document.querySelector('#optional-objective').replaceChildren(el('span', '', 'RAMA DE LA HORDA'), el('p', '', 'Fujur busca las reliquias lejos de aquí. Mara no sabe cómo le va.'));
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
