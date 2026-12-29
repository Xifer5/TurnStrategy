// Ficha del héroe activo: Mara con objetos y mochila; el lugarteniente, con lo que él aporta.
const HERO_STATS = [
  ['attack', 'Ataque', '⚔', 'Se suma al ataque de todas tus tropas.'],
  ['defense', 'Defensa', '🛡', 'Se suma a la defensa de todas tus tropas.'],
  ['power', 'Potencia', '✦', 'Cada punto por encima de 1 añade 5 al daño de Chispa y a la curación de Remiendo.'],
  ['knowledge', 'Sabiduría', '📚', 'Cada punto por encima de 1 añade 3 de magia máxima.']
];
const heroSheet = document.querySelector('#hero-sheet');

function heroNote(text) { document.querySelector('#hs-note').textContent = text; }
function describeOn(element, text) {
  for (const type of ['pointerenter', 'focus']) element.addEventListener(type, () => heroNote(text));
  element.title = text;
}
function toggleItem(slot, itemId) {
  if (itemId) {
    // Lo que ya estuviera en esa casilla vuelve a la mochila.
    state.inventory.splice(state.inventory.indexOf(itemId), 1);
    if (state.equipment[slot]) state.inventory.push(state.equipment[slot]);
    state.equipment[slot] = itemId;
  } else {
    state.inventory.push(state.equipment[slot]);
    state.equipment[slot] = null;
  }
  state.heroMagic = Math.min(state.heroMagic, maxMagic());
  state.move = Math.min(state.move, maxMove());
  saveGame(true);
  renderMap();
  renderHeroSheet();
  heroNote(itemId ? `Equipado: ${itemCatalog[itemId].name}.` : 'Objeto guardado en la mochila.');
  (heroSheet.querySelector(`[data-slot="${slot}"]`) || heroSheet).focus();
}

function itemButton(itemId, label) {
  const item = itemCatalog[itemId];
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = `<b aria-hidden="true">${ITEM_ART[Object.keys(itemCatalog).find(id => itemCatalog[id] === item)] || item.icon}</b>`;
  button.setAttribute('aria-label', `${label}: ${item.name}. ${item.description}`);
  return button;
}

// El lugarteniente no lleva objetos, magia ni experiencia: su ficha muestra solo lo que sí hace.
function statBox(name, icon, value, text) {
  const box = document.createElement('div');
  box.tabIndex = 0;
  box.innerHTML = `<small>${name}</small><b aria-hidden="true">${icon}</b><strong>${value}</strong>`;
  describeOn(box, `${name} ${value}. ${text}`);
  return box;
}
function traitRow(icon, name, value, text) {
  const row = document.createElement('div');
  row.tabIndex = 0;
  row.innerHTML = `<b aria-hidden="true">${icon}</b><span><small>${name}</small><strong>${value}</strong></span>`;
  describeOn(row, `${name}: ${value}. ${text}`);
  return row;
}
function renderArmyRow() {
  const stacks = Object.entries(state.army).filter(([, count]) => count).map(([kind, count]) => {
    const name = [...armyUnits()].find(unit => unit.id === kind)?.name || evolveData.find(unit => unit.to === kind)?.toName || kind;
    const box = document.createElement('div');
    box.tabIndex = 0;
    const amount = document.createElement('strong');
    amount.textContent = count;
    box.append(unitSprite(kind), amount);
    describeOn(box, `${count} ${name}.`);
    return box;
  });
  while (stacks.length < 7) stacks.push(document.createElement('span'));
  const row = document.querySelector('#hs-army');
  row.setAttribute('aria-label', `Ejército de ${leaderName()}`);
  row.replaceChildren(...stacks);
}
function renderLieutenantSheet() {
  document.querySelector('#hs-level').textContent = 'Lugarteniente del clan';
  document.querySelector('#hs-primary').replaceChildren(
    statBox('Ataque', '⚔', LIEUTENANT.attack, 'Se suma al ataque de las tropas que manda.'),
    statBox('Defensa', '🛡', LIEUTENANT.defense, 'Se suma a la defensa de las tropas que manda.'));
  document.querySelector('#hs-traits').replaceChildren(
    traitRow('➤', 'Movimiento', `${state.move} / ${MAX_MOVE}`, 'Pasos que puede dar hoy en el mapa.'),
    traitRow('⚑', 'Castillos', 'No los asalta', 'Los clanes solo reconocen una victoria de Mara.'),
    traitRow('✧', 'Magia', 'No usa', 'No lanza hechizos ni lleva objetos.'),
    traitRow('☠', 'Si cae', 'Se pierde', 'Habrá que contratar a otro en un castillo del clan.'));
  renderArmyRow();
}

function renderHeroSheet() {
  const lieutenant = isLieutenant();
  heroSheet.classList.toggle('lieutenant', lieutenant);
  document.querySelector('#hs-name').textContent = leaderName();
  const portrait = document.querySelector('.hs-head .roster-portrait');
  portrait.style.backgroundImage = lieutenant ? 'url("art/retratos/gorak.webp")' : '';
  if (lieutenant) { renderLieutenantSheet(); return; }
  const stats = state.heroStats;
  document.querySelector('#hs-level').textContent = `Nivel ${stats.level} · ${maraProfile.class}${state.chapter >= 2 && state.clan?.title ? ' · Señora de clan' : ''}`;

  document.querySelector('#hs-primary').replaceChildren(...HERO_STATS.map(([id, name, icon, text]) => {
    const box = document.createElement('div');
    box.tabIndex = 0;
    const bonus = equipmentBonus(id);
    box.innerHTML = `<small>${name}</small><b aria-hidden="true">${icon}</b><strong${bonus ? ' class="boosted"' : ''}>${effectiveHeroStat(id)}</strong>`;
    describeOn(box, `${name} ${effectiveHeroStat(id)}${bonus ? ` (${bonus} por objetos)` : ''}. ${text}`);
    return box;
  }));

  const rank = value => ['Sin aprender', 'Iniciado', 'Adepto', 'Maestro'][value] || 'Sin aprender';
  const morale = heroMorale(), luck = heroLuck();
  const traits = [
    ['🌿', 'Especialidad', 'Voz del bosque', 'Habla con los animales, como le enseñó su maestro druida.'],
    ['★', 'Experiencia', `${stats.xp} / ${stats.nextXp}`, `Faltan ${stats.nextXp - stats.xp} puntos para el nivel ${stats.level + 1}.`],
    ['✧', 'Magia', `${state.heroMagic} / ${maxMagic()}`, 'Se recuperan 2 puntos al terminar el día.'],
    ['➤', 'Movimiento', `${state.move} / ${maxMove()}`, 'Pasos que puede dar hoy en el mapa.'],
    ['🔥', 'Elemental', rank(state.magicSchools.elemental), 'Mejora Chispa arcana.'],
    ['✚', 'Vital', rank(state.magicSchools.vital), 'Mejora Remiendo.'],
    ['⚑', 'Moral', morale ? `+${morale}` : '0', morale ? 'Tus tropas pueden actuar dos veces.' : 'Repara Cantoalba o aprende Liderazgo.'],
    ...Object.entries(state.skills).map(([id, value]) => [SKILLS[id].icon, SKILLS[id].name, RANK_NAMES[value - 1], SKILLS[id].text]),
    ['♣', 'Suerte', luck ? `+${luck}` : '0', luck ? 'Golpes de doble daño.' : 'Ayuda a la Aldea del Vado o aprende Fortuna.']
  ];
  document.querySelector('#hs-traits').replaceChildren(...traits.map(([icon, name, value, text]) => {
    const row = document.createElement('div');
    row.tabIndex = 0;
    row.innerHTML = `<b aria-hidden="true">${icon}</b><span><small>${name}</small><strong>${value}</strong></span>`;
    describeOn(row, `${name}: ${value}. ${text}`);
    return row;
  }));

  for (const element of document.querySelectorAll('#hs-doll [data-slot]')) {
    const slot = element.dataset.slot;
    const label = equipmentSlots.find(entry => entry[0] === slot)[1];
    const itemId = state.equipment[slot];
    const button = itemId ? itemButton(itemId, label) : document.createElement('button');
    button.type = 'button';
    button.dataset.slot = slot;
    button.className = itemId ? 'hs-slot filled' : 'hs-slot';
    if (itemId) {
      describeOn(button, `${itemCatalog[itemId].name} (${label}): ${itemCatalog[itemId].description}. Pulsa para quitarlo.`);
      button.addEventListener('click', () => toggleItem(slot));
    } else {
      button.textContent = label;
      describeOn(button, `${label}: vacío.`);
    }
    element.replaceWith(button);
  }

  const bag = state.inventory.filter(id => itemCatalog[id]).map(id => {
    const item = itemCatalog[id];
    const button = itemButton(id, 'En la mochila');
    button.className = 'hs-slot filled';
    describeOn(button, `${item.name}: ${item.description}. Pulsa para equiparlo.`);
    button.addEventListener('click', () => toggleItem(item.slot, id));
    return button;
  });
  while (bag.length < 8) {
    const gap = document.createElement('span');
    gap.className = 'hs-slot';
    gap.setAttribute('aria-hidden', 'true');
    bag.push(gap);
  }
  document.querySelector('#hs-bag').replaceChildren(...bag);

  renderArmyRow();
}

function openHeroSheet() {
  renderHeroSheet();
  heroNote(isLieutenant() ? 'Pasa el cursor sobre cualquier dato para saber qué hace.' : 'Pulsa un objeto de la mochila para equiparlo. Pasa el cursor sobre cualquier dato para saber qué hace.');
  if (!heroSheet.open) heroSheet.showModal();
}

// Un clic selecciona al héroe; otro sobre el que ya mandas abre su ficha.
document.querySelector('.hero-selector').addEventListener('click', () => isLieutenant() ? switchHero() : openHeroSheet());
document.querySelector('#hs-book').addEventListener('click', () => { heroSheet.close(); openSpellbook(); });
heroSheet.addEventListener('keydown', event => {
  if (event.key.toLowerCase() === 'h') { event.stopPropagation(); heroSheet.close(); }
});
