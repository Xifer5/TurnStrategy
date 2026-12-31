// Héroes de la escaramuza y la pantalla para elegir pueblo y héroe.
// El nombre es la clave de su retrato en PORTRAITS. Aquí los personajes juegan fuera de la historia.
// [nombre, oficio, atributos [ataque, defensa, potencia, sabiduría], habilidad, hechizo, figura en el mapa]
const HERO_ROSTER = {
  humano: [
    ['Mara', 'Aprendiz de hechicera', [2, 2, 1, 1], null, null, 'hero'],
    ['Capitana Elen', 'Veterana de las murallas', [2, 3, 1, 1], 'armorer', 'stoneskin', 'swordsmen'],
    ['Rodan', 'General del reino', [3, 2, 1, 1], 'leadership', 'bloodlust', 'knights']
  ],
  orco: [
    ['Gorak', 'Brazo del clan', [4, 2, 1, 1], 'offense', 'bloodlust', 'clanBreakers'],
    ['Jefa de los Corrales', 'Señora de las monturas', [3, 2, 1, 1], 'logistics', 'precision', 'clanBoars'],
    ['Ozag', 'Brujo de la horda', [1, 1, 3, 2], 'vital', 'drain', 'clanRaiders']
  ],
  elfo: [
    ['Capitana Ilvane', 'Arquera de la guardia', [2, 2, 2, 1], 'archery', 'precision', 'elfArchers'],
    ['Castellana Nerys', 'Guardiana del río', [1, 3, 2, 2], 'vital', 'ward', 'elfGuards'],
    ['Ardan', 'Explorador del bosque', [3, 2, 1, 1], 'logistics', 'frost', 'elfScouts']
  ],
  enano: [
    ['Durna', 'Capitana de la puerta', [2, 4, 1, 1], 'armorer', 'stoneskin', 'dwarfShields'],
    ['Vélda', 'Maestra artillera', [3, 2, 1, 1], 'archery', 'precision', 'dwarfCrossbows'],
    ['Rógin', 'Señor de las cuentas', [2, 3, 1, 2], 'estates', 'quake', 'dwarfWarriors']
  ],
  demonio: [
    ['El Cortacaminos', 'Capitán de asalto', [4, 1, 1, 1], 'offense', 'bloodlust', 'demonBrute'],
    ['Carcelera de los Grilletes', 'Señora de las cadenas', [2, 2, 2, 2], 'vital', 'curse', 'demonHound'],
    ['El Azuzador', 'Voz que incendia', [1, 1, 4, 1], 'elemental', 'fireball', 'demonImp']
  ]
};
const HERO_PRIMARY = ['attack', 'defense', 'power', 'knowledge'];
const heroEntry = (faction, name) => HERO_ROSTER[faction]?.find(entry => entry[0] === name) || null;
// El héroe elegido en la escaramuza. En la campaña no hay: manda Mara.
const skirmishHero = () => state.chapter === 0 && state.skirmish?.hero ? heroEntry(state.skirmish.hero.faction, state.skirmish.hero.name) : null;
const heroName = () => skirmishHero()?.[0] || 'Mara';

function applySkirmishHero() {
  const hero = skirmishHero();
  if (!hero) return;
  const [, , values, skill, spell] = hero;
  HERO_PRIMARY.forEach((stat, index) => { state.heroStats[stat] = values[index]; });
  if (skill) {
    const school = SKILLS[skill].school;
    if (school) state.magicSchools[school] = Math.min(3, state.magicSchools[school] + 1);
    else state.skills[skill] = 1;
  }
  if (spell && !state.spells.includes(spell)) state.spells.push(spell);
  state.heroMagic = maxMagic();
  state.move = maxMove();
}
// Retrato y nombre en los sitios de la pantalla que están escritos en la página.
function showHeroIdentity() {
  const hero = skirmishHero(), name = heroName();
  const slot = document.querySelector('.hero-selector');
  if (!slot || state.bench) return;
  slot.title = `Ficha de ${name} (H)`;
  const face = slot.querySelector('.roster-portrait'), label = slot.querySelector('.roster-name');
  if (face) face.style.backgroundImage = hero ? `url("${portraitImg(name).src}")` : '';
  if (label) label.textContent = name.replace(/^(Capitana|Castellana|Jefa de los|Carcelera de los|El) /, '');
  document.querySelector('#spellbook-title').textContent = `Libro de ${name}`;
}

// --- Elegir pueblo y héroe antes de jugar ---
const setup = { data: null, side: null };
const setupDialog = document.querySelector('#setup-dialog');
function openSkirmishSetup(data) {
  const [mine, foe] = data.jugadores.map(player => player.faccion);
  Object.assign(setup, { data, side: { j1: { faction: mine, hero: HERO_ROSTER[mine][0][0] }, j2: { faction: foe, hero: HERO_ROSTER[foe].find(entry => entry[0] !== HERO_ROSTER[mine][0][0])[0] } } });
  renderSetup();
  if (!setupDialog.open) setupDialog.showModal();
}
function chooseSide(id, faction, hero) {
  setup.side[id] = { faction, hero: hero || HERO_ROSTER[faction][0][0] };
  renderSetup();
}
function setupColumn(id, title) {
  const column = el('section', 'setup-side'), { faction, hero } = setup.side[id];
  const races = el('div', 'setup-races');
  races.append(...EDITOR_FACTIONS.map(([key, name]) => {
    const button = choiceButton(name, 'setup-race', () => chooseSide(id, key));
    button.setAttribute('aria-pressed', String(key === faction));
    return button;
  }));
  const heroes = el('div', 'setup-heroes');
  heroes.append(...HERO_ROSTER[faction].map(([name, role, values, skill]) => {
    const button = choiceButton('', 'setup-hero', () => chooseSide(id, faction, name));
    button.setAttribute('aria-pressed', String(name === hero));
    button.append(portraitImg(name), el('strong', '', name), el('small', '', role),
      el('small', '', `⚔${values[0]} 🛡${values[1]} ✦${values[2]} 📖${values[3]}${skill ? ` · ${SKILLS[skill].name}` : ''}`));
    return button;
  }));
  column.append(el('h3', '', title), races, heroes);
  return column;
}
function renderSetup() {
  const sides = el('div', 'setup-sides');
  sides.append(setupColumn('j1', 'Tú'), setupColumn('j2', 'El enemigo'));
  document.querySelector('#setup-title').textContent = setup.data.nombre;
  document.querySelector('#setup-body').replaceChildren(sides);
}
function startFromSetup() {
  const data = JSON.parse(JSON.stringify(setup.data));
  const changed = data.jugadores.some(player => player.faccion !== setup.side[player.id].faction);
  for (const player of data.jugadores) editorSetFaction(data, player.id, setup.side[player.id].faction);
  // La presentación del mapa habla de sus pueblos: si se cambian, no vale.
  if (changed) data.descripcion = 'Los mismos caminos y los mismos castillos, con otros pueblos disputándolos.';
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* jugar sigue permitido */ }
  if (hasSave && !window.confirm('Jugar este mapa reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return false;
  setupDialog.close();
  setTitleOpen(false);
  return startSkirmish(data, { hero: setup.side.j1.hero, foe: setup.side.j2.hero });
}
document.querySelector('#setup-start').addEventListener('click', startFromSetup);
setupDialog.addEventListener('keydown', event => event.stopPropagation());
