// Cierre del capítulo III: liberación, lo que significaba la retaguardia, la noche de Mara,
// lo que buscaba el brujo y la primera bifurcación. Las escenas empiezan por «c3».
const hasGorak = () => isLieutenant() || Boolean(state.bench);
const CHAPTER_THREE_SCENES = ['c3Free', 'c3Rear', 'c3Night', 'c3Why', 'c3Ask'];

const rearLines = () => [
  ['', 'Fuera del santuario no espera ningún ejército. Solo los que quedan, mirando.'],
  hasGorak() ? [LIEUTENANT.name, 'No esperes a la horda. Se marchó antes de que llegaras.'] : ['Portavoz del Consejo', 'No esperes a la horda. Se marchó antes de que llegaras.'],
  ['Portavoz del Consejo', 'Aquí quedamos los que ya no podíamos seguirla.'],
  ['Jefa de los Corrales', 'Y los que todavía no.'],
  ['Maestro forjador', 'Defendimos las casas porque no había nadie más.']
];
const nightLines = () => [
  'Las torres. Los cuatro castillos. Cada vez que una puerta cedía, yo pensaba: lo estoy consiguiendo. Tal vez todos se equivocaron conmigo. Tal vez sí soy una gran guerrera.',
  'Y ellos también me lo dijeron. Me dieron un nombre. Me obedecieron. Yo quería creer que aquello lo explicaba todo.',
  'Pero la horda no estaba aquí.',
  'Quedaron los que ya no podían seguirla y los que todavía no podían hacerlo. Viejos. Jóvenes. Los que tenían que defender su casa porque no había otros.',
  'No gané contra su fuerza. Gané contra lo que dejaron atrás. Y me sentí superior por hacerlo.',
  'Los maté. Aunque no todos cayeran por mi mano, yo ordené avanzar. No puedo devolverles la vida cambiando el nombre de lo que hice. ¿Qué clase de guerrera celebra haber vencido a los débiles? ¿Qué clase de persona fui mientras lo celebraba?',
  'Pensé que me estaba haciendo fuerte. Ahora no sé si aprendí a mandar o si solo aprendí a dejar de mirar a quienes caían.'
].map(text => ['', text]);

Object.assign(SCENES, {
  c3Free: { title: 'Los cautivos', lines: [
    ['', 'Las ataduras ceden. El consejero elfo se pone en pie despacio; detrás de él, los demás.'],
    ['Mara', 'El rey está en estasis. Creen que lo han envenenado. Por eso os buscaba.'],
    ['Consejero', 'Cuando me marché, estaba vivo y despierto. ¿Desde cuándo está así?'],
    ['Mara', 'Desde después de vuestra partida. Mi maestro cree que puede ser algo antiguo.'],
    ['Consejero', 'Tu maestro ha hecho bien en no llamarlo certeza. Necesito verlo.']
  ] },
  c3Rear: { title: 'Los que quedaron', get lines() { return rearLines(); } },
  c3Night: { title: 'Lo que dejaron atrás', portrait: 'Mara', get lines() { return nightLines(); } },
  c3Why: { title: 'Lo que buscaba el brujo', get lines() { return [
    [SORCERER, 'Los dioses llevan mucho sin contestar. Solo queda una voz.'],
    [SORCERER, 'Hace cerca de un año nos avisó: viene una guerra, contra un enemigo formidable.'],
    [SORCERER, 'La horda se ha ido al otro lado a prepararse. No va contra los tuyos.'],
    ['Consejero', 'Nos usasteis sin preguntar.'],
    [SORCERER, 'Sí. Los tuyos están más cerca de los dioses, y yo no tenía otro camino hasta ellos.'],
    ['Mara', '¿Quién te habla?'],
    [SORCERER, `${DEMON_NAME}. Así me dijo que se llamaba.`],
    ['Mara', '¿Es uno de vuestros dioses?'],
    [SORCERER, 'No he dicho eso. He dicho que todavía responde.'],
    ['', 'Mara no ha oído nunca ese nombre. Lo anota en el margen de su cuaderno.']
  ]; } },
  c3Ask: { title: 'Dos peticiones', lines: [
    [SORCERER, 'Puedes juzgar lo que hice. Pero no confundas mi derrota con la desaparición de lo que viene. Ayúdanos.'],
    ['Consejero', 'Te está pidiendo algo que puede importar a muchos. Yo te pido que recuerdes por qué has venido. Si el rey muere, no sabremos detener todo lo que su muerte puede poner en marcha.'],
    ['Mara', 'He cruzado hasta aquí para encontrar una respuesta. Ahora los dos me estáis pidiendo una decisión.']
  ] }
});

// --- La bifurcación ---
const QUESTIONS = [
  { who: () => SORCERER, ask: `¿Qué me pides, exactamente?`, answer: 'Que no te vayas. Los clanes te reconocen, y a mí solo me quedan los que no pueden seguir a la horda. Alguien tiene que prepararlos.' },
  { who: () => 'Consejero', ask: '¿Puede esperar el rey?', answer: 'La estasis tiene un límite y no sé cuánto le queda. Tampoco puedo curar a quien no he visto.' },
  { who: () => hasGorak() ? LIEUTENANT.name : 'Portavoz del Consejo', ask: '¿Qué piensan los clanes?', answer: 'Si te quedas, te seguiremos. Si te vas, nunca prometiste esto. Pero recordaremos quién se fue.' }
];
const PATHS = [
  { flag: 'choseReturn', title: 'Volver a salvar al rey', with: 'Acompañas al consejero.', risk: 'La horda se queda sin la ayuda que te pide.',
    ending: 'Mara emprende el regreso con el consejero. Detrás quedan los clanes que la nombraron y una guerra que todavía no tiene rostro. La corte espera.' },
  { flag: 'choseStay', title: 'Quedarse con la horda', with: 'Te quedas con el brujo y los clanes.', risk: 'El rey sigue en estasis, y su tiempo es limitado.',
    ending: 'Mara se queda. Entrega sus guerreros humanos al consejero como escolta y sigue con los clanes que la nombraron.' }
];
const chosenPath = () => PATHS.find(path => state.flags[path.flag]);
const decisionPending = () => state.chapter === 3 && state.flags.sorcererBeaten && !chosenPath();

function renderChoice() {
  const make = (tag, className, text) => Object.assign(document.createElement(tag), { className: className || '', textContent: text ?? '' });
  const button = (text, className, onclick) => Object.assign(make('button', className, text), { type: 'button', onclick });
  const path = chosenPath(), body = document.querySelector('#choice-body');
  document.querySelector('#choice-title').textContent = path ? path.title : 'Dos caminos';
  if (path) {
    // El punto de decisión: volver atrás no cambia nada más que la elección.
    const actions = make('div', 'choice-actions');
    if (path.flag === 'choseReturn') actions.append(button('Empezar el capítulo IV →', 'sheet-main', confirmReturnRoad));
    if (path.flag === 'choseStay') actions.append(button('Empezar el capítulo IV →', 'sheet-main', () => confirmHorde(14)));
    actions.append(
      button('Volver al momento de decidir', 'choice-again', () => { state.flags[path.flag] = false; saveGame(true); renderChoice(); renderMap(); }),
      button('Volver al mapa', 'sheet-main', () => document.querySelector('#choice-dialog').close()));
    body.replaceChildren(make('p', 'choice-label', 'FIN DEL CAPÍTULO III'), make('p', 'choice-ending', path.ending), actions);
    return;
  }
  const answer = make('p', 'choice-answer');
  answer.setAttribute('role', 'status');
  const questions = make('div', 'choice-questions');
  questions.append(...QUESTIONS.map(question => button(`${question.who()}: ${question.ask}`, '', () => {
    answer.replaceChildren(make('b', '', question.who()), document.createTextNode(question.answer));
  })));
  const cards = make('div', 'choice-cards');
  cards.append(...PATHS.map(option => {
    const card = make('section', 'choice-card');
    card.append(make('h3', '', option.title), make('p', '', option.with), make('p', 'choice-risk', `Arriesgas: ${option.risk}`),
      button('Elegir este camino', 'sheet-main', () => choosePath(option.flag)));
    return card;
  }));
  body.replaceChildren(make('p', 'choice-label', 'PUEDES PREGUNTAR ANTES DE DECIDIR'), questions, answer, cards,
    button('Todavía no', 'choice-again', () => document.querySelector('#choice-dialog').close()));
}
function openChoice() {
  renderChoice();
  const dialog = document.querySelector('#choice-dialog');
  if (!dialog.open) dialog.showModal();
}
function choosePath(flag) {
  const option = PATHS.find(path => path.flag === flag);
  if (!decisionPending() || !option || !window.confirm(`¿${option.title}? ${option.risk} La historia seguirá por ese camino.`)) return false;
  state.flags[flag] = true;
  saveGame(true); renderChoice(); renderMap();
  return true;
}
function openChapterThreeEnding() {
  if (!state.flags.pendingEnding) return;
  state.flags.pendingEnding = false;
  for (const scene of CHAPTER_THREE_SCENES) playScene(scene);
}
// Cuando termina la última escena, se abre la decisión.
document.querySelector('#scene-dialog').addEventListener('close', () => {
  if (decisionPending() && state.flags.scene_c3Ask && !document.querySelector('#scene-dialog').open) openChoice();
});
function chronicleChapterThree() {
  const heading = document.createElement('h3'), list = document.createElement('ol'), flags = state.flags;
  heading.textContent = 'Capítulo III · La voz que queda';
  const steps = [
    [true, 'Las Tierras Calladas', 'El camino del brujo lleva a unas tierras sin humo ni ejércitos. Los puestos están vacíos y las rutas de provisión apuntan a otra parte, no a la frontera humana.', 'quietArrival'],
    [flags.sorcererBeaten, 'Los cautivos', 'El brujo usaba los cuerpos de los elfos para gritar hacia sus dioses. Ahora están libres, y el consejero ya sabe que su amigo el rey ha caído.', 'c3Free'],
    [flags.sorcererBeaten, 'Los que quedaron', 'La horda se había ido. Las torres, los castillos, el título: todo lo ganó contra quienes eran demasiado viejos o demasiado jóvenes para seguirla.', 'c3Rear'],
    [flags.sorcererBeaten, 'Lo que dejaron atrás', 'Se había sentido superior por vencer. No puede devolver la vida a nadie cambiando el nombre de lo que hizo.', 'c3Night'],
    [flags.sorcererBeaten, 'La voz', 'Los dioses orcos callan. Un espíritu avisó hace un año de una guerra, y el brujo pronunció un nombre: Nhazir. Su miedo era real; eso no borra lo que hizo a los cautivos.', 'c3Why'],
    [flags.sorcererBeaten, 'Dos peticiones', 'El brujo, vencido, pide ayuda contra lo que viene. El consejero pide volver antes de que el rey muera. No puede conducir las dos marchas.', 'c3Ask'],
    [chosenPath(), 'La decisión', chosenPath()?.title || '']
  ];
  list.append(...steps.filter(([done]) => done).map(([, name, text, scene]) => {
    const item = document.createElement('li'), title = document.createElement('b'), copy = document.createElement('p');
    title.textContent = name;
    copy.textContent = text;
    item.append(title, copy);
    if (scene && flags[`scene_${scene}`]) item.append(chronicleScene(scene));
    return item;
  }));
  return [heading, list];
}
// La subida de nivel del combate final espera a que Mara termine de decidir.
document.querySelector('#choice-dialog').addEventListener('close', () => { if (state.heroStats.pendingChoice) openLevelUp(); });
