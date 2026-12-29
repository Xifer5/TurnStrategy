// Crónica: la historia del mundo, quién es Mara y lo que ha vivido hasta hoy.
// Solo cuenta lo que los personajes saben en este momento de la campaña.
const CHRONICLE_WORLD = [
  ['El continente', ['Es inmenso, y lo que conoce la Vieja Alianza no es todo lo habitado. Hay regiones apenas exploradas y versiones que se contradicen sobre lo que ocurrió hace siglos.']],
  ['Los pueblos', [
    'Cuatro reinos humanos: el de la costa, el más antiguo y grande; uno muy religioso; uno de mercaderes; y el más joven, mediterráneo, el de Mara.',
    'Tres reinos élficos, dos en los bosques y uno en una costa lejana, el más antiguo del que se tiene memoria.',
    'Dos grandes reinos enanos en las dos cordilleras, y pueblos enanos junto a casi todas las montañas.',
    'Se conocen dos reinos orcos, separados desde la Tercera Gran Guerra. En ellos viven orcos, trolls, ogros, goblins y trasgos. Uno conserva la fe en los dioses; del otro, el de los sacrílegos, se sabe poco.']],
  ['Las grandes guerras', [
    'En la Tercera Gran Guerra los demonios usaron a los orcos como mano de obra. Desde entonces la Alianza solo sabe de los demonios por escritos.',
    'Hace unos doscientos años los no muertos parecían imparables. Los nueve reinos —cuatro humanos, tres élficos y dos enanos— se unieron y los vencieron en la Cuarta Gran Guerra. Desde entonces hay paz.']],
  ['El reino mediterráneo', [
    'Fue el más pobre de los reinos humanos y hoy es puerto de paso de tres culturas. Creció más deprisa que su capacidad de poner orden.',
    'Es el único donde conviven desde antiguo humanos, elfos, enanos y personas de ascendencia mixta, y cuyo rey tiene un enano y un elfo en su consejo. El elfo, la Mano Izquierda, acompaña a los reyes desde hace más de doscientos años y no tiene poder de decisión por voluntad propia.']],
  ['La crisis', [
    'El rey ha caído y la corte cree que lo han envenenado. Sanadores y magos lo mantienen en una estasis que no durará mucho. Gobierna el consejo.',
    'Sus tres hijos son menores. Si el rey muere, la disputa por la sucesión puede acabar en guerra civil, y la guerra puede extenderse a otros reinos.']]
];
const CHRONICLE_MARA = [
  ['La aprendiza', ['Quedó huérfana. A los cuatro años, el mago del reino reconoció su don, le enseñó a leer y a escribir y le abrió la ciudadela.']],
  ['Los dos maestros', ['En sus visitas anuales a una casa del bosque, un amigo de su maestro, druida, le enseñó a hablar con los animales y a entender a las criaturas. Ella lo admira de una forma que a su primer maestro le cuesta disimular que le duele.']],
  ['El encargo', ['Su maestro pidió al general que la incluyera entre quienes buscan la cura. El general cree que una muchacha sin formación de guerra poco puede hacer: le dio unos pocos soldados y Cantoalba, el bastión más pobre.']],
  ['Lo que busca', ['El consejero elfo podría reconocer el veneno, pero partió a territorio orco, unos días antes del atentado, para rescatar a unos elfos secuestrados. Dos torres cierran el camino.']]
];
// Hitos del capítulo I: cuándo se cumplen, qué pasó y, si hubo conversación, su escena.
const CHRONICLE_STEPS = [
  { done: () => true, title: 'Mara recibe Cantoalba', text: 'Deja la ciudadela con pocos hombres y la advertencia de su maestro.', scene: 'master' },
  { done: f => f.scene_arrival, title: 'El bastión en ruinas', text: 'La capitana Elen le enseña lo que queda en pie y lo que se puede reparar.', scene: 'arrival' },
  { done: f => f.villageAsked || f.villageHelped, title: 'La Aldea del Vado pide ayuda', text: 'Con saqueadores en la cantera no hay suministros para nadie.', scene: 'village' },
  { done: f => f.bastionReady, title: 'Cantoalba vuelve a levantarse', text: 'Las primeras obras devuelven al bastión algo de orden y a la tropa algo de ánimo.' },
  { done: f => f.villageHelped, title: 'La cantera vuelve a trabajar', text: 'La aldea no olvidará quién la ayudó.' },
  { done: f => f.trailFound, title: 'El rastro del consejero', text: 'Una nota suya confirma que siguió hacia el paso. No dice dónde están los cautivos.', scene: 'trail' },
  { done: f => f.towerOneTaken, title: 'Cae la torre de la entrada', text: 'El paso sigue cerrado mientras resista la segunda.', scene: 'towerOne' },
  { done: f => f.towerTwoTaken, title: 'El paso está abierto', text: 'Al otro lado no habrá refuerzos humanos. Una guarnición sostiene Cantoalba y Mara cruza con quienes han sobrevivido.', scene: 'towerTwo' }
];
let chronicleTab = 'road';

function chronicleSections(sections) {
  return sections.flatMap(([title, paragraphs]) => {
    const heading = document.createElement('h3');
    heading.textContent = title;
    return [heading, ...paragraphs.map(text => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    })];
  });
}
function chronicleScene(id) {
  const details = document.createElement('details'), summary = document.createElement('summary');
  summary.textContent = `Volver a leer: ${SCENES[id].title}`;
  details.append(summary, ...SCENES[id].lines.map(([who, text]) => {
    const p = document.createElement('p'), name = document.createElement('b');
    name.textContent = `${who}: `;
    p.append(name, document.createTextNode(text));
    return p;
  }));
  return details;
}
function chronicleRoad() {
  const flags = state.flags;
  const army = armyUnits().filter(unit => maraArmy()[unit.id] > 0).map(unit => `${maraArmy()[unit.id]} ${unit.name.toLowerCase()}`).join(', ');
  const nodes = chronicleSections([['Hoy', [
    `Día ${state.day}. Mara es de nivel ${state.heroStats.level} y la acompañan: ${army || 'nadie'}.`,
    `Lo siguiente: ${state.chapter === 5 ? (chapterFiveGoals().find(goal => !goal.done)?.next || 'seguir a Hydro (capítulo VI, en preparación).') : state.chapter === 4 ? (chapterFourGoals().find(goal => !goal.done)?.next || 'los reinos élficos (capítulo V, en preparación).') : state.chapter === 3 ? (chapterThreeGoals().find(goal => !goal.done)?.next || 'los dos caminos siguen en preparación.') : state.chapter === 2 ? (chapterTwoGoals().find(goal => !goal.done)?.next || 'seguir el camino del brujo (capítulo III, en preparación).')
      : !flags.towerOneTaken ? 'preparar Cantoalba y tomar la torre de la entrada.' : !flags.towerTwoTaken ? 'tomar la torre de la salida.' : 'cruzar al capítulo II.'}`]]]);
  const heading = document.createElement('h3');
  heading.textContent = 'Capítulo I · Un bastión en ruinas';
  const list = document.createElement('ol');
  list.append(...CHRONICLE_STEPS.filter(step => step.done(flags)).map(step => {
    const item = document.createElement('li'), title = document.createElement('b'), text = document.createElement('p');
    title.textContent = step.title;
    text.textContent = step.text;
    item.append(title, text);
    // Las escenas solo se releen si ya se vieron.
    if (step.scene && flags[`scene_${step.scene}`]) item.append(chronicleScene(step.scene));
    return item;
  }));
  return [...nodes, heading, list, ...(state.chapter >= 2 ? chronicleChapterTwo() : []), ...(state.chapter >= 3 ? chronicleChapterThree() : []), ...(state.chapter >= 4 ? chronicleChapterFour() : []), ...(state.chapter >= 5 ? chronicleChapterFive() : [])];
}
function chronicleChapterTwo() {
  const heading = document.createElement('h3');
  heading.textContent = 'Capítulo II · La ley de los cuatro clanes';
  const list = document.createElement('ol');
  const steps = [
    [true, 'La expedición cruza', 'Sin refuerzos humanos, con quienes sobrevivieron.', 'clanArrival'],
    [state.flags.gateTaken, 'Cae la Puerta de Adentro', 'El primer castillo de los clanes. Dentro dicen haber visto pasar carros cerrados.', 'gate1'],
    [state.clan?.incident, 'La primera orden', state.clan?.incident === 'stay' ? 'Mara se quedó hasta el final, y lo que sintió la asusta.' : 'Mara apartó la mirada, pero sabe lo que sintió.'],
    [state.clan?.orders?.[2], 'El desafío', state.clan?.orders?.[2] === 'punish' ? 'Mara respondió con un castigo delante de todos.' : 'Mara lo resolvió sin castigar.'],
    [state.clan?.orders?.[3], 'Dos clanes', state.clan?.orders?.[3] === 'punish' ? 'Mara zanjó la pelea castigando.' : 'Mara zanjó la pelea sin castigar.'],
    [state.flags.corralsTaken, 'Caen los Corrales', 'Alguien compró aquí monturas para un viaje muy largo.', 'corrals'],
    [state.flags.forgeTaken, 'Cae la Forja', 'Allí se forjaron grilletes finos, para manos élficas.', 'forge'],
    [state.flags.corralsTaken && state.flags.forgeTaken, 'Se abre el puente', 'El Consejo de los clanes ya no puede ignorarla.', 'bridgeOpen'],
    [state.flags.chiefBeaten, 'La Jefa de los Corrales', 'Salió a buscarla a campo abierto y tuvo que retirarse a su castillo.', 'chief'],
    [state.flags.councilTaken, 'Cae la Fortaleza del Consejo', 'El cuarto castillo. No queda ningún clan que no la haya visto vencer.', 'council'],
    [state.clan?.title, 'Señora de clan', 'Los clanes la reconocen como gran guerrera y responden ante ella.', 'recognition'],
    [state.clan?.title, 'El brujo', 'El consejero está cautivo con los elfos en otro enclave.', 'revelation'],
    [state.clan?.title, 'Esa noche', 'Lo que sintió al dar la orden, y el miedo a contarlo.', 'monologue']
  ];
  list.append(...steps.filter(([done]) => done).map(([, name, text, scene]) => {
    const item = document.createElement('li'), title = document.createElement('b'), copy = document.createElement('p');
    title.textContent = name;
    copy.textContent = text;
    item.append(title, copy);
    if (scene && state.flags[`scene_${scene}`]) item.append(chronicleScene(scene));
    return item;
  }));
  return [heading, list];
}
function renderChronicle() {
  const body = document.querySelector('#chronicle-body');
  body.replaceChildren(...(chronicleTab === 'world' ? chronicleSections(CHRONICLE_WORLD)
    : chronicleTab === 'mara' ? chronicleSections(CHRONICLE_MARA) : chronicleRoad()));
  if (chronicleTab === 'mara') {
    const face = portraitImg('Mara');
    face.classList.add('chronicle-portrait');
    body.prepend(face);
  }
  body.scrollTop = 0;
  for (const button of document.querySelectorAll('[data-chronicle]')) button.setAttribute('aria-pressed', String(button.dataset.chronicle === chronicleTab));
}
function openChronicle() {
  if (!state.campaignStarted) return;
  renderChronicle();
  const dialog = document.querySelector('#chronicle-dialog');
  if (!dialog.open) dialog.showModal();
}
document.querySelector('#open-chronicle').addEventListener('click', openChronicle);
for (const button of document.querySelectorAll('[data-chronicle]')) button.addEventListener('click', () => { chronicleTab = button.dataset.chronicle; renderChronicle(); });
// Con la crónica abierta, las teclas no deben dar órdenes al juego de detrás.
document.querySelector('#chronicle-dialog').addEventListener('keydown', event => event.stopPropagation());
document.addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'j' || event.ctrlKey || event.metaKey || event.altKey) return;
  if (document.querySelector('dialog[open], .modal-backdrop:not([hidden])')) return;
  openChronicle();
});
