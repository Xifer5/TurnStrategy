// Carga el juego entero sobre un DOM de mentira y comprueba guardado, economía,
// incursiones, gremio, asedio y el paso por las pantallas.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '../outputs/prototipo');

function element() {
  const target = {
    dataset: {}, style: { setProperty() {} }, children: [], hidden: false, disabled: false, open: false,
    textContent: '', innerHTML: '', value: '', clientWidth: 600, clientHeight: 400, offsetWidth: 100, offsetHeight: 80,
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    append(...nodes) { this.children.push(...nodes); }, prepend(...nodes) { this.children.unshift(...nodes); }, replaceChildren(...nodes) { this.children = nodes; },
    querySelector: () => element(), querySelectorAll: () => [], closest: () => null, matches: () => false,
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100 }),
    animate: () => ({ finished: Promise.resolve() }), showModal() { this.open = true; }, close() { this.open = false; }
  };
  return new Proxy(target, { get: (object, key) => key in object ? object[key] : (key === 'firstChild' || key === 'lastChild') ? element() : () => undefined });
}
function load() {
  const nodes = new Map(), store = new Map();
  const node = selector => nodes.get(selector) || nodes.set(selector, element()).get(selector);
  const context = vm.createContext({
    console, Math, JSON, Date, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    innerWidth: 1280, innerHeight: 800,
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    ResizeObserver: class { observe() {} },
    document: { querySelector: node, getElementById: id => node(`#${id}`), querySelectorAll: () => [], createElement: element,
      createElementNS: element, createTextNode: element, createDocumentFragment: element, addEventListener() {}, body: element(), activeElement: null }
  });
  context.window = context;
  context.confirm = () => true;
  context.addEventListener = () => {};
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) {
    vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), context, { filename: src });
  }
  const run = code => vm.runInContext(code, context);
  // Las manadas salen al azar: las pruebas las apagan salvo que las pidan.
  run('beastsEnabled = false; Object.assign(state, createInitialState()); state.campaignStarted = true; revealAround(2, 4);');
  return { run, node, store };
}

let passed = 0;
function test(name, body) {
  body(load());
  passed++;
  console.log(`ok ${name}`);
}

test('guardar y cargar conserva la partida', ({ run }) => {
  run(`state.day = 9; state.resources.gold = 1234; state.skills = { luck: 2 }; state.spells.push('bolt');
    state.world.raid = { x: 9, y: 5, troops: raidTroops(0) }; state.gathered.add('3,2'); saveGame(true);
    Object.assign(state, createInitialState()); loadGame();`);
  assert.strictEqual(run('state.day'), 9);
  assert.strictEqual(run('state.resources.gold'), 1234);
  assert.strictEqual(run('heroLuck()'), 2);
  assert(run("state.spells.includes('bolt') && state.gathered.has('3,2') && state.world.raid.x === 9"));
});

test('las ranuras manuales son independientes del autoguardado', ({ run }) => {
  run("state.resources.gold = 111; saveGame(true, `${SAVE_KEY}-slot1`); state.resources.gold = 999; saveGame(true); loadGame(`${SAVE_KEY}-slot1`);");
  assert.strictEqual(run('state.resources.gold'), 111);
});

test('terminar el día cobra ingresos y la semana repone reclutas', ({ run }) => {
  run("state.ownedSites.add('1,3'); state.asleep = true;");
  const gold = run('state.resources.gold');
  run('endDay()');
  assert.strictEqual(run('state.day'), 2);
  assert.strictEqual(run('state.resources.gold') - gold, run("castleIncome() + resourceSites.gold.daily"));
  run('state.recruitStock.spearmen = 0; state.day = 7; endDay()');
  assert(run('state.recruitStock.spearmen') > 0, 'no hubo reclutas nuevos');
  assert(run('state.world.growth') > 0, 'las guarniciones no crecieron');
});

test('el crecimiento de las guarniciones tiene tope', ({ run }) => {
  run('state.asleep = true; for (let i = 0; i < 90; i++) { endDay(); state.world.raid = null; }');
  assert(run('state.world.growth') <= run('GROWTH_CAP'));
});

test('la incursión sale, avanza y arrasa una mina sin defensa', ({ run }) => {
  run("state.asleep = true; state.ownedSites.add('1,3'); state.hero = { x: 2, y: 4 }; state.day = RAID_FIRST_DAY - 1; endDay();");
  assert(run('state.world.raid'), 'no salió la incursión');
  run("for (let i = 0; i < 8 && state.world.raid; i++) endDay();");
  assert(run("!state.world.raid"), "la incursión no llegó");
  assert(run("!state.ownedSites.has('1,3') && state.world.lostSites.includes('1,3')"), "la mina no fue arrasada");
});

test('el mercado compra y vende con diferencia de precio', ({ run }) => {
  run("state.resources.gold = 500; trade('wood', 'buy'); trade('wood', 'sell');");
  assert.strictEqual(run('state.resources.gold'), 500 - 120 + 40);
});

test('el mercado mueve cantidades y mejora con más mercados y con Mercader', ({ run }) => {
  run("state.resources.gold = 500; state.resources.wood = 10; trade('wood', 'sell', 7);");
  assert.strictEqual(run('[state.resources.gold, state.resources.wood].join()'), '780,3');
  run("trade('wood', 'buy', 99);");
  assert.strictEqual(run('[state.resources.gold, state.resources.wood].join()'), '60,9', 'compra solo lo que puede pagar');
  run("state.skills.estates = 2;");
  assert.strictEqual(run("[marketPrice('wood', 'buy'), marketPrice('wood', 'sell')].join()"), '96,48');
  run("startChapterTwoDirect(); sceneQueue.length = 0; state.skills = {}; for (const id of ['gate1', 'corrals']) { state.flags[encounterFlags[id]] = true; takeStronghold(id); clanCity(id).built.add('market'); }");
  assert.strictEqual(run('marketCount()'), 2);
  assert.strictEqual(run("[marketPrice('wood', 'buy'), marketPrice('wood', 'sell')].join()"), '108,44');
  run("state.skills.estates = 3; for (const id of ['forge', 'council']) { state.flags[encounterFlags[id]] = true; takeStronghold(id); clanCity(id).built.add('market'); }");
  assert.strictEqual(run('marketBonus()'), 0.4, 'tiene tope');
  assert(run("Object.keys(MARKET).every(r => marketPrice(r, 'sell') < marketPrice(r, 'buy'))"), 'nunca se gana comprando para vender');
  run('state.heroStats.level = 3; state.skills = {};');
  assert(run("skillOffer().includes('estates')"));
});

test('la niebla: el héroe ve a 5 y lo conquistado también abre la vista', ({ run }) => {
  const dist = "const far = at => { const [x, y] = at.split(',').map(Number); return Math.abs(x - 13) + Math.abs(y - 8); };";
  run("state.revealed = new Set(); revealAround(13, 8);");
  assert(run("state.revealed.has('18,8') === false && state.revealed.has('17,9') && state.revealed.has('13,4')"), 'alcance del héroe');
  assert.strictEqual(run(`(() => { ${dist} return Math.max(...[...state.revealed].map(far)); })()`), 5);
  run("state.revealed = new Set(); revealHoldings();");
  assert(run("state.revealed.has('7,4') && !state.revealed.has('9,4')"), 'Cantoalba ve a 6');
  run("state.revealed = new Set(); state.ownedSites.add('13,8'); revealHoldings();");
  assert(run("state.revealed.has('15,9') && !state.revealed.has('17,8')"), 'una mina ve a 3');
  run("startChapterTwoDirect(); sceneQueue.length = 0; state.flags[encounterFlags.gate1] = true; takeStronghold('gate1'); state.revealed = new Set(); renderMap();");
  assert(run("state.revealed.has('10,11') && state.revealed.has('2,9')"), 'el castillo tomado ve alrededor');
});

test('el gremio enseña los hechizos a Mara en el castillo', ({ run }) => {
  run("state.buildings.add('mageGuild'); state.buildings.add('mageGuild2'); learnFromGuild();");
  assert(run("state.spells.includes('slow') && state.spells.includes('frost') && !state.spells.includes('bolt')"), 'niveles 1 y 2');
  run("for (const n of [3, 4, 5]) state.buildings.add(`mageGuild${n}`); learnFromGuild();");
  assert(run("!state.spells.includes('bolt')"), 'nivel 3 sin Erudición');
  run('state.skills.scholar = 3; learnFromGuild();');
  assert(run("!state.spells.includes('bolt') && !state.spells.includes('drain')"), 'sin estudios elegidos no hay gremio alto');
  run("state.study = { family: 'elemental', staff: null }; state.skills.scholar = 1; learnFromGuild();");
  assert(run("state.spells.includes('bolt') && !state.spells.includes('fireball') && !state.spells.includes('drain')"));
  run('state.skills.scholar = 3; learnFromGuild();');
  assert(run("state.spells.includes('fireball') && state.spells.includes('chain') && !state.spells.includes('raise')"));
});

test('subir de nivel da un atributo y una habilidad', ({ run }) => {
  run('gainExperience(100)');
  const before = run('JSON.stringify([state.heroStats.attack, state.heroStats.defense, state.heroStats.power, state.heroStats.knowledge])');
  const offer = run('skillOffer()');
  assert.strictEqual(offer.length, 2);
  run('chooseSkill(skillOffer()[0], "attack")');
  assert.notStrictEqual(run('JSON.stringify([state.heroStats.attack, state.heroStats.defense, state.heroStats.power, state.heroStats.knowledge])'), before);
  assert.strictEqual(run('state.heroStats.pendingChoice'), false);
});

test('el pronóstico distingue un ejército débil de uno fuerte', ({ run }) => {
  assert.strictEqual(run("forecast('towerOne').level"), 'bad');
  run('Object.assign(state.army, { spearmen: 48, archers: 36, swordsmen: 24, knights: 9 })');
  assert.strictEqual(run("forecast('towerTwo').level"), 'good');
});

test('la catapulta abre brecha y los grupos divididos se vuelven a juntar', ({ run }) => {
  run("Object.assign(state.army, { spearmen: 40, archers: 30, swordsmen: 20 }); startBattle('towerOne', { x: 2, y: 4 });");
  const id = run("state.battle.units[0].id");
  assert(run(`CombatRules.split(state.battle, '${id}')`), 'no se dividió');
  assert.strictEqual(run('CombatRules.begin(state.battle), CombatRules.breached(state.battle)'), false);
  run('for (let i = 0; i < 900 && !state.battle.result; i++) CombatRules.act(state.battle, CombatRules.aiAction(state.battle));');
  assert(run('CombatRules.breached(state.battle)'), 'la puerta siguió entera');
  run('endBattle(state.battle.result)');
  if (run('state.battle.result') === 'victory') {
    const alive = run("state.battle.units.filter(u => u.side === 'player' && u.kind === 'spearmen').reduce((s, u) => s + u.count, 0)");
    assert.strictEqual(run('state.army.spearmen'), alive);
  }
});

test('se recorren las pantallas y ventanas sin errores', ({ run }) => {
  run(`openCastle(); showScreen('map'); renderHeroSheet?.(); openGuild(); openMarket(); openSlots('save'); openSlots('load');
    openChest(locations['3,2'], '3,2'); playScene('master'); renderBook?.(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) state.revealed.add(key(x, y));
    mapCamera.mode = 'all'; renderMap(); for (const k of Object.keys(locations)) { const [x, y] = k.split(',').map(Number); state.selected = { x, y }; renderLocation(); }
    startBattle('orcScouts', { x: 2, y: 4 }); beginBattle();`);
});

test('la crónica cuenta solo lo ya vivido y no adelanta la maldición', ({ run }) => {
  assert.strictEqual(run('CHRONICLE_STEPS.filter(step => step.done(state.flags)).length'), 1);
  run("state.flags.trailFound = true; openChronicle();");
  assert.strictEqual(run('CHRONICLE_STEPS.filter(step => step.done(state.flags)).length'), 2);
  assert(!/maldi|reliquia|Hydro|horda/i.test(run('JSON.stringify([CHRONICLE_WORLD, chronicleWorldNow(), CHRONICLE_MARA, chronicleMaraNow(), CHRONICLE_STEPS.map(s => [s.title, s.text])])')), 'la crónica no adelanta la historia');
});

test('el capítulo II llega con la expedición, sus reclutas y la moral del clan', ({ run }) => {
  run("state.army.spearmen = 2; state.army.archers = 0; state.army.swordsmen = 0; state.resources.gold = 5000; state.flags.chapterComplete = true; startChapterTwo();");
  assert.strictEqual(run("[W, H, state.chapter, state.resources.gold, state.army.spearmen, state.army.archers, state.army.swordsmen].join()"), '30,18,2,1000,24,16,8');
  assert.strictEqual(run("hostileEncounter(locations['6,9'])"), 'gate1');
  assert(run("pathTo(6, 9, Infinity) !== null && pathTo(22, 9, Infinity) === null"));
  run("state.hero = { x: 6, y: 9 }; startBattle('gate1'); endBattle('victory');");
  assert(run("state.flags.gateTaken && atStronghold() && castleIncome() === 500 && clanCity('gate1').stock.clanRaiders === 20"));
  run("state.army.clanRaiders = 10; state.clan.recruitDay = state.day; startBattle('clanRoad1');");
  assert.strictEqual(run("CombatRules.moraleOf(state.battle, state.battle.units.find(u => u.kind === 'clanRaiders'))"), -1);
  run("endBattle('retreat'); saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame();");
  assert.strictEqual(run("[W, state.chapter, state.army.clanRaiders > 0, state.clan.morale].join()"), '30,2,true,-1');
  run("state.day += 1; maybeIncident(); resolveIncident('stay');");
  assert.strictEqual(run("[state.clan.incident, state.clan.morale].join()"), 'stay,0');
});

test('perder antes del primer castillo no deja la partida sin salida', ({ run }) => {
  run("startChapterTwo(); startBattle('gate1'); endBattle('defeat');");
  assert.strictEqual(run("[state.hero.x, state.hero.y, state.army.spearmen, state.army.archers, state.army.swordsmen].join()"), '1,9,24,16,8');
});

test('Corrales y Forja abren el puente y traen dos incidentes más', ({ run }) => {
  run("startChapterTwo(); state.hero = { x: 6, y: 9 }; startBattle('gate1'); endBattle('victory'); state.clan.recruitDay = state.day; state.day += 1; maybeIncident(); resolveIncident('look');");
  assert(run("pathTo(17, 7, Infinity) === null && dueIncident() === 0"));
  run("startBattle('corrals'); endBattle('victory'); state.day += 1; maybeIncident();");
  run("state.resources.gold = 1000; resolveIncident('settle');");
  assert.strictEqual(run("[state.clan.orders[2], state.resources.gold, state.move, state.clan.morale].join()"), 'settle,700,0,0');
  run("state.day += 3; maybeIncident();");
  assert.strictEqual(run("state.clan.morale"), 1);
  run("startBattle('forge');");
  assert.strictEqual(run("state.battle.gates['10,5']"), 5);
  run("endBattle('victory'); state.day += 1; maybeIncident(); resolveIncident('punish');");
  assert.strictEqual(run("[state.clan.orders[3], state.clan.morale, strongholdIncome()].join()"), 'punish,2,1500');
  run("state.flags.clanRoad4 = true; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) state.revealed.add(key(x, y));");
  assert(run("pathTo(17, 7, Infinity) !== null"));
  run("saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame(); state.hero = { x: 12, y: 3 };");
  assert(run("locations['20,9'].type === 'bridge' && clanCity('forge').stock.clanRam === 1 && strongholdHere().id === 'forge'"));
});

test('la ciudad orca construye, recluta, guarda guarnición y mejora tropas', ({ run }) => {
  run("startChapterTwo(); state.hero = { x: 6, y: 9 }; startBattle('gate1'); endBattle('victory'); showScreen('map'); openStronghold();");
  assert.strictEqual(run("[state.screen, cityData().id, cityData().income(), renderCastle()].join()"), 'castle,gate1,500,');
  run("Object.assign(state.resources, { gold: 20000, wood: 50, stone: 50, essence: 10 }); construct('gate1', clanBuildings.find(b => b.id === 'clanLodge'));");
  assert.strictEqual(run("cityData().income()"), 750);
  run("state.day += 1; construct('gate1', clanBuildings.find(b => b.id === 'orcDrill'));");
  run("state.army.clanRaiders = 4; evolve(clanEvolutions[0]); document.querySelector('#castle-detail-action').onclick({ detail: 1 });");
  assert.strictEqual(run("[state.army.clanRaiders, state.army.clanDevastators].join()"), '0,4');
  run("transfer('hero', 'clanDevastators', 3); saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame();");
  assert.strictEqual(run("[cityData().id, state.garrisons.gate1.clanDevastators, cityData().built.has('clanLodge'), cityData().income()].join()"), 'gate1,3,true,750');
  run("const before = cityData().stock.clanArchers; state.day = 7; state.asleep = true; endDay(); globalThis.grew = cityData().stock.clanArchers - before;");
  assert.strictEqual(run("grew"), 11);
});

test('el Consejo cierra el capítulo II con título, revelación y monólogo', ({ run }) => {
  run("startChapterTwo(); for (const id of ['gate1', 'corrals', 'forge']) { startBattle(id); endBattle('victory'); }");
  assert(run("!state.flags.chapterTwoComplete && locations['25,9'].guard === 'council'"));
  run("state.clan.orders = { 2: 'punish' }; startBattle('council'); endBattle('victory'); openStoryEnding();");
  assert(run("state.clan.title && state.clan.morale >= 1 && state.flags.scene_revelation && state.flags.scene_monologue"));
  assert(run("SCENES.monologue.lines.at(-1)[1].startsWith('Y volví')"));
  run("state.clan.orders = {}; saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame();");
  assert(run("state.flags.chapterTwoComplete && SCENES.monologue.lines.at(-1)[1].startsWith('Después') && locations['28,3'].description.startsWith('Por aquí')"));
});

test('el lugarteniente se contrata, alterna, intercambia tropas y cae sin arrastrar a Mara', ({ run }) => {
  run("startChapterTwo(); state.hero = { x: 6, y: 9 }; startBattle('gate1'); endBattle('victory'); state.resources.gold = 2000;");
  assert(run("hireLieutenant() && state.resources.gold === 500 && !hireLieutenant()"));
  assert(run("passTroops('spearmen', true, 5) && state.bench.army.spearmen === 5"));
  const spearmen = run("state.army.spearmen"), xp = run("state.heroStats.xp"), mana = run("state.heroMagic");
  run("switchHero()");
  assert(run("isLieutenant() && state.army.clanRaiders === 8 && maraArmy().spearmen") === spearmen);
  run("startBattle('corrals')");
  assert(run("!state.battle || state.battle.result === 'victory'"));
  run("saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame();");
  assert(run("isLieutenant() && state.bench.army.spearmen") === spearmen);
  run("startBattle('clanRoad1'); endBattle('defeat');");
  assert(run("!isLieutenant() && !state.bench && state.army.spearmen") === spearmen);
  assert(run("state.heroStats.xp") === xp && run("state.heroMagic") === mana);
});

test('los castillos lejanos avisan hasta que Mara es señora de clan', ({ run }) => {
  run("startChapterTwo(); state.hero = { x: 6, y: 9 }; startBattle('gate1'); endBattle('victory'); state.hero = { x: 2, y: 9 }; showScreen('map'); visitCastle(STRONGHOLDS[0]);");
  assert(run("state.screen === 'map' && farWarning().startsWith('Sin Mara delante')"));
  run("state.clan.title = true; visitCastle(STRONGHOLDS[0]);");
  assert(run("state.screen === 'castle' && !cityData().present()"));
});

test('los jefes mandan sus castillos y la Jefa sale a cazar hasta que la vencen', ({ run }) => {
  run("startChapterTwo(); state.hero = { x: 6, y: 9 }; startBattle('gate1'); assert = null;".replace(' assert = null;', ''));
  assert(run("!state.battle.foe"));
  run("endBattle('victory'); startBattle('forge');");
  assert(run("state.battle.foe.name === 'Maestro forjador' && state.battle.gates['10,5'] === 5"));
  run("endBattle('retreat'); state.hero = { x: 6, y: 9 }; state.day = 3; moveChief({ lines: [] });");
  assert(run("state.clan.chief.x === 12 && foeFor('corrals') === null && tileLocation(12, 14).guard === 'chief'"));
  run("state.hero = { x: 12, y: 12 }; globalThis.events = { lines: [] }; moveChief(events);");
  assert(run("events.chief && state.clan.chief.y === 13"));
  run("startBattle('chief'); endBattle('victory'); moveChief({ lines: [] });");
  assert.strictEqual(run("[state.flags.chiefBeaten, Boolean(state.clan.chief), foeFor('corrals')?.name, state.battle.scenario, state.battle.result].join()"), 'true,false,Jefa de los Corrales,chief,victory');
});

test('el capítulo III recluta en el campamento, lleva un jefe y derriba tótems', ({ run }) => {
  run("startChapterThreeDirect();");
  assert(run("state.chapter === 3 && state.clan.title && castleIncome() > 0 && ritualLevel() === 1"));
  run("showStronghold(STRONGHOLDS[0]);");
  assert(run("cityData().name === STRONGHOLDS[0].name && !cityData().present()"));
  run("state.hero = { x: 6, y: 9 };");
  assert(run("cityData().present()"));
  run("state.clan.companion = 'forge'; startBattle('totemBone');");
  assert(run("state.battle.hero.defense === effectiveHeroStat('defense') + 2 && !state.battle.foe"));
  run("endBattle('victory'); state.day += 7;");
  assert(run("state.flags.totemBone && ritualLevel() === 2"));
  run("saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame();");
  assert(run("state.chapter === 3 && state.flags.totemBone && locations['6,9'].type === 'camp' && state.clan.companion === 'forge'"));
});

test('el brujo está protegido hasta apagar las tres piedras y los tótems cambian el combate', ({ run }) => {
  run("startChapterThreeDirect(); startBattle('sorcerer'); CombatRules.begin(state.battle); state.battle.activeId = 'player-0-spearmen';");
  assert(run("state.battle.ritual.raise && state.battle.ritual.smoke && CombatRules.litStones(state.battle).length === 3"));
  assert(run("CombatRules.warded(state.battle, state.battle.units.find(u => u.ritualist))"));
  // La descarga llega a la cuarta ronda si no se apaga nada.
  run("for (let i = 0; i < 200 && state.battle.round < 4; i++) CombatRules.act(state.battle, { type: 'defend' }, () => 0.99);");
  assert(run("state.battle.log.some(line => line.includes('Canalización')) && state.battle.ritual.charge === 0"));
  run("state.battle.ritual.stones = { '7,1': false, '9,5': false, '7,9': false }; const b = state.battle.units.find(u => u.ritualist); b.count = 0; CombatRules.act(state.battle, { type: 'defend' }, () => 0.99);");
  assert(run("state.battle.result === 'victory'"));
  run("endBattle('victory')");
  assert(run("state.flags.sorcererBeaten"));
});

test('tras vencer al brujo hay escenas, una decisión y se puede volver a ella', ({ run }) => {
  run("startChapterThreeDirect(); sceneQueue.length = 0; document.querySelector('#scene-dialog').close(); window.confirm = () => true; startBattle('sorcerer'); endBattle('victory');");
  assert(run("state.flags.pendingEnding && decisionPending()"));
  run("openStoryEnding()");
  assert(run("!state.flags.pendingEnding && state.flags.scene_c3Ask && SCENES.c3Night.lines.length === 7"));
  assert(run("choosePath('choseStay') && !decisionPending() && !choosePath('choseReturn')"));
  run("saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame();");
  assert(run("state.flags.choseStay && chosenPath().title === 'Quedarse con la horda'"));
  run("state.flags.choseStay = false;");
  assert(run("decisionPending() && choosePath('choseReturn') && chronicleChapterThree().length === 2"));
  run("startChapterThreeDirect();");
  assert(run("!state.flags.choseReturn && !state.flags.scene_c3Ask && !state.flags.sorcererBeaten"));
});

test('el capítulo IV: examen, reliquias, jornadas, maestros y anillo', ({ run }) => {
  run("startChapterFourDirect();");
  assert(run("state.chapter === 4 && !state.army.clanRaiders && !state.bench && state.resources.gold <= 1500 && !spendVisit === false"));
  assert(run("locations['17,7'].type === 'chamber' && daysLeft() === 3 && chapterFourAction(locations['5,3']).disabled"));
  run("state.flags.curseKnown = true; openChamber();");
  assert(run("!state.flags.ringGiven && acceptQuest() && !acceptQuest()"), 'el anillo se entrega al aceptar la petición');
  assert(run("state.flags.ringGiven && state.inventory.includes('left_hand_ring')"));
  run("openMaster('druid'); state.clan.four.told.druid = 'part'; openMaster('druid'); visitPlace('archive', 'c4Archive'); openMaster('mage');");
  assert(run("daysLeft() === 0 && !spendVisit('extra') && state.clan.four.visits.length === 3 && heroAtCastle()"), 'en la capital se recluta sin gastar jornadas');
  run("endDay(); saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame();");
  assert(run("state.chapter === 4 && state.flags.ringGiven && state.clan.four.told.druid === 'part' && chronicleChapterFour().length === 2"));
  assert(run("/maldecido/.test(JSON.stringify(chronicleWorldNow())) && !/Hydro/.test(JSON.stringify([chronicleWorldNow(), chronicleMaraNow()]))"));
});

test('cada héroe tiene su ficha', ({ run }) => {
  run("startChapterTwoDirect(); sceneQueue.length = 0; openHeroSheet();");
  assert(run("document.querySelector('#hs-name').textContent === 'Mara'"));
  run("state.flags.gateTaken = true; takeStronghold('gate1'); state.hero = { x: 6, y: 9 }; state.resources.gold = 2000; hireLieutenant(); switchHero(); openHeroSheet();");
  assert(run("isLieutenant() && document.querySelector('#hs-name').textContent === 'Gorak' && document.querySelector('#hs-level').textContent === 'Lugarteniente del clan'"));
  run("switchHero(); openHeroSheet();");
  assert(run("!isLieutenant() && document.querySelector('#hs-name').textContent === 'Mara'"));
});

test('cada héroe lleva sus objetos y la mochila es común', ({ run }) => {
  run("startChapterTwoDirect(); sceneQueue.length = 0; state.flags.gateTaken = true; takeStronghold('gate1'); state.hero = { x: 6, y: 9 }; state.resources.gold = 2000; hireLieutenant();");
  run("state.inventory = ['mason_helmet', 'road_boots']; switchHero(); openHeroSheet(); toggleItem('helmet', 'mason_helmet'); toggleItem('boots', 'road_boots');");
  assert(run("lieutenantCombat().defense === LIEUTENANT.defense + 1 && maxMove() === MAX_MOVE + 2 && state.inventory.length === 0"));
  run("switchHero();");
  assert(run("!state.equipment.helmet && state.bench.equipment.helmet === 'mason_helmet' && giveItem('mason_helmet') === ''"));
  run("switchHero(); loseLieutenant();");
  assert(run("state.leader === 'mara' && !state.bench && state.inventory.includes('mason_helmet') && state.inventory.includes('road_boots')"));
});

test('la portada se abre al arrancar y cargar una partida la cierra', ({ run, node }) => {
  assert(node('#opening-modal').hidden === false);
  run("saveGame(true, `${SAVE_KEY}-slot2`);");
  assert(run("loadGame(`${SAVE_KEY}-slot2`) === true && loadGame('no-existe') === false"));
  run('openIntro(); setTitleOpen(false);');
  assert(node('#opening-modal').hidden === true && node('#intro-dialog').open);
});

test('capítulo IV: estudios, bastón, lección sin bajas y partida', ({ run }) => {
  run("startChapterFourDirect(); sceneQueue.length = 0; state.flags.curseKnown = true; openChamber(); acceptQuest(); sceneQueue.length = 0; openMaster('druid'); openMaster('druid', 'first'); closeChamber(); openStudyChoice();");
  assert(run('!readyToLeave()'));
  const before = run('JSON.stringify([state.army, state.heroMagic, state.spells, state.heroStats.xp])');
  run("startLesson('staff', 'druid'); state.battle.result = 'victory'; endBattle('victory'); state.battle = null;");
  assert.strictEqual(run('JSON.stringify([state.army, state.heroMagic, state.spells, state.heroStats.xp])'), before);
  run("chooseFamily('arcane'); chooseStaff('druid');");
  assert(run("state.spells.includes('drain') && !state.spells.includes('quake') && state.equipment.rightWeapon === 'druid_staff' && readyToLeave()"));
  assert(run("!chooseFamily('elemental') && !chooseStaff('mage')"));
  run("state.resources.gold = 1000; openCastle();");
  assert(run("cityData().name === 'Ciudadela real' && cityData().present() && state.recruitStock.spearmen > 0"));
  run("showScreen('map'); openCastle(); sceneQueue.length = 0;");
  assert(run("cityData().present() && daysLeft() === 2 && state.clan.four.heard.druid.includes('first')"));
  run("showScreen('map');");
  run("leaveCitadel(); saveGame(true); state.study = null; loadGame();");
  assert(run("state.flags.chapterFourDone && state.study.staff === 'druid' && castleIncome() === 1100"));
  run("state.buildings = new Set(['townHall', 'fort', 'civicHall']);");
  const gold = run('state.resources.gold');
  run('state.asleep = true; endDay()');
  assert.strictEqual(run('state.resources.gold') - gold, 250);
});

test('el bastón del druida recupera parte de los caídos', ({ run }) => {
  run("startChapterTwoDirect(); sceneQueue.length = 0; state.equipment.rightWeapon = 'druid_staff'; state.army.spearmen = 30; startBattle('clanRoad1');");
  run("const unit = state.battle.units.find(u => u.kind === 'spearmen'); unit.count -= 10; endBattle('victory');");
  assert.strictEqual(run('state.army.spearmen'), 23);
});

test('los hechizos nuevos hacen lo que dicen', ({ run }) => {
  run("startChapterFourDirect(); sceneQueue.length = 0; startLesson('family', 'elemental'); CombatRules.begin(state.battle); state.battle.activeId = 'player-0-spearmen';");
  const enemies = "state.battle.units.filter(u => u.side === 'enemy')";
  const health = run(`${enemies}.map(u => (u.count - 1) * u.hp + u.top)`);
  run("CombatRules.act(state.battle, { type: 'spell', spell: 'quake', targetId: 'enemy-0-sentinel' });");
  const after = run(`${enemies}.map(u => (u.count - 1) * u.hp + u.top)`);
  assert(after.every((value, i) => value < health[i]));
});

test('capítulo V: castillos élficos, Confianza, capitana y final', ({ run }) => {
  run('startChapterFiveDirect(); sceneQueue.length = 0;');
  assert(run("state.chapter === 5 && trust() === 2 && W === 35 && LIEUTENANT.name === 'Capitana Ilvane'"));
  run('openStronghold();');
  assert(run("cityData().name === 'Bastión del Anillo' && cityData().present() && cityData().units.length === 6 && castleIncome() === 500"));
  run("showScreen('map');");
  const reserve = run('state.army.spearmen');
  const win = id => run(`state.army.elfGuards = 400; startBattle('${id}'); endBattle('victory'); sceneQueue.length = 0; showScreen('map');`);
  win('roots');
  assert(run("state.flags.rootsTaken && five().pending === 'roots' && !elfDone()"));
  assert(run("canConfide() === false && /bastón|rama/.test(JSON.stringify(SCENES.c5Accuse.lines))"));
  run("state.clan.four.told.druid = 'all'; openCaptainTalk('hydro'); openCaptainTalk('relics');");
  assert(run("five().talks.join() === 'relics' && confide() && !confide()"), 'las conversaciones se abren con los castillos');
  run('closeChamber();');
  run("decideElves('free'); sceneQueue.length = 0;");
  assert(run("trust() === 3 && five().reinforce === 0.15 && elfGarrisonFactor('river') === 1.15"));
  win('river');
  run("decideElves('free'); sceneQueue.length = 0;");
  assert(run("trust() === 4 && state.bench && five().joined"), 'con mucha confianza se une la capitana');
  assert(run("SCENES.lookout.lines.length > 3 && /postigo/.test(SCENES.lookout.lines[0][1]) && chronicleChapterFive().length === 2"));
  run('saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame(); sceneQueue.length = 0;');
  assert(run("state.chapter === 5 && trust() === 4 && LIEUTENANT.magic === 8 && state.bench"));
  win('lookout');
  run("decideElves('take'); sceneQueue.length = 0;");
  assert(run("trust() === 3 && elfDone() && state.flags.scene_c5Records !== undefined && castleIncome() === 2000"));
  assert(run(`state.army.spearmen <= ${reserve}`), 'los humanos no se reponen');
  run('openElfEnding();');
  assert(run('state.flags.chapterFiveDone'));
  run('startChapterTwoDirect(); sceneQueue.length = 0;');
  assert(run("LIEUTENANT.name === 'Gorak' && !LIEUTENANT.magic && castleList() === STRONGHOLDS"));
});

test('capítulo V: el castellano sale a cazar, la carta llega y perder no bloquea', ({ run }) => {
  run('startChapterFiveDirect(); sceneQueue.length = 0; writeCounselor();');
  run("five().hunterDay = state.day; for (let i = 0; i < 14; i++) { state.asleep = true; endDay(); sceneQueue.length = 0; if (state.screen !== 'map') showScreen('map'); }");
  assert(run("five().answered && trust() === 3 && state.clan.chief && state.clan.chief.id === 'roots'"));
  run("startBattle('lookout'); endBattle('defeat'); sceneQueue.length = 0;");
  assert(run("state.army.elfScouts === 10 && state.hero.x === 3 && state.hero.y === 10"));
});

test('capítulo VI: faros, espejismos, Hydro y la decisión', ({ run }) => {
  run('startChapterSixDirect(); sceneQueue.length = 0;');
  assert(run("state.chapter === 6 && trust() === 3 && LIEUTENANT.name === 'Capitana Ilvane' && castleList() === ELF_CASTLES && state.flags.lookoutTaken"));
  assert(run("battleBlocked('hydroTower').includes('Puerta') && seerFor('hydroTower').casts === 6 && seerFor('hydroTower').copies"));
  assert(run("garrisonFor('mirrorGate').troops.some(t => t.mirage)"));
  run("state.flags.lakeDark = true; state.flags.sierraDark = true;");
  assert(run("!garrisonFor('mirrorGate').troops.some(t => t.mirage) && seerFor('hydroTower').casts === 3 && !seerFor('hydroTower').storm && !seerFor('hydroTower').copies"));
  run("state.flags.lakeDark = false; state.flags.sierraDark = false; startBattle('mirrorGate'); sceneQueue.length = 0;");
  assert(run("state.battle.units.filter(u => u.mirage).length === 2"));
  run("CombatRules.begin(state.battle); CombatRules.act(state.battle, { type: 'animals' });");
  assert(run("state.battle.units.filter(u => u.revealed).length === 2 && !CombatRules.act(state.battle, { type: 'animals' })"), 'los animales solo una vez');
  run("for (const u of state.battle.units) if (u.side === 'enemy' && !u.mirage) u.count = 0; CombatRules.act(state.battle, { type: 'defend' });");
  assert(run("state.battle.result === 'victory'"), 'los espejismos no impiden la victoria');
  run("endBattle('victory'); sceneQueue.length = 0; showScreen('map');");
  assert(run("state.flags.mirrorTaken && !battleBlocked('hydroTower')"));
  run("state.flags.lakeDark = false; startBattle('hydroTower'); sceneQueue.length = 0; CombatRules.begin(state.battle); state.battle.units.filter(u => u.side === 'player').forEach(u => { u.hp = u.top = 9999; });");
  run("for (let i = 0; i < 400 && !state.battle.result && state.battle.round < 4; i++) CombatRules.act(state.battle, { type: 'defend' });");
  assert(run("state.battle.units.some(u => u.id.startsWith('enemy-m'))"), 'Hydro copia tus tropas');
  run("endBattle('victory'); sceneQueue.length = 0;");
  assert(run("state.flags.hydroBeaten && state.flags.pendingEnding"));
  run('openStoryEnding(); sceneQueue.length = 0;');
  run('saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame(); sceneQueue.length = 0;');
  assert(run("state.chapter === 6 && state.flags.hydroBeaten && !state.clan.six.fate"));
  assert(run("decideHydro('jail') && !decideHydro('people') && trust() === 4 && state.flags.chapterSixDone && !state.flags.pendingEnding"));
  assert(run("chronicleChapterSix().length === 2 && /Nhazir/.test(JSON.stringify(chronicleWorldNow()))"));
  run('startChapterSixDirect(); sceneQueue.length = 0;');
  assert(run("!state.flags.hydroBeaten && !/Nhazir/.test(JSON.stringify(chronicleWorldNow()))"));
  run("const before = state.army.elfScouts || 0; callHouses(); globalThis.gained = state.army.elfScouts - before; closeChamber();");
  assert(run("gained === 40 && !callHouses()"));
  run("for (let i = 0; i < 36; i++) { state.asleep = true; endDay(); sceneQueue.length = 0; if (state.screen !== 'map') showScreen('map'); }");
  assert(run("state.clan.six.letters === 5 && elfGarrisonFactor('hydroTower') === 1.25"), 'las cartas llegan y la torre se refuerza');
});

test('capítulo VII: reparto, Fujur, fortaleza sellada y tercera reliquia', ({ run }) => {
  run('startChapterSevenDirect(); sceneQueue.length = 0;');
  assert(run("state.chapter === 7 && LIEUTENANT.name === 'Fujur' && !state.bench && state.move === 0 && battleBlocked('rift').includes('repartir')"));
  assert(run("chooseCommand('elf') && !chooseCommand('human')"));
  assert(run("state.hero.x === 30 && state.bench.hero.x === 8 && state.army.elfScouts === 40 && state.bench.army.spearmen === 40 && takenStrongholds().length === 2"));
  assert(run("clanCity('sevenHuman').units.some(u => u.id === 'spearmen') && clanCity('sevenElf').stock.elfScouts === 30"));
  assert(run("Boolean(pathTo(19, 4, 99)) && battleBlocked('sunken').includes('sellada')"));
  run('switchHero();');
  assert(run("isLieutenant() && lieutenantCombat().morale === 2 && lieutenantCombat().magic === 0 && lieutenantCombat().attack >= 5"));
  run("startBattle('rift'); sceneQueue.length = 0; endBattle('defeat');");
  assert(run("state.bench && isLieutenant() && state.army.spearmen === 10 && state.hero.x === 8 && state.hero.y === 4"), 'Fujur no se pierde');
  run("showScreen('map'); switchHero(); state.flags.emberTaken = true; state.flags.chainsTaken = true;");
  assert(run("!battleBlocked('sunken')"));
  run("startBattle('sunken'); sceneQueue.length = 0; endBattle('victory'); showScreen('map');");
  assert(run("state.flags.relicTaken && state.flags.pendingEnding"));
  run('saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame(); sceneQueue.length = 0;');
  assert(run("state.chapter === 7 && state.flags.chapterSevenDone && !state.flags.pendingEnding && state.clan.seven.command === 'elf' && LIEUTENANT.name === 'Fujur'"));
  assert(run("chronicleChapterSeven().length === 2"));
  run("for (let i = 0; i < 30; i++) { state.asleep = true; if (state.bench) state.bench.asleep = true; endDay(); sceneQueue.length = 0; if (state.screen !== 'map') showScreen('map'); }");
  assert(run("state.clan.seven.letters === 4 && !state.world.raid"));
});

test('capítulo VIII: alianza por la escolta, órdenes finales y la risa', ({ run }) => {
  run('startChapterEightDirect(); sceneQueue.length = 0;');
  assert(run("state.chapter === 8 && LIEUTENANT.name === 'Fujur' && state.bench && takenStrongholds().length === 2 && battleBlocked('captain').includes('Linde')"));
  assert(run("clanCity('home8').built.has('griffinAerie') && Boolean(pathTo(17, 4, 99)) && Boolean(pathTo(28, 9, 99)) && !startEscort()"));
  assert(run("askLinde() && !askLinde() && !startEscort() && !deliverEscort()"), 'primero el corredor');
  run("state.flags.corridorFree = true; startEscort(); state.hero = { x: 17, y: 4 };");
  assert(run("deliverEscort() && state.flags.eightElfOwned && takenStrongholds().length === 3 && clanCity('linde8').stock.elfDragon === 2"));
  run("state.flags.passFree = true; state.flags.supplyFree = true; state.hero = { x: 34, y: 25 };");
  assert(run("battleBlocked('captain').includes('Fujur')"));
  run("state.bench.hero = { x: 34, y: 24 }; state.hero = { x: 34, y: 26 };");
  assert(run("battleBlocked('captain') === ''"), 'Mara ya en la puerta y Fujur dos casillas detrás');
  run("state.hero = { x: 34, y: 25 }; globalThis.mine = JSON.stringify(state.army); startBattle('captain'); sceneQueue.length = 0;");
  assert(run("state.battle.units.some(u => u.kind === 'elfAncient') && state.battle.units.some(u => u.kind === 'pikes') && state.battle.allies.fujur"));
  assert(run("new Set(state.battle.units.map(u => u.x + ',' + u.y)).size === state.battle.units.length"), 'nadie se pisa');
  run("CombatRules.begin(state.battle); for (let i = 0; i < 200 && state.battle.units.find(u => u.id === state.battle.activeId).side !== 'player'; i++) CombatRules.act(state.battle, { type: 'defend' });");
  assert(run("CombatRules.act(state.battle, { type: 'ally', who: 'elf' }) && !CombatRules.act(state.battle, { type: 'ally', who: 'elf' }) && state.battle.units.filter(u => u.side === 'enemy' && u.count).every(u => u.effects.slow)"));
  assert(run("CombatRules.act(state.battle, { type: 'ally', who: 'fujur' }) && state.battle.units.filter(u => u.side === 'player').every(u => u.effects.shield)"));
  run("endBattle('retreat'); sceneQueue.length = 0;");
  assert(run("JSON.stringify(state.army) === mine"), 'retirarse no mezcla los ejércitos');
  run("showScreen('map'); state.hero = { x: 34, y: 25 }; startBattle('captain'); sceneQueue.length = 0; endBattle('victory'); showScreen('map');");
  assert(run("state.flags.captainDown && state.flags.pendingEnding && JSON.stringify(state.army) === mine"));
  run('openStoryEnding(); sceneQueue.length = 0;');
  assert(run("state.flags.chapterEightDone && chronicleChapterEight().length === 2"));
  assert(run("EPILOGUE.every(id => SCENES[id] && state.flags['scene_' + id]) && JSON.stringify(chronicleWorldNow()).includes('Cetro Sagrado')"), 'el epílogo se cuenta');
  assert(run("(state.flags.captainDown = false, !JSON.stringify([chronicleWorldNow(), chronicleMaraNow()]).includes('Cetro')) && (state.flags.captainDown = true)"), 'antes de la confesión no se sabe');
  run('saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame(); sceneQueue.length = 0;');
  assert(run("state.chapter === 8 && state.flags.captainDown && LIEUTENANT.name === 'Fujur' && state.bench"));
});

test('capítulo VIII: las partidas salen de la catacumba', ({ run }) => {
  run('startChapterEightDirect(); sceneQueue.length = 0;');
  run("for (let i = 0; i < 16; i++) { state.asleep = true; if (state.bench) state.bench.asleep = true; endDay(); sceneQueue.length = 0; if (state.screen !== 'map') showScreen('map'); }");
  assert(run("state.clan.eight.letters === 2 && state.resources.gold > 12000"));
});

test('los castillos humanos construyen y reclutan sin héroe', ({ run }) => {
  run("startChapterEightDirect(); sceneQueue.length = 0; state.hero = { x: 9, y: 24 }; state.bench.hero = { x: 10, y: 24 }; visitCastle(EIGHT_CASTLES[1]);");
  assert(run("state.screen === 'castle' && cityData().id === 'pass8' && !cityData().present() && cityData().remote"));
  run("showScreen('map'); state.hero = { x: 6, y: 24 }; visitCastle(EIGHT_CASTLES[1]);");
  assert(run("cityData().id === 'pass8'"), 'se ve el castillo pedido aunque el héroe esté en otro');
  run("showScreen('map'); state.flags.eightElfOwned = true; takeStronghold('linde8'); visitCastle(EIGHT_CASTLES[2]);");
  assert(run("state.screen === 'map'"), 'el élfico sigue pidiendo un héroe');
});

test('rama de la horda: de la decisión del III a sus capítulos', ({ run }) => {
  run("startHordeDirect(14); sceneQueue.length = 0;");
  assert(run("state.chapter === 14 && state.flags.choseStay && clanCity('horde14').built.has('raiderCamp') && battleBlocked('h4Clan').includes('90 soldados')"));
  run("state.army.clanRaiders = 100;");
  assert(run("battleBlocked('h4Clan') === '' && chooseFamily('elemental') && state.spells.includes('quake')"));
  run("state.flags.h4Clan = true; openHordeFindings(); sceneQueue.length = 0;");
  assert(run("state.flags.hordeDone && state.flags.scene_h4Audience"));
  run("startHordeChapter(15); sceneQueue.length = 0;");
  assert(run("battleBlocked('h5Hold').includes('posiciones') && battleBlocked('h5GateA') === ''"));
  run("startHordeChapter(16); sceneQueue.length = 0;");
  assert(run("clanCity('horde16').built.has('dwarfRunes') && clanCity('horde16').stock.dwarfGolem === 2 && !clanCity('horde16').remote"));
  assert(run("(state.hero = { x: 34, y: 3 }, !reachHordeGoal())"), 'al rey no se llega con los bastiones en pie');
  run("state.flags.h6FortA = state.flags.h6FortB = true; reachHordeGoal(); sceneQueue.length = 0;");
  assert(run("state.flags.hordeDone && state.flags.scene_h6Emerald"));
  run('saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame(); sceneQueue.length = 0;');
  assert(run("state.chapter === 16 && castleList()[0].id === 'horde16' && state.flags.h6King"));
  assert(run("mainChapter() === 3 && chronicleHorde().length === 6"), 'la crónica no cuenta la rama de las reliquias');
});

test('desde el IV de la horda, los castillos orcos obedecen sin héroe', ({ run }) => {
  for (const chapter of [14, 15, 17]) {
    run(`startHordeDirect(${chapter}); sceneQueue.length = 0; state.hero = { x: 10, y: 6 }; visitCastle(castleList()[0]);`);
    assert(run("state.screen === 'castle' && cityData().remote && !cityData().present()"), `capítulo ${chapter}`);
    run("showScreen('map')");
  }
  run("state.chapter = 2;");
  assert(run("!obeysFromAfar(STRONGHOLDS[0])"), 'antes de ser respetada, hace falta un héroe');
});

test('rama de la horda: escenas con sus personajes y un desvío por capítulo', ({ run }) => {
  assert(run("Object.values(HORDE).every(data => data.scenes.every(id => SCENES[id]))"));
  for (const chapter of [14, 15, 16, 17]) {
    run(`startHordeDirect(${chapter}); sceneQueue.length = 0; var extra = hordeData().extra;`);
    assert(run("hordeData().open.every(id => state.flags['scene_' + id]) && locations[extra.at].name === extra.name"), `llegada ${chapter}`);
    run("var [x, y] = extra.at.split(',').map(Number); state.hero = { x, y }; var before = JSON.stringify(state.resources);");
    assert(run("visitHordeExtra() && JSON.stringify(state.resources) !== before && !visitHordeExtra()"), `desvío ${chapter}`);
    run("sceneQueue.length = 0; for (const flag of Object.keys(hordeData().after)) state.flags[flag] = true; openHordeFindings(); sceneQueue.length = 0;");
    assert(run("hordeData().scenes.every(id => state.flags['scene_' + id])"), `todas las escenas ${chapter}`);
  }
});

test('rama de la horda: el VIII con castillos a elegir y su epílogo', ({ run }) => {
  run("startHordeDirect(8); sceneQueue.length = 0;");
  assert(run("state.chapter === 8 && state.move === 0 && takenStrongholds().length === 0"));
  assert(run("chooseEightCastles('orc', 'dwarf') && !chooseEightCastles('human', 'human')"));
  assert(run("clanCity('home8').look === 'clan' && clanCity('pass8').look === 'dwarf' && state.army.clanRaiders > 0 && state.bench.army.dwarfWarriors > 0 && clanCity('home8').remote && !clanCity('pass8').remote"));
  run('saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame(); sceneQueue.length = 0;');
  assert(run("clanCity('pass8').look === 'dwarf' && locations['8,6'].art.includes('enanos')"), 'la elección sobrevive al guardado');
  run("state.flags.captainDown = true; state.flags.pendingEnding = true; openEightFindings(); sceneQueue.length = 0;");
  assert(run("state.flags.scene_c8hPawn && !state.flags.scene_c8Pawn"));
  run("startChapterEightDirect(); sceneQueue.length = 0;");
  assert(run("!state.flags.choseStay && takenStrongholds().length === 2 && clanCity('pass8').look === 'human'"), 'la rama de las reliquias sigue igual');
});

test('cada capítulo tiene un mapa mayor, sin atajos y con todo alcanzable', ({ run }) => {
  run(`var probe = chapter => {
    setChapterMap(chapter);
    const [w, h, , , start] = MAP_GROWTH[chapter];
    // El puente del Consejo se abre al vencer a los Corrales y la Forja.
    if (chapter === 2) terrainOverrides['20,9'] = 'road';
    const seen = new Set([start]), queue = [start.split(',').map(Number)];
    while (queue.length) {
      const [cx, cy] = queue.shift();
      for (const [x, y] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
        const k = x + ',' + y;
        if (x < 0 || y < 0 || x >= W || y >= H || seen.has(k) || ['mountain', 'water'].includes(terrainAt(x, y))) continue;
        seen.add(k); queue.push([x, y]);
      }
    }
    const fresh = Object.keys(locations).filter(k => { const [x, y] = k.split(',').map(Number); return x > MAP_GROWTH[chapter].old[0] || y > MAP_GROWTH[chapter].old[1]; });
    return { size: W === w && H === h, fresh: fresh.length, lost: fresh.filter(k => !seen.has(k)).join(' ') };
  };
  const old = { 1: [20, 12], 2: [24, 14], 3: [24, 14], 4: [15, 11], 5: [20, 12], 6: [20, 12], 7: [20, 13], 8: [22, 14], 14: [20, 13], 15: [20, 13], 16: [20, 13], 17: [20, 13] };
  for (const [chapter, size] of Object.entries(old)) MAP_GROWTH[chapter].old = size;`);
  let previous = 0;
  for (const chapter of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const result = JSON.parse(run(`JSON.stringify(probe(${chapter}))`));
    assert(result.size && result.fresh >= 6, `capítulo ${chapter}: ${JSON.stringify(result)}`);
    assert.strictEqual(result.lost, '', `capítulo ${chapter}: sitios sin camino`);
    const area = run('W * H');
    assert(area > previous, `el ${chapter} es mayor que el anterior`);
    previous = area;
  }
  for (const chapter of [14, 15, 16, 17]) {
    run(`MAP_GROWTH[${chapter}].old = [0, 0];`);
    const result = JSON.parse(run(`JSON.stringify(probe(${chapter}))`));
    assert(result.size && !result.lost, `horda ${chapter}: ${JSON.stringify(result)}`);
    assert(run(`[...HORDE[${chapter}].foes, HORDE[${chapter}].goal].filter(Boolean).every(spot => locations[spot.at]) && [...HORDE[${chapter}].foes, HORDE[${chapter}].goal].some(spot => spot && Math.abs(Number(spot.at.split(',')[0]) - hordeHome(${chapter}).x) > 24)`), `horda ${chapter}: objetivos repartidos`);
  }
});

test('las fortalezas conquistadas quedan como castillos usables', ({ run }) => {
  for (const chapter of [14, 15, 16]) {
    run(`startHordeDirect(${chapter}); sceneQueue.length = 0;`);
    const ids = JSON.parse(run('JSON.stringify(hordeData().foes.map(foe => foe.id))'));
    for (const id of ids) {
      run(`state.flags.${id} = true; takeStronghold('${id}'); syncForts();`);
      assert(run(`(() => { const castle = castleList().find(entry => entry.id === '${id}'); state.hero = { x: Number(castle.at.split(',')[0]), y: Number(castle.at.split(',')[1]) }; return locations[castle.at].type === 'stronghold' && strongholdHere() === null ? false : strongholdHere().id === '${id}' && clanCity('${id}').units.length > 0 && clanCity('${id}').income() > 0; })()`), `${chapter}: ${id}`);
    }
  }
  run(`startChapterSevenDirect(); chooseCommand('elf'); sceneQueue.length = 0; state.flags.emberTaken = true; takeStronghold('ember'); syncForts();`);
  assert(run(`locations['5,23'].type === 'stronghold' && takenStrongholds().length === 3 && clanCity('ember').look === 'elf' && clanCity('ember').units.length > 0`), 'la Brasa sirve a quien la tomó');
});

test('las flechas saltan entre los castillos en los que se puede mandar', ({ run }) => {
  run(`startChapterEightDirect(); sceneQueue.length = 0; openStronghold();`);
  const first = run('cityData().id');
  run('stepCastle(1)');
  assert(run('cityData().id') !== first && run(`state.screen === 'castle'`), 'pasa al otro castillo');
  run('stepCastle(1)');
  assert.strictEqual(run('cityData().id'), first, 'y da la vuelta');
});

test('un héroe puede quedarse de guarnición y el otro tomar el mando', ({ run }) => {
  run(`startChapterEightDirect(); sceneQueue.length = 0; openStronghold();`);
  assert(run('Boolean(state.bench)'), 'hay dos héroes');
  const before = run('[leaderName(), cityData().id, key(state.hero.x, state.hero.y)].join("|")').split('|');
  run('stationLeader()');
  assert.strictEqual(run('benchName()'), before[0], 'se queda quien estaba');
  assert(run(`benchAt('${before[2]}') && state.bench.asleep`), 'y sigue en su castillo');
});

test('la dificultad hace crecer a los enemigos cada semana', ({ run }) => {
  run(`startChapterTwoDirect(); sceneQueue.length = 0;`);
  const scenario = run(`Object.values(locations).map(place => place.guard).find(Boolean)`);
  const size = () => run(`garrisonFor('${scenario}').troops.reduce((sum, troop) => sum + troop.count, 0)`);
  run(`state.difficulty = 'facil'; difficultyWeeks();`);
  const base = size();
  run(`state.day += 14;`);
  assert.strictEqual(size(), base, 'en fácil no cambia');
  run(`state.difficulty = 'leyenda'; difficultyWeeks();`);
  assert.strictEqual(run('difficultyGrowth()'), 0.15, 'sin castillo el enemigo no crece cada semana');
  run(`state.flags[encounterFlags.gate1] = true; takeStronghold('gate1'); state.day += 14;`);
  assert(Math.abs(run('difficultyGrowth()') - 0.27) < 1e-9, 'con castillo, crece cada semana');
  run(`state.day += 700;`);
  assert.strictEqual(run('difficultyGrowth()'), 0.45, 'tiene tope');
  assert.strictEqual(run(`reinforced([{ count: 1 }])[0].count`), 1, 'los jefes siguen siendo uno');
});

test('mapas I a III: los pasos no se rodean y una partida anterior vuelve a la entrada', ({ run }) => {
  run(`var around = (chapter, start, block, goal) => { setChapterMap(chapter); const seen = new Set([start]), queue = [start.split(',').map(Number)];
    while (queue.length) { const [a, b] = queue.shift(); for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      const k = x + ',' + y; if (x < 0 || y < 0 || x >= W || y >= H || seen.has(k) || k === block || ['mountain', 'water'].includes(terrainAt(x, y))) continue;
      seen.add(k); queue.push([x, y]); } }
    return seen.has(goal); };`);
  assert(!run("around(1, '2,4', '20,8', '25,8')"), 'la torre de la entrada se rodea');
  assert(!run("around(2, '1,9', '6,9', '12,9')"), 'la Puerta de Adentro se rodea');
  assert(!run("around(3, '6,9', '14,9', '19,9')"), 'el desfiladero se rodea');
  run("startChapterTwoDirect(); sceneQueue.length = 0; state.hero = { x: 12, y: 7 }; state.ownedSites = new Set(['4,5']); delete state.mapRev; saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame();");
  assert.strictEqual(run("[state.hero.x, state.hero.y, [...state.ownedSites].join(), state.mapRev].join()"), '1,9,4,7,5');
});

test('formato de mapa: el capítulo I es válido y los mapas rotos se rechazan', ({ run }) => {
  assert(run("JSON.stringify(MapFormat.check(CHAPTER_ONE_DATA)) === JSON.stringify({ errors: [], warnings: [] })"));
  assert(run("W === 26 && H === 16 && createInitialState().hero.x === 2 && locations['2,4'].type === 'castle' && locations['9,3'].guard === 'quarryBandits'"));
  run("globalThis.bad = change => { const data = JSON.parse(JSON.stringify(CHAPTER_ONE_DATA)); change(data); return MapFormat.check(data); };");
  assert(run("bad(d => { d.formato = 9; }).errors.length === 1"));
  assert(run("bad(d => { d.terreno[0] = 'X'.repeat(20); }).errors[0].includes('terreno')"));
  assert(run("bad(d => { d.piezas.push({ tipo: 'cofre', en: [2, 4], oro: 1 }); }).errors[0].includes('dos piezas')"));
  assert(run("bad(d => { d.piezas[0].nombre = '<img onerror=x>'; }).errors.length === 1"));
  assert(run("bad(d => { d.piezas = d.piezas.slice(1); }).errors.some(e => e.includes('no tiene castillo'))"));
  // Un muro de montaña delante de la salida: el castillo queda encerrado fuera.
  assert(run("bad(d => { d.terreno = d.terreno.map(row => row.slice(0, 5) + 'M' + row.slice(6)); d.jugadores[0].heroeEn = [10, 7]; d.piezas = d.piezas.filter(p => p.en[0] !== 5); }).errors.some(e => e.includes('no puede llegar'))"));
  assert(run("(() => { try { MapFormat.read({}); return false; } catch { return true; } })()"));
});

test('escaramuza: dueños de castillo, guardianes por fuerza y varios castillos humanos', ({ run }) => {
  assert(run("JSON.stringify(MapFormat.check(SKIRMISH_ONE_DATA)) === JSON.stringify({ errors: [], warnings: [] })"));
  run('startSkirmish(SKIRMISH_ONE_DATA); sceneQueue.length = 0;');
  assert(run("state.chapter === 0 && W === 20 && castleList().length === 4 && takenStrongholds().length === 1 && strongholdHere().name === 'Villa del Oeste'"));
  assert(run("cityData().hall === 'townHall' && cityData().stock.spearmen === 12 && castleIncome() === 100 && state.army.spearmen === 40"));
  assert(run("hostileEncounter(locations['5,9']) === 'c:5,9' && garrisonFor('c:17,5').troops.length === 4 && garrisonFor('g:13,8').troops.length === 2"));
  // Tomar un segundo castillo humano: ciudad propia, con su reserva y sus obras.
  run("Object.assign(state.hero, { x: 5, y: 9 }); startBattle('c:5,9'); endBattle('victory'); showScreen('map');");
  assert(run("takenStrongholds().length === 2 && state.skirmish.owners['c:5,9'] === 'j1' && strongholdHere().name === 'Fuerte del Molino' && castleIncome() === 200"));
  run("openStronghold(); const city = cityData(); construct(city.id, city.catalog.find(item => item.id === 'gallery'));");
  assert(run("state.clan.cities['c:5,9'].built.includes('gallery') && !state.clan.cities['c:2,5'].built.includes('gallery')"));
  run("state.skirmish.rival.rest = 999; showScreen('map'); for (let i = 0; i < 7; i++) { state.asleep = true; endDay(); if (state.screen !== 'map') showScreen('map'); }");
  assert(run("state.clan.cities['c:2,5'].stock.spearmen > 12"));
  run('saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame(); sceneQueue.length = 0;');
  assert(run("state.chapter === 0 && takenStrongholds().length === 2 && locations['13,2'].guard === 'g:13,2'"));
  assert(!run('state.flags.pendingEnding'));
  run("Object.assign(state.hero, { x: 17, y: 5 }); startBattle('c:17,5'); endBattle('victory');");
  assert(run('skirmishWon() && state.flags.pendingEnding'));
  run('openStoryEnding();');
  assert(run('!state.flags.pendingEnding'));
  run("Object.assign(state.hero, { x: 10, y: 1 }); startBattle('c:10,1'); endBattle('defeat');");
  assert(run("state.hero.x === 2 && state.army.spearmen === 8"));
});

test('escaramuza: el rival recluta, toma minas y castillos, se le vence y puede ganar', ({ run }) => {
  run('startSkirmish(SKIRMISH_ONE_DATA); sceneQueue.length = 0; globalThis.turn = () => { const events = { lines: [], fight: false }; state.day += 1; rivalTurn(events); return events; };');
  assert(run("rivalAlive() && state.skirmish.guard['c:17,5'].clanRaiders > 0 && tileLocation(17, 5).guard === 'c:17,5'"));
  run('for (let i = 0; i < 14; i++) turn();');
  assert(run('skirmishCastles().filter(rivalOwns).length >= 2 && state.skirmish.rival.sites.length >= 1'), 'sale de casa y conquista');
  // Fuera de un castillo se le puede atacar, y al vencerle vuelve a la semana.
  run("state.skirmish.over = null; Object.assign(state.skirmish.rival, { x: 3, y: 5, army: { clanRaiders: 5 } }); Object.assign(state.hero, { x: 3, y: 5 });");
  assert(run("tileLocation(3, 5).guard === 'rival' && garrisonFor('rival').troops[0].count === 5 && foeFor('rival').name === 'Caudillo Urzag'"));
  run("startBattle('rival'); endBattle('victory'); showScreen('map');");
  assert(run('!rivalAlive() && state.skirmish.rival.returnDay === state.day + 7'));
  run('for (let i = 0; i < 7; i++) turn();');
  assert(run('rivalAlive()'), 'reúne un ejército nuevo');
  // Perder dentro de tu último castillo acaba la partida.
  run("startSkirmish(SKIRMISH_ONE_DATA); sceneQueue.length = 0; Object.assign(state.skirmish.rival, { x: 2, y: 5, army: { clanRaiders: 200 } }); startBattle('rival'); endBattle('defeat');");
  assert(run("takenStrongholds().length === 0 && state.skirmish.over === 'lost' && state.flags.pendingEnding && state.battle.summary.includes('Villa del Oeste cae')"));
  // Un rival muy superior toma un castillo vacío; sin castillos hay una semana de plazo.
  run("startSkirmish(SKIRMISH_ONE_DATA); sceneQueue.length = 0; Object.assign(state.hero, { x: 9, y: 5 }); Object.assign(state.skirmish.rival, { x: 3, y: 5, army: { clanRaiders: 200 } });");
  run('for (let i = 0; i < 3 && takenStrongholds().length; i++) turn();');
  assert(run('takenStrongholds().length === 0 && !state.skirmish.over'));
  run('state.skirmish.rival.rest = 999; for (let i = 0; i < 7; i++) turn();');
  assert(run("state.skirmish.over === 'lost'"));
});

test('escaramuzas del juego: cinco pueblos, mapas sin avisos de error y cada castillo funciona', ({ run }) => {
  assert.strictEqual(run("SKIRMISH_MAPS.map(map => MapFormat.check(map).errors.join()).join('')"), '');
  assert.strictEqual(run("[...new Set(SKIRMISH_MAPS.map(map => map.jugadores[0].faccion))].sort().join()"), 'demonio,elfo,enano,humano,orco');
  run("for (const map of SKIRMISH_MAPS) { startSkirmish(map); sceneQueue.length = 0; for (const castle of skirmishCastles()) { const city = clanCity(castle.id); if (!city.units.length || !garrisonFor(castle.id).troops.length) throw new Error(map.nombre + ' ' + castle.name); } for (let n = 0; n < 8; n++) { state.day += 1; rivalTurn({ lines: [], fight: false }); } }");
  run("startSkirmish(SKIRMISH_MAPS.find(map => map.jugadores[0].faccion === 'demonio')); sceneQueue.length = 0;");
  assert(run("state.army.demonImp > 0 && clanCity(skirmishCastles()[0].id).units.length === 5"));
  run("const house = state.skirmish.map.piezas.find(piece => piece.clase === 'house').en; Object.assign(state.hero, { x: house[0], y: house[1] });");
  const before = run('JSON.stringify(state.resources)');
  run("skirmishAction(locations[key(state.hero.x, state.hero.y)]).run();");
  assert.notStrictEqual(run('JSON.stringify(state.resources)'), before);
  assert(run("skirmishAction(locations[key(state.hero.x, state.hero.y)]).disabled"));
});

test('escaramuza: se elige pueblo y héroe, con sus atributos, y el enemigo también', ({ run }) => {
  assert.strictEqual(run("Object.values(HERO_ROSTER).flat().filter(hero => !PORTRAITS[hero[0]]).map(hero => hero[0]).join()"), '');
  run("openSkirmishSetup(SKIRMISH_ONE_DATA); chooseSide('j1', 'enano', 'Durna'); chooseSide('j2', 'demonio', 'El Azuzador'); startFromSetup(); sceneQueue.length = 0;");
  assert(run("state.army.dwarfWarriors > 0 && leaderName() === 'Durna' && state.heroStats.defense === 4 && state.skills.armorer === 1 && state.spells.includes('stoneskin')"));
  assert(run("BOSSES.rival.name === 'El Azuzador' && rival().army.demonImp > 0 && clanCity(takenStrongholds()[0].id).look === 'dwarf'"));
  run("saveGame(true); Object.assign(state, createInitialState()); setChapterMap(1); loadGame();");
  assert(run("leaderName() === 'Durna' && BOSSES.rival.name === 'El Azuzador'"));
  run('startChapterFourDirect();');
  assert.strictEqual(run('leaderName()'), 'Mara');
});

test('escaramuza: los castillos obedecen sin héroe y se salta entre ellos también desde el principal', ({ run }) => {
  run("startSkirmish(SKIRMISH_MAPS.find(map => map.jugadores[0].faccion === 'orco'), { test: true }); sceneQueue.length = 0; for (const castle of skirmishCastles()) { state.flags[castle.flag] = true; state.skirmish.owners[castle.id] = 'j1'; }");
  assert(run('takenStrongholds().length > 1 && takenStrongholds().every(castle => clanCity(castle.id).remote)'));
  run('visitCastle(takenStrongholds().find(castle => castle.at === key(state.hero.x, state.hero.y)));');
  assert.strictEqual(run('state.screen'), 'castle');
  assert.strictEqual(run('reachableCastles().length'), run('takenStrongholds().length'));
  assert.strictEqual(run("document.querySelector('#castle-nav').hidden"), false);
  run('stepCastle(1);');
  assert(run('!cityData().present() && cityData().remote'));
});

test('escaramuza: la guarnición defiende el castillo, sola o junto al héroe', ({ run }) => {
  run("startSkirmish(SKIRMISH_MAPS.find(map => map.jugadores[0].faccion === 'orco'), { test: true }); sceneQueue.length = 0; var home = takenStrongholds()[0]; var kind = SKIRMISH_TIERS.orco[0];");
  run("state.hero = { x: 0, y: 0 }; state.garrisons[home.id] = { [kind]: 200 }; rival().army = { [SKIRMISH_TIERS[rivalFaction()][0]]: 5 }; var events = { lines: [] }; rivalFight(home.id, events);");
  assert(run("state.flags[home.flag] && state.garrisons[home.id][kind] > 0 && events.lines[0].includes('guarnición')"));
  run("var [x, y] = home.at.split(',').map(Number); state.hero = { x, y }; state.army = { [kind]: 10 }; state.garrisons[home.id] = { [kind]: 30 }; rival().army = { [SKIRMISH_TIERS[rivalFaction()][0]]: 3 }; rival().x = x; rival().y = y; startBattle('rival', { x, y }, true);");
  assert.strictEqual(run("state.battle.units.filter(unit => unit.side === 'player').reduce((sum, unit) => sum + unit.count, 0)"), 40);
  run("var total = { [kind]: 20 }; returnGarrison(state.battle, total);");
  assert(run("total[kind] === 5 && state.garrisons[home.id][kind] === 15"));
});

test('editor: crear, pintar, colocar, revisar, guardar y probar un mapa sin tocar la partida', ({ run, store }) => {
  run("globalThis.map = editorBlank(20, 12, 'Prueba');");
  assert(run("MapFormat.check(map).errors.length === 0 && MapFormat.check(map).warnings.length === 2"), 'sin minas, avisa a los dos bandos');
  assert(run('editorLine([2, 0], [2, 5]).length === 6 && editorLine([0, 0], [3, 3])[1][0] === 1'));
  run("editorPlace(map, 'mina', 3, 6); editorPlace(map, 'mina', 16, 6);");
  assert(run('MapFormat.check(map).warnings.length === 0'));
  run("editorPlace(map, 'guardian', 4, 6).fuerza = 'fuerte'; editorPlace(map, 'cofre', 12, 2);");
  assert(run("MapFormat.check(map).warnings.length === 1 && editorMessage(MapFormat.check(map).warnings[0]).includes('salida de tu bando (columna 5, fila 7)')"));
  run("editorPaint(map, editorRect([9, 0], [9, 11]), 'M');");
  assert(run("MapFormat.check(map).errors.length > 0 && map.terreno[5][9] === 'M' && editorFill(map, [0, 0]).length === 9 * 12"), 'una muralla entera separa a los bandos');
  assert(run("typeof editorPlace(map, 'cofre', 9, 5) === 'string' && typeof editorPlace(map, 'cofre', 3, 6) === 'string'"));
  run("const own = editorPieceAt(map, 1, 6); editorMove(map, own, 1, 3);");
  assert(run("map.jugadores[0].heroeEn[1] === 3"), 'el héroe se va con su castillo');
  run("editorSetFaction(map, 'j2', 'elfo'); editorSetFaction(map, 'j1', 'orco');");
  assert(run("editorPieceAt(map, 18, 6).faccion === 'elfo' && editorPieceAt(map, 1, 3).faccion === 'orco'"));
  run("editorPaint(map, editorRect([9, 6], [9, 6]), '=');");
  assert(run('MapFormat.check(map).errors.length === 0'), 'un paso lo arregla');
  assert(run("saveStoredMap('a', map) && storedMaps().length === 1 && storedMaps()[0].data.nombre === 'Prueba'"));
  run("saveGame(true); globalThis.before = localStorage.getItem(SAVE_KEY); startSkirmish(map, { test: true }); sceneQueue.length = 0;");
  assert(run("state.chapter === 0 && state.army.clanRaiders === 40 && BOSSES.rival.name === 'Dama Saelin' && state.skirmish.rival.army.elfScouts === 24"));
  run("for (let i = 0; i < 5; i++) { state.asleep = true; endDay(); if (state.screen !== 'map') showScreen('map'); } autosaveWeek();");
  assert(run('localStorage.getItem(SAVE_KEY) === before && localStorage.getItem(`${SAVE_KEY}-week`) === null && !saveGame(true)'));
  run("localStorage.setItem(MAPS_KEY, 'no es json');");
  assert(run('storedMaps().length === 0'));
});

test('capítulo IV: Cantoalba repone tropas cada semana', ({ run }) => {
  run('startChapterFourDirect(); sceneQueue.length = 0;');
  run('globalThis.before = state.recruitStock.spearmen; for (let i = 0; i < 7; i++) { state.asleep = true; endDay(); }');
  assert(run("state.recruitStock.spearmen === before + weeklyGrowth(recruitData.find(unit => unit.id === 'spearmen'))"));
});

test('cada capítulo sortea de 3 a 5 manadas que no cierran el paso', ({ run }) => {
  run('beastsEnabled = true; let seed = 5; syncBeasts(() => (seed = (seed * 16807) % 2147483647) / 2147483647);');
  assert(run('state.wild.packs.length >= 3 && state.wild.packs.length <= 5'));
  assert(run("state.wild.packs.every(p => !locations[key(p.x, p.y)] && terrainAt(p.x, p.y) !== 'road' && tileLocation(p.x, p.y).type === 'beast')"));
  const before = run('JSON.stringify(state.wild.packs)');
  run('syncBeasts(); saveGame(true); state.wild = null; loadGame();');
  assert.strictEqual(run('JSON.stringify(state.wild.packs)'), before);
});

test('el druida doma media manada y la maga se queda con su esencia', ({ run }) => {
  run("state.wild = { sig: beastSignature(), packs: [{ x: 9, y: 9, kind: 'beastWolf', count: 9, gone: false }, { x: 15, y: 9, kind: 'beastBear', count: 3, gone: false }] }; state.army.spearmen = 60; state.heroMagic = 10;");
  run("state.study = { family: 'arcane', staff: 'druid' };");
  assert.strictEqual(run('beastPath()'), 'druid');
  assert.strictEqual(run("tameBeasts('beast0')"), 5);
  assert(run('state.army.beastWolf === 5 && state.heroMagic === 6 && state.wild.packs[0].gone && !tileLocation(9, 9)'));
  run('state.heroMagic = 0;');
  assert.strictEqual(run("tameBeasts('beast1')"), 0);
  run("state.study.staff = 'mage'; state.drained = 1; state.heroStats.power = 2;");
  const reward = run("beastVictory({ scenario: 'beast1' })");
  assert.strictEqual(reward.essence, 1);
  assert.strictEqual(run('state.heroStats.power'), 3);
  run("state.study = { family: 'arcane', staff: null }; state.flags.choseStay = false;");
  assert.strictEqual(run('beastPath()'), null);
  run('state.flags.choseStay = true;');
  assert.strictEqual(run('beastPath()'), 'druid');
});

test('cada bestia tiene su dibujo', ({ run }) => {
  for (const id of run("Object.keys(BEASTS).join(' ')").split(' ')) assert(require('fs').existsSync(`outputs/prototipo/${run(`spriteArt['${id}']`)}`), id);
});

test('la manada domada pasa de capítulo en capítulo', ({ run }) => {
  run('startChapterTwoDirect(); state.army.beastWolf = 5; state.garrisons.gate1 = { beastBear: 2 }; startChapterThree();');
  assert(run('state.chapter === 3 && state.army.beastWolf === 5 && state.army.beastBear === 2 && !state.garrisons.gate1.beastBear'));
  run('startChapterFour();');
  assert(run('state.army.beastWolf === 5 && state.army.beastBear === 2'));
  run('startChapterSeven();');
  assert(run('state.army.beastWolf === 5'), 'tras repartir un ejército nuevo');
  run("chooseCommand(Object.keys(SEVEN_COMMANDS)[0]);");
  assert(run('state.army.beastWolf === 5 && state.army.beastBear === 2'));
});

test('la primera manada del II o del III anticipa al druida, una sola vez', ({ run }) => {
  run("startChapterTwoDirect(); sceneQueue.length = 0; state.wild = { sig: beastSignature(), packs: [{ x: 9, y: 9, kind: 'beastWolf', count: 9, gone: false }] };");
  run("beastVictory({ scenario: 'beast0' })");
  assert(run('state.flags.beastLore && state.flags.scene_c2Beasts'));
  run("startChapterThree(); state.wild.packs[0] = { x: 9, y: 9, kind: 'beastWolf', count: 9, gone: false }; beastVictory({ scenario: 'beast0' });");
  assert(run('!state.flags.scene_c3Beasts'));
});

test('las tropas élficas usan su propio dibujo', ({ run }) => {
  assert(run("elfUnits.every(unit => unitSprite(unit.id).style.backgroundImage === `url(\"art/elfos/${unit.id}.webp\")`)"));
  assert(require('fs').readdirSync('outputs/prototipo/art/elfos').length === 12);
});

test('cada edificio élfico tiene su dibujo', ({ run }) => {
  assert(run('elfBuildings.length === 28 && elfBuildings.every(item => item.artFile === `art/elfos-edificios/${item.id.replace(/^mageGuild[345]$/, "mageGuild2")}.webp`)'));
  for (const id of run("elfBuildings.map(item => item.id).join(' ')").split(' ')) assert(require('fs').existsSync(`outputs/prototipo/art/elfos-edificios/${id.replace(/^mageGuild[345]$/, 'mageGuild2')}.webp`), id);
});

test('cada dibujo enano existe', ({ run }) => {
  const files = run("[...dwarfUnits.map(u => spriteArt[u.id]), ...dwarfBuildings.map(item => item.artFile), HORDE_CITY.dwarf.art].join(' ')").split(' ');
  assert.equal(files.length, 41);
  for (const file of files) assert(require('fs').existsSync(`outputs/prototipo/${file}`), file);
});

test('los enanos tienen gremio de cinco niveles y mejoran sus seis tropas', ({ run }) => {
  assert(run("dwarfEvolutions.length === 6 && DWARF_CITY.training === 'dwarfDrill' && dwarfBuildings.filter(item => item.id.startsWith('mageGuild')).length === 5"));
  assert(run("dwarfEvolutions.every(e => { const a = dwarfUnits.find(u => u.id === e.from).battle, b = dwarfUnits.find(u => u.id === e.to).battle; return b.hp > a.hp && b.attack > a.attack && b.defense > a.defense; })"));
  assert(run("dwarfBuildings.every(item => (item.needs || []).every(need => dwarfBuildings.some(other => other.id === need)))"));
  assert(run("dwarfBuildings.filter(item => !item.upgradeOf).every(item => CITY_SCENES.dwarf[item.id])"));
});

test('las seis tropas humanas mejoran y las piezas de asedio disparan a la puerta', ({ run }) => {
  assert(run("evolveData.length === 6 && evolveData.every(e => { const a = armyUnits().find(u => u.id === e.from).battle, b = armyUnits().find(u => u.id === e.to).battle; return b.hp > a.hp && b.attack > a.attack && b.defense > a.defense; })"));
  run("state.army.royalTrebuchets = 2; startBattle('towerOne', { x: 2, y: 4 }); CombatRules.begin(state.battle);");
  run("const siege = state.battle.units.find(u => u.kind === 'royalTrebuchets'); state.battle.activeId = siege.id; globalThis.shot = CombatRules.act(state.battle, { type: 'breach', x: +Object.keys(state.battle.gates)[0].split(',')[0], y: +Object.keys(state.battle.gates)[0].split(',')[1] }); globalThis.left = siege.shots;");
  assert(run('shot && left === 11'));
  for (const id of ['champions', 'oathKnights', 'royalTrebuchets', 'royalGriffins']) assert(require('fs').existsSync(`outputs/prototipo/${run(`spriteArt['${id}']`)}`), id);
});

test('un clic marca la casilla y el doble clic viaja hasta ella', ({ run }) => {
  run("canAnimateWalk = () => false; const next = [[3, 4], [2, 3], [2, 5]].map(([x, y]) => ({ x, y })).find(c => pathTo(c.x, c.y)); globalThis.goal = next; globalThis.start = { ...state.hero }; tileClick(goal.x, goal.y);");
  assert(run('state.selected.x === goal.x && state.selected.y === goal.y && state.hero.x === start.x && state.hero.y === start.y'), 'un clic no mueve');
  run('tileClick(goal.x, goal.y)');
  assert(run('state.hero.x === goal.x && state.hero.y === goal.y'), 'el doble clic no movió');
});

test('cada retrato con nombre tiene su archivo', ({ run }) => {
  for (const [name, file] of Object.entries(JSON.parse(run('JSON.stringify(PORTRAITS)')))) assert(require('fs').existsSync(`outputs/prototipo/art/retratos/${file}.webp`), name);
  assert(run('portraitImg("Hydro").src.endsWith("art/retratos/hydro.webp")'));
});

test('el rey y el demonio salen en la crónica solo cuando se revelan', ({ run }) => {
  const faces = () => run(`(() => { const all = []; const walk = node => { if (typeof node.alt === 'string' && node.alt) all.push(node.alt); (node.children || []).forEach(walk); }; [...chronicleChapterFour(), ...(state.chapter === 6 ? chronicleChapterSix() : [])].forEach(walk); return all.join(); })()`);
  run('startChapterFourDirect()');
  assert(faces() === '', faces());
  run('state.flags.curseKnown = true');
  assert(faces() === "El rey", "rey: [" + faces() + "]");
  run('startChapterSixDirect(); state.flags.curseKnown = true; state.flags.hydroBeaten = true');
  assert(faces() === 'El rey,Nhazir', faces());
});

const warStart = "startChapterTwoDirect(); sceneQueue.length = 0; state.flags[encounterFlags.gate1] = true; takeStronghold('gate1'); state.hero = { x: 2, y: 9 }; difficultyWeeks();";
const day = "var ev = { lines: [] }; state.day += 1; moveWarlords(ev); ";

test('capitanes: en fácil no salen y en las demás dificultades salen a su tiempo', ({ run }) => {
  run(warStart + " state.difficulty = 'facil';");
  run(`for (let i = 0; i < 20; i++) { ${day} }`);
  assert(!run('state.captains'), 'en fácil no hay capitanes');
  for (const [level, count, first] of [['medio', 1, 7], ['dificil', 2, 7], ['leyenda', 3, 4]]) {
    run(`state.difficulty = '${level}'; state.day = 1; state.growthFrom = null; state.captains = null; difficultyWeeks();`);
    run(`for (let i = 0; i < ${first - 1}; i++) { ${day} }`);
    assert.strictEqual(run('state.captains.list.length'), count, level);
    assert.strictEqual(run('state.captains.list.filter(c => c.x != null).length'), 0, `${level}: todavía no`);
    run(day);
    assert.strictEqual(run('state.captains.list.filter(c => c.x != null).length'), 1, `${level}: sale el primero`);
  }
});

test('capitanes: ocupan un castillo sin guarnición y se recupera peleando', ({ run }) => {
  run(warStart + " state.difficulty = 'leyenda'; state.ownedSites = new Set();");
  run(`for (let i = 0; i < 25 && !warlordHolds('gate1'); i++) { ${day} }`);
  assert(run("warlordHolds('gate1')"), 'no tomó el castillo');
  assert(run("takenStrongholds().length === 0 && state.flags.gateTaken"), 'no produce, pero la historia sigue igual');
  assert(run("hostileEncounter(tileLocation(6, 9)) === 'occupied_gate1' && garrisonFor('occupied_gate1').troops.length > 0"));
  run("saveGame(true); Object.assign(state, createInitialState()); loadGame();");
  assert(run("warlordHolds('gate1')"), 'se guarda');
  run("state.hero = { x: 6, y: 9 }; startBattle('occupied_gate1', { x: 5, y: 9 }); endBattle('victory');");
  assert(run("!warlordHolds('gate1') && takenStrongholds().length === 1"), 'recuperado');
});

test('capitanes: vencido, vuelve a la semana; sin su fortaleza, no vuelve', ({ run }) => {
  run(warStart + " state.difficulty = 'medio'; state.army.clanRaiders = 500;");
  run(`for (let i = 0; i < 8; i++) { ${day} }`);
  assert(run('state.captains.list[0].x != null'));
  run("startBattle('warlord0', { x: 2, y: 9 }); endBattle('victory');");
  assert(run('state.captains.list[0].x === null && state.captains.list[0].back === state.day + 7 && !state.flags.undefined'));
  run(`for (let i = 0; i < 6; i++) { ${day} }`);
  assert(run('state.captains.list[0].x === null'), 'aún no vuelve');
  run(day);
  assert(run('state.captains.list[0].x != null'), 'vuelve');
  run(`state.flags[encounterFlags.forge] = true; ${day}`);
  assert(run('state.captains.list[0].x === null && state.captains.list[0].gone'));
});

test('capitanes: un mes en cada capítulo sin errores', ({ run }) => {
  for (const start of ['startChapterTwoDirect()', 'startChapterThreeDirect()', 'startChapterFiveDirect()', 'startChapterSixDirect()', 'startChapterSevenDirect()', 'startChapterEightDirect()', 'startHordeDirect(14)', 'startHordeDirect(15)', 'startHordeDirect(16)', 'startHordeDirect(17)']) {
    run(`Object.assign(state, createInitialState()); ${start}; sceneQueue.length = 0; state.difficulty = 'leyenda';
      if (state.chapter === 2) { state.flags[encounterFlags.gate1] = true; takeStronghold('gate1'); }
      if (!warlordCastles().length) for (const castle of castleList()) if (!castle.id.match(/ember|chains|sunken/)) { state.flags[castle.flag] = true; takeStronghold(castle.id); }
      state.captains = null; state.growthFrom = null; difficultyWeeks();`);
    run(`for (let i = 0; i < 30; i++) { ${day} state.flags.warlordDefeat = false; }`);
    assert(run('state.captains.list.length > 0'), `${start}: sin capitanes`);
    assert(run('state.captains.list.some(c => c.x != null || c.back > 0 || Object.keys(state.captains.occupied).length)'), `${start}: no salieron`);
    run('for (const c of state.captains.list) if (c.x != null) garrisonFor(c.id); renderMap();');
  }
});

console.log(`${passed} pruebas del juego correctas`);
