// Dificultad: cuánto crecen las tropas enemigas cada semana desde que empieza el capítulo.
// «Fácil» es el juego sin crecimiento extra.
const DIFFICULTIES = {
  facil: { name: 'Fácil', weekly: 0 },
  medio: { name: 'Medio', weekly: 0.05 },
  dificil: { name: 'Difícil', weekly: 0.1 },
  leyenda: { name: 'Leyenda', weekly: 0.18 }
};
const DIFFICULTY_KEY = 'cantoalba-dificultad';
function chosenDifficulty() {
  try { const saved = localStorage.getItem(DIFFICULTY_KEY); if (DIFFICULTIES[saved]) return saved; } catch { /* sin almacenamiento */ }
  return 'facil';
}
const difficulty = () => DIFFICULTIES[state.difficulty] || DIFFICULTIES.facil;
// Semanas completas desde que empezó el capítulo actual.
function difficultyWeeks() {
  if (state.growthFrom?.chapter !== state.chapter || state.growthFrom.day > state.day) state.growthFrom = { chapter: state.chapter, day: state.day };
  return Math.floor((state.day - state.growthFrom.day) / 7);
}
const difficultyGrowth = () => difficulty().weekly * difficultyWeeks();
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
      option.textContent = level.weekly ? `${level.name}: enemigos +${Math.round(level.weekly * 100)}% por semana` : `${level.name}: sin crecimiento extra`;
      select.append(option);
    }
    select.value = state.difficulty || chosenDifficulty();
  }
}
