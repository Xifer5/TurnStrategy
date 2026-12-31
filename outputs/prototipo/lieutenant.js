// El lugarteniente orco: segundo héroe del capítulo II.
// El héroe activo ocupa state.hero, army, move…; el otro espera en state.bench y al alternar se intercambian.
const LIEUTENANT = { name: 'Gorak', cost: 1500, escort: { clanRaiders: 8 }, attack: 3, defense: 2 };
const BENCH_FIELDS = ['hero', 'army', 'move', 'asleep', 'destination', 'lastSafePosition', 'equipment'];
const emptyEquipment = () => Object.fromEntries(equipmentSlots.map(([slot]) => [slot, null]));
// Lo que llevaba puesto un héroe que deja la expedición vuelve a la mochila común.
function returnBenchItems() { state.inventory.push(...Object.values(state.bench?.equipment || {}).filter(Boolean)); }
const leaderName = () => isLieutenant() ? LIEUTENANT.name : typeof heroName === 'function' ? heroName() : 'Mara';
const benchName = () => isLieutenant() ? 'Mara' : LIEUTENANT.name;
const leaderSprite = lieutenant => unitSprite(lieutenant ? LIEUTENANT.sprite || 'clanBreakers' : typeof skirmishHero === 'function' && skirmishHero()?.[5] || 'hero');
const lieutenantCombat = () => ({ attack: LIEUTENANT.attack + equipmentBonus('attack'), defense: LIEUTENANT.defense + equipmentBonus('defense'), magic: LIEUTENANT.magic || 0, power: LIEUTENANT.power || 1, schools: { ...LIEUTENANT.schools }, morale: LIEUTENANT.morale || 0, luck: 0, offense: 0, archery: 0, armorer: 0 });
const maraArmy = () => isLieutenant() ? state.bench.army : state.army;
const benchAt = k => Boolean(state.bench && key(state.bench.hero.x, state.bench.hero.y) === k);
const heroesTogether = () => Boolean(state.bench && Math.abs(state.hero.x - state.bench.hero.x) + Math.abs(state.hero.y - state.bench.hero.y) <= 1);

function swapHeroes() {
  for (const field of BENCH_FIELDS) [state[field], state.bench[field]] = [state.bench[field], state[field]];
  state.leader = isLieutenant() ? 'mara' : 'lieutenant';
}
function switchHero() {
  if (!state.bench || state.battle && !state.battle.result) return;
  swapHeroes();
  state.selected = { ...state.hero };
  centerMapAt(state.hero.x, state.hero.y);
  renderMap(); saveGame(true);
  notify(`Ahora mueves a ${leaderName()}.`);
}
// Si cae, se pierde: habrá que pagar otro.
function loseLieutenant() {
  swapHeroes();
  returnBenchItems();
  state.bench = null;
  state.selected = { ...state.hero };
}
function hireBlocked() {
  if (state.bench) return `${LIEUTENANT.name} ya está contigo.`;
  if (!strongholdHere() || (elfChapter() && strongholdHere().id !== 'ally')) return elfChapter() ? 'Solo se la recluta en el Bastión del Anillo.' : 'Mara debe estar en el castillo.';
  return state.resources.gold < LIEUTENANT.cost ? 'Oro insuficiente.' : '';
}
function hireLieutenant() {
  if (hireBlocked()) return false;
  state.resources.gold -= LIEUTENANT.cost;
  const army = Object.fromEntries(Object.keys(state.army).map(kind => [kind, 0]));
  state.bench = { hero: { ...state.hero }, army: { ...army, ...LIEUTENANT.escort }, move: MAX_MOVE, asleep: false, destination: null, lastSafePosition: { ...state.hero }, equipment: emptyEquipment() };
  saveGame(true);
  return true;
}
// Motivo por el que el héroe activo no puede entrar en combate.
function battleBlocked(scenario) {
  if (isLieutenant() && scenario === 'sorcerer') return 'Al santuario tiene que entrar Mara.';
  if (isLieutenant() && STRONGHOLDS.some(castle => castle.id === scenario)) return `Los castillos los asalta Mara: los clanes no reconocen una victoria de ${LIEUTENANT.name} en su nombre.`;
  if (sixBlocked(scenario)) return sixBlocked(scenario);
  if (hordeBlocked(scenario)) return hordeBlocked(scenario);
  if (sevenBlocked(scenario)) return sevenBlocked(scenario);
  if (eightBlocked(scenario)) return eightBlocked(scenario);
  return armyGroups().length ? '' : `${leaderName()} no lleva tropas: no puede combatir.`;
}

// --- Castillos lejanos ---
// Sin un héroe delante los orcos no obedecen; como señora de clan, Mara ya puede ordenar obras de lejos.
const remoteOrders = () => (state.chapter === 2 || state.chapter === 3) && Boolean(state.clan?.title);
// En la escaramuza todos los castillos obedecen sin héroe. En la campaña, los humanos. Los orcos también desde el IV de la horda: Mara ya es jefa de clan y la respetan.
const clanRespects = () => state.chapter >= 14 || (state.chapter === 8 && Boolean(state.flags.choseStay));
const obeysFromAfar = castle => Boolean(castle) && (state.chapter === 0 || castle.culture === 'human' || castle.city?.look === 'human' || (!castle.culture && !castle.city && clanRespects()));
const farWarning = () => `Sin ${state.bench ? `Mara ni ${LIEUTENANT.name}` : 'Mara'} ${state.chapter === 3 ? 'en el campamento, nadie entrega reclutas' : 'delante, aquí nadie mueve una piedra'}.`;
function visitCastle(castle) {
  // Por id: en la escaramuza la lista de castillos se crea de nuevo en cada consulta.
  if (strongholdHere()?.id === castle.id) openStronghold();
  else if (benchAt(castle.at)) { switchHero(); openStronghold(); }
  else if (remoteOrders() || obeysFromAfar(castle)) showStronghold(castle);
  else { focusMissionTarget(castle.at); notify(farWarning()); }
}

// --- Panel del mapa ---
function renderHeroRoster() {
  const maraSlot = document.querySelector('.hero-selector'), slots = document.querySelector('#lieutenant-roster');
  const moves = isLieutenant() ? state.bench.move : state.move;
  const most = moveLimit(false, maraEquipment());
  document.querySelector('#movement-left').textContent = moves;
  document.querySelector('#movement-max').textContent = most;
  document.querySelector('#movement-bar').style.width = `${Math.min(100, moves / most * 100)}%`;
  maraSlot.classList.toggle('active', !isLieutenant() && Boolean(state.bench));
  slots.replaceChildren();
  document.querySelector('#map-center-hero').textContent = `◎ ${leaderName()}`;
  renderHeroCard();
  if (state.chapter < 2 || !state.bench) return;
  const slot = document.createElement('button'), art = document.createElement('span'), info = document.createElement('span');
  const left = isLieutenant() ? state.move : state.bench.move;
  slot.type = 'button';
  slot.className = `roster-slot lieutenant-slot${isLieutenant() ? ' active' : ''}`;
  slot.title = isLieutenant() ? `Ficha de ${LIEUTENANT.name} (H)` : `Mover a ${LIEUTENANT.name}`;
  art.className = 'roster-portrait';
  art.append(portraitImg(LIEUTENANT.name));
  info.className = 'roster-info';
  info.innerHTML = `<span class="roster-name">${LIEUTENANT.name}</span><span class="move-count">➤ ${left}/${moveLimit(true, isLieutenant() ? state.equipment : state.bench.equipment)}</span>`;
  slot.append(art, info);
  slot.onclick = () => isLieutenant() ? openHeroSheet() : switchHero();
  slots.append(slot);
  if (heroesTogether()) {
    const exchange = document.createElement('button');
    exchange.type = 'button';
    exchange.className = 'exchange-button';
    exchange.textContent = '⇄ Tropas';
    exchange.title = 'Intercambiar tropas entre los dos héroes';
    exchange.onclick = openExchange;
    slots.append(exchange);
  }
}

// --- Intercambio de tropas ---
function passTroops(kind, toBench, count) {
  if (!heroesTogether()) return false;
  const from = toBench ? state.army : state.bench.army, to = toBench ? state.bench.army : state.army;
  const amount = Math.min(count, from[kind] || 0);
  if (amount < 1 || !hasRoom(to, kind)) return false;
  from[kind] -= amount;
  to[kind] = (to[kind] || 0) + amount;
  saveGame(true);
  return true;
}
function renderExchange() {
  const mine = state.army, other = state.bench.army;
  document.querySelector('#exchange-title').textContent = `${leaderName()} ⇄ ${benchName()}`;
  document.querySelector('#exchange-list').replaceChildren(...armyUnits().filter(unit => mine[unit.id] || other[unit.id]).map(unit => {
    const row = document.createElement('div'), label = document.createElement('span');
    row.className = 'exchange-row';
    label.className = 'exchange-unit';
    label.append(unitSprite(unit.id), document.createTextNode(unit.name));
    const side = (army, toBench, arrow, target) => {
      const cell = document.createElement('span'), count = document.createElement('b');
      cell.className = 'exchange-side';
      count.textContent = army[unit.id] || 0;
      cell.append(count, ...[['Todo', army[unit.id] || 0], ['Mitad', Math.ceil((army[unit.id] || 0) / 2)]].map(([text, amount]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${text} ${arrow}`;
        button.setAttribute('aria-label', `Pasar ${text.toLowerCase()} de ${unit.name} a ${target}`);
        button.disabled = !army[unit.id] || !hasRoom(toBench ? other : mine, unit.id);
        button.onclick = () => { passTroops(unit.id, toBench, amount); renderExchange(); renderMap(); };
        return button;
      }));
      return cell;
    };
    row.append(side(mine, true, '▶', benchName()), label, side(other, false, '◀', leaderName()));
    return row;
  }));
}
function openExchange() {
  if (!heroesTogether()) return;
  renderExchange();
  document.querySelector('#exchange-dialog').showModal();
}

// --- Contratarlo desde un castillo del clan ---
function renderHireButton() {
  const button = document.querySelector('#tv-lieutenant');
  button.hidden = (state.chapter !== 2 && !elfChapter()) || Boolean(state.bench) || (state.chapter === 6 && state.clan?.six?.fate === 'counselor');
  if (button.hidden) return;
  button.querySelector('span').textContent = elfChapter() ? 'Capitana' : 'Lugarteniente';
  button.title = hireBlocked() || `${LIEUTENANT.name}: ${LIEUTENANT.cost} de oro, llega con su escolta`;
  button.setAttribute('aria-disabled', String(Boolean(hireBlocked())));
}
document.querySelector('#tv-lieutenant').addEventListener('click', () => {
  const reason = hireBlocked();
  if (reason) { setCastleStatus(reason); return; }
  if (!window.confirm(`${LIEUTENANT.name} manda por ti donde tú no estás. Cuesta ${LIEUTENANT.cost} de oro y llega con su escolta. ¿Sumar a tu expedición?`)) return;
  hireLieutenant();
  renderCastle(); renderResources();
  setCastleStatus(`✓ ${LIEUTENANT.name} está a tus órdenes. Selecciónalo en el mapa.`);
});
