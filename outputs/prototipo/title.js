// Portada, opciones e introducción de la aventura.
const INTRO_SLIDES = [
  ['La noche del manto', 'art/cantoalba.webp', 'Alguien abrocha un manto sobre los hombros del rey. «Pesa», dice él, y sonríe: se lo trae un amigo. El otro no sonríe. Sabe que le va a hacer daño. Sabe también a quién matarán si no lo hace. Le tiemblan las manos. Cierra el último broche.'],
  ['La larga paz', 'art/ruinas.webp', 'Hace doscientos años, nueve reinos de humanos, elfos y enanos se unieron contra los no muertos y vencieron. Desde entonces hay paz, y casi nadie recuerda cómo se gana una guerra.'],
  ['El reino del sur', 'art/cantoalba.webp', 'El más joven de los reinos humanos es puerto de paso de tres culturas. Humanos, elfos, enanos y mestizos comparten sus calles bajo un rey que ha sabido mantenerlos juntos.'],
  ['El rey ha caído', 'art/cantoalba.webp', 'A la mañana siguiente no despierta. La corte cree que lo han envenenado; sanadores y magos lo sostienen en una estasis que no durará. Sus hijos son menores: si muere, habrá guerra por la corona, y quizá entre reinos.'],
  ['Mara', 'art/retratos/mara.webp', 'Dieciséis años, huérfana, aprendiz de dos maestros. Sabe leer lenguas muertas y hablar con los animales; no sabe mandar a nadie. Su maestro pide a un viejo amigo, el general Rodan, que la deje buscar la cura. Él le da pocos soldados y el bastión más pobre. Ahí empiezas tú.']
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
  document.querySelector('#intro-art').classList.toggle('grim', title === 'El rey ha caído' || title === 'La noche del manto');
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
for (const select of document.querySelectorAll('.difficulty-select')) select.addEventListener('change', () => { setDifficulty(select.value); if (state.campaignStarted) { saveGame(true); renderMap(); } });
renderDifficulty();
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
