// Héroe y servicios: habilidades al subir de nivel, gremio de magia, hechizos de mapa y mercado.
const SKILLS = {
  leadership: { name: 'Liderazgo', icon: '⚑', text: '+1 de moral: tus tropas pueden actuar dos veces.' },
  luck: { name: 'Fortuna', icon: '♣', text: '+1 de suerte: golpes de doble daño.' },
  logistics: { name: 'Logística', icon: '➤', text: '+2 de movimiento al día.' },
  estates: { name: 'Hacienda', icon: '◈', text: '+50 de oro al día.' },
  offense: { name: 'Ofensiva', icon: '⚔', text: '+10% de daño cuerpo a cuerpo.' },
  archery: { name: 'Arquería', icon: '➶', text: '+10% de daño a distancia.' },
  armorer: { name: 'Armero', icon: '🛡', text: '6% menos de daño recibido.' },
  scholar: { name: 'Erudición', icon: '📚', text: '+3 de magia. Abre el gremio: nivel 3 (básica), 4 (avanzada) y 5 (experta).' },
  elemental: { name: 'Magia elemental', icon: '🔥', text: 'Hechizos elementales más fuertes. En experta, los apoyos van a todo el bando.', school: 'elemental' },
  vital: { name: 'Magia arcana', icon: '✚', text: 'Hechizos arcanos más fuertes. En experta, muchos van a todo el bando.', school: 'vital' }
};
const RANK_NAMES = ['Básica', 'Avanzada', 'Experta'];
// Cada nivel sube un atributo por turno, como en una clase dedicada a la magia.
const PRIMARY_CYCLE = ['knowledge', 'attack', 'power', 'defense'];
const PRIMARY_NAMES = { attack: 'Ataque', defense: 'Defensa', power: 'Potencia', knowledge: 'Sabiduría' };

const skillValue = id => SKILLS[id].school ? state.magicSchools[SKILLS[id].school] : skillRank(id);
// Dos habilidades distintas, elegidas según el nivel para que recargar no cambie la oferta.
function skillOffer() {
  const open = Object.keys(SKILLS).filter(id => skillValue(id) < 3);
  const level = state.heroStats.level;
  const first = open[(level * 3) % open.length];
  const rest = open.filter(id => id !== first);
  return [first, rest[(level * 7 + 1) % rest.length]].filter(Boolean);
}
function openLevelUp() {
  if (!state.heroStats.pendingChoice) return;
  const primary = PRIMARY_CYCLE[(state.heroStats.level - 2 + PRIMARY_CYCLE.length) % PRIMARY_CYCLE.length];
  document.querySelector('#level-up-primary').textContent = `Nivel ${state.heroStats.level}: +1 ${PRIMARY_NAMES[primary]}. Elige además una habilidad.`;
  document.querySelector('#level-up-options').replaceChildren(...skillOffer().map(id => {
    const skill = SKILLS[id];
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.skill = id;
    button.innerHTML = `<span class="reward-art" aria-hidden="true">${skill.icon}</span><strong>${skill.name}</strong><span class="reward-rank">${RANK_NAMES[skillValue(id)]}</span><small>${skill.text}</small>`;
    button.addEventListener('click', () => chooseSkill(id, primary));
    return button;
  }));
  document.querySelector('#level-up-modal').hidden = false;
  if (typeof sfx === 'function') sfx('level');
}
function chooseSkill(id, primary) {
  if (!state.heroStats.pendingChoice) return;
  state.heroStats.pendingChoice = false;
  state.heroStats[primary] += 1;
  if (SKILLS[id].school) state.magicSchools[SKILLS[id].school] = Math.min(3, state.magicSchools[SKILLS[id].school] + 1);
  else state.skills[id] = skillRank(id) + 1;
  document.querySelector('#level-up-modal').hidden = true;
  learnFromGuild();
  renderMap(); saveGame(true);
  notify(`Mara aprende ${SKILLS[id].name} y gana +1 ${PRIMARY_NAMES[primary]}.`);
}

// --- Gremio de magia ---
const adventureSpells = {
  vision: { name: 'Visión', symbol: '👁', cost: 3, school: 'arcane', text: 'Descubre un área amplia alrededor de Mara.' },
  march: { name: 'Marcha', symbol: '🥾', cost: 4, school: 'umbral', text: '+6 de movimiento hoy.' }
};
const GUILD_LEVELS = [
  { building: 'mageGuild', spells: ['spark', 'heal', 'haste', 'shield', 'slow', 'bless', 'bloodlust', 'dispel', 'vision'] },
  { building: 'mageGuild2', spells: ['stoneskin', 'precision', 'curse', 'frost', 'march'] },
  // Como en los clásicos, del tercero en adelante hace falta saber leerlos.
  { building: 'mageGuild3', spells: ['bolt', 'quake', 'drain', 'ward'], scholar: 1 },
  { building: 'mageGuild4', spells: ['fireball', 'blind', 'sorrow'], scholar: 2 },
  { building: 'mageGuild5', spells: ['chain', 'raise'], scholar: 3 }
];
const spellLevel = id => GUILD_LEVELS.findIndex(level => level.spells.includes(id)) + 1;
const spellInfo = id => CombatRules.spells[id] || adventureSpells[id];
// Elegida una familia de estudios, el gremio ya no enseña la otra.
const outsideStudies = id => Boolean(state.study?.family && spellInfo(id).family && spellInfo(id).family !== state.study.family);
// Hasta que Mara elija qué magia estudiar (capítulo IV), el gremio alto no adelanta ninguna de las dos.
// La Horda elige al empezar su IV (capítulo 14); las escaramuzas no eligen y no se frenan.
const awaitingStudies = id => [1, 2, 3, 4, 14].includes(state.chapter) && !state.study?.family && spellLevel(id) >= 3;
// Mara aprende al estar en Cantoalba: basta con visitar el gremio.
function learnFromGuild() {
  const here = state.chapter === 3 ? heroAtCamp() && castleUi.city : clanChapter() ? strongholdHere()?.id : heroAtCastle() && 'cantoalba';
  if (!here) return [];
  const built = here === 'cantoalba' ? state.buildings : clanCity(here).built;
  const learned = [];
  for (const level of GUILD_LEVELS) {
    if (!built.has(level.building) || skillRank('scholar') < (level.scholar || 0)) continue;
    for (const id of level.spells) {
      if (state.spells.includes(id) || outsideStudies(id) || awaitingStudies(id)) continue;
      state.spells.push(id);
      const school = spellInfo(id).school;
      state.magicSchools[school] = Math.max(1, state.magicSchools[school]);
      learned.push(spellInfo(id).name);
    }
  }
  return learned;
}
// Cómo se consigue cada hechizo, y si ya se puede hacer algo para lograrlo.
function spellSource(id) {
  if (state.spells.includes(id)) return { status: 'known', text: '✓ Aprendido' };
  if (outsideStudies(id)) return { status: 'closed', text: 'No es de tus estudios' };
  if (awaitingStudies(id)) return { status: 'locked', text: 'Cuando Mara elija qué magia estudiar' };
  const number = spellLevel(id), level = GUILD_LEVELS[number - 1], needs = [];
  if (!cityData().built.has(level.building)) needs.push(`el gremio de nivel ${number}`);
  if (skillRank('scholar') < (level.scholar || 0)) needs.push(`Erudición ${RANK_NAMES[level.scholar - 1].toLowerCase()}`);
  return needs.length ? { status: 'locked', text: `Falta ${needs.join(' y ')}` } : { status: 'near', text: `Trae a Mara a ${cityData().name}` };
}
let guildTab = 'all';
function renderGuild() {
  const entries = Object.entries({ ...CombatRules.spells, ...adventureSpells });
  const known = entries.filter(([id]) => state.spells.includes(id)).length;
  document.querySelector('#guild-count').textContent = `${known} de ${entries.length} aprendidos`;
  const groups = [...BRANCHES, ['aventura', 'Aventura']];
  const groupOf = id => adventureSpells[id] ? 'aventura' : branchOf(id);
  document.querySelector('#guild-tabs').replaceChildren(...[['all', 'Todos'], ...groups].map(([id, name]) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(id === guildTab));
    tab.textContent = name;
    if (id !== 'all') tab.dataset.branch = id;
    tab.addEventListener('click', () => { guildTab = id; renderGuild(); document.querySelector('#guild-tabs [aria-selected="true"]')?.focus(); });
    return tab;
  }));
  const order = id => groups.findIndex(([group]) => group === groupOf(id));
  // Dentro de cada rama, del nivel más bajo al más alto.
  document.querySelector('#guild-list').replaceChildren(...entries.filter(([id]) => guildTab === 'all' || groupOf(id) === guildTab)
    .sort(([x], [y]) => order(x) - order(y) || spellLevel(x) - spellLevel(y)).map(([id, spell]) => {
      const card = document.createElement('li'), source = spellSource(id);
      const rank = adventureSpells[id] ? 1 : Math.max(1, Math.min(3, state.magicSchools[spell.school] || 1));
      const cost = adventureSpells[id] ? spell.cost : CombatRules.spellCost(id, rank);
      card.className = `bf-spell guild-spell ${source.status}`;
      card.dataset.branch = groupOf(id);
      card.innerHTML = `<b aria-hidden="true">${spell.symbol}</b><strong>${spell.name}</strong><i aria-label="${cost} de magia">${cost}</i><em>Nivel ${spellLevel(id)} · ${spellType(id)} · ${groups[order(id)][1]}</em><span>${adventureSpells[id] ? spell.text : spellSummary(id, state.magicSchools)}</span><small>${source.text}</small>`;
      return card;
    }));
}
function openGuild() {
  const learned = learnFromGuild();
  renderGuild();
  document.querySelector('#guild-note').textContent = learned.length ? `Mara aprende: ${learned.join(', ')}.` : 'Los hechizos aprendidos aparecen en el libro.';
  saveGame(true);
  document.querySelector('#guild-dialog').showModal();
}
function castAdventure(id) {
  const spell = adventureSpells[id];
  if (!state.spells.includes(id) || state.heroMagic < spell.cost) return 'No te alcanza la magia.';
  state.heroMagic -= spell.cost;
  if (id === 'march') state.move += 6;
  if (id === 'vision') {
    for (let y = state.hero.y - 5; y <= state.hero.y + 5; y++) for (let x = state.hero.x - 6; x <= state.hero.x + 6; x++) {
      if (x >= 0 && y >= 0 && x < W && y < H) state.revealed.add(key(x, y));
    }
  }
  if (typeof sfx === 'function') sfx('magic');
  renderMap(); saveGame(true);
  return `${spell.name} lanzado.`;
}

// --- Mercado ---
const MARKET = { wood: { name: 'madera', buy: 120, sell: 40 }, stone: { name: 'piedra', buy: 120, sell: 40 }, essence: { name: 'esencia', buy: 350, sell: 120 } };
function trade(resource, kind) {
  const price = MARKET[resource];
  if (kind === 'buy') {
    if (state.resources.gold < price.buy) return;
    state.resources.gold -= price.buy;
    state.resources[resource] += 1;
  } else {
    if (state.resources[resource] < 1) return;
    state.resources[resource] -= 1;
    state.resources.gold += price.sell;
  }
  if (typeof sfx === 'function') sfx('coin');
  renderResources(); renderMarket(); saveGame(true);
}
function renderMarket() {
  document.querySelector('#market-have').textContent = `Tienes ${state.resources.gold} de oro.`;
  document.querySelector('#market-list').replaceChildren(...Object.entries(MARKET).map(([resource, price]) => {
    const row = document.createElement('div');
    row.className = 'market-row';
    const label = document.createElement('span');
    label.textContent = `${price.name}: ${state.resources[resource]}`;
    row.append(label);
    for (const [kind, text, enabled] of [['buy', `Comprar 1 · ${price.buy} oro`, state.resources.gold >= price.buy], ['sell', `Vender 1 · +${price.sell} oro`, state.resources[resource] >= 1]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.disabled = !enabled;
      button.dataset.trade = `${kind}-${resource}`;
      button.addEventListener('click', () => trade(resource, kind));
      row.append(button);
    }
    return row;
  }));
}
function openMarket() {
  renderMarket();
  document.querySelector('#market-dialog').showModal();
}
