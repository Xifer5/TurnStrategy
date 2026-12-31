// Capitanes enemigos de la campaña: desde la dificultad Medio salen de sus fortalezas, reclutan allí y atacan.
const WARLORD_LEVELS = {
  medio: { count: 1, share: 0.5, delay: 7, edge: 1 },
  dificil: { count: 2, share: 0.75, delay: 7, edge: 1 },
  leyenda: { count: 3, share: 1, delay: 4, edge: 2 }
};
// De dónde sale cada capitán, por capítulo. El I enseña a jugar y en el IV no hay enemigos.
const WARLORD_LAIRS = {
  2: ['forge', 'council', 'wild_2_0'],
  3: ['totemVoice', 'totemSmoke', 'totemBone'],
  5: ['lookout', 'roots', 'river'],
  6: ['lakeBeacon', 'sierraBeacon', 'mirrorGate'],
  7: ['ember', 'chains', 'sunken'],
  8: ['eCorridor', 'eSupply', 'ePass'],
  14: ['h4Clan', 'wild_14_0', 'wild_14_1'],
  15: ['h5GateA', 'h5GateB', 'h5Hold'],
  16: ['h6FortA', 'h6FortB', 'wild_16_0'],
  17: ['h7Demons', 'h7Block', 'wild_17_0']
};
const ORC_CAPTAINS = ['Capitán Grosh', 'Capitana Urda', 'Capitán Mokh'];
const ELF_CAPTAINS = ['Capitán Vaelor', 'Capitana Nimra', 'Capitán Teyl'];
const DEMON_CAPTAINS = ['Capitán Azmor', 'Capitana Vex', 'Capitán Korr'];
const DWARF_CAPTAINS = ['Capitán Durgan', 'Capitana Hilde', 'Capitán Orsik'];
const WARLORD_NAMES = { 2: ORC_CAPTAINS, 3: ORC_CAPTAINS, 5: ELF_CAPTAINS, 6: ELF_CAPTAINS, 7: DEMON_CAPTAINS, 8: DEMON_CAPTAINS, 14: ORC_CAPTAINS, 15: DWARF_CAPTAINS, 16: DWARF_CAPTAINS, 17: DEMON_CAPTAINS };
const WARLORD_SPEED = 5, WARLORD_RETURN = 7, WARLORD_STAGGER = 3, WARLORD_SIGHT = 9, WARLORD_REST = 2, WARLORD_SIEGE_DAYS = 7;

const isWarlordFight = scenario => /^(warlord\d|occupied_)/.test(scenario);
function warlordHolds(castleId) { return Boolean(state.captains?.chapter === state.chapter && state.captains.occupied[castleId]); }
const warlordList = () => state.captains?.chapter === state.chapter ? state.captains.list : [];
const warlordById = id => warlordList().find(captain => captain.id === id);
const lairSpot = lair => Object.keys(locations).find(at => locations[at].guard === lair);
const lairStands = lair => Boolean(lairSpot(lair)) && !state.flags[encounterFlags[lair]];
// Los castillos del jugador que están en este mapa, ocupados o no.
const warlordCastles = () => castleList().filter(castle => state.flags[castle.flag] && locations[castle.at]?.type === 'stronghold');
const warlordTroops = (base, counts) => Object.entries(counts).filter(([kind, count]) => count > 0 && base[kind]).map(([kind, count]) => ({ ...base[kind], count }));
const soldiers = counts => Object.values(counts).reduce((sum, count) => sum + count, 0);
const scaled = (base, factor) => Object.fromEntries(Object.entries(base).map(([kind, troop]) => [kind, Math.max(1, Math.round(troop.count * factor))]));

function newWarlord(lair, index) {
  const troops = (enemyGarrisons[lair] || garrisonFor(lair)).troops.filter(troop => troop.count > 1 && !troop.ritualist);
  if (!troops.length) return null;
  const base = {};
  for (const troop of troops) base[troop.kind] = { ...troop, count: (base[troop.kind]?.count || 0) + troop.count };
  return { id: `warlord${index}`, name: WARLORD_NAMES[state.chapter][index], lair, avatar: enemyGarrisons[lair]?.avatar || troops[0].kind, base, army: null, reserve: {}, x: null, y: null, back: 0, rest: 0 };
}
// Los héroes del bando enemigo, con su retrato y sus bonificaciones.
function nameWarlord(captain) {
  const edge = WARLORD_LEVELS[state.difficulty]?.edge || 1;
  BOSSES[captain.id] = { name: captain.name, attack: edge, defense: edge, trait: 'Héroe enemigo: recluta en su fortaleza y sale a atacar.' };
  PORTRAITS[captain.name] ||= initialPortrait(captain.name.split(' ')[1][0], '#7a2f26');
  rewards[captain.id] = { gold: 300, text: `${captain.name} huye sin su ejército. Ganas 300 de oro.` };
}
function syncWarlords() {
  difficultyWeeks();
  const since = state.growthFrom.day;
  if (!state.captains || state.captains.chapter !== state.chapter || state.captains.since !== since) state.captains = { chapter: state.chapter, since, list: [], occupied: {}, bare: 0 };
  return state.captains;
}

// --- Lo que se ve en el mapa y lo que se combate ---
function warlordTitles(scenario) {
  if (!isWarlordFight(scenario)) return {};
  const castle = castleList().find(entry => `occupied_${entry.id}` === scenario);
  return { [scenario]: castle ? ['ASEDIO · RECUPERAR EL CASTILLO', castle.name] : ['CAMPO ABIERTO · HÉROE ENEMIGO', warlordById(scenario)?.name || 'Capitán enemigo'] };
}
function warlordLocation(x, y) {
  if (state.captains?.chapter !== state.chapter) return null;
  const captain = warlordList().find(entry => entry.x === x && entry.y === y);
  if (captain) {
    nameWarlord(captain);
    return { name: captain.name, type: 'raid', guard: captain.id, description: `Héroe enemigo de ${locations[lairSpot(captain.lair)]?.name || 'la fortaleza'}. Se mueve al terminar cada día; si le vences, tarda una semana en volver.` };
  }
  const castle = castleList().find(entry => entry.at === key(x, y) && warlordHolds(entry.id));
  return castle ? { name: `${castle.name} · ocupado`, type: 'tower', art: castle.art, kicker: 'Castillo ocupado · Enemigos', guard: `occupied_${castle.id}`, description: 'El enemigo ha tomado tu castillo. Vence a sus tropas para recuperarlo.' } : null;
}
function warlordGarrison(scenario) {
  if (!isWarlordFight(scenario) || !state.captains) return null;
  const captain = warlordById(scenario);
  if (captain) return { avatar: captain.avatar, troops: warlordTroops(captain.base, captain.army || {}) };
  const castle = scenario.replace('occupied_', ''), held = state.captains.occupied[castle];
  if (!held) return null;
  rewards[scenario] = { gold: 200, text: 'Recuperas tu castillo. Ganas 200 de oro.' };
  return { avatar: held.avatar, troops: held.troops };
}
function occupyCastle(castle, captain, counts) {
  // Deja la mitad de su gente dentro, nunca menos de una quinta parte de la guarnición de su fortaleza.
  const least = scaled(captain.base, 0.2);
  const guard = Object.fromEntries(Object.entries(mergeCounts(least, counts)).map(([kind]) => [kind, Math.max(least[kind] || 1, Math.floor((counts[kind] || 0) / 2))]));
  captain.army = Object.fromEntries(Object.entries(counts).map(([kind, count]) => [kind, Math.max(0, count - (guard[kind] || 0))]));
  state.captains.occupied[castle.id] = { avatar: captain.avatar, troops: warlordTroops(captain.base, guard) };
  state.garrisons[castle.id] = {};
}

// --- Un día de los capitanes ---
function warlordDefense(castle) {
  const inside = key(state.hero.x, state.hero.y) === castle.at;
  return armyPower([...skirmishTroops(state.garrisons[castle.id] || {}), ...(inside ? battleArmy() : [])]) * 1.25; // las murallas cuentan
}
function warlordHeroes() {
  return [{ pos: state.hero, bench: false, power: armyPower(battleArmy()) },
    ...(state.bench ? [{ pos: state.bench.hero, bench: true, power: armyPower(skirmishTroops(state.bench.army)) }] : [])];
}
// Elige lo mejor que pueda ganar; el premio se divide por lo que tarda en llegar.
function warlordTarget(captain) {
  const power = armyPower(warlordTroops(captain.base, captain.army));
  const options = [];
  const want = (at, value) => {
    const [x, y] = at.split(',').map(Number), path = raidPath(captain, { x, y });
    if (path.length) options.push({ path, score: value / (1 + path.length / WARLORD_SPEED) });
  };
  for (const castle of warlordCastles()) if (!warlordHolds(castle.id) && power > warlordDefense(castle) * 1.15) want(castle.at, 130);
  for (const hero of warlordHeroes()) {
    const at = key(hero.pos.x, hero.pos.y);
    // En el III no hay castillos que asaltar: van a buscar al héroe esté donde esté.
    const near = state.chapter === 3 || Math.abs(hero.pos.x - captain.x) + Math.abs(hero.pos.y - captain.y) <= WARLORD_SIGHT;
    if (near && power > hero.power * 0.85 && !warlordCastles().some(castle => castle.at === at)) want(at, 90);
  }
  for (const at of state.ownedSites) if (locations[at]) want(at, 50);
  options.sort((a, b) => b.score - a.score);
  return options[0]?.path || null;
}
function warlordAssault(captain, castle, events) {
  const inside = key(state.hero.x, state.hero.y) === castle.at;
  if (inside) {
    events.warlord = captain.id;
    events.lines.push(`¡${captain.name} asalta ${castle.name} contigo dentro!`);
    return;
  }
  const defenders = skirmishTroops(state.garrisons[castle.id] || {});
  let survivors = captain.army;
  if (defenders.length) {
    // Con la puerta y la torre del castillo, como en los asedios.
    const battle = CombatRules.create({ scenario: 'towerOne', army: warlordTroops(captain.base, captain.army), enemies: defenders, hero: RIVAL_HERO, returnPosition: { x: captain.x, y: captain.y } });
    CombatRules.begin(battle);
    for (let turn = 0; turn < 1500 && !battle.result; turn++) CombatRules.act(battle, CombatRules.aiAction(battle));
    if (battle.result !== 'victory') {
      state.garrisons[castle.id] = countsOf(battle, 'enemy');
      defeatWarlord(captain);
      events.lines.push(`La guarnición de ${castle.name} lucha tras las murallas y rechaza a ${captain.name}.`);
      return;
    }
    survivors = countsOf(battle, 'player');
  }
  occupyCastle(castle, captain, survivors);
  events.lines.push(`¡Has perdido ${castle.name}! ${defenders.length ? 'Su guarnición ha caído defendiéndolo. ' : 'No tenía guarnición. '}${captain.name} lo ha ocupado.`);
}
function defeatWarlord(captain) {
  Object.assign(captain, { x: null, y: null, army: null, back: state.day + WARLORD_RETURN });
}
function recruitWarlord(captain) {
  if (key(captain.x, captain.y) !== lairSpot(captain.lair)) return;
  captain.army = mergeCounts(captain.army, captain.reserve);
  captain.reserve = {};
}
function marchWarlord(captain, events) {
  recruitWarlord(captain);
  if (captain.rest > 0) { captain.rest -= 1; return; }
  const [homeX, homeY] = lairSpot(captain.lair).split(',').map(Number);
  // Vuelve a por refuerzos cuando ya son un buen puñado.
  const refill = soldiers(captain.reserve) >= soldiers(captain.army) * 0.4;
  const path = (!refill && warlordTarget(captain)) || raidPath(captain, { x: homeX, y: homeY });
  const mark = trackEnemy(captain, captain.id);
  for (const step of path.slice(0, WARLORD_SPEED)) {
    const at = key(step.x, step.y);
    if (warlordList().some(other => other !== captain && other.x === step.x && other.y === step.y)) break;
    const castle = warlordCastles().find(entry => entry.at === at && !warlordHolds(entry.id));
    const caught = warlordHeroes().find(hero => hero.pos.x === step.x && hero.pos.y === step.y);
    const busy = events.warlord || events.chief || events.fight;
    if (castle) {
      if (!busy) warlordAssault(captain, castle, events);
      break;
    }
    if (caught) {
      if (busy) break;
      if (caught.bench) swapHeroes();
      events.warlord = captain.id;
      events.lines.push(`¡${captain.name} cae sobre ${leaderName()}!`);
      break;
    }
    captain.x = step.x; captain.y = step.y;
    mark();
    if (state.ownedSites.delete(at)) events.lines.push(`${captain.name} se queda con ${locations[at].name}.`);
  }
  if (captain.x == null) return;
  recruitWarlord(captain);
  const near = warlordCastles().find(castle => {
    const [x, y] = castle.at.split(',').map(Number);
    return Math.abs(captain.x - x) + Math.abs(captain.y - y) <= WARLORD_SIGHT;
  });
  if (near) {
    state.revealed.add(key(captain.x, captain.y));
    if (!events.warlord) events.lines.push(`Los vigías ven a ${captain.name} cerca de ${near.name}.`);
  }
}
function moveWarlords(events) {
  const level = WARLORD_LEVELS[state.difficulty], lairs = WARLORD_LAIRS[state.chapter];
  if (!level || !lairs) return;
  const war = syncWarlords(), castles = warlordCastles(), elapsed = state.day - war.since;
  for (const lair of lairs.filter(lairStands)) {
    if (war.list.length >= level.count) break;
    if (war.list.some(captain => captain.lair === lair)) continue;
    const captain = newWarlord(lair, war.list.length);
    if (captain) war.list.push(captain);
  }
  war.list.forEach((captain, index) => {
    nameWarlord(captain);
    if (!lairStands(captain.lair)) {
      if (!captain.gone) events.lines.push(`Sin su fortaleza, las tropas de ${captain.name} se dispersan.`);
      Object.assign(captain, { gone: true, x: null, y: null, army: null });
      return;
    }
    // Cada semana su fortaleza junta reclutas; no puede tener mucho más que la guarnición entera.
    if (elapsed > 0 && elapsed % 7 === 0) {
      const room = soldiers(scaled(captain.base, 1.2)) - soldiers(captain.army || {}) - soldiers(captain.reserve);
      if (room > 0) captain.reserve = mergeCounts(captain.reserve, scaled(captain.base, 0.2 * level.share));
    }
    if (captain.x != null) marchWarlord(captain, events);
    else if ((castles.length || state.chapter === 3) && elapsed >= level.delay + index * WARLORD_STAGGER && state.day >= captain.back) {
      const [x, y] = lairSpot(captain.lair).split(',').map(Number);
      Object.assign(captain, { x, y, army: mergeCounts(scaled(captain.base, 0.3 + 0.3 * level.share), captain.reserve), reserve: {}, rest: 0 });
      state.revealed.add(key(x, y));
      events.lines.push(`${captain.name} sale de ${locations[lairSpot(captain.lair)].name} con sus tropas. Protege tus castillos.`);
    }
  });
  // Sin ningún castillo, hay una semana para recuperar uno.
  if (castles.length && castles.every(castle => warlordHolds(castle.id))) {
    war.bare += 1;
    if (war.bare >= WARLORD_SIEGE_DAYS) { state.flags.warlordDefeat = true; events.lines.push('Has perdido todos tus castillos.'); }
    else events.lines.push(`No te queda ningún castillo: tienes ${WARLORD_SIEGE_DAYS - war.bare} días para recuperar uno.`);
  } else war.bare = 0;
}

// --- Después de un combate del jugador ---
function warlordAfterBattle(battle, result) {
  if (!isWarlordFight(battle.scenario) || !state.captains) return;
  const captain = warlordById(battle.scenario);
  if (!captain) {
    const castle = battle.scenario.replace('occupied_', ''), held = state.captains.occupied[castle];
    if (result === 'victory') delete state.captains.occupied[castle];
    else if (held) { const left = countsOf(battle, 'enemy'); held.troops = held.troops.map(troop => ({ ...troop, count: left[troop.kind] || 0 })).filter(troop => troop.count); }
    return;
  }
  if (result === 'victory') return defeatWarlord(captain);
  captain.army = countsOf(battle, 'enemy');
  captain.rest = WARLORD_REST;
  // Si caes dentro de tu castillo, el castillo cae contigo.
  const lost = result === 'defeat' && warlordCastles().find(castle => castle.at === key(state.hero.x, state.hero.y));
  if (lost) { occupyCastle(lost, captain, captain.army); battle.fallen = lost.name; }
}
function openWarlordDefeat() {
  dialogOf('Derrota', el('p', '', `El enemigo tiene todos tus castillos. Has resistido ${state.day} días.`),
    choiceButton('Volver al comienzo de la semana', 'sheet-main', () => { closeChamber(); loadGame(`${SAVE_KEY}-week`); }),
    choiceButton('Volver al menú principal', 'choice-again', () => { closeChamber(); showOpeningScreen(); }));
}
