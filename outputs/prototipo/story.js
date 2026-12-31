// Textos de la campaña.

function showStory({ eyebrow, title, text, label, next, button }) {
  document.querySelector('#story-eyebrow').textContent = eyebrow;
  document.querySelector('#story-title').textContent = title;
  document.querySelector('#story-text').textContent = text;
  document.querySelector('#chapter-unlock-label').textContent = label;
  document.querySelector('#chapter-unlock-title').textContent = next;
  document.querySelector('#close-story').innerHTML = `${button} <span>→</span>`;
  document.querySelector('#story-modal').hidden = false;
}
function openStoryIntro() {
  showStory({
    eyebrow: 'CAPÍTULO I · EL ENCARGO',
    title: 'El bastión más pobre',
    text: 'El rey está en estasis: la corte cree que lo han envenenado. Los sanadores no han aislado ningún tóxico; solo dibujaron unas líneas bajo su piel. Tu maestro sospecha un veneno antiguo, y quien podría reconocerlo, el consejero elfo, partió a territorio orco unos días antes para rescatar a unos elfos secuestrados. El general Rodan te entrega pocos hombres y un bastión casi en ruinas. «La puerta no cierra y el almacén está vacío —dice la capitana Elen—. Primero levantamos esto. Después, las dos torres que cierran el paso».',
    label: 'CAPÍTULO I', next: 'Un bastión en ruinas', button: 'Llegar a Cantoalba'
  });
}
function openStoryEnding() {
  if (state.chapter === 0) return openSkirmishEnding();
  if (hordeChapter()) return openHordeFindings();
  if (state.chapter === 2) return openChapterTwoEnding();
  if (state.chapter === 3) return openChapterThreeEnding();
  if (state.chapter === 5) return openElfDecision();
  if (state.chapter === 6) return openSixRevelation();
  if (state.chapter === 7) return openSevenFindings();
  if (state.chapter === 8) return openEightFindings();
  if (!state.flags.pendingEnding) return;
  // La expedición que cruza: lo que sobreviva es con lo que empezará el capítulo II.
  state.expedition = { army: { ...state.army }, level: state.heroStats.level, day: state.day };
  const survivors = humanFactionData.units.filter(unit => state.army[unit.id] > 0).map(unit => `${state.army[unit.id]} ${unit.name.toLowerCase()}`).join(', ');
  showStory({
    eyebrow: 'CAPÍTULO I · CIERRE',
    title: 'El paso está abierto',
    text: 'La segunda torre cae. Al otro lado hay tierras que Mara no conoce y un pueblo que no puede tratar como parte de su reino. Ningún otro ejército quiere entrar: no habrá refuerzos humanos. Una guarnición sostendrá Cantoalba y ella cruzará con quienes hayan sobrevivido, siguiendo el rastro del consejero. Cruzan con Mara: ' + survivors + '.',
    label: 'PRÓXIMO CAPÍTULO · CRUZA DESDE EL PANEL DE MISIÓN', next: 'La ley de los cuatro clanes', button: 'Volver al mapa'
  });
}
document.querySelector('#close-story').addEventListener('click', () => {
  const intro = !state.flags.chapterComplete;
  state.flags.pendingEnding = false;
  document.querySelector('#story-modal').hidden = true;
  if (intro) playScene('master');
  announceChapter();
  saveGame(true);
  openLevelUp();
});

// Escenas cortas del capítulo I. Cada una se ve una sola vez por campaña.
const SCENES = {
  master: { title: 'Antes de partir', lines: [
    ['Maestro', 'No sé qué lo está consumiendo. Eso es lo primero que debes recordar cuando alguien te prometa una respuesta fácil.'],
    ['Mara', 'El informe dice que le retiraron un manto.'],
    ['Maestro', 'Retiraron todo lo que había tocado. Ningún paño ha dado rastro de nada.'],
    ['Mara', '¿Y dónde está ahora?'],
    ['General Rodan', 'Bajo custodia, muchacha. Hay gente para los registros. Tu pista es el consejero.'],
    ['Maestro', 'Carraspea. «Rodan firmó la entrada él mismo. Si hay alguien cuidadoso en esta casa, es él».'],
    ['Mara', '¿Y el consejero podría reconocer lo que tiene el rey?'],
    ['Maestro', 'Ha conocido cosas que para nosotros solo existen en los márgenes de los libros. Preguntarle no sería una cura. Sería un comienzo.']] },
  arrival: { title: 'La llegada a Cantoalba', lines: [
    ['Capitana Elen', 'La puerta no cierra, la mitad de las salas no sirve y en el almacén hay más polvo que grano.'],
    ['Mara', '¿Qué se puede arreglar?'],
    ['Capitana Elen', 'Casi todo, si hay madera, piedra y oro. Empiece por donde duerman y entrenen los soldados. No hace falta levantarlo entero: hace falta que de aquí salga un ejército.']] },
  village: { title: 'La Aldea del Vado', lines: [
    ['Vecina del Vado', 'Con saqueadores en la cantera no sale un solo carro. Sin carros no hay suministro, ni para nosotros ni para su bastión.'],
    ['Mara', 'Si despejo la cantera, ¿volverán a trabajar?'],
    ['Vecina del Vado', 'Volveremos. Y no olvidaremos quién nos ayudó.']] },
  trail: { title: 'El rastro', lines: [
    ['Mara', 'Ceniza de hoguera, varias marcas de bota ligera… y una nota con la letra del consejero.'],
    ['Capitana Elen', '¿Dice dónde están los cautivos?'],
    ['Mara', 'No. Solo que siguió hacia el paso. Con eso tendrá que bastar.']] },
  towerOne: { title: 'La torre de la entrada', lines: [
    ['Capitana Elen', 'Muralla, puerta y arqueros arriba. La catapulta irá abriendo la puerta, pero cada ronda nos costará gente.'],
    ['Mara', 'Entonces no nos quedamos mirando la muralla.']] },
  towerTwo: { title: 'La torre de la salida', lines: [
    ['Capitana Elen', 'Esta es más fuerte que la primera. Si no está segura de sus tropas, volver a Cantoalba no es huir.'],
    ['Mara', 'Si cae, cruzamos. Quiero saber con cuántos cuento antes de dar la orden.']] }
};
const sceneQueue = [];
function playScene(id) {
  if (!SCENES[id] || state.flags[`scene_${id}`]) return;
  state.flags[`scene_${id}`] = true;
  sceneQueue.push(SCENES[id]);
  showNextScene();
}
function showNextScene() {
  const dialog = document.querySelector('#scene-dialog');
  if (dialog.open || !sceneQueue.length) return;
  const scene = sceneQueue.shift();
  document.querySelector('#scene-title').textContent = scene.title;
  document.querySelector('#scene-lines').replaceChildren(...dialogueLines(scene.lines));
  const lines = document.querySelector('#scene-lines');
  if (scene.portrait) {
    const face = portraitImg(scene.portrait);
    face.classList.add('chronicle-portrait');
    lines.prepend(face);
  }
  dialog.showModal();
  // Las escenas largas se leen desde arriba, no desde el botón que recibe el foco.
  dialog.scrollTop = 0;
}
document.querySelector('#scene-dialog').addEventListener('close', () => { saveGame(true); showNextScene(); });
