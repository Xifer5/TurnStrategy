// La ventana que abre cada capítulo: su nombre, lo que pasa y lo que hay que hacer.
const CHAPTER_INTROS = {
  1: ['Un bastión en ruinas', 'El rey está en estasis y la corte habla de veneno. Tu maestro sospecha algo mucho más antiguo. Mara, aprendiz de hechicera, recibe un puñado de soldados y Cantoalba, el bastión más pobre del reino. El consejero elfo cruzó el paso y no ha vuelto.', 'Levanta Cantoalba, toma las dos torres y abre el paso.'],
  2: ['La ley de los cuatro clanes', 'Mara cruza el paso sin refuerzos humanos. Al otro lado gobiernan cuatro clanes orcos que solo escuchan a quien ya ha ganado. Del consejero y de los elfos cautivos no hay noticia.', 'Toma los castillos de los clanes y hazte reconocer ante el Consejo.'],
  3: ['La voz que queda', 'Ya es señora de clan. Un brujo se ha llevado a los cautivos, y al consejero con ellos, a unas tierras donde nadie levanta la voz. Mara va a buscarlos con la tropa que ahora la sigue.', 'Llega al santuario y enfréntate al brujo.'],
  4: ['Lo que el tiempo no cura', 'Mara vuelve a la ciudadela con el consejero. Por fin alguien que sabe de males antiguos va a ver al rey. El consejo se disputa quién mandará si no despierta, y la estasis no durará siempre.', 'Examina al rey, prepárate con tus maestros y parte hacia los reinos élficos.'],
  5: ['El anillo y la acusación', 'El bosque élfico recibe a Mara con los arcos tensos. Alguien ha llenado los caminos de rumores sobre ella, y el anillo del consejero es casi lo único que tiene para que la crean.', 'Toma los castillos hostiles y sigue a Hydro.'],
  6: ['Las visiones de Hydro', 'El rastro lleva al norte, hasta alguien que hace daño convencido de que ve lo que viene. Entre Mara y su torre quedan los faros y una puerta de espejos.', 'Cruza la puerta, toma la torre y decide qué hacer con él.'],
  7: ['Los castillos que quedaron', 'Falta la última reliquia, y el camino baja por una grieta hasta los dominios de los demonios. Dos castillos aliados guardan el acceso, y Mara tiene que repartir el mando.', 'Abre la grieta y toma las fortalezas de abajo.'],
  8: ['La victoria inquieta', 'El reino quiere celebrar, pero bajo tierra se está reuniendo un ejército. Mara no puede con esto sola.', 'Reúne aliados, despeja los caminos y baja a la catacumba.'],
  14: ['Un lugar en la horda', 'Mara se queda con los clanes que la nombraron. La horda ya está en marcha y le concede un castillo en su estela. Aquí el respeto se gana: no se hereda.', 'Reúne fuerzas y consigue una audiencia.'],
  15: ['La guerra que cada uno espera', 'La horda llega ante las puertas enanas. Cada bando está seguro de que el otro quiere la guerra, y Mara se ofrece a averiguarlo antes de que marchen todos.', 'Ábrete paso hasta las puertas y escucha a los dos lados.'],
  16: ['El destello de MinasUrght', 'Un rey enano le presta un bastión. Más adentro nadie ha recibido el mensaje, y quien lo ha oído no tiene por qué creerlo.', 'Llega a MinasUrght.'],
  17: ['La noticia que llegó antes', 'Vuelve con una guerra que no ocurrió y una esmeralda que no pudo retener. Los primeros demonios aparecen antes que las primeras aldeas.', 'Abre el camino de vuelta.']
};
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const chapterNumber = chapter => chapter >= 14 ? HORDE[chapter].roman : ROMAN[chapter];
const chapterName = chapter => CHAPTER_INTROS[chapter]?.[0] || 'Escaramuza';

const cardVisible = selector => { const node = document.querySelector(selector); return Boolean(node) && node.hidden === false; };
function openChapterCard() {
  const intro = CHAPTER_INTROS[state.chapter], dialog = document.querySelector('#chapter-card');
  // Con el menú o el relato de apertura delante, espera: se llama de nuevo al volver al mapa.
  if (!intro || dialog.open || cardVisible('#opening-modal') || cardVisible('#story-modal')) return false;
  const [name, text, goal] = intro;
  document.querySelector('#card-label').textContent = `CAPÍTULO ${chapterNumber(state.chapter)} · ${chapterCard().region()}`;
  document.querySelector('#card-title').textContent = name;
  document.querySelector('#card-text').textContent = text;
  document.querySelector('#card-goal').textContent = goal;
  state.flags.introducedChapter = state.chapter;
  dialog.showModal();
  return true;
}
// Se llama al dibujar el mapa; un instante después, para quedar por encima de la primera escena.
function announceChapter() {
  if (!state.campaignStarted || !state.chapter || state.screen !== 'map' || state.flags.introducedChapter === state.chapter) return;
  setTimeout(() => { if (state.flags.introducedChapter !== state.chapter && state.screen === 'map') openChapterCard(); }, 60);
}
document.querySelector('#chapter-card').addEventListener('close', () => saveGame(true));
document.querySelector('#chapter-card').addEventListener('keydown', event => event.stopPropagation());
