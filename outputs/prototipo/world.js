// El mundo entre un día y otro: guarniciones que crecen, incursiones orcas,
// cofres, montones de recursos y el resumen del amanecer.
const WEEKLY_GROWTH = 0.07, GROWTH_CAP = 0.35;
const RAID_EVERY = 14, RAID_FIRST_DAY = 15, RAID_SPEED = 4, RAID_START = { x: 18, y: 8 };
const RESOURCE_NAMES = { gold: 'oro', wood: 'madera', stone: 'piedra', essence: 'esencia' };

// Guarnición actual: la base más el crecimiento acumulado mientras siga en pie.
function garrisonFor(scenario) {
  const warlord = warlordGarrison(scenario);
  if (warlord) return warlord;
  const fielded = skirmishGarrison(scenario);
  if (fielded) return { ...fielded, troops: reinforced(fielded.troops) };
  if (isBeastFight(scenario)) return { ...beastGarrison(scenario), troops: reinforced(beastGarrison(scenario).troops) };
  if (scenario === 'raid') {
    const troops = state.world.raid?.troops || [];
    return { avatar: troops[0]?.kind || 'raiders', troops: reinforced(troops) };
  }
  const base = enemyGarrisons[scenario];
  return { avatar: base.avatar, troops: reinforced(sixGarrison(scenario, base.troops).map(troop => ({ ...troop, count: Math.round(troop.count * (1 + state.world.growth) * elfGarrisonFactor(scenario)) }))) };
}

function raidTroops(number) {
  // Cada incursión llega un poco más fuerte.
  const scale = 1 + Math.min(1, number * 0.25);
  return factionEncounter('orc', [['raiders', Math.round(9 * scale)], ['warArchers', Math.round(5 * scale)], ['boarRiders', Math.round(2 * scale)]]).troops;
}
function raidTarget(from) {
  const sites = [...state.ownedSites].map(id => { const [x, y] = id.split(',').map(Number); return { id, x, y }; });
  sites.sort((a, b) => Math.abs(a.x - from.x) + Math.abs(a.y - from.y) - Math.abs(b.x - from.x) - Math.abs(b.y - from.y));
  return sites[0] || (state.chapter === 8 ? { id: '6,24', x: 6, y: 24 } : { id: '2,4', x: 2, y: 4 });
}
// Camino de la incursión: cruza niebla, pero no agua ni montaña.
function raidPath(from, to) {
  const queue = [{ ...from, path: [] }], seen = new Set([key(from.x, from.y)]);
  while (queue.length) {
    const current = queue.shift();
    if (current.x === to.x && current.y === to.y) return current.path;
    for (const [dx, dy] of [[-1,0],[0,-1],[0,1],[1,0]]) {
      const x = current.x + dx, y = current.y + dy, id = key(x, y);
      if (x < 0 || y < 0 || x >= W || y >= H || seen.has(id) || ['water', 'mountain'].includes(terrainAt(x, y))) continue;
      seen.add(id);
      queue.push({ x, y, path: [...current.path, { x, y }] });
    }
  }
  return [];
}
function raidLocation() {
  const name = state.chapter === 8 ? 'Partida enemiga' : 'Incursión orca';
  return { name, type: 'raid', guard: 'raid', description: `Una ${name.toLowerCase()} avanza hacia tus tierras. Córtale el paso antes de que llegue.` };
}

// Sin Mara presente, la guarnición defiende sola con la muralla de su lado.
function defendCastle() {
  const army = humanFactionData.units.filter(unit => state.garrisons.cantoalba[unit.id] > 0)
    .map(unit => ({ ...unit.battle, kind: unit.id, name: unit.name, count: state.garrisons.cantoalba[unit.id] }));
  if (!army.length) return false;
  const wall = chainBonus();
  const battle = CombatRules.create({ scenario: 'raid', army, enemies: garrisonFor('raid').troops,
    hero: { attack: 0, defense: wall, magic: 0, power: 1, schools: {} }, returnPosition: { x: 2, y: 4 } });
  CombatRules.begin(battle);
  for (let turn = 0; turn < 600 && !battle.result; turn++) CombatRules.act(battle, CombatRules.aiAction(battle));
  const survivors = {};
  for (const unit of battle.units) if (unit.side === 'player' && unit.count) survivors[unit.kind] = unit.count;
  state.garrisons.cantoalba = survivors;
  return battle.result === 'victory';
}
function chainBonus() {
  return ['fort', 'citadel', 'stoneCastle', 'royalKeep'].filter(id => state.buildings.has(id)).length * 2;
}

function moveRaid(events) {
  const raid = state.world.raid;
  if (!raid) return;
  raid.target = raidTarget(raid);
  const path = raidPath(raid, raid.target);
  const mark = trackEnemy(raid, 'raid');
  for (const step of path.slice(0, RAID_SPEED)) {
    raid.x = step.x; raid.y = step.y;
    mark();
    if (step.x === state.hero.x && step.y === state.hero.y) { events.fight = true; break; }
  }
  state.revealed.add(key(raid.x, raid.y));
  if (events.fight) { events.lines.push(`¡La partida ${state.chapter === 8 ? 'enemiga' : 'orca'} alcanza a ${leaderName()}!`); return; }
  if (raid.x !== raid.target.x || raid.y !== raid.target.y) {
    const days = Math.max(1, Math.ceil((path.length - RAID_SPEED) / RAID_SPEED));
    events.lines.push(`Una partida ${state.chapter === 8 ? 'enemiga' : 'orca'} avanza hacia ${locations[raid.target.id].name}: llegará en ${days} ${days === 1 ? 'día' : 'días'}.`);
    return;
  }
  const place = locations[raid.target.id].name;
  if (state.chapter === 8 && !state.ownedSites.has(raid.target.id) && benchAt(raid.target.id)) {
    events.lines.push(`${benchName()} guarnece ${place}: la partida se retira sin botín.`);
  } else if (state.chapter === 8 && !state.ownedSites.has(raid.target.id)) {
    const lost = Math.floor(state.resources.gold * 0.15);
    state.resources.gold -= lost;
    events.lines.push(`Las murallas aguantan, pero la partida quema los almacenes de fuera: pierdes ${lost} de oro.`);
  } else if (raid.target.id === '2,4') {
    if (defendCastle()) events.lines.push('La guarnición de Cantoalba rechazó la incursión.');
    else {
      const lost = Math.floor(state.resources.gold * 0.3);
      state.resources.gold -= lost;
      events.lines.push(`La incursión saquea Cantoalba: pierdes ${lost} de oro y la guarnición.`);
    }
  } else {
    state.ownedSites.delete(raid.target.id);
    state.world.lostSites.push(raid.target.id);
    events.lines.push(`La incursión arrasa ${place}: deja de producir hasta que vuelvas a reclamarla.`);
  }
  state.world.raid = null;
}
function spawnRaid(events) {
  if (state.chapter !== 1 || state.world.raid || state.flags.towerOneTaken || state.day < RAID_FIRST_DAY || (state.day - RAID_FIRST_DAY) % RAID_EVERY) return;
  const number = (state.day - RAID_FIRST_DAY) / RAID_EVERY;
  state.world.raid = { ...RAID_START, troops: raidTroops(number) };
  state.revealed.add(key(RAID_START.x, RAID_START.y));
  events.lines.push('Los vigías avisan: una partida orca ha salido del paso.');
}

function endDay() {
  if (state.battle && !state.battle.result) return;
  if (state.flags.warlordDefeat) { openWarlordDefeat(); return; }
  if (state.chapter === 0 && state.skirmish.over) { openSkirmishDefeat(); return; }
  if (!state.asleep && canStillMove() && !window.confirm(`A ${leaderName()} le quedan ${state.move} movimientos. ¿Terminar el día?`)) return;
  if (state.bench && !state.bench.asleep && state.bench.move > 0 && !window.confirm(`A ${benchName()} le quedan ${state.bench.move} movimientos. ¿Terminar el día?`)) return;
  const production = siteProduction();
  const sources = [`${state.chapter === 0 ? 'Tus castillos' : state.chapter >= 7 ? 'Castillos aliados' : elfChapter() ? 'Castillos élficos' : clanChapter() ? 'Castillos de los clanes' : state.chapter === 4 ? 'Ciudadela' : 'Cantoalba'}: +${castleIncome()} oro`, ...[...state.ownedSites].map(id => {
    const site = resourceSites[locations[id]?.type];
    return site ? `${locations[id].name}: +${site.daily} ${site.label}` : null;
  }).filter(Boolean), ...(skillRank('estates') ? [`Mercader (${leaderName()}): +${skillRank('estates') * 50} oro`] : [])];
  const previousWeek = Math.floor((state.day - 1) / 7), previousGrowth = difficultyGrowth();
  state.day += 1;
  state.move = maxMove();
  if (state.bench) state.bench.move = moveLimit(!isLieutenant(), state.bench.equipment);
  for (const [resource, amount] of Object.entries(production)) state.resources[resource] += amount;
  const newWeek = Math.floor((state.day - 1) / 7) > previousWeek;
  const events = { lines: [], fight: false };
  enemyTrails = [];
  if (newWeek) {
    const before = { ...state.recruitStock };
    // Cantoalba es el castillo de los capítulos I y IV.
    const cantoalba = state.chapter === 1 || state.chapter === 4;
    if (cantoalba) replenishRecruitStock();
    else if (clanChapter() && growClanStock()) events.lines.push(elfChapter() || state.chapter === 0 || state.chapter >= 7 ? 'Llegan reclutas nuevos a tus castillos.' : 'Los clanes envían nuevos reclutas a tus castillos.');
    const recruits = recruitData.filter(unit => state.recruitStock[unit.id] > (before[unit.id] || 0))
      .map(unit => `+${state.recruitStock[unit.id] - (before[unit.id] || 0)} ${unit.name.toLowerCase()}`);
    if (cantoalba) events.lines.push(`Nueva semana. Reclutas disponibles: ${recruits.join(', ')}.`);
    if (state.chapter < 4 && state.world.growth < GROWTH_CAP) {
      state.world.growth = Math.min(GROWTH_CAP, state.world.growth + WEEKLY_GROWTH);
      events.lines.push(`Las guarniciones ${state.chapter === 0 ? 'enemigas' : 'orcas'} reciben refuerzos (+${Math.round(state.world.growth * 100)}% sobre el inicio).`);
    }
  }
  if (difficultyGrowth() > previousGrowth) events.lines.push(`${difficulty().name}: los enemigos reciben refuerzos (+${Math.round(difficultyGrowth() * 100)}% sobre lo normal).`);
  state.heroMagic = Math.min(maxMagic(), state.heroMagic + 2);
  moveRaid(events);
  moveChief(events);
  moveWarlords(events);
  if (state.chapter === 3 && ritualLevel() > 1 && (state.day - state.clan.ch3Day) % 7 === 0 && state.day - state.clan.ch3Day <= 14) events.lines.push(`El ritual avanza: nivel ${ritualLevel()} de 3.`);
  spawnRaid(events);
  revealAround(state.hero.x, state.hero.y);
  renderMap(); saveGame(true);
  if (newWeek && typeof autosaveWeek === 'function') autosaveWeek();
  const report = () => {
    maybeIncident();
    showDayReport(newWeek, [...sources, ...events.lines], events.fight, events.chief, events.warlord);
  };
  if (!playEnemyWalk(report)) report();
}
function showDayReport(newWeek, lines, fight, chief, warlord) {
  const dialog = document.querySelector('#day-report');
  document.querySelector('#day-report-title').textContent = newWeek ? `Semana ${Math.floor((state.day - 1) / 7) + 1}` : `Día ${state.day}`;
  document.querySelector('#day-report-list').replaceChildren(...lines.map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
  dialog.dataset.fight = String(fight);
  dialog.dataset.chief = String(Boolean(chief));
  dialog.dataset.warlord = warlord || '';
  if (typeof sfx === 'function') sfx(newWeek ? 'week' : 'day');
  dialog.showModal();
}
document.querySelector('#day-report').addEventListener('close', event => {
  if (state.flags.warlordDefeat) { openWarlordDefeat(); return; }
  const warlord = event.target.dataset.warlord;
  if (warlord) { event.target.dataset.warlord = ''; startBattle(warlord, state.lastSafePosition); return; }
  if (state.chapter === 0) {
    if (state.skirmish.over) openSkirmishDefeat();
    else if (event.target.dataset.chief === 'true') { event.target.dataset.chief = 'false'; startBattle('rival', state.lastSafePosition); }
    return;
  }
  if (event.target.dataset.chief === 'true' && state.clan?.chief) { event.target.dataset.chief = 'false'; startBattle('chief', state.lastSafePosition); return; }
  if (event.target.dataset.fight === 'true' && state.world.raid) startBattle('raid', state.lastSafePosition);
});
document.querySelector('#end-day').addEventListener('click', endDay);

// --- Cofres y montones: se recogen al pisarlos ---
function collect(loc, id) {
  if (state.gathered.has(id)) return false;
  if (loc.type === 'pile') {
    state.gathered.add(id);
    state.resources[loc.resource] += loc.amount;
    notify(`Recoges ${loc.amount} de ${RESOURCE_NAMES[loc.resource]}.`);
    if (typeof sfx === 'function') sfx('coin');
    return true;
  }
  if (loc.type === 'chest') { openChest(loc, id); return true; }
  return false;
}
function openChest(loc, id) {
  const dialog = document.querySelector('#chest-dialog');
  dialog.dataset.id = id;
  document.querySelector('#chest-gold').textContent = `${loc.gold} de oro`;
  const xp = Math.round(loc.gold / 5), stats = state.heroStats, total = stats.xp + xp;
  document.querySelector('#chest-xp').textContent = `${xp} de experiencia`;
  document.querySelector('#chest-gold-after').textContent = `Tu oro: ${state.resources.gold} → ${state.resources.gold + loc.gold}`;
  // Solo Mara gana experiencia: hay que decirlo antes de elegir.
  document.querySelector('#chest-xp-after').textContent = isLieutenant() ? 'Solo Mara gana experiencia.'
    : total >= stats.nextXp ? `¡Mara sube al nivel ${stats.level + 1}!` : `Mara: ${stats.xp} → ${total} de ${stats.nextXp}`;
  document.querySelector('#chest-xp-bar').style.width = `${isLieutenant() ? 0 : Math.min(100, total / stats.nextXp * 100)}%`;
  dialog.showModal();
}
for (const button of document.querySelectorAll('[data-chest]')) button.addEventListener('click', () => {
  const dialog = document.querySelector('#chest-dialog'), id = dialog.dataset.id, loc = locations[id];
  if (state.gathered.has(id)) return dialog.close();
  state.gathered.add(id);
  if (button.dataset.chest === 'gold') state.resources.gold += loc.gold;
  else gainExperience(Math.round(loc.gold / 5));
  dialog.close();
  if (typeof sfx === 'function') sfx('coin');
  renderMap(); saveGame(true); openLevelUp();
});
