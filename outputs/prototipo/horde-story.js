// Historia de la rama de la horda (IV a VII): escenas, personajes con nombre y desvíos.
// Nombres y pistas salen de outputs/libro-01-revision-de-continuidad.md.

Object.assign(SCENES, {
  // --- IV ---
  h4Arrive: { title: 'Un castillo para continuar', lines: [
    ['', 'El consejero parte hacia la corte con los guerreros humanos de escolta. Mara se queda con los clanes que la nombraron.'],
    ['', 'La horda le concede un castillo en su estela. No es un ejército: es un sitio desde el que reunirlo, y la horda ya está en marcha.'],
    ['Ozag', 'Antes de que corras tras ellos: elige qué vas a aprender de mí.']
  ] },
  h4Letter: { title: 'Una carta sin terminar', lines: [
    ['', 'La primera noche, Mara empieza una carta para su maestro druida.'],
    ['', '«Me he quedado. Los que vencí me llaman jefa. Quiero contaros lo que ordené para que me lo llamaran».'],
    ['', 'Lee la última línea tres veces. No añade ninguna más. Guarda el papel entre las páginas del cuaderno, junto al nombre que dijo el brujo.']
  ] },
  h4Vorga: { title: 'Garra de Hierro', lines: [
    ['Vorga', 'Cuatro fuertes en la frontera. Aquí eso es un corral.'],
    ['Mara', 'No pido vuestro mando. Pido hablar con quien manda.'],
    ['Vorga', 'Entonces trae suficientes para que merezca la pena romperte. Con menos, ni salgo.']
  ] },
  h4Yield: { title: 'Lo que cuesta una audiencia', lines: [
    ['', 'Vorga baja el hacha cuando ya no queda a quién proteger con ella.'],
    ['Vorga', 'Tienes tu audiencia. Antes vas a mirar a los míos.'],
    ['', 'Mara los mira. No cuenta cuántos para decir que fueron pocos. Pregunta quién cuidará de ellos.'],
    ['Vorga', 'Nosotros. Tú no. Pero has preguntado.']
  ] },
  h4Audience: { title: 'El destino de la marcha', lines: [
    ['', 'Con el brujo a su lado, Mara explica la advertencia del gran mal y que quizá marchan contra quien no es.'],
    ['Kharzug', 'Los enanos preparan algo que no puede morir. Lo sabemos desde hace un año.'],
    ['Ozag', 'La voz me habló de una guerra contra un enemigo formidable. No dijo enanos.'],
    ['Kharzug', 'Los enanos los dijeron otros. Exploradores, mercaderes. Encaja.'],
    ['Mara', 'Si sabemos que viene una amenaza, necesitamos saber contra quién vamos a luchar.'],
    ['Kharzug', 'Los enanos se están preparando.'],
    ['Mara', 'Eso no me dice qué creen que viene hacia ellos.']
  ] },
  h4Families: { title: 'Los que no marchan', lines: [
    ['', 'Un campamento de viejos y crías. Una orca mayor reparte lo que queda.'],
    ['Ghazza', 'La horda se llevó los brazos y dejó las bocas. ¿Vienes a por más?'],
    ['Mara', 'Vengo a saber si vuelven.'],
    ['Ghazza', 'Pregúntaselo al que los mueve. Si lo averiguas, pasa por aquí antes que por sus fiestas.']
  ] },

  // --- V ---
  h5Offer: { title: 'Ofrecerse como prueba', lines: [
    ['Mara', 'Si los enanos no son el enemigo, podéis gastar vuestra fuerza mientras quien os amenazó espera. Dejadme averiguarlo.'],
    ['Kharzug', '¿Y si lo son?'],
    ['Mara', 'Entonces yo seré quien llegue primero. No toda la horda.'],
    ['', 'El lord acepta. Detrás de ella marchan orcos que también pueden morir por esa frase.']
  ] },
  h5Parley: { title: 'Desde la muralla', lines: [
    ['Mara', 'No venimos a tomar nada. Pido paso y una conversación.'],
    ['Durna', 'Con orcos detrás. Exactamente como nos dijeron que vendría.'],
    ['Mara', '¿Quién os lo dijo?'],
    ['Durna', 'La puerta se cierra ahora. Si sigues ahí cuando termine, dispararemos.']
  ] },
  h5GateA: { title: 'La puerta del norte', lines: [
    ['', 'Para Durna esto es el ataque que les habían anunciado. No hubo forma de explicar nada antes de la sangre.'],
    ['Durna', 'Acaba de una vez.'],
    ['Mara', 'No. Que atiendan a los tuyos. Después hablamos, si quieres.'],
    ['Durna', 'No quiero. Atiéndelos igual.']
  ] },
  h5GateB: { title: 'La puerta del sur', lines: [
    ['Harlok', 'Decían que no dejaríais a nadie vivo.'],
    ['Mara', '¿Cuándo lo decían?'],
    ['Harlok', 'Antes del deshielo. Antes de que viéramos un solo orco en los caminos.'],
    ['', 'La horda todavía no se había movido entonces. Mara apunta la estación y la subraya.']
  ] },
  h5Post: { title: 'El relevo abandonado', lines: [
    ['', 'En un poste de relevo queda la cartera de un correo enano. Dentro hay un aviso doblado muchas veces.'],
    ['', '«Lo que protege también puede encerrar. No confiéis vuestras puertas a quien os pida parlamentar».'],
    ['Ozag', 'Eso me lo dijo a mí la voz. La primera parte, palabra por palabra.']
  ] },
  h5Truth: { title: 'Advertencias enfrentadas', lines: [
    ['', 'Rógin escucha porque ya no puede hacer otra cosa.'],
    ['Rógin', 'Nos dijeron que la horda marchaba con algo que no podía morir.'],
    ['Mara', 'A ellos les dijeron que vosotros preparabais algo parecido.'],
    ['Rógin', 'Eso no prueba que mintieran a los dos.'],
    ['Mara', 'No. Por eso quiero los dos avisos juntos, con sus fechas.'],
    ['', 'Rógin tarda en responder. Luego manda traer una caja de hierro.'],
    ['Rógin', 'Guardaré una copia. El rey no la verá: ha partido a MinasUrght por la Gran Esmeralda. Le dijeron dónde estaba. Cree que con ella podrá impedir que nos aniquilen.'],
    ['Mara', '¿Quién le dijo dónde buscar?']
  ] },
  h5Message: { title: 'No ataquéis', lines: [
    ['', 'Rógin la deja pasar. Mara envía a la horda un jinete con su sello de clan y el testimonio de ambos lados: que no ataquen. Llevará prueba del engaño.'],
    ['Ozag', 'Kharzug esperará mientras pueda. No confundas eso con que te crea.']
  ] },

  // --- VI ---
  h6Arrive: { title: 'Un aliado no son todas las guarniciones', lines: [
    ['', 'Rógin le presta el Bastión de Roca Serena. Más adentro nadie ha recibido el mensaje, y quien lo ha oído no tiene por qué creerlo.']
  ] },
  h6Brinna: { title: 'Órdenes sin actualizar', lines: [
    ['Brinna', 'El sello de Rógin vale en sus pasos. Aquí mandan las órdenes del rey.'],
    ['Mara', 'El rey las dio antes de saber lo que sabemos.'],
    ['Brinna', 'Puede. No me toca adivinarlo.']
  ] },
  h6FortA: { title: 'Órdenes escritas', lines: [
    ['', 'En la sala de guardia, la orden sigue clavada: la horda ya marcha, no se parlamenta. La fecha es anterior a la salida de la horda.'],
    ['Brinna', 'Yo la clavé. No miré el día.']
  ] },
  h6Odrik: { title: 'El artillero', lines: [
    ['Odrik', 'Una humana con orcos pidiendo que no tema a los orcos.'],
    ['Mara', 'No te pido que no les temas. Te pido que leas de cuándo es tu orden.'],
    ['', 'Odrik lee. Vuelve a leer. Apaga la mecha que aún sostenía.'],
    ['Odrik', 'Sigue. Iría contigo, pero alguien tiene que explicar esto a los míos.']
  ] },
  h6Miner: { title: 'El viejo de la bocamina', lines: [
    ['Torm', 'Mi abuelo cuidaba esa puerta. No para que nadie entrara: para que no se abriera desde el otro lado.'],
    ['Mara', '¿Qué otro lado?'],
    ['Torm', 'Decía una frase. Lo que protege también puede encerrar. Nunca le pregunté a quién encerraba.']
  ] },
  h6Ledger: { title: 'El libro de obras', lines: [
    ['', 'Antes de la cámara, una enana con las manos negras de polvo revisa un libro. A su lado, un enano canoso le sostiene la lámpara.'],
    ['Vélda', 'Cuando recibimos el último plano pudimos continuar. La primera unión cedió hace semanas.'],
    ['Mara', '¿Quién corrigió el plano?'],
    ['Vélda', 'Llegó junto con la noticia de la gema. Mi hermano ordenó comprobar el paso y seguir.'],
    ['Dorin', 'Lleva tres noches sin dormir, muchacha. Déjala acabar y pregúntale mañana.'],
    ['', 'Mara copia las fechas mientras ellos entran.']
  ] },
  h6Emerald: { title: 'El destello', lines: [
    ['', 'Bórek ya tiene la Gran Esmeralda en las manos. Vélda sonríe por primera vez. La gema brilla.'],
    ['', 'La luz es blanca y no hace ruido hasta después. Cuando se apaga, la esmeralda no está. Vélda y Dorin no vuelven a levantarse.'],
    ['Bórek', '¿La tienen ellos?'],
    ['Mara', 'No lo sé.'],
    ['Bórek', 'Si la horda sabe cómo estamos…'],
    ['Mara', 'Por eso tienen que saber qué os ha pasado. Alguien quería que tuvierais miedo unos de otros antes de llegar hasta aquí.']
  ] },
  h6Pedestal: { title: 'Lo que queda en el pedestal', lines: [
    ['', 'Bajo el polvo hay un dibujo grabado que no estaba en el plano de Vélda: un círculo con una sola línea que vuelve sobre sí misma.'],
    ['Mara', 'No se ha deshecho. Se la han llevado. Esto la estaba esperando.'],
    ['', 'Lo calca en la última hoja del cuaderno. No sabe a quién enseñárselo.']
  ] },
  h6Truce: { title: 'Una tregua y dos promesas', lines: [
    ['', 'Mara cuenta, ante los clanes y las guarniciones, que a su propio rey también lo atacaron, y que todo podría estar unido.'],
    ['', 'No habrá guerra. Se conocen demasiado para fiarse, pero ninguno quiere ser el títere de un tercero.'],
    ['Bórek', 'Mi hermana murió comprobando un plano que no era nuestro. Dinos de quién era y tendrás hachas.'],
    ['Kharzug', 'Y la horda.']
  ] },

  // --- VII ---
  h7Road: { title: 'El camino de vuelta', lines: [
    ['', 'Vuelve con una guerra que no ocurrió y una esmeralda que no pudo retener. Los primeros demonios aparecen antes que las primeras aldeas.']
  ] },
  h7Count: { title: 'Los que vuelven', lines: [
    ['', 'En el último campamento, orcos y enanos encienden fuegos separados. A medianoche ya comparten uno.'],
    ['', 'Mara pasa lista. Por primera vez pide los nombres y no solo las cifras.'],
    ['Ozag', 'Antes preguntabas cuántos te quedaban.'],
    ['Mara', 'Antes creía que era lo mismo.']
  ] },
  h7Demons: { title: 'En los libros', lines: [
    ['', 'Nadie en la columna había visto uno. Los enanos dejan de discutir con los orcos el resto del día.']
  ] },
  h7Block: { title: 'De dónde vienen', lines: [
    ['', 'Los demonios del corte no vienen de las montañas. Sus huellas llegan desde el lado del reino.'],
    ['Mara', 'Vamos hacia donde han salido.']
  ] },
  h7Village: { title: 'La aldea vacía', lines: [
    ['', 'Las puertas están abiertas y la comida sigue en las mesas. Un niño sale del pozo seco.'],
    ['Niño', 'Las campanas sonaron porque el rey estaba curado. Esa misma noche vinieron ellos.'],
    ['', 'Mara le pide que repita qué pasó primero. Lo repite igual.']
  ] },
  h7News: { title: 'La noticia', lines: [
    ['Alda', 'Traigo dos pliegos. Este salió de la corte hace ocho días. El otro lleva mucho más buscándoos.'],
    ['', 'El rey no estaba envenenado: estaba maldecido. Fujur reunió las tres piezas de un antiguo cetro, la Mano Izquierda volvió con la escolta humana y, con el maestro mago, hizo el rito. El rey fue dado por salvado.'],
    ['Alda', 'Desde entonces llegan noticias de demonios. La corte os pide que os preparéis para una gran batalla.']
  ] },
  h7Letter: { title: 'La carta que llegó tarde', lines: [
    ['', 'El segundo pliego es de la Mano Izquierda. Fue a vuestro castillo de la Estela cuando ya habíais salido; el relevo no pudo alcanzaros bajo BurunHavok.'],
    ['', '«Es una maldición. Las marcas se hunden cuando se las mira. Vamos a buscar las tres piezas del Cetro Sagrado. Enviad lo que sepáis de la voz que oía el brujo».'],
    ['', 'La carta pedía lo único que ella llevaba semanas teniendo: un nombre.']
  ] },
  h7Thought: { title: 'Dos misiones', lines: [
    ['', 'Había imaginado volver con pruebas. Explicar por qué me quedé, por qué valía la pena no regresar antes.'],
    ['', 'Fujur había encontrado las piezas. El rey había despertado. Durante un momento quise creer que, esta vez, las dos misiones habían terminado bien.'],
    ['', 'Después vi que también había demonios en nuestro camino.']
  ] }
});

// Qué se ve al llegar, tras cada victoria o meta, y en el desvío opcional.
const HORDE_STORY = {
  14: { open: ['h4Arrive', 'h4Letter', 'h4Vorga'], after: { h4Clan: ['h4Yield', 'h4Audience'] },
    extra: { at: '6,17', name: 'Campamento de los que se quedaron', desc: 'Humo pequeño lejos de la horda.', action: 'Acercarse →', scene: 'h4Families', reward: { gold: 800 }, text: 'Ghazza te da lo que la horda no pudo cargar.' } },
  15: { open: ['h5Offer', 'h5Parley'], after: { h5GateA: ['h5GateA'], h5GateB: ['h5GateB'], h5Hold: ['h5Truth', 'h5Message'] },
    extra: { at: '28,20', name: 'Relevo abandonado', desc: 'Un poste de correo enano sin nadie.', action: 'Registrar →', scene: 'h5Post', reward: { essence: 2 }, text: 'Entre las cosas del correo hay esencia.' } },
  16: { open: ['h6Arrive', 'h6Brinna'], after: { h6FortA: ['h6FortA'], h6FortB: ['h6Odrik'], h6King: ['h6Ledger', 'h6Emerald', 'h6Pedestal', 'h6Truce'] },
    extra: { at: '12,20', name: 'La bocamina vieja', desc: 'Alguien vive todavía junto a la galería cerrada.', action: 'Hablar →', scene: 'h6Miner', reward: { stone: 8 }, text: 'Torm te deja la piedra que ya no va a usar.' } },
  17: { open: ['h7Road', 'h7Count'], after: { h7Demons: ['h7Demons'], h7Block: ['h7Block'], h7News: ['h7News', 'h7Letter', 'h7Thought'] },
    extra: { at: '6,17', name: 'Aldea sin nadie', desc: 'No sale humo de ninguna casa.', action: 'Entrar →', scene: 'h7Village', reward: { gold: 600, wood: 6 }, text: 'Recoges lo que nadie va a volver a buscar.' } }
};
for (const [chapter, story] of Object.entries(HORDE_STORY)) {
  Object.assign(HORDE[chapter], story, {
    scenes: [...story.open, ...Object.values(story.after).flat(), story.extra.scene]
  });
}
