// El rival de la escaramuza: un héroe que construye, recluta, recoge, conquista y ataca. Etapa 3 del editor.
const RIVAL_MOVE = 10, RIVAL_RETURN = 7, CASTLELESS_DAYS = 7, BUILD_RESERVE = 1000;
const RIVAL_HERO = { attack: 2, defense: 2, magic: 0, power: 1, schools: {} };
// Quién manda enfrente según su pueblo. Nombres y retratos provisionales.
const RIVALS = {
  orco: { name: 'Caudillo Urzag', letter: 'U', army: { clanRaiders: 24, clanArchers: 14, clanBreakers: 6 }, back: { clanRaiders: 16, clanArchers: 8 } },
  humano: { name: 'Señor Aldemar', letter: 'A', army: { spearmen: 24, archers: 14, swordsmen: 6 }, back: { spearmen: 16, archers: 8 } },
  elfo: { name: 'Dama Saelin', letter: 'S', army: { elfScouts: 24, elfArchers: 14, elfGuards: 6 }, back: { elfScouts: 16, elfArchers: 8 } },
  enano: { name: 'Thane Morgrim', letter: 'M', army: { dwarfWarriors: 24, dwarfCrossbows: 14, dwarfShields: 6 }, back: { dwarfWarriors: 16, dwarfCrossbows: 8 } },
  demonio: { name: 'Señor Vharok', letter: 'V', army: { demonImp: 26, demonHound: 14, demonBrute: 4 }, back: { demonImp: 18, demonHound: 8 } }
};
const rivalFaction = () => state.skirmish.map.jugadores[1]?.faccion || 'orco';
BOSSES.rival = { name: RIVALS.orco.name, attack: 2, defense: 2, trait: 'El héroe enemigo de la escaramuza.' };
function nameRival() {
  const kind = RIVALS[rivalFaction()];
  const hero = typeof heroEntry === 'function' && heroEntry(rivalFaction(), state.skirmish.foe);
  Object.assign(BOSSES.rival, hero ? { name: hero[0], attack: hero[2][0], defense: hero[2][1] } : { name: kind.name, attack: 2, defense: 2 });
  if (!hero) PORTRAITS[kind.name] ||= initialPortrait(kind.letter, '#7a2f26');
}
encounterFlags.rival = 'sk_rival';
rewards.rival = { gold: 300, text: 'El héroe enemigo huye sin su ejército. Ganas 300 de oro.' };

const rival = () => state.skirmish.rival;
const rivalAlive = () => rival().x != null;
const rivalAt = at => rivalAlive() && key(rival().x, rival().y) === at;
const rivalOwns = castle => skirmishOwner(castle) === rival().id;
const atCell = at => { const [x, y] = at.split(',').map(Number); return { x, y }; };

// --- Ejércitos como listas simples de cantidades ---
const mergeCounts = (...lists) => lists.reduce((sum, list) => { for (const [id, count] of Object.entries(list || {})) if (count > 0) sum[id] = (sum[id] || 0) + count; return sum; }, {});
function skirmishTroops(counts) {
  return armyUnits().filter(unit => counts[unit.id] > 0).map(unit => ({ ...unit.battle, kind: unit.id, name: unit.name, count: counts[unit.id] }));
}
const countsOf = (battle, side) => battle.units.filter(unit => unit.side === side && !unit.mirage).reduce((sum, unit) => mergeCounts(sum, { [unit.kind]: unit.count }), {});
// Medida rápida de un ejército, para decidir si se atreve.
const armyPower = troops => troops.reduce((sum, unit) => sum + unit.count * Math.sqrt(unit.hp * (unit.damage[0] + unit.damage[1]) / 2) * (1 + (unit.attack + unit.defense) / 30), 0);
const rivalPower = () => armyPower(skirmishTroops(rival().army));

// Quién defiende un castillo o un puesto de guardianes en este momento.
function defendersOf(scenario) {
  const castle = skirmishCastles().find(entry => entry.id === scenario);
  if (castle && rivalOwns(castle)) return skirmishTroops(mergeCounts(state.skirmish.guard[castle.id], rivalAt(castle.at) ? rival().army : {}));
  return null;
}
// Lo que ve el jugador al atacar algo del rival. Null: se usa la guarnición normal del mapa.
function skirmishGarrison(scenario) {
  if (state.chapter !== 0) return null;
  const troops = scenario === 'rival' ? skirmishTroops(rival().army) : defendersOf(scenario);
  if (!troops) return null;
  if (!troops.length) troops.push(...skirmishTroops({ [SKIRMISH_TIERS[rivalFaction()][0]]: 1 }));
  return { avatar: troops[0].kind, troops };
}
function skirmishFoe(scenario) {
  const castle = skirmishCastles().find(entry => entry.id === scenario);
  return scenario === 'rival' || (castle && rivalAt(castle.at)) ? BOSSES.rival : null;
}
function rivalLocation(x, y) {
  if (state.chapter !== 0 || !state.skirmish.rival || !rivalAt(key(x, y)) || skirmishCastles().some(castle => castle.at === key(x, y) && rivalOwns(castle))) return null;
  return { name: BOSSES.rival.name, type: 'raid', guard: 'rival', description: 'El héroe enemigo y su ejército. Se mueve al terminar cada día.' };
}

function setupRival() {
  const player = skirmishPlayer(), enemy = state.skirmish.map.jugadores[1];
  state.skirmish.guard = {};
  state.skirmish.over = null;
  state.skirmish.rival = { id: enemy?.id || 'nadie', x: enemy ? enemy.heroeEn[0] : null, y: enemy ? enemy.heroeEn[1] : null, army: { ...RIVALS[enemy?.faccion || 'orco'].army }, resources: { gold: 2000, wood: 10, stone: 10, essence: 2 }, sites: [], rest: 0, returnDay: 0, homeless: 0 };
  if (!enemy) return;
  // En las dificultades altas el héroe enemigo sale con más tropas y más oro.
  const extra = difficulty().start;
  for (const id of Object.keys(state.skirmish.rival.army)) state.skirmish.rival.army[id] = Math.round(state.skirmish.rival.army[id] * (1 + extra));
  state.skirmish.rival.resources.gold += Math.round(extra * 8000);
  for (const castle of skirmishCastles()) if (castle.initialOwner === enemy.id && castle.initialOwner !== player.id) {
    state.skirmish.guard[castle.id] = countsOf({ units: strengthGarrison(castle.faction, castle.strength).troops.map(troop => ({ side: 'enemy', kind: troop.kind, count: troop.count })) }, 'enemy');
    foundClanCity(castle.id);
  }
}

// --- Economía ---
function rivalEconomy(events) {
  const own = skirmishCastles().filter(rivalOwns), wallet = rival().resources;
  for (const castle of own) wallet.gold += clanCity(castle.id).income();
  for (const at of rival().sites) {
    const type = locations[at]?.type;
    if (resourceSites[type]) wallet[type] += resourceSites[type].daily;
  }
  const newWeek = (state.day - 1) % 7 === 0;
  for (const castle of own) {
    const city = clanCity(castle.id);
    if (newWeek) for (const unit of city.units) if (city.built.has(unit.building)) city.stock[unit.id] = (city.stock[unit.id] || 0) + city.growth(unit);
    // Una obra cada tres días, sin gastar lo que necesita para reclutar.
    if (state.day % 3) continue;
    const item = city.catalog.find(entry => !city.built.has(entry.id) && !/market|mageGuild/i.test(entry.id) && (entry.needs || []).every(need => city.built.has(need))
      && Object.entries(entry.cost).every(([resource, amount]) => wallet[resource] >= amount + (resource === 'gold' ? BUILD_RESERVE : 0)));
    if (!item) continue;
    for (const [resource, amount] of Object.entries(item.cost)) wallet[resource] -= amount;
    city.built.add(item.id);
    for (const unit of city.units) if (unit.building === item.id) city.stock[unit.id] = (city.stock[unit.id] || 0) + city.growth(unit);
  }
  // En su castillo recluta todo lo que puede pagar, empezando por lo más caro.
  const here = own.find(castle => rivalAt(castle.at));
  if (here) rivalRecruit(here);
}
function affordableStock(castle) {
  const city = clanCity(castle.id), wallet = { ...rival().resources }, bought = {};
  for (const unit of [...city.units].sort((a, b) => b.cost.gold - a.cost.gold)) {
    const number = Math.min(city.stock[unit.id] || 0, ...Object.entries(unit.cost).map(([resource, amount]) => Math.floor(wallet[resource] / amount)));
    if (number <= 0) continue;
    bought[unit.id] = number;
    for (const [resource, amount] of Object.entries(unit.cost)) wallet[resource] -= amount * number;
  }
  return { bought, wallet, city };
}
function rivalRecruit(castle) {
  const { bought, wallet, city } = affordableStock(castle);
  for (const [id, number] of Object.entries(bought)) city.stock[id] -= number;
  rival().army = mergeCounts(rival().army, bought);
  rival().resources = wallet;
}

// --- Caminos ---
// Lo que le cierra el paso: guardianes en pie y castillos que no son suyos.
function rivalBlockers() {
  const blockers = new Map();
  for (const castle of skirmishCastles()) if (!rivalOwns(castle)) blockers.set(castle.at, castle.id);
  for (const piece of state.skirmish.map.piezas) if (piece.tipo === 'guardian') {
    const at = piece.en.join(','), id = `g:${at}`;
    if (!state.flags[encounterFlags[id]]) blockers.set(at, id);
  }
  return blockers;
}
function blockerDefense(scenario) {
  const castle = skirmishCastles().find(entry => entry.id === scenario);
  if (!castle) return armyPower(garrisonFor(scenario).troops);
  const troops = skirmishOwner(castle) === skirmishPlayer().id
    ? [...skirmishTroops(state.garrisons[castle.id] || {}), ...(key(state.hero.x, state.hero.y) === castle.at ? battleArmy() : [])]
    : garrisonFor(scenario).troops;
  return armyPower(troops) * 1.25; // las murallas cuentan
}
// Camino más barato desde el rival a cada casilla. Solo cruza lo que se atreve a vencer.
function rivalRoutes() {
  const blockers = rivalBlockers(), power = rivalPower(), defense = new Map();
  const beatable = id => { if (!defense.has(id)) defense.set(id, blockerDefense(id)); return power > defense.get(id) * 1.3; };
  const start = { x: rival().x, y: rival().y, cost: 0, path: [] }, best = new Map([[key(start.x, start.y), start]]), queue = [start];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = current.x + dx, y = current.y + dy, id = key(x, y);
      if (x < 0 || y < 0 || x >= W || y >= H || ['water', 'mountain'].includes(terrainAt(x, y))) continue;
      if (blockers.has(id) && !beatable(blockers.get(id))) continue;
      // Abrirse paso cuesta: al moverse, el combate termina su día.
      const cost = current.cost + moveCost(x, y) + (blockers.has(id) ? RIVAL_MOVE / 2 : 0);
      if (best.has(id) && best.get(id).cost <= cost) continue;
      const step = { x, y, cost, path: [...current.path, { x, y, cost }] };
      best.set(id, step);
      queue.push(step);
    }
  }
  return best;
}

// --- Qué quiere hacer hoy ---
function rivalTarget(routes) {
  const power = rivalPower(), mine = armyPower(battleArmy()), heroAt = key(state.hero.x, state.hero.y);
  const options = [];
  const want = (at, value) => { const route = routes.get(at); if (route) options.push({ route, score: value / (1 + route.cost / RIVAL_MOVE) }); };
  const castles = skirmishCastles();
  for (const castle of castles) {
    if (rivalOwns(castle)) {
      const threat = Math.abs(state.hero.x - atCell(castle.at).x) + Math.abs(state.hero.y - atCell(castle.at).y);
      const holds = armyPower(skirmishTroops(mergeCounts(state.skirmish.guard[castle.id], rival().army))) >= mine * 0.8;
      // Solo vuelve a defender si la guarnición sola no aguantaría y él no es claramente más fuerte.
      const needed = mine > armyPower(skirmishTroops(state.skirmish.guard[castle.id] || {})) && power < mine * 1.25;
      if (threat <= 8 && holds && needed) want(castle.at, 160);
      const value = Object.entries(affordableStock(castle).bought).reduce((sum, [id, number]) => sum + number * clanCity(castle.id).units.find(unit => unit.id === id).cost.gold, 0);
      if (value >= 800) want(castle.at, Math.min(120, 40 + value / 40));
    } else want(castle.at, skirmishOwner(castle) === skirmishPlayer().id ? 130 : 80);
  }
  if (power > mine * 1.25 && !castles.some(castle => castle.at === heroAt)) want(heroAt, 90);
  for (const [at, place] of Object.entries(locations)) {
    if (resourceSites[place.type] && !rival().sites.includes(at)) want(at, place.type === 'gold' ? 60 : 30);
    else if (['chest', 'pile'].includes(place.type) && !state.gathered.has(at)) want(at, 25);
  }
  options.sort((a, b) => b.score - a.score);
  return options[0]?.route || null;
}

// --- Combates en los que no está el jugador ---
// heroFell: Mara acaba de perder allí, así que ya solo queda la guarnición.
function rivalFight(scenario, events, heroFell = false) {
  const castle = skirmishCastles().find(entry => entry.id === scenario), mine = castle && skirmishOwner(castle) === skirmishPlayer().id;
  const inside = mine && !heroFell && key(state.hero.x, state.hero.y) === castle.at;
  if (inside) { events.chief = true; events.lines.push(`¡${BOSSES.rival.name} asalta ${castle.name} contigo dentro!`); return false; }
  const enemies = mine ? skirmishTroops(state.garrisons[castle.id] || {}) : garrisonFor(scenario).troops;
  let survivors = rival().army, won = true;
  if (enemies.length) {
    const battle = CombatRules.create({ scenario, army: skirmishTroops(rival().army), enemies, hero: RIVAL_HERO, returnPosition: { x: rival().x, y: rival().y } });
    CombatRules.begin(battle);
    for (let turn = 0; turn < 1500 && !battle.result; turn++) CombatRules.act(battle, CombatRules.aiAction(battle));
    won = battle.result === 'victory';
    survivors = countsOf(battle, 'player');
    if (mine && !won) state.garrisons[castle.id] = countsOf(battle, 'enemy');
  }
  if (!won) {
    killRival();
    events.lines.push(castle ? `${mine ? `La guarnición de ${castle.name} lucha tras las murallas y vence. ` : ''}${BOSSES.rival.name} se estrella contra ${castle.name} y pierde su ejército.` : `${BOSSES.rival.name} cae ante unos guardianes.`);
    return false;
  }
  rival().army = survivors;
  if (!castle) { state.flags[encounterFlags[scenario]] = true; return true; }
  // Toma el castillo y deja un tercio de guarnición.
  state.skirmish.owners[castle.id] = rival().id;
  state.flags[castle.flag] = false;
  state.garrisons[castle.id] = {};
  const guard = Object.fromEntries(Object.entries(survivors).map(([id, count]) => [id, Math.floor(count / 3)]));
  state.skirmish.guard[castle.id] = guard;
  rival().army = Object.fromEntries(Object.entries(survivors).map(([id, count]) => [id, count - guard[id]]));
  foundClanCity(castle.id);
  events.lines.push(mine ? `¡Has perdido ${castle.name}! ${enemies.length ? 'Su guarnición ha caído defendiéndolo. ' : 'No tenía guarnición. '}${BOSSES.rival.name} lo ha tomado.` : `${BOSSES.rival.name} toma ${castle.name}.`);
  return true;
}
function killRival() {
  Object.assign(rival(), { x: null, y: null, army: {}, returnDay: state.day + RIVAL_RETURN });
}

// --- El turno ---
function rivalStep(at, events) {
  const place = locations[at];
  if (resourceSites[place?.type] && !rival().sites.includes(at)) {
    rival().sites.push(at);
    if (state.ownedSites.delete(at)) events.lines.push(`${BOSSES.rival.name} se queda con ${place.name}.`);
  } else if (['chest', 'pile'].includes(place?.type) && !state.gathered.has(at)) {
    state.gathered.add(at);
    if (place.type === 'chest') rival().resources.gold += place.gold;
    else rival().resources[place.resource] += place.amount;
  }
}
function rivalTurn(events) {
  if (state.skirmish.over || !state.skirmish.map.jugadores[1]) return;
  const own = skirmishCastles().filter(rivalOwns);
  if (!rivalAlive() && own.length && state.day >= rival().returnDay) {
    const home = atCell(own[0].at);
    Object.assign(rival(), home, { army: { ...RIVALS[rivalFaction()].back }, rest: 0 });
    events.lines.push(`${BOSSES.rival.name} reúne un nuevo ejército en ${own[0].name}.`);
  }
  rivalEconomy(events);
  if (rivalAlive() && state.day >= rival().rest) rivalMove(events);
  // Sin castillos, el jugador tiene una semana para recuperar uno.
  const left = takenStrongholds().length;
  if (left) rival().homeless = 0;
  else {
    rival().homeless += 1;
    if (rival().homeless >= CASTLELESS_DAYS || !armyGroups().length) loseSkirmish(events);
    else events.lines.push(`No te queda ningún castillo: tienes ${CASTLELESS_DAYS - rival().homeless} días para tomar uno.`);
  }
}
function rivalMove(events) {
  // Si ya está sobre algo ajeno (tras vencerte allí, por ejemplo), primero lo toma.
  const standing = rivalBlockers().get(key(rival().x, rival().y));
  if (standing && rivalPower() > blockerDefense(standing) * 1.3) { rivalFight(standing, events); return; }
  const route = rivalTarget(rivalRoutes());
  if (route) {
    const blockers = rivalBlockers();
    const mark = trackEnemy(rival(), 'rival');
    const go = step => { Object.assign(rival(), { x: step.x, y: step.y }); mark(); };
    let walked = 0;
    for (const step of route.path) {
      // El recargo de los combates sirve para elegir ruta, no para andar.
      walked += moveCost(step.x, step.y);
      if (walked > RIVAL_MOVE) break;
      const at = key(step.x, step.y);
      if (step.x === state.hero.x && step.y === state.hero.y && !blockers.has(at)) {
        go(step);
        events.chief = true;
        events.lines.push(`¡${BOSSES.rival.name} te alcanza!`);
        break;
      }
      if (blockers.has(at)) {
        const castle = skirmishCastles().find(entry => entry.at === at);
        if (rivalFight(blockers.get(at), events)) go(step);
        else if (events.chief && castle) go(step);
        break;
      }
      go(step);
      rivalStep(at, events);
    }
  }
  if (!rivalAlive()) return;
  const at = key(rival().x, rival().y), here = skirmishCastles().find(castle => castle.at === at && rivalOwns(castle));
  if (here) rivalRecruit(here);
  // Los vigías avisan cuando se acerca.
  const near = takenStrongholds().find(castle => Math.abs(rival().x - atCell(castle.at).x) + Math.abs(rival().y - atCell(castle.at).y) <= 6);
  if (near && !events.chief) { state.revealed.add(at); events.lines.push(`Los vigías ven a ${BOSSES.rival.name} cerca de ${near.name}.`); }
}

// --- Después de un combate del jugador ---
function skirmishAfterBattle(battle, result) {
  if (!state.skirmish.rival) return;
  const castle = skirmishCastles().find(entry => entry.id === battle.scenario);
  const defending = castle && rivalOwns(castle), heroThere = defending && rivalAt(castle.at);
  if (battle.scenario === 'rival') {
    if (result === 'victory') killRival();
    else {
      rival().army = countsOf(battle, 'enemy');
      rival().rest = state.day + 2;
      // Si perdiste dentro de tu castillo, el castillo cae con lo que quede de su guarnición.
      const lost = result === 'defeat' && takenStrongholds().find(entry => entry.at === key(state.hero.x, state.hero.y));
      if (lost) {
        const events = { lines: [] };
        if (rivalFight(lost.id, events, true)) { Object.assign(rival(), atCell(lost.at)); battle.fallen = lost.name; }
      }
    }
  } else if (defending) {
    if (result === 'victory') { delete state.skirmish.guard[castle.id]; if (heroThere) killRival(); }
    else if (heroThere) { rival().army = countsOf(battle, 'enemy'); state.skirmish.guard[castle.id] = {}; }
    else state.skirmish.guard[castle.id] = countsOf(battle, 'enemy');
  }
}
function loseSkirmish(events) {
  if (state.skirmish.over) return;
  state.skirmish.over = 'lost';
  // Tras un combate, la derrota se enseña al salir de él; al amanecer, al cerrar el resumen.
  if (events) events.lines.push('Has perdido la escaramuza.');
  else state.flags.pendingEnding = true;
}
function openSkirmishDefeat() {
  dialogOf('Derrota', el('p', '', `${BOSSES.rival.name} se queda con «${state.skirmish.map.nombre}». Has resistido ${state.day} días.`),
    choiceButton('Empezar de nuevo', 'sheet-main', () => { closeChamber(); startSkirmish(state.skirmish.map, { hero: state.skirmish.hero?.name, foe: state.skirmish.foe }); }),
    choiceButton('Volver al menú principal', 'choice-again', () => { closeChamber(); showOpeningScreen(); }));
}
