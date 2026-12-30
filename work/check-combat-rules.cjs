// Pruebas de las reglas de combate: node work/check-combat-rules.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const prototype = path.join(__dirname, '..', 'outputs', 'prototipo');
const Rules = require(path.join(prototype, 'combat-rules.js'));

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(prototype, 'faction-data.js'), 'utf8'), context);
const content = context.window.STRATEGY_CONTENT;
const game = fs.readFileSync(path.join(prototype, 'encounters.js'), 'utf8');
const human = id => content.factions.human.units.find(unit => unit.id === id);
const troop = (id, count) => ({ ...human(id).battle, kind: id, name: human(id).name, count });
const start = game.indexOf('function factionEncounter(');
const end = game.indexOf('const rewards = {');
const garrisons = vm.runInNewContext(`${game.slice(start, end)}; enemyGarrisons`, { contentData: content });

const hero = { attack: 2, defense: 2, magic: 6, schools: { elemental: 1, vital: 1 } };
const setup = (army, enemies, scenario = 'quarryBandits') => Rules.create({ scenario, army, enemies, hero: { ...hero }, returnPosition: { x: 0, y: 0 } });
const make = (...args) => { const battle = setup(...args); Rules.begin(battle); return battle; };
let seed = 1;
const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let checks = 0;
const test = (name, run) => { run(); checks++; console.log('ok', name); };

test('la tropa más rápida actúa primero', () => {
  const battle = make([troop('spearmen', 8), troop('griffins', 1)], garrisons.quarryBandits.troops);
  assert.equal(Rules.unitById(battle, battle.activeId).kind, 'griffins');
});
test('atacar cuerpo a cuerpo mueve, golpea y recibe contraataque', () => {
  const battle = make([troop('swordsmen', 10)], [troop('spearmen', 10)]);
  const [mine, foe] = battle.units;
  Object.assign(mine, { x: 3, y: 4 }); Object.assign(foe, { x: 6, y: 4 });
  const events = Rules.act(battle, { type: 'melee', targetId: foe.id, from: { x: 5, y: 4 } }, rng);
  assert.deepEqual(events.map(event => event.type), ['move', 'strike', 'strike']);
  assert.equal(events[2].retaliation, true);
  assert.equal(foe.retaliated, true);
});
test('el daño real queda dentro del rango previsto', () => {
  for (let i = 0; i < 200; i++) {
    const battle = make([troop('knights', 3)], [troop('spearmen', 30)]);
    const [mine, foe] = battle.units;
    Object.assign(mine, { x: 3, y: 4 }); Object.assign(foe, { x: 4, y: 4 });
    const preview = Rules.estimate(battle, mine, foe, {});
    const [hit, back] = Rules.act(battle, { type: 'melee', targetId: foe.id, from: { x: 3, y: 4 } }, rng);
    assert.ok(hit.damage >= preview.min && hit.damage <= preview.max);
    assert.ok(back.damage >= preview.retaliation.min && back.damage <= preview.retaliation.max);
  }
});
test('un tirador trabado no puede disparar', () => {
  const battle = make([troop('archers', 5)], [troop('spearmen', 5)]);
  const [mine, foe] = battle.units;
  assert.equal(Rules.canShoot(battle, mine), true);
  Object.assign(mine, { x: 3, y: 4 }); Object.assign(foe, { x: 4, y: 4 });
  assert.equal(Rules.canShoot(battle, mine), false);
  assert.equal(Rules.act(battle, { type: 'shoot', targetId: foe.id }, rng), null);
});
test('esperar retrasa la tropa y solo se permite una vez', () => {
  const battle = make([troop('griffins', 1), troop('spearmen', 8)], garrisons.quarryBandits.troops);
  const first = battle.activeId;
  Rules.act(battle, { type: 'wait' });
  assert.notEqual(battle.activeId, first);
  while (battle.activeId !== first) Rules.act(battle, { type: 'defend' });
  assert.equal(battle.round, 1);
  assert.equal(Rules.act(battle, { type: 'wait' }), null);
});
test('defender reduce el daño recibido', () => {
  const battle = make([troop('spearmen', 10)], [troop('swordsmen', 10)]);
  const [mine, foe] = battle.units;
  const open = Rules.estimate(battle, foe, mine, {}).max;
  mine.defending = true;
  assert.ok(Rules.estimate(battle, foe, mine, {}).max < open);
});
test('un hechizo por ronda, sin gastar el turno', () => {
  const battle = make([troop('griffins', 1)], garrisons.quarryBandits.troops);
  const active = battle.activeId;
  const foe = battle.units.find(unit => unit.side === 'enemy');
  assert.ok(Rules.act(battle, { type: 'spell', spell: 'spark', targetId: foe.id }));
  assert.equal(battle.activeId, active);
  assert.equal(battle.hero.magic, 3);
  assert.equal(Rules.act(battle, { type: 'spell', spell: 'spark', targetId: foe.id }), null);
});
test('remiendo levanta caídos sin superar el número inicial', () => {
  const battle = make([troop('spearmen', 8)], garrisons.quarryBandits.troops);
  const mine = battle.units[0];
  while (Rules.unitById(battle, battle.activeId).side !== 'player') Rules.act(battle, { type: 'defend' });
  Object.assign(mine, { count: 5, top: 4 });
  Rules.act(battle, { type: 'spell', spell: 'heal', targetId: mine.id });
  assert.equal(mine.count, 7);
  assert.ok(mine.count <= mine.startCount);
});
test('los obstáculos bloquean a pie pero no al vuelo', () => {
  const battle = make([troop('griffins', 1), troop('spearmen', 1)], [troop('spearmen', 1)], 'towerOne');
  const [flyer, walker] = battle.units;
  Object.assign(flyer, { x: 8, y: 1 }); Object.assign(walker, { x: 9, y: 2 });
  assert.ok(Rules.reachable(battle, flyer).has('11,1'));
  assert.ok(!Rules.reachable(battle, walker).has('11,2'));
});

test('antes de empezar se colocan las tropas y nadie actúa', () => {
  const battle = setup([troop('spearmen', 8), troop('archers', 4)], garrisons.quarryBandits.troops);
  const [first, second] = battle.units;
  assert.equal(Rules.act(battle, { type: 'defend' }), null);
  const from = { x: first.x, y: first.y }, to = { x: second.x, y: second.y };
  assert.ok(Rules.deploy(battle, first.id, to.x, to.y));
  assert.deepEqual([second.x, second.y], [from.x, from.y]);
  assert.equal(Rules.deploy(battle, first.id, 5, 0), false);
  assert.ok(Rules.begin(battle));
  assert.ok(battle.activeId);
  assert.equal(Rules.deploy(battle, first.id, 0, 0), false);
});
test('prisa da velocidad, escudo reduce daño y ambos caducan', () => {
  const battle = make([troop('griffins', 1)], [troop('spearmen', 10)]);
  const [mine, foe] = battle.units;
  const plain = Rules.estimate(battle, foe, mine, {}).max;
  assert.ok(Rules.act(battle, { type: 'spell', spell: 'haste', targetId: mine.id }));
  assert.equal(Rules.speedOf(mine), mine.speed + Rules.BOONS.haste[0]);
  battle.spellUsed = false;
  assert.equal(Rules.act(battle, { type: 'spell', spell: 'haste', targetId: mine.id }), null);
  assert.ok(Rules.act(battle, { type: 'spell', spell: 'shield', targetId: mine.id }));
  assert.ok(Rules.estimate(battle, foe, mine, {}).max < plain);
  while (battle.round <= Rules.spellRounds(hero.power)) Rules.act(battle, { type: 'defend' });
  assert.deepEqual(mine.effects, {});
});

test('la magia sigue las reglas de Heroes 3: maestría, potencia y bando entero', () => {
  const army = [troop('spearmen', 20), troop('archers', 10)], foes = [troop('spearmen', 20), troop('swordsmen', 10)];
  const cast = (spell, rank, power = 1, target = 0, side = 'player') => {
    const battle = Rules.create({ scenario: 'quarryBandits', army, enemies: foes, hero: { attack: 0, defense: 0, magic: 20, power, schools: { elemental: rank, vital: rank } }, returnPosition: { x: 0, y: 0 } });
    Rules.begin(battle);
    battle.activeId = battle.units[0].id;
    const unit = battle.units.filter(u => u.side === side)[target];
    assert.ok(Rules.act(battle, { type: 'spell', spell, targetId: unit.id }), spell);
    return battle;
  };
  const mine = battle => battle.units.filter(u => u.side === 'player'), theirs = battle => battle.units.filter(u => u.side === 'enemy');
  assert.equal(Rules.spellPower('spark', 1, 1), 20);
  assert.equal(Rules.spellPower('spark', 3, 4), 70);
  assert.deepEqual(mine(cast('haste', 1)).map(u => u.effects.haste), [3, undefined]);
  assert.deepEqual(mine(cast('haste', 3, 4)).map(u => u.effects.haste), [6, 6]);
  assert.equal(cast('haste', 3).hero.magic, 18);
  const sleeping = cast('blind', 1, 1, 0, 'enemy');
  const foe = theirs(sleeping)[0];
  for (let i = 0; i < 6 && sleeping.round === 1; i++) { assert.notEqual(sleeping.activeId, foe.id); Rules.act(sleeping, { type: 'defend' }); }
  const chained = cast('chain', 1, 1, 0, 'enemy');
  assert.ok(theirs(chained).every(u => Rules.totalHp(u) < u.startCount * u.hp));
  const burnt = cast('fireball', 1, 1, 0, 'enemy');
  assert.ok(Rules.totalHp(theirs(burnt)[0]) < theirs(burnt)[0].startCount * theirs(burnt)[0].hp);
});
test('alzar caídos levanta una tropa entera y disipar quita maleficios', () => {
  const battle = make([troop('spearmen', 8), troop('archers', 4)], garrisons.quarryBandits.troops);
  battle.hero.magic = 30;
  const [first, second] = battle.units;
  battle.activeId = second.id;
  Object.assign(first, { count: 0, top: 0 });
  assert.ok(Rules.act(battle, { type: 'spell', spell: 'raise', targetId: first.id }));
  assert.ok(first.count > 0);
  battle.spellUsed = false;
  second.effects = { slow: 2, curse: 2 };
  assert.ok(Rules.act(battle, { type: 'spell', spell: 'dispel', targetId: second.id }));
  assert.deepEqual(second.effects, {});
});
test('la suerte dobla el daño y la moral concede otra acción', () => {
  const battle = make([troop('swordsmen', 10)], [troop('spearmen', 40)]);
  const [mine, foe] = battle.units;
  Object.assign(mine, { x: 3, y: 4 }); Object.assign(foe, { x: 6, y: 4 });
  battle.hero.morale = 1; battle.hero.luck = 1;
  Rules.act(battle, { type: 'melee', targetId: foe.id, from: { x: 5, y: 4 } }, () => 0);
  assert.ok(battle.log.some(line => line.startsWith('¡Golpe de suerte!')));
  assert.equal(battle.activeId, mine.id);
  Rules.act(battle, { type: 'melee', targetId: foe.id, from: { x: mine.x, y: mine.y } }, () => 0);
  assert.notEqual(battle.activeId, mine.id);
  assert.equal(Rules.moraleOf(battle, foe), 0);
});

// Partidas completas jugadas por la IA en ambos bandos: ninguna debe atascarse.
// Ejércitos que Mara puede reunir en cada punto del capítulo I.
const armies = {
  quarryBandits: [troop('spearmen', 8), troop('archers', 4)],
  goldBandits: [troop('spearmen', 20), troop('archers', 8)],
  crystals: [troop('spearmen', 20), troop('archers', 12), troop('swordsmen', 8)],
  orcScouts: [troop('spearmen', 20), troop('archers', 12), troop('swordsmen', 8)],
  towerOne: [troop('spearmen', 30), troop('archers', 15), troop('swordsmen', 12)],
  towerTwo: [troop('spearmen', 36), troop('archers', 24), troop('swordsmen', 24), troop('knights', 6)]
};
for (const [scenario, army] of Object.entries(armies)) {
  test(`combate completo: ${scenario}`, () => {
    let wins = 0, kept = 0, rounds = 0;
    const games = 100, size = army.reduce((sum, unit) => sum + unit.count, 0);
    for (let game = 0; game < games; game++) {
      const battle = make(army, garrisons[scenario].troops, scenario);
      let actions = 0;
      while (!battle.result && actions < 600) {
        assert.ok(Rules.act(battle, Rules.aiAction(battle), rng), 'la IA dio una orden inválida');
        actions++;
      }
      assert.ok(battle.result, 'el combate no terminó');
      rounds += battle.round;
      if (battle.result === 'victory') {
        wins++;
        kept += Rules.living(battle, 'player').reduce((sum, unit) => sum + unit.count, 0) / size;
      }
    }
    console.log(`   victorias ${wins}/${games} · tropas conservadas al ganar ${wins ? Math.round(kept * 100 / wins) : 0}% · rondas ${(rounds / games).toFixed(1)}`);
  });
}
console.log(`${checks} pruebas correctas`);

// Los scripts comparten ámbito global: un nombre repetido pisa al otro sin avisar.
const seen = {};
for (const file of ['faction-data.js', 'combat-rules.js', 'map-format.js', 'maps/capitulo-01.js', 'core.js', 'economy.js', 'encounters.js', 'map-ui.js', 'story.js', 'save.js', 'world.js', 'guild.js', 'audio.js', 'chronicle.js', 'chapter2.js', 'clan-city.js', 'ending.js', 'lieutenant.js', 'bosses.js', 'portraits.js', 'chapter3.js', 'ending3.js', 'chapter4.js', 'chapter5.js', 'chapter6.js', 'maps/escaramuza-01.js', 'skirmish.js', 'rival.js', 'editor.js', 'combat-ui.js', 'castle-ui.js', 'item-art.js', 'hero-ui.js', 'title.js']) {
  if (file === 'combat-rules.js') continue;
  const source = fs.readFileSync(path.join(prototype, file), 'utf8');
  for (const [, name] of source.matchAll(/^(?:async )?(?:function|const|let|var)\s+([A-Za-z_$][\w$]*)/gm)) (seen[name] ??= []).push(file);
}
assert.deepEqual(Object.entries(seen).filter(([, files]) => files.length > 1), []);
console.log('ok sin nombres globales repetidos entre scripts');
