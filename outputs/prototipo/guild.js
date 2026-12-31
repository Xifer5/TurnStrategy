// Héroe y servicios: habilidades al subir de nivel, gremio de magia, hechizos de mapa y mercado.
const SKILLS = {
  leadership: { name: 'Liderazgo', icon: '⚑', text: '+1 de moral: tus tropas pueden actuar dos veces.' },
  luck: { name: 'Fortuna', icon: '♣', text: '+1 de suerte: golpes de doble daño.' },
  logistics: { name: 'Logística', icon: '➤', text: '+2 de movimiento al día.' },
  estates: { name: 'Mercader', icon: '◈', text: '+50 de oro al día y precios de mercado 10% mejores por rango.' },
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
  // Mercader se ofrece seguro en los niveles 3, 7 y 11; por sorteo tardaría mucho en salir.
  const second = level % 4 === 3 && rest.includes('estates') ? 'estates' : rest[(level * 7 + 1) % rest.length];
  return [first, second].filter(Boolean);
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
  notify(`${leaderName()} aprende ${SKILLS[id].name} y gana +1 ${PRIMARY_NAMES[primary]}.`);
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
  document.querySelector('#guild-note').textContent = learned.length ? `${leaderName()} aprende: ${learned.join(', ')}.` : 'Los hechizos aprendidos aparecen en el libro.';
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
// Cada mercado de más y cada rango de Mercader mejoran los precios a tu favor.
const MARKET_STEP = 0.1, MARKET_CAP = 0.4; // con más del 40% se ganaría comprando para vender
const marketCount = () => clanChapter() ? takenStrongholds().filter(castle => clanCity(castle.id).built.has('market')).length : Number(state.buildings.has('market'));
const marketBonus = () => Math.min(MARKET_CAP, MARKET_STEP * (Math.max(0, marketCount() - 1) + skillRank('estates')));
function marketPrice(resource, kind) {
  const base = MARKET[resource][kind], bonus = marketBonus();
  return kind === 'buy' ? Math.round(base * (1 - bonus)) : Math.round(base * (1 + bonus));
}
// Cuánto se puede mover de una vez: lo que se paga al comprar, lo que se tiene al vender.
const marketLimit = (resource, kind) => kind === 'buy' ? Math.floor(state.resources.gold / marketPrice(resource, 'buy')) : state.resources[resource];
const marketChosen = {};
function trade(resource, kind, amount = 1) {
  const number = Math.min(Math.floor(amount), marketLimit(resource, kind));
  if (!(number >= 1)) return;
  const sign = kind === 'buy' ? 1 : -1;
  state.resources.gold -= sign * number * marketPrice(resource, kind);
  state.resources[resource] += sign * number;
  if (typeof sfx === 'function') sfx('coin');
  renderResources(); renderMarket(); saveGame(true);
}
function renderMarket() {
  const markets = marketCount(), rank = skillRank('estates'), bonus = Math.round(marketBonus() * 100);
  const reasons = [markets > 1 ? `${markets} mercados` : '', rank ? `la habilidad Mercader ${RANK_NAMES[rank - 1].toLowerCase()}` : ''].filter(Boolean).join(' y ');
  document.querySelector('#market-have').textContent = `Tienes ${state.resources.gold} de oro. ${bonus ? `Precios ${bonus}% a tu favor por ${reasons}.` : 'Con un segundo mercado o la habilidad Mercader, mejores precios.'}`;
  document.querySelector('#market-list').replaceChildren(...Object.entries(MARKET).map(([resource, info]) => {
    const row = document.createElement('div');
    row.className = 'market-row';
    const label = document.createElement('strong');
    label.textContent = `${info.name}: ${state.resources[resource]}`;
    const slider = document.createElement('input'), count = document.createElement('output');
    const most = Math.max(1, marketLimit(resource, 'buy'), marketLimit(resource, 'sell'));
    Object.assign(slider, { type: 'range', min: 1, max: most, step: 1 });
    slider.value = Math.min(most, marketChosen[resource] || 1);
    slider.setAttribute('aria-label', `Cantidad de ${info.name}`);
    const buttons = [['buy', 'Comprar'], ['sell', 'Vender']].map(([kind, verb]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.trade = `${kind}-${resource}`;
      button.addEventListener('click', () => trade(resource, kind, Number(button.dataset.amount)));
      return { button, kind, verb };
    });
    // Cada botón dice lo que hará de verdad: si no alcanza para tanto, menos.
    const update = () => {
      marketChosen[resource] = Number(slider.value) || 1;
      count.textContent = `× ${marketChosen[resource]}`;
      for (const { button, kind, verb } of buttons) {
        const number = Math.min(marketChosen[resource], marketLimit(resource, kind)), price = marketPrice(resource, kind);
        button.dataset.amount = number;
        button.disabled = number < 1;
        button.textContent = `${verb} ${Math.max(1, number)} · ${kind === 'buy' ? '−' : '+'}${price * Math.max(1, number)} oro`;
      }
    };
    slider.addEventListener('input', update);
    update();
    row.append(label, slider, count, ...buttons.map(entry => entry.button));
    return row;
  }));
}
function openMarket() {
  renderMarket();
  document.querySelector('#market-dialog').showModal();
}
