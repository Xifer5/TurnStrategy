// Capítulo V: el anillo y la acusación. Diseño en outputs/diseno-capitulo-05.md.
// Los castillos élficos usan el mismo sistema que los de los clanes (chapter2.js y clan-city.js).

// --- Tropas élficas. Arte provisional: un dibujo humano teñido de verde. ---
// [clave, nombre, nivel, coste, por semana, base del dibujo, papel, combate]
const ELF_REGULAR = [
  ['elfScouts', 'Exploradores', 1, { gold: 45 }, 14, 'spearmen', 'Rápidos y frágiles', { hp: 7, attack: 5, defense: 3, damage: [1, 3], speed: 7 }],
  ['elfArchers', 'Arqueros de dosel', 2, { gold: 80 }, 8, 'archers', 'Muy buen alcance', { hp: 6, attack: 6, defense: 3, damage: [2, 4], speed: 5, shots: 16 }],
  ['elfGuards', 'Guardianes', 3, { gold: 100 }, 7, 'pikes', 'Aguantan la línea', { hp: 15, attack: 6, defense: 9, damage: [2, 4], speed: 4 }],
  ['elfStags', 'Jinetes ciervo', 4, { gold: 180 }, 3, 'knights', 'Carga por el flanco', { hp: 24, attack: 9, defense: 7, damage: [5, 7], speed: 8, abilities: ['charge'] }],
  ['elfBallista', 'Lanzavirotes de madera viva', 5, { gold: 230, wood: 2 }, 1, 'trebuchets', 'Asedio a distancia', { hp: 35, attack: 10, defense: 7, damage: [8, 11], speed: 3, shots: 10, abilities: ['noRangePenalty', 'breaker'] }],
  ['elfDragon', 'Dragón del bosque', 6, { gold: 450, essence: 1 }, 1, 'griffins', 'El golpe fuerte', { hp: 40, attack: 11, defense: 10, damage: [8, 12], speed: 9, abilities: ['flying'] }]
];
// [clave, nombre, desde, base, precio de mejorar, combate]
const ELF_EVOLVED = [
  ['elfRangers', 'Rastreamontes', 'elfScouts', 'swordsmen', 18, { hp: 8, attack: 6, defense: 4, damage: [2, 3], speed: 8 }],
  ['elfMoon', 'Arqueros lunares', 'elfArchers', 'royalArchers', 28, { hp: 7, attack: 7, defense: 4, damage: [3, 4], speed: 6, shots: 24 }],
  ['elfOakwards', 'Custodios del robledal', 'elfGuards', 'pikes', 30, { hp: 19, attack: 7, defense: 11, damage: [3, 5], speed: 4 }],
  ['elfGladeRiders', 'Jinetes del claro', 'elfStags', 'knights', 45, { hp: 30, attack: 11, defense: 8, damage: [6, 8], speed: 9, abilities: ['charge'] }],
  ['elfRootWatch', 'Vigía de raíz', 'elfBallista', 'trebuchets', 70, { hp: 45, attack: 12, defense: 9, damage: [10, 14], speed: 3, shots: 12, abilities: ['noRangePenalty', 'breaker'] }],
  ['elfAncient', 'Dragón antiguo del dosel', 'elfDragon', 'griffins', 90, { hp: 52, attack: 14, defense: 12, damage: [10, 14], speed: 10, abilities: ['flying'] }]
];
const elfUnits = [
  ...ELF_REGULAR.map(([id, name, tier, , , , role, battle]) => ({ id, name, tier, role, battle: { id: `e-${id}`, ...battle } })),
  ...ELF_EVOLVED.map(([id, name, from, , , battle]) => ({ id, name, tier: ELF_REGULAR.find(entry => entry[0] === from)[2], role: ELF_REGULAR.find(entry => entry[0] === from)[6], battle: { id: `e-${id}`, ...battle } }))
];
extraUnits.push(...elfUnits);
for (const unit of elfUnits) unitNameById.set(unit.id, unit.name);
for (const [id, , , , , base] of ELF_REGULAR) spriteAliases[id] = { base, filter: 'hue-rotate(70deg) saturate(1.3)' };
for (const [id, , , base] of ELF_EVOLVED) spriteAliases[id] = { base, filter: 'hue-rotate(120deg) saturate(1.5) brightness(1.1)' };
const ELF_DWELLING = { elfScouts: 'scoutLodge', elfArchers: 'bowGrove', elfGuards: 'oakGuard', elfStags: 'stagGlade', elfBallista: 'rootWorks', elfDragon: 'dragonCrown' };
const elfRecruits = ELF_REGULAR.map(([id, name, tier, cost, growth]) => ({ id, name, tier, cost, growth, building: ELF_DWELLING[id] }));
const elfEvolutions = ELF_EVOLVED.map(([id, name, from, , perUnit]) => ({
  from, to: id, perUnit, fromName: elfUnits.find(unit => unit.id === from).name, toName: name, desc: '+iniciativa, vida y daño'
}));

// --- Edificios. Cada uno toma prestado el dibujo de un edificio humano. ---
function elfChain(arts, levels, needs = [], always = false) {
  return levels.map(([id, name, desc, cost, effects, extra], index) => ({
    id, name, desc, cost, effects, artFrom: arts[index],
    ...(index ? { upgradeOf: levels[index - 1][0], needs: [levels[index - 1][0], ...(extra || [])] } : { needs, always })
  }));
}
const elfDwelling = (arts, id, name, desc, cost, upgrade, unit, extra, upgradeCost, needs, always) => elfChain(arts, [
  [id, name, desc, cost],
  [`${id}2`, upgrade, `+${extra} por semana.`, upgradeCost, { weeklyGrowth: { [unit]: extra } }]
], needs, always);
const elfBuildings = [
  ...elfChain(['townHall', 'civicHall', 'councilPalace', 'capitol'], [
    ['elfHall', 'Casa del consejo', 'Nivel 1: 500 de oro al día.', {}, { income: 500 }],
    ['elfHall2', 'Salón de las hojas', 'Nivel 2: 750 de oro al día.', { gold: 500, wood: 2, stone: 2 }, { income: 750 }],
    ['elfHall3', 'Corte del roble', 'Nivel 3: 1000 de oro al día.', { gold: 1200, wood: 4, stone: 5 }, { income: 1000 }],
    ['elfHall4', 'Árbol del trono', 'Nivel 4: 1500 de oro al día.', { gold: 2800, wood: 6, stone: 8, essence: 2 }, { income: 1500 }, ['elfFort3']]
  ], [], true),
  ...elfChain(['fort', 'citadel', 'stoneCastle', 'royalKeep'], [
    ['elfFort', 'Cerca viva', 'Nivel 1: las tropas crecen a su ritmo.', {}, { growthMultiplier: 1 }],
    ['elfFort2', 'Muro de espinos', 'Nivel 2: +25% de tropas cada semana.', { gold: 500, wood: 2, stone: 4 }, { growthMultiplier: 1.25 }],
    ['elfFort3', 'Bastión de raíces', 'Nivel 3: +50% de tropas cada semana.', { gold: 1000, wood: 4, stone: 6 }, { growthMultiplier: 1.5 }],
    ['elfFort4', 'Ciudad del dosel', 'Nivel 4: el doble de tropas cada semana.', { gold: 2000, wood: 6, stone: 8, essence: 1 }, { growthMultiplier: 2 }]
  ], [], true),
  ...elfDwelling(['barracks', 'royalBarracks'], 'scoutLodge', 'Refugio de exploradores', 'Recluta exploradores.', {}, 'Refugio alto', 'elfScouts', 4, { gold: 320, wood: 3, stone: 3 }, [], true),
  ...elfDwelling(['gallery', 'watchGallery'], 'bowGrove', 'Arboleda de arqueros', 'Recluta arqueros de dosel.', { gold: 260, wood: 3 }, 'Arboleda alta', 'elfArchers', 3, { gold: 350, wood: 4, stone: 2 }, ['scoutLodge']),
  ...elfDwelling(['citadel', 'stoneCastle'], 'oakGuard', 'Ronda del robledal', 'Recluta guardianes.', { gold: 340, wood: 3, stone: 2 }, 'Ronda antigua', 'elfGuards', 2, { gold: 450, wood: 4, stone: 4 }, ['scoutLodge']),
  ...elfDwelling(['stables', 'royalStables'], 'stagGlade', 'Claro de los ciervos', 'Recluta jinetes ciervo.', { gold: 420, wood: 5, stone: 2 }, 'Gran claro', 'elfStags', 1, { gold: 450, wood: 4, stone: 3 }, ['bowGrove']),
  ...elfDwelling(['workshop', 'siegeFoundry'], 'rootWorks', 'Vivero de madera viva', 'Hace crecer lanzavirotes.', { gold: 360, wood: 4, stone: 4 }, 'Gran vivero', 'elfBallista', 1, { gold: 450, wood: 5, stone: 4 }, ['oakGuard']),
  ...elfDwelling(['aerie', 'griffinAerie'], 'dragonCrown', 'Copa del dragón', 'Atrae al dragón del bosque.', { gold: 600, wood: 5, stone: 3, essence: 2 }, 'Copa antigua', 'elfDragon', 1, { gold: 650, wood: 4, stone: 5, essence: 2 }, ['stagGlade']),
  ...elfChain(['training', 'warAcademy'], [
    ['elfDrill', 'Círculo de maestros', 'Permite mejorar las tropas élficas.', { gold: 400, wood: 4, stone: 3 }],
    ['elfDrill2', 'Gran círculo de maestros', 'Mejorar tropas cuesta un 20% menos.', { gold: 450, wood: 3, stone: 4 }, { evolutionDiscount: 0.2 }]
  ], ['scoutLodge']),
  { id: 'market', name: 'Mercado', desc: 'Compra y vende madera, piedra y esencia.', cost: { gold: 400, wood: 3 }, needs: ['elfHall'], artFrom: 'market' },
  ...elfChain(['mageGuild', 'mageGuild2'], [
    ['mageGuild', 'Fuente de los cantos', 'Enseña Lentitud, Bendición y Visión.', { gold: 500, wood: 3, stone: 3 }],
    ['mageGuild2', 'Fuente profunda', 'Enseña Rayo, Maldición y Marcha a quien tenga Erudición.', { gold: 900, stone: 4, essence: 2 }]
  ], ['elfHall'])
];
const ELF_CITY = { catalog: elfBuildings, units: elfRecruits, evolutions: elfEvolutions, hall: 'elfHall', fort: 'elfFort', training: 'elfDrill', look: 'elf' };

// --- Castillos. El bastión aliado ya es «tuyo»; los otros tres se conquistan. ---
const ELF_ART = 'art/mapa/castillo-elfo.webp';
const ELF_CASTLES = [
  { id: 'ally', at: '2,9', flag: 'allyTaken', name: 'Bastión del Anillo', short: 'Anillo', art: ELF_ART, city: ELF_CITY },
  { id: 'roots', at: '17,9', flag: 'rootsTaken', name: 'Castillo de las Raíces', short: 'Raíces', art: ELF_ART, city: ELF_CITY },
  { id: 'river', at: '15,5', flag: 'riverTaken', name: 'Castillo del Río', short: 'Río', art: ELF_ART, city: ELF_CITY },
  { id: 'lookout', at: '6,2', flag: 'lookoutTaken', name: 'Castillo del Mirador', short: 'Mirador', art: ELF_ART, city: ELF_CITY }
];
const HOSTILE_ELF = ELF_CASTLES.slice(1);
const elfCastle = id => HOSTILE_ELF.find(castle => castle.id === id);
Object.assign(CLAN_PREBUILT, {
  ally: ['elfHall', 'elfFort', 'scoutLodge', 'bowGrove', 'market'],
  roots: ['elfHall', 'elfFort', 'scoutLodge', 'oakGuard'],
  river: ['elfHall', 'elfFort', 'scoutLodge', 'bowGrove', 'stagGlade'],
  lookout: ['elfHall', 'elfFort', 'scoutLodge', 'bowGrove', 'oakGuard', 'rootWorks']
});
Object.assign(CLAN_START_STOCK, {
  ally: { elfScouts: 28, elfArchers: 16 },
  roots: { elfScouts: 12, elfGuards: 10 },
  river: { elfArchers: 10, elfStags: 5 },
  lookout: { elfGuards: 10, elfBallista: 1 }
});

// --- Guarniciones ---
const elfTroops = list => ({ avatar: list[0][0], troops: list.map(([id, count]) => {
  const unit = elfUnits.find(entry => entry.id === id);
  return { ...unit.battle, kind: id, name: unit.name, count };
}) });
Object.assign(enemyGarrisons, {
  roots: elfTroops([['elfGuards', 16], ['elfArchers', 18], ['elfScouts', 30]]),
  river: elfTroops([['elfArchers', 30], ['elfGuards', 18], ['elfStags', 8], ['elfScouts', 24]]),
  lookout: elfTroops([['elfGuards', 24], ['elfMoon', 22], ['elfStags', 9], ['elfBallista', 2], ['elfDragon', 1]]),
  hunter: elfTroops([['elfStags', 6], ['elfScouts', 22], ['elfArchers', 12]]),
  elfWatch1: elfTroops([['elfScouts', 16], ['elfArchers', 8]]),
  elfWatch2: elfTroops([['elfGuards', 9], ['elfArchers', 10]])
});
Object.assign(encounterFlags, { roots: 'rootsTaken', river: 'riverTaken', lookout: 'lookoutTaken', hunter: 'hunterBeaten', elfWatch1: 'elfWatch1', elfWatch2: 'elfWatch2' });
Object.assign(rewards, {
  roots: { gold: 600, text: 'El Castillo de las Raíces es tuyo. Los vencidos esperan tu palabra.' },
  river: { gold: 700, text: 'El Castillo del Río es tuyo. Los vencidos esperan tu palabra.' },
  lookout: { gold: 900, text: 'El Castillo del Mirador es tuyo. Los vencidos esperan tu palabra.' },
  hunter: { gold: 400, text: 'Se retira a su castillo, y esta vez no volverá a salir. Ganas 400 de oro.' },
  elfWatch1: { gold: 200, text: 'La guardia del bosque se aparta. Ganas 200 de oro.' },
  elfWatch2: { gold: 300, text: 'La guardia del vado se retira. Ganas 300 de oro.' }
});

// --- Castellanos: héroes del bando contrario. Uno sale a buscarte. ---
Object.assign(BOSSES, {
  roots: { name: 'Castellano Torvel', attack: 0, defense: 2, trait: 'Sus líneas resisten más.' },
  river: { name: 'Castellana Nerys', attack: 1, defense: 0, fast: ['elfStags', 'elfScouts'], haste: 1, trait: 'Jinetes y exploradores avanzan una casilla más.' },
  lookout: { name: 'Castellano Aelar', attack: 1, defense: 1, morale: 2, gateHp: 1, order: { round: 3, rounds: 2, defense: 3, name: 'Cerrad el dosel' }, trait: 'Moral alta. En las rondas 3 y 4 ordena cerrar el dosel: +3 de defensa.' }
});
const HUNTER_DELAY = 4;
const hunterLocation = () => ({ name: BOSSES[state.clan.chief.id].name, type: 'raid', guard: 'hunter', description: 'Ha salido de su castillo a buscarte. Si le vences aquí, ya no saldrá más. Mientras está fuera, su castillo no le tiene.' });

// --- Confianza ---
const five = () => state.clan.five;
const trust = () => elfChapter() ? five().trust : 0;
const changeTrust = amount => { five().trust = Math.max(0, Math.min(5, five().trust + amount)); };
const elfTaken = () => HOSTILE_ELF.filter(castle => state.flags[castle.flag]).length;
// Los que dejaste ir refuerzan el siguiente castillo; con mucha confianza, parte se niega a luchar.
function elfGarrisonFactor(scenario) {
  // En el VI, si tardas, Hydro refuerza su torre.
  if (state.chapter === 6) return scenario === 'hydroTower' && state.day - state.clan.six.day >= SIX_LATE_DAYS ? 1.25 : 1;
  if (state.chapter !== 5 || !elfCastle(scenario)) return 1;
  return 1 + five().reinforce - (five().trust >= 4 ? 0.2 : 0);
}
// Con poca confianza, el bastión aliado solo entrega las tropas básicas.
const elfRefusal = (cityId, unit) => {
  if (state.chapter !== 6) return cityId === 'ally' && trust() <= 1 && unit.tier > 2 ? 'Con tan poca confianza, el bastión solo entrega exploradores y arqueros.' : '';
  // En el VI las casas dan según la confianza con la que terminó el V.
  if (trust() <= 1 && unit.tier > 2) return 'Con tan poca confianza, las casas solo entregan exploradores y arqueros.';
  return trust() <= 3 && unit.tier > 4 ? 'Sus lanzavirotes y dragones solo se confían con Confianza 4.' : '';
};

// --- Capitana: segundo héroe, con magia sencilla. ---
const CAPTAIN = { name: 'Capitana Ilvane', cost: 1500, escort: { elfScouts: 14, elfArchers: 8 }, attack: 2, defense: 3, magic: 8, power: 1, schools: { vital: 1, elemental: 1 }, sprite: 'elfOakwards', title: 'Capitana del bastión', trait: ['Capitana', 'Lleva tropas donde Mara no está y lanza hechizos sencillos en combate. Si cae, se pierde.'] };
const GORAK = { ...LIEUTENANT };
function applyChapterHero(chapter) {
  for (const field of Object.keys(CAPTAIN)) delete LIEUTENANT[field];
  Object.assign(LIEUTENANT, chapter >= 5 ? CAPTAIN : GORAK);
}
function joinCaptain() {
  const [x, y] = ELF_CASTLES[0].at.split(',').map(Number);
  const army = Object.fromEntries(Object.keys(state.army).map(kind => [kind, 0]));
  state.bench = { hero: { x, y }, army: { ...army, ...CAPTAIN.escort }, move: MAX_MOVE, asleep: false, destination: null, lastSafePosition: { x, y }, equipment: emptyEquipment() };
}

// Retratos provisionales: una inicial sobre un fondo de color.
const initialPortrait = (letter, color) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="${color}"/><text x="32" y="44" font-size="34" font-family="serif" text-anchor="middle" fill="#f4e7c3">${letter}</text></svg>`)}`;
Object.assign(PORTRAITS, {
  'Capitana Ilvane': initialPortrait('I', '#2f6b4a'), 'Castellano Torvel': initialPortrait('T', '#6b4f2f'),
  'Castellana Nerys': initialPortrait('N', '#2f4f6b'), 'Castellano Aelar': initialPortrait('A', '#5a3d6b'), Hydro: initialPortrait('H', '#31414f')
});

// --- Mapa ---
function chapterFiveMap() {
  const w = 20, h = 12, terrain = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) terrain[key(x, y)] = 'plains';
  const box = (kind, x0, y0, x1, y1) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) terrain[key(x, y)] = kind;
  };
  [[0,0,19,0],[0,1,0,5],[19,3,19,11]].forEach(a => box('mountain', ...a));
  [[3,4,7,7],[11,3,13,6],[12,10,16,11],[1,10,6,11]].forEach(a => box('forest', ...a));
  [[9,1,11,1],[17,6,18,7]].forEach(a => box('hill', ...a));
  box('water', 9, 4, 9, 11);
  [[2,9,17,9],[15,2,15,8],[2,2,18,2],[2,3,2,8]].forEach(a => box('road', ...a));
  const castle = (entry, description, guard) => site(entry.name, 'stronghold', description, guard);
  const places = {
    '2,9': { ...castle(ELF_CASTLES[0], 'El único bastión que te abre sus puertas, por el anillo del consejero.'), art: ELF_ART },
    '17,9': { ...castle(ELF_CASTLES[1], 'Murallas entre árboles viejos.', 'roots'), art: ELF_ART },
    '15,5': { ...castle(ELF_CASTLES[2], 'Vados estrechos y arqueros en cada orilla.', 'river'), art: ELF_ART },
    '6,2': { ...castle(ELF_CASTLES[3], 'El más fuerte. Desde sus torres se ve todo el bosque.', 'lookout'), art: ELF_ART },
    '18,2': { name: 'Camino de Hydro', type: 'closed', description: 'Cerrado hasta que los tres castillos hayan caído.' },
    '12,9': site('Guardia del bosque', 'orcCamp', 'Arqueros que no quieren preguntas.', 'elfWatch1'),
    '15,3': site('Guardia del vado', 'orcCamp', 'Vigilan el paso al norte.', 'elfWatch2'),
    '4,9': site('Arroyo de oro', 'gold', 'Pepitas entre las raíces.'),
    '13,2': site('Mina antigua', 'gold', 'Abandonada desde hace generaciones.'),
    '7,8': site('Tala permitida', 'wood', 'Árboles marcados para caer.'),
    '2,4': site('Cantera blanca', 'stone', 'La piedra de los viejos muros.'),
    '14,8': site('Manantial de esencia', 'essence', 'El agua brilla por la noche.'),
    '5,8': { name: 'Ofrenda del camino', type: 'chest', gold: 400, description: 'Dejada para un viajero.' },
    '10,2': { name: 'Arca escondida', type: 'chest', gold: 500, description: 'Con un sello borrado.' },
    '18,4': { name: 'Leña seca', type: 'pile', resource: 'wood', amount: 5, description: 'Lista para una obra.' }
  };
  return { w, h, locations: places, terrain };
}

// --- Escenas. No revelan quién está detrás de Hydro. ---
// Algunas cambian según lo que Mara trae del capítulo IV y lo que hace aquí: por eso sus líneas se calculan al leerlas.
const staffRemark = () => state.study?.staff === 'mage'
  ? [['Mensajero', 'Y pregunta también a quién le quitaste ese bastón de la torre.'], ['Mara', 'Me lo dieron.'], ['Mensajero', 'Eso dicen todos.']]
  : [['Mensajero', 'Y pregunta qué hace una sierva de demonios con una rama recogida del suelo. Aquí sabemos lo que significa: no le gusta que la traigas.'], ['', 'Varios arqueros miran el bastón, y uno baja el arco.']];
const studyRemark = () => state.study?.family === 'arcane'
  ? ['Capitana Ilvane', 'Estudias la rama arcana. Si usas la sangre delante de los míos, no podré defenderte. No te lo digo como amenaza.']
  : ['Capitana Ilvane', 'Estudias los elementos. Aquí eso se entiende. Lo que no se entiende es que alguien lo aprenda en una ciudad.'];
Object.assign(SCENES, {
  c5Arrive: { title: 'La guardia pide pruebas', get lines() { return [
    ['', 'El bosque empieza sin avisar. Durante dos días nadie sale al camino, y durante dos días Mara sabe que la están mirando.'],
    ['', 'Las puertas del bastión no se abren. Una docena de arcos apunta desde las ramas.'],
    ['Capitana Ilvane', 'Los humanos no cruzan este bosque. Dime por qué no debo disparar.'],
    ['Mara', 'El rey se muere. Vengo de parte de quien lleva doscientos años a su lado.'],
    ['', 'Levanta la mano con el anillo. La capitana lo mira mucho rato, y luego mira la mano, y luego la marca vieja que el anillo trae grabada por dentro.'],
    ['Capitana Ilvane', 'Mi madre le vio llevarlo cuando se marchó a vivir entre los vuestros. Dijo que volvería en un año. Para nosotros un año es poco; no volvió en ninguno.'],
    ['Capitana Ilvane', 'Ese anillo no se regala. Puedes entrar. Creerte es otra cosa.'],
    studyRemark(),
    ['', 'Dentro le dan agua y un banco. Nadie se sienta a su lado. Es la primera vez desde Cantoalba que no tiene a quién mandar ni a quién pedir consejo.']
  ]; } },
  c5Accuse: { title: 'La acusación', get lines() { return [
    ['', 'Un mensajero llega antes de que Mara termine de dejar las armas. Lee en voz alta, en el patio, para que lo oigan todos.'],
    ['Mensajero', 'Hydro, alto elfo, mago, custodio de dos de las tres, dice: la humana sirve a los demonios.'],
    ['Mensajero', 'Dice: viene a por lo que hemos guardado desde antes de que existieran sus reyes. Y pregunta: ¿dónde está quien garantiza su palabra?'],
    ['Mara', 'Con el rey. No puede moverse de su lado.'],
    ['Mensajero', 'Muy conveniente.'],
    ...staffRemark(),
    ['', 'Cuando se marcha, el patio tarda en volver a hablar. Tres castillos ya le han dado la razón.'],
    ['Capitana Ilvane', 'Hydro no es un necio ni un fanfarrón. Enseñó a la mitad de los magos de este reino. Si quieres que le dejen de creer, no basta con que ganes.']
  ]; } },
  c5Answer: { title: 'La respuesta del consejero', get lines() { return [
    ['', 'La carta llega con su letra y con un nombre antiguo que solo él usa. La capitana la lee primero, sin pedir permiso, y después se la devuelve con las dos manos.'],
    ['Consejero', '«El anillo se lo di yo. Quien dude puede venir a preguntármelo; estaré donde llevo doscientos años».'],
    ['Consejero', '«Para ti: el rey sigue como lo dejaste, pero los sanadores se relevan cada vez más seguido. La mayor ha cumplido doce. Pidió pasar el día en la cámara y el consejo discutió una hora si eso significaba algo».'],
    ['Consejero', '«Tu maestro viene a preguntar si hay noticias. Dice que es por unos índices que dejaste a medias. Carraspea mucho. El del bosque ha mandado un mirlo; no he sabido qué decirle».'],
    ['', 'Mara vuelve al principio y lo lee otra vez, muy despacio.'],
    ['Capitana Ilvane', 'Es suya. Se lo diré a quien quiera oírlo.'],
    ['Hydro', 'Una carta se falsifica. Un consejero cautivo escribe lo que le dicten.']
  ]; } },
  c5Records: { title: 'Los registros de custodia', lines: [
    ['', 'En el archivo del último castillo, los libros de custodia siguen al día. Generaciones de firmas, una por cada relevo, ninguna saltada.'],
    ['', '«Entregadas a Hydro las dos reliquias, por su mano y bajo su firma». Debajo, la fecha: antes de que Mara llegara al bosque.'],
    ['', 'Al margen, con la misma letra: «Dice saber dónde está la tercera».'],
    ['Capitana Ilvane', 'Nos pidió que te cerráramos el paso cuando ya las tenía.'],
    ['', 'Nadie en la sala dice nada durante un rato. Los que hace una hora defendían sus puertas miran el suelo.'],
    ['Capitana Ilvane', 'Murieron aquí por guardar algo que ya no estaba. Voy a tener que contárselo a sus casas.'],
    ['Mara', 'Entonces voy a buscarle.'],
    ['', 'Ha vuelto a vencer a todos los que se le pusieron delante. Esta vez no sabe si eso dice algo bueno de ella.']
  ] },
  c5Night: { title: 'La primera noche con un castillo', get lines() { return [
    ['', 'Mara no duerme. En los Corrales aprendió que, después de ganar, alguien espera ver qué hace con los que perdieron.'],
    ...({
      free: [['Mara', 'Les dejé las armas. Puede que mañana me disparen con ellas.'], ['', 'Lo curioso es que no le parece una tontería. Le parece algo que podría contar en el claro sin bajar la vista.']],
      disarm: [['Mara', 'Los desarmé. Nadie puede decir que fui cruel.'], ['', 'Tampoco nadie ha dicho otra cosa. Se pregunta si bastaba con no ser cruel.']],
      take: [['Mara', 'Necesitábamos las reservas.'], ['', 'Es verdad. También era verdad en el territorio orco, cada vez que decía que un castigo era necesario.']]
    })[state.clan.five.choices[0] || 'disarm'],
    ['', 'Fuera, alguien canta en una lengua que no entiende. Es una lista de nombres.']
  ]; } },
  roots: { title: 'Castillo de las Raíces', get lines() { return [
    ...parleyLines('Torvel'),
    ['Castellano Torvel', 'Llevas un anillo prestado. No me basta.'],
    ['Mara', 'No he venido a quedarme con tu castillo.'],
    ['Castellano Torvel', 'Traes un ejército a mi puerta. Haz la cuenta.']
  ]; } },
  river: { title: 'Castillo del Río', get lines() { return [
    ...parleyLines('Nerys'),
    ['Castellana Nerys', 'Mi río ha parado a gente con mejores razones que las tuyas.'],
    ['Mara', 'Las mías son un hombre que se muere.'],
    ['Castellana Nerys', 'Los hombres se mueren. Vosotros lo hacéis muy deprisa. Lo que guardamos tiene que durar más que cualquiera de ellos.']
  ]; } },
  lookout: { title: 'Castillo del Mirador', get lines() { return [
    ...parleyLines('Aelar'),
    ...(state.clan.five.choices.length
      ? [['Castellano Aelar', 'Desde aquí te he visto llegar. He visto lo que dejas detrás.'], ['Mara', 'Entonces habrás visto lo que hice con los vencidos.'], ['Castellano Aelar', 'Lo he visto. No decide lo que eres.']]
      : [['Castellano Aelar', 'Has venido primero a por mí. Desde aquí te he visto elegir el camino.'], ['Mara', 'Si eres quien más pesa, quiero hablar contigo.'], ['Castellano Aelar', 'No has traído gente para hablar.']])
  ]; } },
  hunter: { title: 'A campo abierto', lines: [
    ['', 'El castellano ha dejado sus murallas y viene a buscarte.']
  ] }
});
// Con mucha Confianza, el castellano acepta hablar antes: parte de los suyos no luchará.
function parleyLines(name) {
  if (trust() < 4) return [];
  return [
    ['', `Antes del asalto se abre un postigo. Sale ${name === 'Nerys' ? 'la castellana' : 'el castellano'}, sin armas, y la capitana Ilvane va a su encuentro.`],
    ['Capitana Ilvane', 'La he visto ganar y la he visto después de ganar. Lo segundo es lo que vengo a contarte.'],
    ['', 'Hablan hasta que cae la sombra. Las puertas no se rinden, pero parte de la guarnición deja los arcos y se va a casa.']
  ];
}

// --- Conversaciones con la capitana: se abren según avanza el capítulo. ---
// [clave, castillos necesarios, pregunta, líneas]
const CAPTAIN_TALKS = [
  ['humans', 0, 'Preguntar por qué desconfían de los humanos', [
    ['Capitana Ilvane', 'No es odio. Es que os vais enseguida. Firmáis algo, y cuando hay que cumplirlo firma un nieto que no se acuerda.'],
    ['Mara', 'En mi ciudad vivimos juntos.'],
    ['Capitana Ilvane', 'En tu ciudad. He oído que quien nace de los dos no es bienvenido en ninguna otra parte, tampoco aquí. No voy a fingir que eso es culpa vuestra.']
  ]],
  ['counselor', 0, 'Hablar de la Mano Izquierda', [
    ['Capitana Ilvane', 'Aquí se cuenta de dos maneras. Que se fue a enseñar a un reino pequeño a no matarse, y que se fue porque no soportaba decidir nada más.'],
    ['Mara', 'Pidió no tener ningún poder.'],
    ['', 'La capitana tarda en contestar.'],
    ['Capitana Ilvane', 'Entonces puede que las dos sean ciertas.']
  ]],
  ['relics', 1, 'Preguntar qué significa custodiar las reliquias', [
    ['Capitana Ilvane', 'Un relevo cada estación. Firmas, cuentas que sigue ahí y no la tocas. Mi abuelo lo hizo cuatrocientas veces.'],
    ['Mara', '¿Nunca para curar a nadie?'],
    ['Capitana Ilvane', 'Alguna vez lo pidieron. Se discutió tanto que quien lo pedía murió antes. No estoy orgullosa de eso.']
  ]],
  ['hydro', 2, 'Preguntar quién es Hydro para ella', [
    ['Capitana Ilvane', 'Fue mi maestro. Me enseñó lo poco que sé de magia con una paciencia que yo no merecía.'],
    ['Capitana Ilvane', 'Desde hace un tiempo duerme mal y habla de cosas que ha visto. Creí que eran los años.'],
    ['Mara', 'Yo tengo dos maestros. No sé qué haría si tuviera que ir contra uno.'],
    ['Capitana Ilvane', 'Irías. Y esperarías hasta el último momento que se te ocurriera otra cosa.']
  ]]
];
function openCaptainTalk(topic = '') {
  if (state.chapter !== 5) return;
  const talks = five().talks ||= [];
  const chosen = CAPTAIN_TALKS.find(([id, need]) => id === topic && elfTaken() >= need);
  if (chosen && !talks.includes(topic)) { talks.push(topic); saveGame(true); }
  const lines = el('div'), options = el('div', 'choice-questions');
  lines.append(...dialogueLines(chosen ? chosen[3] : [['', 'La capitana revisa flechas en el patio. Si le preguntas, contesta sin dejar de hacerlo.']]));
  options.append(...CAPTAIN_TALKS.map(([id, need, label]) => {
    const locked = elfTaken() < need;
    const button = choiceButton(locked ? `🔒 ${label} · tras ${need === 1 ? 'un castillo' : `${need} castillos`}` : `${talks.includes(id) ? '✓ ' : ''}${label}`, '', () => openCaptainTalk(id));
    button.disabled = locked;
    return button;
  }));
  dialogOf('Capitana Ilvane', lines, options, ...(canConfide() ? [choiceButton('Contarle lo que te pesa', 'sheet-main', confide)] : []),
    choiceButton('Salir', 'choice-again', closeChamber));
}
// Solo si ya pudo contárselo, entero o en parte, a alguno de sus maestros.
const canConfide = () => !five().confided && elfTaken() > 0 && Object.values(state.clan.four?.told || {}).some(how => how === 'all' || how === 'part');
function confide() {
  if (!canConfide()) return false;
  five().confided = true;
  saveGame(true);
  dialogOf('Lo que le pesa', ...dialogueLines([
    ['Mara', 'Cuando mando sobre quienes he vencido, no me fío de mí. Una vez me gustó hacer daño.'],
    ['', 'Ya lo ha dicho antes, a alguien que la quería. A alguien que apenas la conoce cuesta de otra manera.'],
    ['Capitana Ilvane', '¿Por qué me lo dices?'],
    ['Mara', 'Para que me pares si lo ves.'],
    ['', 'La capitana deja la flecha.'],
    ['Capitana Ilvane', 'Eso sí se lo puedo contar a los míos. No las palabras. Que lo pediste.']
  ]), choiceButton('Seguir', 'sheet-main', closeChamber));
  return true;
}

// Hydro responde a lo último que hiciste con los vencidos.
const HYDRO_OPENING = ['Un castillo ha caído ante una humana. Preguntaos quién gana con eso.', 'Dos castillos. Los demonios no necesitan quemar un bosque si alguien lo conquista por ellos.', 'Ha venido por lo que guardamos. Todo lo demás son modales.'];
const HYDRO_REPLY = {
  free: 'Los suelta para que cuenten que es buena. El que sirve a un amo paciente aprende paciencia.',
  disarm: 'Os deja la vida y os quita las manos. Hoy os parece justo.',
  take: 'Mirad vuestros almacenes vacíos y decidme que me equivoco.'
};
function hydroScene(number) {
  const choice = five().choices[number - 1];
  SCENES[`c5Hydro${number}`] = { title: `Mensaje de Hydro · ${number} de 3`, lines: [['Hydro', HYDRO_OPENING[number - 1]], ['Hydro', HYDRO_REPLY[choice]]] };
  return `c5Hydro${number}`;
}

// --- Qué hacer con los vencidos ---
const SPOILS = { gold: 800, wood: 8, stone: 8 };
const ELF_CHOICES = {
  free: { label: 'Dejarlos ir con sus armas', gain: '+1 de Confianza.', lose: 'Algunos volverán: el siguiente castillo tendrá más defensa.' },
  disarm: { label: 'Desarmarlos', gain: 'La Confianza no cambia.', lose: 'Nadie te lo agradece.' },
  take: { label: 'Tomar sus armas y reservas', gain: `+${SPOILS.gold} de oro, +${SPOILS.wood} de madera y +${SPOILS.stone} de piedra.`, lose: '−1 de Confianza.' }
};
const CASTELLAN_FALLEN = {
  roots: '«He hecho la cuenta», dice Torvel, sentado contra la puerta. «Me salen cuarenta casas sin alguien esta noche».',
  river: '«Tira mi arco al río si quieres», dice Nerys. «Pero no me digas que ha sido por nuestro bien».',
  lookout: '«Ahora mandas en la torre más alta», dice Aelar. «Mira bien desde arriba. A ver si distingues a quién has venido a salvar».'
};
function openElfDecision() {
  if (state.chapter !== 5 || !five().pending) return;
  const castle = elfCastle(five().pending);
  dialogOf(`Los vencidos de ${castle.short}`, el('p', 'choice-label', `CONFIANZA ${trust()} DE 5`),
    el('p', '', CASTELLAN_FALLEN[castle.id]), el('p', '', 'La capitana espera. Los prisioneros también. Lo que decidas se contará en los otros castillos.'),
    ...Object.entries(ELF_CHOICES).map(([id, choice]) => {
      const card = el('div', 'study-card'), buttons = el('div', 'study-actions');
      buttons.append(choiceButton('Elegir', 'sheet-main', () => decideElves(id)));
      card.append(el('h3', '', choice.label), el('p', '', choice.gain), el('p', 'study-lose', choice.lose), buttons);
      return card;
    }));
}
function decideElves(choice) {
  if (!five().pending || !ELF_CHOICES[choice]) return false;
  five().choices.push(choice);
  (five().byCastle ||= {})[five().pending] = choice;
  five().pending = null;
  state.flags.pendingEnding = false;
  five().reinforce = 0;
  if (choice === 'free') { changeTrust(1); five().reinforce = 0.15; }
  if (choice === 'take') {
    changeTrust(-1);
    for (const [resource, amount] of Object.entries(SPOILS)) state.resources[resource] += amount;
  }
  closeChamber();
  const count = five().choices.length;
  if (trust() >= 4 && !state.bench && !five().joined) {
    five().joined = true;
    joinCaptain();
    notify('La capitana Ilvane se une a tu expedición.');
  }
  // El diálogo va debajo y la escena encima: se lee primero el mensaje.
  if (count === 2 && !five().family) openFamily();
  playScene(hydroScene(count));
  if (count === 1) playScene('c5Night');
  if (count === 3) playScene('c5Records');
  renderResources(); saveGame(true); renderMap();
  return true;
}
const FAMILY_REPLIES = {
  listen: ['Escuchar sin decir nada', 'Mara escucha hasta el final: cómo se llamaba, que hacía las cuerdas de los arcos, que el pequeño todavía pregunta. La mujer no le da las gracias. Antes de irse le deja en la mano una cuerda sin montar.'],
  sorry: ['Pedir perdón', '«No me lo pidas para dormir mejor», dice la mujer. Mara no sabe si lo hacía por eso. «Si quieres hacer algo, aprende su nombre». Lo repite hasta que Mara lo dice bien.'],
  explain: ['Explicar por qué estás aquí', 'Mara habla del rey y de sus tres hijos. «El mío tampoco va a despertar», dice la mujer. «¿A los míos quién les va a buscar reliquias?». Mara no tiene respuesta y no inventa una.']
};
function openFamily() {
  const answer = el('p', 'choice-answer'), options = el('div', 'choice-questions');
  answer.setAttribute('role', 'status');
  options.append(...Object.entries(FAMILY_REPLIES).map(([id, [label, reply]]) => choiceButton(label, '', () => {
    five().family = id;
    saveGame(true);
    options.replaceChildren();
    answer.textContent = reply;
  })));
  dialogOf('Una familia pide hablar contigo', el('p', '', 'Una mujer con dos niños espera en el patio. No ha venido a pedir nada. Su compañero estaba en la muralla durante tu asalto.'),
    el('p', '', '«Quería verte la cara», dice.'), options, answer,
    choiceButton('Salir', 'choice-again', closeChamber));
}
function writeCounselor() {
  if (state.chapter !== 5 || five().letterDay) return false;
  five().letterDay = state.day;
  saveGame(true); renderMap();
  notify('La carta sale hoy. La respuesta tardará dos semanas.');
  return true;
}
const LETTER_DAYS = 14;

// --- Cada día: la carta y el castellano que sale a cazar. ---
function moveCastellan(events) {
  const chapter = five();
  if (chapter.letterDay && !chapter.answered && state.day >= chapter.letterDay + LETTER_DAYS) {
    chapter.answered = true;
    changeTrust(1);
    events.lines.push('Llega la respuesta del consejero: +1 de Confianza.');
    playScene('c5Answer');
  }
  const clan = state.clan;
  if (clan.chief && state.flags[elfCastle(clan.chief.id).flag]) clan.chief = null;
  if (!clan.chief) {
    if (!chapter.hunterDay || state.day < chapter.hunterDay) return;
    const next = HOSTILE_ELF.find(castle => !state.flags[castle.flag] && !chapter.beaten.includes(castle.id));
    if (!next) return;
    const [x, y] = next.at.split(',').map(Number);
    clan.chief = { x, y, home: { x, y }, id: next.id, rest: 0 };
    state.flags.hunterBeaten = false;
    state.revealed.add(next.at);
    events.lines.push(`${BOSSES[next.id].name} sale a buscarte. Córtale el paso o protege tus minas.`);
    return;
  }
  chaseHero(clan.chief, events, BOSSES[clan.chief.id].name, clan.chief.home);
}
// Lo que pasa al ganar un combate de este capítulo.
function afterElfBattle(scenario) {
  if (scenario === 'hunter') { five().beaten.push(state.clan.chief.id); state.clan.chief = null; return; }
  if (!elfCastle(scenario)) return;
  if (state.clan.chief?.id === scenario) state.clan.chief = null;
  five().hunterDay ??= state.day + HUNTER_DELAY;
  five().pending = scenario;
  state.flags.pendingEnding = true;
}

// --- Cómo se llega ---
function startChapterFive() {
  if (isLieutenant()) swapHeroes();
  returnBenchItems();
  setChapterMap(5);
  const entry = { x: 2, y: 9 };
  Object.assign(state, {
    chapter: 5, screen: 'map', leader: 'mara', bench: null, hero: { ...entry }, selected: { ...entry }, lastSafePosition: { ...entry },
    destination: null, asleep: false, battle: null, lastBuildDay: {},
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(), world: initialWorld()
  });
  for (const castle of ELF_CASTLES) { delete state.clan.cities?.[castle.id]; delete state.garrisons[castle.id]; state.flags[castle.flag] = false; }
  Object.assign(state.clan, { chief: null, takenDays: [], five: { trust: 2, choices: [], reinforce: 0, pending: null, letterDay: null, answered: false, hunterDay: null, beaten: [], family: null, joined: false, talks: [], confided: false, byCastle: {} } });
  state.clan.cities ||= {};
  Object.assign(state.flags, { allyTaken: true, pendingEnding: false, chapterFiveDone: false, hunterBeaten: false, elfWatch1: false, elfWatch2: false });
  for (const id of ['c5Arrive', 'c5Accuse', 'c5Answer', 'c5Records', 'c5Night', 'c5Hydro1', 'c5Hydro2', 'c5Hydro3', 'roots', 'river', 'lookout', 'hunter']) state.flags[`scene_${id}`] = false;
  foundClanCity('ally');
  state.move = maxMove();
  state.heroMagic = maxMagic();
  revealAround(entry.x, entry.y);
  for (const castle of ELF_CASTLES) state.revealed.add(castle.at);
  state.revealed.add('18,2');
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderMap(); showScreen('map'); saveGame(true);
  playScene('c5Arrive'); playScene('c5Accuse');
}
function startChapterFiveDirect() {
  startChapterFourDirect();
  sceneQueue.length = 0;
  document.querySelector('#scene-dialog').close();
  state.flags.curseKnown = true;
  state.flags.ringGiven = true;
  giveItem('left_hand_ring');
  state.equipment.leftRing = 'left_hand_ring';
  state.inventory = state.inventory.filter(id => id !== 'left_hand_ring');
  chooseFamily('elemental');
  chooseStaff('druid');
  state.flags.chapterFourDone = true;
  Object.assign(state.army, { spearmen: 40, archers: 28, swordsmen: 16, knights: 5 });
  state.resources.gold = 3000;
  startChapterFive();
}
function confirmElfRoad() {
  if (!window.confirm('¿Empezar el capítulo V? No podrás volver a la ciudadela. Guarda antes en una ranura si quieres conservar el capítulo IV.')) return;
  closeChamber();
  startChapterFive();
}

const elfDone = () => elfTaken() === HOSTILE_ELF.length && !five().pending;
function openElfEnding() {
  if (!elfDone()) return;
  if (!state.flags.chapterFiveDone) { state.flags.chapterFiveDone = true; saveGame(true); renderMap(); }
  const list = el('ul');
  list.append(...[
    `Confianza de los elfos: ${trust()} de 5.`,
    `Las dos reliquias las tiene Hydro, que además sabe dónde está la tercera.`,
    five().choices.filter(choice => choice === 'free').length >= 2 ? 'En los castillos se cuenta que la humana devuelve las armas.' : five().choices.includes('take') ? 'En los castillos se cuenta que la humana vacía los almacenes.' : 'En los castillos todavía no saben qué contar de ella.',
    state.bench ? 'La capitana Ilvane cabalga con Mara.' : 'La capitana Ilvane se queda guardando el bosque.',
    `Ejército: ${armyGroups().map(unit => `${state.army[unit.id]} ${unit.name.toLowerCase()}`).join(', ') || 'nadie'}.`
  ].map(text => el('li', '', text)));
  dialogOf('Fin del capítulo V', list, choiceButton('Partir al capítulo VI →', 'sheet-main', confirmHydroRoad),
    choiceButton('Volver al menú principal', 'choice-again', () => { closeChamber(); showOpeningScreen(); }),
    choiceButton('Seguir en el bosque', 'choice-again', closeChamber));
}
function chapterFiveAction(loc) {
  if (five().pending && loc.name === elfCastle(five().pending).name) return { text: 'Decidir sobre los vencidos →', run: openElfDecision };
  if (loc.type !== 'closed') return null;
  return elfDone() ? { text: 'Tomar el camino de Hydro →', run: openElfEnding } : { text: 'Faltan castillos por tomar', run: openElfEnding, disabled: true };
}

// --- Panel de misión y crónica ---
function chapterFiveGoals() {
  const taken = elfTaken();
  return [
    ...HOSTILE_ELF.map(castle => ({ done: Boolean(state.flags[castle.flag]), text: `Toma el ${castle.name}`, next: `${castle.name}: ${castle.id === 'lookout' ? 'al noroeste, el más fuerte.' : castle.id === 'river' ? 'al este, junto al vado.' : 'al sureste, cruzando el puente.'}`, target: castle.at })),
    { done: Boolean(state.flags.chapterFiveDone), text: 'Sigue a Hydro', next: taken < 3 ? 'Faltan castillos.' : 'El camino del noreste está abierto.', target: '18,2' }
  ];
}
function renderChapterFiveObjectives() {
  const goals = chapterFiveGoals(), pending = goals.find(goal => !goal.done);
  document.querySelector('.chapter-tag').textContent = '05';
  document.querySelector('#mission-name').textContent = 'El anillo y la acusación';
  document.querySelector('#mission-copy').textContent = `Confianza de los elfos: ${'◆'.repeat(trust())}${'◇'.repeat(5 - trust())} (${trust()} de 5).${five().reinforce ? ' Los que dejaste ir refuerzan el siguiente castillo.' : ''}`;
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = el('div', `objective${goal.done ? ' done' : ''}`), check = el('span', 'objective-check');
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    row.append(check, el('span', '', goal.text));
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = five().pending ? 'Los vencidos esperan tu decisión.' : pending?.next || 'Capítulo V completado. El camino de Hydro lleva al VI.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !five().pending && !pending;
  locate.textContent = five().pending ? 'Decidir sobre los vencidos' : 'Mostrar destino en el mapa';
  locate.onclick = five().pending ? openElfDecision : pending ? () => focusMissionTarget(pending.target) : null;
  const title = el('span', '', 'OPCIONAL');
  const talk = choiceButton('Hablar con la capitana Ilvane', '', () => openCaptainTalk());
  const letter = five().answered ? el('p', '', '✓ El consejero ha respondido.')
    : five().letterDay ? el('p', '', `· La respuesta llega el día ${five().letterDay + LETTER_DAYS}.`)
      : choiceButton('Escribir al consejero', '', writeCounselor);
  document.querySelector('#optional-objective').replaceChildren(title, letter, talk);
}
function chronicleChapterFive() {
  const flags = state.flags, list = el('ol');
  const steps = [
    [true, 'El anillo', 'La guardia reconoce el anillo y la deja entrar. Reconocer la joya no es creer a quien la trae.', 'c5Arrive'],
    [true, 'La acusación', 'Hydro, alto elfo y mago, dice que Mara sirve a los demonios y pregunta por qué la Mano Izquierda no ha venido en persona.', 'c5Accuse'],
    [five().answered, 'La respuesta', 'El consejero confirma desde la corte que él le dio el anillo. Hydro responde que la carta es falsa: ninguna prueba basta a quien ya ha decidido.', 'c5Answer'],
    ...five().choices.map((choice, index) => [true, `Vencidos ${index + 1}`, `${ELF_CHOICES[choice].label}.`, hydroScene(index + 1)]),
    [five().family, 'La mujer del patio', FAMILY_REPLIES[five().family]?.[1]],
    ...CAPTAIN_TALKS.filter(([id]) => five().talks?.includes(id)).map(([, , label, lines]) => [true, 'Con la capitana', `${label}.`, null, lines]),
    [five().confided, 'Lo que pidió', 'Le contó a la capitana lo que le asusta de sí misma y le pidió que la frene si lo ve.'],
    [flags.scene_c5Records, 'Los registros', 'Hydro había sacado las dos reliquias de su custodia antes de que ella llegara al bosque: cada puerta que forzó ya no guardaba nada. Los registros dicen además que sabe dónde está la tercera.', 'c5Records']
  ];
  list.append(...steps.filter(([done]) => done).map(([, name, text, scene, lines]) => {
    const item = el('li');
    item.append(el('b', '', name), el('p', '', text));
    if (scene && flags[`scene_${scene}`]) item.append(chronicleScene(scene));
    if (lines) item.append(...dialogueLines(lines));
    return item;
  }));
  return [el('h3', '', 'Capítulo V · El anillo y la acusación'), list];
}
document.querySelector('#start-chapter-five').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar en el capítulo V reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  setTitleOpen(false);
  startChapterFiveDirect();
});
