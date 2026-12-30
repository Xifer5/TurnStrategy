// Los jefes de los clanes: héroes del bando enemigo. La Jefa de los Corrales además recorre el mapa.
const BOSSES = {
  corrals: { name: 'Jefa de los Corrales', attack: 1, defense: 0, fast: ['orcBoar', 'orcRaider'], haste: 1, trait: 'Jinetes y saqueadores avanzan una casilla más.' },
  forge: { name: 'Maestro forjador', attack: 0, defense: 2, gateHp: 1, trait: 'Sus tropas resisten más y la puerta aguanta un golpe extra.' },
  council: { name: 'Portavoz del Consejo', attack: 1, defense: 1, morale: 2, order: { round: 3, rounds: 2, defense: 3, name: 'Cerrad filas' }, trait: 'Moral alta. En las rondas 3 y 4 ordena cerrar filas: +3 de defensa.' }
};
const CHIEF_HOME = { x: 12, y: 14 }, CHIEF_SPEED = 3, CHIEF_SIGHT = 7, CHIEF_DELAY = 2, CHIEF_REST = 2;
// Quién manda la defensa de un combate. Si la Jefa está fuera, los Corrales se quedan sin ella.
function foeFor(scenario) {
  if (state.chapter === 0) return skirmishFoe(scenario);
  if (scenario === 'hunter') return BOSSES[state.clan?.chief?.id] || null;
  if (state.chapter === 5 && state.clan.chief?.id === scenario) return null;
  if (scenario === 'chief') return BOSSES.corrals;
  if (scenario === 'corrals') return state.clan?.chief ? null : BOSSES.corrals;
  return BOSSES[scenario] || null;
}
const foeLine = foe => `${foe.name}: ataque +${foe.attack}, defensa +${foe.defense}. ${foe.trait}`;
const chiefAt = k => Boolean(state.clan?.chief && key(state.clan.chief.x, state.clan.chief.y) === k);
const chiefLocation = () => state.chapter === 5 ? hunterLocation() : ({ name: 'Jefa de los Corrales', type: 'raid', guard: 'chief', description: 'Ha salido de cacería con sus jinetes. Si la vences aquí, volverá a defender los Corrales y no saldrá más. Mientras está fuera, su castillo no la tiene.' });
enemyGarrisons.chief = factionEncounter('orc', [['boarRiders', 6], ['raiders', 16], ['warArchers', 8]]);
Object.assign(encounterFlags, { chief: 'chiefBeaten' });
rewards.chief = { gold: 400, text: 'La Jefa de los Corrales se retira a su castillo. «La próxima, en mi casa». Ganas 400 de oro.' };
Object.assign(SCENES, {
  chief: { title: 'La Jefa sale a campo abierto', lines: [
    ['Jefa de los Corrales', 'Las puertas son para quien tiene miedo. Yo voy a buscarte.'],
    ['Mara', 'Me ahorras el camino.']
  ] }
});

function syncChief() {
  const clan = state.clan;
  if (clan && state.chapter === 2 && state.flags.corralsTaken) clan.chief = null;
}
// Un día de la Jefa: persigue al héroe que vea; si no, saquea lo que tengas; si no, vuelve a casa.
function moveChief(events) {
  if (state.chapter === 5) return moveCastellan(events);
  if (state.chapter === 6) return sixDay(events);
  if (hordeChapter()) return;
  if (state.chapter === 7) return sevenDay(events);
  if (state.chapter === 8) return eightDay(events);
  if (state.chapter === 0) return rivalTurn(events);
  const clan = state.clan;
  if (state.chapter !== 2 || !clan || !state.flags.gateTaken || state.flags.corralsTaken || state.flags.chiefBeaten) return;
  if (!clan.chief) {
    if (state.day < (clan.takenDays[0] ?? state.day) + CHIEF_DELAY) return;
    clan.chief = { ...CHIEF_HOME, rest: 0 };
    state.revealed.add(key(CHIEF_HOME.x, CHIEF_HOME.y));
    events.lines.push('La Jefa de los Corrales ha salido con sus jinetes. Córtale el paso o protege tus minas.');
    return;
  }
  chaseHero(clan.chief, events, 'La Jefa de los Corrales', CHIEF_HOME);
}
// Persigue al héroe que vea; si no, saquea lo que tengas; si no, vuelve a casa.
function chaseHero(chief, events, name, home) {
  if (chief.rest > 0) { chief.rest -= 1; return; }
  const far = p => Math.abs(p.x - chief.x) + Math.abs(p.y - chief.y);
  const inCastle = p => castleList().some(castle => castle.at === key(p.x, p.y));
  const heroes = [{ pos: state.hero, bench: false }, ...(state.bench ? [{ pos: state.bench.hero, bench: true }] : [])]
    .filter(entry => !inCastle(entry.pos) && far(entry.pos) <= CHIEF_SIGHT).sort((a, b) => far(a.pos) - far(b.pos));
  const sites = [...state.ownedSites].map(id => { const [x, y] = id.split(',').map(Number); return { id, x, y }; }).sort((a, b) => far(a) - far(b));
  const prey = heroes[0], goal = prey ? prey.pos : sites[0] || home;
  const path = raidPath(chief, goal);
  const mark = trackEnemy(chief, chiefLocation().guard);
  for (const step of path.slice(0, CHIEF_SPEED)) {
    const caught = step.x === state.hero.x && step.y === state.hero.y ? 'active' : state.bench && step.x === state.bench.hero.x && step.y === state.bench.hero.y ? 'bench' : '';
    // Se detiene junto al héroe y ataca; los muros de un castillo la frenan.
    if (caught && !inCastle(step)) {
      if (caught === 'bench') swapHeroes();
      events.chief = true;
      events.lines.push(`¡${name} cae sobre ${leaderName()}!`);
      break;
    }
    if (inCastle(step)) break;
    chief.x = step.x; chief.y = step.y;
    mark();
  }
  state.revealed.add(key(chief.x, chief.y));
  const here = key(chief.x, chief.y);
  if (!events.chief && state.ownedSites.has(here)) {
    state.ownedSites.delete(here);
    state.world.lostSites.push(here);
    chief.rest = CHIEF_REST;
    events.lines.push(`${name} arrasa ${locations[here].name}: deja de producir hasta que la reclames.`);
  }
}
