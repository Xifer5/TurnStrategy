// Crónica: la historia del mundo, quién es Mara y lo que ha vivido hasta hoy.
// Solo cuenta lo que los personajes saben en este momento de la campaña.
const CHRONICLE_WORLD = [
  ['El continente', [
    'Es inmenso. Lo que conoce la Vieja Alianza no es todo lo que está habitado: las distancias son tan grandes que hay regiones apenas exploradas y versiones que se contradicen sobre lo que ocurrió hace siglos.',
    'Una crónica oficial, un recuerdo de familia y una inscripción antigua pueden contar tres cosas distintas. La Alianza no necesita mentir para equivocarse: le basta con conservar la mitad.']],
  ['La edad de los pueblos', [
    'Lo más antiguo de lo que se guarda memoria es un reino élfico en una costa lejana. Ya existía antes de que existieran los enanos.',
    'Después vinieron los enanos, y mucho después los humanos, que llegaron primero a la región donde hoy está el reino de la costa. Nadie ha establecido de dónde venían.']],
  ['Los cuatro reinos humanos', [
    'El reino de la costa es el más antiguo y el más grande de los cuatro.',
    'El segundo se reconoce por su fe: es un reino muy religioso.',
    'El tercero es un reino de mercaderes.',
    'El cuarto es el más joven, de tierras mediterráneas, y el más cercano a elfos y enanos. Es el reino de Mara.',
    'Los cuatro pelearon juntos en la última gran guerra. Desde entonces comercian, se vigilan y se miran por encima del hombro. Los otros tres monarcas son abiertamente ambiciosos.']],
  ['Los tres reinos élficos', [
    'Dos están en los bosques. El tercero, el de la costa lejana, es el más antiguo que existe.',
    'Que un pueblo sea antiguo no quiere decir que sus fronteras, sus casas o sus leyes hayan seguido iguales, ni que todos los elfos piensen lo mismo. Un elfo que vive en una ciudad humana no responde necesariamente ante ningún rey élfico.']],
  ['Los enanos', [
    'Tienen dos grandes reinos, uno en cada una de las dos cordilleras del continente.',
    'Además hay pueblos enanos al pie de casi todas las montañas. Muchos viven en tierras humanas y no pertenecen a ninguno de los dos reinos.']],
  ['Los reinos orcos', [
    'La Alianza da por seguros dos, aunque podría haber más. En ellos conviven orcos, trolls, ogros, goblins, trasgos y criaturas afines: «reino orco» nombra un gobierno, no una sola especie.',
    'Se separaron en la Tercera Gran Guerra. Uno conserva la fe en los dioses. El otro es el de los sacrílegos, mucho más lejano; se dice que son más salvajes, pero nadie que lo diga ha vivido entre ellos.']],
  ['La Tercera Gran Guerra', [
    'Los demonios utilizaron a los orcos como mano de obra. La herida partió en dos su reino.',
    'De las dos grandes guerras anteriores apenas queda nada que se pueda afirmar.']],
  ['La Cuarta Gran Guerra', [
    'Hace unos doscientos años los no muertos avanzaban sin que ningún reino, por sí solo, pudiera detenerlos.',
    'Nueve reinos se unieron —cuatro humanos, tres élficos y dos enanos— y los derrotaron. De aquella coalición viene el nombre de Vieja Alianza.',
    'La Alianza está convencida de que no quedó ninguno.']],
  ['Los demonios', [
    'Se les atribuye un reino bajo tierra, en las cavernas. Desde la Tercera Gran Guerra nadie dice haber visto uno: todo lo que se sabe está escrito en libros viejos, y los libros no prometen ser exactos.']],
  ['Doscientos años de paz', [
    'Las generaciones humanas que viven hoy no han conocido una gran guerra. Han crecido dando por hecho que el grano llega, que los pasos están abiertos y que una amenaza entre reyes se arregla antes de que muera alguien.']],
  ['El reino mediterráneo', [
    'Fue el más pobre y desordenado de los cuatro reinos humanos. En dos siglos ha crecido en tierras, en gente y en dinero.',
    'Es puerta de entrada y salida del continente: el único lugar donde se encuentran juntos, a diario, los alimentos, las especias, las armas y las herramientas de humanos, elfos y enanos.',
    'Los reinos vecinos se burlaban de él. Ahora dependen de sus rutas y sus talleres, y eso les gusta menos.']],
  ['Vivir juntos', [
    'Humanos, elfos y enanos comparten sus poblaciones desde antes de la Cuarta Gran Guerra. Enseñan, comercian y ejercen sus oficios unos al lado de otros.',
    'Las personas de ascendencia mixta pueden vivir aquí. En los demás reinos, humanos, élficos o enanos, se las mira mal. Que aquí puedan quedarse no quiere decir que todas las familias las reciban igual.',
    'Ha crecido más deprisa que su capacidad de poner orden: hay peleas callejeras, robos y prostitución como en ningún otro reino, y también templos de tradiciones que en otra parte no tolerarían compartir calle.']],
  ['El rey', [
    'Es el más tranquilo de los cuatro monarcas humanos. Heredó la amistad con los aliados y la ha cuidado.',
    'Es el único de los cuatro que tiene en su corte a un elfo y a un enano.']],
  ['El consejo', [
    'Siete personas. Guerra, Legislación, Religiones, Población y la Mano Derecha del rey son humanos. La Moneda la lleva un enano.',
    'La séptima silla es la Consejería de Honor, que ocupa un elfo. Aconseja, pero no vota ni manda.']],
  ['La Mano Izquierda', [
    'Así llama el rey a su consejero elfo. Lleva más de doscientos años junto a los reyes de esta casa: es el único rostro del consejo que no ha cambiado.',
    'Pidió él mismo no tener ningún poder. No firma órdenes ni puede sustituir al rey; sus palabras pesan solo lo que quieran los demás.']],
  ['Los hijos del rey', [
    'Dos hijas y un hijo. La mayor tiene once años y cumple doce en pocos días. El niño tiene tres y en la corte lo llaman el príncipe.',
    'En este reino se puede gobernar a partir de los trece. Ninguno llega.']],
  ['La sucesión', [
    'La ley habla del heredero y del primogénito sin decir qué pasa cuando la primera en nacer es mujer y después nace un varón. La costumbre casi siempre ha preferido a los hombres.',
    'Solo constan dos reinas que gobernaran reinos humanos. Una, viuda de un rey caído en batalla, tomó el mando y lo hizo tan bien que su consejo la sostuvo casi treinta años. La otra era hija única, y su familia entera la apoyó porque temía que un extraño en el trono los aniquilara.',
    'Quien defiende a la hija mayor cita a las dos. Quien defiende al príncipe responde que ninguna tenía un hermano.']]
];
// Lo que está pasando cambia según lo que se sabe.
function chronicleWorldNow() {
  const sections = [];
  if (!state.flags.curseKnown) sections.push(['Lo que está pasando', [
    'El rey ha caído y la corte cree que lo han envenenado. Sanadores y magos lo sostienen en una estasis que no durará mucho, y mientras tanto gobierna el consejo.',
    'Si muere, nadie podrá coronarse sin que otro lo discuta. De esa disputa puede salir una guerra civil, y de ella una que arrastre a los demás reinos.',
    'Cualquiera de los otros tres monarcas tiene motivos para alegrarse. Eso no convierte a ninguno en culpable.']]);
  else sections.push(['Lo que está pasando', [
    'No era un veneno: el rey ha sido maldecido. La estasis no lo cura, solo detiene la caída mientras haya sanadores capaces de sostenerla.',
    'Para curarlo hacen falta tres reliquias. Dos se guardan en los reinos de los elfos. De la tercera, la Mano Izquierda no sabe nada.',
    'No se sabe quién lo maldijo. Los antídotos, las acusaciones y las sospechas levantadas sobre un veneno hay que volver a mirarlos desde el principio.']]);
  if (state.chapter >= 2) sections.push(['Los cuatro clanes', [
    'Al otro lado del paso, cuatro clanes del reino creyente gobiernan cada uno su fortaleza: la Puerta de Adentro, los Corrales, la Forja y el Consejo.',
    'Entre sus guerreros se respeta a quien sabe castigar. No todos lo disfrutan, pero casi ninguno lo discute en voz alta.',
    'Reconocer a una señora de clan no la convierte en reina de los orcos. La obliga con ellos tanto como a ellos con ella.']]);
  if (state.flags.sorcererBeaten || mainChapter() >= 4) sections.push(['Lo que se prepara en el este orco', [
    'La horda principal no estaba: marchó hacia otro frente. No preparaba nada contra los humanos.',
    'Sus antiguos dioses llevan mucho tiempo sin contestar. Solo un espíritu les habla, y hace cerca de un año les advirtió de una guerra contra un enemigo formidable.',
    'Entre los humanos se cuenta que los orcos descienden de elfos corrompidos. Los orcos aborrecen ese relato. Nadie ha demostrado que sea cierto ni falso.']]);
  if (mainChapter() >= 5) sections.push(['Los guardianes élficos', [
    'Un anillo no habla por todo un pueblo: cada bastión decide a quién cree.',
    'Hydro, alto elfo y mago, sostiene que Mara sirve a los demonios. Que un elfo lo diga no lo vuelve verdad, ni hace falso todo lo que teme.']]);
  if (state.flags.hydroBeaten && mainChapter() >= 6) sections.push(['El nombre que sabía el brujo', [
    `${DEMON_NAME} (nombre provisional) no es un espíritu: es un demonio. La voz que avisó a los orcos y las visiones de Hydro lo dijeron.`,
    'No se sabe si todo lo que anunció es falso, ni qué gana con que cada uno le crea. Los libros de la Alianza sobre los demonios ya no parecen cosa antigua.']]);
  if (state.flags.emberTaken && mainChapter() >= 7) sections.push(['Los dominios demoníacos', [
    'Bajo tierra hay calzadas, fortalezas y un reino entero. Los libros de la Alianza se quedaban cortos.',
    'Quien manda allí lleva cientos de años conspirando y tiene sus planes casi listos. No estaba, ni su ejército. No se sabe adónde han ido.']]);
  if (state.chapter >= 8) sections.push(['La ofensiva', [
    'El rey ha despertado y se ha anunciado a todos. Días después empezaron los ataques: demonios, con algunos orcos y algunos hombres entre los suyos.',
    ...(state.flags.captainDown ? [
      'Tras la Tercera Gran Guerra los demonios quedaron desterrados bajo tierra por magia antigua. En la Cuarta el encierro cedió lo justo para que pudieran influir en pensamientos ajenos, y llevan más de doscientos años preparando su salida.',
      'Las tres reliquias son las piezas del Cetro Sagrado, que los elfos usaban contra las maldiciones. Los demonios lo alteraron, y un general traidor vistió a su rey con un manto que dibujó las runas en su cuerpo. La cura llenó esas runas y rompió los escudos.',
      'La Gran Esmeralda es otro objeto. Orcos y enanos fueron engañados para abrir el camino hasta ella.',
      'El enemigo tiene un rey con siete capitanes. Uno ha muerto. Sus huestes ya marchan por la superficie: no se sabe qué ha caído ni quién sobrevive.'] : [])]]);
  return sections;
}
const CHRONICLE_MARA = [
  ['La huérfana', [
    'Mara quedó huérfana muy pequeña. A los cuatro años, el mago del reino vio en ella un don que nadie le había enseñado y se la llevó a la ciudadela.',
    'De lo que hubo antes habla poco. Todo lo que puede llamar casa empieza con él.']],
  ['El primer maestro', [
    'Él le enseñó a leer, a escribir, los primeros principios de la magia y cómo moverse por los archivos. Es amigo del general y tiene oídos en el consejo, aunque no ocupa ninguna de sus siete sillas.',
    'Es exigente y no sabe decir que está orgulloso. Cuando algo le molesta carraspea, y de pronto aparecen índices por ordenar.']],
  ['La casa del bosque', [
    'Una vez al año la llevaban a casa de un amigo de su maestro, un mago de oficio druídico.',
    'Allí aprendió a hablar con los animales y a preguntarse qué le pasa a una criatura antes de decidir qué hacer con ella.']],
  ['Entre los dos', [
    'La ciudadela le dio método, libros y los años de cada día. El bosque, pocas semanas, y cada una recordada.',
    'Admira más al druida, y lo sabe. También sabe que su primer maestro se ha dado cuenta. Los quiere a los dos y no siempre sabe hacerlo a la vez.']],
  ['Cómo consiguió el encargo', [
    'Cuando cayó el rey se llamó a un puñado de héroes a buscar la cura y a los culpables. Mara no estaba en la lista.',
    'Su maestro habló con el general. El general no cree que una muchacha sin formación de guerra pueda hacer gran cosa; aceptó por amistad, y le dio unos pocos soldados y Cantoalba, el bastión más pobre y apartado.']],
  ['Lo que busca', [
    'Su maestro sospecha un veneno muy antiguo que no sabe reconocer. Quien quizá sí sepa es la Mano Izquierda.',
    'El consejero salió unos días antes del atentado hacia territorio orco, a rescatar a unos elfos secuestrados, y no ha vuelto. Dos torres cierran el camino.',
    'Mara no es guerrera. Ha aceptado porque entiende lo que se rompe si el rey muere, y porque alguien tiene que ir.']]
];
// Lo que Mara va sabiendo de sí misma.
function chronicleMaraNow() {
  const flags = state.flags, sections = [];
  if (state.chapter >= 2) sections.push(['Al otro lado', [
    'Cruzó sin refuerzos humanos. Para seguir adelante tuvo que mandar a gente que no la respetaba, y aprender deprisa qué la hacía obedecer.']]);
  if (flags.scene_monologue || state.chapter >= 3) sections.push(['Lo que descubrió de sí misma', [
    'Recurrió a castigos duros diciéndose que eran necesarios. Después notó que una parte de ella los disfrutaba.',
    'Quiere contárselo a sus dos maestros. Le avergüenza sobre todo pensar en el que le enseñó a escuchar antes de hacer daño.']]);
  if (flags.sorcererBeaten || mainChapter() >= 4) sections.push(['Los que quedaron', [
    'Creyó que sus victorias probaban que todos se habían equivocado con ella. Luego supo que había vencido a quienes eran demasiado viejos o demasiado jóvenes para seguir a la horda.',
    'No es algo que nadie pueda explicarle hasta que deje de doler. Los muertos son reales y la orden de avanzar fue suya.']]);
  if (flags.curseKnown) sections.push(['El encargo cambia', [
    'Fue a buscar a alguien que supiera de venenos y volvió con la prueba de que no lo era. El consejero, que no puede mandarla, le pidió las reliquias.']]);
  const staff = STAFFS[state.study?.staff], family = FAMILY_STUDIES[state.study?.family];
  if (staff || family) sections.push(['En qué se está convirtiendo', [
    ...(family ? [`Ha elegido estudiar la magia ${family.name.toLowerCase()}.`] : []),
    ...(staff ? [`Acepta el ${staff.name.toLowerCase()}. Solo podía llevar uno, y elegirlo no es dejar de querer a quien le ofrecía el otro.`] : [])]]);
  if (mainChapter() >= 5) sections.push(['Acusada', [
    'En tierra élfica la llaman sierva de demonios. Por primera vez no le basta con vencer: tiene que ser creída.']]);
  if (state.flags.hydroBeaten && mainChapter() >= 6) sections.push(['Alguien como ella', [
    'Hydro hizo daño convencido de que era necesario, y había algo de verdad en lo que temía. Mara conoce esa forma de razonar desde dentro.']]);
  if (state.flags.relicTaken && mainChapter() >= 7) sections.push(['Una victoria incompleta', [
    'Esta vez notó que faltaba algo. Decidió aplazarlo porque el rey no podía esperar, y sabe que lo decidió.']]);
  if (state.flags.captainDown && state.chapter === 8 && hordeBranch()) sections.push(['¿A quién ayudó?', [
    'Evitó una guerra y vio desaparecer la esmeralda. Fujur hizo lo que parecía necesario en otro frente. Los dos llegaron a una parte de un plan que no conocían.']]);
  else if (state.flags.captainDown && state.chapter >= 8) sections.push(['Lo que no hizo sola', [
    'Dijo que no creía poder hacerlo, y lo dijo en voz alta. Venció repartiendo el mando. No borra lo anterior.']], ['¿Un peón?', [
    'La victoria fue real. También lo es que ella reunió las piezas y las llevó hasta el cuerpo preparado, y que dejó para más tarde la pregunta sobre la tercera.',
    'Quiso salvar al rey. Teme haber ayudado a condenarlos a todos. Nadie puede contestarle todavía.']]);
  return sections;
}
// Hitos del capítulo I: cuándo se cumplen, qué pasó y, si hubo conversación, su escena.
const CHRONICLE_STEPS = [
  { done: () => true, title: 'Mara recibe Cantoalba', text: 'Deja la ciudadela con un puñado de soldados, un bastión que nadie quería y la advertencia de su maestro: que desconfíe de quien le prometa una respuesta fácil.', scene: 'master' },
  { done: f => f.scene_arrival, title: 'El bastión en ruinas', text: 'Una puerta que no cierra, habitaciones sin techo y un almacén casi vacío. La capitana Elen le enseña lo que aún se puede salvar y lo que se abandonó por falta de todo.', scene: 'arrival' },
  { done: f => f.villageAsked || f.villageHelped, title: 'La Aldea del Vado pide ayuda', text: 'Hay saqueadores en la cantera. La aldea no puede trabajar y Cantoalba no puede levantarse sin su piedra: el problema de unos es el de los dos.', scene: 'village' },
  { done: f => f.bastionReady, title: 'Cantoalba vuelve a levantarse', text: 'Las primeras obras devuelven algo de orden. Por primera vez la tropa mira a Mara como a alguien que puede cumplir lo que dice.' },
  { done: f => f.villageHelped, title: 'La cantera vuelve a trabajar', text: 'Vuelven a sonar los picos. La aldea no olvidará quién la ayudó cuando tenía poco que ofrecerle a cambio.' },
  { done: f => f.trailFound, title: 'El rastro del consejero', text: 'Una nota de su mano confirma que siguió hacia el paso tras los elfos secuestrados. No dice dónde están, ni si él sigue libre.', scene: 'trail' },
  { done: f => f.towerOneTaken, title: 'Cae la torre de la entrada', text: 'Es su primera batalla ganada contra una fortificación. El paso sigue cerrado mientras resista la segunda torre.', scene: 'towerOne' },
  { done: f => f.towerTwoTaken, title: 'El paso está abierto', text: 'Ningún ejército humano quiere entrar detrás de ella. Una guarnición se queda en Cantoalba y Mara cruza con quienes han sobrevivido.', scene: 'towerTwo' }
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
function chronicleIndex(nodes) {
  const index = document.createElement('nav');
  index.className = 'chronicle-index';
  index.setAttribute('aria-label', 'Apartados');
  index.append(...nodes.filter(node => node.tagName === 'H3').map(heading => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = heading.textContent;
    button.addEventListener('click', () => heading.scrollIntoView({ block: 'start' }));
    return button;
  }));
  return [index, ...nodes];
}
function chronicleScene(id) {
  const details = document.createElement('details'), summary = document.createElement('summary');
  summary.textContent = `Volver a leer: ${SCENES[id].title}`;
  details.append(summary, ...SCENES[id].lines.map(([who, text]) => {
    const p = document.createElement('p'), name = document.createElement('b');
    name.textContent = who ? `${who}: ` : '';
    p.append(name, document.createTextNode(text));
    return p;
  }));
  return details;
}
// Retrato de alguien que no habla, junto al momento de la crónica que lo revela.
function chronicleFace(name) {
  const face = portraitImg(name);
  face.classList.add('chronicle-portrait');
  face.alt = name;
  return face;
}
function chronicleRoad() {
  const flags = state.flags;
  const army = armyUnits().filter(unit => maraArmy()[unit.id] > 0).map(unit => `${maraArmy()[unit.id]} ${unit.name.toLowerCase()}`).join(', ');
  const nodes = chronicleSections([['Hoy', [
    `Día ${state.day}. Mara es de nivel ${state.heroStats.level} y la acompañan: ${army || 'nadie'}.`,
    `Lo siguiente: ${hordeChapter() ? (hordeGoals().find(goal => !goal.done)?.next || 'seguir la marcha.') : state.chapter === 8 ? (chapterEightGoals().find(goal => !goal.done)?.next || 'nada escrito todavía: aquí termina el Libro I.') : state.chapter === 7 ? (chapterSevenGoals().find(goal => !goal.done)?.next || 'volver con las reliquias ante el rey.') : state.chapter === 6 ? (chapterSixGoals().find(goal => !goal.done)?.next || 'bajar a por la tercera reliquia.') : state.chapter === 5 ? (chapterFiveGoals().find(goal => !goal.done)?.next || 'seguir a Hydro.') : state.chapter === 4 ? (chapterFourGoals().find(goal => !goal.done)?.next || 'los reinos élficos (capítulo V, en preparación).') : state.chapter === 3 ? (chapterThreeGoals().find(goal => !goal.done)?.next || 'los dos caminos siguen en preparación.') : state.chapter === 2 ? (chapterTwoGoals().find(goal => !goal.done)?.next || 'seguir el camino del brujo (capítulo III, en preparación).')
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
  if (hordeChapter()) return [...nodes, heading, list, ...chronicleChapterTwo(), ...chronicleChapterThree(), ...chronicleHorde()];
  return [...nodes, heading, list, ...(state.chapter >= 2 ? chronicleChapterTwo() : []), ...(state.chapter >= 3 ? chronicleChapterThree() : []), ...(mainChapter() >= 4 ? chronicleChapterFour() : []), ...(hordeBranch() && state.chapter >= 8 ? chronicleHorde() : []), ...(mainChapter() >= 5 ? chronicleChapterFive() : []), ...(mainChapter() >= 6 ? chronicleChapterSix() : []), ...(mainChapter() >= 7 ? chronicleChapterSeven() : []), ...(state.chapter >= 8 ? chronicleChapterEight() : [])];
}
function chronicleChapterTwo() {
  const heading = document.createElement('h3');
  heading.textContent = 'Capítulo II · La ley de los cuatro clanes';
  const list = document.createElement('ol');
  const steps = [
    [true, 'La expedición cruza', 'Detrás queda Cantoalba; delante, un país que Mara solo conoce por libros. No hay dónde reponer una sola baja hasta tomar una fortaleza.', 'clanArrival'],
    [state.flags.gateTaken, 'Cae la Puerta de Adentro', 'El primer castillo de los clanes. Ahora puede reclutar orcos, trolls y ogros, que la siguen por paga y miedo, no por respeto. Dentro dicen haber visto pasar carros cerrados.', 'gate1'],
    [state.clan?.incident, 'La primera orden', state.clan?.incident === 'stay' ? 'Dio la orden de castigar y se quedó hasta el final. Lo que sintió la asusta: no era solo alivio por haber recuperado el orden.' : 'Dio la orden de castigar y apartó la mirada antes del final. Apartarla no cambia lo que sintió.'],
    [state.clan?.orders?.[2], 'El desafío', state.clan?.orders?.[2] === 'punish' ? 'Alguien la puso a prueba delante de la tropa. Respondió con un castigo a la vista de todos, y la miraron de otra manera.' : 'Alguien la puso a prueba delante de la tropa. Buscó una salida sin castigo, sabiendo que algunos lo llamarían debilidad.'],
    [state.clan?.orders?.[3], 'Dos clanes', state.clan?.orders?.[3] === 'punish' ? 'Reclutas de clanes distintos llegaron a las manos. Zanjó la pelea castigando.' : 'Reclutas de clanes distintos llegaron a las manos. Zanjó la pelea sin castigar a nadie.'],
    [state.flags.corralsTaken, 'Caen los Corrales', 'El clan de las monturas pierde su fortaleza. Sus cuentas dicen que alguien compró aquí bestias de carga para un viaje muy largo.', 'corrals'],
    [state.flags.forgeTaken, 'Cae la Forja', 'En los talleres quedan los moldes: se forjaron grilletes finos, a la medida de manos élficas. Los cautivos estuvieron cerca.', 'forge'],
    [state.flags.corralsTaken && state.flags.forgeTaken, 'Se abre el puente', 'Con dos fortalezas suyas, el camino al corazón de los clanes queda libre y el Consejo ya no puede fingir que es un problema de otros.', 'bridgeOpen'],
    [state.flags.chiefBeaten, 'La Jefa de los Corrales', 'No esperó al asedio: salió a buscarla a campo abierto, perdió y tuvo que encerrarse tras sus propios muros.', 'chief'],
    [state.flags.councilTaken, 'Cae la Fortaleza del Consejo', 'La fortaleza donde se sellan los pactos. No queda ningún clan que no la haya visto vencer.', 'council'],
    [state.clan?.title, 'Señora de clan', 'La nombran señora de clan y la llaman gran guerrera. La tropa la obedece sin mirar al de al lado, y ella quiere creer que eso lo explica todo.', 'recognition'],
    [state.clan?.title, 'El brujo', 'El consejero llegó buscando a los elfos, no pudo contra la horda y acabó preso. Un brujo se los llevó a todos.', 'revelation'],
    [state.clan?.title, 'Esa noche', 'A solas, repasa la orden que dio y lo que sintió al oír el grito. No sabe cómo va a contárselo al hombre que le enseñó a escuchar.', 'monologue']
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
  body.replaceChildren(...(chronicleTab === 'world' ? chronicleIndex(chronicleSections([...chronicleWorldNow(), ...CHRONICLE_WORLD]))
    : chronicleTab === 'mara' ? chronicleSections([...CHRONICLE_MARA, ...chronicleMaraNow()]) : chronicleRoad()));
  if (chronicleTab === 'mara') {
    const face = portraitImg('Mara');
    face.classList.add('chronicle-portrait');
    body.prepend(face);
  }
  body.scrollTop = 0;
  for (const button of document.querySelectorAll('[data-chronicle]')) button.setAttribute('aria-pressed', String(button.dataset.chronicle === chronicleTab));
}
function openChronicle() {
  if (state.chapter === 0) { notify('La crónica es de la campaña: en una escaramuza no hay historia.'); return; }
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
