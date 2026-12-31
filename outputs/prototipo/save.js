// Guardado, carga y pantalla inicial.

function refreshSaveStatus() {
  const el = document.querySelector('#save-status'), load = document.querySelector('#load-game');
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    load.disabled = !SLOTS.some(([, , storageKey]) => localStorage.getItem(storageKey));
    if (!raw) { el.textContent = 'Sin guardado'; return; }
    const data = JSON.parse(raw);
    el.textContent = data.savedAt ? `Guardado ${new Date(data.savedAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}` : 'Guardado disponible';
  } catch { el.textContent = 'Guardado no disponible'; load.disabled = true; }
}
// La partida en curso se guarda sola; además hay una copia semanal y tres ranuras manuales.
const SLOTS = [['auto', 'Autoguardado', SAVE_KEY], ['week', 'Inicio de semana', `${SAVE_KEY}-week`],
  ...[1, 2, 3].map(n => [`slot${n}`, `Ranura ${n}`, `${SAVE_KEY}-slot${n}`]),
  ['choice', 'Antes de elegir estudios', `${SAVE_KEY}-choice`]];
function autosaveWeek() { saveGame(true, `${SAVE_KEY}-week`); }
function slotSummary(storageKey) {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (!data) return null;
    const army = Object.values(data.state.army || {}).reduce((sum, n) => sum + n, 0);
    return `Día ${data.state.day} · ${army} soldados · ${new Date(data.savedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}`;
  } catch { return null; }
}
function openSlots(mode) {
  const dialog = document.querySelector('#slots-dialog');
  document.querySelector('#slots-title').textContent = mode === 'save' ? 'Guardar partida' : 'Cargar partida';
  const slots = mode === 'save' ? SLOTS.filter(([id]) => id.startsWith('slot')) : SLOTS;
  document.querySelector('#slots-list').replaceChildren(...slots.map(([id, name, storageKey]) => {
    const summary = slotSummary(storageKey), row = document.createElement('div');
    row.className = 'slot-row';
    const label = document.createElement('div');
    label.innerHTML = `<b></b><small></small>`;
    label.firstChild.textContent = name;
    label.lastChild.textContent = summary || 'Vacía';
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.slot = id;
    button.textContent = mode === 'save' ? (summary ? 'Reemplazar' : 'Guardar') : 'Cargar';
    button.disabled = mode === 'load' && !summary;
    button.addEventListener('click', () => {
      dialog.close();
      if (mode === 'load') { if (loadGame(storageKey)) { setTitleOpen(false); saveGame(true); } }
      else if (saveGame(true, storageKey)) notify(`Guardado en ${name}.`);
    });
    row.append(label, button);
    return row;
  }));
  dialog.showModal();
}
function saveGame(quiet = false, storageKey = SAVE_KEY) {
  // Probar un mapa del editor no puede pisar ninguna partida.
  if (state.chapter === 0 && state.skirmish?.test) { if (!quiet) notify('Es una prueba del editor: no se guarda.'); return false; }
  const payload = {
    version: 4, savedAt: new Date().toISOString(),
    state: { ...state, revealed: [...state.revealed], visited: [...state.visited], gathered: [...state.gathered], ownedSites: [...state.ownedSites], buildings: [...state.buildings] }
  };
  try {
    localStorage.setItem(storageKey, JSON.stringify(payload));
    refreshSaveStatus();
    if (!quiet) notify('Partida guardada en este navegador.');
    return true;
  } catch {
    if (!quiet) notify('No se pudo guardar. Revisa el almacenamiento del navegador.');
    return false;
  }
}
function loadGame(storageKey = SAVE_KEY) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) { notify('Todavía no hay una partida guardada.'); return false; }
    const payload = JSON.parse(raw);
    if (![1, 2, 3, 4].includes(payload.version) || !payload.state) { notify('Ese guardado no coincide con esta versión del prototipo.'); return false; }
    const saved = payload.state;
    Object.assign(state, saved, {
      revealed: new Set(saved.revealed || []), visited: new Set(saved.visited || []), gathered: new Set(saved.gathered || []), ownedSites: new Set(saved.ownedSites || []), buildings: new Set([...(saved.buildings || []), 'fort'])
    });
    state.campaignStarted = true;
    // Las partidas guardadas antes de las dificultades siguen como estaban.
    state.difficulty = saved.difficulty || 'facil';
    state.growthFrom = saved.growthFrom || null;
    state.captains = saved.captains || null;
    renderDifficulty();
    state.skirmish = saved.skirmish || null;
    setChapterMap(saved.chapter ?? 1);
    state.chapter = saved.chapter ?? 1;
    state.clan = saved.clan || null;
    state.study = saved.study || null;
    state.expedition = saved.expedition || null;
    state.leader = saved.leader || 'mara';
    state.bench = saved.bench || null;
    state.flags = { ...chapterFlags(), ...(saved.flags || {}) };
    state.resources = { gold: 0, wood: 0, stone: 0, essence: 0, ...saved.resources };
    if (hordeStranded()) { state.hero = hordeHome(); state.selected = hordeHome(); state.lastSafePosition = hordeHome(); }
    centerMapAt(state.hero.x, state.hero.y);
    lastCityWork = null;
    state.lastBuildDay = { ...saved.lastBuildDay };
    state.garrisons = { ...saved.garrisons, cantoalba: { ...saved.garrisons?.cantoalba } };
    if (state.revealed.size === 0) {
      revealAround(state.hero.x, state.hero.y);
      state.visited.add(key(state.hero.x, state.hero.y));
    }
    state.chapter = saved.chapter ?? 1;
    state.asleep = Boolean(saved.asleep);
    state.destination = saved.destination || null;
    state.army = { spearmen:0, archers:0, pikes:0, royalArchers:0, swordsmen:0, knights:0, trebuchets:0, griffins:0, champions:0, oathKnights:0, royalTrebuchets:0, royalGriffins:0, ...(saved.army || {}) };
    state.recruitStock = { ...(saved.recruitStock || {}) };
    for (const unit of recruitData) {
      if (state.recruitStock[unit.id] == null) state.recruitStock[unit.id] = state.buildings.has(unit.building) ? weeklyGrowth(unit) : 0;
    }
    if (!state.heroStats) state.heroStats = { level: 1, xp: 0, nextXp: 100, attack: 2, defense: 2, stamina: 5, maxStamina: 5, pendingChoice: false };
    if (!state.heroMaxHP) state.heroMaxHP = 18;
    if (!state.heroMaxMagic) state.heroMaxMagic = 6;
    if (!state.inventory) state.inventory = [];
    state.heroStats = { power: 1, knowledge: 1, ...state.heroStats };
    if (!state.equipment) state.equipment = { helmet: null, armor: null, pants: null, boots: null, gloves: null, rightWeapon: null, leftHand: null, amulet: null, rightRing: null, leftRing: null };
    // Partidas anteriores: había un solo juego de objetos, el de Mara.
    if (state.bench && !state.bench.equipment) {
      if (isLieutenant()) { state.bench.equipment = state.equipment; state.equipment = emptyEquipment(); }
      else state.bench.equipment = emptyEquipment();
    }
    if (!state.magicSchools) state.magicSchools = { elemental: 1, vital: 1, umbral: 0, arcane: 0 };
    state.flags = { ...chapterFlags(), ...(saved.flags || {}) };
    state.world = { ...initialWorld(), ...saved.world };
    state.wild = saved.wild || null;
    state.drained = saved.drained || 0;
    state.herd = { ...saved.herd };
    state.skills = { ...saved.skills };
    state.spells = saved.spells || ['spark', 'heal', 'haste', 'shield'];
    // Quien ya había elegido familia recibe los hechizos añadidos después.
    for (const id of FAMILY_STUDIES[state.study?.family]?.spells || []) if (!state.spells.includes(id)) state.spells.push(id);
    state.lastSafePosition = { ...(saved.lastSafePosition || (hostileEncounter(tileLocation(state.hero.x, state.hero.y)) ? homeBase() : state.hero)) };
    if (state.battle && state.battle.version !== 2) {
      if (!state.battle.result) {
        state.hero = { ...state.lastSafePosition };
        state.selected = { ...state.lastSafePosition };
      }
      state.battle = null;
    }
    document.querySelectorAll('.modal-backdrop').forEach(modal => { modal.hidden = true; });
    if (state.screen === 'battle' && !state.battle) state.screen = 'map';
    const moved = migrateDrawnMap(saved);
    renderMap(); showScreen(state.screen || 'map');
    if (state.flags.pendingEnding) openStoryEnding(); else openLevelUp();
    maybeIncident();
    refreshSaveStatus(); notify(moved ? 'Partida cargada. El mapa de este capítulo cambió: vuelves a su entrada.' : 'Partida cargada.');
    return true;
  } catch {
    notify('No se pudo cargar la partida guardada.');
    return false;
  }
}
function showOpeningScreen() {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* storage may be unavailable */ }
  document.querySelector('#continue-campaign').hidden = !hasSave && !state.campaignStarted;
  document.querySelector('#title-load').disabled = !hasAnySave();
  document.querySelector('#opening-save-hint').textContent = hasSave || state.campaignStarted
    ? 'La partida se guarda sola en este navegador.'
    : 'Empieza con «Juego nuevo».';
  showTitleMenu('main');
  setTitleOpen(true);
}
document.querySelector('#start-new-campaign').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar una campaña nueva reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  try { localStorage.removeItem(SAVE_KEY); } catch { /* save is optional */ }
  setChapterMap(1);
  Object.assign(state, createInitialState()); state.campaignStarted = true;
  lastCityWork = null;
  mapCamera.mode = 'near'; centerMapAt(state.hero.x, state.hero.y);
  revealAround(state.hero.x, state.hero.y);
  state.visited.add(key(state.hero.x, state.hero.y));
  setTitleOpen(false);
  renderMap(); showScreen('map'); saveGame(true); openIntro(openStoryIntro);
});
document.querySelector('#start-chapter-two').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar en el capítulo II reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  setTitleOpen(false);
  startChapterTwoDirect();
});
document.querySelector('#continue-campaign').addEventListener('click', () => {
  // Si se volvió al menú en mitad de una partida, sigue donde estaba.
  if (!state.campaignStarted && !loadGame()) return;
  setTitleOpen(false);
});

document.querySelector('#save-game').addEventListener('click', () => openSlots('save'));
document.querySelector('#load-game').addEventListener('click', () => openSlots('load'));
