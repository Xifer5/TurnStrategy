# Prototipo de Las Cenizas del Umbral

## Cómo jugar

Las reglas de combate están en `combat-rules.js` (sin pantalla) y la interfaz en `combat-ui.js`. Pruebas: `node work/check-combat-rules.cjs` desde la raíz del proyecto.

1. Abre `index.html` y elige **Comenzar campaña** o **Continuar partida guardada**.
2. En el mapa, mueve a Mara a una casilla descubierta que tenga borde dorado.
3. Antes de acercarte a una casilla hostil, pasa el puntero sobre su avatar o enfócala con el teclado para ver los tipos de tropa y su cantidad. El tablero de combate se abre cuando entras en la casilla.
4. Antes de cada combate puedes revisar el campo y colocar tus tropas en las dos primeras columnas; después pulsa **Empezar batalla**. Las tropas actúan según su **velocidad** y la barra inferior muestra el orden. Pulsa una casilla oscura para moverte o un enemigo en rojo para atacarlo desde el lado al que apuntes; antes verás el daño, las bajas y el contraataque (en táctil, el primer toque lo muestra y el segundo confirma). Al pasar el cursor sobre un enemigo, también un tirador, se pinta en naranja hasta dónde puede moverse; el clic derecho abre su ficha.
5. Mara abre su libro (**C**) y lanza **un hechizo por ronda** sin gastar el turno: Chispa, Remiendo, Prisa o Escudo. **Esperar (W)**, **Defender (D)**, **Automático (A)** y **Retirarse** (conserva las tropas en pie) están en la barra. Los tiradores no disparan con un enemigo al lado. Perder cuesta todo el ejército: Mara vuelve a Cantoalba con 3 lanceros.

Cada tropa tiene su **ficha** (botón **Ficha**, tecla **F** o clic derecho): ataque, defensa, daño, vida, velocidad, disparos, moral, suerte y habilidades. Cada punto de **moral** da 1 posibilidad entre 24 de actuar otra vez; cada punto de **suerte**, 1 entre 24 de hacer el doble de daño. Reparar Cantoalba da +1 de moral y ayudar a la Aldea del Vado +1 de suerte.

6. Reclama sitios, reconstruye el bastión, evoluciona tropas y explora el mapa.
Bajo las listas de héroes y castillos están las órdenes del mapa:

| Orden | Tecla | Qué hace |
|---|---|---|
| Dormir / Despertar | Z | Mara descansa: al terminar el día no se avisa de sus movimientos sin usar. Moverla la despierta. |
| Mover | M | Avanza hacia la casilla elegida. Si no llega hoy, camina lo posible y recuerda el destino para continuar otro día. |
| Hechizos | C | Abre el libro de Mara para consultarlo, con pestañas por escuela. Los hechizos solo se lanzan en combate. |

7. Usa **Guardar** y **Cargar** para conservar la partida en el mismo navegador.
8. En el mapa, pulsa el retrato de **Mara** (o la tecla H) para abrir su ficha: Ataque, Defensa, Potencia, Sabiduría, experiencia, magia, movimiento, moral, suerte, ejército y objetos. Pulsa un objeto de la mochila para equiparlo y uno equipado para quitarlo.

   | Objeto | Efecto | Dónde se consigue |
   | --- | --- | --- |
   | Túnica de aprendiz | +1 Sabiduría | Mara empieza con ella |
   | Casco de cantero | +1 Defensa | Ayudar a la Aldea del Vado |
   | Broche élfico | +1 Sabiduría | Seguir el rastro élfico |
   | Anillo del Vigía | +1 Ataque | Atalaya del Vigía |
   | Botas de camino | +2 movimiento | Saqueadores de la cantera |
   | Piedra de Luz Azul | +1 Potencia | Guardianes de cristal |
   | Guantes de la avanzada | +1 Defensa | Exploradores orcos |
   | Daga del alcaide | +1 Ataque | Primera torre |
9. El **Santuario de las brasas** permite estudiar Elemental por 1 de esencia; la maestría también se puede elegir al subir de nivel.
## Capítulo I — Un bastión en ruinas

Mara, aprendiz de hechicera, recibe Cantoalba y debe abrir el paso hacia territorio orco para seguir al consejero elfo.

| Meta | Detalle |
|---|---|
| Reparar Cantoalba | Levantar 2 obras. |
| Formar un ejército | Llegar a 30 soldados con Mara. |
| Torre de la entrada | Columna 17, fila 6. |
| Torre de la salida | Columna 19, fila 6. Al tomarla termina el capítulo. |
| Opcional: Aldea del Vado | Expulsar a los saqueadores de la cantera gris y devolvérsela. |
| Opcional: rastro del consejero | Al sur del camino; Mara pregunta a un cuervo. |

Una cordillera cierra el este y solo se cruza por el paso de las dos torres. La mina de oro del Valle, el yacimiento de Luz Azul y la cantera de la aldea tienen guardianes; hay además una avanzada orca opcional. El capítulo no tiene límite de días. Las torres no se convierten en castillos. El capítulo II todavía no está construido.

La Aldea del Vado, el cuervo y las guarniciones son propuestas de diseño, no hechos de los documentos de historia.

Selecciona Cantoalba en el mapa o en la lista de castillos. Todo ocurre en una sola vista: los edificios arriba y, abajo, la **Guarnición** y el ejército de **Mara**. Pulsa un edificio para usarlo: el Ayuntamiento abre **Construir**, los edificios militares abren el reclutamiento, el Patio de armas abre la evolución y uno pendiente muestra su coste y requisitos. Al pasar el cursor se ve su ficha; el clic derecho abre la ficha completa y la mejora.

En **Construir** (B) los colores indican qué se puede hacer: verde, disponible; dorado, faltan recursos o ya hubo obra hoy; rojo, faltan requisitos. Solo hay una obra por día y castillo. En **Reclutar** (R) se elige cantidad y destino; por defecto se propone el máximo. Para enviar tropas directamente con Mara, ella debe estar en el castillo.

Para mover tropas, pulsa una y después la otra fila: pasa la tropa completa. Con **Dividir** (o Mayús + clic) eliges cuántas. Mara debe conservar al menos una.

Cada parcela muestra solo su siguiente nivel: la mejora aparece cuando el edificio base ya existe. El **Ayuntamiento** y la **Fortaleza** de Cantoalba tienen cuatro niveles; los demás, dos.

| Nivel | Ayuntamiento (oro al día) | Fortaleza (tropas por semana) |
|---|---|---|
| 1 | Ayuntamiento · 100 | Fuerte · ×1 |
| 2 | Ayuntamiento ampliado · 250 | Ciudadela · ×1,25 |
| 3 | Palacio del Concejo · 550 | Castillo · ×1,5 |
| 4 | Capitolio · 1100 (requiere Castillo) | Bastión real · ×2 |

Con todo mejorado, reclutar una semana completa cuesta 8440 de oro y el Capitolio da 7700 (91 %). Las defensas de la Fortaleza se muestran pero aún no actúan: ningún enemigo asalta Cantoalba todavía. Los niveles 3 y 4 reutilizan la ilustración del nivel 2.

En los edificios militares la mejora aumenta la reserva semanal; la Academia de Armas reduce un 20% el coste de evolucionar.

El mapa ahora tiene **20×12 casillas y doce explotaciones de recursos**. Al reclamar madera o piedra recibes 6 y produces 3 diarios; las minas de oro entregan 120 y producen 200 diarios; la esencia entrega 2 y produce 1 al día. Revisa la ficha de cada lugar antes de reclamarlo. **Terminar día** acredita la producción y renueva 12 puntos de movimiento.

Usa las flechas del mapa o pulsa el minimapa para explorar otras regiones. **◎ Mara** vuelve a Mara; **Ver todo / Acercar** alterna la vista completa y la cercana. En móvil la cámara cercana muestra menos casillas para mantener legibles los avatares. Las partidas guardadas con el mapa anterior no se cargan: hay que empezar una campaña nueva.
