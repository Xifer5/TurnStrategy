// Capítulo VIII: la victoria inquieta. Diseño en outputs/diseno-capitulo-08.md.
// Dos castillos completos, un bastión élfico neutral que se gana con una misión y la catacumba.

const eight = () => state.clan.eight;
// Nombre PROVISIONAL del héroe élfico.
const ELF_HERO = 'Ardan';
const CAPTAIN_FOE = 'Capitán del rey demonio';
const EPILOGUE = ['c8Confess1', 'c8Confess2', 'c8Confess3', 'c8Laugh', 'c8Pawn'];
const HORDE_EPILOGUE = ['c8hConfess2', 'c8hConfess3', 'c8hPawn'];
const epilogueScenes = () => hordeBranch() ? ['c8Confess1', 'c8hConfess2', 'c8hConfess3', 'c8Laugh', 'c8hPawn'] : EPILOGUE;

// --- Castillos ---
const EIGHT_CASTLES = [
  { id: 'home8', at: '3,10', flag: 'eightHomeOwned', name: 'Cantoalba', short: 'Cantoalba', art: 'art/mapa/castillo-humano.webp', culture: 'human' },
  { id: 'pass8', at: '3,3', flag: 'eightPassOwned', name: 'Fuerte del Paso', short: 'Paso', art: 'art/mapa/castillo-humano.webp', culture: 'human' },
  { id: 'linde8', at: '11,2', flag: 'eightElfOwned', name: 'Bastión del Linde', short: 'Linde', art: 'art/mapa/castillo-elfo.webp', culture: 'elf' }
];
const LINDE = EIGHT_CASTLES[2];
Object.assign(CLAN_PREBUILT, {
  home8: buildingData.map(item => item.id),
  pass8: buildingData.map(item => item.id),
  linde8: ['elfHall', 'elfHall2', 'elfHall3', 'elfFort', 'elfFort2', 'scoutLodge', 'bowGrove', 'bowGrove2', 'oakGuard', 'stagGlade', 'dragonCrown', 'elfDrill', 'market']
});
Object.assign(CLAN_START_STOCK, {
  home8: { spearmen: 40, archers: 30, swordsmen: 22, knights: 10, trebuchets: 2, griffins: 3 },
  pass8: { spearmen: 40, archers: 30, swordsmen: 20, knights: 8, trebuchets: 2, griffins: 3 },
  linde8: { elfScouts: 30, elfArchers: 22, elfGuards: 16, elfStags: 8, elfDragon: 2 }
});
const EIGHT_ARMIES = {
  mara: { royalArchers: 40, pikes: 45, swordsmen: 24, knights: 10, griffins: 4 },
  fujur: { pikes: 40, archers: 30, swordsmen: 20, knights: 12 }
};
// La compañía que Ardan trae a la última batalla. No se recluta ni se conserva.
const ELF_CONTINGENT = { elfOakwards: 30, elfMoon: 34, elfGladeRiders: 12, elfAncient: 2 };
function eightHome() {
  const [x, y] = EIGHT_CASTLES[isLieutenant() ? 1 : 0].at.split(',').map(Number);
  return { x, y };
}

// --- Rama de la horda: cada protagonista elige castillo humano, orco o enano. ---
const eightCulture = id => state.clan?.eight?.cultures?.[id] || 'human';
const EIGHT_CULTURES = {
  human: { label: 'Humano', gain: 'Obedece sin héroe delante.', art: 'art/mapa/castillo-humano.webp' },
  orc: { label: 'Orco', gain: 'Golpea fuerte. Te respetan: obedece sin héroe delante.', art: 'art/orc/castillo-consejo.webp', army: { clanRaiders: 80, clanArchers: 52, clanBreakers: 32, clanBoars: 18 } },
  dwarf: { label: 'Enano', gain: 'Aguanta como ninguno. Recluta solo con un héroe delante.', art: 'art/enanos/castillo.webp', army: { dwarfWarriors: 70, dwarfCrossbows: 44, dwarfShields: 32, dwarfRiders: 14, dwarfGolem: 5 } }
};
const eightTroops = (culture, who) => culture === 'human' ? EIGHT_ARMIES[who] : EIGHT_CULTURES[culture].army;
// Los dos castillos propios toman el pueblo elegido (o siguen siendo humanos).
function applyEightCultures() {
  for (const castle of EIGHT_CASTLES.slice(0, 2)) {
    const culture = eightCulture(castle.id);
    if (culture === 'orc') delete castle.culture; else castle.culture = culture;
    castle.art = EIGHT_CULTURES[culture].art;
    CLAN_PREBUILT[castle.id] = culture === 'human' ? buildingData.map(item => item.id) : culture === 'orc' ? clanBuildings.map(item => item.id) : dwarfBuildings.map(item => item.id);
    CLAN_START_STOCK[castle.id] = culture === 'human' ? { spearmen: 40, archers: 30, swordsmen: 20, knights: 8, trebuchets: 2, griffins: 3 } : HORDE_CITY[culture].stock;
  }
}
function openEightCastles(picks = {}) {
  if (state.chapter !== 8 || !hordeBranch() || eight().cultures) return;
  const rows = [['home8', 'Castillo de Mara'], ['pass8', 'Castillo de Fujur']].map(([id, label]) => {
    const card = el('div', 'study-card'), buttons = el('div', 'study-actions');
    buttons.append(...Object.entries(EIGHT_CULTURES).map(([culture, data]) =>
      choiceButton(picks[id] === culture ? `✓ ${data.label}` : data.label, picks[id] === culture ? 'sheet-main' : 'choice-again', () => openEightCastles({ ...picks, [id]: culture }))));
    card.append(el('h3', '', label), el('p', '', picks[id] ? EIGHT_CULTURES[picks[id]].gain : 'Humano, orco o enano.'), buttons);
    return card;
  });
  const start = choiceButton('Tomar el mando', 'sheet-main', () => chooseEightCastles(picks.home8, picks.pass8));
  start.disabled = !(picks.home8 && picks.pass8);
  dialogOf('Con quién defender', el('p', '', 'Las promesas de la horda y de los enanos están aquí. Los dos pueden tener el mismo pueblo.'), ...rows, start);
}
function chooseEightCastles(mine, theirs) {
  if (state.chapter !== 8 || !hordeBranch() || eight().cultures || !EIGHT_CULTURES[mine] || !EIGHT_CULTURES[theirs]) return false;
  eight().cultures = { home8: mine, pass8: theirs };
  applyEightCultures();
  for (const castle of EIGHT_CASTLES.slice(0, 2)) { state.flags[castle.flag] = true; takeStronghold(castle.id); }
  const empty = Object.fromEntries(armyUnits().map(unit => [unit.id, 0]));
  state.army = { ...empty, ...eightTroops(mine, 'mara') };
  state.bench.army = { ...empty, ...eightTroops(theirs, 'fujur') };
  for (const castle of EIGHT_CASTLES.slice(0, 2)) Object.assign(locations[castle.at], { art: castle.art });
  state.move = maxMove();
  closeChamber();
  renderResources(); renderMap(); saveGame(true);
  return true;
}

// --- La ofensiva: demonios con algunos orcos y algunos humanos. ---
const rebels = count => ({ kind: 'swordsmen', name: 'Desertores', count, hp: 14, attack: 7, defense: 7, damage: [3, 4], speed: 5 });
const horde = (demons, orcs = [], humans = 0) => {
  const base = demonTroops(demons);
  return { avatar: base.avatar, troops: [...base.troops, ...(orcs.length ? factionEncounter('orc', orcs).troops : []), ...(humans ? [rebels(humans)] : [])] };
};
Object.assign(enemyGarrisons, {
  eSupply: horde([['demonHound', 40], ['demonImp', 56]], [['raiders', 55]], 34),
  eCorridor: horde([['demonBrute', 26], ['demonImp', 64], ['demonWing', 11]], [['warArchers', 32]]),
  ePass: horde([['demonBrute', 22], ['demonHound', 26], ['demonWing', 10]], [['bonebreakers', 20]], 24),
  captain: horde([['demonBrute', 56], ['demonImp', 112], ['demonHound', 56], ['demonWing', 28], ['demonGeneral', 2]], [['bonebreakers', 40], ['warArchers', 40]], 48)
});
Object.assign(encounterFlags, { eSupply: 'supplyFree', eCorridor: 'corridorFree', ePass: 'passFree', captain: 'captainDown' });
Object.assign(rewards, {
  eSupply: { gold: 1500, text: 'El Azuzador cae. Vuelven a pasar carros por el sur.' },
  eCorridor: { gold: 1200, text: 'El camino del este queda abierto. Los refugiados pueden moverse.' },
  ePass: { gold: 2000, essence: 3, text: 'La boca de la catacumba queda sin guardián.' },
  captain: { gold: 3000, text: 'El capitán ha muerto.' }
});
CombatRules.addScenario('eSupply', 'orcScouts');
CombatRules.addScenario('eCorridor', 'towerOne');
CombatRules.addScenario('ePass', 'gate1');
CombatRules.addScenario('captain', 'lookout');
Object.assign(BOSSES, {
  eSupply: { name: 'El Azuzador', attack: 1, defense: 0, fast: ['demonHound'], haste: 1, trait: 'Corta suministros. Sus sabuesos avanzan una casilla más.' },
  eCorridor: { name: 'El Cortacaminos', attack: 1, defense: 2, trait: 'Sostiene el corredor. Sus líneas resisten más.' },
  ePass: { name: 'El Portero', attack: 2, defense: 2, gateHp: 2, trait: 'Guarda la catacumba. Su puerta aguanta mucho.' },
  captain: { name: 'Capitán del rey demonio', attack: 3, defense: 3, morale: 2, order: { round: 3, rounds: 3, defense: 4, name: 'Que no quede ninguno' }, trait: 'Moral alta. Entre las rondas 3 y 5 su defensa sube 4.' }
});
// Las dos órdenes de la batalla final.
const alliesFor = scenario => state.chapter === 8 && scenario === 'captain' ? { fujur: true, elf: ELF_HERO } : null;
function captainArmy() {
  const total = { ...ELF_CONTINGENT };
  for (const army of [state.army, state.bench?.army || {}]) for (const [kind, count] of Object.entries(army)) if (count) total[kind] = (total[kind] || 0) + count;
  return armyUnits().filter(unit => total[unit.id] > 0).map(unit => ({ ...unit.battle, kind: unit.id, name: unit.name, count: total[unit.id] }));
}
const armyFor = scenario => state.chapter === 8 && scenario === 'captain' ? captainArmy() : battleArmy();
// Con los tres juntos: la moral de Fujur y el ojo de Ardan.
const eightHero = (scenario, hero) => state.chapter === 8 && scenario === 'captain' ? { ...hero, attack: hero.attack + 1, defense: hero.defense + 1, morale: (hero.morale || 0) + FUJUR.morale } : hero;
const fujurAtGate = () => Boolean(state.bench) && Math.abs(state.bench.hero.x - 19) + Math.abs(state.bench.hero.y - 12) <= 2;
const eightBlocked = scenario => {
  if (state.chapter !== 8 || scenario !== 'captain') return '';
  if (!state.flags.eightElfOwned) return `Solos no basta. Falta la fuerza del ${LINDE.name}.`;
  if (!state.flags.passFree || !state.flags.supplyFree) return 'La ofensiva todavía tiene las espaldas cubiertas: caen antes el Azuzador y el Portero.';
  // Se mide desde la entrada: Mara ya la ha pisado cuando se comprueba.
  if (isLieutenant() || !fujurAtGate()) return 'Mara quiere a Fujur a su lado antes de bajar.';
  return '';
};

// --- Mapa ---
function chapterEightMap() {
  applyEightCultures();
  const w = 22, h = 14, terrain = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) terrain[key(x, y)] = 'plains';
  const box = (kind, x0, y0, x1, y1) => {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) terrain[key(x, y)] = kind;
  };
  [[0,0,21,0],[0,1,0,13],[5,6,7,7],[21,1,21,8],[16,13,21,13]].forEach(a => box('mountain', ...a));
  [[8,1,9,2],[12,1,12,2],[9,4,10,6],[15,5,17,7],[1,12,4,13]].forEach(a => box('forest', ...a));
  [[18,9,20,10],[17,11,18,13],[6,12,8,12]].forEach(a => box('hill', ...a));
  box('water', 13, 1, 13, 13);
  [[3,3,19,3],[3,10,19,10],[3,3,3,10],[11,2,11,10],[19,10,19,12]].forEach(a => box('road', ...a));
  const castle = (entry, description) => ({ ...site(entry.name, 'stronghold', description), art: entry.art });
  const places = {
    '3,10': castle(EIGHT_CASTLES[0], 'El bastión más pobre, hoy entero y fortificado.'),
    '3,3': castle(EIGHT_CASTLES[1], 'El castillo de Fujur. Cierra el camino del norte.'),
    '11,2': castle(LINDE, 'Murallas vivas al borde del bosque. No han tomado partido.'),
    '17,3': site('Columna de refugiados', 'camp', 'Familias y carros parados a este lado del corredor.'),
    '15,3': site('El Cortacaminos', 'tower', 'Un héroe demoníaco cierra el corredor.', 'eCorridor'),
    '9,10': site('El Azuzador', 'tower', 'Desde aquí saquea los carros del sur.', 'eSupply'),
    '16,10': site('El Portero', 'tower', 'Guarda el paso a la catacumba.', 'ePass'),
    '19,12': { ...site('La catacumba', 'tower', 'Una fortaleza bajo tierra. De aquí salen.', 'captain'), art: 'art/demonios/fortaleza.webp' },
    '6,10': site('Mina de Cantoalba', 'gold', 'La misma de la primera vez.'),
    '7,3': site('Aserradero del Paso', 'wood', 'Trabaja de noche desde que empezó el ataque.'),
    '3,7': site('Cantera real', 'stone', 'Piedra para las murallas.'),
    '11,7': site('Fuente azul', 'essence', 'Esencia junto al camino.'),
    '1,7': { name: 'Arca de la corte', type: 'chest', gold: 2000, description: 'Lo que la celebración no llegó a gastar.' },
    '20,2': { name: 'Equipaje abandonado', type: 'chest', gold: 1500, description: 'Alguien huyó deprisa.' }
  };
  return { w, h, locations: places, terrain };
}

// --- Escenas. Mara no está en la habitación del rey y no sabe lo que se dijo en ella. ---
Object.assign(SCENES, {
  c8Return: { title: 'Lo que fueron a buscar', lines: [
    ['', 'El camino de vuelta se come semanas. En la corte, la Mano Izquierda sigue donde lo dejaron: junto a la cama.'],
    ['', 'Mara y Fujur ponen las tres reliquias sobre la mesa, delante del consejero y del maestro mago.'],
    ['Mara', 'La tercera nos la dejaron. No sé por qué.'],
    ['Maestro', 'Carraspea. «Lo preguntaremos. Después».'],
    ['', 'Mara quiere seguir hablando. La puerta ya se está cerrando.']
  ] },
  c8Rite: { title: 'Tres días', lines: [
    ['', 'El primer día la luz bajo la puerta es blanca. Fujur duerme sentado.'],
    ['', 'El segundo día es del color del cobre. Nadie entra ni sale. Mara cuenta las campanas.'],
    ['', 'El tercer día, la luz se apaga.']
  ] },
  c8Wake: { title: 'El rey despierta', lines: [
    ['', 'Dentro solo están el rey, la Mano Izquierda y el maestro mago. Las marcas han desaparecido.'],
    ['El rey', '¿Qué ha pasado?'],
    ['Maestro', 'Habéis estado enfermo. No sabíamos al principio qué os habían hecho.'],
    ['El rey', '¿Cuánto tiempo?'],
    ['Consejero', 'Más del que habríamos querido. Pero hemos conseguido reunir lo necesario.'],
    ['', 'Le cuentan la estasis, la muchacha que salió a buscar respuestas, las reliquias. El rey intenta incorporarse. Se detiene.'],
    ['El rey', 'No me siento bien.'],
    ['Maestro', 'Descansad. Podemos contaros lo demás después.']
  ] },
  c8News: { title: 'La noticia', lines: [
    ['', 'Las campanas llevan la noticia de puerta en puerta: el rey ha despertado. Unos celebran porque le quieren; otros, porque ya no habrá guerra por la corona; otros solo están cansados de esperar.'],
    ['Fujur', 'Lo hemos hecho.'],
    ['', 'Mara quiere creerlo tanto como él.']
  ] },
  c8Attack: { title: 'Lo que no termina de encajar', lines: [
    ['', 'Pocos días después, el maestro escribe una sola línea: «Algo no está bien». No sabe decir qué. El consejero firma debajo.'],
    ['', 'Esa misma semana llegan los demonios. Entre ellos hay algunos orcos y algunos hombres con el escudo arrancado.'],
    ['', 'La corte devuelve Cantoalba a Mara, ahora con todas sus murallas, y da a Fujur el Fuerte del Paso.']
  ] },
  c8Plea: { title: 'El Bastión del Linde', lines: [
    [ELF_HERO, 'Si salgo ahora, dejo sin protección a quienes todavía están en el camino.'],
    ['Mara', '¿Y cuando los traigamos?'],
    [ELF_HERO, 'Entonces podremos discutir dónde hace más falta nuestra fuerza. Y yo podré ir con vosotros.']
  ] },
  c8Allied: { title: 'La palabra cumplida', lines: [
    ['', 'Los carros entran uno a uno. Ardan los cuenta, vuelve a contarlos y solo entonces se gira.'],
    [ELF_HERO, 'Están todos. Mi casa va con la vuestra.'],
    ['', 'No pone otra condición.']
  ] },
  captain: { title: 'La magnitud', lines: [
    ['', 'La catacumba se abre a una sala sin techo visible. Está llena. No es lo que dejó atrás un enemigo, ni una fuerza que ella pueda hacer pequeña porque necesita derrotarla.'],
    ['Mara', 'No creo que pueda hacerlo.'],
    ['Fujur', 'No has venido sola.'],
    ['', 'Ardan mira sus posiciones antes de volverse hacia ella.'],
    [ELF_HERO, 'Entonces dejemos de prepararlo como si fueras a luchar sola.']
  ] },
  // Epílogo del Libro I (outputs/libro-01-epilogo-capitulo-08.md), rama de las reliquias.
  c8Confess1: { title: 'El encierro', lines: [
    ['', 'El capitán ha caído. Fujur no baja el arma. Mara espera una última amenaza. El demonio se ríe, pero esta vez consigue hablar.'],
    [CAPTAIN_FOE, 'Todavía pensáis que habéis llegado a tiempo.'],
    ['Mara', '¿A tiempo de qué?'],
    [CAPTAIN_FOE, 'De impedirlo. De salvar algo. Podéis escuchar ahora: lo que teníais que hacer ya lo habéis hecho.'],
    [CAPTAIN_FOE, 'Después de la tercera guerra nos enterrasteis. Nos cerrasteis el paso con vuestra magia antigua. No podíamos alcanzar la superficie.'],
    [CAPTAIN_FOE, 'Entonces llegó vuestra cuarta guerra. Sentimos que el encierro cedía. Debieron de morir algunos de vuestros grandes magos élficos. No lo suficiente para liberarnos. Lo suficiente para que pudiéramos rozar pensamientos al otro lado.'],
    [CAPTAIN_FOE, 'Doscientos años escuchando deseos. Ambiciones. Miedos. Seres que se creían a salvo porque no podían vernos.'],
    [ELF_HERO, 'El rey…'],
    [CAPTAIN_FOE, 'Necesitábamos a alguien fuera de la prisión. Un cuerpo sobre el que escribir. Trabajamos cien años en aquel manto. Y un general nos ayudó a vestir con él a su propio rey.']
  ] },
  c8Confess2: { title: 'El Cetro Sagrado', lines: [
    ['', 'Mara recuerda las marcas que habían descrito los sanadores.'],
    [CAPTAIN_FOE, 'Pero las runas necesitaban energía. Tenían que hacerse una con la esencia mágica. Y para eso necesitábamos algo que vosotros buscaríais con toda vuestra desesperación: una cura.'],
    ['Fujur', 'El cetro.'],
    [CAPTAIN_FOE, 'El Cetro Sagrado. Vuestros antiguos elfos lo usaron para sanar maldiciones. Vosotros lo recordabais. Nosotros también.'],
    [CAPTAIN_FOE, 'Había elfos que podían escuchar nuestras visiones. Enanos que podían creer nuestras promesas. Orcos que pedían respuestas a sus dioses. Y humanos dispuestos a correr hasta el último rincón del mundo por una esperanza.'],
    [CAPTAIN_FOE, 'Alteramos las piezas. Dejamos que las encontrarais. La tercera necesitó un poco más de ayuda. ¡Y qué deprisa dejasteis de preguntar cuando pudisteis llevárosla!'],
    ['Mara', 'Las marcas desaparecieron.'],
    [CAPTAIN_FOE, 'Sí. Las llenasteis. Reunisteis las piezas y las llevasteis al cuerpo que habíamos preparado. Los escudos se rompieron aquel día.']
  ] },
  c8Confess3: { title: 'Lejos del frente', lines: [
    ['', 'El capitán vuelve a reír y necesita detenerse antes de continuar.'],
    [CAPTAIN_FOE, 'Y mientras tanto, orcos y enanos abrían el camino hacia el otro objeto. La puerta mágica no cayó sola. Había que convencer a unos de que sus enemigos iban a destruirlos y a otros de que la Gran Esmeralda podía salvarlos.'],
    [CAPTAIN_FOE, 'También eso lo consiguieron para nosotros.'],
    ['Fujur', 'Habéis perdido este castillo.'],
    [CAPTAIN_FOE, 'Y habéis venido hasta aquí para quitármelo. Con vuestros ejércitos. Con vuestros mejores esfuerzos. Lejos de donde mi rey os habría encontrado molestos.'],
    [CAPTAIN_FOE, 'Fuera ya marchan sus huestes. Fuera no estaban preparados. Mientras ganabais esta batalla, otros perdían aquello que creíais estar protegiendo.'],
    ['', 'El demonio mira a los tres.'],
    [CAPTAIN_FOE, 'Muero habiendo servido a mi rey. ¿Podéis decir lo mismo?']
  ] },
  c8Laugh: { title: 'La risa', lines: [
    ['', 'La risa se interrumpe, vuelve y finalmente cesa. El capitán muere.'],
    ['', 'Era uno de los siete capitanes del rey demonio. Ninguno de los tres dice nada.']
  ] },
  c8Pawn: { title: 'Mara', lines: [
    ['', 'La tercera pieza. El general al que se la dejaron. La facilidad con la que pudimos llevárnosla.'],
    ['', 'Me lo pregunté. Recuerdo habérmelo preguntado. Después pensé en el rey y guardé la pregunta para más tarde.'],
    ['', 'Si no hubiera ido a buscarla… Si hubiera esperado… No sé qué habría ocurrido. Solo sé lo que hice: atravesé sus castillos, reuní aquello que necesitaban y lo llevé hasta el lugar donde debía usarse.'],
    ['', '¿Fui alguien tomando decisiones o solo aprendí a llamar decisiones al camino que me habían preparado?'],
    ['', 'Quise salvarlo. ¿Y si todo lo que hice ayudó a condenarnos?']
  ] }
});

// --- Variantes de la horda: Mara no estuvo en la entrega ni reunió las piezas. ---
Object.assign(SCENES, {
  c8hRecap: { title: 'Lo que ocurrió sin Mara', lines: [
    ['', 'Se lo cuentan al llegar: Fujur entregó las tres piezas a la Mano Izquierda y al maestro mago. Ella estaba en MinasUrght.'],
    ['', 'Tres días de conjuraciones tras una puerta cerrada. Después, las campanas.']
  ] },
  c8hAttack: { title: 'Lo que no termina de encajar', lines: [
    ['', 'Pocos días después, el maestro escribe una sola línea: «Algo no está bien». El consejero firma debajo.'],
    ['', 'Los demonios ya no son un rumor del camino. Entre ellos hay algunos orcos y algunos hombres con el escudo arrancado.'],
    ['', 'La corte da a Mara y a Fujur un castillo a cada uno. Quién los guarnece lo deciden ellos.']
  ] },
  c8hConfess2: { title: 'El Cetro Sagrado', lines: [
    ['', 'Fujur recuerda las marcas que le habían descrito.'],
    [CAPTAIN_FOE, 'Pero las runas necesitaban energía. Tenían que hacerse una con la esencia mágica. Y para eso necesitábamos algo que vosotros buscaríais con toda vuestra desesperación: una cura.'],
    ['Fujur', 'El cetro.'],
    [CAPTAIN_FOE, 'El Cetro Sagrado. Vuestros antiguos elfos lo usaron para sanar maldiciones. Vosotros lo recordabais. Nosotros también.'],
    [CAPTAIN_FOE, 'Había elfos que podían escuchar nuestras visiones. Enanos que podían creer nuestras promesas. Orcos que pedían respuestas a sus dioses. Y humanos dispuestos a correr hasta el último rincón del mundo por una esperanza.'],
    [CAPTAIN_FOE, 'Alteramos las piezas. Dejamos que las encontraras. ¡Y qué deprisa dejaste de preguntar cuando pudiste llevártelas!'],
    ['Fujur', 'Las marcas desaparecieron.'],
    [CAPTAIN_FOE, 'Sí. Las llenasteis. Las llevaste al cuerpo que habíamos preparado. Los escudos se rompieron aquel día.']
  ] },
  c8hConfess3: { title: 'Lejos del frente', lines: [
    ['', 'El capitán vuelve a reír y necesita detenerse antes de continuar.'],
    [CAPTAIN_FOE, 'Y mientras tanto, orcos y enanos abrían el camino hacia el otro objeto. La puerta mágica no cayó sola. Había que convencer a unos de que sus enemigos iban a destruirlos y a otros de que la Gran Esmeralda podía salvarlos.'],
    ['Mara', 'El destello de MinasUrght.'],
    [CAPTAIN_FOE, 'También eso lo consiguieron para nosotros.'],
    ['Fujur', 'Habéis perdido este castillo.'],
    [CAPTAIN_FOE, 'Y habéis venido hasta aquí para quitármelo. Con vuestros ejércitos. Con vuestros mejores esfuerzos. Lejos de donde mi rey os habría encontrado molestos.'],
    [CAPTAIN_FOE, 'Fuera ya marchan sus huestes. Fuera no estaban preparados. Mientras ganabais esta batalla, otros perdían aquello que creíais estar protegiendo.'],
    ['', 'El demonio mira a los tres.'],
    [CAPTAIN_FOE, 'Muero habiendo servido a mi rey. ¿Podéis decir lo mismo?']
  ] },
  c8hPawn: { title: 'Mara', lines: [
    ['', 'Vi desaparecer la esmeralda. Vi a los enanos caer alrededor de su rey. Creí que lo importante era conseguir que dejaran de preparar la guerra equivocada.'],
    ['', 'Esa guerra no ocurrió. Había personas vivas por ello. Pero la gema ya no estaba allí.'],
    ['', 'Mientras yo volvía con una promesa de ayuda, Fujur había encontrado la cura. Al menos eso creíamos. Cada uno haciendo lo que parecía necesario. Cada uno llegando a una parte de un plan que no conocía.'],
    ['', '¿Cuánto de lo que intenté evitar estaba previsto también? ¿Cuánto ayudé sin saberlo?'],
    ['', 'Quise salvarlos. ¿Y si no comprendí a tiempo lo que estaba condenando?']
  ] }
});

// --- Llegada ---
// Antes de elegir, ningún castillo conserva el pueblo de una partida anterior.
function applyEightCulturesReset() {
  if (state.clan?.eight) delete state.clan.eight.cultures;
  applyEightCultures();
}
function startChapterEight() {
  if (isLieutenant()) swapHeroes();
  returnBenchItems();
  setChapterMap(8);
  const spot = castle => { const [x, y] = castle.at.split(',').map(Number); return { x, y }; };
  const entry = spot(EIGHT_CASTLES[0]), other = spot(EIGHT_CASTLES[1]);
  const empty = Object.fromEntries(armyUnits().map(unit => [unit.id, 0]));
  Object.assign(state, {
    chapter: 8, screen: 'map', leader: 'mara', hero: { ...entry }, selected: { ...entry }, lastSafePosition: { ...entry },
    destination: null, asleep: false, battle: null, lastBuildDay: {}, army: { ...empty, ...EIGHT_ARMIES.mara },
    bench: { hero: { ...other }, army: { ...empty, ...EIGHT_ARMIES.fujur }, move: MAX_MOVE, asleep: false, destination: null, lastSafePosition: { ...other }, equipment: emptyEquipment() },
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(), world: initialWorld(),
    resources: { gold: 12000, wood: 30, stone: 30, essence: 10 }
  });
  for (const castle of EIGHT_CASTLES) { delete state.clan.cities?.[castle.id]; delete state.garrisons[castle.id]; state.flags[castle.flag] = false; }
  state.clan.cities ||= {};
  applyEightCulturesReset();
  Object.assign(state.clan, { chief: null, takenDays: [], eight: { day: state.day, asked: false, escort: 'none', letters: 0 } });
  Object.assign(state.flags, { pendingEnding: false, supplyFree: false, corridorFree: false, passFree: false, captainDown: false, chapterEightDone: false });
  for (const id of ['c8Return', 'c8Rite', 'c8Wake', 'c8News', 'c8Attack', 'c8hRecap', 'c8hAttack', 'c8Plea', 'c8Allied', 'captain', ...EPILOGUE, ...HORDE_EPILOGUE]) state.flags[`scene_${id}`] = false;
  const horde = hordeBranch();
  // En la horda, los castillos se eligen antes de mover nada.
  if (!horde) for (const castle of EIGHT_CASTLES.slice(0, 2)) { state.flags[castle.flag] = true; takeStronghold(castle.id); }
  else for (const unit of armyUnits()) state.army[unit.id] = 0;
  state.move = horde ? 0 : maxMove();
  state.heroMagic = maxMagic();
  // Es su reino: el mapa se conoce entero.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) state.revealed.add(key(x, y));
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderResources(); renderMap(); showScreen('map'); saveGame(true);
  if (horde) openEightCastles();
  for (const id of horde ? ['c8hRecap', 'c8Wake', 'c8hAttack'] : ['c8Return', 'c8Rite', 'c8Wake', 'c8News', 'c8Attack']) playScene(id);
}
function startChapterEightDirect() {
  startChapterSevenDirect();
  sceneQueue.length = 0;
  document.querySelector('#scene-dialog').close();
  chooseCommand('human');
  Object.assign(state.flags, { riftOpen: true, emberTaken: true, chainsTaken: true, relicTaken: true, chapterSevenDone: true });
  Object.assign(state.heroStats, { level: Math.max(9, state.heroStats.level), attack: Math.max(5, state.heroStats.attack), defense: Math.max(5, state.heroStats.defense) });
  startChapterEight();
}
function confirmReturn() {
  if (!window.confirm('¿Empezar el capítulo VIII? Guarda antes en una ranura si quieres conservar el capítulo VII.')) return;
  closeChamber();
  startChapterEight();
}

// --- La alianza ---
function askLinde() {
  if (state.chapter !== 8 || eight().asked) return false;
  eight().asked = true;
  saveGame(true); renderMap();
  playScene('c8Plea');
  return true;
}
function startEscort() {
  if (state.chapter !== 8 || !eight().asked || !state.flags.corridorFree || eight().escort !== 'none') return false;
  eight().escort = 'walking';
  saveGame(true); renderMap();
  notify(`Los carros se ponen en marcha con ${leaderName()}. Llévalos al ${LINDE.name}.`);
  return true;
}
function deliverEscort() {
  if (state.chapter !== 8 || eight().escort !== 'walking' || key(state.hero.x, state.hero.y) !== LINDE.at) return false;
  eight().escort = 'done';
  state.flags[LINDE.flag] = true;
  takeStronghold(LINDE.id);
  saveGame(true); renderMap();
  playScene('c8Allied');
  return true;
}
function chapterEightAction(loc) {
  if (hordeBranch() && !eight().cultures) return { text: 'Elegir los castillos →', run: () => openEightCastles() };
  if (loc.name === LINDE.name && !state.flags[LINDE.flag]) {
    if (!eight().asked) return { text: 'Hablar con el bastión →', run: askLinde };
    if (eight().escort === 'walking') return { text: 'Entregar a los refugiados →', run: deliverEscort };
    return { text: 'Esperan a los refugiados', run: askLinde, disabled: true };
  }
  if (loc.type === 'camp') {
    if (eight().escort === 'walking') return { text: `Van camino del ${LINDE.name}`, run: startEscort, disabled: true };
    if (eight().escort === 'done') return { text: 'Ya están a salvo', run: startEscort, disabled: true };
    if (!eight().asked) return { text: `Primero habla con el ${LINDE.name}`, run: startEscort, disabled: true };
    return state.flags.corridorFree ? { text: 'Escoltar a los refugiados →', run: startEscort } : { text: 'El corredor sigue cortado', run: startEscort, disabled: true };
  }
  if (loc.guard === 'captain' && state.flags.captainDown) return { text: 'Ver el final del capítulo →', run: openEightEnding };
  return null;
}

const captainGrowth = () => 1 + Math.min(0.45, Math.floor((state.day - eight().day) / 7) * 0.15);

// --- Cada semana, partes del reino. Cada seis días, una partida enemiga sale de la catacumba. ---
const EIGHT_REPORTS = [
  'Parte: arde el puerto del sur. La guarnición resiste en el faro.',
  'Parte: en las aldeas del norte hay quien abre las puertas a los demonios. Nadie sabe qué les han prometido.',
  'Carta del maestro: el rey come poco y pregunta la misma cosa dos veces.',
  'Parte: se han visto orcos combatiendo a los dos lados.'
];
const EIGHT_RAID_EVERY = 6, EIGHT_RAID_START = { x: 17, y: 10 };
function eightDay(events) {
  const elapsed = state.day - eight().day, week = Math.floor(elapsed / 7);
  if (elapsed % 7 === 0 && week <= 3 && !state.flags.captainDown) events.lines.push('En la catacumba siguen llegando: el ejército del capitán crece.');
  while (eight().letters < Math.min(week, EIGHT_REPORTS.length)) events.lines.push(EIGHT_REPORTS[eight().letters++]);
  if (!state.flags.passFree && !state.world.raid && elapsed % EIGHT_RAID_EVERY === 0) {
    state.world.raid = { ...EIGHT_RAID_START, troops: horde([['demonHound', 14], ['demonImp', 18]], [['raiders', 16]]).troops };
    state.revealed.add(key(EIGHT_RAID_START.x, EIGHT_RAID_START.y));
    events.lines.push('Una partida sale de la catacumba hacia tus tierras.');
  }
}

// --- Final ---
function afterEightBattle(scenario) {
  if (scenario === 'captain') state.flags.pendingEnding = true;
}
function openEightFindings() {
  state.flags.pendingEnding = false;
  if (!state.flags.captainDown) return;
  openEightEnding();
  for (const id of epilogueScenes()) playScene(id);
  saveGame(true);
}
function openEightEnding() {
  if (!state.flags.captainDown) return;
  if (!state.flags.chapterEightDone) { state.flags.chapterEightDone = true; saveGame(true); renderMap(); }
  const list = el('ul');
  list.append(...[
    'Las tres reliquias eran las piezas del Cetro Sagrado. Al usarlo, los escudos del destierro se rompieron.',
    ...(hordeBranch() ? ['La guerra entre la horda y los enanos se evitó. Las promesas siguen en pie.'] : []),
    'El ejército del rey demonio marcha por la superficie, lejos de donde estáis.',
    'La Gran Esmeralda también está en sus manos.',
    'El capitán ha muerto. Quedan seis. El general traidor no tiene nombre.'
  ].map(text => el('li', '', text)));
  dialogOf('Fin del Libro I', list, el('p', '', 'La batalla ha terminado. Mara mira hacia la salida de la catacumba. El segundo libro todavía no existe.'),
    choiceButton('Volver al menú principal', 'sheet-main', () => { closeChamber(); showOpeningScreen(); }),
    choiceButton('Seguir en el reino', 'choice-again', closeChamber));
}

// --- Panel de misión y crónica ---
function chapterEightGoals() {
  const flags = state.flags, walking = eight().escort === 'walking';
  return [
    { done: eight().asked, text: `Habla con el ${LINDE.name}`, next: 'Al norte, junto al bosque.', target: LINDE.at },
    { done: Boolean(flags.corridorFree), text: 'Abre el corredor del este', next: 'Cruza el río y vence al Cortacaminos.', target: '15,3' },
    { done: Boolean(flags[LINDE.flag]), text: 'Lleva a los refugiados al bastión', next: walking ? `Van contigo. Vuelve al ${LINDE.name}.` : 'Recógelos pasado el corredor.', target: walking ? LINDE.at : '17,3' },
    { done: Boolean(flags.supplyFree), text: 'Vence al Azuzador', next: 'En el camino del sur.', target: '9,10' },
    { done: Boolean(flags.passFree), text: 'Vence al Portero', next: 'Al este del río, por el sur.', target: '16,10' },
    { done: Boolean(flags.captainDown), text: 'Derrota al capitán de la catacumba', next: 'Junta a Mara y Fujur, pasa las tropas que quieras y bajad.', target: '19,12' }
  ];
}
function renderChapterEightObjectives() {
  const goals = chapterEightGoals(), pending = goals.find(goal => !goal.done), weeks = eight().letters;
  document.querySelector('.chapter-tag').textContent = '08';
  document.querySelector('#mission-name').textContent = 'La victoria inquieta';
  document.querySelector('#mission-copy').textContent = weeks ? EIGHT_REPORTS[weeks - 1] : 'Defiende lo que está construido y busca de dónde salen.';
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = el('div', `objective${goal.done ? ' done' : ''}`), check = el('span', 'objective-check');
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    row.append(check, el('span', '', goal.text));
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending?.next || 'Capítulo VIII completado.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending;
  locate.textContent = 'Mostrar destino en el mapa';
  locate.onclick = pending ? () => focusMissionTarget(pending.target) : null;
  document.querySelector('#optional-objective').replaceChildren(el('span', '', 'ALIADOS'),
    el('p', '', state.flags[LINDE.flag] ? `${ELF_HERO} bajará con vosotros a la catacumba. Ya puedes reclutar en su bastión.` : 'Los elfos del Linde todavía no han tomado partido.'));
}
function chronicleChapterEight() {
  const flags = state.flags, list = el('ol');
  const steps = [
    [true, 'El regreso', hordeBranch() ? 'Fujur entregó las piezas mientras Mara estaba fuera.' : 'Las tres reliquias quedan en manos del consejero y del maestro mago.', hordeBranch() ? 'c8hRecap' : 'c8Return'],
    [true, 'El despertar', 'Tras tres días de conjuraciones las marcas desaparecen y el rey despierta. Se anuncia a todo el reino.', 'c8News'],
    [true, 'La ofensiva', 'Demonios, con algunos orcos y algunos hombres. El maestro dice que algo no está bien y no sabe decir qué.', hordeBranch() ? 'c8hAttack' : 'c8Attack'],
    [eight().asked, 'La condición de Ardan', 'No saldrá mientras haya gente suya en el camino.', 'c8Plea'],
    [flags[LINDE.flag], 'La alianza', 'Los carros llegaron y el bastión cumplió sin pedir nada más.', 'c8Allied'],
    [flags.captainDown, 'La catacumba', 'Creyó que no podría. No lo hizo sola.', 'captain'],
    [flags.captainDown, 'El encierro', 'El capitán confiesa: desterrados, los demonios solo podían rozar pensamientos. Un general vistió a su rey con el manto de las runas.', 'c8Confess1'],
    [flags.captainDown, 'El Cetro Sagrado', 'Las tres reliquias eran un solo objeto. Al llevarlo ante el rey, los escudos se rompieron.', hordeBranch() ? 'c8hConfess2' : 'c8Confess2'],
    [flags.captainDown, 'Lejos del frente', 'La Gran Esmeralda fue el segundo objetivo. La catacumba los alejó de donde avanza el enemigo.', hordeBranch() ? 'c8hConfess3' : 'c8Confess3'],
    [flags.captainDown, 'La risa', 'Murió riéndose, seguro de haber servido a su rey.', 'c8Laugh'],
    [flags.captainDown, 'La pregunta', 'Mara teme haber sido un peón.', hordeBranch() ? 'c8hPawn' : 'c8Pawn']
  ];
  list.append(...steps.filter(([done]) => done).map(([, name, text, scene]) => {
    const item = el('li');
    item.append(el('b', '', name), el('p', '', text));
    if (scene && flags[`scene_${scene}`]) item.append(chronicleScene(scene));
    return item;
  }));
  return [el('h3', '', 'Capítulo VIII · La victoria inquieta'), list];
}
document.querySelector('#start-chapter-eight').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar en el capítulo VIII reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  setTitleOpen(false);
  startChapterEightDirect();
});
