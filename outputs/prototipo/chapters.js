// Ficha de cada capítulo de la campaña: cómo se llama, qué ofrece un lugar, cómo se pinta su misión
// y cómo llama a sus torres y castillos. Para un capítulo nuevo, se empieza por aquí.
// Las funciones viven en el archivo de cada capítulo; aquí solo se nombran.
const CHAPTER_CARDS = {
  1: { label: 'CAPÍTULO I', region: () => 'Tierras de Cantoalba' },
  2: { label: 'CAPÍTULO II', region: () => 'Tierras de los clanes', goals: () => renderChapterTwoObjectives() },
  3: { label: 'CAPÍTULO III', region: () => 'Las Tierras Calladas', goals: () => renderChapterThreeObjectives() },
  4: { label: 'CAPÍTULO IV', region: () => 'La ciudadela', action: loc => chapterFourAction(loc), goals: () => renderChapterFourObjectives() },
  5: { label: 'CAPÍTULO V', region: () => 'El bosque élfico', action: loc => chapterFiveAction(loc), goals: () => renderChapterFiveObjectives(), places: { stronghold: 'Castillo élfico' } },
  6: { label: 'CAPÍTULO VI', region: () => 'El bosque élfico', action: loc => chapterSixAction(loc), goals: () => renderChapterSixObjectives(), places: { stronghold: 'Castillo élfico', tower: 'Posición de Hydro' } },
  7: { label: 'CAPÍTULO VII', region: () => 'La grieta', action: loc => chapterSevenAction(loc), goals: () => renderChapterSevenObjectives(), places: { stronghold: 'Castillo aliado', tower: 'Fortaleza demoníaca' } },
  8: {
    label: 'CAPÍTULO VIII', region: () => 'El reino', action: loc => chapterEightAction(loc), goals: () => renderChapterEightObjectives(),
    places: { tower: 'Posición enemiga', camp: 'Refugiados', stronghold: loc => (loc.name === LINDE.name && !state.flags[LINDE.flag] ? 'Bastión neutral' : 'Castillo aliado') }
  }
};
// La escaramuza y la rama de la horda arman su ficha con sus propios datos.
function chapterCard() {
  if (state.chapter === 0) return { label: 'ESCARAMUZA', region: () => state.skirmish.map.nombre, places: { orcCamp: 'Guardianes', stronghold: 'Castillo' }, action: loc => skirmishAction(loc) };
  if (hordeChapter()) return {
    label: `CAPÍTULO ${hordeData().roman}`, region: () => hordeData().region, action: loc => hordeAction(loc), goals: () => renderHordeObjectives(),
    places: { stronghold: 'Tu castillo', tower: 'Posición', ruins: loc => (loc.extra ? 'Desvío' : 'Destino') }
  };
  return CHAPTER_CARDS[state.chapter] || CHAPTER_CARDS[1];
}
function placeLabel(loc) {
  const own = chapterCard().places?.[loc.type];
  return (typeof own === 'function' ? own(loc) : own) || mapPlaces[loc.type].label;
}
