// Pantalla de combate. Las reglas viven en combat-rules.js; las consecuencias de
// campaña (tropas, recompensas, posición) las aplica endBattle() en game.js.
const Rules = window.CombatRules;
const battleUi = {
  battle: null, busy: false, spell: null, touched: null, picked: null, hover: null,
  cells: new Map(), units: new Map()
};
const $ = selector => document.querySelector(selector);
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// En combate automático todo va tres veces más rápido.
const tempo = () => battleUi.battle?.auto ? 0.33 : 1;
const pause = ms => new Promise(resolve => setTimeout(resolve, reducedMotion() ? Math.min(ms, 120) : ms * tempo()));
// Una animación detenida (pestaña oculta) no debe dejar el combate esperando.
const finished = (animation, ms) => Promise.race([animation.finished.catch(() => {}), new Promise(resolve => setTimeout(resolve, ms + 100))]);
const range = (min, max) => min === max ? `${min}` : `${min}–${max}`;

const cursorImage = (body, x, y, fallback) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${body}</svg>`)}") ${x} ${y}, ${fallback}`;
const stroke = 'stroke="#1b120a" stroke-width="1.5" stroke-linejoin="round"';
// La espada apunta desde la casilla de ataque hacia el enemigo.
const sword = degrees => cursorImage(`<g transform="rotate(${degrees} 16 16)" fill="#ffe9b0" ${stroke}><path d="M30 16 L24 12.5 H11 v7 H24 Z"/><path d="M11 8 h-3.5 v16 H11 Z"/><path d="M7.5 14 H2 v4 h5.5 Z"/></g>`, 16, 16, 'crosshair');
const bow = broken => cursorImage(`<g fill="#ffe9b0" ${stroke}>${broken
  ? '<path d="M3 26 l9 -9 3 3 -9 9 Z"/><path d="M18 15 l5 -5 -4 -1 10 -6 -6 10 -1 -4 -1 8 Z"/><path d="M13 9 l3 5 -3 1 4 6" fill="none" stroke="#ff8a70" stroke-width="2.5"/>'
  : '<path d="M3 26 L20 9 16 8 29 3 24 16 23 12 6 29 Z"/>'}</g>`, 28, 4, 'crosshair');
const glyph = (text, color) => cursorImage(`<text x="16" y="25" font-size="26" text-anchor="middle" fill="${color}" ${stroke}>${text}</text>`, 16, 16, 'pointer');
function cursorFor(plan) {
  const { action } = plan;
  if (action.type === 'shoot') return bow(plan.far);
  if (action.type === 'spell') return glyph('✦', '#e9c2ff');
  if (action.type === 'breach') return glyph('⚒', '#ffcf7a');
  if (action.type === 'move') return glyph(activeUnit().abilities.includes('flying') ? '🕊' : '👣', '#c9ffd9');
  const from = battleUi.cells.get(Rules.key(plan.spot.x, plan.spot.y)).getBoundingClientRect();
  const to = battleUi.cells.get(Rules.key(plan.target.x, plan.target.y)).getBoundingClientRect();
  return sword(Math.round(Math.atan2(to.top - from.top, to.left - from.left) * 180 / Math.PI));
}

function boardMetrics(battle) {
  return { width: battle.cols + 0.5, height: (battle.rows - 1) * 0.866 + 1.1547 };
}
function place(element, x, y) {
  const { width, height } = boardMetrics(battleUi.battle);
  element.style.left = `${(x + (y % 2 ? 0.5 : 0)) / width * 100}%`;
  element.style.top = `${y * 0.866 / height * 100}%`;
  // Las tropas de filas inferiores se dibujan por delante.
  if (element.classList.contains('bf-unit')) element.style.zIndex = 2 + y;
}
function position(x, y) {
  const probe = document.createElement('i');
  place(probe, x, y);
  return { left: probe.style.left, top: probe.style.top };
}

// En pantallas estrechas el tablero se desliza: al cambiar el turno, deja a la vista quién juega.
function followTurn(unit) {
  const field = $('.bf-field'), id = unit?.id;
  if (!unit || battleUi.followed === id || !(field.scrollWidth > field.clientWidth)) return;
  battleUi.followed = id;
  const cell = battleUi.cells.get(`${unit.x},${unit.y}`);
  if (cell) field.scrollLeft = cell.offsetLeft + cell.offsetWidth / 2 + (cell.offsetParent?.offsetLeft || 0) - field.clientWidth / 2;
}

function buildBoard() {
  const battle = battleUi.battle;
  const board = $('#battle-board');
  const { width, height } = boardMetrics(battle);
  board.replaceChildren();
  board.style.setProperty('--ratio', width / height);
  board.style.setProperty('--hex-w', `${100 / width}%`);
  board.style.setProperty('--hex-h', `${1.1547 / height * 100}%`);
  $('.bf-stage').dataset.scenario = battle.scenario;
  $('#bf-hero-art').replaceChildren(portraitImg(leaderName()));
  $('#bf-hero-button strong').textContent = leaderName();
  $('#battle-log').hidden = true;
  $('#battle-log-toggle').setAttribute('aria-expanded', 'false');
  battleUi.cells.clear();
  battleUi.units.clear();
  battleUi.followed = null;
  battleUi.walls = null;
  // En un asedio: el suelo de dentro va bajo las casillas y la muralla, encima.
  board.classList.toggle('siege', Boolean(battle.gates));
  if (battle.gates) {
    board.append(siegeLayer('bf-ground', battle, siegeGround(battle, siegePlan(battle))));
    battleUi.walls = siegeLayer('bf-walls', battle, '');
    paintSiege(battle, battleUi.walls);
  }
  for (let y = 0; y < battle.rows; y++) {
    for (let x = 0; x < battle.cols; x++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'bf-hex';
      cell.dataset.x = x;
      cell.dataset.y = y;
      cell.tabIndex = -1;
      place(cell, x, y);
      cell.addEventListener('pointerdown', event => { battleUi.pointer = event.pointerType; });
      cell.addEventListener('pointermove', event => { if (event.pointerType !== 'touch') hoverCell(x, y, event); });
      cell.addEventListener('focus', () => hoverCell(x, y));
      cell.addEventListener('click', event => clickCell(x, y, event));
      cell.addEventListener('contextmenu', event => {
        event.preventDefault();
        openSheet(Rules.unitAt(battle, x, y));
      });
      battleUi.cells.set(Rules.key(x, y), cell);
      board.append(cell);
    }
  }
  if (battleUi.walls) board.append(battleUi.walls);
  for (const unit of Rules.living(battle)) {
    const element = document.createElement('div');
    element.className = `bf-unit ${unit.side}`;
    element.setAttribute('aria-hidden', 'true');
    const count = document.createElement('span');
    count.className = 'bf-count';
    count.textContent = unit.count;
    element.append(unitSprite(unit.kind), count);
    if (unit.ritualist) element.classList.add('ritualist');
    if (unit.revealed) element.classList.add('mirage-seen');
    place(element, unit.x, unit.y);
    battleUi.units.set(unit.id, element);
    board.append(element);
  }
}

function activeUnit() { return Rules.unitById(battleUi.battle, battleUi.battle.activeId); }
function playerTurn() {
  const battle = battleUi.battle;
  return Boolean(battle && !battle.result && !battle.auto && !battleUi.busy && activeUnit()?.side === 'player');
}
const inSetup = () => battleUi.battle?.phase === 'setup' && !battleUi.battle.result;

// Qué pasaría al pulsar una casilla. `aim` es el punto del puntero para elegir por dónde atacar.
function intent(x, y, aim) {
  const battle = battleUi.battle, active = activeUnit(), target = Rules.unitAt(battle, x, y);
  if (battleUi.spell) {
    const spell = Rules.spells[battleUi.spell];
    const aimed = target || (spell?.revives && Rules.fallenAt(battle, x, y));
    return aimed && spell && Rules.canTarget(battle, battleUi.spell, aimed) ? { action: { type: 'spell', spell: battleUi.spell, targetId: aimed.id }, target: aimed } : null;
  }
  if (!target) {
    if (battle.gates?.[Rules.key(x, y)] > 0) {
      if ((active.kind === 'trebuchets' || active.abilities.includes('breaker')) && Rules.canShoot(battle, active)) return { action: { type: 'breach', x, y } };
      const spot = [...Rules.reachable(battle, active).values()].filter(c => Rules.distance(c, { x, y }) === 1).sort((a, b) => a.steps - b.steps)[0];
      return spot ? { action: { type: 'breach', x, y, from: { x: spot.x, y: spot.y } }, spot } : null;
    }
    const cell = Rules.reachable(battle, active).get(Rules.key(x, y));
    return cell?.steps ? { action: { type: 'move', x, y }, cell } : null;
  }
  if (target.side === active.side || Rules.warded(battle, target)) return null;
  if (Rules.canShoot(battle, active)) {
    const far = Rules.distance(active, target) > Rules.RANGE_LIMIT && !active.abilities.includes('noRangePenalty');
    return { action: { type: 'shoot', targetId: target.id }, target, far, preview: Rules.estimate(battle, active, target, { ranged: true }) };
  }
  const spots = Rules.meleeSpots(battle, active, target);
  if (!spots.length) return null;
  spots.sort((a, b) => a.steps - b.steps);
  if (aim) {
    const distanceToAim = spot => {
      const rect = battleUi.cells.get(Rules.key(spot.x, spot.y)).getBoundingClientRect();
      return Math.hypot(rect.left + rect.width / 2 - aim.x, rect.top + rect.height / 2 - aim.y);
    };
    spots.sort((a, b) => distanceToAim(a) - distanceToAim(b));
  }
  const spot = spots[0];
  return {
    action: { type: 'melee', targetId: target.id, from: { x: spot.x, y: spot.y } }, target, spot,
    preview: Rules.estimate(battle, active, target, { steps: spot.steps })
  };
}

function describe(plan) {
  if (!plan) return '';
  const { action, target, preview } = plan;
  if (action.type === 'move') return 'Mover aquí';
  if (action.type === 'breach') return action.from ? 'Golpear la puerta' : 'Bombardear la puerta';
  if (action.type === 'spell') {
    const spell = Rules.spells[action.spell], battle = battleUi.battle;
    const power = Rules.spellPower(action.spell, Rules.rankOf(battle, action.spell), battle.hero.power);
    const hit = Rules.spellTargets(battle, action.spell, target);
    const who = hit.length > 1 ? `${target.name} y ${hit.length - 1} más` : target.name;
    if (!spell.base) return `${spell.name} a ${who}: ${spellSummary(action.spell)}`;
    if (spell.side === 'player') return `${spell.name} a ${who}: recupera ${Math.min(power, Rules.healable(target))} de vida`;
    const own = hit.filter(unit => unit.side === 'player').length;
    return `${spell.name} a ${who}: ${Math.min(power, Rules.totalHp(target))} de daño${own ? ` · ¡alcanza ${own === 1 ? 'una tropa tuya' : `${own} tropas tuyas`}!` : ''}`;
  }
  let text = `${action.type === 'shoot' ? (plan.far ? 'Disparar de lejos (mitad de daño)' : 'Disparar') : 'Atacar'} a ${target.name}: ${range(preview.min, preview.max)} de daño · caen ${range(preview.killsMin, preview.killsMax)}`;
  if (preview.retaliation) {
    const { min, max, killsMin, killsMax } = preview.retaliation;
    text += ` · contraataque ${range(min, max)} (pierdes ${range(killsMin, killsMax)})`;
  } else if (action.type === 'melee') text += ' · sin contraataque';
  return text;
}

function clearPreview() {
  for (const cell of battleUi.cells.values()) {
    cell.classList.remove('from', 'aimed', 'threat', 'threatened', 'zone', 'burn');
    cell.style.cursor = '';
  }
  $('#bf-tooltip').hidden = true;
  $('#bf-card').hidden = true;
  for (const label of document.querySelectorAll('.bf-order')) label.remove();
}
const signed = value => value > 0 ? `+${value}` : String(value);
// De dónde sale cada número, para la ficha completa.
function reasons(unit) {
  const battle = battleUi.battle, mine = unit.side === 'player';
  const morale = Rules.moraleOf(battle, unit), luck = Rules.luckOf(battle, unit);
  return [
    mine && battle.hero.attack ? `Ataque: ${unit.attack} de la tropa + ${battle.hero.attack} de ${leaderName()}.` : '',
    mine && battle.hero.defense ? `Defensa: ${unit.defense} de la tropa + ${battle.hero.defense} de ${leaderName()}${unit.defending ? ', más la postura defensiva' : ''}.` : '',
    mine && unit.morale != null ? `Moral ${unit.morale}: tropa del clan.${unit.morale < 0 ? ' Aún no te obedece: puede perder su turno (1 de 12).' : unit.morale > 0 ? ` Puede actuar dos veces en una ronda (${unit.morale} de 24).` : ' Obedece.'}`
      : morale ? `Moral ${signed(morale)}: ${[state.flags.bastionReady && 'Cantoalba reparada', skillRank('leadership') && 'Liderazgo'].filter(Boolean).join(' y ')}. Puede actuar dos veces en una ronda (${morale} de 24).`
      : `Moral 0: sin turnos extra.${mine ? ' Sube al reparar Cantoalba.' : ''}`,
    luck ? `Suerte ${signed(luck)}: ${[state.flags.villageHelped && 'gratitud de la Aldea del Vado', skillRank('luck') && 'Fortuna'].filter(Boolean).join(' y ')}. Puede hacer el doble de daño (${luck} de 24).`
      : `Suerte 0: sin golpes de suerte.${mine ? ' Sube al ayudar a la Aldea del Vado.' : ''}`
  ].filter(Boolean);
}
function facts(unit) {
  const battle = battleUi.battle;
  return [
    ['Ataque', Rules.attackOf(battle, unit)], ['Defensa', Rules.defenseOf(battle, unit)],
    ['Daño', range(unit.min, unit.max)], ['Vida', `${unit.top}/${unit.hp}`],
    ['Velocidad', Rules.speedOf(unit)], ...(unit.ranged ? [['Disparos', unit.shots]] : []),
    ['Moral', signed(Rules.moraleOf(battle, unit))], ['Suerte', signed(Rules.luckOf(battle, unit))]
  ];
}
function tags(unit) {
  const list = [];
  if (unit.ranged) list.push(Rules.engaged(battleUi.battle, unit) ? 'Bloqueado: no puede disparar' : 'Dispara a distancia');
  if (unit.abilities.includes('flying')) list.push('Vuela sobre obstáculos');
  if (unit.abilities.includes('charge')) list.push('Carga: +5% por casilla recorrida');
  if (unit.abilities.includes('unlimitedRetaliation')) list.push('Contraataca siempre');
  if (unit.abilities.includes('noRangePenalty')) list.push('Sin penalización por distancia');
  if (unit.defending) list.push('En defensa');
  for (const [name, rounds] of Object.entries(unit.effects || {})) list.push(`${Rules.spells[name].name} (${rounds} ${rounds === 1 ? 'ronda' : 'rondas'})`);
  return list;
}
// Frente a Hydro, lo que no existe no lleva cuenta de sus muertos.
function seerFacts(unit) {
  const battle = battleUi.battle;
  if (!battle.seer || unit.side !== 'enemy') return [];
  return [['Bajas · Suerte', unit.mirage ? '— · —' : `${unit.startCount - unit.count} · ${Rules.luckOf(battle, unit)}`], ...(unit.revealed ? [['Espejismo', 'No hace daño']] : [])];
}
const cardHtml = (unit, titleId = '') => `<h3${titleId ? ` id="${titleId}"` : ''}>${unit.name} <span>× ${unit.count}</span></h3><dl>${[...facts(unit), ...seerFacts(unit)].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

// Ficha pequeña junto a la unidad, del lado hacia el centro del campo.
function showUnitCard(unit) {
  const card = $('#bf-card'), stage = $('.bf-stage').getBoundingClientRect();
  const rect = battleUi.cells.get(Rules.key(unit.x, unit.y)).getBoundingClientRect();
  card.className = unit.side;
  card.innerHTML = `${cardHtml(unit)}<p>${tags(unit).join(' · ')}</p><small>Clic derecho o F: ficha completa</small>`;
  card.hidden = false;
  // Si cabe, la ficha va al margen del tablero para no taparlo; si no, junto a la unidad.
  const board = $('#battle-board').getBoundingClientRect();
  const leftHalf = rect.left - stage.left < stage.width / 2;
  const margin = leftHalf ? board.left - stage.left : stage.right - board.right;
  let left;
  if (margin >= card.offsetWidth + 8) left = leftHalf ? board.left - stage.left - card.offsetWidth - 4 : board.right - stage.left + 4;
  else left = leftHalf ? rect.right - stage.left + 8 : rect.left - stage.left - card.offsetWidth - 8;
  card.style.left = `${Math.max(4, Math.min(stage.width - card.offsetWidth - 4, left))}px`;
  card.style.top = `${Math.max(4, Math.min(stage.height - card.offsetHeight - 4, rect.top - stage.top))}px`;
}
function openSheet(unit) {
  if (!unit) return;
  clearPreview();
  const body = $('#unit-sheet-body');
  body.className = unit.side;
  body.innerHTML = `${cardHtml(unit, 'unit-sheet-title')}<p>${unit.side === 'player' ? 'Tropa aliada' : 'Tropa enemiga'} · ${unit.count} de ${unit.startCount} en pie</p><h4>Habilidades especiales</h4><ul>${tags(unit).map(tag => `<li>${tag}</li>`).join('') || '<li>Ninguna</li>'}</ul><h4>De dónde salen</h4><ul>${reasons(unit).map(line => `<li>${line}</li>`).join('')}</ul>`;
  body.prepend(unitSprite(unit.kind));
  $('#unit-sheet').showModal();
}

// Marca hasta dónde llega un enemigo y qué tropas tuyas puede alcanzar.
function showThreat(enemy) {
  const battle = battleUi.battle;
  const shoots = Rules.canShoot(battle, enemy);
  // El recorrido se pinta siempre, también el de los tiradores.
  const reach = Rules.reachable(battle, enemy);
  for (const cell of reach.values()) battleUi.cells.get(Rules.key(cell.x, cell.y)).classList.add('threat');
  let endangered = 0;
  for (const unit of Rules.living(battle, 'player')) {
    if (shoots || Rules.meleeSpots(battle, enemy, unit, reach).length) {
      battleUi.cells.get(Rules.key(unit.x, unit.y)).classList.add('threatened');
      endangered++;
    }
  }
  const moves = `${enemy.name}: en naranja, hasta dónde puede moverse.`;
  return shoots ? `${moves} Además dispara a cualquiera de tus tropas.`
    : `${moves} ${endangered ? `Alcanza ${endangered} de tus tropas.` : 'Todavía no alcanza a tus tropas.'}`;
}

function setStatus(text) { $('#bf-status').textContent = text; }
function defaultStatus() {
  const battle = battleUi.battle, active = activeUnit();
  if (battle.result) return 'Combate terminado.';
  if (inSetup()) return 'Antes de empezar: revisa el campo y coloca tus tropas. Pasa el cursor sobre un enemigo para ver su alcance.';
  if (battle.auto) return 'Combate automático en marcha.';
  if (!playerTurn()) return battle.log[0] || `Actúa ${active?.name || '…'}.`;
  if (battleUi.spell) return `Elige el objetivo de ${Rules.spells[battleUi.spell].name} (Esc cancela).`;
  return `Turno de ${active.name}. ${Rules.canShoot(battle, active) ? 'Pulsa un enemigo para disparar' : 'Pulsa un enemigo en rojo para atacar'} o una casilla marcada para moverte.`;
}

function hoverCell(x, y, event) {
  const battle = battleUi.battle;
  clearPreview();
  const occupant = Rules.unitAt(battle, x, y);
  const cell = battleUi.cells.get(Rules.key(x, y));
  const plan = playerTurn() ? intent(x, y, event && { x: event.clientX, y: event.clientY }) : null;
  let status = defaultStatus();
  battleUi.hover = occupant?.id || null;
  if (battle.ritual?.stones[Rules.key(x, y)] && !occupant) status = 'Piedra ritual: termina un turno encima para apagarla y liberar a un cautivo.';
  // Al apuntar un hechizo, ni ficha ni alcance enemigo: taparían la zona.
  if (occupant && !battleUi.spell) {
    showUnitCard(occupant);
    status = Rules.warded(battle, occupant) ? `${occupant.name} está protegido mientras quede una piedra encendida.` : occupant.side === 'enemy' ? showThreat(occupant) : `Ver ${occupant.name}.`;
    cell.style.cursor = glyph('?', '#ffe098');
  }
  if (inSetup()) {
    if (occupant?.side === 'player') cell.style.cursor = 'grab';
    else if (!occupant && battleUi.picked && Rules.canDeploy(battle, x, y)) cell.style.cursor = 'pointer';
  } else if (plan) {
    cell.classList.add('aimed');
    cell.style.cursor = cursorFor(plan);
    if (plan.spot) battleUi.cells.get(Rules.key(plan.spot.x, plan.spot.y)).classList.add('from');
    status = describe(plan);
    if (plan.action.type === 'spell') showZone(plan);
    if (plan.action.type !== 'move') showTooltip(cell, status);
  }
  setStatus(status);
}
// Todo lo que alcanzará el hechizo apuntado, antes de lanzarlo.
function showZone({ action, target }) {
  const battle = battleUi.battle, spell = Rules.spells[action.spell];
  const hit = Rules.spellTargets(battle, action.spell, target);
  if (spell.area) for (const [k, cell] of battleUi.cells) {
    const [x, y] = k.split(',').map(Number);
    if (Rules.distance(target, { x, y }) <= 1) cell.classList.add('zone');
  }
  hit.forEach((unit, i) => {
    const cell = battleUi.cells.get(Rules.key(unit.x, unit.y));
    cell.classList.add('zone');
    cell.classList.toggle('burn', spell.side === 'enemy' && unit.side === 'player');
    if (!spell.chain) return;
    const label = document.createElement('span');
    label.className = 'bf-order';
    label.setAttribute('aria-hidden', 'true');
    label.textContent = i + 1;
    place(label, unit.x, unit.y);
    $('#battle-board').append(label);
  });
}
// Las marcas de cada tropa: un icono por efecto, con las rondas que le quedan.
function paintMarks(element, unit) {
  let marks = element.querySelector('.bf-marks');
  if (!marks) {
    marks = document.createElement('span');
    marks.className = 'bf-marks';
    element.append(marks);
  }
  marks.replaceChildren(...Object.entries(unit.count ? unit.effects || {} : {}).map(([id, rounds]) => {
    const mark = document.createElement('span');
    mark.dataset.branch = branchOf(id);
    mark.textContent = `${Rules.spells[id].symbol}${rounds}`;
    return mark;
  }));
}
function showTooltip(cell, text) {
  const tooltip = $('#bf-tooltip'), stage = $('.bf-stage').getBoundingClientRect(), rect = cell.getBoundingClientRect();
  tooltip.textContent = text;
  tooltip.hidden = false;
  const half = tooltip.offsetWidth / 2;
  const center = rect.left + rect.width / 2 - stage.left;
  tooltip.style.left = `${Math.max(half + 4, Math.min(stage.width - half - 4, center))}px`;
  const above = rect.top - stage.top - tooltip.offsetHeight - 6;
  tooltip.style.top = `${above > 0 ? above : rect.bottom - stage.top + 6}px`;
}
function placeTroop(x, y) {
  const battle = battleUi.battle, occupant = Rules.unitAt(battle, x, y);
  if (battleUi.picked && Rules.canDeploy(battle, x, y) && occupant?.id !== battleUi.picked) {
    Rules.deploy(battle, battleUi.picked, x, y);
    battleUi.picked = null;
    saveGame(true);
  } else if (occupant?.side === 'player') battleUi.picked = battleUi.picked === occupant.id ? null : occupant.id;
  else if (occupant) return;
  updateScreen();
}
// La tropa señalada, la que estás colocando o la que tiene el turno.
function inspectUnit() {
  const battle = battleUi.battle;
  if (!battle) return;
  const id = battleUi.hover || battleUi.picked || battle.activeId;
  openSheet(Rules.unitById(battle, id) || Rules.living(battle, 'player')[0]);
}
function clickCell(x, y, event) {
  if (inSetup()) { placeTroop(x, y); return; }
  if (!playerTurn()) return;
  const fromPointer = event.detail > 0;
  const plan = intent(x, y, fromPointer ? { x: event.clientX, y: event.clientY } : null);
  if (!plan) {
    const occupant = Rules.unitAt(battleUi.battle, x, y);
    if (battleUi.spell) notify('Ese no es un objetivo válido. Pulsa Esc para cancelar.');
    else if (occupant) openSheet(occupant);
    return;
  }
  // En pantallas táctiles el primer toque muestra el resultado y el segundo confirma.
  const signature = JSON.stringify(plan.action);
  if (fromPointer && battleUi.pointer === 'touch' && plan.action.type !== 'move' && battleUi.touched !== signature) {
    clearPreview();
    battleUi.touched = signature;
    const cell = battleUi.cells.get(Rules.key(x, y));
    if (plan.spot) battleUi.cells.get(Rules.key(plan.spot.x, plan.spot.y)).classList.add('from');
    showTooltip(cell, `${describe(plan)} · toca otra vez para confirmar`);
    return;
  }
  order(plan.action);
}

function renderTurnOrder() {
  const bar = $('#turn-order');
  bar.replaceChildren();
  let round = battleUi.battle.round;
  (battleUi.battle.result || inSetup() ? [] : Rules.upcoming(battleUi.battle)).forEach((entry, index) => {
    if (entry.round !== round) {
      round = entry.round;
      const divider = document.createElement('li');
      divider.className = 'bf-round-mark';
      divider.textContent = `Ronda ${round}`;
      bar.append(divider);
    }
    const item = document.createElement('li');
    item.className = `bf-token ${entry.unit.side}${index === 0 ? ' current' : ''}`;
    item.title = `${entry.unit.name} × ${entry.unit.count}`;
    item.setAttribute('aria-label', `${index === 0 ? 'Turno actual: ' : ''}${item.title}`);
    const count = document.createElement('span');
    count.textContent = entry.unit.count;
    item.append(unitSprite(entry.unit.kind), count);
    item.addEventListener('pointerenter', () => {
      showUnitCard(Rules.unitById(battleUi.battle, entry.unit.id));
      battleUi.units.get(entry.unit.id)?.classList.add('spotlight');
    });
    item.addEventListener('pointerleave', () => {
      $('#bf-card').hidden = true;
      battleUi.units.get(entry.unit.id)?.classList.remove('spotlight');
    });
    item.addEventListener('click', () => openSheet(Rules.unitById(battleUi.battle, entry.unit.id)));
    bar.append(item);
  });
}

function updateScreen() {
  const battle = battleUi.battle;
  const active = activeUnit();
  const mine = playerTurn();
  const setup = inSetup();
  clearPreview();
  battleUi.touched = null;
  const reach = mine && !battleUi.spell ? Rules.reachable(battle, active) : new Map();
  if (battleUi.spell) $('#battle-board').dataset.branch = branchOf(battleUi.spell);
  else delete $('#battle-board').dataset.branch;
  for (const [k, cell] of battleUi.cells) {
    const [x, y] = k.split(',').map(Number);
    // Al apuntar con un hechizo que alza, la tropa caída vuelve a contar en su casilla.
    const unit = Rules.unitAt(battle, x, y) || (mine && Rules.spells[battleUi.spell]?.revives ? Rules.fallenAt(battle, x, y) : undefined);
    const wall = battle.obstacles.includes(k);
    const plan = mine && unit ? intent(x, y) : null;
    cell.className = 'bf-hex';
    cell.classList.toggle('obstacle', wall);
    paintGate(cell, k);
    paintStone(cell, k);
    cell.classList.toggle('reachable', Boolean(reach.get(k)?.steps));
    cell.classList.toggle('deploy', setup && Rules.canDeploy(battle, x, y));
    cell.classList.toggle('picked', setup && Boolean(unit) && unit.id === battleUi.picked);
    cell.classList.toggle('target', Boolean(plan && plan.action.type !== 'spell' && unit));
    cell.classList.toggle('spell-target', plan?.action.type === 'spell');
    cell.classList.toggle('active', Boolean(active && unit?.id === active.id));
    const label = unit ? `${unit.side === 'enemy' ? 'Enemigo' : 'Aliado'}: ${unit.name}, ${unit.count}` : battle.ritual?.stones[k] ? 'Piedra ritual encendida' : wall ? 'Obstáculo' : battle.gates?.[k] > 0 ? 'Puerta cerrada' : 'Casilla libre';
    cell.setAttribute('aria-label', `${label}${plan ? `. ${describe(plan)}` : ''}, columna ${x + 1}, fila ${y + 1}`);
    cell.tabIndex = (active ? unit?.id === active.id : k === '0,0') ? 0 : -1;
  }
  if (battleUi.walls) paintSiege(battle, battleUi.walls);
  followTurn(active);
  for (const [id, element] of battleUi.units) {
    const unit = Rules.unitById(battle, id);
    element.querySelector('.bf-count').textContent = unit.count;
    element.classList.toggle('dead', !unit.count);
    element.classList.toggle('active', id === battle.activeId);
    element.classList.toggle('defending', unit.defending);
    paintMarks(element, unit);
    if (unit.count) place(element, unit.x, unit.y);
  }

  $('#bf-setup').hidden = !setup;
  renderRisk(setup && !battle.lesson ? forecast(battle.scenario) : null);
  renderHero();
  renderRitual();
  // La fase previa queda encima del aviso del brujo, sin taparlo.
  if (setup) $('#bf-setup').style.bottom = battle.ritual ? `${$('#bf-ritual').offsetHeight + 16}px` : '';
  setStatus(defaultStatus());
  $('#battle-wait').disabled = !mine || active.waited;
  $('#battle-defend').disabled = !mine;
  $('#battle-book').disabled = !mine;
  $('#bf-hero-button').disabled = !mine || (isLieutenant() && !LIEUTENANT.magic);
  $('#battle-auto').disabled = Boolean(battle.result) || setup;
  $('#battle-auto').setAttribute('aria-pressed', String(battle.auto));
  $('#retreat-battle').disabled = Boolean(battle.result) || (!setup && !mine && !battle.auto);
  renderLog();
  renderTurnOrder();
  renderResult();
}
function paintStone(cell, k) {
  const lit = battleUi.battle.ritual?.stones[k];
  cell.classList.toggle('stone', lit === true);
  cell.classList.toggle('stone-off', lit === false);
}
function renderSeer(panel) {
  const battle = battleUi.battle, seer = battle.seer, make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  const target = seer.next && Rules.unitById(battle, seer.next.targetId);
  const storm = seer.storm && battle.round >= seer.storm - seer.warn && battle.round < seer.storm;
  const coming = storm ? `tormenta sobre todas tus tropas en la ronda ${seer.storm}. Defender la reduce a la mitad` : target && seer.casts ? `${Rules.spells[seer.next.spell].name} sobre ${target.name}` : '—';
  const ask = make('button', 'Preguntar a los animales');
  ask.type = 'button';
  ask.disabled = !seer.animals || !playerTurn() || !Rules.ghosts(battle).length;
  ask.addEventListener('click', () => order({ type: 'animals' }));
  panel.replaceChildren(
    make('strong', seer.casts || seer.storm ? 'Hydro' : 'Espejismos'),
    ...(seer.casts || seer.storm ? [make('span', `Próxima ronda: ${coming}. Conjuros: ${seer.casts}.`)] : []),
    make('span', 'Algunas tropas no existen. Su ficha no lleva bajas; los exploradores las delatan de cerca.'),
    ...(seer.animals ? [ask] : []));
  panel.classList.toggle('danger', Boolean(storm));
}
// Las órdenes de la catacumba: una vez cada una, sin gastar turno.
function renderAllies(panel) {
  const battle = battleUi.battle;
  const button = (who, text) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = text;
    item.disabled = !playerTurn();
    item.addEventListener('click', () => order({ type: 'ally', who }));
    return item;
  };
  panel.classList.remove('danger');
  panel.replaceChildren(Object.assign(document.createElement('strong'), { textContent: 'No has venido sola' }),
    ...(battle.allies.fujur ? [button('fujur', 'Fujur: sostener la línea')] : []),
    ...(battle.allies.elf ? [button('elf', `${battle.allies.elf}: lluvia del dosel`)] : []));
}
function renderRitual() {
  const battle = battleUi.battle, ritual = battle.ritual, panel = $('#bf-ritual');
  if (battle.seer) { panel.hidden = false; renderSeer(panel); return; }
  if (battle.allies) { panel.hidden = !(battle.allies.fujur || battle.allies.elf); renderAllies(panel); return; }
  panel.hidden = !ritual;
  if (!ritual) return;
  const lit = Rules.litStones(battle).length, make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  if (!lit) { panel.replaceChildren(make('strong', 'El brujo ha perdido la magia'), make('span', 'Alcánzalo para terminar el combate.')); return; }
  const left = Rules.CHARGE_LIMIT - ritual.charge;
  const target = ritual.next && Rules.unitById(battle, ritual.next.targetId);
  const coming = left === 1 ? `descarga sobre todas tus tropas (${Math.round(Rules.dischargeShare(ritual.level) * 100)}% de su vida)`
    : target ? `${Rules.spells[ritual.next.spell].name} sobre ${target.name}${ritual.next.spell === 'bolt' ? ` (${Rules.boltDamage(ritual.level)} de daño)` : ''}` : '—';
  panel.replaceChildren(
    make('strong', `Canalización ${'●'.repeat(ritual.charge)}${'○'.repeat(Rules.CHARGE_LIMIT - ritual.charge)}`),
    make('span', `Próxima ronda: ${coming}.`),
    make('span', `Piedras encendidas: ${lit}. Termina un turno sobre una para apagarla.`));
  panel.classList.toggle('danger', left === 1);
}
function paintGate(cell, k) {
  const hp = battleUi.battle.gates?.[k];
  cell.classList.toggle('gate', hp > 0);
  cell.classList.toggle('damaged', hp === 1);
  cell.classList.toggle('rubble', hp === 0);
}
function renderHero() {
  const battle = battleUi.battle, foe = battle.foe;
  $('#round-number').textContent = battle.round;
  $('#bf-foe').hidden = $('#bf-foe-line').hidden = !foe;
  if (foe) {
    $('#bf-foe').replaceChildren(portraitImg(foe.name), document.createTextNode(CombatRules.orderOn(battle) ? `${foe.name} · ${foe.order.name}` : foe.name));
    $('#bf-foe').title = foeLine(foe);
    $('#bf-foe').onclick = () => setStatus(foeLine(foe));
    $('#bf-foe-line').textContent = `Enfrente, ${foeLine(foe)}`;
  }
  $('#bf-hero-stats').innerHTML = [['Ataque', battle.hero.attack], ['Defensa', battle.hero.defense], ['Magia', isLieutenant() ? (LIEUTENANT.magic ? `${battle.hero.magic}/${LIEUTENANT.magic}` : '—') : `${battle.hero.magic}/${battle.magicMax || maxMagic()}`]]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
}
function renderLog() {
  $('#battle-log').replaceChildren(...battleUi.battle.log.map(text => {
    const line = document.createElement('li');
    line.textContent = text;
    return line;
  }));
}

// Cada rama de magia tiene su color, en el libro y sobre el campo.
const BRANCHES = [['fuego', 'Fuego'], ['aire', 'Aire'], ['agua', 'Agua'], ['tierra', 'Tierra'], ['blanca', 'Blanca'], ['negra', 'Negra'], ['sangre', 'Sangre']];
const branchOf = id => Rules.spells[id]?.branch || (id === 'march' ? 'negra' : 'blanca');
function spellType(id) {
  const spell = Rules.spells[id];
  if (!spell) return 'Aventura';
  if (spell.base) return spell.side === 'enemy' ? 'Daño' : 'Curación';
  if (spell.effect) return spell.side === 'enemy' ? 'Maleficio' : 'Apoyo';
  return 'Limpieza';
}
let bookTab = 'all';

function spellSummary(id, schools = battleUi.battle.hero.schools) {
  const heroPower = state.screen === 'battle' ? battleUi.battle.hero.power : effectiveHeroStat('power');
  const spell = Rules.spells[id], rank = Math.max(1, Math.min(3, schools[spell.school] || 1));
  const power = Rules.spellPower(id, rank, heroPower);
  const value = name => Rules.BOONS[name][rank - 1], rounds = `durante ${Rules.spellRounds(heroPower)} rondas`;
  const mass = spell.mass && rank >= 3;
  const text = {
    slow: () => `-${value('slow')} de velocidad al enemigo ${rounds}`,
    bless: () => `daño máximo ${rounds}`,
    curse: () => `el enemigo hace el daño mínimo ${rounds}`,
    bolt: () => `${power} de daño a un enemigo`,
    spark: () => `${power} de daño a un enemigo`,
    heal: () => `recupera ${power} de vida, levanta caídos y quita maleficios`,
    haste: () => `+${value('haste')} de velocidad ${rounds}`,
    shield: () => `recibe ${Math.round(value('shield') * 100)}% menos daño ${rounds}`,
    quake: () => `${power} de daño a todos los enemigos`,
    frost: () => `${power} de daño y frena al enemigo`,
    drain: () => `${power} de daño; cura eso a tu tropa más herida`,
    ward: () => `todas tus tropas reciben ${Math.round(value('shield') * 100)}% menos daño ${rounds}`,
    fireball: () => `${power} de daño en la casilla y las de al lado, también a los tuyos`,
    chain: () => `${power} de daño; salta a otros 3 enemigos con la mitad cada vez`,
    precision: () => `+${value('precision')} de ataque al disparar ${rounds}`,
    bloodlust: () => `+${value('bloodlust')} de ataque cuerpo a cuerpo ${rounds}`,
    stoneskin: () => `+${value('stoneskin')} de defensa ${rounds}`,
    dispel: () => 'quita lentitud, maldición y ceguera',
    blind: () => `el enemigo no actúa ${rounds} o hasta que lo golpeen`,
    raise: () => `recupera ${power} de vida y puede alzar una tropa caída`,
    sorrow: () => `-${value('sorrow')} de moral al enemigo ${rounds}`
  }[id]();
  return mass && id !== 'ward' ? `A todo el bando: ${text}` : text;
}
// El mismo libro sirve en el mapa (para consultar) y en combate (para lanzar).
function openSpellbook() {
  if (isLieutenant() && (!LIEUTENANT.magic || state.screen !== 'battle')) { notify(LIEUTENANT.magic ? `El libro de ${LIEUTENANT.name} se abre en combate.` : `${LIEUTENANT.name} no usa magia. El libro es de Mara.`); return; }
  const fighting = state.screen === 'battle';
  if (fighting && !playerTurn()) return;
  if (fighting) clearPreview();
  renderBook();
  if (!$('#spellbook').open) $('#spellbook').showModal();
}
function renderBook() {
  const battle = state.screen === 'battle' ? battleUi.battle : null;
  const magic = battle ? battle.hero.magic : state.heroMagic;
  const schools = battle ? battle.hero.schools : state.magicSchools;
  $('#spell-magic').textContent = `Magia ${magic} / ${battle?.magicMax || maxMagic()}`;
  const known = id => state.spells.includes(id) || Boolean(battle?.lent?.includes(id));
  const mine = Object.entries(battle ? Rules.spells : { ...Rules.spells, ...adventureSpells }).filter(([id]) => known(id));
  const branches = BRANCHES.filter(([branch]) => mine.some(([id]) => branchOf(id) === branch));
  if (!branches.some(([branch]) => branch === bookTab)) bookTab = 'all';
  $('#spell-tabs').replaceChildren(...[['all', 'Todos'], ...branches].map(([id, name]) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(id === bookTab));
    tab.textContent = name;
    if (id !== 'all') tab.dataset.branch = id;
    tab.addEventListener('click', () => { bookTab = id; renderBook(); $('#spell-tabs [aria-selected="true"]').focus(); });
    return tab;
  }));
  // Ordenados por rama para que cada color quede junto.
  const order = id => BRANCHES.findIndex(([branch]) => branch === branchOf(id));
  const cards = mine.filter(([id]) => bookTab === 'all' || branchOf(id) === bookTab).sort(([x], [y]) => order(x) - order(y)).map(([id, spell]) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'bf-spell';
    card.dataset.spell = id;
    const adventure = !battle && adventureSpells[id];
    const rank = adventureSpells[id] ? 1 : Math.max(1, Math.min(3, schools[spell.school] || 1));
    const cost = adventureSpells[id] ? spell.cost : Rules.spellCost(id, rank);
    const poor = magic < cost;
    card.disabled = Boolean(battle && (battle.spellUsed || poor));
    const branch = BRANCHES.find(entry => entry[0] === branchOf(id))[1];
    const better = adventureSpells[id] || rank >= 3 ? '' : spell.base ? ` · con más maestría: ${Rules.spellPower(id, rank + 1, battle ? battle.hero.power : effectiveHeroStat('power'))}` : spell.mass && rank === 2 ? ' · experta: a todo el bando' : '';
    card.dataset.branch = branchOf(id);
    card.innerHTML = `<b aria-hidden="true">${spell.symbol}</b><strong>${spell.name}</strong><i aria-label="${cost} de magia">${cost}</i><em>${spellType(id)} · ${branch}</em><span>${adventureSpells[id] ? adventureSpells[id].text : spellSummary(id, schools)}</span><small>${poor ? 'No alcanza la magia' : ''}${better.replace(/^ · /, poor ? ' · ' : '')}</small>`;
    card.addEventListener('click', () => {
      if (!battle) {
        if (!adventureSpells[id]) { $('#spell-note').textContent = `${spell.name} solo se puede lanzar en combate.`; return; }
        const result = castAdventure(id);
        renderBook();
        $('#spell-note').textContent = result;
        return;
      }
      $('#spellbook').close();
      battleUi.spell = id;
      updateScreen();
    });
    return card;
  });
  if (!cards.length) {
    const empty = document.createElement('p');
    empty.className = 'spell-empty';
    empty.textContent = `${leaderName()} todavía no ha aprendido ningún hechizo.`;
    cards.push(empty);
  }
  $('#spell-list').replaceChildren(...cards);
  $('#spell-note').textContent = !battle ? 'Visión y Marcha se lanzan aquí; el resto, en combate. El gremio de magia enseña más.'
    : battle.spellUsed ? `${leaderName()} ya lanzó su hechizo esta ronda.` : 'Elige un hechizo y después su objetivo. Uno por ronda, sin gastar el turno.';
}
$('#spellbook').addEventListener('keydown', event => {
  // En combate la tecla C ya la atiende el manejador general.
  if (state.screen !== 'battle' && event.key.toLowerCase() === 'c') { event.stopPropagation(); $('#spellbook').close(); }
});

function renderResult() {
  const battle = battleUi.battle, box = $('#battle-result');
  box.hidden = !battle.result;
  if (!battle.result) return;
  const title = { victory: 'Victoria', defeat: 'Derrota', retreat: 'Retirada' }[battle.result];
  const losses = battle.units.filter(u => u.side === 'player' && u.count < u.startCount)
    .map(u => `${u.name} × ${u.startCount - u.count}`);
  const fallen = battle.lesson ? 'Era una práctica: tu ejército y tu magia no cambian.' : battle.result === 'defeat' ? 'Perdiste todo el ejército.' : losses.length ? `Bajas: ${losses.join(', ')}.` : 'Sin bajas.';
  box.innerHTML = `<div class="bf-result-card"><strong>${title}</strong><p>${battle.summary || ''}</p><p>${fallen}</p><button type="button" id="return-campaign">${battle.lesson ? 'Volver a la elección' : 'Volver al mapa'}</button></div>`;
  $('#return-campaign').addEventListener('click', () => {
    state.battle = null;
    showScreen('map');
    renderMap();
    saveGame(true);
    if (battle.lesson) return openStudyChoice();
    if (state.flags.pendingEnding) openStoryEnding(); else openLevelUp();
  });
  $('#return-campaign').focus({ preventScroll: true });
}

function floatText(element, text, kind, branch) {
  const label = document.createElement('span');
  label.className = `bf-float ${kind}`;
  if (branch) label.dataset.branch = branch;
  label.textContent = text;
  label.style.left = element.style.left;
  label.style.top = element.style.top;
  $('#battle-board').append(label);
  setTimeout(() => label.remove(), 1100);
}

function flash(element) {
  element.classList.remove('hit');
  void element.offsetWidth;
  element.classList.add('hit');
}

async function play(events, battle) {
  for (const event of events) {
    if (battleUi.battle !== battle) return;
    if (event.type === 'move') {
      const element = battleUi.units.get(event.id);
      const frames = event.path.map(step => position(step.x, step.y));
      const last = frames[frames.length - 1];
      Object.assign(element.style, last);
      if (!reducedMotion()) {
        const duration = Math.min(700, (event.flying ? 2 : event.path.length) * 110) * tempo();
        await finished(element.animate(frames, { duration, easing: 'linear' }), duration);
      }
      continue;
    }
    if (event.type === 'stone') {
      const cell = battleUi.cells.get(event.cell);
      paintStone(cell, event.cell);
      floatText(cell, event.left ? '✦ piedra apagada' : '✦ ¡sin magia!', 'heal');
      if (typeof sfx === 'function') sfx('wall');
      renderRitual();
      await pause(500);
      continue;
    }
    if (event.type === 'gate') {
      const cell = battleUi.cells.get(event.cell);
      paintGate(cell, event.cell);
      if (battleUi.walls) paintSiege(battle, battleUi.walls);
      floatText(cell, event.hp ? '✹ puerta' : '✹ ¡brecha!', 'damage');
      flash(cell);
      if (typeof sfx === 'function') sfx('wall');
      await pause(320);
      continue;
    }
    if (event.type === 'summon') {
      const unit = Rules.unitById(battle, event.targetId), element = document.createElement('div'), count = document.createElement('span');
      element.className = 'bf-unit enemy';
      element.setAttribute('aria-hidden', 'true');
      count.className = 'bf-count';
      count.textContent = unit.startCount;
      element.append(unitSprite(unit.kind), count);
      place(element, unit.x, unit.y);
      battleUi.units.set(unit.id, element);
      $('#battle-board').append(element);
      await pause(380);
      continue;
    }
    const target = battleUi.units.get(event.targetId);
    if (event.type === 'reveal' || event.type === 'vanish') {
      floatText(target, event.type === 'vanish' ? '✧ se deshace' : '✧ espejismo', 'spark');
      if (typeof sfx === 'function') sfx('wall');
      target.classList.add(event.type === 'vanish' ? 'dead' : 'mirage-seen');
      await pause(420);
      continue;
    }
    if (event.type === 'tower') {
      if (battle.gates && !reducedMotion()) {
        const from = siegeShotOrigin(battle), there = { left: target.style.left, top: target.style.top };
        const shot = document.createElement('i');
        shot.className = 'bf-shot';
        Object.assign(shot.style, there);
        $('#battle-board').append(shot);
        await finished(shot.animate([from, there], { duration: 320 * tempo() }), 320);
        shot.remove();
      }
      floatText(target, `🏹 −${event.damage}${event.kills ? ` · caen ${event.kills}` : ''}`, 'damage');
      flash(target);
      if (typeof sfx === 'function') sfx('shoot');
    } else if (event.type === 'strike') {
      if (typeof sfx === 'function') sfx(event.ranged ? 'shoot' : 'hit');
      const attacker = battleUi.units.get(event.attackerId);
      if (!reducedMotion()) {
        const here = { left: attacker.style.left, top: attacker.style.top };
        const there = { left: target.style.left, top: target.style.top };
        if (event.ranged) {
          const shot = document.createElement('i');
          shot.className = 'bf-shot';
          Object.assign(shot.style, there);
          $('#battle-board').append(shot);
          await finished(shot.animate([here, there], { duration: 220 * tempo() }), 220);
          shot.remove();
        } else {
          const lunge = {
            left: `calc(${here.left} * .6 + ${there.left} * .4)`,
            top: `calc(${here.top} * .6 + ${there.top} * .4)`
          };
          await finished(attacker.animate([here, lunge, here], { duration: 240 * tempo() }), 240);
        }
      }
      floatText(target, `−${event.damage}${event.kills ? ` · caen ${event.kills}` : ''}`, 'damage');
      flash(target);
    } else if (event.damage != null) { floatText(target, `${Rules.spells[event.spell].symbol} −${event.damage}`, 'spark', branchOf(event.spell)); flash(target); }
    else if (event.spell === 'heal') floatText(target, `✚ +${event.restored}`, 'heal', 'blanca');
    else floatText(target, `${Rules.spells[event.spell].symbol} ${Rules.spells[event.spell].name}`, 'spark', branchOf(event.spell));
    target.querySelector('.bf-count').textContent = event.count;
    target.classList.toggle('dead', !event.count);
    await pause(380);
  }
}

// Ejecuta una orden y deja que actúen los demás hasta que vuelva a tocarte.
async function order(action) {
  const battle = battleUi.battle;
  if (!battle || battleUi.busy) return;
  battleUi.busy = true;
  battleUi.spell = null;
  let next = action;
  while (next && battleUi.battle === battle && !battle.result && state.screen === 'battle') {
    const events = Rules.act(battle, next);
    if (!events) break;
    if (!isLieutenant() && !battle.lesson) state.heroMagic = battle.hero.magic;
    if (battle.result) endBattle(battle.result);
    else saveGame(true);
    updateScreenWhileBusy();
    await play(events, battle);
    if (battleUi.battle !== battle) return;
    updateScreenWhileBusy();
    const automatic = !battle.result && (activeUnit().side === 'enemy' || battle.auto);
    if (automatic) await pause(battle.auto ? 120 : 250);
    next = automatic && !battle.result && (activeUnit().side === 'enemy' || battle.auto) ? Rules.aiAction(battle) : null;
  }
  // Si mientras tanto empezó otro combate, no tocar su estado.
  if (battleUi.battle !== battle) return;
  battleUi.busy = false;
  updateScreen();
}
// Refresca el turno sin recolocar las tropas, para no saltarse las animaciones.
function updateScreenWhileBusy() {
  const battle = battleUi.battle;
  clearPreview();
  for (const cell of battleUi.cells.values()) cell.classList.remove('reachable', 'target', 'spell-target', 'active', 'deploy', 'picked');
  for (const [id, element] of battleUi.units) element.classList.toggle('active', id === battle.activeId);
  $('#bf-setup').hidden = true;
  for (const [k, cell] of battleUi.cells) paintGate(cell, k);
  renderHero();
  renderLog();
  setStatus(battle.log[0] || '');
  for (const id of ['#battle-wait', '#battle-defend', '#battle-book', '#bf-hero-button']) $(id).disabled = true;
  $('#retreat-battle').disabled = !battle.auto || Boolean(battle.result);
  renderTurnOrder();
}

function renderBattle() {
  const battle = state.battle;
  if (!battle) return;
  if (battleUi.battle !== battle) {
    Object.assign(battleUi, { battle, busy: false, spell: null, picked: null });
    battle.auto = false;
    buildBoard();
  }
  const titles = {
    ...hordeTitles(),
    ...warlordTitles(battle.scenario),
    ...(isBeastFight(battle.scenario) && beastPack(battle.scenario) ? { [battle.scenario]: ['ENCUENTRO · MANADA SALVAJE', BEASTS[beastPack(battle.scenario).kind].name] } : {}),
    quarryBandits: ['ENCUENTRO · CANTERA GRIS', 'Saqueadores de la cantera'],
    roots: ['ASEDIO · BOSQUE VIEJO', 'Castillo de las Raíces'],
    river: ['ASEDIO · LOS VADOS', 'Castillo del Río'],
    lookout: ['ASEDIO · LAS TORRES', 'Castillo del Mirador'],
    lakeBeacon: ['ENCUENTRO · EL LAGO', 'Faro del Lago'],
    sierraBeacon: ['ENCUENTRO · LA SIERRA', 'Faro de la Sierra'],
    mirrorGate: ['ASEDIO · LA PUERTA', 'Puerta de los espejos'],
    hydroTower: ['COMBATE FINAL · LA TORRE', 'La torre de Hydro'],
    hunter: ['CAMPO ABIERTO', 'El castellano sale a cazar'],
    elfWatch1: ['ENCUENTRO · BOSQUE', 'Guardia del bosque'],
    elfWatch2: ['ENCUENTRO · VADO', 'Guardia del vado'],
    goldBandits: ['ENCUENTRO · MINA DEL VALLE', 'Banda de la mina'],
    crystals: ['ENCUENTRO · LUZ AZUL', 'Custodios de los cristales'],
    orcScouts: ['ENCUENTRO · ACCESO AL PASO', 'Avanzada orca'],
    towerOne: ['ASEDIO · PRIMERA TORRE', 'Torre de la entrada'],
    towerTwo: ['ASEDIO · SEGUNDA TORRE', 'Torre de la salida'],
    gate1: ['ASEDIO · PRIMER CASTILLO', 'Puerta de Adentro'],
    corrals: ['ASALTO · SEGUNDO CASTILLO', 'Los Corrales'],
    forge: ['ASEDIO · LA FORJA', 'La Forja'],
    council: ['ASEDIO · CUARTO CASTILLO', 'Fortaleza del Consejo'],
    chief: ['ENCUENTRO · CAMPO ABIERTO', 'Jefa de los Corrales'],
    clanRoad1: ['ENCUENTRO · PASO DEL SUR', 'Cobradores del paso'],
    clanRoad2: ['ENCUENTRO · CAZADORES', 'Cazadores sin clan'],
    clanRoad3: ['ENCUENTRO · SUBIDA A LA FORJA', 'Centinelas de la Forja'],
    clanRoad4: ['ENCUENTRO · PUENTE', 'Guardia del puente'],
    totemBone: ['ENCUENTRO · OSARIO', 'Tótem de Hueso'],
    totemSmoke: ['ENCUENTRO · HUMO', 'Tótem de Humo'],
    totemVoice: ['ENCUENTRO · VOCES', 'Tótem de Voz'],
    watch3: ['ENCUENTRO · CENIZA', 'Vigías de la ceniza'],
    pass3: ['ENCUENTRO · DESFILADERO', 'Guardia del desfiladero'],
    lesson: ['LECCIÓN DE PRUEBA · NO CUENTA', 'Muñecos y espíritus'],
    sorcerer: ['COMBATE FINAL · SANTUARIO', 'El santuario de Ozag'],
    rift: ['ENCUENTRO · LA GRIETA', 'La grieta'],
    emberRoad: ['ENCUENTRO · DOMINIOS', 'Guardia de la calzada oeste'],
    chainRoad: ['ENCUENTRO · DOMINIOS', 'Guardia de la calzada este'],
    ember: ['ASEDIO · DOMINIOS', 'Fortaleza de la Brasa'],
    chains: ['ASEDIO · DOMINIOS', 'Fortaleza de los Grilletes'],
    sunken: ['COMBATE FINAL · DOMINIOS', 'Fortaleza Hundida'],
    raid: ['CAMPO ABIERTO', state.chapter === 8 ? 'Partida enemiga' : 'Incursión orca'],
    eSupply: ['ENCUENTRO · CAMINO DEL SUR', 'El Azuzador'],
    eCorridor: ['ASEDIO · EL CORREDOR', 'El Cortacaminos'],
    ePass: ['ASEDIO · LA ENTRADA', 'El Portero'],
    captain: ['COMBATE FINAL · CATACUMBA', 'El capitán del rey demonio']
  };
  $('#screen-title').textContent = (titles[battle.scenario] || skirmishTitle(battle.scenario) || titles.quarryBandits)[1];
  updateScreen();
  if (inSetup()) $('#battle-begin').focus({ preventScroll: true });
  if (!battleUi.busy && !battle.result && activeUnit()?.side === 'enemy') order(Rules.aiAction(battle));
}

$('#battle-split').addEventListener('click', () => {
  const battle = battleUi.battle;
  if (!inSetup()) return;
  if (!battleUi.picked) return notify('Pulsa primero el grupo que quieres dividir.');
  if (!Rules.split(battle, battleUi.picked)) return notify('Ese grupo no se puede dividir.');
  battleUi.picked = null;
  buildBoard();
  updateScreen();
  saveGame(true);
});
function beginBattle() {
  if (!inSetup()) return;
  battleUi.picked = null;
  Rules.begin(battleUi.battle);
  saveGame(true);
  updateScreen();
  if (activeUnit()?.side === 'enemy') order(Rules.aiAction(battleUi.battle));
}
function toggleAuto() {
  const battle = battleUi.battle;
  if (!battle || battle.result || inSetup()) return;
  battle.auto = !battle.auto;
  battleUi.spell = null;
  $('#battle-auto').setAttribute('aria-pressed', String(battle.auto));
  if (battle.auto && !battleUi.busy) order(Rules.aiAction(battle));
  else if (!battleUi.busy) updateScreen();
}
// Antes de una pelea perdida o muy cara, se dice qué hacer mientras aún se puede salir gratis.
function renderRisk(result) {
  const bad = result?.level === 'bad', costly = !bad && result && result.loss >= 60;
  $('#bf-risk').hidden = !(bad || costly);
  $('#bf-risk').textContent = bad ? 'Con este ejército lo normal es perder. Retírate sin bajas, recluta más o espera otra semana.'
    : costly ? `Saldrá caro: perderías cerca del ${result.loss}%. Cada semana que esperes habrá más reclutas.` : '';
  $('#battle-begin').textContent = bad ? 'Luchar igualmente' : 'Empezar batalla';
}
$('#battle-begin').addEventListener('click', beginBattle);
$('#battle-book').addEventListener('click', openSpellbook);
$('#bf-hero-button').addEventListener('click', openSpellbook);
$('#battle-wait').addEventListener('click', () => { if (playerTurn()) order({ type: 'wait' }); });
$('#battle-defend').addEventListener('click', () => { if (playerTurn()) order({ type: 'defend' }); });
$('#battle-auto').addEventListener('click', toggleAuto);
$('#bf-zoom').addEventListener('click', () => {
  const zoomed = $('.bf-field').classList.toggle('zoomed');
  $('#bf-zoom').setAttribute('aria-pressed', String(zoomed));
  $('#bf-zoom').textContent = zoomed ? 'Ver todo' : 'Acercar';
  battleUi.followed = null;
});
$('#battle-log-toggle').addEventListener('click', () => {
  const log = $('#battle-log');
  log.hidden = !log.hidden;
  $('#battle-log-toggle').setAttribute('aria-expanded', String(!log.hidden));
});
$('#retreat-battle').addEventListener('click', () => {
  const battle = battleUi.battle;
  if (!battle || battle.result) return;
  if (!battle.lesson && !window.confirm('¿Retirarte? Conservas las tropas que siguen en pie y el enemigo permanece en el mapa.')) return;
  battle.auto = false;
  battle.activeId = null;
  battle.result = 'retreat';
  endBattle('retreat');
  updateScreen();
});
$('#battle-inspect').addEventListener('click', inspectUnit);
$('#battle-board').addEventListener('pointerleave', () => { if (battleUi.battle) { battleUi.hover = null; clearPreview(); setStatus(defaultStatus()); } });
$('#battle-board').addEventListener('keydown', event => {
  const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  const cell = event.target.closest('.bf-hex');
  if (!delta || !cell) return;
  event.preventDefault();
  const next = battleUi.cells.get(Rules.key(Number(cell.dataset.x) + delta[0], Number(cell.dataset.y) + delta[1]));
  if (next) { cell.tabIndex = -1; next.tabIndex = 0; next.focus({ preventScroll: true }); }
});
document.addEventListener('keydown', event => {
  if (state.screen !== 'battle' || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  // Con el libro o una ficha abiertos, las teclas son del diálogo.
  if ($('#spellbook').open || $('#unit-sheet').open) {
    if (event.key.toLowerCase() === 'c') $('#spellbook').close();
    return;
  }
  const pressed = event.key.toLowerCase();
  if (pressed === 'escape' && (battleUi.spell || battleUi.picked)) { battleUi.spell = null; battleUi.picked = null; updateScreen(); }
  else if (pressed === 'enter' && inSetup() && !event.target.closest('button')) beginBattle();
  else if (pressed === 'c') openSpellbook();
  else if (pressed === 'f') inspectUnit();
  else if (pressed === 'w' && playerTurn() && !activeUnit().waited) order({ type: 'wait' });
  else if (pressed === 'd' && playerTurn()) order({ type: 'defend' });
  else if (pressed === 'a') toggleAuto();
});
