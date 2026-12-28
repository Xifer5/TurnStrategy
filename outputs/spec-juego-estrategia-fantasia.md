# Spec inicial: estrategia de fantasía medieval 2D

**Versión:** 0.1  
**Estado:** base de diseño; las decisiones marcadas como abiertas se pueden cambiar.

**Referencia narrativa vigente:** [Historia base del mundo y la campaña](historia-base-del-mundo-y-campana.md). La premisa del rey envenenado y Mara como aprendiz de hechicera sustituye el argumento anterior. Las propuestas narrativas de las secciones 14, 19 y 26 y la caracterización inicial de la sección 25 describen el borrador que usa el prototipo; deben adaptarse a esta nueva base antes de continuar escribiendo escenas. La actualización documental todavía no cambia los diálogos ni el perfil jugable.

## 1. Visión

Juego web 2D de estrategia por turnos, exploración y combate táctico. El jugador dirige héroes y ejércitos, explora un mundo de fantasía medieval, desarrolla castillos y completa una campaña guiada por la historia.

La inspiración es el género de estrategia de héroes y castillos. El mundo, la historia, los nombres, el arte y las reglas serán propios.

## 2. Decisiones acordadas

- [x] Juego para un jugador contra facciones y enemigos controlados por el juego.
- [x] Campaña guiada por historia.
- [x] El grifo es la criatura mítica de la facción humana.
- [ ] La campaña y sus sistemas se desarrollarán primero como prototipo web 2D.

## 3. Pilares de diseño

1. **Exploración con decisiones:** el mapa ofrece caminos, recursos, peligros y lugares con consecuencias.
2. **Progresión con identidad:** héroes, tropas y facciones mejoran de maneras reconocibles.
3. **Combate táctico legible:** el terreno, el posicionamiento y las habilidades importan.
4. **Historia integrada al juego:** misiones y eventos guían al jugador y dan contexto a sus decisiones.

## 4. Ciclo principal

- [ ] Explorar el mapa con héroes y gastar movimiento durante el turno.
- [ ] Recoger recursos, encontrar equipo y visitar lugares.
- [ ] Completar objetivos de misión y descubrir nuevas zonas.
- [ ] Desarrollar castillos y reclutar tropas.
- [ ] Mejorar héroes, ejércitos y habilidades.
- [ ] Resolver encuentros mediante combate, diplomacia, pago u otras reglas que se definan.
- [ ] Finalizar el turno y procesar la producción y las acciones de enemigos.
- [ ] Avanzar a la siguiente etapa de la campaña.

## 5. Pantallas y sistemas

### 5.1 Mapa de aventura

- [ ] Vista 2D de terreno, rutas, obstáculos y regiones.
- [ ] Avatares de héroes y movimiento limitado por turno.
- [ ] Niebla de guerra y descubrimiento de zonas.
- [ ] Recursos, tesoros, criaturas, misiones y sitios capturables.
- [ ] Paneles de estado para héroe, ejército, misión y turno.
- [ ] Interacciones con lugares: explorar, recoger, combatir, reclamar o activar una misión.

### 5.2 Castillo

- [ ] Edificios construibles y mejorables.
- [ ] Producción de recursos y reclutamiento de unidades.
- [ ] Edificios y tropas propios de cada facción.
- [ ] Mejoras de defensa y opciones de gestión.
- [ ] Reglas de coste, límite de construcción y frecuencia por definir.

### 5.3 Combate

- [ ] Tablero táctico de casillas hexagonales.
- [ ] Tamaño y forma del tablero variables según escenario.
- [ ] Turnos de unidades, movimiento, ataque y habilidades.
- [ ] Terrenos y obstáculos con efectos tácticos.
- [ ] Hechizos y habilidades de héroe integrados en el turno.
- [ ] Victoria, derrota, retirada y efectos sobre unidades supervivientes.
- [ ] Interfaz para inspeccionar atributos, alcance, efectos y orden de turno.

## 6. Héroes

### Atributos base

- [ ] Ataque.
- [ ] Defensa.
- [ ] Puntos de vida.
- [ ] Puntos de magia.
- [ ] Estamina.
- [ ] Nivel y experiencia.

### Progresión y especialización

- [ ] Tipos de héroe con funciones o estilos distintos.
- [ ] Diferencias de atributos según tipo, raza/facción y alineación.
- [ ] Mejoras al subir de nivel.
- [ ] Habilidades que afecten al héroe, sus tropas o la exploración.
- [ ] Algunos héroes pueden aprender hechizos.
- [ ] Especialización en tipos de magia, mejorable por nivel, estudio y hallazgos.
- [ ] Estudios, entrenadores o lugares de aprendizaje en el mapa.

### Equipo

- [ ] Casco.
- [ ] Armadura.
- [ ] Pantalón.
- [ ] Botas.
- [ ] Guantes.
- [ ] Arma de mano derecha.
- [ ] Objeto de mano izquierda.
- [ ] Amuleto.
- [ ] Anillo de mano derecha.
- [ ] Anillo de mano izquierda.
- [ ] Objetos con efectos claros sobre atributos, magia o habilidades.

## 7. Tropas y facciones

Cada facción tendrá, como objetivo de diseño, **cuatro tropas regulares, una unidad de asedio y una criatura mítica**. Las tropas podrán evolucionar a niveles superiores.

Facciones para la primera versión de contenido:

- [ ] Humanos.
- [ ] Orcos.
- [ ] No muertos.
- [ ] Elfos.
- [ ] Enanos.
- [ ] Demonios.

### Roster humano acordado como base

- [ ] Lanceros.
- [ ] Arqueros.
- [ ] Espadachines.
- [ ] Caballeros.
- [ ] Unidad de asedio (tipo por definir).
- [x] Grifo como criatura mítica.

Para cada unidad habrá que definir coste, atributos, movimiento, ataque, habilidades, rol, evolución y disponibilidad en edificios.

## 8. Historia y campaña

- [x] Estructura de campaña guiada por historia.
- [ ] Premisa y conflicto principal.
- [ ] Protagonista o grupo de héroes.
- [ ] Antagonista y motivaciones.
- [ ] Capítulos, objetivos principales y misiones secundarias.
- [ ] Eventos narrativos en mapa, castillo y combate.
- [ ] Consecuencias de decisiones y resultados de misión.
- [ ] Introducción gradual de facciones, sistemas y amenazas.

## 9. Alcance de la primera versión jugable

Construir una rebanada vertical pequeña que pruebe el ciclo completo antes de producir mucho contenido:

- [ ] Una misión inicial de campaña.
- [ ] Un mapa pequeño con movimiento, niebla, recursos y lugares interactivos.
- [ ] Un héroe con progresión básica y algunos espacios de equipo.
- [ ] Un castillo humano con pocas construcciones y reclutamiento.
- [ ] Unidades humanas iniciales y una evolución sencilla.
- [ ] Un combate hexagonal con terreno, turnos, ataques y resultado persistente.
- [ ] Un enemigo controlado por el juego.
- [ ] Guardado y carga de la partida.

Después de probar este ciclo, ampliar contenido y sistemas. Las seis facciones y todos los espacios de equipo son objetivos de diseño, no requisitos para el primer prototipo.

## 10. Etapas de trabajo

1. **Reglas base:** recursos, turnos, movimiento, victoria, derrota y estructura de campaña.
2. **Prototipo del mapa:** movimiento, interacción, descubrimiento y objetivos.
3. **Castillo inicial:** economía, edificios y reclutamiento.
4. **Combate:** tablero hexagonal, turnos, terreno y resolución.
5. **Héroes:** niveles, atributos, habilidades y equipo.
6. **Contenido:** unidades, facciones, mapas y misiones.
7. **Historia y presentación:** narrativa, interfaz, arte, sonido y efectos.
8. **Balance y acabado:** claridad, ritmo, dificultad y corrección de problemas.

## 11. Propuesta de reglas base (pendiente de validar)

### Tiempo y turnos

- Un turno del jugador equivale a **un día**.
- En el día, el jugador mueve héroes, gestiona castillos y resuelve encuentros.
- Al pulsar **Terminar día**, se renueva el movimiento de los héroes, se produce el ingreso diario y actúan los enemigos.
- Para el prototipo, los edificios y reclutas estarán disponibles al pagar el coste; dejamos la construcción semanal y las colas para una etapa posterior.

### Recursos

- **Oro:** reclutar tropas, contratar servicios y pagar la mayoría de costes.
- **Madera:** edificios y máquinas de asedio.
- **Piedra:** edificios y defensas.
- **Esencia:** magia, estudios y mejoras poco comunes.
- Cada recurso se muestra en una barra persistente; minas y edificios especiales producen recursos al terminar el día.
- No añadimos comida ni mantenimiento de ejército al prototipo, para que la economía inicial sea fácil de entender.

### Movimiento y exploración

- Cada héroe tiene una cantidad de movimiento por día, modificada por terreno, habilidades y objetos.
- El movimiento se gasta al desplazarse por el mapa; una interacción puede consumir movimiento adicional si el lugar lo indica.
- Un héroe que llega a un punto de interés puede inspeccionarlo y elegir una acción.
- La niebla oculta lugares y enemigos hasta que el héroe se acerca.
- Si un héroe inicia combate, el mapa queda pausado hasta resolverlo.

### Misiones y resultados

- Cada misión define un objetivo principal visible y puede tener objetivos opcionales.
- Los objetivos pueden combinar explorar, visitar, defender, rescatar, derrotar o capturar.
- Al completar el principal, se muestra el resultado narrativo y se desbloquea el siguiente capítulo.
- La derrota puede ocurrir al fallar una condición explícita de misión o al perder al héroe requerido, según lo que esa misión indique.
- Las recompensas pueden incluir recursos, objetos, experiencia, tropas o cambios en la historia.

### Héroes derrotados

- Propuesta para campaña: si el ejército pierde, el héroe queda herido y vuelve al último castillo aliado disponible; algunas tropas se pierden y la misión puede imponer una consecuencia.
- Si no existe un castillo aliado o la misión tiene una condición de derrota especial, se aplica la regla definida por esa misión.
- La campaña puede tener puntos de guardado por capítulo; el guardado manual también estará disponible en la partida.

### Combate y persistencia

- El combate se resuelve en un tablero hexagonal con turnos alternados por unidades o grupos de unidades; falta decidir cuál.
- El ejército que gana conserva las unidades sobrevivientes y las bajas se aplican al mapa.
- El héroe aporta habilidades y magia, pero su derrota no equivale automáticamente a la muerte permanente.
- Retirarse permite conservar al héroe, con un coste que definiremos al balancear.

## 12. Decisiones pendientes más importantes

- [ ] Validar el turno diario y los cuatro recursos propuestos.
- [ ] Elegir iniciativa de combate: turnos por unidad o por ejército.
- [ ] Definir coste y efecto de retirarse.
- [ ] Validar las doctrinas de alineación y sus pasivas propuestas.
- [ ] Definir evolución de tropas: experiencia, edificio, coste o combinación.
- [ ] Definir qué hacen estamina y magia fuera del combate.
- [ ] Escribir la premisa de la primera campaña.

## 13. Propuesta de combate táctico (pendiente de validar)

### Orden y rondas

- Se usa iniciativa global: las unidades actúan una vez por ronda, de mayor a menor iniciativa.
- La iniciativa se basa principalmente en velocidad de unidad; efectos y habilidades pueden modificarla.
- Si dos unidades empatan, primero actúa el bando del jugador; el orden de unidades empatadas se decide de forma estable.
- Al terminar de actuar todas las unidades vivas, comienza una nueva ronda.
- El héroe no ocupa una casilla: apoya al ejército con una acción de héroe por ronda, como lanzar un hechizo o activar una habilidad.

### Activación de unidad

- En su activación, una unidad puede moverse y realizar una acción si su habilidad lo permite.
- Acciones básicas: atacar, usar habilidad, defender o esperar.
- Las unidades tienen alcance de movimiento, alcance de ataque y atributos visibles.
- Una pila representa varias criaturas del mismo tipo; su cantidad y vida restante se conservan al volver al mapa.
- Cada casilla puede contener una pila. El tamaño del tablero y la colocación inicial dependen del escenario.

### Terreno y tamaño

- El prototipo comienza con una cuadrícula hexagonal estándar y pocos tipos de terreno.
- Propuesta de tamaños: escaramuza 8×6, batalla normal 10×8 y batalla importante 12×10 hexágonos.
- El terreno puede bloquear el paso, cambiar el coste de movimiento o dar una ventaja defensiva.
- La interfaz debe mostrar movimientos posibles y objetivos de ataque antes de confirmar la acción.

### Resultado

- Se gana al eliminar las unidades enemigas o cumplir una condición especial del escenario.
- Retirarse termina el combate y aplica la regla de retirada definida por la misión.
- El resultado actualiza tropas sobrevivientes, bajas, experiencia y objetivos de campaña.

## 14. Semilla narrativa propuesta (pendiente de validar)

**Título provisional:** *Las Cenizas del Umbral*.

Una serie de señales antiguas vuelve a encenderse en la frontera humana. La protagonista, una heroína recién nombrada guardiana de una fortaleza, recibe la misión de investigar una ruta comercial desaparecida. Allí encuentra indicios de que alguien está rompiendo los sellos que mantenían dormida una fuerza bajo las montañas. Las otras facciones también buscan esos lugares: algunas quieren protegerlos, otras aprovechar su poder.

La primera misión enseña exploración, gestión de un castillo y un combate pequeño. Sus objetivos son localizar a la caravana perdida, recuperar un mapa de ruinas y decidir si se rescata a los supervivientes o se asegura primero la fortaleza. La elección puede cambiar una recompensa o una escena posterior, sin crear rutas de campaña completamente distintas en el prototipo.

Elementos por definir:

- [ ] Nombre, carácter y trasfondo de la protagonista.
- [ ] Qué es la fuerza sellada y quién está rompiendo los sellos.
- [ ] Papel de cada facción en el conflicto.
- [ ] Tono de la historia: aventura luminosa, fantasía oscura o mezcla.
- [ ] Efecto concreto de la primera decisión narrativa.

## 15. Roster provisional de facciones

Los nombres y roles siguientes son una primera guía de identidad; no fijan todavía atributos, costes ni habilidades.

| Facción | Tropas regulares (4) | Asedio | Criatura mítica |
| --- | --- | --- | --- |
| Humanos | Lanceros (línea), arqueros (distancia), espadachines (ataque flexible), caballeros (movilidad y carga) | Trebuchet | Grifo |
| Orcos | Saqueadores (rápidos), arqueros de guerra (distancia), quebrantahuesos (línea pesada), jinetes de jabalí (carga) | Ariete blindado | Roc de tormenta |
| No muertos | Esqueletos (baratos y numerosos), arqueros sepulcrales (distancia), guardias de tumba (defensa), espectros (movilidad y debilitamiento) | Lanzacráneos | Dragón de osario |
| Elfos | Exploradores (movilidad), arqueros de dosel (distancia), guardianes (defensa), jinetes ciervo (carga y flanqueo) | Lanzavirotes de madera viva | Dragón del bosque |
| Enanos | Guardias de escudo (defensa), ballesteros (distancia), martilleros (romper defensas), mineros acorazados (avance) | Cañón de cantera | Coloso de magma |
| Demonios | Diablillos (hostigamiento), brujos de ceniza (distancia y magia), mastines infernales (carga), heraldos ígneos (élite de línea) | Forja móvil | Devorador del umbral |

### Reglas para completar cada unidad

- [ ] Estadísticas: vida, ataque, defensa, daño, velocidad, movimiento e iniciativa.
- [ ] Rol táctico y debilidad reconocible.
- [ ] Habilidad propia y condición de uso.
- [ ] Nivel inicial y ruta de evolución.
- [ ] Coste de reclutamiento y edificio necesario.
- [ ] Arte y animaciones legibles en mapa y tablero.

La criatura mítica debe sentirse excepcional y aparecer en menor cantidad; la unidad de asedio sirve para una función táctica clara y no sustituye a una tropa normal.

## 16. Humanos: unidades y edificios (propuesta de diseño)

### Escala provisional de atributos

Para el primer balance se puntúa cada estadística de 1 a 5. Es una escala comparativa, no los valores finales de daño ni de vida. El alcance indica cuántos hexágonos puede atacar una unidad sin moverse.

| Unidad | Ataque | Defensa | Aguante | Movimiento | Iniciativa | Alcance | Rol |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Lancero | 3 | 3 | 3 | 2 | 3 | 1 | Línea defensiva; frena cargas |
| Arquero | 2 | 1 | 1 | 3 | 4 | 4 | Daño a distancia; vulnerable en melee |
| Espadachín | 3 | 2 | 3 | 3 | 3 | 1 | Línea flexible; puede atacar o proteger |
| Caballero | 4 | 3 | 4 | 4 | 4 | 1 | Carga rápida; alto coste |
| Trebuchet (asedio) | 5 | 1 | 3 | 1 | 1 | 5 | Daño a distancia; fuerte contra fortificaciones |
| Grifo (mítico) | 5 | 4 | 5 | 5 | 5 | 1 | Ataque aéreo y presión sobre la retaguardia |

### Evolución y habilidades

- **Lanceros → Guardias de pica:** ganan defensa y una reacción de contraataque cuando una unidad enemiga entra en su zona frontal. Su habilidad de formación reduce el daño de una carga.
- **Arqueros → Arqueros de la corona:** ganan alcance o precisión y pueden preparar una descarga que castiga a una unidad que termina su movimiento expuesta.
- **Espadachines → Capitanes de espada:** ganan resistencia y pueden elegir entre un golpe ofensivo o una postura que protege a una unidad aliada cercana.
- **Caballeros → Caballeros juramentados:** ganan aguante; su carga hace daño adicional si recorren varios hexágonos despejados antes de atacar.
- **Trebuchet → Trebuchet reforzado:** aumenta su eficacia contra murallas y estructuras. Sigue siendo lento y vulnerable si una tropa enemiga llega hasta él.
- **Grifo → Grifo ancestral:** evolución de alto coste y disponibilidad limitada; mejora su aguante y permite una embestida aérea. No atraviesa unidades ni termina su movimiento en una casilla ocupada.

Las unidades regulares necesitan el edificio de entrenamiento para evolucionar. La evolución consume oro y requiere que el castillo tenga ese edificio; las reglas exactas de coste y tiempo se decidirán al probar la economía.

### Edificios humanos

| Edificio | Función | Desbloqueo propuesto |
| --- | --- | --- |
| Ayuntamiento | Ingreso base de oro; edificio inicial | Inicial |
| Cuartel | Recluta lanceros y espadachines | Inicial |
| Galería de tiro | Recluta arqueros | Cuartel |
| Establos | Recluta caballeros | Cuartel + Galería de tiro |
| Taller de asedio | Recluta y mejora el trebuchet | Cuartel + producción de piedra |
| Aerie real | Recluta grifos; producción limitada | Establos + edificio de prestigio |
| Patio de armas | Evoluciona tropas regulares | Cuartel + Galería de tiro |
| Bastión | Mejora las defensas durante asedios | Ayuntamiento mejorado |

### Lista de verificación para cerrar esta facción

- [ ] Confirmar si la escala comparativa de 1 a 5 sirve para diseñar unidades.
- [ ] Definir cuántas unidades de cada tipo se pueden reclutar por semana o por día.
- [ ] Definir los costes en oro y materiales para reclutar y evolucionar.
- [ ] Decidir si el trebuchet puede atacar castillos en el mapa o solo durante el combate.
- [ ] Definir disponibilidad de grifos: límite de reclutamiento, coste y condición del Aerie.
- [ ] Diseñar las habilidades con reglas exactas para el prototipo de combate.

## 17. Héroes: rol, atributos y progresión (propuesta)

### Presencia en combate

- El héroe aparece como una pieza de mando en el campo de batalla y ocupa una casilla propia.
- Puede moverse, usar una habilidad o lanzar un hechizo en su activación. No reemplaza a las tropas ni cuenta como pila.
- El héroe puede ser objetivo de ataques. Las tropas aliadas pueden protegerlo bloqueando el paso o amenazando a quien intenta acercarse.
- Si llega a cero puntos de vida, queda fuera del combate y el ejército puede seguir luchando. Si gana el ejército, el héroe vuelve herido; si pierde, aplica la regla de derrota de campaña.
- La casilla del héroe debe ser distinta visualmente y las reglas de ocupación deben evitar que bloquee accidentalmente a sus propias tropas.

### Estadísticas y función

| Estadística | Función propuesta |
| --- | --- |
| Ataque | Aumenta el daño físico de las tropas bajo su mando. |
| Defensa | Reduce el daño recibido por esas tropas. |
| Vida | Puntos de vida del héroe en combate. |
| Magia | Reserva para lanzar hechizos; se recupera al descansar o mediante lugares y objetos. |
| Estamina | Reserva para movimiento especial y habilidades físicas del héroe; se recupera al empezar un nuevo día. |
| Poder mágico | Determina la fuerza o duración de hechizos. |

Ataque y defensa modifican al ejército con una fórmula simple y limitada, para que un héroe fuerte ayude sin volver invulnerables a las tropas. Poder mágico se mantiene separado de los puntos de magia: uno es potencia y el otro es reserva.

### Arquetipos iniciales de héroe

- **Comandante:** potencia tropas de línea y puede proteger una unidad aliada.
- **Explorador:** mejora movimiento por el mapa, iniciativa y reconocimiento.
- **Arcanista:** empieza con más magia y aprende hechizos con mayor facilidad.
- Cada héroe tiene una facción y alineación, pero el arquetipo define su función principal.
- Para la primera misión se recomienda un héroe humano explorador que gane una primera elección de especialización tras subir de nivel.

### Nivel y aprendizaje

- El héroe gana experiencia al explorar, completar objetivos y participar en combates.
- Al subir de nivel, el jugador elige una mejora entre dos opciones.
- Las mejoras se reparten entre atributos principales, habilidades de mando, exploración y escuelas de magia.
- Algunos hechizos se aprenden por nivel; otros requieren visitar un lugar, estudiar en un edificio o encontrar un objeto.
- Los estudios consumen tiempo, recursos o una oportunidad de acción; el coste exacto queda pendiente.

### Equipo

- Cada objeto ocupa uno de los espacios definidos en la sección de equipo.
- Bonos del mismo tipo se suman con límites de balance; efectos únicos no se duplican.
- El objeto debe mostrar qué atributo, habilidad o hechizo modifica antes de equiparlo.
- La mano izquierda puede aceptar escudo, foco mágico u objeto secundario, según las restricciones del héroe.

### Pendientes del sistema de héroes

- [ ] Confirmar que el héroe ocupa una casilla y puede recibir ataques directos.
- [ ] Definir tamaño de la reserva de vida, magia y estamina.
- [ ] Decidir cómo se recupera la vida del héroe entre combates.
- [ ] Definir las escuelas de magia y qué héroes pueden aprender cada una.
- [ ] Definir las consecuencias de historia asociadas a las doctrinas.
- [ ] Diseñar los primeros tres héroes de campaña y sus especializaciones.

## 18. Magia: escuelas y aprendizaje (propuesta)

### Reglas generales

- Un hechizo cuesta puntos de magia y consume la acción del héroe durante su activación.
- El héroe puede lanzar como máximo un hechizo por ronda; algunas habilidades pueden reemplazarlo, pero no otorgar un lanzamiento extra.
- Cada hechizo indica objetivo, alcance, coste, duración y si puede usarse en combate, en el mapa o en ambos.
- Los hechizos de combate afectan unidades, casillas o al héroe; los de aventura afectan movimiento, exploración o interacciones.
- Subir de nivel no entrega todos los hechizos automáticamente: abre opciones según escuela y especialización.

### Escuelas iniciales

| Escuela | Enfoque | Ejemplos iniciales |
| --- | --- | --- |
| Elemental | Daño directo y control de zonas | **Chispa:** daño a una unidad. **Muro de brasas:** crea una barrera temporal en casillas contiguas. |
| Vital | Protección, recuperación y resistencia | **Remiendo:** restaura vida a una unidad viva. **Bastión verde:** aumenta defensa durante una ronda. |
| Umbral | Debilitamiento, miedo y efectos sobre iniciativa | **Velo:** reduce la precisión de una unidad. **Sujeción:** reduce movimiento durante una ronda. |
| Arcana | Movimiento, detección y manipulación mágica | **Paso breve:** mueve al héroe a una casilla visible libre. **Revelar:** descubre una zona cercana del mapa. |

Los nombres son provisionales. Ninguna facción queda bloqueada a una sola escuela; la facción y alineación pueden orientar afinidades y acceso a entrenadores, mientras el héroe conserva opciones para desarrollar una segunda escuela.

### Maestría y especialización

- Cada escuela tiene tres grados: **iniciado, adepto y maestro**.
- El héroe empieza con afinidad en una escuela o la elige al subir de nivel.
- La experiencia de uso y el estudio en lugares o edificios especiales desbloquean grados superiores.
- Cada grado mejora una propiedad de la escuela: potencia, duración, alcance o coste. No todas las mejoras aplican a cada hechizo.
- Un héroe puede aprender hechizos de más de una escuela, pero la maestría requiere invertir niveles y oportunidades de estudio.
- Los objetos mágicos pueden dar acceso temporal a un hechizo o mejorar una escuela; no reemplazan el aprendizaje permanente.

### Estudio y recuperación

- Santuarios, bibliotecas y maestros del mapa permiten aprender hechizos o avanzar una escuela.
- Una biblioteca de castillo puede ofrecer estudio cuando se construya.
- La esencia sirve como recurso para estudios o rituales; los puntos de magia son una reserva personal del héroe.
- Propuesta de prototipo: recuperar una cantidad pequeña de magia al comenzar cada día y recuperar el resto al descansar en un castillo aliado o posada.
- La estamina se reserva para habilidades físicas y acciones especiales; se renueva al comenzar el día.

### Límites para el prototipo

- [ ] Implementar una escuela y dos hechizos, uno ofensivo y uno de utilidad.
- [ ] Mantener los efectos cortos y visibles en el tablero.
- [ ] Mostrar coste y resultado esperado antes de lanzar.
- [ ] Evitar efectos que obliguen a llevar cuenta oculta o tengan duración excesiva.
- [ ] Ajustar el número de escuelas y ritmo de maestría después de probar el combate.

## 19. Misión 1: La ruta desaparecida (propuesta)

### Propósito

Presentar el mundo y enseñar, en una misión corta, el movimiento por el mapa, la gestión básica del castillo, el primer combate y una decisión con una consecuencia acotada.

### Premisa y personajes

- El jugador controla a una heroína humana recién nombrada guardiana del **Bastión de Cantoalba** (nombre provisional).
- La ruta comercial hacia el norte dejó de enviar señales. El consejo ordena investigar antes de que la frontera quede aislada.
- La caravana fue atacada cerca de un observatorio antiguo. Las marcas encontradas allí se parecen a las de los sellos que empiezan a despertar.
- Primeros personajes: heroína protagonista, castellano/a que da la misión y una persona superviviente que puede ser rescatada.

### Objetivos

**Principal:** explorar el observatorio y recuperar la tablilla con el mapa de las ruinas.

**Opcional:** rescatar a las personas de la caravana antes de tomar la tablilla.

**Resultado de misión:** completar el objetivo principal desbloquea el siguiente capítulo. El opcional cambia la recompensa y una escena posterior, sin bifurcar toda la campaña.

### Secuencia propuesta

1. **Informe en el bastión:** conversación breve y primer objetivo. El jugador revisa ejército y recursos.
2. **Exploración:** seguir la ruta, revelar niebla y encontrar madera y una estructura que enseña a inspeccionar lugares.
3. **Rastro de la caravana:** elegir entre perseguir a los atacantes directamente o desviarse para rescatar supervivientes. El desvío consume movimiento y puede requerir un combate pequeño.
4. **Primer combate táctico:** luchar contra saqueadores humanos contratados por una figura desconocida. El tablero introduce una cobertura y una elevación sencilla.
5. **Observatorio:** resolver una interacción corta, recuperar la tablilla y leer la primera pista sobre los sellos.
6. **Regreso o cierre:** se registra el resultado, la recompensa y el nuevo destino de campaña.

### Mapa y contenido mínimo

- Un castillo humano inicial.
- Una ruta principal y un desvío opcional.
- Un punto de recursos, una estructura de información, el lugar de la caravana y el observatorio.
- Un encuentro de combate obligatorio y, si el jugador toma el desvío, un encuentro opcional.
- La misión puede cerrarse en el observatorio; no se obliga a recorrer el mapa de vuelta si eso no aporta una decisión interesante.

### Recompensas y consecuencias

- Recuperar la tablilla entrega experiencia y el objetivo del capítulo siguiente.
- Rescatar supervivientes concede una recompensa adicional (propuesta: recursos o acceso a reclutas) y una línea de diálogo posterior.
- Si se omite el rescate, la campaña continúa, pero se pierde esa recompensa y la escena asociada.
- La misión no presenta una derrota permanente: enseña la retirada y la recuperación del héroe.

### Lista de comprobación de la misión

- [ ] Escribir diálogos breves para apertura, superviviente y cierre.
- [ ] Crear objetivos visibles y actualizarlos al descubrir lugares.
- [ ] Preparar ejército inicial y dificultad del combate obligatorio.
- [ ] Definir exactamente qué desbloquea la tablilla.
- [ ] Añadir una escena distinta según se haya rescatado o no a la caravana.
- [ ] Asegurar que se puede completar sin encontrar el objetivo opcional.

## 20. Plan del prototipo web

### Navegación principal

1. **Inicio de campaña:** empezar partida o continuar un guardado.
2. **Mapa de aventura:** pantalla principal; desde aquí se abre el castillo y se inicia un combate al entrar en un encuentro hostil.
3. **Castillo:** panel de edificios, recursos, reclutamiento y ejército de guarnición; cerrar devuelve al mismo estado del mapa.
4. **Combate:** pantalla táctica; al terminar, se vuelve al mapa con bajas, recompensas y objetivos actualizados.
5. **Pausa/menú:** guardar, cargar, revisar controles y volver al título.

### Presentación y controles

- El mapa de aventura usa una cuadrícula **cuadrada** para movimiento y lugares; el combate usa hexágonos. (Propuesta de diseño.)
- La vista del mapa ocupa la mayor parte de la pantalla; una barra fija muestra día, recursos y estado de la misión.
- Panel lateral o modal muestra información de héroe, ejército, lugar seleccionado y castillo.
- Clic o toque selecciona; confirmar una acción requiere una opción visible. El desplazamiento por el mapa puede ser clic en destino o casilla a casilla.
- El prototipo usa figuras y colores temporales; sprites, animaciones y sonido entran después de que el ciclo funcione.
- La interfaz debe adaptarse a escritorio y a una ventana estrecha, aunque el balance inicial se optimice para escritorio.

### Estado de partida

El estado guardable debe incluir, como mínimo:

- capítulo, misión, día y objetivos completados;
- recursos y decisiones narrativas;
- mapa, lugares descubiertos, niebla y control de estructuras;
- héroes, posición, atributos, experiencia, equipo, magia y estamina;
- castillos, edificios, guarniciones y tropas de héroes;
- estado de combate si se permite guardar durante la batalla.

Las reglas de juego deben estar separadas de la presentación: el mapa, castillo y combate leen y actualizan un estado común. Las animaciones o efectos visuales no deben ser los que deciden el resultado de una acción.

### Guardado

- Guardado manual desde pausa y guardado automático al completar objetivos o cerrar combate.
- Un guardado contiene versión del formato para que una futura actualización pueda detectar incompatibilidades.
- En el primer prototipo, guardar en el almacenamiento local del navegador es suficiente; no se requiere cuenta ni servidor.
- La pantalla de inicio ofrece continuar y empezar una campaña nueva.

### Orden de construcción

1. **Base de interfaz:** navegación entre pantallas, estado de partida y datos temporales.
2. **Mapa mínimo:** cuadrícula, héroe, movimiento, niebla y puntos interactivos.
3. **Economía y castillo:** barra de recursos, edificios básicos y reclutamiento.
4. **Combate:** tablero hexagonal, selección de unidad, movimiento, ataque, iniciativa y resultado.
5. **Conexión de ciclo:** entrar a combate desde el mapa y persistir bajas y recompensas.
6. **Misión 1:** objetivos, diálogo, rescate opcional, tablilla y final de capítulo.
7. **Héroe:** nivel, una habilidad, equipo básico y un hechizo.
8. **Guardado y pulido:** cargar partida, controles, claridad visual y corrección de errores.

### Criterios de aceptación del primer prototipo

- [ ] El jugador puede iniciar la misión y entender el primer objetivo.
- [ ] Puede mover al héroe, descubrir el mapa e interactuar con lugares.
- [ ] Puede abrir el castillo, gastar recursos y reclutar al menos dos tipos de unidad.
- [ ] Un encuentro hostil abre una batalla en hexágonos y la resolución modifica el estado del mapa.
- [ ] Puede terminar la misión principal con o sin cumplir el objetivo opcional.
- [ ] Al completar la misión se muestra una escena final y se registra el progreso.
- [ ] Puede guardar, cerrar y cargar la partida sin perder estado esencial.
- [ ] La interfaz distingue con claridad selección, movimiento posible, objetivo y resultado de cada acción.

### Fuera del primer prototipo

- [ ] Multijugador, cuentas o servicios en línea.
- [ ] Las seis facciones completamente jugables.
- [ ] Campaña ramificada con rutas extensas.
- [ ] Árboles grandes de magia, cientos de objetos o arte final.
- [ ] Diplomacia compleja, comercio entre jugadores o editor de mapas.

## 21. Arquitectura mínima y modelo de datos

### Separación de responsabilidades

- **Estado de campaña:** fuente de verdad de día, recursos, objetivos, héroes, castillos, mapa y progreso.
- **Reglas:** validan y resuelven acciones como mover, reclutar, construir, lanzar hechizos y combatir.
- **Pantallas:** presentan el estado y envían acciones; no calculan reglas económicas o de combate por su cuenta.
- **Contenido:** definiciones de unidades, edificios, hechizos, objetos, misiones y mapas separadas del código de presentación.
- **Guardado:** convierte el estado de campaña a un formato serializable y lo restaura al cargar.

### Entidades principales

- **Campaign:** versión de datos, capítulo, misión activa, día, resultado y decisiones narrativas.
- **PlayerResources:** cantidades de oro, madera, piedra y esencia.
- **Hero:** identidad, facción, arquetipo, posición, estadísticas, nivel, experiencia, equipo, hechizos y ejército.
- **ArmyStack:** tipo de unidad, cantidad, evolución y vida restante.
- **Castle:** posición, propietario, edificios, tropas de guarnición y producción.
- **MapLocation:** tipo, posición, estado de descubrimiento, dueño, interacción y recompensa.
- **Battle:** escenario, tamaño, terreno, participantes, iniciativa actual, ronda y condición de victoria.
- **Mission:** objetivos, condiciones de éxito/fracaso, escenas y recompensas.

### Acciones de juego

Las pantallas envían acciones explícitas al estado de campaña. Ejemplos: `MoveHero`, `EndDay`, `VisitLocation`, `RecruitUnit`, `BuildStructure`, `StartBattle`, `MoveStack`, `AttackTarget`, `CastSpell` y `CompleteObjective`.

Una acción inválida informa por qué no se puede realizar y no cambia el estado. Las acciones válidas actualizan el estado y generan un resultado legible para la interfaz, por ejemplo movimiento consumido, recurso gastado, daño aplicado o objetivo completado.

### Flujo de pantallas

- Cambiar a castillo o combate conserva el estado del mapa y la misión.
- Empezar combate crea una instancia táctica con tropas del encuentro y del héroe.
- Terminar combate escribe supervivientes, bajas, experiencia y recompensas de vuelta en la campaña.
- Cerrar o recargar el navegador restaura la última partida guardada y la pantalla segura más reciente.
- No se guardan animaciones en curso; al cargar, una acción se presenta ya resuelta o se restaura el último estado estable.

### Checklist de arquitectura

- [x] Definir estructuras de datos en un solo lugar y con identificadores estables.
- [ ] Mantener contenido de campaña y valores de balance fáciles de editar.
- [ ] Resolver acciones mediante reglas centrales compartidas por todas las pantallas.
- [ ] Evitar que la interfaz modifique directamente una unidad o recurso.
- [ ] Añadir versión al guardado y una ruta clara para reiniciar la campaña.
- [ ] Mostrar errores de acción con texto entendible para el jugador.

### Modelo de contenido v1

El prototipo carga `prototipo/faction-data.js` antes de la lógica de pantallas. `schemaVersion` identifica la versión del catálogo; los IDs estables conectan unidades, edificios, ejércitos guardados y escenas sin depender del texto visible.

- **Facción:** `id`, nombre, alineación, estado de implementación, catálogo de edificios, unidades y evoluciones.
- **Unidad:** `id`, nombre, categoría (`regular`, `siege`, `mythic` o `evolved`), nivel, rol, edificio de reclutamiento, icono, coste, tamaño del grupo, crecimiento semanal y perfil táctico de combate.
- **Edificio:** `id`, nombre, función, coste, requisitos, condición inicial y edificio que mejora.
- **Héroe:** `id`, nombre, facción, raza, alineación, arquetipo, retrato, posición y valores de inicio; sus ranuras de equipo y escuelas mágicas quedan declaradas junto a su perfil.
- **Evolución:** IDs de unidad inicial y mejorada, coste por integrante y resumen de cambio.

La facción Humana ya alimenta las pantallas de castillo y combate desde ese catálogo; el perfil inicial de Mara también establece sus estadísticas, magia y posición de inicio. Los Orcos ya tienen edificios, seis unidades base, sus seis evoluciones y una composición de patrulla construida desde los mismos datos. El prototipo presenta esa patrulla como encuentro opcional del capítulo II. Sus costes y atributos son valores iniciales de balance; las habilidades propias aún son descriptivas y no tienen reglas tácticas conectadas. No muertos, Elfos, Enanos y Demonios siguen planificados. Los edificios propios de otros castillos se mantienen asociados a su instancia hasta que se modele la propiedad de facción de cada ciudad.

## 22. Backlog inicial de desarrollo

Los elementos se ordenan por dependencia. Cada bloque debe producir algo visible y jugable antes de pasar al siguiente.

### M0 — Esqueleto jugable

- [ ] **DEV-01:** crear la página y un marco adaptable para la zona de juego y paneles.
- [ ] **DEV-02:** implementar navegación entre inicio, mapa, castillo y combate.
- [ ] **DEV-03:** cargar una partida nueva con datos de ejemplo y botón de reinicio.

### M1 — Mapa y exploración

- [ ] **DEV-04:** dibujar el mapa cuadrado, terreno, héroe, lugares y leyenda.
- [ ] **DEV-05:** seleccionar destino, calcular movimiento válido y gastar movimiento del héroe.
- [ ] **DEV-06:** descubrir zonas, revelar lugares y actualizar objetivo de misión.
- [ ] **DEV-07:** visitar un lugar, recoger una recompensa y mostrar una explicación breve.
- [ ] **DEV-08:** implementar terminar día, renovar movimiento y aplicar producción.

### M2 — Castillo y ejército

- [ ] **DEV-09:** mostrar recursos, edificios disponibles y requisitos.
- [ ] **DEV-10:** construir una estructura y actualizar el castillo.
- [ ] **DEV-11:** reclutar lanceros y arqueros con el coste disponible.
- [ ] **DEV-12:** transferir tropas entre castillo y héroe.

### M3 — Combate

- [ ] **DEV-13:** dibujar un tablero hexagonal con tamaños y terreno configurables.
- [ ] **DEV-14:** desplegar unidades, mostrar iniciativa y seleccionar una pila.
- [ ] **DEV-15:** mostrar movimiento posible y mover unidades respetando bloqueos.
- [ ] **DEV-16:** atacar, aplicar daño, actualizar bajas y terminar activaciones.
- [ ] **DEV-17:** detectar victoria, derrota o retirada y devolver el resultado a campaña.
- [ ] **DEV-18:** incluir la pieza de héroe, con vida y una habilidad o hechizo.

### M4 — Campaña y continuidad

- [ ] **DEV-19:** conectar el encuentro de la caravana y el combate obligatorio.
- [ ] **DEV-20:** implementar rescate opcional, recompensa y variación de escena.
- [ ] **DEV-21:** recuperar la tablilla, completar misión y desbloquear capítulo siguiente.
- [ ] **DEV-22:** guardar y cargar una partida local con versión de datos.
- [ ] **DEV-23:** añadir textos de ayuda, estados vacíos y mensajes de acciones inválidas.

### M5 — Presentación y ampliación

- [ ] **DEV-24:** sustituir figuras temporales por arte consistente.
- [ ] **DEV-25:** añadir animaciones y efectos de sonido con una dirección visual propia.
- [ ] **DEV-26:** sumar evolución de unidades, equipo y más hechizos.
- [ ] **DEV-27:** ampliar a las demás facciones y capítulos de campaña.

**Primera meta de revisión:** completar DEV-01 a DEV-08 para que ya exista un mapa con movimiento, lugares, recursos y final de día. Después se incorpora el castillo y finalmente el combate.

## 23. Estado del prototipo

- [x] Página web responsive con navegación entre mapa, castillo y combate.
- [x] Mapa de 20×12 casillas con terreno, niebla, movimiento diario de 12, cámara y vista completa.
- [x] Panel de misión, héroe, recursos y lugar seleccionado.
- [x] Lugares interactivos para reunir recursos, investigar la caravana, rescatar supervivientes y recuperar la tablilla.
- [x] Acción de terminar día, renovar movimiento y recibir ingreso básico de oro.
- [x] Vista de castillo con construcción pagada por recursos y reclutamiento de tropas.
- [x] Primer combate hexagonal con iniciativa, movimiento, ataques, magia básica y victoria/retirada.
- [x] Tras la victoria, supervivientes, bajas y recompensa actualizan la campaña.
- [x] Experiencia de héroe, elección de ataque o defensa al subir de nivel y recuperación diaria básica de magia/estamina.
- [x] Interfaz con diez espacios de equipo y un anillo encontrable que aumenta el ataque.
- [x] Evolución de lanceros y arqueros mediante el Patio de armas, con cambios de atributos en combate.
- [x] Maestría elemental mejorable al subir de nivel o estudiar en un santuario; potencia Chispa arcana.
- [x] Cierre narrativo distinto según la caravana y anuncio del segundo capítulo.
- [x] Inicio jugable del capítulo II en el Umbral de las ruinas, con exploración y recuperación de un segundo fragmento.
- [x] Encuentro del capítulo II contra guardianes de piedra y brasas del sello, con recompensa distinta.
- [x] Entrada de campaña con prólogo y opciones para continuar o empezar una partida nueva.
- [x] El reclutamiento humano de espadachines, caballeros, trebuchets y grifos se representa como tropas activas en combate.
- [x] Tablero táctico variable: 8×6 para la emboscada y 10×8 para las ruinas, con obstáculos por escenario.
- [x] Primer pase de arte original para el mapa, Cantoalba y los tres campos de batalla. Sprites para Mara y las unidades disponibles en el prototipo.
- [x] Interfaz adaptable al área visible con mapa y tablero completos, controles de Material 3 y paneles por sección.
- [x] Entrada al castillo desde su casilla y combate al llegar a un encuentro hostil. La ruta se detiene en la casilla del encuentro.
- [x] Retrato seleccionable de Mara, pilas del ejército, ruta resaltada y acceso remoto a los castillos propios desde el mapa.
- [x] Una construcción por día en cada castillo. Las mejoras de Ceniza se guardan y aumentan su ingreso diario.
- [x] Control de doce explotaciones de madera, piedra, oro y esencia, con recompensa inicial y producción diaria guardada.
- [x] Captura opcional del Bastión de Ceniza en una batalla de asedio 12×10; produce oro diario tras la conquista.
- [x] Guardado y carga local con versión de datos.

El prototipo actual cubre exploración, una primera gestión del castillo, progresión inicial de héroe y guardado local. El capítulo II reutiliza el mapa para introducir las ruinas y su encuentro propio. Perder un combate permite reintentar sin conservar las bajas.

## 24. Identidad y evolución de las facciones restantes

Cada unidad regular tiene una evolución de segundo grado. La mejora cambia estadísticas y añade o fortalece una habilidad; no debe limitarse a aumentar daño. Los nombres y detalles son propuestas de diseño.

| Facción | Tropas regulares y evolución | Asedio | Criatura mítica | Identidad mecánica |
| --- | --- | --- | --- | --- |
| **Orcos** | Saqueadores → Desgarradores; arqueros de guerra → Acechadores; quebrantahuesos → Rompefilas; jinetes de jabalí → Jinetes de tormenta | Ariete blindado → Ariete de asalto | Roc de tormenta → Roc ancestral | Ganan impulso al avanzar y cargar. Mucha presión ofensiva, menos defensa sostenida. Afinidad mágica: Elemental y Umbral. |
| **No muertos** | Esqueletos → Guardias óseos; arqueros sepulcrales → Arqueros de cripta; guardias de tumba → Custodios del túmulo; espectros → Espectros del velo | Lanzacráneos → Bombarda de osario | Dragón de osario → Dragón de ceniza | Algunas unidades resisten efectos de miedo y veneno; habilidades de desgaste. Reclutar es barato, pero recuperar bajas requiere edificios o magia. Afinidad: Umbral y Vital. |
| **Elfos** | Exploradores → Rastreamontes; arqueros de dosel → Arqueros lunares; guardianes → Custodios del robledal; jinetes ciervo → Jinetes del claro | Lanzavirotes de madera viva → Vigía de raíz | Dragón del bosque → Dragón antiguo del dosel | Buen alcance e iniciativa; ventajas de movimiento o defensa en bosque. Menos aguante en campo abierto. Afinidad: Vital y Arcana. |
| **Enanos** | Guardias de escudo → Muralla rúnica; ballesteros → Tiradores de galería; martilleros → Quebramallas; mineros acorazados → Custodios de veta | Cañón de cantera → Cañón de runa | Coloso de magma → Coloso de la forja | Alta defensa y ataques eficaces contra fortificaciones; movimiento más lento. Afinidad: Elemental y Arcana. |
| **Demonios** | Diablillos → Hostigadores de ceniza; brujos de ceniza → Oráculos ígneos; mastines infernales → Sabuesos de brasa; heraldos ígneos → Caballeros del umbral | Forja móvil → Forja devastadora | Devorador del umbral → Devorador coronado | Movilidad, daño mágico y efectos arriesgados; unidades caras o frágiles. Afinidad: Umbral y Elemental. |

### Reglas de balance entre facciones

- [ ] Cada facción debe tener respuesta a distancia, línea frontal, movilidad y una herramienta contra defensas.
- [ ] Ninguna facción debe ganar solo por tener mejores atributos; terreno, coste y habilidades crean sus ventajas.
- [ ] Las unidades míticas son escasas, costosas y poderosas, con una debilidad o condición de uso clara.
- [ ] El asedio es lento o vulnerable si se separa de la línea principal.
- [ ] Las evoluciones conservan el rol original y añaden una decisión táctica distinta.
- [ ] Magia y alineación orientan a los héroes, pero no bloquean de forma absoluta la composición de ejército.

### Producción de contenido por facción

- [ ] Definir valores y habilidades para las 6 unidades humanas.
- [ ] Probar una facción enemiga completa en combate antes de ampliar a las seis.
- [ ] Añadir edificios, economía, héroes y escuelas afines de cada facción.
- [ ] Crear una misión que muestre la motivación de esa facción, no solo su ejército.

## 25. Héroes: raza, arquetipo y alineación

Estos tres ejes se combinan, pero cumplen funciones distintas:

- **Raza/facción:** define una aptitud racial y el contexto cultural.
- **Arquetipo:** define la función principal del héroe: comandante, explorador o arcanista.
- **Alineación:** define la doctrina que guía sus decisiones y una habilidad pasiva. No equivale automáticamente a bondad o maldad.

### Doctrinas de alineación

| Doctrina | Enfoque | Pasiva inicial propuesta |
| --- | --- | --- |
| **Custodia** | Proteger tropas y lugares aliados | Una vez por combate, reduce el siguiente golpe que recibe una pila aliada cercana. |
| **Vanguardia** | Presionar y abrir brechas | La primera carga de cada combate gana daño adicional. |
| **Erudición** | Preparación y magia | El primer hechizo de cada combate cuesta menos magia o gana alcance. |

### Aptitudes de facción para héroes

- Humanos: sin penalización marcada; aprenden habilidades de mando con facilidad.
- Orcos: mejoran cargas y estamina; menor reserva de magia inicial.
- No muertos: más aguante y resistencia a debilitamientos; recuperación de vida más lenta.
- Elfos: mejor reconocimiento, iniciativa y afinidad con magia vital.
- Enanos: más defensa y resistencia a terreno difícil; movimiento de aventura ligeramente menor.
- Demonios: mejor acceso a magia elemental o de umbral; sus habilidades pueden consumir vida o estamina.

### Arquetipos

- **Comandante:** mejora el ejército con ataque, defensa y una habilidad de formación.
- **Explorador:** mejora movimiento, revelación del mapa y tácticas de flanqueo.
- **Arcanista:** empieza con más magia o poder mágico y aprende escuelas con mayor facilidad.
- El arquetipo determina habilidades iniciales y opciones de nivel; no impide usar equipo, tropas o escuelas de magia fuera de su especialidad.

### Límites y lectura del jugador

- [ ] Presentar los tres rasgos del héroe antes de empezar una campaña.
- [ ] Mostrar qué modificador aporta cada eje y el valor final resultante.
- [ ] Mantener las diferencias iniciales pequeñas; la progresión y el equipo deben seguir importando.
- [ ] Evitar que una combinación sea superior en exploración, combate y magia a la vez.
- [ ] La protagonista del prototipo se define como **humana exploradora de Custodia**; esta selección sirve para la campaña inicial.

## 26. Arco narrativo inicial (propuesta)

### Premisa

**Las Cenizas del Umbral** es una campaña sobre las señales que anuncian el fallo de una frontera mágica. El Umbral no es simplemente una fuerza malvada: es una barrera construida para separar el mundo conocido de un territorio que fue apartado de la historia. Al romperse, aparecen criaturas, recuerdos y ruinas que ninguna facción reconoce por completo.

### Personajes

- **Mara Vey**, protagonista provisional: humana, exploradora y guardiana recién nombrada. Tiene poca experiencia, pero conoce las rutas y sabe leer señales del terreno.
- **Ivara**, superviviente de la caravana: comerciante y copista que puede reconocer símbolos y compartir información si el jugador la rescata.
- **Capitana Elen**, castellana de Cantoalba: mentora práctica que da órdenes claras y representa el coste de proteger una frontera con recursos limitados.
- **El Cartógrafo Velado**, antagonista provisional: dirige a quienes buscan los fragmentos del Umbral. Sus razones se revelan gradualmente; al principio parece ser quien provoca las incursiones.

### Capítulos

1. **La ruta desaparecida:** Mara investiga la caravana, decide si rescata a Ivara y recupera la tablilla del observatorio.
2. **Las ruinas bajo la montaña:** la tablilla conduce al Umbral. Mara derrota a los guardianes, recupera un fragmento y puede conquistar el Bastión de Ceniza.
3. **La frontera dividida** (borrador): la señal del fragmento atrae a las demás facciones. Mara debe asegurar rutas y negociar apoyo antes de que el Cartógrafo reúna los fragmentos.
4. **El mapa que falta** (borrador): cada facción tiene una interpretación distinta de lo que hay tras el Umbral. El jugador elige qué alianza respaldar y qué riesgo aceptar.

### Consecuencias narrativas previstas

- Rescatar a Ivara abre información adicional y una recompensa menor; no bloquea la campaña si se la deja atrás.
- Conquistar el Bastión de Ceniza aporta oro e influencia de frontera; no obliga a una ruta moral específica.
- Las relaciones entre facciones dependen de qué lugares se protegen, qué misiones se cumplen y qué fragmentos se entregan.
- Las decisiones importantes cambian apoyos, escenas y recursos. El final puede tener variantes sin exigir campañas separadas desde el inicio.

### Tono y presentación

- Fantasía medieval de aventura con momentos de misterio; las facciones tienen conflictos propios y no se dividen solo entre “buenos” y “malos”.
- Diálogos breves durante la partida y escenas más amplias al cerrar capítulo.
- Las pistas se presentan mediante mapas, ruinas, testimonios y objetos que el jugador puede inspeccionar.
- Los nombres de personajes y el título de la campaña siguen siendo provisionales hasta el primer pase de escritura.

## 27. Referencia funcional del mapa de aventura

El manual de *Heroes of Might and Magic III* documenta selectores de héroes y ciudades, mapa general, rutas, diario, vista del reino, magia de aventura y control del turno. La captura ayuda a entender cómo organiza los accesos alrededor del mapa. Nuestro prototipo usa sus propios controles, escenas, recursos y retratos. [Manual de Restoration of Erathia](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/297000/manuals/BONUS_Heroes_of_Might_and_Magic_III_HDEdition_OldManual1999_EN.pdf#page=20)

- [x] Ver el ejército del héroe activo, acceder a su equipo y abrir sus escuelas de magia.
- [x] Consultar la misión y terminar el día desde el mapa.
- [x] Seleccionar destino, revisar la ruta y su coste, y confirmar el movimiento con una acción clara. Al llegar a una casilla hostil, el flujo pasa al combate.
- [x] Elegir una fortaleza propia desde el panel y consultar su disponibilidad de construcción.
- [ ] Seleccionar y alternar entre varios héroes, cada uno con posición, movimiento y ejército propios.
- [x] Mostrar un minimapa de la región, con niebla, posición de Mara, lugares y vista previa de la ruta. Pulsarlo localiza a Mara en el tablero.
- [x] Ilustrar los nueve puntos de interés del mapa. El tablero y el panel de Lugar distinguen enclaves controlados y encuentros hostiles, incluso cuando Mara comparte la casilla.
- [x] Mostrar la tropa representativa de cada encuentro descubierto y la guarnición exacta al pasar el puntero o enfocar su casilla. La tarjeta Lugar expone la misma información para pantallas táctiles y el combate comparte esos datos.
- [ ] Añadir desplazamiento desde el minimapa cuando el tablero sea mayor que el área visible.
- [ ] Añadir vista del reino con producción, sitios bajo control y búsqueda por castillo.
- [ ] Ampliar diario y magia de aventura según las necesidades de campaña.

## 28. Flujo de gestión del castillo

- [x] Panorama con ilustraciones seleccionables de los edificios construidos. Una mejora sustituye a su versión anterior en la vista de la ciudad.
- [x] Parcelas estables con ilustraciones ampliadas, estado construido/pendiente e insignias de nivel I y II; contar edificios físicos sin duplicar su mejora.
- [x] Selección de edificio con detalle lateral en escritorio y ficha en móvil; mostrar beneficio actual, siguiente mejora, coste y disponibilidad del día.
- [x] Navegación paginada en Ciudad para conservar edificios, textos y acciones dentro de la pantalla.
- [x] Al completar una obra, abrir Ciudad, mostrar la página de la parcela y enfocar el edificio terminado.
- [x] Señal visual de construcción/mejora mediante transición breve y marca de obra terminada durante el día; respetar movimiento reducido y teclado, sin repetir la animación al cargar.
- [x] Ilustración independiente para el Ayuntamiento ampliado, con nuevas torres, murallas y alas, utilizada en Ciudad, fichas y sala de construcción.
- [x] Nivel II e ilustración independiente para los otros seis edificios de Cantoalba y los dos edificios de Ceniza.
- [x] Desarrollo de ciudad visible mediante etapa, barra de avance y tratamiento del panorama; el Ayuntamiento y el peaje mejorados también cambian la ilustración de fondo.
- [x] Sala de obras con costes, estado y ficha de requisitos. El jugador confirma cada obra y el límite se aplica por castillo y por día.
- [x] Catálogo de las seis tropas reclutables de Cantoalba, con estadísticas tomadas del combate, edificio necesario y precio por unidad. La compra permite elegir cantidad y destino.
- [x] Guarnición por castillo y traslado de tropas cuando Mara está allí. Los paneles muestran las cantidades de cada lado, explican el requisito de mantener al menos una tropa con Mara y confirman cada traslado.
- [x] Usar nombres completos para los costes de recursos y mostrar daño base por unidad en la ficha de reclutamiento.
- [x] Mostrar semana y día, ofrecer una reserva inicial por edificio, reponerla al inicio de cada semana y descontar las cantidades reclutadas; la reserva sin usar se acumula.
- [x] Evolución de las tropas compatibles y mejora del Ayuntamiento de Cantoalba con efecto sobre los ingresos.
- [x] Guiar cada pestaña de ciudad con una instrucción contextual y usar nombres de acción directos: Construir, Reclutar, Ejército y Evolucionar.
- [x] Resumen persistente de reserva, guarnición y ejército del héroe; indicar si Mara está presente.
- [x] Reclutar cantidades elegidas o el máximo asequible, con coste total y reparto previsto antes de confirmar.
- [x] Reclutamiento remoto hacia la guarnición; solo permitir destino Mara y traslados cuando ella esté en el castillo.
- [x] Traslados por cantidad con vista previa de ambos ejércitos; conservar al menos una tropa con Mara.
- [x] Obras desbloqueadas primero, requisitos visibles, acceso a reclutamiento y mejoras desde edificios de la ciudad, paginación adaptable.
- [ ] Integrar guarniciones con la defensa del castillo frente a ejércitos enemigos en el mapa.
- [ ] Ajustar el crecimiento semanal y decidir si la reserva acumulada tendrá un límite.

Los valores de reserva inicial y crecimiento semanal son ajustes provisionales para probar el ritmo: lanceros 12, arqueros 9, espadachines 8, caballeros 3, trebuchets 1 y grifos 1. Construir el edificio habilitante entrega su primera reserva; luego se suma crecimiento al comenzar cada semana. La reserva se acumula hasta que el jugador recluta unidades.

## 29. Lectura del combate

- [x] Tablero completo en los tres escenarios, con retrato y nombre de la unidad activa encima.
- [x] Marcas distintas para movimiento, ataque y magia. El alcance se recalcula tras cada desplazamiento.
- [x] Selección de hechizo con coste, alcance, objetivos válidos y cancelación sin gastar magia.
- [x] Vista previa de daño al enfocar un objetivo y confirmación del golpe o la curación en el estado de la partida.
- [x] Efectos breves de impacto, proyectil, magia y curación con la cifra aplicada. Con movimiento reducido se conserva la señal del impacto sin trayectoria.
- [x] Indicar qué hacer en el turno de cada unidad, distinguir el turno enemigo y mantener visible en móvil la descripción de la casilla enfocada.

## 30. Investigación de referencia: Heroes III

Se creó una auditoría aparte de pantallas, acciones, ciclos, economía, héroes, magia, ciudades, combate y diferencias entre el juego base y sus expansiones: [Referencia de diseño: mecánicas y pantallas de Heroes III](referencia-hoMM3-mecanicas-y-pantallas.md).

La investigación confirma qué patrones sirven como referencia para nuestro mapa, castillo y combate, y qué decisiones se mantienen propias: campaña guiada por historia, seis facciones, cuatro tipos de tropas más asedio y criatura mítica, equipo con más ranuras y tablero responsive. La siguiente etapa de diseño pendiente es conectar la defensa de ciudad y el asedio al flujo del mapa y cerrar el calendario de reservas/crecimiento de tropas.

## 31. Claridad del flujo de acciones

- En el mapa, elegir una casilla no consume movimiento. La ruta y su coste quedan visibles antes de confirmar.
- Las acciones de viaje nombran el resultado: mover, entrar al castillo, interactuar o avanzar y combatir. Los destinos sin ruta explican por qué no se pueden alcanzar.
- El castillo conserva la vista de ciudad como entrada y explica qué se resuelve en cada pestaña. Las fichas muestran coste y requisitos antes de confirmar.
- En combate, la unidad activa y su instrucción aparecen sobre el tablero. Las marcas distinguen movimiento, ataque y objetivos de hechizo; al enfocar una casilla se describe el efecto previsto.
- La tarjeta de misión muestra el siguiente paso según los estados de campaña y permite localizar en el mapa un destino ya descubierto.
- Victoria conserva las tropas supervivientes, entrega la recompensa una vez y despeja el encuentro. Retirada guarda las supervivientes, devuelve a Mara a la última casilla segura y deja al enemigo activo. Derrota envía a Mara a Cantoalba con 8 de vida, reorganiza el ejército con su composición previa, agota su movimiento y deja al enemigo activo.

## 32. Hoja de ruta de mejoras

### Objetivo de producción

Primero cerrar una demo completa y entendible de la campaña inicial con Cantoalba, Mara y sus encuentros. Después ampliar esa base hasta la primera versión del juego con las seis facciones acordadas: humanos, orcos, no muertos, elfos, enanos y demonios. La demo reducida sirve para validar el ciclo; no reemplaza el alcance acordado para la primera versión.

### P0 · Cerrar el ciclo jugable de la demo

- [ ] Completar la campaña inicial de principio a fin: iniciar, explorar, encontrar la caravana, combatir, resolver el objetivo opcional, recuperar la tablilla y mostrar el cierre del capítulo.
- [ ] Dar estado visible a cada objetivo: pendiente, disponible, completado y reclamado. Explicar qué acción lo completa y a qué lugar debe ir Mara.
- [ ] Unificar cómo se resuelven los lugares: seleccionar, inspeccionar, ver requisitos o enemigos, confirmar la acción, recibir resultado y actualizar misión, recursos y mapa.
- [x] Definir y mostrar las consecuencias de victoria, retirada y derrota: tropas supervivientes, heridas, posición del héroe, reintento y recompensas.
- [x] Asegurar que el resultado del combate coincida con el mapa: enemigos vencidos desaparecen o cambian de estado, los lugares conquistados quedan marcados y el botín se acredita una sola vez.
- [ ] Explicar al terminar el día cuánto movimiento, oro y materiales se recuperan; mostrar de qué castillos y lugares viene la producción.
- [ ] Revisar partida nueva, guardar, cargar, cerrar y continuar; conservar objetivos, posiciones, tropas, equipo, edificios y día sin duplicar recompensas.
- [ ] Dar una señal breve a cada acción importante: movimiento, reclutamiento, construcción, traslado, estudio, combate y cambio de día.
- [ ] Hacer que la demo se pueda completar con ratón y teclado en escritorio y con toque en móvil, con controles utilizables sin depender del hover.

**Criterio de salida:** una persona nueva puede terminar el capítulo inicial sin tener que adivinar qué botón sigue, por qué una acción está bloqueada o qué cambió después de una decisión.

### P1 · Profundizar el juego de estrategia

#### Mapa y economía

- [ ] Añadir varios héroes con retrato, ejército, posición, movimiento, nivel y ficha propia; permitir seleccionar uno sin perder el destino actual de otro.
- [ ] Definir si se puede transferir tropas y objetos entre héroes y en qué lugares; comunicar límites y coste.
- [ ] Añadir control de minas y lugares con producción visible, propietario, protección y efecto diario.
- [x] Resolver crecimiento y reposición semanal de tropas; indicar cuántas unidades hay disponibles antes de reclutar. Los valores aún requieren balance.
- [ ] Añadir caminos, bloqueos, guardias y rutas de varios días con una vista previa del coste y del punto donde termina el movimiento.
- [ ] Ampliar la vista del reino, el diario de campaña y la búsqueda de castillos cuando haya más regiones y héroes.

#### Castillo y ejército

- [ ] Completar las cadenas de construcción, mejoras, prerequisitos, coste y estado de cada edificio por facción.
- [ ] Mostrar producción diaria y reservas de cada castillo; permitir comparar costes con recursos actuales antes de confirmar.
- [ ] Decidir dónde aparecen los reclutas: con Mara, en la guarnición o en una reserva de la ciudad. El prototipo actual los añade al ejército de Mara y requiere que esté en Cantoalba.
- [ ] Integrar la guarnición en la defensa del castillo y definir cómo comienza y termina un asedio.
- [ ] Añadir ficha legible para cada tropa: vida, ataque o daño, defensa, iniciativa, movimiento, alcance, coste, crecimiento y habilidad.
- [ ] Implementar las evoluciones que falten y explicar el cambio concreto de estadísticas, habilidad, coste y edificio requerido.

#### Héroes, magia y equipo

- [ ] Definir clases, razas y alineaciones jugables, sus modificadores y la diferencia entre héroe de combate, explorador y especialista mágico.
- [ ] Completar progresión por nivel: experiencia necesaria, opciones que se ofrecen, efectos y posibilidad de corregir una elección.
- [ ] Conectar ataque, defensa, vida, magia y estamina con reglas consistentes en exploración, castillo y combate.
- [ ] Dar a cada escuela de magia hechizos con coste, alcance, objetivo, efecto, crecimiento y respuesta visual; indicar claramente por qué un hechizo no está disponible.
- [ ] Completar las diez ranuras de equipo con objetos propios, inventario, comparación antes/después y reglas para equipo incompatible.
- [ ] Aclarar cuándo se recuperan magia y estamina y cómo el descanso, los estudios y los objetos modifican esa recuperación.

#### Combate táctico

- [ ] Definir las reglas de movimiento, ataques cuerpo a cuerpo y a distancia, línea de visión, contraataque, daño, bajas y efectos de estado.
- [ ] Dar a cada casilla un propósito legible: libre, bloqueada, alcanzable, objetivo válido o fuera de alcance; añadir una explicación cuando no se pueda actuar.
- [ ] Hacer que cada unidad tenga al menos una decisión útil y que sus diferencias de alcance, velocidad y función se noten en el tablero.
- [ ] Añadir efectos de terreno y obstáculos con reglas visibles antes de mover o atacar.
- [ ] Crear el asedio como escenario táctico con defensas, accesos y uso claro del arma de asedio.
- [ ] Hacer más legible el orden de iniciativa y qué unidades ya actuaron, aún pueden actuar o esperan la siguiente ronda.
- [ ] Revisar que las animaciones comuniquen el resultado sin ocultar cifras, objetivos o casillas importantes.

### P1 · Alcance de facciones para la primera versión

- [ ] Crear una ficha de datos por facción para poder definir unidades, edificios, costes, arte y habilidades sin copiar reglas entre pantallas.
- [ ] Diseñar las seis facciones acordadas y mantener la estructura común de cuatro tipos de tropas, una unidad de asedio y una criatura mítica por facción.
- [ ] Dar a cada facción un estilo táctico y económico distinto; evitar que solo cambien nombres, colores y sprites.
- [ ] Definir edificios y evoluciones por facción, con prerequisitos que el jugador pueda entender en la vista de ciudad.
- [ ] Completar al menos una composición enemiga por facción y una misión que muestre su motivación.
- [ ] Producir retratos, avatares de mapa, unidades, edificios y fondos coherentes para las seis facciones.

### P2 · Campaña, variedad y acabado

- [ ] Escribir los capítulos restantes con objetivos, lugares, personajes, giros y cierres que cambien según decisiones anteriores.
- [ ] Añadir encuentros neutrales y rivales con negociación, pago, retirada o combate cuando tenga sentido para la historia.
- [ ] Crear mapas con regiones conectadas, biomas, varios castillos, rutas alternativas y contenido opcional.
- [ ] Mejorar la IA para que explore, proteja castillos, gestione recursos y tome decisiones comprensibles para el jugador.
- [ ] Añadir ayuda opcional dentro de la partida, glosario de iconos y explicación de estadísticas sin obligar a leer una guía larga.
- [ ] Revisar contraste, tamaños de texto, foco de teclado, lectores de pantalla, movimiento reducido, uso táctil y traducción de textos.
- [ ] Hacer una pasada de arte y animación para separar con claridad cada facción, terreno, estado de unidad y tipo de interacción.
- [ ] Ajustar balance y dificultad después de observar partidas completas; cambiar valores con datos de juego, no solo por intuición.

### Decisiones que conviene cerrar antes de ampliar contenido

- [ ] ¿Cuántos héroes puede controlar el jugador y cuándo se desbloquean los demás?
- [ ] ¿Los reclutas aparecen con el héroe o quedan en la ciudad hasta que alguien los retire?
- [ ] ¿Qué pierde el jugador al retirarse o ser derrotado y cómo puede recuperarse?
- [ ] ¿Cuántos reclutas produce cada edificio y en qué intervalo del calendario?
- [ ] ¿Mover, atacar, lanzar hechizos y usar habilidades consume toda la activación o deja acciones combinables?
- [ ] ¿Qué reglas tiene el combate para línea de visión, contraataque, munición y efectos del terreno?
- [ ] ¿Qué decisiones de la campaña cambian misiones o aliados y cuáles son opcionales?

### Siguiente tramo recomendado

1. [ ] Cerrar la demo del capítulo inicial y sus estados de misión.
2. [x] Alinear combate, pérdidas y reintento con el estado del mapa.
3. [x] Cerrar calendario, reservas y reclutamiento del castillo humano.
4. [x] Definir el modelo de datos común para héroes, unidades, edificios y facciones; conectar el contenido Humano de castillo y combate.
5. [ ] Expandir la campaña y completar el contenido de las seis facciones sobre ese modelo.



### Mejoras de edificios de nivel II

| Edificio mejorado | Beneficio adicional |
| --- | --- |
| Cuartel de la Guardia | +4 lanceros y +2 espadachines por semana |
| Galería de los Vigías | +3 arqueros por semana |
| Establos de la Corona | +1 caballero por semana |
| Maestranza de Asedio | +1 trebuchet por semana |
| Aviario de los Grifos | +1 grifo por semana |
| Academia de Armas | Evolucionar tropas cuesta un 20% menos |
| Almacén Fortificado (Ceniza) | +25 de oro diario sobre el almacén de nivel I |
| Puerta del Comercio (Ceniza) | +25 de oro diario sobre el peaje de nivel I |

Cada mejora requiere el edificio base, recursos y una obra diaria disponible. Los incrementos militares se añaden una vez a la reserva al terminar la mejora y se incluyen en cada crecimiento semanal posterior. El descuento de la Academia se aplica al coste por integrante antes de multiplicar por la cantidad de tropas. Todos los valores son provisionales de balance.

El desarrollo de ciudad suma un punto por edificio y otro por mejora, con dos puntos posibles por parcela. Se muestra Puesto fronterizo por debajo del 30%, Villa fortificada desde el 30%, Ciudadela desde el 60% y Capital de frontera desde el 85%. Esta etapa comunica avance de construcción; los beneficios económicos y militares proceden de cada edificio concreto.


### Mapa ampliado y abastecimiento de construcciones

El mundo tiene 20×12 casillas (240 en total). La cámara cercana muestra 12×8 en escritorio y 8×5 en móvil para conservar la legibilidad. Los botones de dirección desplazan la cámara; el minimapa permite elegir una región, Mara centra la vista en la heroína y Ver todo muestra el mundo completo. Se conservan los puntos narrativos existentes.

| Recurso | Explotaciones | Recompensa al reclamar | Producción diaria por explotación |
| --- | ---: | ---: | ---: |
| Madera | 3 | 6 | 3 |
| Piedra | 3 | 6 | 3 |
| Oro | 3 | 120 | 200 |
| Esencia | 3 | 2 | 1 |

Las explotaciones nuevas están disponibles desde el capítulo I, al descubrirlas. Algunas se sitúan cerca del bastión para iniciar el abastecimiento antes de combatir. La captura requiere la presencia de Mara y no repite la recompensa. La producción se suma al terminar el día y aparece en la barra de recursos y en la ficha de cada lugar. Se mantienen el límite de una obra diaria por castillo y el coste de reclutar.

El guardado v4 acepta partidas v1–v3. Las coordenadas antiguas siguen siendo válidas; los sitios ya controlados utilizan la nueva producción. Al terminar el día, el movimiento se renueva hasta 12.
