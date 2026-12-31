// Ciudad orca: cada castillo de clan es una ciudad con edificios por niveles, reserva y guarnición,
// y usa la misma pantalla que Cantoalba (castle-ui.js).
// El gremio tiene cinco niveles y dos dibujos.
const orcArt = (name, level) => `art/orc/${name}-${name === 'shaman' ? Math.min(level, 2) : level}.webp`;
// Cadena de mejoras: [id, nombre, descripción, coste, efectos, requisitos extra].
function chain(art, levels, needs = [], always = false) {
  return levels.map(([id, name, desc, cost, effects, extra], index) => ({
    id, name, desc, cost, effects, artFile: orcArt(art, index + 1),
    ...(index ? { upgradeOf: levels[index - 1][0], needs: [levels[index - 1][0], ...(extra || [])] } : { needs, always })
  }));
}
const dwelling = (art, id, name, desc, cost, upgrade, unit, extra, upgradeCost, needs, always) => chain(art, [
  [id, name, desc, cost],
  [`${id}2`, upgrade, `+${extra} por semana.`, upgradeCost, { weeklyGrowth: { [unit]: extra } }]
], needs, always);

const clanBuildings = [
  ...chain('hall', [
    ['orcHall', 'Salón del clan', 'Nivel 1: 500 de oro al día.', {}, { income: 500 }],
    ['clanLodge', 'Casa larga', 'Nivel 2: 750 de oro al día.', { gold: 500, wood: 2, stone: 2 }, { income: 750 }],
    ['warThrone', 'Trono de guerra', 'Nivel 3: 1000 de oro al día.', { gold: 1200, wood: 4, stone: 5 }, { income: 1000 }],
    ['warlordSeat', 'Sede de la señora', 'Nivel 4: 1500 de oro al día.', { gold: 2800, wood: 6, stone: 8, essence: 2 }, { income: 1500 }, ['orcFort3']]
  ], [], true),
  ...chain('fort', [
    ['orcFort', 'Empalizada', 'Nivel 1: las tropas crecen a su ritmo.', {}, { growthMultiplier: 1 }],
    ['orcFort2', 'Muro de colmillos', 'Nivel 2: +25% de tropas cada semana.', { gold: 500, wood: 2, stone: 4 }, { growthMultiplier: 1.25 }],
    ['orcFort3', 'Fortaleza del clan', 'Nivel 3: +50% de tropas cada semana.', { gold: 1000, wood: 4, stone: 6 }, { growthMultiplier: 1.5 }],
    ['orcFort4', 'Bastión de la horda', 'Nivel 4: el doble de tropas cada semana.', { gold: 2000, wood: 6, stone: 8, essence: 1 }, { growthMultiplier: 2 }]
  ], [], true),
  ...dwelling('raiders', 'raiderCamp', 'Campamento de saqueadores', 'Recluta saqueadores.', {}, 'Campamento de guerra', 'clanRaiders', 4, { gold: 320, wood: 3, stone: 3 }),
  ...dwelling('hunt', 'warHunt', 'Pabellón de caza', 'Recluta arqueros.', { gold: 260, wood: 3 }, 'Gran pabellón', 'clanArchers', 3, { gold: 350, wood: 4, stone: 2 }, ['raiderCamp']),
  ...dwelling('pit', 'bonePit', 'Foso de quebrantahuesos', 'Recluta quebrantahuesos.', { gold: 340, wood: 3, stone: 2 }, 'Foso profundo', 'clanBreakers', 2, { gold: 450, wood: 4, stone: 4 }, ['raiderCamp']),
  ...dwelling('boars', 'boarPens', 'Corrales de jabalíes', 'Recluta jinetes de jabalí.', { gold: 420, wood: 5, stone: 2 }, 'Criadero de guerra', 'clanBoars', 1, { gold: 450, wood: 4, stone: 3 }, ['warHunt']),
  ...dwelling('forge', 'ramForge', 'Forja de asedio', 'Construye arietes.', { gold: 360, wood: 4, stone: 4 }, 'Gran forja', 'clanRam', 1, { gold: 450, wood: 5, stone: 4 }, ['bonePit']),
  ...dwelling('nest', 'stormNest', 'Nido de tormenta', 'Atrae al Roc de tormenta.', { gold: 600, wood: 5, stone: 3, essence: 2 }, 'Nido ancestral', 'clanRoc', 1, { gold: 650, wood: 4, stone: 5, essence: 2 }, ['boarPens']),
  ...chain('drill', [
    ['orcDrill', 'Círculo de desafío', 'Permite mejorar las tropas del clan.', { gold: 400, wood: 4, stone: 3 }],
    ['orcDrill2', 'Gran círculo', 'Mejorar tropas cuesta un 20% menos.', { gold: 450, wood: 3, stone: 4 }, { evolutionDiscount: 0.2 }]
  ], ['raiderCamp']),
  { id: 'market', name: 'Mercado', desc: 'Compra y vende madera, piedra y esencia.', cost: { gold: 400, wood: 3 }, needs: ['orcHall'], artFile: orcArt('market', 1) },
  ...chain('shaman', [
    ['mageGuild', 'Choza del chamán', 'Enseña los hechizos de nivel 1.', { gold: 500, wood: 3, stone: 3 }],
    ['mageGuild2', 'Círculo de los ancestros', 'Enseña los hechizos de nivel 2.', { gold: 900, stone: 4, essence: 2 }],
    ['mageGuild3', 'Círculo de las brasas', 'Enseña el nivel 3 a quien tenga Erudición básica.', { gold: 1100, stone: 5, essence: 3 }],
    ['mageGuild4', 'Tienda de los augurios', 'Enseña el nivel 4 a quien tenga Erudición avanzada.', { gold: 1400, stone: 5, essence: 4 }],
    ['mageGuild5', 'Altar de la tormenta', 'Enseña el nivel 5 a quien tenga Erudición experta.', { gold: 1800, stone: 6, essence: 5 }]
  ], ['orcHall'])
];
// Con qué llega cada ciudad al conquistarla.
const CLAN_PREBUILT = {
  gate1: ['orcHall', 'orcFort', 'raiderCamp', 'warHunt', 'market'],
  corrals: ['orcHall', 'orcFort', 'raiderCamp', 'boarPens'],
  forge: ['orcHall', 'orcFort', 'raiderCamp', 'bonePit', 'ramForge'],
  council: ['orcHall', 'orcFort', 'raiderCamp', 'warHunt', 'bonePit', 'market']
};
const CLAN_START_STOCK = { gate1: { clanRaiders: 20, clanArchers: 12 }, corrals: { clanRaiders: 10, clanBoars: 6 }, forge: { clanBreakers: 10, clanRam: 1 }, council: { clanRaiders: 14, clanArchers: 9, clanBreakers: 6 } };
const clanRecruits = clanUnits.filter(unit => unit.recruit).map(unit => ({
  id: unit.id, name: unit.name, building: unit.buildingId, cost: unit.recruit.cost, growth: unit.recruit.weeklyGrowth
}));
const clanEvolutions = contentData.factions.orc.evolutions.map(evolution => {
  const from = clanUnits.find(unit => unit.source === evolution.from), to = clanUnits.find(unit => unit.source === evolution.to);
  return { ...evolution, from: from.id, to: to.id, fromName: from.name, toName: to.name };
});

// El estado guarda listas simples; la pantalla las usa como un conjunto.
const listAsSet = list => ({ has: id => list.includes(id), add: id => { if (!list.includes(id)) list.push(id); } });
function foundClanCity(id) {
  state.clan.cities[id] ||= { built: [...CLAN_PREBUILT[id]], stock: { ...CLAN_START_STOCK[id] } };
  state.garrisons[id] ||= {};
  return state.clan.cities[id];
}
function clanCity(id) {
  const castle = castleList().find(entry => entry.id === id);
  const culture = castle.city || (castle.culture === 'human' ? HUMAN_CITY : castle.culture === 'elf' ? ELF_CITY : castle.culture === 'dwarf' ? DWARF_CITY : null) || { catalog: clanBuildings, units: clanRecruits, evolutions: clanEvolutions, hall: 'orcHall', fort: 'orcFort', training: 'orcDrill', look: 'clan' };
  normalizeClan();
  const data = foundClanCity(id), built = listAsSet(data.built);
  const effects = () => culture.catalog.filter(item => built.has(item.id)).map(item => item.effects || {});
  return {
    id, name: castle.name, catalog: culture.catalog, look: culture.look, refusal: unit => castle.city ? elfRefusal(id, unit) : '', built, stock: data.stock, garrison: state.garrisons[id],
    units: culture.units, allUnits: armyUnits(), evolutions: culture.evolutions,
    hall: culture.hall, fort: culture.fort, training: culture.training,
    builtToday: state.lastBuildDay[id] === state.day,
    // En el III los cuatro castillos entregan sus tropas en el campamento.
    present: () => strongholdHere()?.id === id || heroAtCamp(),
    // Los que obedecen sin héroe construyen y reclutan a la guarnición, como Cantoalba.
    remote: obeysFromAfar(castle),
    income: () => Math.max(0, ...effects().map(effect => effect.income || 0)),
    growth: unit => {
      const extra = effects().reduce((sum, effect) => sum + (effect.weeklyGrowth?.[unit.id] || 0), 0);
      return Math.floor((unit.growth + extra) * Math.max(1, ...effects().map(effect => effect.growthMultiplier || 1)));
    },
    evolutionCost: entry => Math.max(1, Math.floor(entry.perUnit * (1 - Math.max(0, ...effects().map(effect => effect.evolutionDiscount || 0)))))
  };
}
function growClanStock() {
  let grew = false;
  for (const castle of takenStrongholds()) {
    const city = clanCity(castle.id);
    for (const unit of city.units) if (city.built.has(unit.building)) {
      city.stock[unit.id] = (city.stock[unit.id] || 0) + city.growth(unit);
      grew = true;
    }
  }
  return grew;
}
function openStronghold() {
  const castle = strongholdHere();
  if (castle) showStronghold(castle);
}
function showStronghold(castle) {
  if (state.screen !== 'map') return;
  castleUi.city = castle.id;
  castleUi.selected = null;
  castleUi.split = false;
  showScreen('castle');
  notify('');
  const learned = isLieutenant() || !cityData().present() ? [] : learnFromGuild();
  if (learned.length) notify(`${leaderName()} aprende ${state.chapter === 0 ? 'en el gremio' : elfChapter() ? 'en la fuente' : cityData().look === 'dwarf' ? 'de las runas' : 'del chamán'}: ${learned.join(', ')}.`);
  if (!cityData().present()) setCastleStatus(cityData().remote ? 'Puedes construir y reclutar. Lo reclutado queda en la guarnición hasta que llegue un héroe.' : elfChapter() || state.chapter === 0 || state.chapter >= 7 ? 'Para reclutar o mover tropas hace falta un héroe aquí.' : `Mandas como señora de clan: puedes ordenar obras. Para reclutar o mover tropas hace falta un héroe ${state.chapter === 3 ? 'en el campamento' : 'aquí'}.`);
  saveGame(true);
}
