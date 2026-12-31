// Guarniciones, inicio y fin de combate, experiencia.

function factionEncounter(factionId, groups) {
  const faction = contentData.factions[factionId];
  const unitsById = new Map(faction.units.map(unit => [unit.id, unit]));
  const troops = groups.map(([unitId, count]) => {
    const unit = unitsById.get(unitId);
    return { ...unit.battle, kind: unit.battle.spriteKey || unit.id, name: unit.name, count };
  });
  return { avatar: troops[0].kind, troops };
}
const banditArcher = count => ({ kind: 'enemyArchers', name: 'Arqueros saqueadores', count, hp: 6, attack: 5, defense: 3, damage: [2, 3], speed: 4, shots: 12 });
const bandit = count => ({ kind: 'raiders', name: 'Saqueadores', count, hp: 8, attack: 5, defense: 4, damage: [1, 3], speed: 5 });
const enemyGarrisons = {
  quarryBandits: { avatar: 'raiders', troops: [banditArcher(3), bandit(5)] },
  goldBandits: { avatar: 'enemyArchers', troops: [banditArcher(8), bandit(12)] },
  crystals: {
    avatar: 'sentinel',
    troops: [
      { kind: 'sentinel', name: 'Custodios de piedra', count: 7, hp: 20, attack: 7, defense: 9, damage: [3, 5], speed: 3 },
      { kind: 'wisp', name: 'Brasas azules', count: 10, hp: 9, attack: 7, defense: 4, damage: [2, 4], speed: 6, shots: 10 }
    ]
  },
  orcScouts: factionEncounter('orc', [['raiders', 8], ['warArchers', 6], ['bonebreakers', 4], ['boarRiders', 3]]),
  towerOne: factionEncounter('orc', [['bonebreakers', 10], ['warArchers', 12], ['raiders', 18]]),
  towerTwo: factionEncounter('orc', [['bonebreakers', 15], ['warArchers', 17], ['boarRiders', 6], ['raiders', 23]])
};
enemyGarrisons.lomasGuard = { avatar: 'raiders', troops: [bandit(10), banditArcher(6)] };
enemyGarrisons.dawnGuard = { avatar: 'sentinel', troops: [{ ...enemyGarrisons.crystals.troops[0], count: 4 }, bandit(8)] };
const rewards = {
  lomasGuard: { gold: 150, text: 'La cantera de las Lomas queda libre. Ganas 150 de oro.' },
  dawnGuard: { gold: 180, text: 'La mina del Amanecer queda libre. Ganas 180 de oro.' },
  raid: { gold: 250, text: 'La incursión se deshace. Recuperas 250 de oro en botín.' },
  quarryBandits: { item: 'road_boots', gold: 100, text: 'Los saqueadores abandonan la cantera. Ganas 100 de oro; la aldea querrá saberlo.' },
  goldBandits: { gold: 200, text: 'La mina queda libre. Ganas 200 de oro y ya puedes reclamarla.' },
  crystals: { item: 'blue_stone', gold: 80, essence: 1, text: 'Los custodios se apagan. Ganas 80 de oro y 1 de esencia.' },
  orcScouts: { item: 'scout_gloves', gold: 130, text: 'La avanzada orca abandona los accesos. Ganas 130 de oro.' },
  towerOne: { item: 'tower_blade', gold: 250, text: 'La torre de la entrada es tuya. El paso sigue cerrado mientras resista la segunda.' },
  towerTwo: { gold: 400, text: 'La torre de la salida cae. El paso hacia territorio orco está abierto.' }
};

// Si el ataque te pilla dentro de un castillo tuyo, su guarnición pelea a tu lado.
function reinforcement(scenario) {
  if (scenario !== 'rival' && !(isWarlordFight(scenario) && !scenario.startsWith('occupied_'))) return null;
  const castle = takenStrongholds().find(entry => entry.at === key(state.hero.x, state.hero.y));
  const troops = castle && Object.fromEntries(Object.entries(state.garrisons[castle.id] || {}).filter(([, count]) => count > 0));
  return troops && Object.keys(troops).length ? { castle: castle.id, troops } : null;
}
const withGarrison = scenario => mergeCounts(state.army, reinforcement(scenario)?.troops || {});
// Al acabar, los supervivientes se reparten en la misma proporción en que entraron.
function returnGarrison(battle, total) {
  const help = battle.reinforced;
  if (!help) return;
  const back = {};
  for (const [kind, count] of Object.entries(help.troops)) {
    const share = Math.floor((total[kind] || 0) * count / (count + (state.army[kind] || 0)));
    if (share > 0) back[kind] = share;
    if (kind in total) total[kind] -= share;
  }
  state.garrisons[help.castle] = back;
}
function startBattle(scenario, returnPosition = state.lastSafePosition, decided = false) {
  if (!decided && isBeastFight(scenario) && !isLieutenant() && beastPath() === 'druid') { openBeastChoice(scenario, returnPosition || homeBase()); return; }
  const blocked = battleBlocked(scenario);
  if (blocked) {
    state.hero = { ...(returnPosition || homeBase()) };
    renderMap(); saveGame(true); notify(blocked);
    return;
  }
  const army = armyFor(scenario);
  const garrison = garrisonFor(scenario);
  state.battle = CombatRules.create({
    scenario, army, enemies: garrison.troops, allies: alliesFor(scenario),
    hero: eightHero(scenario, isLieutenant() ? lieutenantCombat() : withCompanion({
      attack: effectiveHeroStat('attack'), defense: effectiveHeroStat('defense'),
      magic: state.heroMagic, power: effectiveHeroStat('power'), schools: { ...state.magicSchools },
      morale: heroMorale(), luck: heroLuck(),
      offense: skillRank('offense'), archery: skillRank('archery'), armorer: skillRank('armorer')
    })),
    foe: foeFor(scenario),
    ritual: ritualFor(scenario),
    seer: seerFor(scenario),
    returnPosition: returnPosition || homeBase()
  });
  const help = reinforcement(scenario);
  if (help) state.battle.reinforced = help;
  showScreen('battle');
  playScene(scenario);
  saveGame(true);
}
// Pronóstico: juega el combate muchas veces con las mismas reglas y resume cómo suele acabar.
let forecastCache = { key: '', value: null };
function forecast(scenario) {
  const army = armyFor(scenario);
  const garrison = garrisonFor(scenario);
  const hero = eightHero(scenario, isLieutenant() ? lieutenantCombat() : withCompanion({ attack: effectiveHeroStat('attack'), defense: effectiveHeroStat('defense'), magic: 0, power: 1, schools: {},
    offense: skillRank('offense'), archery: skillRank('archery'), armorer: skillRank('armorer') }));
  const foe = foeFor(scenario);
  const key = JSON.stringify([scenario, foe?.name, ritualFor(scenario), seerFor(scenario), army.map(u => [u.kind, u.count, u.morale, u.speed]), garrison.troops.map(t => t.count), hero]);
  if (forecastCache.key === key) return forecastCache.value;
  const size = troops => troops.reduce((sum, unit) => sum + unit.count, 0);
  let seed = 7;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let wins = 0, lost = 0;
  const games = 16;
  for (let i = 0; i < games && army.length; i++) {
    const battle = CombatRules.create({ scenario, army, enemies: garrison.troops, hero, foe, allies: alliesFor(scenario), ritual: ritualFor(scenario), seer: seerFor(scenario), returnPosition: { x: 0, y: 0 } });
    CombatRules.begin(battle);
    for (let turn = 0; turn < 900 && !battle.result; turn++) CombatRules.act(battle, CombatRules.aiAction(battle), rng);
    if (battle.result !== 'victory') continue;
    wins++;
    lost += 1 - size(battle.units.filter(u => u.side === 'player')) / size(army);
  }
  const rate = wins / games, loss = wins ? Math.round(lost / wins * 100) : 100;
  const [label, level] = rate < 0.3 ? ['Muy arriesgado', 'bad'] : rate < 0.85 || loss > 55 ? ['Parejo', 'even'] : ['Favorable', 'good'];
  const text = level === 'bad' ? `${label}: con este ejército lo normal es perder.` : `${label}: perderías cerca del ${loss}% de tus tropas.`;
  forecastCache = { key, value: { rate, loss, level, text } };
  return forecastCache.value;
}
function gainExperience(amount) {
  if (isLieutenant()) return;
  const stats = state.heroStats;
  stats.xp += amount;
  if (stats.xp >= stats.nextXp) {
    stats.xp -= stats.nextXp;
    stats.level += 1;
    stats.nextXp = Math.round(stats.nextXp * 1.5);
    stats.pendingChoice = true;
  }
}
function endBattle(result) {
  const b = state.battle;
  if (!b || b.settled) return;
  b.settled = true;
  b.result = result;
  if (typeof sfx === 'function' && (result === 'victory' || result === 'defeat')) sfx(result);
  b.auto = false;
  b.activeId = null;
  // Una lección no toca el ejército, la magia ni la experiencia.
  if (b.lesson) { b.summary = lessonSummary(b); saveGame(true); return; }
  const mends = !isLieutenant() && Object.values(state.equipment).includes('druid_staff');
  let mended = 0;
  const survivors = () => {
    // Los grupos divididos vuelven a juntarse por tipo de tropa.
    const total = {};
    const start = {};
    for (const unit of b.units) if (unit.side === 'player') {
      total[unit.kind] = (total[unit.kind] || 0) + unit.count;
      start[unit.kind] = (start[unit.kind] || 0) + unit.startCount;
    }
    if (mends) for (const kind in total) {
      const back = Math.floor((start[kind] - total[kind]) * DRUID_RECOVERY);
      total[kind] += back;
      mended += back;
    }
    returnGarrison(b, total);
    // En la catacumba luchan las tropas de los tres: no se le quedan a Mara.
    if (b.scenario !== 'captain') Object.assign(state.army, total);
  };
  if (result === 'victory') {
    const reward = isBeastFight(b.scenario) ? beastVictory(b) : rewards[b.scenario];
    if (state.chapter === 0) skirmishAfterBattle(b, result);
    warlordAfterBattle(b, result);
    if (b.scenario === 'raid') state.world.raid = null;
    else if (!isBeastFight(b.scenario) && !isWarlordFight(b.scenario)) state.flags[encounterFlags[b.scenario]] = true;
    revealSector(b.scenario);
    if (b.scenario === 'chief') state.clan.chief = null;
    if (state.chapter === 5) afterElfBattle(b.scenario);
    if (state.chapter === 7) afterSevenBattle(b.scenario);
    if (state.chapter === 8) afterEightBattle(b.scenario);
    if (hordeChapter() && !b.scenario.startsWith('wild') && !isWarlordFight(b.scenario) && !isBeastFight(b.scenario)) state.flags.pendingEnding = true;
    survivors();
    state.lastSafePosition = { ...state.hero };
    state.resources.gold += reward.gold;
    state.resources.essence += reward.essence || 0;
    gainExperience(b.scenario.startsWith('tower') || castleList().some(castle => castle.id === b.scenario) ? 200 : 120);
    b.summary = reward.text + (reward.item ? giveItem(reward.item) : '');
    if (castleList().some(castle => castle.id === b.scenario)) takeStronghold(b.scenario);
    if (state.chapter === 0 && skirmishWon()) state.flags.pendingEnding = true;
    if (b.scenario === 'council') crownMara();
    if (b.scenario === 'sorcerer' || b.scenario === 'hydroTower') state.flags.pendingEnding = true;
    if (b.scenario === 'towerTwo') { state.flags.chapterComplete = true; state.flags.pendingEnding = true; }
  } else {
    // Si caes, la guarnición que peleaba contigo cae contigo.
    if (b.reinforced && result === 'defeat') state.garrisons[b.reinforced.castle] = {};
    if (state.chapter === 0) skirmishAfterBattle(b, result);
    warlordAfterBattle(b, result);
    // Tras un choque, la Jefa se toma un respiro antes de volver a buscarte.
    if ((b.scenario === 'chief' || b.scenario === 'hunter') && state.clan.chief) state.clan.chief.rest = CHIEF_REST;
    const home = result === 'retreat' ? b.returnPosition : homeBase();
    if (result === 'retreat') survivors();
    else if (state.chapter >= 7) {
      if (b.scenario === 'captain') for (const kind of Object.keys(state.bench.army)) state.bench.army[kind] = 0;
      for (const kind of Object.keys(state.army)) state.army[kind] = 0;
      state.army[hordeChapter() || (state.chapter === 8 && eightCulture('home8') === 'orc') ? 'clanRaiders' : state.chapter === 8 || home.x < W / 2 ? 'spearmen' : 'elfScouts'] = 10;
      state.move = 0;
    }
    else if (!isLieutenant()) {
      // Perder cuesta el ejército entero; una escolta mínima evita quedar sin salida.
      for (const kind of Object.keys(state.army)) state.army[kind] = 0;
      // Sin castillo en el capítulo II no hay dónde reclutar: se reagrupa la expedición mínima.
      if (state.chapter === 2 && !state.flags.gateTaken) regroupExpedition();
      else if (state.chapter === 3) state.army.clanRaiders = 8;
      else if (elfChapter()) state.army.elfScouts = 10;
      else if (state.chapter === 0) { regroupSkirmish(); if (!takenStrongholds().length) loseSkirmish(); }
      else state.army.spearmen = 3;
      state.move = 0;
    }
    const fallen = result !== 'retreat' && isLieutenant() && state.chapter < 7;
    if (!fallen) state.hero = { ...home };
    state.selected = { ...home };
    if (!fallen) state.lastSafePosition = { ...home };
    if (fallen) loseLieutenant();
    b.summary = fallen ? `${LIEUTENANT.name} cae con sus tropas. Tendrás que contratar a otro. El enemigo sigue en su puesto.` : result === 'retreat'
      ? `${leaderName()} se retira. El enemigo sigue en su puesto y no hay recompensa. Te quedan ${state.move} movimientos.`
      : state.chapter >= 7 ? `${leaderName()} vuelve a su castillo con 10 soldados. El enemigo sigue en su puesto.`
      : state.chapter === 0 ? `${b.fallen ? `${b.fallen} cae en manos del enemigo. ` : ''}${takenStrongholds().length ? `${leaderName()} se reagrupa con una pequeña escolta.` : 'No te queda nada: has perdido la escaramuza.'}`
      : elfChapter() ? 'Mara regresa al Bastión del Anillo con 10 exploradores. El enemigo sigue en su puesto.'
      : state.chapter === 3 ? 'Mara regresa al campamento con 8 saqueadores. El enemigo sigue en su puesto.'
      : state.chapter !== 2 ? 'Mara regresa a Cantoalba con una escolta de 3 lanceros. El enemigo sigue en su puesto.'
        : state.flags.gateTaken ? 'Mara regresa a la Puerta de Adentro con 3 lanceros. El enemigo sigue en su puesto.'
          : 'Los rezagados vuelven a reunirse junto al paso. El enemigo sigue en su puesto.';
  }
  if (mended) b.summary += ` El bastón del druida recupera ${mended} de los caídos.`;
  renderResources();
  saveGame(true);
}
