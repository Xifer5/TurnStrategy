// Ficha del héroe activo: atributos, objetos, mochila y ejército.
const HERO_STATS = [
  ['attack', 'Ataque', '⚔', 'Se suma al ataque de todas tus tropas.'],
  ['defense', 'Defensa', '🛡', 'Se suma a la defensa de todas tus tropas.'],
  ['power', 'Potencia', '✦', 'Hace más fuertes los hechizos de daño y curación, y que los demás duren más rondas.'],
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
// La ficha es la misma para todos los héroes; solo cambia lo que cada uno tiene.
const rankName = value => ['Sin aprender', 'Iniciado', 'Adepto', 'Maestro'][value] || 'Sin aprender';
const onlyMagic = item => Object.keys(item.bonuses).every(stat => stat === 'power' || stat === 'knowledge');

function maraSheet() {
  const stats = state.heroStats, morale = heroMorale(), luck = heroLuck(), chosen = typeof skirmishHero === 'function' ? skirmishHero() : null;
  return {
    level: chosen ? `Nivel ${stats.level} · ${chosen[1]}` : `Nivel ${stats.level} · ${maraProfile.class}${state.chapter >= 2 && state.clan?.title ? ' · Señora de clan' : ''}`,
    primary: id => effectiveHeroStat(id),
    bonus: id => equipmentBonus(id),
    traits: [
      chosen && chosen[0] !== 'Mara' ? ['★', 'Especialidad', chosen[3] ? SKILLS[chosen[3]].name : chosen[1], chosen[3] ? SKILLS[chosen[3]].text : ''] : ['🌿', 'Especialidad', 'Voz del bosque', 'Habla con los animales, como le enseñó su maestro druida.'],
      ['★', 'Experiencia', `${stats.xp} / ${stats.nextXp}`, `Faltan ${stats.nextXp - stats.xp} puntos para el nivel ${stats.level + 1}.`],
      ['✧', 'Magia', `${state.heroMagic} / ${maxMagic()}`, 'Se recuperan 2 puntos al terminar el día.'],
      ['➤', 'Movimiento', `${state.move} / ${maxMove()}`, 'Pasos que puede dar hoy en el mapa.'],
      ['🔥', 'Elemental', rankName(state.magicSchools.elemental), 'Maestría de los hechizos elementales.'],
      ['✚', 'Arcana', rankName(state.magicSchools.vital), 'Maestría de los hechizos arcanos.'],
      ...(state.study?.family ? [['📖', 'Estudios', FAMILY_STUDIES[state.study.family].name, 'La familia de magia que Mara sigue aprendiendo.']] : []),
      ['⚑', 'Moral', morale ? `+${morale}` : '0', morale ? 'Tus tropas pueden actuar dos veces.' : 'Repara Cantoalba o aprende Liderazgo.'],
      ...Object.entries(state.skills).map(([id, value]) => [SKILLS[id].icon, SKILLS[id].name, RANK_NAMES[value - 1], SKILLS[id].text]),
      ['♣', 'Suerte', luck ? `+${luck}` : '0', luck ? 'Golpes de doble daño.' : 'Ayuda a la Aldea del Vado o aprende Fortuna.']
    ]
  };
}

function lieutenantSheet() {
  const magic = id => id === 'power' || id === 'knowledge';
  return {
    level: LIEUTENANT.title || 'Lugarteniente del clan',
    primary: id => magic(id) ? (id === 'power' && LIEUTENANT.power || 0) : LIEUTENANT[id] + equipmentBonus(id),
    bonus: id => magic(id) ? 0 : equipmentBonus(id),
    traits: [
      ['⚒', 'Especialidad', ...(LIEUTENANT.trait || ['Mando del clan', 'Lleva tropas donde Mara no está. No asalta castillos y, si cae, se pierde.'])],
      ['★', 'Experiencia', '—', 'No sube de nivel.'],
      ['✧', 'Magia', LIEUTENANT.magic ? `${LIEUTENANT.magic} / ${LIEUTENANT.magic}` : '0 / 0', LIEUTENANT.magic ? 'La recupera antes de cada combate.' : 'No lanza hechizos.'],
      ['➤', 'Movimiento', `${state.move} / ${maxMove()}`, 'Pasos que puede dar hoy en el mapa.'],
      ['🔥', 'Elemental', rankName(LIEUTENANT.schools?.elemental || 0), LIEUTENANT.magic ? 'En combate.' : 'No lanza hechizos.'],
      ['✚', 'Arcana', rankName(LIEUTENANT.schools?.vital || 0), LIEUTENANT.magic ? 'En combate.' : 'No lanza hechizos.'],
      ['⚑', 'Moral', '0', 'Sus tropas no reciben moral.'],
      ['♣', 'Suerte', '0', 'Sus tropas no reciben suerte.']
    ]
  };
}

// Los retratos de la cabecera cambian de héroe sin cerrar la ficha, como en Heroes 3.
function renderHeroTabs() {
  const tabs = !state.bench ? [] : ['Mara', LIEUTENANT.name].map(name => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hs-tab';
    button.title = `Ficha de ${name}`;
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-pressed', String(name === leaderName()));
    button.append(portraitImg(name));
    button.addEventListener('click', () => {
      if (name === leaderName()) return;
      switchHero();
      openHeroSheet();
      document.querySelector('.hs-tab[aria-pressed="true"]')?.focus();
    });
    return button;
  });
  document.querySelector('#hs-heroes').replaceChildren(...tabs);
}

function renderHeroSheet() {
  const lieutenant = isLieutenant();
  const sheet = lieutenant ? lieutenantSheet() : maraSheet();
  document.querySelector('#hs-name').textContent = leaderName();
  document.querySelector('.hs-head .roster-portrait').style.backgroundImage = lieutenant || typeof skirmishHero === 'function' && skirmishHero() ? `url("${portraitImg(leaderName()).src}")` : '';
  document.querySelector('#hs-level').textContent = sheet.level;
  renderHeroTabs();

  document.querySelector('#hs-primary').replaceChildren(...HERO_STATS.map(([id, name, icon, text]) => {
    const box = document.createElement('div');
    box.tabIndex = 0;
    const value = sheet.primary(id), bonus = sheet.bonus(id);
    box.innerHTML = `<small>${name}</small><b aria-hidden="true">${icon}</b><strong${bonus ? ' class="boosted"' : ''}>${value}</strong>`;
    describeOn(box, `${name} ${value}${bonus ? ` (${bonus} por objetos)` : ''}. ${text}`);
    return box;
  }));
  document.querySelector('#hs-traits').replaceChildren(...sheet.traits.map(([icon, name, value, text]) => {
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
    const useless = lieutenant && onlyMagic(item);
    describeOn(button, `${item.name}: ${item.description}. ${useless ? `${LIEUTENANT.name} no usa magia.` : 'Pulsa para equiparlo.'}`);
    button.addEventListener('click', () => useless ? heroNote(`${LIEUTENANT.name} no usa magia: ${item.name} solo le sirve a Mara.`) : toggleItem(item.slot, id));
    return button;
  });
  while (bag.length < 8) {
    const gap = document.createElement('span');
    gap.className = 'hs-slot';
    gap.setAttribute('aria-hidden', 'true');
    bag.push(gap);
  }
  document.querySelector('#hs-bag').replaceChildren(...bag);
  document.querySelector('.hs-title').textContent = state.bench ? 'Mochila de la expedición (común)' : 'Mochila';

  const book = document.querySelector('#hs-book');
  book.disabled = lieutenant;
  book.title = !lieutenant ? '' : LIEUTENANT.magic ? `${LIEUTENANT.name} abre su libro durante el combate.` : `${LIEUTENANT.name} no tiene libro de hechizos.`;

  renderArmyRow();
}

// Ficha resumida del héroe que manda, siempre a la vista junto al mapa.
function renderHeroCard() {
  const lieutenant = isLieutenant();
  const sheet = lieutenant ? lieutenantSheet() : maraSheet();
  const find = selector => document.querySelector(selector);
  find('#hc-face').replaceChildren(portraitImg(leaderName()));
  find('#hc-name').textContent = leaderName();
  find('#hc-level').textContent = sheet.level;
  find('#hc-stats').replaceChildren(...HERO_STATS.map(([id, name, icon, text]) => {
    const box = document.createElement('div');
    box.title = text;
    box.innerHTML = `<dt>${name}</dt><dd><b aria-hidden="true">${icon}</b> ${sheet.primary(id)}</dd>`;
    return box;
  }));
  const most = maxMove();
  find('#hc-move').textContent = `${state.move} de ${most}`;
  find('#hc-move-bar').style.width = `${Math.min(100, state.move / most * 100)}%`;
  find('#hc-magic').textContent = lieutenant ? (LIEUTENANT.magic ? `${LIEUTENANT.magic} puntos` : 'No usa magia') : `${state.heroMagic} de ${maxMagic()}`;
  const troops = armyUnits().filter(unit => (state.army[unit.id] || 0) > 0);
  find('#hc-army').replaceChildren(...Array.from({ length: ARMY_SLOTS }, (_, index) => {
    const unit = troops[index], slot = document.createElement('span');
    slot.className = unit ? 'hc-slot' : 'hc-slot empty';
    if (!unit) return slot;
    slot.title = `${unit.name}: ${state.army[unit.id]}`;
    const count = document.createElement('strong');
    count.textContent = state.army[unit.id];
    slot.append(unitSprite(unit.id), count);
    return slot;
  }));
  const tired = !canStillMove();
  find('#hc-hint').textContent = tired ? `${leaderName()} no puede avanzar más hoy. Termina el día.` : 'Un clic marca el destino; doble clic viaja.';
  find('#end-day').classList.toggle('ready', tired);
}
function openHeroSheet() {
  renderHeroSheet();
  heroNote('Pulsa un objeto de la mochila para equiparlo. Pasa el cursor sobre cualquier dato para saber qué hace.');
  if (!heroSheet.open) heroSheet.showModal();
}

// Un clic selecciona al héroe; otro sobre el que ya mandas abre su ficha.
document.querySelector('.hero-selector').addEventListener('click', () => isLieutenant() ? switchHero() : openHeroSheet());
document.querySelector('#hc-head').addEventListener('click', openHeroSheet);
document.querySelector('#order-sheet').addEventListener('click', openHeroSheet);
document.querySelector('#hs-book').addEventListener('click', () => { heroSheet.close(); openSpellbook(); });
heroSheet.addEventListener('keydown', event => {
  if (event.key.toLowerCase() === 'h') { event.stopPropagation(); heroSheet.close(); }
});
