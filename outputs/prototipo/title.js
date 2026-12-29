// Portada, opciones e introducción de la aventura.
const INTRO_SLIDES = [
  ['La larga paz', 'art/ruinas.webp', 'Hace doscientos años, nueve reinos de humanos, elfos y enanos se unieron contra los no muertos y vencieron. Desde entonces hay paz, y casi nadie recuerda cómo se gana una guerra.'],
  ['El reino del sur', 'art/cantoalba.webp', 'El más joven de los reinos humanos es puerto de paso de tres culturas. Humanos, elfos, enanos y mestizos comparten sus calles bajo un rey que ha sabido mantenerlos juntos.'],
  ['El rey ha caído', 'art/cantoalba.webp', 'La corte cree que lo han envenenado. Sanadores y magos lo sostienen en una estasis que no durará. Sus hijos son menores: si muere, habrá guerra entre hermanos, y quizá entre reinos.'],
  ['Mara', 'art/retratos/mara.webp', 'Aprendiz de hechicera, huérfana, capaz de hablar con los animales. Su maestro consigue que participe en la búsqueda de la cura. El general le da pocos soldados y el bastión más pobre. Ahí empiezas tú.']
];
let introStep = 0, introDone = null;

function setTitleOpen(open) {
  document.querySelector('#opening-modal').hidden = !open;
  document.querySelector('.app-shell').inert = open;
}
function showTitleMenu(name) {
  for (const menu of document.querySelectorAll('.title-menu')) menu.hidden = menu.dataset.menu !== name;
  document.querySelector(`.title-menu[data-menu="${name}"] button:not([hidden]):not(:disabled), .title-menu[data-menu="${name}"] input`)?.focus();
}
function hasAnySave() {
  try { return SLOTS.some(([, , storageKey]) => localStorage.getItem(storageKey)); } catch { return false; }
}

function renderIntro() {
  const [title, art, text] = INTRO_SLIDES[introStep];
  const last = introStep === INTRO_SLIDES.length - 1;
  document.querySelector('#intro-count').textContent = `LA HISTORIA · ${introStep + 1} DE ${INTRO_SLIDES.length}`;
  document.querySelector('#intro-title').textContent = title;
  document.querySelector('#intro-text').textContent = text;
  document.querySelector('#intro-art').style.backgroundImage = `url("${art}")`;
  document.querySelector('#intro-art').classList.toggle('grim', title === 'El rey ha caído');
  document.querySelector('#intro-back').disabled = introStep === 0;
  document.querySelector('#intro-skip').hidden = last;
  document.querySelector('#intro-next').textContent = !last ? 'Siguiente →' : introDone ? 'Empezar la aventura →' : 'Cerrar';
}
// Al cerrarla, por el botón o con Escape, sigue lo que venía después.
function openIntro(then = null) {
  introStep = 0;
  introDone = then;
  renderIntro();
  document.querySelector('#intro-dialog').showModal();
  document.querySelector('#intro-next').focus();
}
document.querySelector('#intro-next').addEventListener('click', () => {
  if (introStep === INTRO_SLIDES.length - 1) document.querySelector('#intro-dialog').close();
  else { introStep++; renderIntro(); }
});
document.querySelector('#intro-back').addEventListener('click', () => { introStep = Math.max(0, introStep - 1); renderIntro(); });
document.querySelector('#intro-skip').addEventListener('click', () => document.querySelector('#intro-dialog').close());
document.querySelector('#intro-dialog').addEventListener('close', () => {
  const then = introDone;
  introDone = null;
  then?.();
});

for (const button of document.querySelectorAll('[data-open-menu]')) button.addEventListener('click', () => showTitleMenu(button.dataset.openMenu));
document.querySelector('#title-load').addEventListener('click', () => openSlots('load'));
document.querySelector('#title-intro').addEventListener('click', () => openIntro());
document.querySelector('#open-menu').addEventListener('click', () => {
  if (state.campaignStarted) saveGame(true);
  showOpeningScreen();
});
for (const [bus, id] of [['music', 'music'], ['effects', 'effects']]) {
  const slider = document.querySelector(`#${id}-volume`), label = document.querySelector(`#${id}-value`);
  slider.value = soundLevels[bus];
  label.textContent = `${soundLevels[bus]} %`;
  slider.addEventListener('input', () => {
    setSoundLevel(bus, Number(slider.value));
    label.textContent = `${slider.value} %`;
    if (bus === 'effects') sfx('coin');
  });
}
document.querySelector('#title-fullscreen').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.();
});
document.addEventListener('fullscreenchange', () => {
  document.querySelector('#title-fullscreen').textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
});
