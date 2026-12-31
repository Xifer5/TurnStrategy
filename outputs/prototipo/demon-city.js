// Los demonios como pueblo jugable en la escaramuza: tropas reclutables y su ciudad.
// Edificios y fondo pintados por el autor (outputs/prompts-demonios-ciudad.md).
// [clave, nombre, nivel, coste, por semana, papel, edificio, nombre del edificio, coste del edificio]
const DEMON_RECRUITS = [
  ['demonImp', 'Diablillos de brasa', 1, { gold: 50 }, 10, 'Disparan en enjambre', 'demonPit', 'Pozo de brasas', {}],
  ['demonHound', 'Sabuesos', 2, { gold: 90 }, 6, 'Rápidos', 'demonKennel', 'Perreras', { gold: 350, wood: 3 }],
  ['demonBrute', 'Brutos del pozo', 3, { gold: 180 }, 3, 'Aguantan', 'demonForge', 'Forja de grilletes', { gold: 600, stone: 5 }],
  ['demonWing', 'Alados', 4, { gold: 300 }, 2, 'Vuelan', 'demonRoost', 'Nido de ceniza', { gold: 900, wood: 4, stone: 4 }],
  ['demonGeneral', 'Generales del abismo', 5, { gold: 3000, essence: 3 }, 1, 'Valen por un ejército', 'demonThrone', 'Sala del trono', { gold: 3500, stone: 10, essence: 6 }]
];
for (const [id, name, tier, , , role] of DEMON_RECRUITS) {
  extraUnits.push({ id, name, tier, role, battle: { id: `x-${id}`, ...DEMONS[id][2] } });
  unitNameById.set(id, name);
}
// Los niveles sin dibujo propio usan el del último pintado.
const DEMON_ART = { demonHall3: 'demonHall2', demonHall4: 'demonHall2', mageGuild3: 'mageGuild2' };
const demonArt = id => `art/demonios/edificio-${DEMON_ART[id] || id}.webp`;
function demonChain(levels, needs = [], always = false) {
  return levels.map(([id, name, desc, cost, effects], index) => ({ id, name, desc, cost, effects, artFile: demonArt(id), needs: index ? [levels[index - 1][0]] : needs,
    ...(index ? { upgradeOf: levels[index - 1][0] } : { always }) }));
}
const demonBuildings = [
  ...demonChain([
    ['demonHall', 'Altar de ceniza', 'Nivel 1: 500 de oro al día.', {}, { income: 500 }],
    ['demonHall2', 'Altar de brasa', 'Nivel 2: 750 de oro al día.', { gold: 500, wood: 2, stone: 2 }, { income: 750 }],
    ['demonHall3', 'Altar de sangre', 'Nivel 3: 1000 de oro al día.', { gold: 1200, wood: 4, stone: 5 }, { income: 1000 }],
    ['demonHall4', 'Altar del abismo', 'Nivel 4: 1500 de oro al día.', { gold: 2800, wood: 6, stone: 8, essence: 2 }, { income: 1500 }]
  ], [], true),
  ...demonChain([
    ['demonGate', 'Puerta de hueso', 'Nivel 1: las tropas crecen a su ritmo.', {}, { growthMultiplier: 1 }],
    ['demonGate2', 'Muro de hierro negro', 'Nivel 2: +50% de tropas cada semana.', { gold: 900, stone: 8 }, { growthMultiplier: 1.5 }],
    ['demonGate3', 'Foso ardiente', 'Nivel 3: +75% de tropas cada semana.', { gold: 1200, wood: 3, stone: 8 }, { growthMultiplier: 1.75 }],
    ['demonGate4', 'Corona de espinas', 'Nivel 4: el doble de tropas cada semana.', { gold: 2000, wood: 6, stone: 8, essence: 1 }, { growthMultiplier: 2 }]
  ], [], true),
  ...DEMON_RECRUITS.map(([id, name, , , , , building, title, cost], index) => ({ id: building, name: title, desc: `Recluta ${name.toLowerCase()}.`, cost, effects: undefined,
    artFile: demonArt(building), needs: index ? [DEMON_RECRUITS[index - 1][6]] : [], always: index === 0 })),
  { id: 'market', name: 'Mercado de almas', desc: 'Compra y vende madera, piedra y esencia.', cost: { gold: 400, wood: 3 }, artFile: demonArt('market'), needs: ['demonHall'] },
  ...demonChain([
    ['mageGuild', 'Pozo de susurros', 'Enseña los hechizos de nivel 1.', { gold: 500, wood: 3, stone: 3 }],
    ['mageGuild2', 'Cripta de las voces', 'Enseña los hechizos de nivel 2.', { gold: 900, stone: 4, essence: 2 }],
    ['mageGuild3', 'Biblioteca negra', 'Enseña el nivel 3 a quien tenga Erudición básica.', { gold: 1100, stone: 5, essence: 3 }]
  ], ['demonHall'])
];
const DEMON_CITY = {
  catalog: demonBuildings, evolutions: [], hall: 'demonHall', fort: 'demonGate', training: 'demonDrill', look: 'demon',
  units: DEMON_RECRUITS.map(([id, name, tier, cost, growth, , building]) => ({ id, name, tier, cost, growth, building }))
};
