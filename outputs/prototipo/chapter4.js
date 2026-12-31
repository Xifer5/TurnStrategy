// Capítulo IV: la ciudadela, el examen del rey, los maestros, los estudios, el bastón y la partida.
const MASTER_PLACES = { druid: '5,3', mage: '29,2' };
const VISIT_DAYS = 3;
const CITADEL = '19,8';
const capitalPlaces = () => ({
  [CITADEL]: { name: 'Ciudadela real', type: 'castle', description: 'El castillo del rey. Aquí reclutas y mejoras tus tropas.', art: 'art/humanos/royalKeep.webp' },
  '15,11': { name: 'Mercado de la plaza', type: 'market', description: 'Puestos de madera, piedra y esencia.', art: 'art/mapa/puesto.webp' },
  '19,11': { name: 'Manantial de la plaza', type: 'spring', description: 'Agua que sube desde muy abajo. Devuelve la magia una vez al día.', art: 'art/mapa/manantial.webp' },
  '16,10': { name: 'Guardia de la escalera', type: 'guardpost', description: 'Conoce cada puerta de la ciudadela.', art: 'art/mapa/guardia-1.webp' },
  '18,10': { name: 'Guardia de la puerta', type: 'guardpost', description: 'Lleva el turno desde antes del atentado.', art: 'art/mapa/guardia-2.webp' },
  '14,10': { name: 'Casa del panadero', type: 'house', description: 'Huele a pan desde la calle.', art: 'art/mapa/casa-1.webp', says: 'Desde que el rey duerme se compra menos pan y se habla más bajo. Llévate uno, hija.' },
  '21,8': { name: 'Casa de la costurera', type: 'house', description: 'Hay telas negras a medio coser.', art: 'art/mapa/casa-4.webp', says: 'Me han pedido luto por adelantado. No pienso entregarlo.' },
  '15,8': { name: 'Casa del viejo soldado', type: 'house', description: 'Un escudo abollado cuelga de la puerta.', art: 'art/mapa/casa-3.webp', says: 'Si vas a tierras élficas, no enseñes el acero antes de saludar.' },
  '19,12': { name: 'Casa de las aguadoras', type: 'house', description: 'Cántaros en fila junto a la puerta.', art: 'art/mapa/casa-2.webp', says: 'La fuente de la plaza nunca se ha secado. Los magos beben de ella antes de un examen.' }
});
const GUARD_PLACES = [['17,7', 'La cámara del rey'], [CITADEL, 'La ciudadela, para reclutar'], ['17,12', 'El archivo'], ['15,11', 'El mercado'], ['19,11', 'El manantial'], [MASTER_PLACES.druid, 'El claro del druida'], [MASTER_PLACES.mage, 'La torre del mago'], ['31,9', 'El camino élfico']];
function showWay(at, name) {
  const [x, y] = at.split(',').map(Number);
  closeChamber();
  state.revealed.add(at);
  state.selected = { x, y };
  centerMapAt(x, y); renderMap(); selectPanel('map', 'location-card'); saveGame(true);
  notify(`«${name}: allí, donde te señalo». Queda marcado en el mapa.`);
}
function openGuard() {
  dialogOf('¿Buscas algo, Mara?', ...GUARD_PLACES.map(([at, name]) => choiceButton(`${name} →`, 'choice-again', () => showWay(at, name))), choiceButton('No, gracias', 'sheet-main', closeChamber));
}
function knockDoor() {
  const house = locations[key(state.hero.x, state.hero.y)];
  dialogOf(house.name, el('p', '', `«${house.says}»`), choiceButton('Seguir', 'sheet-main', closeChamber));
}
function drinkSpring() {
  if (state.clan.four.spring === state.day) return;
  state.clan.four.spring = state.day;
  state.heroMagic = maxMagic();
  renderMap(); saveGame(true);
  notify('El agua está helada. Mara recupera toda su magia.');
}
const GOLD_CARRIED = 1500;

function chapterFourMap() {
  const w = 34, h = 20, terrain = drawnTerrain(DRAWN_ROWS[4]);
  const places = {
    '17,7': { name: 'Cámara del rey', type: 'chamber', description: 'El rey sigue en estasis. Los sanadores llevan turnos sin relevo.' },
    '17,12': { name: 'Archivo', type: 'archive', description: 'Inventarios y crónicas. Puede que digan algo de las reliquias.' },
    [MASTER_PLACES.druid]: { name: 'Claro del druida', type: 'glade', description: 'Tu maestro del bosque.' },
    [MASTER_PLACES.mage]: { name: 'Torre del mago', type: 'spire', description: 'Tu maestro del reino.' },
    ...capitalPlaces(),
    '31,9': { name: 'Camino élfico', type: 'closed', description: 'Lleva a los reinos élficos. Para partir hacen falta el anillo y un bastón.' }
  };
  return { w, h, locations: places, terrain };
}

Object.assign(SCENES, {
  c4Arrive: { title: 'El regreso', lines: [
    ['', 'La ciudadela sigue en pie, pero habla en voz baja. Han pasado muchas semanas y las conversaciones se cortan al paso de un desconocido.'],
    ['', 'En la escalera de la cámara real hay tres niños. La mayor tiene once años y sujeta la mano del pequeño, de tres, para que no empuje la puerta.'],
    ['', 'Su padre no ha muerto, así que ninguno puede ocupar su sitio. Gobierna el consejo, y cada consejero parece tener ya una opinión sobre quién debería venir después.'],
    ['', 'Al final del corredor, su maestro. Está más delgado. Carraspea dos veces antes de poder decir nada.'],
    ['El maestro mago', 'Llegas tarde. Tengo tres estanterías sin ordenar desde que te fuiste.'],
    ['Mara', 'Yo también me alegro de verle, maestro.'],
    ['', 'Él la abraza. No lo hacía desde que ella era niña.'],
    ['Consejero', 'Llévame a su cámara.']
  ] },
  c4Curse: { title: 'Un diagnóstico distinto', lines: [
    ['', 'El consejero conoce al rey desde que nació, y antes conoció a su padre. Se queda mucho rato de pie junto a la cama antes de tocarlo.'],
    ['Consejero', 'Habéis tratado de encontrar una sustancia. Habéis buscado su rastro, su origen, aquello que pudiera neutralizarla.'],
    ['Mara', 'Mi maestro temía que fuera un veneno antiguo.'],
    ['Consejero', 'Fue una sospecha razonable. Pero esto no es un veneno.'],
    ['', 'Pasa la mano sobre el pecho del rey sin rozarlo. Bajo la piel asoman unas marcas oscuras que un momento antes no estaban, y vuelven a hundirse.'],
    ['Mara', 'Entonces, ¿qué le han hecho?'],
    ['Consejero', 'Lo han maldecido.'],
    ['El maestro mago', 'Llevamos meses dándole antídotos.'],
    ['Consejero', 'Y sosteniéndolo en estasis. Eso es lo único que lo ha mantenido vivo. No os reprochéis lo primero sin agradeceros lo segundo.'],
    ['Mara', '¿Y cuánto puede durar así?'],
    ['El maestro mago', 'Los sanadores se turnan. La semana pasada uno cayó al suelo en mitad de su turno. Cada vez aguantamos menos.'],
    ['Consejero', 'La estasis no cura: detiene la caída mientras haya quien la sostenga. Cuando no lo haya, la maldición seguirá donde la dejó.'],
    ['', 'Si el rey muere, hay una hija mayor, un hijo varón y una ley que no dice con claridad cuál va primero. Nadie en la cámara necesita oírlo.']
  ] },
  c4Relics: { title: 'Lo que el consejero pide', lines: [
    ['Consejero', 'Dejadnos solos, por favor. A Mara, no.'],
    ['', 'Se sienta. Por primera vez desde el santuario del brujo, parece cansado.'],
    ['Consejero', 'Para curarlo harán falta tres reliquias. Con ellas reunidas se puede conjurar contra la maldición; sin ellas, solo acompañarlo.'],
    ['Consejero', 'Las tres son un solo objeto: el Cetro Sagrado. Mi pueblo lo usaba para sanar maldiciones. Llévate esta copia del cántico, tal como yo lo oí cantar.'],
    ['Consejero', 'Dos están en los reinos de mi pueblo. De la tercera no sé nada, y no voy a fingir que sí.'],
    ['Mara', '¿Irá usted a buscarlas?'],
    ['Consejero', 'No puedo dejarlo. Si la maldición cambia, alguien tiene que reconocerlo, y aquí solo yo sé qué está mirando.'],
    ['Consejero', 'Hace más de doscientos años pedí servir a esta casa sin poder ninguno. No voto, no firmo, no doy órdenes. Nunca me había pesado tanto.'],
    ['Consejero', 'No puedo mandarte. Te lo pido.']
  ] },
  c4Ring: { title: 'El anillo', lines: [
    ['', 'El consejero se quita el anillo. Le cuesta: la marca que deja en el dedo es muy vieja.'],
    ['Consejero', 'Hay un bastión que te reconocerá como aliada cuando lo vea. No te prometo que te crean, ni que te entreguen nada.'],
    ['Mara', '¿Solo un bastión?'],
    ['Consejero', 'No puedo prometerte más. Mi pueblo no es una sola voz.'],
    ['Consejero', 'Me sacaste de una jaula cuando venías a buscarme para otra cosa. Ahora te pido otra cosa más. No creas que no lo sé.'],
    ['Mara', 'Cuide de él.'],
    ['Consejero', 'Cuida tú de volver. No solo con las reliquias.']
  ] },
  c4Archive: { title: 'El archivo', lines: [
    ['Archivista', 'Dos de esos objetos figuran en inventarios élficos antiguos. El tercero no aparece en ninguno.'],
    ['Archivista', 'Y los elfos no abren sus puertas a un humano sin una razón que puedan comprobar.']
  ] },
  c4Home: { title: 'La capitana Elen', lines: [
    ['Capitana Elen', 'La compañía de Cantoalba llegó antes que tú. Volviste con menos ruido del que esperaba.'],
    ['Mara', 'He vuelto distinta. Todavía no sé cómo.'],
    ['Capitana Elen', 'Cuando vayas a marcharte, tendrás a quien llevar.']
  ] }
});
itemCatalog.left_hand_ring = { name: 'Anillo de la Mano Izquierda', slot: 'leftRing', icon: '💍', description: 'Credencial ante un bastión élfico. +1 Sabiduría', bonuses: { knowledge: 1 } };

// --- El examen: tres cosas que mirar. No se puede fallar. ---
const EXAM_CLUES = [
  { id: 'pulse', title: 'El pulso de la estasis', text: 'Entre un latido y el siguiente caben diez de los de Mara. El consejero escucha un rato largo. «Los vuestros han hecho bien su trabajo: lo sostienen. Pero el hueco entre latidos no es igual que ayer, ¿verdad?». Un sanador asiente sin abrir los ojos.' },
  { id: 'hands', title: 'Las manos del rey', text: 'Ni manchas ni quemaduras. En la derecha queda la señal del sello real, que le quitaron para que el consejo no tuviera que decidir quién lo guarda. Nada que haya entrado por la piel o por la boca ha dejado rastro.' },
  { id: 'notes', title: 'Las notas de los sanadores', text: 'Cada antídoto está anotado con fecha y firma. Ninguno hizo nada, ni para bien ni para mal. En el margen, con la letra de tu maestro: «¿Y si no es un veneno?». Está tachado.' }
];

// --- Los maestros: recuerdos, preguntas y, si Mara quiere, lo que le pasa. ---
const MASTERS = {
  druid: {
    name: 'El druida', scene: 'Claro del druida',
    memory: [
      ['', 'La casa del bosque huele igual que cada verano: humo, corteza y algo que se está secando en las vigas. Aquí Mara solo venía una vez al año. Se pasaba los otros meses esperándolo.'],
      ['', 'Un zorro cojo levanta la cabeza desde el umbral, la reconoce y se queja de que ha tardado mucho.'],
      ['El druida', 'Lleva toda la primavera preguntando por ti. Le dije que tenías cosas de gente.'],
      ['Mara', 'Había algo que quería contarte desde antes de volver. Ahora que estoy aquí, preferiría hablar de cualquier otra cosa.'],
      ['El druida', 'Entonces empieza por eso.']
    ],
    topics: [
      ['first', 'Recordar el primer verano', [
        ['Mara', 'Tenía siete años y quise que un mirlo dejara de cantar. Le grité.'],
        ['El druida', 'Y él te contestó. Te asustaste tanto que lloraste hasta la cena.'],
        ['Mara', 'Me dijo que yo estaba debajo de su nido.'],
        ['El druida', 'Nadie te había enseñado todavía que una criatura que hace ruido suele estar diciendo algo. Ese verano no te enseñé ni un solo conjuro. Solo a callarte.']
      ]],
      ['other', 'Preguntar por tu primer maestro', [
        ['El druida', 'Me escribió cuando te marchaste. Cuatro páginas, y tres eran sobre si habrías llevado ropa de abrigo.'],
        ['Mara', 'A mí me dijo que volviera con los calderos limpios.'],
        ['El druida', 'Contigo no sabe decirlo. Yo te veo un mes al año y soy el que cuenta historias. Él te ha visto tener fiebre. No confundas lo que se echa de menos con lo que se debe.']
      ]],
      ['king', 'Preguntar qué piensa de la maldición', [
        ['El druida', 'Los animales de la ciudadela llevan semanas lejos del ala del rey. Los pájaros no anidan en esa cornisa.'],
        ['Mara', '¿Desde cuándo?'],
        ['El druida', 'Desde antes de que cayera enfermo, o eso dicen las palomas. No son buenas con las fechas. No sé qué significa, y no voy a inventarlo.']
      ]]
    ],
    replies: {
      all: [['Mara', 'Me dio miedo descubrir que podía gustarme hacer daño. Mandé castigar a uno de los míos, y me gustó. Y luego supe que a quienes vencí eran viejos y muchachos, y ya me había sentido grande.'], ['', 'El druida no responde enseguida. Tampoco aparta la vista. El zorro sí.'], ['El druida', 'Te enseñé a entender a lo que sufre. Que ahora sepas lo que se siente del otro lado no borra eso. Te obliga a elegirlo.'], ['Mara', '¿Y si elijo mal?'], ['El druida', 'No voy a decirte que no importa. Vuelve. Lo hablaremos las veces que haga falta.']],
      part: [['Mara', 'Me dio miedo descubrir que podía gustarme hacer daño.'], ['El druida', 'Te ha costado decirlo. Hay algo más detrás; lo noto en cómo te sientas. Cuando quieras contar el resto, sigo aquí.']],
      none: [['Mara', '¿Cómo ha estado el bosque?'], ['El druida', 'Creciendo sin preguntarnos. Siéntate un rato.'], ['', 'Se quedan callados hasta que oscurece. Él no insiste. Mara casi lo desea.']]
    }
  },
  mage: {
    name: 'El maestro mago', scene: 'Torre del mago',
    memory: [
      ['', 'La torre está como la dejó, salvo por el polvo. Su pupitre sigue junto a la ventana, con la pata calzada con un trozo de pizarra.'],
      ['', 'Aquí aprendió a leer. Aquí la trajo él con cuatro años, huérfana, después de verla encender una vela sin tocarla.'],
      ['El maestro mago', 'Has ido más lejos de lo que yo habría sabido enseñarte. Siéntate. No ahí, ahí hay tinta.']
    ],
    topics: [
      ['first', 'Recordar cómo te encontró', [
        ['Mara', '¿Se acuerda de la vela?'],
        ['El maestro mago', 'Me acuerdo de que mordiste al portero.'],
        ['El maestro mago', 'Yo no sabía cuidar de una niña. Sabía de sellos y de gramática. Te enseñé las letras porque era lo único que se me ocurrió hacer contigo por las noches, cuando no querías dormir.'],
        ['', 'Mara siempre había creído que las lecciones nocturnas eran un castigo.']
      ]],
      ['other', 'Preguntar por el druida', [
        ['El maestro mago', 'Supongo que ya has ido a verlo. O irás. Antes que a ninguna otra parte.'],
        ['Mara', 'He venido aquí.'],
        ['El maestro mago', 'Es mi amigo desde antes de que nacieras, y es mejor que yo en muchas cosas. Eso puedo soportarlo. Lo que me costaba era la cara que ponías al volver del bosque.'],
        ['El maestro mago', 'Te mandaba fregar calderos. No era por los calderos. Fue injusto y lo sabía mientras lo hacía.']
      ]],
      ['general', 'Preguntar qué le costó enviarte', [
        ['El maestro mago', 'El general me debía un favor y una amistad de treinta años. Gasté las dos cosas.'],
        ['Mara', 'Me dio el peor bastión del reino.'],
        ['El maestro mago', 'Y yo le di las gracias. Volví aquí y estuve una hora sentado en tu pupitre, preguntándome si te había abierto un camino o te había mandado a morir por una corazonada mía sobre un veneno. Que además era equivocada.']
      ]]
    ],
    replies: {
      all: [['Mara', 'Vencí a viejos y a muchachos y creí que era una gran guerrera. Y antes descubrí que me gustaba castigar.'], ['', 'El maestro se quita los anteojos y los limpia mucho más tiempo del necesario.'], ['El maestro mago', 'Te envié con muy poco, a un sitio donde nadie iba a decirte que pararas. Esa parte me corresponde a mí. La otra no puedo quitártela.'], ['Mara', '¿Todavía me quiere enseñar?'], ['El maestro mago', 'Qué pregunta más tonta. Te eduqué mejor que eso.']],
      part: [['Mara', 'Las tierras que crucé no tenían a su ejército. Yo creí que las había vencido por buena.'], ['El maestro mago', 'Saberlo ahora duele. No saberlo nunca habría sido peor. Y yo también me equivoqué de cabo a rabo con lo del veneno: tenemos la tarde para estar avergonzados los dos.']],
      none: [['Mara', 'He traído al consejero. Lo demás puede esperar.'], ['El maestro mago', 'Como quieras. La puerta no se cierra. Nunca se ha cerrado bien, además.']]
    }
  }
};
const TELL_OPTIONS = [['all', 'Contarlo todo'], ['part', 'Contar una parte'], ['none', 'Hablar de otra cosa']];

// --- Jornadas: cada visita opcional nueva cuesta una. ---
const chapterFour = () => state.clan.four;
const visited4 = id => chapterFour().visits.includes(id);
const daysLeft = () => VISIT_DAYS - chapterFour().visits.length;
function spendVisit(id) {
  if (visited4(id)) return true;
  if (daysLeft() <= 0) return false;
  chapterFour().visits.push(id);
  return true;
}
function replayScene(id) { state.flags[`scene_${id}`] = false; playScene(id); }

function dialogOf(title, ...nodes) {
  const dialog = document.querySelector('#chamber-dialog');
  document.querySelector('#chamber-title').textContent = title;
  document.querySelector('#chamber-body').replaceChildren(...nodes);
  if (!dialog.open) dialog.showModal();
}
const el = (tag, className, text) => Object.assign(document.createElement(tag), { className: className || '', textContent: text ?? '' });
const choiceButton = (text, className, onclick) => Object.assign(el('button', className, text), { type: 'button', onclick });
const closeChamber = () => document.querySelector('#chamber-dialog').close();

// El consejero no puede ordenar: pide, y Mara puede preguntar antes de contestar.
const QUEST_QUESTIONS = [
  ['¿Por qué yo, y no uno de los héroes del rey?', 'Porque ellos fueron a buscar un culpable o un antídoto, y algunos aún no han vuelto. Tú fuiste a buscar a alguien que supiera más que tú. Para esto hace falta eso.'],
  ['¿Qué son esas reliquias?', 'Cosas anteriores a este reino. Sé en qué tierras se guardan; no quién te dejará tocarlas. Lo que sé de cómo actúan te lo diré cuando las tenga delante, y no antes: a medias sería peligroso.'],
  ['¿Quién le ha hecho esto?', 'No lo sé. Una maldición así no la aprende cualquiera. Tres reyes vecinos ganarían con su muerte, y eso no prueba que haya sido ninguno.'],
  ['¿Y si no llego a tiempo?', 'Entonces habrás hecho el camino y él habrá muerto igual. No voy a decirte que no puede pasar. Tres niños se quedarán sin padre, y el consejo discutirá cuál de ellos manda antes de que lo entierren.']
];
function openPetition(answer = '') {
  const note = el('p', 'choice-answer', answer);
  note.setAttribute('role', 'status');
  const questions = el('div', 'choice-questions');
  questions.append(...QUEST_QUESTIONS.map(([question, reply]) => choiceButton(question, '', () => openPetition(`«${reply}»`))));
  dialogOf('Lo que el consejero pide', el('p', '', '«No puedo mandarte. Te lo pido». El consejero espera. Pregunta lo que necesites antes de contestar.'),
    questions, note,
    choiceButton('Iré a buscar las reliquias', 'sheet-main', acceptQuest),
    choiceButton('Todavía no', 'choice-again', closeChamber));
}
function acceptQuest() {
  if (!state.flags.curseKnown || state.flags.ringGiven) return false;
  giveItem('left_hand_ring');
  state.flags.ringGiven = true;
  closeChamber();
  playScene('c4Ring');
  saveGame(true); renderMap();
  return true;
}

function openChamber() {
  const four = chapterFour();
  if (state.flags.curseKnown) return state.flags.ringGiven ? openStudyChoice() : openPetition();
  const note = el('p', 'choice-answer');
  note.setAttribute('role', 'status');
  const clues = el('div', 'choice-questions');
  clues.append(...EXAM_CLUES.map(clue => choiceButton(`${four.clues.includes(clue.id) ? '✓ ' : ''}${clue.title}`, '', () => {
    if (!four.clues.includes(clue.id)) four.clues.push(clue.id);
    saveGame(true); openChamber();
    document.querySelector('#chamber-body [role="status"]').textContent = clue.text;
  })));
  const ask = choiceButton('Preguntar qué le han hecho', 'sheet-main', () => {
    closeChamber();
    state.flags.curseKnown = true;
    playScene('c4Curse'); playScene('c4Relics');
    saveGame(true); renderMap();
  });
  ask.disabled = four.clues.length < EXAM_CLUES.length;
  dialogOf('El examen', el('p', 'choice-label', `MIRA LAS TRES COSAS · ${four.clues.length}/3`), clues, note, ask,
    choiceButton('Salir', 'choice-again', closeChamber));
}

function openMaster(id, topic = '') {
  const master = MASTERS[id];
  if (!state.flags.curseKnown) return notify('Antes hay que saber qué le pasa al rey.');
  if (!spendVisit(id)) return notify('No quedan jornadas antes de que la estasis flaquee.');
  saveGame(true); renderMap();
  const four = chapterFour(), told = four.told[id];
  four.heard ||= {};
  const heard = four.heard[id] ||= [];
  if (topic && !heard.includes(topic)) heard.push(topic);
  const asked = master.topics.find(([key]) => key === topic);
  const lines = el('div');
  // Tras preguntar algo, se muestra solo esa conversación.
  lines.append(...dialogueLines(asked ? asked[2] : told ? master.replies[told] : master.memory));
  const topics = el('div', 'choice-questions'), options = el('div', 'choice-questions');
  topics.append(...master.topics.map(([key, label]) => choiceButton(`${heard.includes(key) ? '✓ ' : ''}${label}`, '', () => openMaster(id, key))));
  if (!told) options.append(...TELL_OPTIONS.map(([option, label]) => choiceButton(label, '', () => {
    four.told[id] = option;
    saveGame(true); openMaster(id);
  })));
  dialogOf(master.scene, lines, topics,
    ...(told ? [] : [el('p', 'choice-label', 'LO QUE TE PASA · SOLO SI QUIERES'), options]),
    choiceButton(told ? 'Despedirse' : 'Todavía no', 'choice-again', closeChamber));
}

function visitPlace(id, scene) {
  if (!state.flags.curseKnown) return notify('Antes hay que saber qué le pasa al rey.');
  if (!spendVisit(id)) return notify('No quedan jornadas antes de que la estasis flaquee.');
  replayScene(scene);
  saveGame(true); renderMap();
}
const visitLabel = (id, text) => visited4(id) ? `${text} →` : daysLeft() > 0 ? `${text} · 1 jornada` : 'No quedan jornadas';
// --- Estudios y bastón: dos decisiones, y cada una se puede probar antes. ---
const FAMILY_STUDIES = {
  elemental: { name: 'Elemental', spells: ['quake', 'frost', 'bolt', 'fireball', 'chain', 'precision', 'bloodlust', 'stoneskin', 'dispel'], gain: 'Tierra, aire, fuego y agua. Aprendes Rayo, Bola de fuego, Rayo en cadena y seis hechizos más.', lose: 'No aprenderás Sangría, Ceguera ni Alzar caídos.' },
  arcane: { name: 'Arcana', spells: ['drain', 'ward', 'curse', 'blind', 'raise', 'sorrow', 'dispel'], gain: 'Blanca, negra y de sangre. Aprendes Sangría, Ceguera, Alzar caídos y cuatro hechizos más.', lose: 'No aprenderás Temblor, Rayo ni Bola de fuego.' }
};
const DRUID_RECOVERY = 0.3;
const STAFFS = {
  mage: { item: 'mage_staff', name: 'Bastón del mago', master: 'el maestro mago', gain: '+2 de Potencia y +2 de Sabiduría: hechizos más fuertes y más magia.', lose: 'Tus caídos no se recuperarán.' },
  druid: { item: 'druid_staff', name: 'Bastón del druida', master: 'el druida', gain: 'Tras cada combate vuelven 3 de cada 10 caídos. +1 de Defensa.', lose: 'Tus hechizos no crecerán.' }
};
itemCatalog.mage_staff = { name: 'Bastón del mago', slot: 'rightWeapon', icon: '🪄', description: '+2 Potencia, +2 Sabiduría', bonuses: { power: 2, knowledge: 2 } };
itemCatalog.druid_staff = { name: 'Bastón del druida', slot: 'rightWeapon', icon: '🌿', description: '+1 Defensa; tras cada combate vuelven 3 de cada 10 caídos', bonuses: { defense: 1 } };

const practiceTroop = (id, count) => ({ ...humanFactionData.units.find(unit => unit.id === id).battle, kind: id, name: humanFactionData.units.find(unit => unit.id === id).name, count });
function lessonSummary(battle) {
  const [group, id] = battle.lesson.split(':');
  if (group === 'family') return `Así se siente la magia ${FAMILY_STUDIES[id].name.toLowerCase()}. Todavía no has elegido nada.`;
  if (id === 'mage') return 'Con el bastón del mago los hechizos pegan más y duran más noches. Todavía no has elegido nada.';
  const lost = battle.units.filter(unit => unit.side === 'player').reduce((sum, unit) => sum + unit.startCount - unit.count, 0);
  return `Con el bastón del druida volverían en pie cerca de ${Math.floor(lost * DRUID_RECOVERY)} de tus ${lost} caídos. Todavía no has elegido nada.`;
}
// group es 'family' o 'staff'; el bastón y los hechizos son prestados.
function startLesson(group, id) {
  const lent = group === 'family' ? FAMILY_STUDIES[id].spells : [];
  const bonus = group === 'staff' ? itemCatalog[STAFFS[id].item].bonuses : {};
  const schools = { ...state.magicSchools };
  for (const spell of lent) schools[CombatRules.spells[spell].school] = Math.max(1, schools[CombatRules.spells[spell].school]);
  const magic = maxMagic() + 3 * (bonus.knowledge || 0) + 6;
  state.battle = CombatRules.create({
    scenario: 'lesson',
    army: [practiceTroop('spearmen', 20), practiceTroop('archers', 12)],
    enemies: [
      { kind: 'sentinel', name: 'Muñecos de práctica', count: 9, hp: 16, attack: 6, defense: 4, damage: [2, 3], speed: 3 },
      { kind: 'wisp', name: 'Espíritus de práctica', count: 10, hp: 8, attack: 6, defense: 3, damage: [2, 3], speed: 5, shots: 8 }
    ],
    hero: {
      attack: effectiveHeroStat('attack'), defense: effectiveHeroStat('defense') + (bonus.defense || 0),
      magic, power: effectiveHeroStat('power') + (bonus.power || 0), schools, morale: heroMorale(), luck: 0,
      offense: skillRank('offense'), archery: skillRank('archery'), armorer: skillRank('armorer')
    },
    returnPosition: state.hero
  });
  Object.assign(state.battle, { lesson: `${group}:${id}`, lent, magicMax: magic });
  closeChamber();
  showScreen('battle');
  saveGame(true);
}

function chooseFamily(id) {
  if (state.study?.family) return false;
  state.study = { family: id, staff: null };
  for (const spell of FAMILY_STUDIES[id].spells) {
    if (!state.spells.includes(spell)) state.spells.push(spell);
    const school = CombatRules.spells[spell].school;
    state.magicSchools[school] = Math.max(1, state.magicSchools[school]);
  }
  saveGame(true); renderMap();
  return true;
}
function chooseStaff(id) {
  if (!state.study?.family || state.study.staff) return false;
  state.study.staff = id;
  const item = STAFFS[id].item;
  if (state.equipment.rightWeapon) state.inventory.push(state.equipment.rightWeapon);
  state.equipment.rightWeapon = item;
  state.heroMagic = maxMagic();
  saveGame(true); renderMap();
  return true;
}
// Lo que dicen los maestros al entregar el bastón, según lo que Mara les contó.
function staffScene(id) {
  const told = chapterFour().told;
  const mine = id === 'mage'
    ? [['', 'El maestro le tiende un bastón gastado justo donde apoya la mano. El druida ya ha dejado el suyo contra la pared.'],
      ['El maestro mago', 'Era del mío antes que mío. Cuando tenías seis años intentaste usarlo para alcanzar un tarro. Te castigué y luego me reí una hora, sin que me vieras.'],
      ['El maestro mago', 'Úsalo para algo de lo que puedas hablar después.'],
      ['Mara', '¿Y tú?'],
      ['El druida', 'No me has quitado nada. El bosque sigue donde estaba, y yo también. Este verano el zorro volverá a preguntar.'],
      ['', 'El maestro mago carraspea dos veces, no le salen las palabras y le acomoda el cuello de la capa.']]
    : [['', 'El druida le tiende una rama que nadie cortó: la recogió del suelo. El maestro mago sostiene la suya un momento más y luego la baja.'],
      ['El druida', 'No es un arma. Recuerda a quien cae, y a veces lo devuelve.'],
      ['El maestro mago', 'Me habría gustado que fuera el mío.'],
      ['', 'Lo dice sin carraspear. Es la primera vez que Mara le oye pedir algo así de claro.'],
      ['Mara', 'Maestro, yo aprendí a leer en su bastón. Las muescas.'],
      ['El maestro mago', 'Entonces ya lo llevas puesto. Ve. Te seguiré enseñando lo que sepa.']];
  if (told[id] === 'all') mine.push(['Mara', 'Sabe lo que hice y aun así me lo da.'], [id === 'mage' ? 'El maestro mago' : 'El druida', 'Por eso mismo. No te absuelve: te acompaña.']);
  return mine;
}

function choiceCard(title, gain, lose, onTry, onPick) {
  const card = el('div', 'study-card'), buttons = el('div', 'study-actions');
  buttons.append(choiceButton('Probar', '', onTry), choiceButton('Elegir', 'sheet-main', onPick));
  card.append(el('h3', '', title), el('p', '', gain), el('p', 'study-lose', lose), buttons);
  return card;
}
function openStudyChoice() {
  if (!state.flags.ringGiven) return;
  const study = state.study, leave = choiceButton('Cerrar', 'choice-again', closeChamber);
  if (!study?.family) {
    saveGame(true, `${SAVE_KEY}-choice`);
    return dialogOf('Qué magia estudiar', el('p', 'choice-label', 'PRIMERA DECISIÓN · NO SE PUEDE DESHACER'),
      ...Object.entries(FAMILY_STUDIES).map(([id, family]) => choiceCard(family.name, family.gain, family.lose, () => startLesson('family', id), () => {
        if (window.confirm(`¿Estudiar magia ${family.name.toLowerCase()}? ${family.lose} Conservas lo que ya sabes.`)) { chooseFamily(id); openStudyChoice(); }
      })), leave);
  }
  if (!study.staff) {
    return dialogOf('Un solo bastón', el('p', 'choice-label', 'SEGUNDA DECISIÓN · TUS DOS MAESTROS OFRECEN EL SUYO'),
      ...Object.entries(STAFFS).map(([id, staff]) => choiceCard(staff.name, staff.gain, staff.lose, () => startLesson('staff', id), () => {
        if (!window.confirm(`¿Aceptar el ${staff.name.toLowerCase()}? ${staff.lose} No podrás cambiarlo.`)) return;
        chooseStaff(id);
        const lines = el('div');
        lines.append(...dialogueLines(staffScene(id)));
        dialogOf(staff.name, lines, choiceButton('Guardar el bastón', 'sheet-main', closeChamber));
      })), leave);
  }
  dialogOf('Lista para partir', el('p', 'choice-label', `${FAMILY_STUDIES[study.family].name.toUpperCase()} · ${STAFFS[study.staff].name.toUpperCase()}`),
    el('p', '', 'El consejero vela al rey. El camino élfico está abierto, al este de la ciudadela.'), leave);
}

// --- Cantoalba: con quién saldrá Mara. ---
function cantoalbaLevy() {
  return Object.fromEntries(recruitData.filter(unit => state.buildings.has(unit.building)).map(unit => [unit.id, weeklyGrowth(unit) * 2]));
}
// --- La partida ---
const readyToLeave = () => Boolean(state.flags.ringGiven && state.study?.staff);
function openDeparture() {
  if (!readyToLeave()) return;
  const troops = armyGroups().map(unit => `${state.army[unit.id]} ${unit.name.toLowerCase()}`).join(', ') || 'nadie todavía';
  const lines = el('div'), list = el('ul');
  lines.append(...dialogueLines([
    ['Consejero', 'Enseña el anillo antes que la espada.'],
    ['Mara', '¿Y si no me creen?'],
    ['Consejero', 'Entonces tendrás que darles un motivo. Yo no puedo ir contigo.'],
    ['', 'Mara mira una vez hacia la cámara del rey y toma el camino del este.']
  ]));
  list.append(...[
    `Estudios: magia ${FAMILY_STUDIES[state.study.family].name.toLowerCase()}.`,
    `${STAFFS[state.study.staff].name} y el anillo de la Mano Izquierda.`,
    `Hechizos: ${state.spells.map(id => spellInfo(id).name).join(', ')}.`,
    `Ejército: ${troops}.`,
    `Oro: ${state.resources.gold}. Jornadas sin gastar: ${daysLeft()}.`
  ].map(text => el('li', '', text)));
  dialogOf('Fin del capítulo IV', lines, el('p', 'choice-label', 'ESTO CRUZA AL CAPÍTULO V · EL ANILLO Y LA ACUSACIÓN'), list,
    choiceButton('Partir al capítulo V →', 'sheet-main', confirmElfRoad),
    choiceButton('Volver al menú principal', 'choice-again', () => { closeChamber(); showOpeningScreen(); }),
    choiceButton('Seguir en la ciudadela', 'choice-again', closeChamber));
}
function leaveCitadel() {
  if (!readyToLeave()) return notify('Para partir hacen falta el anillo y un bastón.');
  if (!state.flags.chapterFourDone) {
    if (!window.confirm(`¿Partir hacia los reinos élficos? ${daysLeft() ? `Te quedan ${daysLeft()} jornadas sin gastar.` : ''}`)) return;
    state.flags.chapterFourDone = true;
    saveGame(true); renderMap();
  }
  openDeparture();
}

// Qué hace el botón de acción en cada lugar de la ciudadela.
function chapterFourAction(loc) {
  if (loc.type === 'castle') return null;
  if (loc.type === 'archive') return { text: 'Entrar al archivo →', run: openArchive };
  if (loc.type === 'market') return { text: 'Comerciar →', run: openMarket };
  if (loc.type === 'guardpost') return { text: 'Preguntar el camino →', run: openGuard };
  if (loc.type === 'house') return { text: 'Llamar a la puerta →', run: knockDoor };
  if (loc.type === 'spring') return state.clan.four.spring === state.day ? { text: 'Hoy ya has bebido', run: drinkSpring, disabled: true } : { text: 'Beber del manantial →', run: drinkSpring };
  if (loc.type === 'chamber') return { text: !state.flags.curseKnown ? 'Examinar al rey →' : state.flags.ringGiven ? (state.study?.staff ? 'Hablar con el consejero →' : 'Elegir estudios y bastón →') : 'Hablar con el consejero →', run: openChamber };
  if (loc.type === 'closed') return readyToLeave() ? { text: state.flags.chapterFourDone ? 'Ver la partida →' : 'Partir a los reinos élficos →', run: leaveCitadel } : { text: 'Faltan el anillo y un bastón', run: leaveCitadel, disabled: true };
  const visit = { glade: ['druid', 'Ver al druida', () => openMaster('druid')], spire: ['mage', 'Ver al maestro mago', () => openMaster('mage')] }[loc.type];
  if (!visit) return null;
  const [id, text, run] = visit;
  return { text: state.flags.curseKnown ? visitLabel(id, text) : 'Primero, la cámara del rey', run, disabled: !state.flags.curseKnown || (!visited4(id) && daysLeft() <= 0) };
}

// --- Cómo se llega ---
function startChapterFour() {
  if (isLieutenant()) swapHeroes();
  returnBenchItems();
  setChapterMap(4);
  const entry = { x: 17, y: 10 };
  Object.assign(state, {
    chapter: 4, screen: 'map', leader: 'mara', bench: null, hero: { ...entry }, selected: { ...entry }, lastSafePosition: { ...entry },
    destination: null, asleep: false, battle: null,
    revealed: new Set(), visited: new Set(), gathered: new Set(), ownedSites: new Set(), world: initialWorld()
  });
  // Las tropas del clan se quedan en su tierra.
  for (const unit of clanUnits) state.army[unit.id] = 0;
  state.resources.gold = Math.min(GOLD_CARRIED, state.resources.gold);
  state.clan.four = { clues: [], visits: [], told: {} };
  state.recruitStock = cantoalbaLevy();
  state.study = null;
  for (const id of ['c4Arrive', 'c4Curse', 'c4Relics', 'c4Ring', 'c4Archive', 'c4Home']) state.flags[`scene_${id}`] = false;
  Object.assign(state.flags, { pendingEnding: false, curseKnown: false, ringGiven: false, chapterFourDone: false });
  state.move = maxMove();
  state.heroMagic = maxMagic();
  // La ciudad y sus caminos se conocen; solo el bosque del druida está por descubrir.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x > 11 || y > 6 || terrainAt(x, y) === 'road') state.revealed.add(key(x, y));
  state.visited.add(key(entry.x, entry.y));
  mapCamera.mode = 'near'; centerMapAt(entry.x, entry.y);
  renderMap(); showScreen('map'); saveGame(true);
  playScene('c4Arrive');
}
function confirmReturnRoad() {
  if (!window.confirm('¿Empezar el capítulo IV? No podrás volver a las tierras orcas y las tropas del clan se quedan. Guarda antes en una ranura si quieres conservar el capítulo III.')) return;
  document.querySelector('#choice-dialog').close();
  startChapterFour();
}
function startChapterFourDirect() {
  startChapterThreeDirect();
  for (const id of CHAPTER_THREE_SCENES) state.flags[`scene_${id}`] = true;
  sceneQueue.length = 0;
  document.querySelector('#scene-dialog').close();
  state.flags.sorcererBeaten = true;
  state.flags.choseReturn = true;
  // Bastión de ejemplo ya crecido; en una campaña seguida queda como se dejó en el capítulo I.
  for (const id of ['civicHall', 'councilPalace', 'citadel', 'stoneCastle', 'capitol']) state.buildings.add(id);
  startChapterFour();
}

// --- Panel de misión y crónica ---
function chapterFourGoals() {
  const flags = state.flags;
  return [
    { done: Boolean(flags.curseKnown), text: 'Examina al rey con el consejero', next: 'Ve a la cámara del rey.', target: '17,7' },
    { done: Boolean(flags.ringGiven), text: 'Recibe el anillo', next: 'Habla con el consejero en la cámara.', target: '17,7' },
    { done: Boolean(state.study?.family), text: 'Elige qué magia estudiar', next: 'Vuelve a la cámara: ahí se decide.', target: '17,7' },
    { done: Boolean(state.study?.staff), text: 'Elige un bastón', next: 'En la cámara esperan tus dos maestros.', target: '17,7' },
    { done: Boolean(flags.chapterFourDone), text: 'Parte hacia los reinos élficos', next: `Camino élfico, al este.${daysLeft() ? ` Antes puedes gastar ${daysLeft()} jornada(s) en visitas.` : ''}`, target: '31,9' }
  ];
}
function renderChapterFourObjectives() {
  const goals = chapterFourGoals(), pending = goals.find(goal => !goal.done);
  document.querySelector('.chapter-tag').textContent = '04';
  document.querySelector('#mission-name').textContent = 'Lo que el tiempo no cura';
  document.querySelector('#mission-copy').textContent = state.flags.curseKnown
    ? `El rey está maldecido. Reliquias: ◇ ◇ ◇ (dos en reinos élficos, una sin paradero). Visitas opcionales: ${daysLeft()} jornada(s) libres.`
    : 'Mara ha vuelto con el consejero. Falta saber qué tiene el rey.';
  document.querySelector('#objective-list').replaceChildren(...goals.map(goal => {
    const row = el('div', `objective${goal.done ? ' done' : ''}`), check = el('span', 'objective-check');
    row.setAttribute('aria-label', `${goal.done ? 'Completado' : 'Pendiente'}: ${goal.text}`);
    row.append(check, el('span', '', goal.text));
    return row;
  }));
  document.querySelector('#mission-next-copy').textContent = pending?.next || 'Capítulo IV completado. El V está en preparación.';
  const locate = document.querySelector('#mission-locate');
  locate.hidden = !pending;
  locate.textContent = 'Mostrar destino en el mapa';
  locate.onclick = pending ? () => focusMissionTarget(pending.target) : null;
  document.querySelector('#optional-objective').replaceChildren();
}
// Las conversaciones con cada maestro quedan para releerlas.
function masterMemories(id) {
  const master = MASTERS[id], four = chapterFour(), details = el('details');
  const lines = [...master.memory, ...master.topics.filter(([key]) => four.heard?.[id]?.includes(key)).flatMap(topic => topic[2]), ...(master.replies[four.told[id]] || [])];
  details.append(el('summary', '', `Volver a leer: ${master.scene}`), ...lines.map(([who, text]) => {
    const line = el('p');
    if (who) line.append(el('b', '', `${who}: `));
    line.append(document.createTextNode(text));
    return line;
  }));
  return details;
}
function chronicleChapterFour() {
  const flags = state.flags, told = chapterFour().told;
  const HOW = { all: 'Mara lo contó todo: el gusto por castigar y la vergüenza de sus victorias. No la absolvió, y tampoco apartó la cara.', part: 'Mara contó una parte. Queda algo sin decir, y los dos lo saben.', none: 'Mara habló de otra cosa. La puerta queda abierta.' };
  const list = el('ol');
  const steps = [
    [true, 'El regreso', 'Vuelve con la Mano Izquierda a una ciudadela que habla en voz baja. Los hijos del rey esperan en la escalera y su maestro, envejecido, la abraza antes de saber decir nada.', 'c4Arrive'],
    [flags.curseKnown, 'No era un veneno', 'Meses de antídotos contra algo que no estaba. El consejero hace asomar las marcas bajo la piel: el rey ha sido maldecido.', 'c4Curse'],
    [flags.curseKnown, 'Tres reliquias', 'El consejero no puede dejar al rey ni puede dar órdenes: pide. Son las tres piezas del Cetro Sagrado: dos están en reinos élficos; de la tercera no sabe nada.', 'c4Relics'],
    [flags.ringGiven, 'El anillo', 'Se quita un anillo que ha dejado marca en su dedo. Con él un bastión la reconocerá, aunque nadie le promete que la crean.', 'c4Ring'],
    [chapterFour().visits.includes('druid'), 'El druida', HOW[told.druid] || 'Volvió a la casa del bosque y todavía no ha dicho lo que la trae.', null, 'druid'],
    [chapterFour().visits.includes('mage'), 'El maestro mago', HOW[told.mage] || 'Volvió a su pupitre junto a la ventana y todavía no ha dicho lo que la trae.', null, 'mage'],
    [state.study?.family, 'Los estudios', `Mara estudia magia ${FAMILY_STUDIES[state.study?.family]?.name.toLowerCase()}.`],
    [state.study?.staff, 'El bastón', `Acepta el ${STAFFS[state.study?.staff]?.name.toLowerCase()}.`],
    [flags.chapterFourDone, 'La partida', 'El consejero se queda ante el rey contando latidos y Mara toma el camino del este, con un plazo que nadie sabe medir.']
  ];
  list.append(...steps.filter(([done]) => done).map(([, name, text, scene, master]) => {
    const item = el('li');
    item.append(el('b', '', name), el('p', '', text));
    if (name === 'No era un veneno') item.prepend(chronicleFace('El rey'));
    if (scene && flags[`scene_${scene}`]) item.append(chronicleScene(scene));
    if (master) item.append(masterMemories(master));
    return item;
  }));
  return [el('h3', '', 'Capítulo IV · Lo que el tiempo no cura'), list];
}
document.querySelector('#start-chapter-four').addEventListener('click', () => {
  let hasSave = false;
  try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* start is still allowed */ }
  if (hasSave && !window.confirm('Empezar en el capítulo IV reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return;
  setTitleOpen(false);
  startChapterFourDirect();
});
