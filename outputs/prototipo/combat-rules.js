// Reglas del combate táctico. No tocan la pantalla: reciben un combate (datos
// planos, guardables) y devuelven los sucesos que la interfaz debe mostrar.
(function (root) {
  const scenarios = {
    quarryBandits: { cols: 11, rows: 9, obstacles: ['5,2', '5,3', '4,6', '6,6'] },
    goldBandits: { cols: 11, rows: 9, obstacles: ['5,1', '4,4', '5,4', '6,7'] },
    orcScouts: { cols: 11, rows: 9, obstacles: ['4,1', '5,4', '5,5', '7,7'] },
    crystals: { cols: 13, rows: 9, obstacles: ['4,2', '5,2', '6,4', '8,6', '7,6', '8,1'] },
    // Torres: muralla vertical con una puerta; la segunda la tiene más estrecha.
    towerOne: { cols: 15, rows: 11, obstacles: ['10,0', '10,1', '10,2', '10,3', '10,7', '10,8', '10,9', '10,10'], gates: ['10,5', '10,4', '10,6'], turret: 8 },
    gate1: { cols: 15, rows: 11, obstacles: ['10,0', '10,1', '10,2', '10,3', '10,7', '10,8', '10,9', '10,10'], gates: ['10,5', '10,4', '10,6'], turret: 6 },
    corrals: { cols: 15, rows: 11, obstacles: ['7,1', '7,9', '8,5'] },
    forge: { cols: 15, rows: 11, obstacles: ['10,0', '10,1', '10,2', '10,3', '10,4', '10,6', '10,7', '10,8', '10,9', '10,10'], gates: ['10,5'], gateHp: 4, turret: 14 },
    council: { cols: 15, rows: 11, obstacles: ['10,0', '10,1', '10,2', '10,3', '10,5', '10,7', '10,8', '10,9', '10,10'], gates: ['10,4', '10,6'], gateHp: 3, turret: 16 },
    chief: { cols: 13, rows: 9, obstacles: ['6,2', '6,6'] },
    clanRoad1: { cols: 11, rows: 9, obstacles: ['5,2', '5,6'] },
    clanRoad2: { cols: 11, rows: 9, obstacles: ['4,4', '6,4'] },
    clanRoad3: { cols: 13, rows: 9, obstacles: ['6,2', '6,3', '6,6'] },
    clanRoad4: { cols: 13, rows: 9, obstacles: ['6,0', '6,1', '6,7', '6,8'] },
    // Santuario: tres piedras rituales que protegen al brujo.
    // Lección: muñecos y espíritus en el patio; no es una batalla de verdad.
    lesson: { cols: 11, rows: 9, obstacles: ['5,1', '5,7'] },
    roots: { cols: 15, rows: 11, obstacles: ['5,2', '5,8', '7,4', '7,6', '9,2', '9,5', '9,8'] },
    river: { cols: 15, rows: 11, obstacles: ['7,0', '7,1', '7,2', '7,4', '7,5', '7,6', '7,8', '7,9', '7,10'] },
    lookout: { cols: 15, rows: 11, obstacles: ['10,0', '10,1', '10,2', '10,3', '10,7', '10,8', '10,9', '10,10'], gates: ['10,5', '10,4', '10,6'], gateHp: 3, turret: 14 },
    hunter: { cols: 13, rows: 9, obstacles: ['6,2', '6,6'] },
    elfWatch1: { cols: 11, rows: 9, obstacles: ['5,2', '5,6'] },
    elfWatch2: { cols: 11, rows: 9, obstacles: ['4,4', '6,4'] },
    sorcerer: { cols: 15, rows: 11, obstacles: ['4,3', '4,7', '11,3', '11,7'], stones: ['7,1', '9,5', '7,9'] },
    // Capítulo VI. La torre y la puerta esconden espejismos.
    lakeBeacon: { cols: 13, rows: 9, obstacles: ['6,0', '6,1', '6,7', '6,8'] },
    sierraBeacon: { cols: 13, rows: 9, obstacles: ['6,3', '6,4', '6,5'] },
    mirrorGate: { cols: 15, rows: 11, obstacles: ['10,0', '10,1', '10,2', '10,3', '10,7', '10,8', '10,9', '10,10'], gates: ['10,5', '10,4', '10,6'], turret: 12 },
    hydroTower: { cols: 15, rows: 11, obstacles: ['10,0', '10,1', '10,2', '10,3', '10,7', '10,8', '10,9', '10,10'], gates: ['10,5', '10,4', '10,6'], gateHp: 3, turret: 18 },
    towerTwo: { cols: 15, rows: 11, obstacles: ['10,0', '10,1', '10,2', '10,3', '10,4', '10,7', '10,8', '10,9', '10,10'], gates: ['10,5', '10,6'], turret: 12 }
  };
  // Asedio: la puerta frena a los atacantes hasta romperla; mientras siga entera, los disparos valen la mitad.
  const WALL_COLUMN = 10, GATE_HP = 2;
  const gateStanding = (battle, x, y) => (battle.gates?.[`${x},${y}`] || 0) > 0;
  const breached = battle => !battle.gates || Object.values(battle.gates).some(hp => !hp);
  // Reglas de la magia, al estilo de Heroes 3:
  //  · daño y curación = base según la maestría + Potencia × factor;
  //  · los apoyos y maleficios duran más cuanta más Potencia;
  //  · con maestría avanzada cuestan 1 menos; con experta, muchos afectan a todo el bando.
  // La maestría es el nivel de la escuela del hechizo: elemental, o arcana (school «vital»).
  const spells = {
    spark: { name: 'Chispa arcana', symbol: '✧', cost: 3, school: 'elemental', family: 'elemental', branch: 'fuego', base: [10, 20, 30], step: 10, side: 'enemy' },
    heal: { name: 'Remiendo', symbol: '✚', cost: 3, school: 'vital', family: 'arcane', branch: 'blanca', base: [10, 20, 30], step: 10, side: 'player', cleanse: true, mass: true },
    haste: { name: 'Prisa', symbol: '➤', cost: 3, school: 'elemental', family: 'elemental', branch: 'aire', side: 'player', effect: true, mass: true },
    shield: { name: 'Escudo', symbol: '⛨', cost: 3, school: 'vital', family: 'arcane', branch: 'blanca', side: 'player', effect: true, mass: true },
    slow: { name: 'Lentitud', symbol: '⧖', cost: 3, school: 'vital', family: 'arcane', branch: 'negra', side: 'enemy', effect: true, mass: true },
    bless: { name: 'Bendición', symbol: '✺', cost: 3, school: 'vital', family: 'arcane', branch: 'blanca', side: 'player', effect: true, mass: true },
    curse: { name: 'Maldición', symbol: '☠', cost: 3, school: 'vital', family: 'arcane', branch: 'negra', side: 'enemy', effect: true, mass: true },
    bolt: { name: 'Rayo', symbol: '⚡', cost: 6, school: 'elemental', family: 'elemental', branch: 'aire', base: [25, 35, 55], step: 15, side: 'enemy' },
    quake: { name: 'Temblor', symbol: '⛰', cost: 5, school: 'elemental', family: 'elemental', branch: 'tierra', base: [5, 8, 13], step: 5, side: 'enemy', all: true },
    frost: { name: 'Escarcha', symbol: '❄', cost: 4, school: 'elemental', family: 'elemental', branch: 'agua', base: [8, 16, 24], step: 10, side: 'enemy', applies: 'slow' },
    drain: { name: 'Sangría', symbol: '♆', cost: 4, school: 'vital', family: 'arcane', branch: 'sangre', base: [8, 14, 22], step: 8, side: 'enemy', drain: true },
    ward: { name: 'Amparo', symbol: '⛊', cost: 5, school: 'vital', family: 'arcane', branch: 'blanca', side: 'player', effect: true, applies: 'shield', all: true },
    fireball: { name: 'Bola de fuego', symbol: '♨', cost: 7, school: 'elemental', family: 'elemental', branch: 'fuego', base: [8, 18, 32], step: 10, side: 'enemy', area: true },
    chain: { name: 'Rayo en cadena', symbol: '☈', cost: 9, school: 'elemental', family: 'elemental', branch: 'aire', base: [20, 35, 60], step: 15, side: 'enemy', chain: 4 },
    precision: { name: 'Puntería', symbol: '◎', cost: 3, school: 'elemental', family: 'elemental', branch: 'aire', side: 'player', effect: true, mass: true },
    bloodlust: { name: 'Furia', symbol: '⚔', cost: 3, school: 'elemental', family: 'elemental', branch: 'fuego', side: 'player', effect: true, mass: true },
    stoneskin: { name: 'Piel de piedra', symbol: '◈', cost: 3, school: 'elemental', family: 'elemental', branch: 'tierra', side: 'player', effect: true, mass: true },
    dispel: { name: 'Disipar', symbol: '✳', cost: 3, school: 'vital', side: 'player', cleanse: true, mass: true },
    blind: { name: 'Ceguera', symbol: '◉', cost: 6, school: 'vital', family: 'arcane', branch: 'negra', side: 'enemy', effect: true },
    raise: { name: 'Alzar caídos', symbol: '☥', cost: 9, school: 'vital', family: 'arcane', branch: 'blanca', base: [30, 60, 120], step: 25, side: 'player', revives: true },
    sorrow: { name: 'Pena', symbol: '☂', cost: 5, school: 'vital', family: 'arcane', branch: 'negra', side: 'enemy', effect: true, mass: true }
  };
  // Cuánto hace cada efecto con maestría básica, avanzada y experta.
  const BOONS = {
    haste: [3, 3, 5], slow: [3, 3, 5], shield: [0.3, 0.3, 0.45], precision: [3, 4, 6], bloodlust: [3, 4, 6],
    stoneskin: [3, 4, 6], sorrow: [2, 2, 3], blind: [0.5, 0.25, 0]
  };
  const NEGATIVE = ['slow', 'curse', 'blind'];
  const rankOf = (battle, id) => Math.max(1, Math.min(3, battle.hero.schools?.[spells[id].school] || 1));
  const spellCost = (id, rank = 1) => spells[id].cost - (rank >= 2 ? 1 : 0);
  const spellRounds = (power = 1) => 2 + Math.max(1, power);
  // Lo que pesa un efecto puesto sobre una tropa (0 si no lo tiene).
  const boon = (unit, name) => unit.effects?.[name] ? BOONS[name][(unit.ranks?.[name] || 1) - 1] : 0;
  const RANGE_LIMIT = 8;
  // Canalización: cada ronda con piedras encendidas suma una carga; a la tercera descarga sobre todos.
  const CHARGE_LIMIT = 3, SPELL_CYCLE = ['bolt', 'slow', 'bolt', 'curse'];
  const litStones = battle => Object.keys(battle.ritual?.stones || {}).filter(k => battle.ritual.stones[k]);
  const warded = (battle, unit) => Boolean(unit?.ritualist && litStones(battle).length);
  const dischargeShare = level => 0.08 + 0.03 * level;
  const boltDamage = level => 40 + 15 * level;
  const EFFECT_ROUNDS = 3, DEPLOY_COLUMNS = 2;

  const key = (x, y) => `${x},${y}`;
  const has = (unit, ability) => unit.abilities.includes(ability);
  const living = (battle, side) => battle.units.filter(u => u.count > 0 && (!side || u.side === side));
  const unitById = (battle, id) => battle.units.find(u => u.id === id);
  const unitAt = (battle, x, y) => living(battle).find(u => u.x === x && u.y === y);
  const enemiesOf = (battle, unit) => living(battle, unit.side === 'player' ? 'enemy' : 'player');
  const speedOf = unit => Math.max(1, unit.speed + boon(unit, 'haste') - boon(unit, 'slow'));
  // Bendición hace siempre el daño máximo; Maldición, el mínimo.
  const lowOf = unit => unit.effects?.bless ? unit.max : unit.min;
  const highOf = unit => unit.effects?.curse ? unit.min : unit.max;
  const totalHp = unit => unit.count > 0 ? (unit.count - 1) * unit.hp + unit.top : 0;

  function distance(a, b) {
    const q = p => p.x - (p.y - (p.y & 1)) / 2;
    const dq = q(a) - q(b), dr = a.y - b.y;
    return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
  }
  function neighbors(battle, x, y) {
    const deltas = y % 2 === 0
      ? [[-1, 0], [1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]]
      : [[-1, 0], [1, 0], [0, -1], [1, -1], [0, 1], [1, 1]];
    return deltas.map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
      .filter(p => p.x >= 0 && p.x < battle.cols && p.y >= 0 && p.y < battle.rows);
  }
  function blocked(battle, x, y, mover) {
    if (battle.obstacles.includes(key(x, y))) return true;
    // Los defensores cruzan su propia puerta.
    if (mover.side === 'player' && gateStanding(battle, x, y)) return true;
    const other = unitAt(battle, x, y);
    return Boolean(other && other !== mover);
  }

  // Casillas donde la unidad puede terminar su movimiento, con el camino a cada una.
  function reachable(battle, unit) {
    const start = { x: unit.x, y: unit.y, steps: 0, path: [{ x: unit.x, y: unit.y }] };
    const found = new Map([[key(unit.x, unit.y), start]]);
    if (has(unit, 'flying')) {
      for (let y = 0; y < battle.rows; y++) for (let x = 0; x < battle.cols; x++) {
        const steps = distance(unit, { x, y });
        if (steps && steps <= speedOf(unit) && !blocked(battle, x, y, unit) && !gateStanding(battle, x, y)) {
          found.set(key(x, y), { x, y, steps, path: [{ x: unit.x, y: unit.y }, { x, y }] });
        }
      }
      return found;
    }
    const queue = [start];
    while (queue.length) {
      const current = queue.shift();
      if (current.steps >= speedOf(unit)) continue;
      for (const next of neighbors(battle, current.x, current.y)) {
        const k = key(next.x, next.y);
        if (found.has(k) || blocked(battle, next.x, next.y, unit)) continue;
        const cell = { ...next, steps: current.steps + 1, path: [...current.path, next] };
        found.set(k, cell);
        queue.push(cell);
      }
    }
    // Nadie termina su movimiento dentro de una puerta cerrada.
    for (const k of found.keys()) if ((battle.gates?.[k] || 0) > 0 && k !== key(unit.x, unit.y)) found.delete(k);
    return found;
  }
  function meleeSpots(battle, unit, target, cells = reachable(battle, unit)) {
    return [...cells.values()].filter(cell => distance(cell, target) === 1);
  }
  function engaged(battle, unit) {
    return enemiesOf(battle, unit).some(enemy => distance(unit, enemy) === 1);
  }
  function canShoot(battle, unit) { return unit.shots > 0 && !engaged(battle, unit); }

  const orderOn = battle => { const order = battle.foe?.order; return Boolean(order && battle.round >= order.round && battle.round < order.round + order.rounds); };
  function attackOf(battle, unit) { return unit.attack + (unit.side === 'player' ? battle.hero.attack : battle.foe?.attack || 0); }
  function defenseOf(battle, unit) {
    const base = unit.defense + (unit.side === 'player' ? battle.hero.defense : (battle.foe?.defense || 0) + (orderOn(battle) ? battle.foe.order.defense : 0));
    return (unit.defending ? base + Math.max(1, Math.round(base * 0.2)) : base) + boon(unit, 'stoneskin');
  }
  // Moral y suerte: cada punto da 1 posibilidad entre 24. El enemigo solo tiene la moral de su jefe.
  // Las tropas del clan traen su propia moral, que puede ser negativa.
  const moraleOf = (battle, unit) => (unit.side === 'player' ? unit.morale ?? (battle.hero.morale || 0) : battle.foe?.morale || 0) - boon(unit, 'sorrow');
  const luckOf = (battle, unit) => unit.side === 'player' ? battle.hero.luck || 0 : 0;
  const chance = (points, rng) => points > 0 && rng() < points / 24;
  function modifier(battle, attacker, target, { ranged = false, steps = 0 } = {}) {
    const edge = attackOf(battle, attacker) + boon(attacker, ranged ? 'precision' : 'bloodlust') - defenseOf(battle, target);
    let value = edge >= 0 ? 1 + Math.min(3, edge * 0.05) : 1 - Math.min(0.7, -edge * 0.025);
    if (ranged && distance(attacker, target) > RANGE_LIMIT && !has(attacker, 'noRangePenalty')) value *= 0.5;
    if (!ranged && attacker.ranged) value *= 0.5;
    if (ranged && attacker.side === 'player' && battle.ritual?.smoke && battle.round <= 2) value *= 0.5;
    if (ranged && attacker.side === 'player' && !breached(battle) && attacker.x < WALL_COLUMN && target.x > WALL_COLUMN) value *= 0.5;
    if (!ranged && has(attacker, 'charge')) value *= 1 + steps * 0.05;
    value *= 1 - boon(target, 'shield');
    if (attacker.side === 'player') value *= 1 + 0.1 * ((ranged ? battle.hero.archery : battle.hero.offense) || 0);
    if (target.side === 'player') value *= 1 - 0.06 * (battle.hero.armorer || 0);
    return value;
  }
  const damageFrom = (perCreature, count, mod) => Math.max(1, Math.floor(perCreature * count * mod));
  function rollDamage(battle, attacker, target, options, rng) {
    const rolls = Math.min(attacker.count, 10);
    let sum = 0;
    const low = Math.min(lowOf(attacker), highOf(attacker)), high = Math.max(lowOf(attacker), highOf(attacker));
    for (let i = 0; i < rolls; i++) sum += low + Math.floor(rng() * (high - low + 1));
    return damageFrom(sum / rolls, attacker.count, modifier(battle, attacker, target, options));
  }
  function killsFor(target, damage) {
    const remaining = Math.max(0, totalHp(target) - damage);
    return target.count - Math.ceil(remaining / target.hp);
  }

  // Lo que se muestra antes de confirmar un ataque: rango de daño, bajas y respuesta.
  function estimate(battle, attacker, target, options = {}) {
    const mod = modifier(battle, attacker, target, options);
    const min = damageFrom(Math.min(lowOf(attacker), highOf(attacker)), attacker.count, mod);
    const max = damageFrom(Math.max(lowOf(attacker), highOf(attacker)), attacker.count, mod);
    const result = { min, max, killsMin: killsFor(target, min), killsMax: killsFor(target, max), retaliation: null };
    if (options.ranged || target.retaliated) return result;
    const answer = (damage, perCreature) => {
      const survivors = target.count - killsFor(target, damage);
      if (!survivors) return 0;
      const clone = { ...target, count: survivors };
      return damageFrom(clone[perCreature], survivors, modifier(battle, clone, attacker, {}));
    };
    const low = answer(max, 'min'), high = answer(min, 'max');
    if (high) result.retaliation = { min: low, max: high, killsMin: killsFor(attacker, low), killsMax: killsFor(attacker, high) };
    return result;
  }

  function damageUnit(unit, damage) {
    // Un espejismo no tiene vida: se deshace con el primer golpe y no deja bajas.
    if (unit.mirage) { unit.count = 0; unit.top = 0; return 0; }
    const before = unit.count;
    const remaining = Math.max(0, totalHp(unit) - damage);
    unit.count = Math.ceil(remaining / unit.hp);
    unit.top = unit.count ? remaining - (unit.count - 1) * unit.hp : 0;
    return before - unit.count;
  }
  function healable(unit) { return unit.startCount * unit.hp - totalHp(unit); }
  function healUnit(unit, amount) {
    const restored = Math.min(amount, healable(unit));
    const before = unit.count;
    const total = totalHp(unit) + restored;
    unit.count = Math.ceil(total / unit.hp);
    unit.top = total - (unit.count - 1) * unit.hp;
    return { restored, revived: unit.count - before };
  }
  function canTarget(battle, id, unit) {
    const spell = spells[id];
    if (!unit || unit.side !== spell.side) return false;
    const ailing = NEGATIVE.some(name => unit.effects?.[name]);
    // Solo Alzar caídos alcanza a una tropa ya caída, si su casilla sigue libre.
    if (!unit.count) return Boolean(spell.revives) && !unit.mirage && !unitAt(battle, unit.x, unit.y);
    if (spell.side === 'enemy' && unit.ritualist) return !spell.effect && !litStones(battle).length;
    if (spell.effect) return !unit.effects?.[spell.applies || id];
    if (spell.side === 'enemy') return true;
    if (id === 'dispel') return ailing;
    return healable(unit) > 0 || Boolean(spell.cleanse && ailing);
  }
  const fallenAt = (battle, x, y) => battle.units.find(u => !u.count && u.side === 'player' && u.x === x && u.y === y);
  function spellPower(id, rank, power = 1) {
    const spell = spells[id];
    return spell.base ? spell.base[Math.max(1, Math.min(3, rank || 1)) - 1] + Math.max(1, power) * spell.step : 0;
  }
  // A quién alcanza un hechizo apuntado a `target`.
  function spellTargets(battle, id, target) {
    const spell = spells[id];
    if (spell.all || (spell.mass && rankOf(battle, id) >= 3)) return battle.units.filter(u => u.side === spell.side && canTarget(battle, id, u));
    // La bola de fuego quema todo lo que haya alrededor, propio o ajeno.
    if (spell.area) return living(battle).filter(u => distance(u, target) <= 1 && !warded(battle, u));
    if (spell.chain) {
      const hit = [target];
      while (hit.length < spell.chain) {
        const from = hit.at(-1);
        const next = living(battle, spell.side).filter(u => !hit.includes(u) && !warded(battle, u)).sort((a, b) => distance(from, a) - distance(from, b))[0];
        if (!next) break;
        hit.push(next);
      }
      return hit;
    }
    return [target];
  }

  const compareTurn = (a, b) => (a.side === b.side ? a.order - b.order : a.side === 'player' ? -1 : 1);
  // Primero los que no han esperado (más rápidos antes); luego los que esperaron, al revés.
  function pending(units) {
    const fresh = units.filter(u => !u.waited).sort((a, b) => speedOf(b) - speedOf(a) || compareTurn(a, b));
    const later = units.filter(u => u.waited).sort((a, b) => speedOf(a) - speedOf(b) || compareTurn(a, b));
    return [...fresh, ...later];
  }
  function upcoming(battle, limit = 14) {
    const list = pending(living(battle).filter(u => !u.acted && !u.ritualist)).map(unit => ({ unit, round: battle.round }));
    const next = living(battle).filter(u => !u.ritualist).map(u => ({ ...u, waited: false }));
    for (let round = battle.round + 1; list.length < limit && next.length; round++) {
      list.push(...pending(next).map(u => ({ unit: unitById(battle, u.id), round })));
    }
    return list.slice(0, limit);
  }
  function hitGate(battle, k, amount, source, events) {
    battle.gates[k] = Math.max(0, battle.gates[k] - amount);
    note(battle, `${source} golpea la puerta${battle.gates[k] ? '.' : ': ¡brecha abierta!'}`);
    events.push({ type: 'gate', cell: k, hp: battle.gates[k] });
  }
  // Al empezar cada ronda dispara la catapulta de Mara y responde la torre.
  function siegeRound(battle, events) {
    if (!battle.gates) return;
    const gate = scenarios[battle.scenario].gates.find(k => battle.gates[k] > 0);
    if (gate) hitGate(battle, gate, 1, 'La catapulta', events);
    const target = living(battle, 'player').sort((a, b) => totalHp(b) - totalHp(a))[0];
    if (!target) return;
    const damage = Math.min(scenarios[battle.scenario].turret, totalHp(target));
    const kills = damageUnit(target, damage);
    note(battle, `La torre dispara a ${target.name}: ${damage} de daño${kills ? `, caen ${kills}` : ''}.`);
    events.push({ type: 'tower', targetId: target.id, damage, kills, count: target.count });
  }
  // El conjuro siguiente se decide y se anuncia antes, para que el jugador pueda responder.
  function announce(battle) {
    const ritual = battle.ritual, spell = SPELL_CYCLE[ritual.turn % SPELL_CYCLE.length];
    const size = unit => spell === 'slow' ? speedOf(unit) * 10000 + totalHp(unit) : totalHp(unit);
    const target = living(battle, 'player').sort((a, b) => size(b) - size(a))[0];
    ritual.next = target ? { spell, targetId: target.id } : null;
  }
  function raiseFallen(battle, events) {
    const ritual = battle.ritual;
    if (!ritual.raise) return;
    const lost = u => (u.startCount - u.count) / u.startCount;
    const fallen = battle.units.filter(u => u.side === 'enemy' && !u.ritualist && lost(u) >= 0.5).sort((a, b) => lost(b) - lost(a))[0];
    if (!fallen) return;
    if (!fallen.count && unitAt(battle, fallen.x, fallen.y)) {
      const free = neighbors(battle, fallen.x, fallen.y).find(p => !battle.obstacles.includes(key(p.x, p.y)) && !unitAt(battle, p.x, p.y));
      if (!free) return;
      Object.assign(fallen, free);
    }
    const { revived } = healUnit(fallen, Math.ceil(fallen.startCount / 2) * fallen.hp);
    ritual.raise = false;
    note(battle, `El Tótem de Hueso responde: se levantan ${revived} de ${fallen.name}.`);
    events.push({ type: 'spell', spell: 'heal', targetId: fallen.id, restored: revived * fallen.hp, revived, count: fallen.count });
  }
  function ritualRound(battle, events) {
    const ritual = battle.ritual;
    if (!ritual || !litStones(battle).length) return;
    raiseFallen(battle, events);
    ritual.charge += 1;
    if (ritual.charge >= CHARGE_LIMIT) {
      ritual.charge = 0;
      note(battle, '¡Canalización! La descarga golpea a todas tus tropas.');
      for (const unit of living(battle, 'player')) {
        const damage = Math.max(1, Math.round(totalHp(unit) * dischargeShare(ritual.level)));
        const kills = damageUnit(unit, damage);
        events.push({ type: 'spell', spell: 'bolt', targetId: unit.id, damage, kills, count: unit.count });
      }
    } else if (ritual.next) {
      let target = unitById(battle, ritual.next.targetId);
      if (!target?.count) target = living(battle, 'player')[0];
      const spell = ritual.next.spell;
      if (target && spell === 'bolt') {
        const damage = Math.min(boltDamage(ritual.level), totalHp(target));
        const kills = damageUnit(target, damage);
        note(battle, `El brujo lanza Rayo sobre ${target.name}: ${damage} de daño${kills ? `, caen ${kills}` : ''}.`);
        events.push({ type: 'spell', spell, targetId: target.id, damage, kills, count: target.count });
      } else if (target) {
        target.effects = { ...target.effects, [spell]: 2 };
        note(battle, `El brujo lanza ${spells[spell].name} sobre ${target.name}.`);
        events.push({ type: 'spell', spell, targetId: target.id, count: target.count });
      }
    }
    ritual.turn += 1;
    announce(battle);
  }
  // --- Hydro: espejismos y hechizos desde la torre ---
  const SEER_CYCLE = ['bolt', 'slow', 'curse'], SEER_BOLT = 90, STORM_SHARE = 0.22;
  const SPOTTERS = ['elfScouts', 'elfRangers'];
  const ghosts = battle => living(battle, 'enemy').filter(unit => unit.mirage && !unit.revealed);
  function reveal(battle, unit, events, how) {
    unit.revealed = true;
    note(battle, `${how} ${unit.name} (${unit.count}) es un espejismo.`);
    events.push({ type: 'reveal', targetId: unit.id });
  }
  // Los exploradores notan lo que no está cuando se ponen al lado.
  function spot(battle, events) {
    if (!battle.seer) return;
    for (const unit of ghosts(battle)) if (living(battle, 'player').some(own => SPOTTERS.includes(own.kind) && distance(own, unit) === 1)) reveal(battle, unit, events, 'Los exploradores no le encuentran rastro:');
  }
  // En la ronda 3, Hydro copia tus tres tropas más numerosas en vida.
  function copyTroops(battle, events) {
    const originals = living(battle, 'player').sort((a, b) => totalHp(b) - totalHp(a)).slice(0, 3);
    originals.forEach((unit, index) => {
      const free = [];
      for (let x = WALL_COLUMN - 2; x > DEPLOY_COLUMNS; x--) for (let y = 0; y < battle.rows; y++) if (!battle.obstacles.includes(key(x, y)) && !unitAt(battle, x, y)) free.push({ x, y });
      const cell = free[Math.floor(free.length * (index + 1) / 4)];
      if (!cell) return;
      const copy = { ...unit, ...cell, id: `enemy-m${index}-${unit.kind}`, order: 20 + index, side: 'enemy', mirage: true, revealed: false, abilities: [...unit.abilities], effects: {}, acted: true, waited: false, defending: false };
      delete copy.morale;
      battle.units.push(copy);
      events.push({ type: 'summon', targetId: copy.id });
    });
    note(battle, 'Hydro levanta reflejos de tus propias tropas.');
  }
  function seerAnnounce(battle) {
    const seer = battle.seer;
    if (!seer.casts) { seer.next = null; return; }
    const spell = SEER_CYCLE[seer.turn % SEER_CYCLE.length];
    const size = unit => spell === 'slow' ? speedOf(unit) * 10000 + totalHp(unit) : totalHp(unit);
    const target = living(battle, 'player').sort((a, b) => size(b) - size(a))[0];
    seer.next = target ? { spell, targetId: target.id } : null;
  }
  function seerRound(battle, events) {
    const seer = battle.seer;
    if (!seer) return;
    if (seer.copies && battle.round === 3) copyTroops(battle, events);
    if (seer.storm && battle.round === seer.storm - seer.warn) note(battle, `Hydro junta las manos: en la ronda ${seer.storm} caerá una tormenta sobre todas tus tropas.`);
    if (seer.storm && battle.round === seer.storm) {
      note(battle, '¡La tormenta de Hydro cae sobre todas tus tropas!');
      for (const unit of living(battle, 'player')) {
        const damage = Math.max(1, Math.round(totalHp(unit) * STORM_SHARE * (unit.defending ? 0.5 : 1)));
        const kills = damageUnit(unit, damage);
        events.push({ type: 'spell', spell: 'bolt', targetId: unit.id, damage, kills, count: unit.count });
      }
    } else if (seer.next && seer.casts) {
      let target = unitById(battle, seer.next.targetId);
      if (!target?.count) target = living(battle, 'player')[0];
      const spell = seer.next.spell;
      if (target && spell === 'bolt') {
        const damage = Math.min(SEER_BOLT, totalHp(target));
        const kills = damageUnit(target, damage);
        note(battle, `Hydro lanza Rayo sobre ${target.name}: ${damage} de daño${kills ? `, caen ${kills}` : ''}.`);
        events.push({ type: 'spell', spell, targetId: target.id, damage, kills, count: target.count });
      } else if (target) {
        target.effects = { ...target.effects, [spell]: 2 };
        note(battle, `Hydro lanza ${spells[spell].name} sobre ${target.name}.`);
        events.push({ type: 'spell', spell, targetId: target.id, count: target.count });
      }
      seer.casts -= 1;
      seer.turn += 1;
    }
    seerAnnounce(battle);
  }
  // Una tropa de Mara que termina su turno sobre una piedra la apaga.
  function snuff(battle, unit, events) {
    const k = key(unit.x, unit.y);
    if (unit.side !== 'player' || !unit.count || !battle.ritual?.stones[k]) return;
    battle.ritual.stones[k] = false;
    battle.ritual.charge = Math.max(0, battle.ritual.charge - 1);
    const left = litStones(battle).length;
    note(battle, left ? `${unit.name} apaga una piedra: un cautivo queda libre. Quedan ${left}.` : '¡Las tres piedras están apagadas! El brujo ha perdido la magia y puede ser alcanzado.');
    if (!left) battle.ritual.next = null;
    events.push({ type: 'stone', cell: k, left });
  }
  function startNextTurn(battle, events = []) {
    let queue = pending(living(battle).filter(u => !u.acted && !u.ritualist));
    if (!queue.length) {
      battle.round += 1;
      battle.spellUsed = false;
      for (const unit of battle.units) {
        unit.acted = false; unit.waited = false; unit.retaliated = false; unit.inspired = false; unit.checked = false;
        for (const name of Object.keys(unit.effects || {})) if (--unit.effects[name] <= 0) delete unit.effects[name];
      }
      siegeRound(battle, events);
      ritualRound(battle, events);
      seerRound(battle, events);
      if (battle.foe?.order?.round === battle.round) note(battle, `${battle.foe.name} ordena «${battle.foe.order.name}»: su defensa sube ${battle.foe.order.defense} durante ${battle.foe.order.rounds} rondas.`);
      if (checkResult(battle)) return;
      queue = pending(living(battle).filter(u => !u.ritualist));
    }
    // Una tropa cegada pierde su turno.
    if (queue[0]?.effects?.blind) {
      queue[0].acted = true;
      note(battle, `${queue[0].name} está cegada y no actúa.`);
      return startNextTurn(battle, events);
    }
    battle.activeId = queue[0]?.id || null;
    if (queue[0]) queue[0].defending = false;
  }
  function checkResult(battle) {
    // En el santuario basta con que caiga el brujo.
    const enemies = living(battle, 'enemy');
    if (enemies.every(u => u.mirage) || (battle.ritual && !enemies.some(u => u.ritualist))) battle.result = 'victory';
    else if (!living(battle, 'player').length) battle.result = 'defeat';
    if (battle.result) battle.activeId = null;
    return battle.result;
  }

  function create({ scenario, army, enemies, hero, foe = null, ritual = null, seer = null, allies = null, returnPosition }) {
    const config = scenarios[scenario] || scenarios.quarryBandits;
    const rowFor = (index, total) => Math.min(config.rows - 1, Math.floor((index + 0.5) * config.rows / total));
    const build = (side, list, x) => list.map((troop, index) => ({
      id: `${side}-${index}-${troop.kind}`, order: index, side, kind: troop.kind, name: troop.name,
      // Si no caben en una columna, los demás forman delante.
      x: troop.x ?? (index < config.rows ? x : x ? x - 1 : 1), y: troop.y ?? (list.length > config.rows ? index % config.rows : rowFor(index, list.length)), ...(troop.ritualist ? { ritualist: true } : {}), ...(troop.mirage ? { mirage: true } : {}),
      count: troop.count, startCount: troop.count, hp: troop.hp, top: troop.hp,
      attack: troop.attack, defense: troop.defense, min: troop.damage[0], max: troop.damage[1],
      speed: troop.speed, shots: troop.shots || 0, ranged: Boolean(troop.shots),
      abilities: [...(troop.abilities || [])], ...(troop.morale == null ? {} : { morale: troop.morale }),
      acted: false, waited: false, defending: false, retaliated: false, effects: {}
    }));
    // En un asedio los defensores forman detrás de la muralla.
    const enemyColumn = config.cols - 1;
    const battle = {
      version: 2, scenario, cols: config.cols, rows: config.rows, obstacles: [...config.obstacles],
      units: [...build('player', army, 0), ...build('enemy', enemies, enemyColumn)],
      hero: { ...hero }, round: 1, activeId: null, spellUsed: false, result: null, auto: false,
      returnPosition: { ...returnPosition }, log: [], phase: 'setup'
    };
    if (config.gates) battle.gates = Object.fromEntries(config.gates.map(k => [k, config.gateHp || GATE_HP]));
    if (foe) {
      battle.foe = { ...foe };
      for (const unit of battle.units) if (unit.side === 'enemy' && foe.fast?.includes(unit.kind)) unit.speed += foe.haste;
      for (const k in battle.gates || {}) battle.gates[k] += foe.gateHp || 0;
    }
    if (config.stones) {
      battle.ritual = {
        stones: Object.fromEntries(config.stones.map(k => [k, true])), charge: 0, turn: 0, next: null,
        level: ritual?.level || 1, raise: Boolean(ritual?.bone), smoke: Boolean(ritual?.smoke)
      };
      // Con el Tótem de Voz en pie, las tropas del clan dudan.
      if (ritual?.voice) for (const unit of battle.units) if (unit.side === 'player' && unit.morale != null) unit.morale = -1;
      announce(battle);
    }
    if (allies) battle.allies = { ...allies };
    if (seer) {
      battle.seer = { ...seer, turn: 0, next: null };
      seerAnnounce(battle);
    }
    checkResult(battle);
    return battle;
  }
  // Parte un grupo en dos durante la fase previa; al acabar el combate vuelven a juntarse.
  function split(battle, id) {
    const unit = unitById(battle, id);
    if (battle.phase !== 'setup' || unit?.side !== 'player' || unit.count < 2 || living(battle, 'player').length >= 8) return false;
    let spot = null;
    for (let x = 0; x < DEPLOY_COLUMNS && !spot; x++) for (let y = 0; y < battle.rows && !spot; y++) if (canDeploy(battle, x, y) && !unitAt(battle, x, y)) spot = { x, y };
    if (!spot) return false;
    const half = Math.floor(unit.count / 2), order = battle.units.filter(u => u.side === 'player').length;
    battle.units.push({ ...unit, ...spot, id: `player-${order}-${unit.kind}`, order, count: half, startCount: half, abilities: [...unit.abilities], effects: {} });
    unit.count -= half;
    unit.startCount = unit.count;
    return true;
  }

  // Fase previa: el jugador coloca sus tropas en las primeras columnas antes de empezar.
  function canDeploy(battle, x, y) {
    return x >= 0 && x < DEPLOY_COLUMNS && y >= 0 && y < battle.rows && !battle.obstacles.includes(key(x, y));
  }
  function deploy(battle, id, x, y) {
    const unit = unitById(battle, id);
    if (battle.phase !== 'setup' || unit?.side !== 'player' || !canDeploy(battle, x, y)) return false;
    const other = unitAt(battle, x, y);
    if (other && other !== unit) { other.x = unit.x; other.y = unit.y; }
    unit.x = x;
    unit.y = y;
    return true;
  }
  function begin(battle) {
    if (battle.phase !== 'setup' || battle.result) return false;
    battle.phase = 'fight';
    startNextTurn(battle);
    spot(battle, []);
    hesitate(battle, Math.random);
    return true;
  }

  function note(battle, text) {
    battle.log.unshift(text);
    battle.log.length = Math.min(battle.log.length, 12);
  }
  function strike(battle, attacker, target, options, rng, events) {
    if (attacker.mirage) {
      if (!attacker.revealed) reveal(battle, attacker, events, 'El golpe atraviesa el aire:');
      return;
    }
    if (target.mirage) {
      damageUnit(target, 1);
      note(battle, `${attacker.name} golpea ${target.name} y se deshace: era un espejismo.`);
      events.push({ type: 'vanish', targetId: target.id, attackerId: attacker.id });
      return;
    }
    const rolled = Math.max(1, Math.round(rollDamage(battle, attacker, target, options, rng) * (options.weaken ?? 1)));
    delete target.effects?.blind;
    const lucky = chance(luckOf(battle, attacker), rng);
    const damage = Math.min(lucky ? rolled * 2 : rolled, totalHp(target));
    const kills = damageUnit(target, damage);
    const tag = options.retaliation ? ' (contraataque)' : options.ranged ? ' (disparo)' : '';
    note(battle, `${lucky ? '¡Golpe de suerte! ' : ''}${attacker.name} → ${target.name}: ${damage} de daño${kills ? `, caen ${kills}` : ''}${tag}.`);
    events.push({ type: 'strike', attackerId: attacker.id, targetId: target.id, damage, kills,
      ranged: Boolean(options.ranged), retaliation: Boolean(options.retaliation), count: target.count });
  }

  function addEffect(battle, unit, name, rank) {
    unit.effects = { ...unit.effects, [name]: spellRounds(battle.hero.power) };
    unit.ranks = { ...unit.ranks, [name]: rank };
  }
  function cleanse(unit) { for (const name of NEGATIVE) delete unit.effects?.[name]; }
  function castOn(battle, id, target, power, events) {
    const spell = spells[id], rank = rankOf(battle, id);
    if (spell.effect) {
      addEffect(battle, target, spell.applies || id, rank);
      note(battle, `${spell.name} sobre ${target.name}.`);
      events.push({ type: 'spell', spell: id, targetId: target.id, count: target.count });
    } else if (id === 'dispel') {
      cleanse(target);
      note(battle, `${spell.name} libra a ${target.name} de los maleficios.`);
      events.push({ type: 'spell', spell: id, targetId: target.id, count: target.count });
    } else if (spell.base && (spell.side === 'enemy')) {
      const damage = Math.min(power, totalHp(target));
      if (target.mirage) {
        damageUnit(target, damage);
        note(battle, `${spell.name} atraviesa a ${target.name}: era un espejismo.`);
        events.push({ type: 'vanish', targetId: target.id });
        return;
      }
      const kills = damageUnit(target, damage);
      delete target.effects?.blind;
      note(battle, `${spell.name} alcanza a ${target.name}: ${damage} de daño${kills ? `, caen ${kills}` : ''}.`);
      events.push({ type: 'spell', spell: id, targetId: target.id, damage, kills, count: target.count });
      if (spell.applies && target.count) addEffect(battle, target, spell.applies, rank);
      // Sangría: lo que se arranca al enemigo cierra las heridas de la tropa más castigada.
      const hurt = spell.drain && living(battle, 'player').sort((a, b) => healable(b) - healable(a))[0];
      if (hurt && healable(hurt)) {
        const { restored, revived } = healUnit(hurt, damage);
        note(battle, `${spell.name} devuelve ${restored} de vida a ${hurt.name}.`);
        events.push({ type: 'spell', spell: 'heal', targetId: hurt.id, restored, revived, count: hurt.count });
      }
    } else {
      const fallen = !target.count;
      if (spell.cleanse) cleanse(target);
      const { restored, revived } = healUnit(target, power);
      // Quien se levanta vuelve a actuar en la ronda siguiente.
      if (fallen) Object.assign(target, { acted: true, effects: {} });
      note(battle, `${spell.name} restaura ${restored} de vida a ${target.name}${revived ? ` y levanta ${revived}` : ''}.`);
      events.push({ type: 'spell', spell: 'heal', targetId: target.id, restored, revived, count: target.count });
    }
  }

  // Aplica una orden de la unidad activa. Devuelve null si la orden no es válida.
  // Moral negativa: cada punto da 1 posibilidad entre 12 de perder el turno.
  function hesitate(battle, rng, events = []) {
    for (let unit = unitById(battle, battle.activeId); unit && !battle.result; unit = unitById(battle, battle.activeId)) {
      const morale = moraleOf(battle, unit);
      if (morale >= 0 || unit.checked) return;
      unit.checked = true;
      if (rng() >= -morale / 12) return;
      unit.acted = true;
      note(battle, `Moral baja: ${unit.name} no obedece y pierde el turno.`);
      startNextTurn(battle, events);
    }
  }
  function act(battle, action, rng = Math.random) {
    const events = perform(battle, action, rng);
    if (events) {
      spot(battle, events);
      hesitate(battle, rng, events);
    }
    return events;
  }
  function perform(battle, action, rng) {
    if (battle.result || battle.phase === 'setup') return null;
    const events = [];
    // Preguntar a los animales: una vez por combate y sin gastar el turno.
    if (action.type === 'animals') {
      const hidden = ghosts(battle);
      if (!battle.seer?.animals || !hidden.length || unitById(battle, battle.activeId)?.side !== 'player') return null;
      for (const unit of hidden.slice(0, battle.seer.animals)) reveal(battle, unit, events, 'Un pájaro se posa donde no debería poder:');
      battle.seer.animals = 0;
      return events;
    }
    // Las órdenes de los compañeros: una vez cada una, sin gastar el turno.
    if (action.type === 'ally') {
      if (!battle.allies?.[action.who] || unitById(battle, battle.activeId)?.side !== 'player') return null;
      if (action.who === 'fujur') {
        for (const unit of living(battle, 'player')) unit.effects.shield = EFFECT_ROUNDS + 1;
        note(battle, '«¡Aquí no pasa nadie!» Fujur sostiene la línea: tus tropas reciben menos daño.');
      } else {
        for (const unit of living(battle, 'enemy')) {
          damageUnit(unit, Math.ceil(totalHp(unit) * 0.2));
          if (unit.count) unit.effects.slow = EFFECT_ROUNDS;
        }
        note(battle, `${battle.allies.elf} suelta la lluvia del dosel: el enemigo sangra y avanza más despacio.`);
      }
      battle.allies[action.who] = false;
      checkResult(battle);
      return events;
    }
    if (action.type === 'spell') {
      const spell = spells[action.spell];
      const target = unitById(battle, action.targetId);
      const active = unitById(battle, battle.activeId);
      if (!spell || battle.spellUsed || active?.side !== 'player' || !target || !canTarget(battle, action.spell, target)) return null;
      const rank = rankOf(battle, action.spell), cost = spellCost(action.spell, rank);
      if (battle.hero.magic < cost) return null;
      const power = spellPower(action.spell, rank, battle.hero.power);
      battle.hero.magic -= cost;
      battle.spellUsed = true;
      // El rayo en cadena pierde la mitad de su fuerza en cada salto.
      spellTargets(battle, action.spell, target).forEach((unit, i) => castOn(battle, action.spell, unit, spell.chain ? Math.ceil(power / 2 ** i) : power, events));
      checkResult(battle);
      return events;
    }

    const unit = unitById(battle, battle.activeId);
    if (!unit) return null;
    const moveTo = cell => {
      if (!cell.steps) return;
      unit.x = cell.x;
      unit.y = cell.y;
      events.push({ type: 'move', id: unit.id, path: cell.path, flying: has(unit, 'flying') });
    };
    if (action.type === 'move') {
      const cell = reachable(battle, unit).get(key(action.x, action.y));
      if (!cell?.steps) return null;
      moveTo(cell);
      note(battle, `${unit.name} avanza.`);
    } else if (action.type === 'wait') {
      if (unit.waited) return null;
      unit.waited = true;
      note(battle, `${unit.name} espera.`);
      startNextTurn(battle, events);
      return events;
    } else if (action.type === 'breach') {
      const k = key(action.x, action.y), gate = { x: action.x, y: action.y };
      if (unit.side !== 'player' || !(battle.gates?.[k] > 0)) return null;
      if ((unit.kind === 'trebuchets' || has(unit, 'breaker')) && canShoot(battle, unit)) {
        unit.shots -= 1;
        hitGate(battle, k, GATE_HP, unit.name, events);
      } else {
        const cell = action.from && reachable(battle, unit).get(key(action.from.x, action.from.y));
        if (!cell || distance(cell, gate) !== 1) return null;
        moveTo(cell);
        hitGate(battle, k, has(unit, 'breaker') ? GATE_HP : 1, unit.name, events);
      }
    } else if (action.type === 'defend') {
      unit.defending = true;
      note(battle, `${unit.name} se defiende.`);
    } else if (action.type === 'shoot') {
      const target = unitById(battle, action.targetId);
      if (!target?.count || target.side === unit.side || warded(battle, target) || !canShoot(battle, unit)) return null;
      unit.shots -= 1;
      strike(battle, unit, target, { ranged: true }, rng, events);
    } else if (action.type === 'melee') {
      const target = unitById(battle, action.targetId);
      const cell = reachable(battle, unit).get(key(action.from.x, action.from.y));
      if (!target?.count || target.side === unit.side || warded(battle, target) || !cell || distance(cell, target) !== 1) return null;
      moveTo(cell);
      const blinded = target.effects?.blind ? boon(target, 'blind') : null;
      strike(battle, unit, target, { steps: cell.steps }, rng, events);
      if (target.count && !target.retaliated && !target.ritualist && blinded !== 0) {
        if (!has(target, 'unlimitedRetaliation')) target.retaliated = true;
        strike(battle, target, unit, { retaliation: true, weaken: blinded ?? 1 }, rng, events);
      }
    } else return null;

    snuff(battle, unit, events);
    unit.acted = true;
    if (!checkResult(battle)) {
      // Moral alta: la tropa que atacó o avanzó puede actuar otra vez, una vez por ronda.
      if (action.type !== 'defend' && unit.count && !unit.inspired && chance(moraleOf(battle, unit), rng)) {
        unit.inspired = true; unit.acted = false; unit.waited = false;
        note(battle, `Moral alta: ${unit.name} actúa otra vez.`);
      } else startNextTurn(battle, events);
    }
    return events;
  }

  function threat(unit) { return (unit.min + unit.max) / 2 * (1 + unit.attack * 0.05) * (unit.ranged ? 1.5 : 1); }
  const worth = (target, damage) => Math.min(damage, totalHp(target)) / target.hp * threat(target);

  // Decisión automática para la unidad activa (enemigos y combate automático).
  function aiAction(battle) {
    const unit = unitById(battle, battle.activeId);
    // En automático también se usan las órdenes de los compañeros.
    if (unit.side === 'player' && battle.allies?.elf) return { type: 'ally', who: 'elf' };
    if (unit.side === 'player' && battle.allies?.fujur && battle.round >= 2) return { type: 'ally', who: 'fujur' };
    // Nadie gasta un turno en un espejismo ya descubierto.
    const foes = enemiesOf(battle, unit).filter(foe => !warded(battle, foe) && !foe.revealed);
    const average = e => (e.min + e.max) / 2;
    const standing = unit.side === 'player' ? Object.keys(battle.gates || {}).filter(k => battle.gates[k] > 0).map(k => k.split(',').map(Number)) : [];
    if ((unit.kind === 'trebuchets' || has(unit, 'breaker')) && canShoot(battle, unit) && standing.length && !breached(battle)) return { type: 'breach', x: standing[0][0], y: standing[0][1] };
    // En el santuario, las tropas de cuerpo a cuerpo van primero a por las piedras.
    const stones = unit.side === 'player' ? litStones(battle).map(k => k.split(',').map(Number)).map(([x, y]) => ({ x, y })) : [];
    if (stones.length && !canShoot(battle, unit)) {
      const cells = reachable(battle, unit);
      const here = stones.map(stone => cells.get(key(stone.x, stone.y))).filter(cell => cell?.steps).sort((a, b) => a.steps - b.steps)[0];
      if (here) return { type: 'move', x: here.x, y: here.y };
    }
    if (canShoot(battle, unit) && foes.length) {
      const target = foes.map(foe => ({ foe, score: worth(foe, average(estimate(battle, unit, foe, { ranged: true }))) }))
        .sort((a, b) => b.score - a.score)[0].foe;
      return { type: 'shoot', targetId: target.id };
    }
    const cells = reachable(battle, unit);
    const attacks = [];
    for (const foe of foes) {
      for (const cell of meleeSpots(battle, unit, foe, cells)) {
        const preview = estimate(battle, unit, foe, { steps: cell.steps });
        const cost = preview.retaliation ? worth(unit, average(preview.retaliation)) : 0;
        attacks.push({ foe, cell, score: worth(foe, average(preview)) - cost * 0.5 - cell.steps * 0.01 });
      }
    }
    if (attacks.length) {
      const best = attacks.sort((a, b) => b.score - a.score)[0];
      return { type: 'melee', targetId: best.foe.id, from: { x: best.cell.x, y: best.cell.y } };
    }
    // Nadie al alcance: recorre el camino más corto hacia un enemigo, rodeando obstáculos.
    const away = new Map();
    const queue = [];
    for (const foe of stones.length ? stones : foes) { away.set(key(foe.x, foe.y), 0); queue.push(foe); }
    while (queue.length) {
      const current = queue.shift();
      const steps = away.get(key(current.x, current.y)) + 1;
      for (const next of neighbors(battle, current.x, current.y)) {
        const k = key(next.x, next.y);
        if (away.has(k) || battle.obstacles.includes(k)) continue;
        away.set(k, steps);
        queue.push(next);
      }
    }
    // Ante una puerta cerrada, derribarla.
    if (!breached(battle)) for (const [x, y] of standing) {
      const spot = [...cells.values()].filter(cell => distance(cell, { x, y }) === 1).sort((a, b) => a.steps - b.steps)[0];
      if (spot) return { type: 'breach', x, y, from: { x: spot.x, y: spot.y } };
    }
    const scoreOf = cell => away.get(key(cell.x, cell.y)) ?? Infinity;
    const goal = [...cells.values()].sort((a, b) => scoreOf(a) - scoreOf(b) || a.steps - b.steps)[0];
    return goal?.steps && scoreOf(goal) < scoreOf(unit) ? { type: 'move', x: goal.x, y: goal.y } : { type: 'defend' };
  }

  const api = {
    scenarios, spells, key, moraleOf, luckOf, distance, neighbors, living, unitById, unitAt, totalHp, reachable,
    meleeSpots, fallenAt, spellCost, spellRounds, spellTargets, rankOf, boon, BOONS, engaged, litStones, warded, CHARGE_LIMIT, dischargeShare, boltDamage, canShoot, canTarget, canDeploy, deploy, begin, orderOn, speedOf, attackOf, defenseOf, estimate, healable, spellPower, upcoming,
    create, addScenario: (id, base) => { scenarios[id] = scenarios[base]; }, ghosts, split, breached, act, aiAction, RANGE_LIMIT, EFFECT_ROUNDS
  };
  root.CombatRules = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
