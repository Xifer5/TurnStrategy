# Referencia de diseño: mecánicas y pantallas de Heroes III

## Para qué sirve esta referencia

Este documento organiza *Heroes of Might and Magic III* como una referencia de sistemas e interfaz para el diseño de **Las Cenizas del Umbral**. Está escrito con reglas en palabras propias; no reproduce manuales ni propone reutilizar arte, nombres, personajes o texto del juego original.

### Alcance y versiones

La base mecánica es *The Restoration of Erathia* (manual original de 1999). La edición Complete reúne el juego base y las expansiones *Armageddon’s Blade* y *The Shadow of Death*; por eso separo las reglas base de lo que añaden las expansiones. Algunos escenarios usan reglas y contenido propios de su versión. No incluyo *Horn of the Abyss* ni otros mods como si fueran reglas oficiales. [Manual original de Restoration of Erathia](https://steamcdn-a.akamaihd.net/steam/apps/297000/manuals/BONUS_Heroes_of_Might_and_Magic_III_HDEdition_OldManual1999_EN.pdf) · [Contenido de HoMM III Complete](https://www.gog.com/en/game/heroes_of_might_and_magic_3_complete_edition)

### Resumen de la experiencia

El jugador coordina un reino en turnos de día. Envía héroes a revelar territorio, recoge recursos, captura puntos de producción y ciudades, desarrolla asentamientos y mueve tropas entre ellos. Cada encuentro importante abre una batalla táctica por turnos en hexágonos. La campaña enlaza escenarios mediante una historia y, según el escenario, puede imponer objetivos y derrotas particulares. El ciclo de estrategia mezcla exploración, economía, desarrollo de héroes, reclutamiento y combate.

## 1. Flujo completo entre pantallas

```mermaid
flowchart TD
    A[Menú principal] --> B[Nueva partida]
    A --> L[Cargar partida]
    B --> C{Tipo de partida}
    C --> D[Escenario individual]
    C --> E[Campaña]
    C --> F[Multijugador]
    C --> T[Tutorial]
    D --> S[Selector y ajustes del escenario]
    F --> S
    E --> CS[Selección de campaña y misión]
    S --> M[Mapa de aventura]
    CS --> M
    M --> H[Ficha del héroe / inventario]
    M --> K[Vista del reino]
    M --> Q[Diario de misiones]
    M --> C1[Vista de ciudad]
    C1 --> B1[Sala de construcción]
    C1 --> R[Reclutamiento / guarnición]
    C1 --> MG[Gremio de magia]
    C1 --> TA[Taverna]
    C1 --> MP[Mercado]
    M -->|Atacar enemigo, criatura o guarnición| BT[Preparación y combate]
    BT -->|Victoria / derrota / retirada / rendición| M
    M -->|Objetivo cumplido| W[Victoria de escenario / campaña]
    M -->|Condición de derrota| X[Derrota / reintento]
```

## 2. Pantallas y acciones

| Pantalla o panel | Qué presenta | Acciones disponibles y resultado |
|---|---|---|
| Menú principal | Fondo ilustrado, título y lista corta de opciones | Nueva partida; cargar; puntuaciones; créditos; salir. |
| Nueva partida | Tipos de partida | Escenario individual, campaña, multijugador y tutorial; volver. |
| Selector de escenario | Lista filtrable por tamaño, descripción, mapa, jugadores, aliados/enemigos, dificultad y condiciones | Seleccionar escenario; leer condiciones de victoria/derrota; cambiar dificultad; ajustar opciones avanzadas; iniciar o volver. |
| Opciones avanzadas | Ranuras de jugador, tipo humano/CPU, color, facción/ciudad de inicio, héroe y bono inicial cuando el mapa lo permite | Asignar jugadores; seleccionar combinaciones permitidas; elegir handicap y duración del turno. |
| Inicio de misión de campaña | Mapa de territorios, descripción de campaña y escenario, aliados/enemigos y bonos | Elegir una misión disponible; seleccionar bono inicial; comenzar. La victoria habilita la progresión de campaña y puede conservar héroes, tropas u objetos según el escenario. |
| Mapa de aventura | Mapa principal; niebla; minimapa; héroes y ciudades; lista de héroes y ciudades; controles; panel contextual; recursos y fecha | Seleccionar héroe/ciudad; mover o parar; visitar, recoger, revelar, capturar, atacar, abordar/desembarcar, cambiar de nivel; abrir ciudad, ficha, diario, vista del reino, magia y opciones; pasar turno. |
| Diario de misiones | Objetivos aceptados, texto de misión y progresión | Consultar, desplazarse por la lista, cerrar. La condición de victoria/derrota puede vivir aquí o en el panel de escenario. |
| Vista del héroe | Retrato, nombre, clase, nivel, especialidad, cuatro atributos, habilidades, moral/suerte, magia, experiencia, tropas y equipo | Revisar datos; abrir hechizos; ordenar/splitear/combinar tropas; cambiar formación; mover/equipar objetos; consultar una habilidad u objeto; despedir héroe; abrir su diario; cambiar a otro héroe. |
| Intercambio de héroes | Dos héroes reunidos, ejércitos e inventarios a ambos lados | Transferir tropas y artefactos; intercambiar, dividir y combinar grupos; compartir hechizos si una habilidad lo permite. En alianzas con otro jugador, el intercambio puede ser solo de ida. |
| Mejora de nivel | Opciones de dos habilidades secundarias | Inspeccionar cada opción, elegir una nueva habilidad o subir una que ya existe. Se aplica el avance de atributo principal y la habilidad elegida. |
| Vista de ciudad | Ilustración grande de la ciudad; nombre, tipo y niveles de sala/castillo; ingreso; edificios visibles; tropas disponibles; héroe visitante y guarnición; recursos y fecha | Abrir edificios; abrir sala de construcción; reclutar; transferir y gestionar tropas; elegir otra ciudad; entrar/salir. La ilustración comunica visualmente el estado de la ciudad. |
| Sala de construcción | Catálogo visual de edificios, mejoras y estado | Abrir detalle; comparar coste y requisitos; construir o cancelar. Verde significa disponible; cruz roja, requisito o recurso pendiente; marca dorada, ya construido/al máximo. Una construcción por ciudad y día. |
| Reclutamiento de criaturas | Retrato, tipo, unidades disponibles, coste por unidad, cantidad, coste total y control de cantidad | Seleccionar cantidad con deslizador, reclutar máximo, pagar o cancelar. La reserva procede del crecimiento semanal del edificio. |
| Taverna | Rumor semanal, dos héroes candidatos y su ficha resumida | Inspeccionar y contratar héroe; consultar inteligencia del gremio de ladrones. Cambia el grupo de candidatos de semana a semana. |
| Gremio de magia | Hechizos que ofrece cada nivel del edificio | Consultar; comprar libro de hechizos si el héroe no tiene; estudiar/aprender hechizos según nivel de Sabiduría; recuperar magia al pasar un día en ciudad con gremio. |
| Mercado | Recursos del reino y mercado, cantidades de compra/venta | Convertir un recurso en otro; usar máximo; confirmar; enviar recursos a aliado cuando el escenario lo permite. Algunas facciones/edificios agregan comercio de artefactos o tropas. |
| Vista del reino | Tabla o lista de ciudades, héroes, guarniciones, recursos, ingresos, tropas disponibles y lugares controlados | Cambiar resumen entre héroes y ciudades; inspeccionar; localizar y centrar héroe/ciudad; recorrer territorios. Es la pantalla de control global. |
| Combate táctico | Campo de hexágonos; tropas a ambos lados; héroes como líderes; obstáculos; máquinas; mensaje de combate y controles | Seleccionar/activar tropa; mover; ataque cuerpo a cuerpo o a distancia; usar habilidad; lanzar hechizo; esperar; defender; gestionar catapulta/máquinas; auto-combate; rendirse o retirarse cuando sea válido. |
| Resultado de combate | Ganador y pérdidas, experiencia y botín/ciudad | Volver al mapa y aplicar cambios al ejército, héroes, artefactos, propiedad y objetivos. |
| Opciones / guardado | Velocidad de animación, volumen, lectura del mapa, reglas de auto-combate, guardar/cargar/reiniciar/salir | Ajustar accesibilidad y ritmo; guardar o reanudar. El auto-combate puede resolver una batalla sin mostrar el tablero. |
| Multijugador | Selección/asignación de jugadores, alianzas y chat | Jugar por red o en el mismo equipo, comerciar y pasar turnos. El orden y las acciones de interfaz pueden adaptarse al turno de cada jugador. |
| Editores de mapas/campaña | Herramientas externas al flujo de partida | Crear mapas, objetos y condiciones; encadenar escenarios, historia y elementos transferibles. Son herramientas de creación, no paneles cotidianos del jugador. |

El manual del juego documenta específicamente la composición del mapa, selector de héroes, rutas, controles, estado y fecha; también describe ventanas de construcción, contratación, gremio, mercado, guarnición y hechizos. [Manual, mapa y controles](https://steamcdn-a.akamaihd.net/steam/apps/297000/manuals/BONUS_Heroes_of_Might_and_Magic_III_HDEdition_OldManual1999_EN.pdf#page=13) · [Manual, ciudad](https://steamcdn-a.akamaihd.net/steam/apps/297000/manuals/BONUS_Heroes_of_Might_and_Magic_III_HDEdition_OldManual1999_EN.pdf#page=49) · [Manual, libro de hechizos](https://steamcdn-a.akamaihd.net/steam/apps/297000/manuals/BONUS_Heroes_of_Might_and_Magic_III_HDEdition_OldManual1999_EN.pdf#page=55)

## 3. Mapa de aventura: reglas y jerarquía visual

### Distribución de la pantalla

1. **Área principal:** el mundo ocupa la mayoría del espacio. Ahí se leen terreno, rutas, edificios, héroes, enemigos, niebla y costas.
2. **Minimapa:** arriba en la columna lateral. Muestra territorio revelado y encuadre de la vista principal; al pulsarlo, el mapa centra esa región.
3. **Selector de héroes:** retratos en la columna derecha. Un clic selecciona y centra al héroe; doble clic abre su ficha. Los indicadores laterales comunican movimiento restante y magia disponible.
4. **Controles del reino:** acceso al resumen, diario, movimiento del héroe, nivel superficie/subsuelo, dormir/despertar, hechizos de aventura, opciones, siguiente héroe y fin del turno.
5. **Selector de ciudades:** retratos/lista para centrar una ciudad y abrir su vista.
6. **Ventana contextual:** informa qué objeto está bajo el puntero y resume el héroe, ciudad u objeto seleccionado.
7. **Barra inferior:** cantidades de recursos y fecha del mundo; mantiene visible la economía mientras el jugador explora.

### Secuencia de movimiento

1. Seleccionar un héroe desde el mapa o su retrato.
2. Señalar el destino. El camino muestra la ruta y su coste; el destino alcanzable hoy se distingue del trayecto que continúa en días siguientes.
3. Confirmar el destino para recorrer el camino. El jugador puede detener al héroe y cambiar el destino.
4. Al llegar a un lugar interactivo, el tipo de cursor anticipa si es una visita, ataque, embarque, desembarque, selección o intercambio.
5. Cuando el jugador termina decisiones del día, pasa turno. Al comenzar el día nuevo se actualizan ingresos; la producción de tropas llega en el ciclo semanal.

### Movimiento y exploración

- El héroe tiene un presupuesto de movimiento diario. Velocidad de la tropa más lenta, tipo de terreno, carreteras, habilidades y algunos efectos cambian la distancia.
- Niebla oculta zonas no descubiertas; la posición y visión de héroes/ciudades revelan mapa.
- Tierra, costa y agua tienen transiciones concretas. Embarcar/desembarcar consume la oportunidad de movimiento del día. Un barco transporta a un héroe y su ejército.
- Algunos mapas tienen superficie y subsuelo, conectados por entradas. El botón de elevación alterna la capa.
- Ruta del cursor y mensajes breves de contexto explican qué acción ocurrirá antes de confirmarla.

### Lugares de aventura

| Familia | Interacción típica | Efecto estratégico |
|---|---|---|
| Ciudad | Entrar, capturar o atacar su guarnición | Ingresos, edificios, reservas, magia y punto de defensa. |
| Mina/pozo | Visitar y marcar propiedad | Producción periódica de recurso. |
| Recurso suelto | Pasar por encima | Se recoge una vez y desaparece. |
| Cofre | Abrir y elegir recompensa cuando corresponda | Oro, experiencia u objeto. |
| Artefacto | Recoger | Pasa al inventario del héroe y otorga poderes al equiparlo. |
| Criatura errante | Inspeccionar y decidir el encuentro | Puede luchar, evitar, huir o unirse; su fuerza se anticipa con una estimación. |
| Morada de criaturas | Enfrentar guardianes y reclamarla | Contratación semanal y, según el caso, bono de crecimiento para ciudades afines. |
| Puesto, ruina o lugar de riesgo | Visitar o superar guardia | Evento, tesoro, experiencia, recursos, efectos o misión. |
| Tienda de llave y puerta de frontera | Obtener llave y acercarse a la barrera | Abre paso y encamina la exploración. |
| Refugio/entidad de misión | Aceptar, entregar o completar una condición | Habilita paso, recompensa, información o progreso del escenario. |
| Obelisco y tesoro enterrado | Revelar fragmentos y excavar | Búsqueda de objetivo especial del mapa. Excavar gasta el día y requiere estar listo para esa acción. |
| Portal/monolito, torre, pozo u objeto de bonificación | Entrar o activar | Teletransporte, cambio de movimiento, moral, suerte, magia, visión u otro efecto; muchos funcionan una vez por período o encuentro. |

En la referencia clásica, el jugador puede consultar enemigos errantes antes de acercarse, aunque la cantidad suele presentarse como rango verbal. Para nuestro prototipo, mostrar tipo y número concreto es una mejora de legibilidad coherente con la vista previa que ya añadimos. [Manual, lugares, recursos, enemigos y cursores](https://steamcdn-a.akamaihd.net/steam/apps/297000/manuals/BONUS_Heroes_of_Might_and_Magic_III_HDEdition_OldManual1999_EN.pdf#page=16)

## 4. Héroes, ejércitos y equipo

### Ficha del héroe

- **Identidad:** retrato, nombre, facción/clase, nivel y habilidad especial. Las clases tienen distinta inclinación hacia fuerza o magia; los héroes reciben una especialidad.
- **Cuatro atributos principales:** Ataque mejora la ofensiva de las tropas; Defensa reduce el daño que reciben; Poder determina fuerza/duración de hechizos; Conocimiento aumenta reserva de magia.
- **Experiencia/niveles:** combate, lugares y botín dan experiencia. Al subir, mejora un atributo y se elige entre opciones de habilidades secundarias.
- **Habilidades secundarias:** 28 en el juego base, graduadas en básica/avanzada/experta y con un límite de habilidades conocidas. Incluyen apoyo táctico, exploración, economía, diplomacia, máquinas de guerra y cuatro escuelas mágicas.
- **Moral y suerte:** moral favorable puede dar una acción extra; desfavorable puede hacer perder acción. Suerte puede mejorar el daño. Bonos pueden venir del héroe, ejército, facción, objeto, edificio o mapa.
- **Magia:** puntos actuales/máximos, libro, hechizos aprendidos y accesos separados para aventura y combate.

Las 28 habilidades secundarias de la base son: Magia del Aire, Arquería, Armero, Artillería, Balística, Diplomacia, Ojo de Águila, Magia de la Tierra, Hacienda, Magia del Fuego, Primeros Auxilios, Inteligencia, Liderazgo, Aprendizaje, Logística, Suerte, Misticismo, Navegación, Nigromancia, Ofensiva, Orientación, Resistencia, Erudito, Exploración, Hechicería, Tácticas, Magia del Agua y Sabiduría. La mayoría escala por nivel; algunas abren acciones o requisitos en vez de aumentar un número. [Manual, progresión y habilidades](https://steamcdn-a.akamaihd.net/steam/apps/297000/manuals/BONUS_Heroes_of_Might_and_Magic_III_HDEdition_OldManual1999_EN.pdf#page=33)

### Ejército y organización

- Un héroe dirige hasta siete grupos; cada grupo contiene una sola especie/tipo de criatura, aunque puede tener muchas unidades.
- La unidad es el grupo completo a efectos de turno de combate. Su cantidad y vida restante determinan supervivientes y daño agregado.
- Las tropas se reclutan en ciudades y lugares, se trasladan entre héroes/guarniciones, se separan, combinan, cambian de casilla, mejoran o despiden.
- La formación y el orden de las ranuras afectan el lugar inicial en el campo. La habilidad Tácticas permite colocación previa más adelantada.
- Las tropas tienen estadísticas de ataque, defensa, daño, salud, velocidad y, para unidades a distancia, munición. Habilidades especiales pueden cambiar alcance, retaliación, vuelo, magia, doble golpe, resistencia u otras condiciones.
- La velocidad más baja del ejército limita movimiento en mapa: sumar criaturas a un héroe tiene coste de movilidad. Eso crea una decisión entre ejército fuerte y despliegue veloz.

### Equipo

La vista usa un diagrama corporal y una mochila. El equipo del héroe base distingue casco, collar, mano de ataque, mano de defensa, anillo de cada mano, torso, capa, pies, espacios misceláneos, libro de hechizos y cuatro ranuras para máquinas. Las piezas no equipadas van a la mochila; arrastrar a una ranura permite equipar, mover o reemplazar. El original incluye menos categorías anatómicas que las que planteamos para nuestro juego: añadir pantalón y guantes es una decisión propia que aporta progresión visual, a cambio de más ranuras y trabajo de lectura.

## 5. Ciudades, construcción y economía

### Propósito de la ciudad

La ciudad es un nodo de economía, producción, magia y defensa. Cada tipo visualiza sus edificios en el paisaje, pero sus funciones se agrupan en:

- **Sala/Hall:** sube la categoría del ayuntamiento e ingreso diario y habilita edificios.
- **Fortificación:** fuerte, ciudadela y castillo agregan murallas, foso y torres, elevan crecimiento y transforman la defensa en asedio.
- **Moradas de criaturas:** desbloquean siete niveles de unidades por ciudad base; varias pueden tener mejora de unidad. Construirlas define el ejército disponible.
- **Gremio de magia:** puede crecer hasta cinco niveles, según la ciudad. Cada nivel ofrece hechizos y requisitos para que el héroe los aprenda.
- **Servicios:** taberna, mercado, herrería, astillero/faro, silos, edificios de facción y bonificaciones de criaturas. Las facciones no comparten exactamente el mismo catálogo.

### Cómo se construye

1. Entrar a la ciudad y abrir el edificio de Sala.
2. El tablero lista estructuras con icono, nombre y estado: disponible, bloqueada, construida o mejorable.
3. Abrir ficha para ver imagen, beneficio, estructuras requeridas y recursos.
4. Confirmar pago. Se consume el presupuesto y se vuelve al panorama de ciudad, donde el edificio cambia visualmente.
5. Solo una obra se construye por ciudad durante el día. Se puede desarrollar varias ciudades en el mismo día.

### Producción/reclutamiento

- Ciudad y minas producen recursos al renovar el día. El oro viene principalmente de sala; minas y silos aportan recursos distintos.
- Cada morada acumula crecimiento de criaturas por semana. El reclutamiento reduce disponibilidad de esa semana; no crea tropas infinitas inmediatamente.
- Ventana de reclutar enseña reserva, coste unitario, cantidad elegida y total. Permite elegir el máximo permitido por reserva y recursos, pagar o cancelar.
- Las criaturas compradas pasan a la guarnición. Al visitar con héroe, se puede transferir grupo por grupo. Héroe en guarnición lidera la defensa; héroe visitante y guarnición añaden capas de protección.
- Reclutar héroe es una acción distinta, desde la taberna, con cupo y coste; no se confunde con reclutar tropas.

### Recursos y calendario

El juego base utiliza oro, madera, mineral, mercurio, cristal, gemas y azufre. El oro paga casi todo y los materiales limitan edificios y unidades especiales. El mercado deja convertir excedentes con cotización que mejora al poseer más mercados. El día regula movimiento, magia, edificios e ingreso; la semana regula crecimiento de tropas y algunos ciclos de objetos. Los marcadores de recursos y fecha se dejan visibles en el mapa y las pantallas de ciudad para que no sea necesario memorizar el estado.

## 6. Magia

- El héroe necesita un libro para almacenar hechizos. El gremio de la ciudad es la fuente principal de aprendizaje.
- Hay cuatro escuelas: Aire, Tierra, Fuego y Agua. Los hechizos también se clasifican por nivel y por contexto: aventura o combate.
- La Sabiduría limita el nivel máximo que el héroe aprende. La escuela mejora su efecto en básica/avanzada/experta.
- Poder afecta duración o potencia; Conocimiento da reserva; Inteligencia la amplía; Misticismo mejora regeneración. Algunos edificios o lugares regeneran más rápido o de una vez.
- En el mapa, los hechizos pueden mover/convocar, revelar, localizar, proteger, afectar objetos o alterar la ruta. La acción gasta puntos de magia y puede gastar movimiento o limitarse a una vez por día.
- En combate, el héroe tiene una acción de hechizo por ronda si puede pagarla. Puede dañar, curar/resucitar, mejorar aliados, debilitar rivales, proteger o cambiar el terreno/estado. Se selecciona libro → hechizo → objetivo válido. El libro puede cerrarse/cancelarse antes de confirmar.
- Algunas unidades también lanzan hechizos con sus propios usos, reglas y objetivos; no consumen la misma decisión del héroe de forma automática.

**Implicación UX:** enseñar coste, objetivo válido, alcance, resultado estimado y razón de invalidez antes de gastar puntos. Dejar cancelar el modo de objetivo sin coste. Nuestro prototipo ya implementa ese patrón para Chispa arcana y Remiendo.

## 7. Combate táctico

### Preparación y campo

El combate se abre desde una hostilidad del mapa: héroe, criatura errante, ciudad o guarnición. La ubicación determina terreno y tipo de batalla. Campo normal coloca al atacante a la izquierda y defensor a la derecha. Asedio agrega muro, torres, foso, puente levadizo y catapulta. Choque entre barcos usa bordas y pasarelas. Las unidades entran desde filas de reserva según orden y formación del héroe.

### Turnos y verbos de combate

- Las unidades actúan en ronda por velocidad. Cuando llega su turno, el grupo se destaca para dar foco.
- Una unidad puede moverse, atacar cuerpo a cuerpo, disparar si tiene munición/condiciones, usar habilidad, esperar o defender. Esperar retrasa su acción; defender renuncia a actuar y mejora protección ese ciclo.
- Movimiento a pie debe rodear obstáculos; vuelo puede cruzar obstáculos y murallas.
- El ataque cuerpo a cuerpo ocupa una casilla adyacente. El cursor previsualiza desde dónde atacará el grupo. El ataque a distancia tiene blancos válidos, munición y penalizaciones si un enemigo traba al tirador o si una muralla interfiere.
- El defensor suele contraatacar al primer golpe cuerpo a cuerpo recibido en una ronda; habilidades pueden modificar esa regla.
- Cada grupo es una unidad táctica aunque represente varias criaturas. El daño mata unidades y puede dejar herido al ejemplar superior del grupo.
- Moral puede conceder ataque adicional o hacer que la tropa no actúe. Suerte puede amplificar el daño. Las habilidades, artefactos, hechizos y terreno ajustan estadísticas.
- El héroe no se mueve como una unidad del tablero: apoya al ejército, sus atributos y equipo lo modifican, y puede lanzar magia.
- Máquinas: catapulta de asedio; y, según facción/héroe/equipo, balista, carro de munición y tienda médica. Los controles automáticos tienen opciones independientes.

### Asedio

Las murallas bloquean unidades terrestres; el daño a estructuras abre brechas y el puente/foso obliga a planear el acceso. Las torres atacan cada ronda. El foso detiene el movimiento al entrar y debilita defensa mientras la unidad permanezca ahí. El jugador atacante usa catapulta para abrir paso o apuntar a estructuras si tiene habilidad; algunas habilidades dejan controlar torre, balista o tienda.

### Interfaz y feedback

El tablero es el elemento dominante. Alrededor de él se distribuyen:

- Estado de ronda y unidad activa.
- Retratos/grupos de ambos bandos con cantidad, salud, munición y efectos.
- Controles de hechizo, esperar, defender, auto-combate, retirada y rendición.
- Ventana de eventos reciente para registrar movimiento, daño, curación, estado, máquina y cambio de ronda.
- Opciones de rejilla, sombra de movimiento, cursor, velocidad y grado de información de criaturas.
- Cursores diferenciados para mover, volar, golpear, disparar, disparar con penalización, lanzar hechizo, operar máquina o mostrar objetivo inválido.

**Lección para el prototipo:** “quién actúa”, “dónde puede ir”, “qué objetivos puede golpear”, “qué ocurrirá al confirmar” y “qué resultado se aplicó” son cinco datos distintos. Tienen que ser legibles simultáneamente y con señal visual/sonora breve. Mantener el tablero entero a la vista es una mejora responsive nuestra respecto a una interfaz fija de la época.

## 8. Objetivos, derrota, campañas y modos

- Un escenario puede usar conquista total como condición o un objetivo propio: encontrar/transportar objeto, reunir recursos/criaturas, mejorar una ciudad, construir un edificio especial, derrotar un personaje, capturar ubicación o limpiar determinados sitios.
- Puede establecer derrotas específicas: perder un héroe o ciudad concreta, alcanzar límite de tiempo, quedarse sin ciudades y sin héroes u otra condición escrita.
- La selección de misión expone descripción, aliados/enemigos, dificultad, objetivo, derrota y bonos iniciales.
- Una campaña enlaza mapas y escenas. Puede trasladar héroes, objetos o progresión; no tiene por qué ser un conjunto lineal de pantallas idénticas. El mapa de campaña puede ofrecer elección de territorio/misión.
- Modo de un escenario busca una partida autocontenida. Multijugador agrega asignación de colores, CPU/personas, equipos, chat y acuerdos de comercio/turno.
- HoMM III trae tutorial, opciones, guardado/carga, puntuación y editores externos además de la partida.

## 9. Qué aporta cada expansión al marco de referencia

| Edición/contenido | Aporte relevante para el análisis |
|---|---|
| *Restoration of Erathia* | Ocho pueblos base, héroes, mapa, turnos, economía, campaña, combate y pantallas descritas arriba. |
| *Armageddon’s Blade* | Nueve.º pueblo Conflux y criaturas/héroes nuevos; seis campañas nuevas y 38 escenarios; generador aleatorio de mapas; editores de mapas y campañas; puertas de misión, nuevos encargos de refugio y posibilidad de guarnecer minas. [Manual de Armageddon’s Blade](https://heroes3wog.net/download/%5BHeroes%25203%5D%2520Armageddons%2520Blade%2520Manual.pdf#page=4) |
| *The Shadow of Death* | Campañas adicionales y artefactos combinados, formados por piezas que conservan sus aportes individuales y añaden un efecto conjunto. El manual de expansión también registra cambios de mapa/asedio y contenido de edición. [Manual de Shadow of Death](https://www.staroceans.org/hero3/Shadow_of_Death_Manual) · [Ejemplo de referencia de artefactos combinados](https://heroes.wikioasis.org/wiki/Shadow_of_Death_Manual_Page_26) |
| *Horn of the Abyss* y mods | Expansiones de comunidad con contenido y reglas propias; quedan fuera de esta auditoría de HoMM III oficial. |

La fuente de *Armageddon’s Blade* lista expresamente generador, editores, Conflux, misiones y objetos nuevos. La página del producto Complete confirma que incluye AB y SoD. [Manual de AB](https://heroes3wog.net/download/%5BHeroes%25203%5D%2520Armageddons%2520Blade%2520Manual.pdf#page=4) · [GOG Complete](https://www.gog.com/en/game/heroes_of_might_and_magic_3_complete_edition)

## 10. Comparación con Las Cenizas del Umbral

| Sistema | HoMM III de referencia | Nuestro proyecto hoy | Dirección de diseño acordada |
|---|---|---|---|
| Mapa y navegación | Mapa dominante, minimapa, lista de héroes/ciudades, rutas, niebla, cursor semántico y estado contextual | Mapa único de prototipo, minimapa, ruta, lugares ilustrados, columna derecha, tiempo y recursos | Mantener mapa como pantalla central y usar entrada contextual a combate/ciudad. Habilitar alternancia de varios héroes luego. |
| Encuentros | Fuerza anticipable con inspección; combate emerge al acercarse/atacar | Avatares y composición/cantidad por hover/foco; ataque abre combate | Mantener el dato previo al combate, claro en mouse y teclado; completar alternativa touch con panel persistente. |
| Ciudad | Vista panorámica, sala de obras, reclutamiento, gremio, mercado, guarnición y defensa | Panorama, costos/requisitos, una obra por día, catálogo, mejoras y traslado de tropas | Completar defensa real y reserva semanal. Incorporar vistas de edificio y resultado de reclutamiento. |
| Tropas | Siete grupos por héroe/guarnición, una especie por grupo, progresión por mejora de criatura y semanalidad | Seis unidades humanas iniciales con evolución, disponibilidad de castillo | Mantener el roster original de seis roles: cuatro tipos de tropa, asedio y criatura mítica. No copiar siete niveles. |
| Héroes | Cuatro estadísticas, habilidades secundarias, especialidad, moral/suerte, magia y equipo | Atributos propios, hechizos, especialización y ranuras de vestimenta ampliadas | Completar pantalla de ficha/selección múltiple sin abandonar la estructura de juego propia. |
| Combate | Hexágonos, foco de unidad, rango, cuerpo a cuerpo/a distancia, espera/defensa, magia, máquinas y asedio | Tres escenarios de distinto tamaño, unidad activa, movimiento/ataque/magia, preview, eventos y FX de impactos | Hacer más evidente la acción y el destinatario, con efectos breves, información de daño y accesibilidad para movimiento reducido. |
| Campaña | Misiones enlazadas con condiciones, bonos y posibles herencias | Campaña guiada por historia en una demo inicial | Priorizar narrativa, objetivos y consecuencias propias en lugar de campaña sandbox/multijugador al principio. |
| UI y controles | Hover, clic derecho de información, texto contextual, símbolos/colores de disponibilidad, estado persistente | Responsive M3, tipografía aumentada, estados de foco/teclado, pantallas sin desplazamiento global | Mantener paleta de juego legible, objetivos WCAG/M3 donde correspondan y convertir hover en detalle accesible en touch. |

## 11. Checklist de investigación y aplicación

- [x] Identificar pantallas principales, subventanas y flujo entre ellas.
- [x] Registrar la distribución del mapa, vista de ciudad, edificio, reclutamiento y tablero.
- [x] Cubrir turnos, recursos, producción, control territorial, niebla, rutas, agua y subsuelo.
- [x] Cubrir progreso de héroe, habilidades, magia, artefactos, tropas y guarniciones.
- [x] Cubrir combate normal, asedio, mar, turnos de unidades, órdenes y resultado.
- [x] Separar juego base, expansiones oficiales y mods de comunidad.
- [ ] Especificar defensa del castillo en nuestro juego desde el mapa hasta el resultado del asedio.
- [ ] Definir exactamente qué datos de ejército, estado, edificios e ingresos aparecen siempre en cada breakpoint.
- [ ] Añadir varias fichas de héroes y transferencia entre ellos; definir límites, coste y UX de viaje.
- [ ] Definir el calendario de reclutamiento, guardias, crecimiento y reposición de los seis roles de tropa.
- [ ] Diseñar estados de una ubicación: no vista, descubierta, inspeccionada, bloqueada, visitada, agotada, reclutable, capturada y hostil.
- [ ] Diseñar ventana de resultado/postcombate y actualización de misión/campaña.
- [ ] Hacer un pase de accesibilidad de mapa, tooltips, combate, objetivos y controles táctiles.

## Fuentes consultadas

1. *Heroes of Might and Magic III: The Restoration of Erathia — Player Manual* (1999), copia publicada junto a HoMM III en Steam. Fuente primaria para interfaz, reglas, habilidades, unidades, magia, ciudades, combate, victoria/derrota, opciones y multijugador: [PDF del manual](https://steamcdn-a.akamaihd.net/steam/apps/297000/manuals/BONUS_Heroes_of_Might_and_Magic_III_HDEdition_OldManual1999_EN.pdf).
2. *Heroes III: Armageddon’s Blade Manual*, manual de expansión, copia archivada: [PDF](https://heroes3wog.net/download/%5BHeroes%25203%5D%2520Armageddons%2520Blade%2520Manual.pdf).
3. GOG, ficha de *Heroes of Might and Magic III: Complete*: [ficha oficial del producto](https://www.gog.com/en/game/heroes_of_might_and_magic_3_complete_edition).
4. *The Shadow of Death Manual*, copia archivada: [manual](https://www.staroceans.org/hero3/Shadow_of_Death_Manual). Referencia de página del manual sobre artefactos combinados: [página 26](https://heroes.wikioasis.org/wiki/Shadow_of_Death_Manual_Page_26).
