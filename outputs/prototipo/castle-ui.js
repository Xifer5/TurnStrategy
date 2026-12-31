// Pantalla de castillo: vista de la ciudad, ventanas de obra y reclutamiento y las dos filas de tropas.
// Se carga después de game.js y usa sus datos y reglas.
const castleUi = { selected: null, split: false, window: null, city: null };
const ARMY_SLOTS = 8;
const clanChapter = () => [0, 2, 3, 5, 6, 7, 8, 14, 15, 16, 17].includes(state.chapter);
const q = selector => document.querySelector(selector);

function make(tag, className, html) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (html != null) element.innerHTML = html;
  return element;
}
// La pantalla sirve a cualquier ciudad: Cantoalba (capítulos I y IV) y las de los clanes (II y III).
function cityData() {
  // En la pantalla de castillo manda el que se está mirando, aunque el héroe esté en otro.
  if (clanChapter()) return clanCity(state.screen === 'castle' && castleUi.city || strongholdHere()?.id || castleUi.city);
  return {
    id: 'cantoalba', name: state.chapter === 4 ? 'Ciudadela real' : 'Bastión de Cantoalba', catalog: buildingData, built: state.buildings,
    stock: state.recruitStock, garrison: state.garrisons.cantoalba, units: recruitData,
    allUnits: humanFactionData.units, evolutions: evolveData, hall: 'townHall', fort: 'fort', training: 'training',
    builtToday: state.lastBuildDay.cantoalba === state.day,
    present: heroAtCastle, income: castleIncome, growth: weeklyGrowth, evolutionCost: evolutionUnitCost
  };
}
const dwellingUnits = (city, buildingId) => city.units.filter(unit => unit.building === buildingId);
const unitInfo = kind => armyUnits().find(unit => unit.id === kind);
// Ocho grupos como máximo en cada fila.
const hasRoom = (army, kind) => army[kind] > 0 || Object.values(army).filter(count => count > 0).length < ARMY_SLOTS;
const buildingName = (city, id) => city.catalog.find(item => item.id === id)?.name || id;
// Niveles de una parcela, del primero al último.
const chainOf = (city, slot) => city.catalog.filter(item => slotOf(city.catalog, item) === slot);
const levelOf = (city, item) => chainOf(city, slotOf(city.catalog, item)).indexOf(item) + 1;

// built, ready (se puede construir hoy), today (ya hubo obra), poor (faltan recursos) o locked (faltan requisitos).
function buildState(city, item) {
  if (city.built.has(item.id)) return 'built';
  if ((item.needs || []).some(required => !city.built.has(required))) return 'locked';
  if (!canAfford(item.cost)) return 'poor';
  return city.builtToday ? 'today' : 'ready';
}
const stateText = {
  built: '✓ Construido', ready: 'Puedes construirlo', today: 'Mañana podrás construirlo',
  poor: 'Faltan recursos', locked: 'Faltan requisitos'
};
const requirementText = (city, item) => (item.needs || [])
  .map(required => `${city.built.has(required) ? '✓' : '✗'} ${buildingName(city, required)}`).join(' · ') || 'Ninguno';

function inspectBuilding(item) {
  const city = cityData();
  const status = buildState(city, item);
  showCastleDetail({
    title: item.name, art: buildingArt(item), description: item.desc,
    facts: status === 'built' ? [['Estado', 'Construido']] : [
      ['Coste', costText(item.cost)], ['Tienes', costText(state.resources)], ['Requisitos', requirementText(city, item)]
    ],
    action: status === 'built' ? 'Cerrar' : item.upgradeOf ? 'Confirmar mejora' : 'Confirmar construcción',
    reason: { today: 'Ya hiciste la obra de hoy. Termina el día para construir otra vez.', poor: 'Recursos insuficientes.', locked: 'Primero construye los requisitos.' }[status] || '',
    confirm: () => { if (status === 'ready') construct(city.id, item); }
  });
}
function construct(castleId, item) {
  const city = cityData();
  if (city.id !== castleId || buildState(city, item) !== 'ready') return;
  for (const [resource, amount] of Object.entries(item.cost)) state.resources[resource] -= amount;
  const growthBefore = Object.fromEntries(city.units.map(unit => [unit.id, city.growth(unit)]));
  city.built.add(item.id);
  // La reserva recibe la tropa nueva o el crecimiento extra.
  for (const unit of city.units) {
    if (!city.built.has(unit.building)) continue;
    const growth = cityData().growth(unit);
    const added = unit.building === item.id ? growth : growth - growthBefore[unit.id];
    if (added > 0) city.stock[unit.id] = (city.stock[unit.id] || 0) + added;
  }
  state.lastBuildDay[castleId] = state.day;
  const slot = slotOf(city.catalog, item);
  lastCityWork = { castleId, day: state.day, slot, name: item.name };
  q('#tv-window').close();
  renderResources();
  renderCastle();
  if (typeof sfx === 'function') sfx('build');
  const learned = learnFromGuild();
  saveGame(true);
  q(`#tv-plots [data-slot="${slot}"]`)?.classList.add('just-built');
  setCastleStatus(`✓ ${item.name} ${item.upgradeOf ? 'mejorado' : 'construido'}. ${item.desc}${learned.length ? ` ${leaderName()} aprende: ${learned.join(', ')}.` : ''}`);
}

function recruit(kind) {
  const city = cityData();
  const unit = city.units.find(entry => entry.id === kind);
  const dwelling = city.catalog.find(item => item.id === unit.building);
  const built = city.built.has(unit.building);
  const stock = city.stock[kind] || 0;
  const max = Math.min(stock, affordableCount(unit.cost));
  // En los castillos de los clanes y élficos solo se recluta con un héroe delante.
  const away = clanChapter() && !city.present() && !city.remote;
  const refused = city.refusal?.(unit) || '';
  const reason = !built ? `Construye ${dwelling.name} para reclutar ${unit.name.toLowerCase()}.`
    : away ? farWarning()
    : refused ? refused
    : stock < 1 ? 'No quedan reclutas. La reserva se repone al empezar la semana.'
      : max < 1 ? 'No te alcanzan los recursos para una unidad.' : '';
  const stats = unitInfo(kind).battle;
  let quantity = max, target = city.present() && hasRoom(state.army, kind) ? 'hero' : 'castle';
  showCastleDetail({
    title: `Reclutar ${unit.name.toLowerCase()}`, art: unitSprite(kind), description: unitInfo(kind).role,
    facts: [
      ['Precio', `${costText(unit.cost)} por unidad`], ['Disponibles', `${stock} · +${city.growth(unit)} por semana`],
      ['Ataque · defensa', `${stats.attack} · ${stats.defense}`], ['Daño', `${stats.damage[0]}–${stats.damage[1]}`],
      ['Vida · velocidad', `${stats.hp} · ${stats.speed}`], ['Ataque', stats.shots ? `A distancia · ${stats.shots} disparos` : 'Cuerpo a cuerpo']
    ],
    action: built ? 'Reclutar' : `Ver ${dwelling.name}`,
    reason: built ? reason : '',
    controls: () => {
      if (!built) q('#castle-detail-controls').append(make('p', 'quantity-preview', reason));
      else if (!reason) quantityControls(max, 'Cantidad', (count, destination) => {
        quantity = count;
        target = destination;
        q('#castle-detail-action').textContent = `Reclutar ${count} · ${costText(scaledCost(unit.cost, count))}`;
        return destination === 'hero' ? `Se unen al ejército de ${leaderName()}.` : 'Se quedan en la guarnición.';
      }, [...(city.present() && hasRoom(state.army, kind) ? [['hero', `Ejército de ${leaderName()}`]] : []), ['castle', 'Guarnición del castillo']], max);
    },
    confirm: () => {
      if (!built) { inspectBuilding(dwelling); return; }
      const cost = scaledCost(unit.cost, quantity);
      const army = target === 'hero' ? state.army : city.garrison;
      if (!Number.isInteger(quantity) || quantity < 1 || (city.stock[kind] || 0) < quantity
        || !canAfford(cost) || away || (target === 'hero' && !city.present())) return;
      if (!hasRoom(army, kind)) { setCastleStatus(`No caben más de ${ARMY_SLOTS} grupos.`); return; }
      for (const [resource, value] of Object.entries(cost)) state.resources[resource] -= value;
      army[kind] = (army[kind] || 0) + quantity;
      city.stock[kind] -= quantity;
      if (state.chapter === 2) state.clan.recruitDay ??= state.day;
      renderResources();
      renderCastle();
      renderArmyCount();
      saveGame(true);
      setCastleStatus(`✓ ${quantity} ${unit.name.toLowerCase()} ${target === 'hero' ? `se unen a ${leaderName()}` : 'quedan en la guarnición'}.`);
    }
  });
}

function evolve(entry) {
  const count = state.army[entry.from] || 0, cost = count * cityData().evolutionCost(entry);
  showCastleDetail({
    title: `${entry.fromName} → ${entry.toName}`, art: unitSprite(entry.to), description: entry.desc,
    facts: [['Tropas', `${count} ${entry.fromName.toLowerCase()} con ${leaderName()}`], ['Coste total', `${cost} de oro`]],
    action: `Evolucionar ${count}`,
    reason: evolveBlocked(entry),
    confirm: () => {
      if (evolveBlocked(entry) || state.army[entry.from] !== count) return;
      state.resources.gold -= cost;
      state.army[entry.from] = 0;
      state.army[entry.to] = (state.army[entry.to] || 0) + count;
      renderResources();
      renderCastle();
      renderArmyCount();
      saveGame(true);
      setCastleStatus(`✓ ${count} ${entry.fromName.toLowerCase()} ahora son ${entry.toName.toLowerCase()}.`);
    }
  });
}
function evolveBlocked(entry) {
  const count = state.army[entry.from] || 0;
  const city = cityData();
  if (!city.built.has(city.training)) return `Falta ${buildingName(city, city.training)}.`;
  if (!city.present()) return `${leaderName()} debe estar en ${city.name}.`;
  if (!count) return `${leaderName()} no lleva ${entry.fromName.toLowerCase()}.`;
  return canAfford({ gold: count * city.evolutionCost(entry) }) ? '' : 'Oro insuficiente.';
}

// --- Ventanas: construir, reclutar y evolucionar ---
function openWindow(type, filter) {
  castleUi.window = { type, filter };
  hideCastleCard();
  renderWindow();
  if (!q('#tv-window').open) q('#tv-window').showModal();
}
function renderWindow() {
  const city = cityData();
  const { type, filter } = castleUi.window;
  const list = make('div', 'tv-cards');
  let title, note;
  if (type === 'build') {
    title = 'Construir';
    note = city.builtToday ? 'Ya hiciste la obra de hoy.' : 'Una obra por día. Elige un edificio.';
    for (const base of city.catalog.filter(entry => !entry.upgradeOf)) {
      const chain = chainOf(city, base.id);
      const item = chain.find(entry => !city.built.has(entry.id)) || chain[chain.length - 1];
      const status = buildState(city, item);
      const card = make('button', 'tv-option', `<strong>${item.name}</strong><span>${status === 'built' ? item.desc : costText(item.cost)}</span><em>${chain.length > 1 ? `Nivel ${levelOf(city, item)} de ${chain.length} · ` : ''}${stateText[status]}</em>`);
      card.type = 'button';
      card.dataset.status = status;
      card.dataset.building = item.id;
      card.prepend(buildingArt(item));
      card.onclick = () => inspectBuilding(item);
      list.append(card);
    }
  } else if (type === 'recruit') {
    title = 'Reclutar';
    note = 'La reserva crece cada semana.';
    for (const unit of city.units.filter(entry => !filter || entry.building === filter)) {
      const built = city.built.has(unit.building);
      const stock = city.stock[unit.id] || 0;
      const card = make('button', 'tv-option', `<strong>${unit.name}</strong><span>${costText(unit.cost)} por unidad</span><em>${built ? `${stock} disponibles · +${city.growth(unit)}/semana` : `Falta ${buildingName(city, unit.building)}`}</em>`);
      card.type = 'button';
      card.dataset.status = !built ? 'locked' : stock && affordableCount(unit.cost) ? 'ready' : 'poor';
      card.dataset.unit = unit.id;
      card.prepend(unitSprite(unit.id));
      card.onclick = () => recruit(unit.id);
      list.append(card);
    }
  } else {
    title = 'Evolucionar tropas';
    note = `Evoluciona las tropas que viajan con ${leaderName()}.`;
    for (const entry of city.evolutions) {
      const count = state.army[entry.from] || 0;
      const blocked = evolveBlocked(entry);
      const card = make('button', 'tv-option', `<strong>${entry.fromName} → ${entry.toName}</strong><span>${entry.desc}</span><em>${blocked || `${count} tropas · ${count * city.evolutionCost(entry)} oro`}</em>`);
      card.type = 'button';
      card.dataset.status = blocked ? 'locked' : 'ready';
      card.prepend(unitSprite(entry.to));
      card.onclick = () => evolve(entry);
      list.append(card);
    }
  }
  q('#tv-window-title').textContent = title;
  q('#tv-window-note').textContent = note;
  q('#tv-window-body').replaceChildren(list);
}

// --- Vista de la ciudad ---
function plotAction(city, base) {
  if (!city.built.has(base.id)) return () => inspectBuilding(base);
  if (base.id === city.hall) return () => openWindow('build');
  if (base.id === 'market') return openMarket;
  if (base.id === 'mageGuild') return openGuild;
  const chain = chainOf(city, base.id);
  if (base.id === city.fort) return () => inspectBuilding(chain.find(item => !city.built.has(item.id)) || chain[chain.length - 1]);
  const units = dwellingUnits(city, base.id);
  if (units.length === 1) return () => recruit(units[0].id);
  if (units.length) return () => openWindow('recruit', base.id);
  if (base.id === city.training) return () => openWindow('evolve');
  return () => inspectBuilding(chain.find(item => !city.built.has(item.id)) || chain[chain.length - 1]);
}
function plotHint(city, base) {
  if (!city.built.has(base.id)) return stateText[buildState(city, base)];
  if (base.id === city.hall) return `${city.income()} de oro al día`;
  if (base.id === city.fort) return `Tropas semanales ×${Math.max(...chainOf(city, city.fort).filter(item => city.built.has(item.id)).map(item => item.effects.growthMultiplier))}`;
  const units = dwellingUnits(city, base.id);
  if (base.id === 'market') return 'Comerciar';
  if (base.id === 'mageGuild') return 'Aprender hechizos';
  if (units.length) return units.map(unit => `${city.stock[unit.id] || 0} ${unit.name.toLowerCase().replace(' del clan', '')}`).join(' · ');
  if (base.id === city.training) return 'Evolucionar tropas';
  return 'Ver';
}
// Vista panorámica: cada edificio construido se apoya en una terraza del fondo pintado.
// [centro, suelo desde arriba, ancho], en % de la imagen de fondo (no de la pantalla).
const CITY_SCENES = {
  // [izquierda %, base %, ancho %] de cada edificio sobre el fondo.
  demon: {
    demonGate: [17, 55, 20], demonThrone: [52, 50, 19], mageGuild: [82, 61, 16],
    demonHall: [33, 63, 17], demonForge: [68, 70, 17],
    demonPit: [13, 84, 18], demonKennel: [38, 95, 17], market: [58, 91, 17], demonRoost: [85, 89, 17]
  },
  human: {
    fort: [23, 57, 23], townHall: [55, 58, 24], mageGuild: [75, 59, 17],
    barracks: [13, 72, 16], gallery: [35, 69, 16], stables: [66, 72, 17], aerie: [84, 75, 17],
    workshop: [27, 90, 18], market: [50, 81, 17], training: [73, 89, 20]
  },
  elf: {
    elfFort: [23, 60, 17], elfHall: [52, 67, 20], mageGuild: [68, 61, 15], dragonCrown: [82, 62, 17],
    scoutLodge: [15, 76, 17], bowGrove: [31, 74, 16], oakGuard: [69, 75, 17],
    stagGlade: [19, 90, 19], market: [43, 89, 17], elfDrill: [62, 90, 19], rootWorks: [80, 87, 18]
  },
  clan: {
    orcFort: [33, 54, 17], orcHall: [51, 52, 19], stormNest: [70, 53, 16], mageGuild: [85, 63, 13],
    raiderCamp: [15, 66, 17], warHunt: [37, 70, 16], bonePit: [66, 69, 16],
    boarPens: [22, 87, 18], market: [48, 82, 16], orcDrill: [65, 85, 17], ramForge: [84, 80, 18]
  },
  dwarf: {
    dwarfGate: [21, 55, 16], dwarfHall: [45, 54, 20], dwarfRunes: [73, 55, 15],
    dwarfForgeHall: [33, 69, 16], dwarfRange: [63, 68, 16], dwarfFoundry: [83, 71, 18],
    dwarfMine: [20, 83, 18], dwarfPens: [42, 87, 19], market: [63, 86, 16],
    mageGuild: [91, 57, 13], dwarfDrill: [83, 89, 16]
  }
};
// Coloca los edificios sobre el fondo tal y como se ve: el mismo recorte que hace `background: cover`.
function layoutScene() {
  const plots = q('#tv-plots'), stage = plots.closest?.('.tv-stage');
  if (!stage?.clientWidth || !plots.classList.contains('scene')) return;
  const scale = Math.max(stage.clientWidth / 1376, stage.clientHeight / 768), width = 1376 * scale, height = 768 * scale;
  const outer = stage.getBoundingClientRect(), inner = plots.getBoundingClientRect();
  const left = outer.left + stage.clientLeft - inner.left + (stage.clientWidth - width) / 2;
  const top = outer.top + stage.clientTop - inner.top + (stage.clientHeight - height) * 0.75;
  for (const plot of plots.querySelectorAll('.tv-plot[data-spot]')) {
    const [u, v, w] = plot.dataset.spot.split(',').map(Number);
    // Más lejos, algo más pequeño, pero sin quedarse en miniatura.
    const size = Math.min(w / 100 * width, inner.height * 0.54) * (0.94 + (v - 55) * 0.003);
    // Los de atrás pueden asomar en la franja de la cabecera; si aun así no caben, bajan un poco.
    const ceiling = outer.top + stage.clientTop - inner.top + 4;
    const base = Math.min(inner.height - 2, Math.max(top + v / 100 * height, size + ceiling));
    plot.style.setProperty('--w', `${size}px`);
    plot.style.setProperty('--x', `${Math.max(0, Math.min(inner.width - size, left + u / 100 * width - size / 2))}px`);
    plot.style.setProperty('--y', `${base - size}px`);
  }
}
if (typeof ResizeObserver === 'function') new ResizeObserver(() => layoutScene()).observe(q('#tv-plots'));
let sceneView = true;
function renderPlots() {
  const city = cityData(), scene = CITY_SCENES[city.look || (city.id === 'cantoalba' ? 'human' : 'clan')];
  q('#castle-view').hidden = !scene;
  q('#castle-view').textContent = sceneView ? 'Ver lista' : 'Ver paisaje';
  q('#castle-view').setAttribute('aria-pressed', String(sceneView));
  q('#tv-plots').classList.toggle('scene', Boolean(scene && sceneView));
  q('#tv-plots').replaceChildren(...city.catalog.filter(item => !item.upgradeOf).map(base => {
    const built = city.built.has(base.id);
    const chain = chainOf(city, base.id);
    const current = [...chain].reverse().find(item => city.built.has(item.id)) || base;
    const upgrade = built ? chain.find(item => !city.built.has(item.id)) : null;
    const level = built && chain.length > 1 ? ` · Nivel ${levelOf(city, current)}` : '';
    const plot = make('button', 'tv-plot', `<span class="tv-label"><strong>${current.name}${level}</strong><span>${plotHint(city, base)}</span></span>`);
    plot.type = 'button';
    plot.dataset.slot = base.id;
    plot.dataset.status = built ? 'built' : buildState(city, base);
    const place = scene?.[base.id];
    if (place) {
      plot.dataset.spot = place.join(',');
      // Lo que está más abajo se dibuja por delante.
      plot.style.setProperty('--z', String(place[1] - 40));
    }
    plot.setAttribute('aria-label', `${current.name}${level}`);
    plot.prepend(buildingArt(current));
    if (upgrade && buildState(city, upgrade) === 'ready') plot.append(make('span', 'tv-upgrade', '▲ Mejorable'));
    plot.onclick = plotAction(city, base);
    const pending = built ? upgrade || null : base;
    const show = () => showPlotCard(plot, city, current, pending);
    plot.addEventListener('pointerenter', show);
    plot.addEventListener('focus', show);
    plot.addEventListener('pointerleave', hideCastleCard);
    plot.addEventListener('blur', hideCastleCard);
    plot.addEventListener('contextmenu', event => { event.preventDefault(); hideCastleCard(); inspectBuilding(pending || current); });
    return plot;
  }));
  layoutScene();
}
function showCard(anchor, html) {
  const card = q('#tv-card'), screen = q('#castle-screen').getBoundingClientRect(), rect = anchor.getBoundingClientRect();
  card.innerHTML = html;
  card.hidden = false;
  const above = rect.top - screen.top - card.offsetHeight - 6;
  const left = rect.left + rect.width / 2 - screen.left - card.offsetWidth / 2;
  card.style.left = `${Math.max(4, Math.min(screen.width - card.offsetWidth - 4, left))}px`;
  card.style.top = `${above > 4 ? above : Math.min(screen.height - card.offsetHeight - 4, rect.bottom - screen.top + 6)}px`;
}
function showPlotCard(plot, city, current, pending) {
  const extra = !pending ? '' : `<p>${city.built.has(current.id) ? `Mejora: ${pending.name} · ` : ''}${costText(pending.cost)}<br>Requisitos: ${requirementText(city, pending)}<br><b>${stateText[buildState(city, pending)]}</b></p>`;
  showCard(plot, `<h3>${current.name}</h3><p>${current.desc}</p>${extra}<small>Clic derecho: ficha y mejora</small>`);
  setCastleStatus(city.built.has(current.id) ? `${current.name}: pulsa para ${slotOf(city.catalog, current) === city.hall ? 'construir' : 'usarlo'}.` : `${current.name}: pulsa para ver su construcción.`);
}
function hideCastleCard() { q('#tv-card').hidden = true; }
function setCastleStatus(text) { q('#tv-status').textContent = text; }

// --- Guarnición y ejército de Mara ---
const armyOf = side => side === 'hero' ? state.army : cityData().garrison;
const otherSide = side => side === 'hero' ? 'castle' : 'hero';
// Mara debe conservar al menos una tropa.
const movable = (side, kind) => Math.max(0, side === 'hero' ? Math.min(armyOf(side)[kind] || 0, totalArmy() - 1) : armyOf(side)[kind] || 0);

function transfer(side, kind, count) {
  if (!cityData().present() || !Number.isInteger(count) || count < 1 || count > movable(side, kind)) return;
  const from = armyOf(side), to = armyOf(otherSide(side));
  if (!hasRoom(to, kind)) { setCastleStatus(`No caben más de ${ARMY_SLOTS} grupos.`); return; }
  from[kind] -= count;
  to[kind] = (to[kind] || 0) + count;
  renderCastle();
  renderArmyCount();
  saveGame(true);
  setCastleStatus(`✓ ${count} ${unitInfo(kind).name.toLowerCase()} ${side === 'hero' ? 'quedan en la guarnición' : `se unen a ${leaderName()}`}.`);
}
function moveSelected(split) {
  const { side, kind } = castleUi.selected;
  const max = movable(side, kind), name = unitInfo(kind).name.toLowerCase();
  if (!max) { setCastleStatus(`${leaderName()} debe conservar al menos una tropa.`); return; }
  castleUi.selected = null;
  if (!split || max === 1) { transfer(side, kind, max); return; }
  let quantity = max;
  renderArmies();
  showCastleDetail({
    title: `Dividir ${name}`, art: unitSprite(kind),
    description: side === 'hero' ? 'Elige cuántos se quedan en el castillo.' : `Elige cuántos acompañan a ${leaderName()}.`,
    facts: [['Disponibles', armyOf(side)[kind]]], action: 'Trasladar',
    controls: () => quantityControls(max, 'Cantidad', count => {
      quantity = count;
      return `Quedan ${armyOf(side)[kind] - count} donde están.`;
    }, null, Math.ceil(max / 2)),
    confirm: () => transfer(side, kind, quantity)
  });
}
function clickSlot(side, kind, event) {
  const selected = castleUi.selected;
  hideCastleCard();
  if (selected && selected.side !== side) { moveSelected(castleUi.split || event.shiftKey); return; }
  if (!kind || (selected && selected.kind === kind)) castleUi.selected = null;
  else if (!cityData().present()) setCastleStatus(`${leaderName()} está fuera: hace falta un héroe en el castillo para mover tropas.`);
  else castleUi.selected = { side, kind };
  renderArmies();
}
function unitSheet(side, kind) {
  const stats = unitInfo(kind).battle;
  showCastleDetail({
    title: `${unitInfo(kind).name} × ${armyOf(side)[kind]}`, art: unitSprite(kind), description: unitInfo(kind).role,
    facts: [['Ataque · defensa', `${stats.attack} · ${stats.defense}`], ['Daño', `${stats.damage[0]}–${stats.damage[1]}`],
      ['Vida · velocidad', `${stats.hp} · ${stats.speed}`], ['Ataque', stats.shots ? `A distancia · ${stats.shots} disparos` : 'Cuerpo a cuerpo']],
    action: 'Cerrar', confirm: () => {}
  });
}
// Casilla del castillo que se está mirando.
const castleSpot = () => cityData().id === 'cantoalba' ? '2,4' : takenStrongholds().find(castle => castle.id === cityData().id)?.at;
function heroButton(text, title, onclick, portrait) {
  const button = make('button', 'tv-hero-button');
  button.type = 'button';
  button.title = title;
  button.setAttribute('aria-label', title);
  if (portrait) button.append(portraitImg(portrait));
  button.append(make('span', '', text));
  button.onclick = onclick;
  return button;
}
// Como en los clásicos: un héroe puede quedarse de guarnición y el otro pasar de visita.
function takeCommand() {
  switchHero();
  renderCastle();
  setCastleStatus(`Ahora mandas a ${leaderName()}.`);
}
function stationLeader() {
  const who = leaderName(), place = cityData().name;
  state.asleep = true;
  state.destination = null;
  switchHero();
  const city = cityData();
  if (city.present() || city.remote || remoteOrders()) renderCastle();
  else showScreen('map');
  const text = `${who} se queda de guarnición en ${place}. Ahora mandas a ${leaderName()}.`;
  setCastleStatus(text);
  notify(text);
}
function renderCastleHeroes() {
  const spot = castleSpot(), waiting = Boolean(state.bench && spot && benchAt(spot));
  q('#tv-garrison-hero').replaceChildren(...waiting ? [heroButton(benchName(), `${benchName()} está de guarnición: tomar el mando`, takeCommand, benchName())] : []);
  const actions = [];
  if (state.bench && spot === key(state.hero.x, state.hero.y)) actions.push(heroButton('Dejar aquí', `Dejar a ${leaderName()} de guarnición y mandar a ${benchName()}`, stationLeader));
  if (waiting && heroesTogether()) actions.push(heroButton('⇄ Tropas', 'Intercambiar tropas entre los dos héroes', openExchange));
  q('#tv-hero-actions').replaceChildren(...actions);
}

function renderArmies() {
  const present = cityData().present();
  const selected = castleUi.selected;
  for (const side of ['castle', 'hero']) {
    const troops = cityData().allUnits.filter(unit => armyOf(side)[unit.id] > 0);
    q(side === 'hero' ? '#tv-hero' : '#tv-garrison').replaceChildren(...Array.from({ length: ARMY_SLOTS }, (_, index) => {
      const unit = troops[index];
      const item = make('li'), slot = make('button', 'tv-slot');
      slot.type = 'button';
      if (unit) {
        slot.append(unitSprite(unit.id), make('span', '', String(armyOf(side)[unit.id])));
        slot.dataset.unit = unit.id;
        slot.setAttribute('aria-label', `${unit.name}: ${armyOf(side)[unit.id]}`);
        const show = () => {
          const stats = unit.battle;
          showCard(slot, `<h3>${unit.name} × ${armyOf(side)[unit.id]}</h3><p>Ataque ${stats.attack} · Defensa ${stats.defense}<br>Daño ${stats.damage[0]}–${stats.damage[1]} · Vida ${stats.hp} · Velocidad ${stats.speed}</p><small>Clic derecho: ficha</small>`);
        };
        slot.addEventListener('pointerenter', show);
        slot.addEventListener('focus', show);
        slot.addEventListener('pointerleave', hideCastleCard);
        slot.addEventListener('blur', hideCastleCard);
        slot.addEventListener('contextmenu', event => { event.preventDefault(); hideCastleCard(); unitSheet(side, unit.id); });
      } else slot.setAttribute('aria-label', 'Espacio libre');
      slot.classList.toggle('selected', Boolean(selected && unit && selected.side === side && selected.kind === unit.id));
      slot.classList.toggle('destination', Boolean(selected && selected.side !== side));
      slot.disabled = !unit && !(selected && selected.side !== side);
      slot.onclick = event => clickSlot(side, unit?.id, event);
      item.append(slot);
      return item;
    }));
  }
  renderHireButton();
  renderCastleHeroes();
  q('#tv-hero-row').classList.toggle('away', !present);
  q('#tv-hero-label').textContent = present ? leaderName() : `${leaderName()} (fuera)`;
  q('#tv-split').setAttribute('aria-pressed', String(castleUi.split));
  if (selected) setCastleStatus(`${unitInfo(selected.kind).name}: pulsa la otra fila para ${castleUi.split ? 'elegir cuántos mover' : 'moverlos todos'}.`);
}

// Solo se salta entre castillos en los que ahora mismo se puede mandar: donde está el héroe y los que obedecen de lejos.
function reachableCastles() {
  if (!clanChapter()) return [];
  return takenStrongholds().filter(castle => { const city = clanCity(castle.id); return city.present() || city.remote || remoteOrders(); });
}
function renderCastleNav() {
  const list = reachableCastles(), index = list.findIndex(castle => castle.id === cityData().id);
  q('#castle-nav').hidden = list.length < 2 || index < 0;
  if (!q('#castle-nav').hidden) q('#castle-nav-name').textContent = `${list[index].short} · ${index + 1} de ${list.length}`;
}
function stepCastle(step) {
  const list = reachableCastles(), index = list.findIndex(castle => castle.id === cityData().id);
  if (list.length < 2 || index < 0) return;
  castleUi.city = list[(index + step + list.length) % list.length].id;
  castleUi.selected = null;
  castleUi.split = false;
  showScreen('castle');
}
// Lo que hay para reclutar, a la vista: pulsar una casilla abre su reclutamiento.
function renderStock() {
  const city = cityData();
  q('#tv-stock').replaceChildren(...city.units.map(unit => {
    const built = city.built.has(unit.building), count = built ? city.stock[unit.id] || 0 : 0;
    const item = make('li'), slot = make('button', `tv-slot tv-recruit-slot${count ? '' : ' empty'}`);
    slot.type = 'button';
    slot.dataset.recruit = unit.id;
    slot.append(unitSprite(unit.id), make('span', '', built ? String(count) : '🔒'));
    const label = built ? `${unit.name}: ${count} para reclutar` : `${unit.name}: falta ${buildingName(city, unit.building)}`;
    slot.setAttribute('aria-label', label);
    slot.title = label;
    slot.onclick = () => recruit(unit.id);
    item.append(slot);
    return item;
  }));
}

function renderCastle() {
  const city = cityData();
  q('#castle-screen').dataset.castle = city.id === 'cantoalba' || city.look === 'human' ? '' : city.look || 'clan';
  q('#castle-income').textContent = `${city.income()} de oro al día`;
  q('#castle-build-status').textContent = city.builtToday ? 'Obra de hoy hecha' : '1 obra disponible hoy';
  if (castleUi.selected && !armyOf(castleUi.selected.side)[castleUi.selected.kind]) castleUi.selected = null;
  hideCastleCard();
  renderCastleNav();
  renderStock();
  renderPlots();
  setCastleStatus('Pulsa un edificio para usarlo. Para mover tropas, pulsa una y después la otra fila.');
  renderArmies();
  if (q('#tv-window').open) renderWindow();
}

for (const button of document.querySelectorAll('[data-castle-step]')) button.addEventListener('click', () => stepCastle(Number(button.dataset.castleStep)));
q('#exchange-dialog').addEventListener('close', () => { if (state.screen === 'castle') renderCastle(); });
q('#castle-view').addEventListener('click', () => { sceneView = !sceneView; renderPlots(); });
q('#tv-build').addEventListener('click', () => openWindow('build'));
q('#tv-recruit').addEventListener('click', () => openWindow('recruit'));
q('#tv-split').addEventListener('click', () => { castleUi.split = !castleUi.split; renderArmies(); });
document.addEventListener('keydown', event => {
  if (state.screen !== 'castle' || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  if (q('#castle-detail').open || q('#tv-window').open) return;
  const pressed = event.key.toLowerCase();
  if (pressed === 'escape' && castleUi.selected) { castleUi.selected = null; renderCastle(); }
  else if (pressed === 'arrowleft') stepCastle(-1);
  else if (pressed === 'arrowright') stepCastle(1);
  else if (pressed === 'b') openWindow('build');
  else if (pressed === 'r') openWindow('recruit');
});
