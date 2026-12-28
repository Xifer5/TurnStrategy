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
  towerOne: factionEncounter('orc', [['bonebreakers', 12], ['warArchers', 15], ['raiders', 21]]),
  towerTwo: factionEncounter('orc', [['bonebreakers', 19], ['warArchers', 22], ['boarRiders', 8], ['raiders', 29]])
};
const rewards = {
  quarryBandits: { item: 'road_boots', gold: 100, text: 'Los saqueadores abandonan la cantera. Ganas 100 de oro; la aldea querrá saberlo.' },
  goldBandits: { gold: 200, text: 'La mina queda libre. Ganas 200 de oro y ya puedes reclamarla.' },
  crystals: { item: 'blue_stone', gold: 80, essence: 1, text: 'Los custodios se apagan. Ganas 80 de oro y 1 de esencia.' },
  orcScouts: { item: 'scout_gloves', gold: 130, text: 'La avanzada orca abandona los accesos. Ganas 130 de oro.' },
  towerOne: { item: 'tower_blade', gold: 250, text: 'La torre de la entrada es tuya. El paso sigue cerrado mientras resista la segunda.' },
  towerTwo: { gold: 400, text: 'La torre de la salida cae. El paso hacia territorio orco está abierto.' }
};

function startBattle(scenario, returnPosition = state.lastSafePosition) {
  const army = humanFactionData.units.filter(unit => (state.army[unit.id] || 0) > 0)
    .map(unit => ({ ...unit.battle, kind: unit.id, name: unit.name, count: state.army[unit.id] }));
  const garrison = enemyGarrisons[scenario];
  state.battle = CombatRules.create({
    scenario, army, enemies: garrison.troops,
    hero: {
      attack: effectiveHeroStat('attack'), defense: effectiveHeroStat('defense'),
      magic: state.heroMagic, power: effectiveHeroStat('power'), schools: { ...state.magicSchools },
      morale: state.flags.bastionReady ? 1 : 0, luck: state.flags.villageHelped ? 1 : 0
    },
    returnPosition: returnPosition || { x: 2, y: 4 }
  });
  showScreen('battle');
  saveGame(true);
}
function gainExperience(amount) {
  const stats = state.heroStats;
  stats.xp += amount;
  if (stats.xp >= stats.nextXp) {
    stats.xp -= stats.nextXp;
    stats.level += 1;
    stats.nextXp = Math.round(stats.nextXp * 1.5);
    stats.pendingChoice = true;
  }
}
function openLevelUp() {
  if (state.heroStats.pendingChoice) {
    document.querySelector('#level-up-modal').hidden = false;
    document.querySelector('[data-upgrade="elemental"]').disabled = state.magicSchools.elemental >= 3;
  }
}
document.querySelectorAll('.level-options button').forEach(button => button.addEventListener('click', () => {
  if (!state.heroStats.pendingChoice) return;
  if (button.dataset.upgrade === 'attack') state.heroStats.attack += 1;
  if (button.dataset.upgrade === 'defense') state.heroStats.defense += 1;
  if (button.dataset.upgrade === 'power') state.heroStats.power += 1;
  if (button.dataset.upgrade === 'knowledge') state.heroStats.knowledge += 1;
  if (button.dataset.upgrade === 'elemental') state.magicSchools.elemental = Math.min(3, state.magicSchools.elemental + 1);
  state.heroStats.pendingChoice = false;
  document.querySelector('#level-up-modal').hidden = true;
  renderMap(); saveGame(true); notify(`Mejora aplicada: +1 ${{ attack: 'Ataque', defense: 'Defensa', power: 'Potencia', knowledge: 'Sabiduría', elemental: 'Maestría elemental' }[button.dataset.upgrade]}.`);
}));
function endBattle(result) {
  const b = state.battle;
  if (!b || b.settled) return;
  b.settled = true;
  b.result = result;
  b.auto = false;
  b.activeId = null;
  const survivors = () => {
    for (const unit of b.units) if (unit.side === 'player') state.army[unit.kind] = unit.count;
  };
  if (result === 'victory') {
    const reward = rewards[b.scenario];
    state.flags[encounterFlags[b.scenario]] = true;
    survivors();
    state.lastSafePosition = { ...state.hero };
    state.resources.gold += reward.gold;
    state.resources.essence += reward.essence || 0;
    gainExperience(b.scenario.startsWith('tower') ? 200 : 120);
    b.summary = reward.text + (reward.item ? giveItem(reward.item) : '');
    if (b.scenario === 'towerTwo') { state.flags.chapterComplete = true; state.flags.pendingEnding = true; }
  } else {
    const home = result === 'retreat' ? b.returnPosition : { x: 2, y: 4 };
    if (result === 'retreat') survivors();
    else {
      // Perder cuesta el ejército entero; una escolta mínima evita quedar sin salida.
      for (const kind of Object.keys(state.army)) state.army[kind] = 0;
      state.army.spearmen = 3;
      state.move = 0;
    }
    state.hero = { ...home };
    state.selected = { ...home };
    state.lastSafePosition = { ...home };
    b.summary = result === 'retreat'
      ? `Mara se retira. El enemigo sigue en su puesto y no hay recompensa. Te quedan ${state.move} movimientos.`
      : 'Mara regresa a Cantoalba con una escolta de 3 lanceros. El enemigo sigue en su puesto.';
  }
  renderResources();
  saveGame(true);
}
