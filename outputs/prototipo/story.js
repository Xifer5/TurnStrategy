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
    text: 'El rey está en estasis: la corte cree que lo han envenenado. Tu maestro sospecha un veneno antiguo, y quien podría reconocerlo, el consejero elfo, partió a territorio orco unos días antes para rescatar a unos elfos secuestrados. El general te entrega pocos hombres y un bastión casi en ruinas. «La puerta no cierra y el almacén está vacío —dice la capitana Elen—. Primero levantamos esto. Después, las dos torres que cierran el paso».',
    label: 'CAPÍTULO I', next: 'Un bastión en ruinas', button: 'Llegar a Cantoalba'
  });
}
function openStoryEnding() {
  if (!state.flags.pendingEnding) return;
  showStory({
    eyebrow: 'CAPÍTULO I · CIERRE',
    title: 'El paso está abierto',
    text: 'La segunda torre cae. Al otro lado hay tierras que Mara no conoce y un pueblo que no puede tratar como parte de su reino. Ningún otro ejército quiere entrar: no habrá refuerzos humanos. Una guarnición sostendrá Cantoalba y ella cruzará con quienes hayan sobrevivido, siguiendo el rastro del consejero.',
    label: 'PRÓXIMO CAPÍTULO · EN PREPARACIÓN', next: 'La ley de los cuatro clanes', button: 'Volver al mapa'
  });
}
document.querySelector('#close-story').addEventListener('click', () => {
  state.flags.pendingEnding = false;
  document.querySelector('#story-modal').hidden = true;
  saveGame(true);
  openLevelUp();
});
