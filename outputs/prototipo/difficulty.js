// Dificultad: cuánto más numeroso es el enemigo al empezar el capítulo, cuánto crece cada semana
// y hasta dónde. «Fácil» es el juego sin extras. El tope evita que tardar vuelva imposible un combate.
const DIFFICULTIES = {
  facil: { name: 'Fácil', start: 0, weekly: 0, cap: 0 },
  medio: { name: 'Medio', start: 0.1, weekly: 0.04, cap: 0.25 },
  dificil: { name: 'Difícil', start: 0.2, weekly: 0.07, cap: 0.55 },
  leyenda: { name: 'Leyenda', start: 0.3, weekly: 0.12, cap: 0.9 }
};
const DIFFICULTY_KEY = 'cantoalba-dificultad';
function chosenDifficulty() {
  try { const saved = localStorage.getItem(DIFFICULTY_KEY); if (DIFFICULTIES[saved]) return saved; } catch { /* sin almacenamiento */ }
  return 'facil';
}
const difficulty = () => DIFFICULTIES[state.difficulty] || DIFFICULTIES.facil;
// Semanas completas desde que empezó el capítulo actual.
function difficultyWeeks() {
  // El II empieza sin castillos: hasta tomar el primero no hay dónde reclutar, así que el enemigo no crece.
  const waiting = state.chapter === 2 && !castleList().some(castle => state.flags[castle.flag]);
  if (waiting || state.growthFrom?.chapter !== state.chapter || state.growthFrom.day > state.day) state.growthFrom = { chapter: state.chapter, day: state.day };
  return Math.floor((state.day - state.growthFrom.day) / 7);
}
const difficultyGrowth = () => {
  const { start, weekly, cap } = difficulty();
  // Donde salen capitanes, el enemigo ya crece reclutando: los refuerzos gratis son la mitad.
  const share = typeof WARLORD_LAIRS !== 'undefined' && WARLORD_LAIRS[state.chapter] ? 0.5 : 1;
  return Math.min(cap, start + weekly * difficultyWeeks()) * share;
};
// Los jefes y brujos son uno solo: no se multiplican.
function reinforced(troops) {
  const factor = 1 + difficultyGrowth();
  if (factor === 1) return troops;
  return troops.map(troop => troop.count <= 1 || troop.ritualist ? troop : { ...troop, count: Math.round(troop.count * factor) });
}
function setDifficulty(id) {
  if (!DIFFICULTIES[id]) return;
  try { localStorage.setItem(DIFFICULTY_KEY, id); } catch { /* vale solo para esta sesión */ }
  state.difficulty = id;
  renderDifficulty();
}
function renderDifficulty() {
  for (const select of document.querySelectorAll('.difficulty-select')) {
    if (!select.options?.length) for (const [id, level] of Object.entries(DIFFICULTIES)) {
      const option = document.createElement('option');
      option.value = id;
      const percent = value => Math.round(value * 100);
      const captains = { medio: '1 capitán enemigo', dificil: '2 capitanes enemigos', leyenda: '3 capitanes enemigos' }[id];
      option.textContent = level.cap ? `${level.name}: ${captains} y enemigos más numerosos` : `${level.name}: sin capitanes ni refuerzos`;
      select.append(option);
    }
    select.value = state.difficulty || chosenDifficulty();
  }
}
