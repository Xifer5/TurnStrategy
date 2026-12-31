// Castillo: edificios, ingresos, reservas y reclutamiento.

const humanFactionData = contentData.factions.human;
const buildingData = humanFactionData.buildings;
// Cada edificio humano tiene su dibujo recortado, para las tarjetas y la vista panorámica.
// Los círculos altos del gremio comparten el dibujo del segundo.
for (const building of buildingData) building.artFile = `art/humanos/${building.id.replace(/^mageGuild[345]$/, 'mageGuild2')}.webp`;
const recruitData = humanFactionData.units.filter(unit => unit.recruit).map(unit => ({
  id: unit.id, name: unit.name, building: unit.buildingId, cost: unit.recruit.cost,
  amount: unit.recruit.groupSize, growth: unit.recruit.weeklyGrowth, icon: unit.icon
}));
function weeklyGrowth(unit) {
  const built = buildingData.filter(building => state.buildings.has(building.id));
  const base = unit.growth + built.reduce((sum, building) => sum + (building.effects?.weeklyGrowth?.[unit.id] || 0), 0);
  // La fortaleza multiplica todo el crecimiento; cuenta el nivel más alto construido.
  return Math.floor(base * Math.max(1, ...built.map(building => building.effects?.growthMultiplier || 1)));
}
// Primer edificio de una cadena de mejoras: identifica su parcela en la ciudad.
function slotOf(catalog, item) {
  return item.upgradeOf ? slotOf(catalog, catalog.find(entry => entry.id === item.upgradeOf)) : item.id;
}
function evolutionUnitCost(unit) {
  const discount = buildingData.reduce((max, building) => Math.max(max, state.buildings.has(building.id) ? building.effects?.evolutionDiscount || 0 : 0), 0);
  return Math.max(1, Math.floor(unit.perUnit * (1 - discount)));
}
function replenishRecruitStock() {
  for (const unit of recruitData) {
    if (!state.buildings.has(unit.building)) continue;
    state.recruitStock[unit.id] = (state.recruitStock[unit.id] || 0) + weeklyGrowth(unit);
  }
}
// Al terminar una obra, la reserva recibe la tropa nueva o el crecimiento extra.
function addRecruitStockForBuilding(buildingId, growthBefore) {
  for (const unit of recruitData) {
    if (!state.buildings.has(unit.building)) continue;
    const added = unit.building === buildingId ? weeklyGrowth(unit) : weeklyGrowth(unit) - growthBefore[unit.id];
    if (added > 0) state.recruitStock[unit.id] = (state.recruitStock[unit.id] || 0) + added;
  }
}
const unitNameById = new Map(humanFactionData.units.map(unit => [unit.id, unit.name]));
const evolveData = humanFactionData.evolutions.map(evolution => ({
  ...evolution, fromName: unitNameById.get(evolution.from), toName: unitNameById.get(evolution.to)
}));
const costText = cost => Object.entries(cost).map(([k,v]) => `${v} ${({gold:'oro',wood:'madera',stone:'piedra',essence:'esencia'})[k]}`).join(' · ') || 'Inicial';
function canAfford(cost) { return Object.entries(cost).every(([k,v]) => state.resources[k] >= v); }
const buildingArtOrder = ['townHall', 'barracks', 'gallery', 'stables', 'workshop', 'aerie', 'training', 'storehouse', 'tollgate'];
// La fortaleza reutiliza la ilustración de la puerta con torres.
const artIndexOf = item => {
  const slot = slotOf(buildingData, item);
  return buildingArtOrder.indexOf(slot === 'fort' ? 'tollgate' : slot);
};
function buildingArt(item) {
  if (item.artFrom) return buildingArt(buildingData.find(entry => entry.id === item.artFrom));
  const art = document.createElement('span');
  const index = item.artFile ? 0 : artIndexOf(item);
  art.className = 'building-art';
  art.dataset.level = item.upgradeOf ? '2' : '1';
  if (item.artFile) {
    art.classList.add('building-art-unique');
    art.style.backgroundImage = `url("${item.artFile}")`;
    art.style.backgroundSize = 'cover';
  }
  art.style.backgroundPosition = item.artFile ? 'center' : `${index % 3 * 50}% ${Math.floor(index / 3) * 50}%`;
  art.setAttribute('aria-hidden', 'true');
  return art;
}
function showCastleDetail({ title, art, description, facts, action, reason, confirm, controls }) {
  const dialog = document.querySelector('#castle-detail');
  document.querySelector('#castle-detail-title').textContent = title;
  document.querySelector('#castle-detail-art').replaceChildren(art);
  document.querySelector('#castle-detail-description').textContent = description;
  const list = document.querySelector('#castle-detail-facts');
  list.replaceChildren();
  for (const [label, value] of facts) {
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = label;
    detail.textContent = value;
    list.append(term, detail);
  }
  const button = document.querySelector('#castle-detail-action');
  document.querySelector('#castle-detail-controls').replaceChildren();
  document.querySelector('#castle-detail-reason').textContent = reason || '';
  button.textContent = action || 'Construido';
  button.disabled = Boolean(reason);
  button.onclick = event => {
    dialog.close();
    confirm({ animate: event.detail > 0 });
  };
  if (controls) controls();
  dialog.showModal();
}
function heroAtCastle() {
  const here = key(state.hero.x, state.hero.y);
  // En el IV, Cantoalba está en otra casilla y entrar cuesta una jornada.
  return state.chapter === 4 ? here === '5,11' && state.clan.four.visits.includes('home') : state.chapter === 1 && here === '2,4';
}
function scaledCost(cost, amount) {
  return Object.fromEntries(Object.entries(cost).map(([resource, value]) => [resource, value * amount]));
}
function affordableCount(cost) {
  return Math.max(0, Math.min(...Object.entries(cost).filter(([, value]) => value > 0)
    .map(([resource, value]) => Math.floor((state.resources[resource] || 0) / value))));
}
function quantityControls(max, label, update, destinationOptions, initial = 1) {
  const container = document.querySelector('#castle-detail-controls');
  const field = document.createElement('label');
  field.className = 'quantity-label';
  field.textContent = label;
  const bar = document.createElement('div'); bar.className = 'quantity-bar';
  const input = document.createElement('input');
  input.type = 'number'; input.min = '1'; input.max = String(max); input.step = '1'; input.value = String(initial);
  const slider = document.createElement('input');
  slider.type = 'range'; slider.min = '1'; slider.max = String(max); slider.value = String(initial);
  slider.setAttribute('aria-label', `${label} (deslizador)`);
  input.setAttribute('aria-label', label);
  const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', 'Reducir cantidad');
  const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', 'Aumentar cantidad');
  const all = document.createElement('button'); all.type = 'button'; all.textContent = `Máximo (${max})`;
  bar.append(minus, input, plus, all); field.append(slider, bar); container.append(field);
  let destination;
  if (destinationOptions) {
    const target = document.createElement('label'); target.className = 'quantity-label'; target.textContent = 'Destino de los reclutas';
    destination = document.createElement('select'); destination.setAttribute('aria-label', 'Destino de los reclutas');
    for (const [value, label] of destinationOptions) {
      const option = document.createElement('option'); option.value = value; option.textContent = label; destination.append(option);
    }
    target.append(destination); container.append(target);
  }
  const preview = document.createElement('p'); preview.className = 'quantity-preview'; preview.setAttribute('aria-live', 'polite'); container.append(preview);
  const refresh = () => {
    const count = Number(input.value);
    const valid = Number.isInteger(count) && count >= 1 && count <= max;
    input.setAttribute('aria-invalid', String(!valid));
    if (valid) slider.value = String(count);
    document.querySelector('#castle-detail-action').disabled = !valid;
    document.querySelector('#castle-detail-reason').textContent = valid ? '' : `Elige una cantidad entre 1 y ${max}.`;
    if (valid) preview.textContent = update(count, destination?.value);
    minus.disabled = !valid || count <= 1; plus.disabled = !valid || count >= max;
  };
  input.oninput = refresh;
  slider.oninput = () => { input.value = slider.value; refresh(); };
  minus.onclick = () => { input.value = String(Math.max(1, Number(input.value) - 1)); refresh(); };
  plus.onclick = () => { input.value = String(Math.min(max, Number(input.value) + 1)); refresh(); };
  all.onclick = () => { input.value = String(max); refresh(); };
  if (destination) destination.onchange = refresh;
  refresh();
}

function totalArmy() { return Object.values(state.army).reduce((sum, n) => sum + n, 0); }
function renderArmyCount() {
  const el = document.querySelector('#castle-army-count');
  if (el) el.textContent = `${totalArmy()} con Mara · ${Object.values(state.garrisons).flatMap(Object.values).reduce((sum, count) => sum + count, 0)} en castillos`;

}

function siteProduction() {
  const production = { gold: castleIncome(), wood: 0, stone: 0, essence: 0 };
  for (const k of state.ownedSites) {
    const type = locations[k]?.type;
    if (resourceSites[type]) production[type] += resourceSites[type].daily;
  }
  production.gold += skillRank('estates') * 50;
  return production;
}
