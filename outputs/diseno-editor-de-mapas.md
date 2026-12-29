# Editor de mapas · diseño

Estado: **etapas 1 a 4 programadas**; la 5 (compartir) es propuesta. Lo marcado como «Propuesta» son decisiones mías que puedes cambiar.

## 1. Qué es

Tres cosas, en este orden:

1. **Un formato de mapa** que usen igual la campaña y los mapas del usuario.
2. **Escaramuza:** jugar un mapa suelto, sin historia.
3. **Editor:** crear, probar, guardar y compartir esos mapas.

Regla principal: el usuario **combina** elementos del catálogo, no inventa elementos nuevos. Así todos los mapas usan las mismas piezas, reglas y dibujos.

## 2. Catálogo

### Tamaños (propuesta)

| Tamaño | Casillas | Bandos |
|---|---|---|
| Pequeño | 20 × 12 | 2 |
| Mediano | 28 × 18 | 2 a 3 |
| Grande | 36 × 24 | 2 a 4 |

La campaña usa hoy entre 15 × 11 y 24 × 14. Los dos tamaños mayores hay que probarlos en pantalla.

### Terreno (ya existe)

| Símbolo en el archivo | Terreno | Movimiento |
|---|---|---|
| `.` | Llanura | 1 |
| `=` | Camino | 1 |
| `F` | Bosque | 2 |
| `H` | Colina | 2 |
| `S` | Pantano | 3 |
| `~` | Agua | No se pasa |
| `M` | Montaña | No se pasa |

### Piezas

| Pieza | Opciones | Estado |
|---|---|---|
| Castillo | Humano, orco o élfico; dueño: un jugador o neutral | Existe, ver §6 |
| Mina | Oro (+200 al día), madera (+3), piedra (+3), esencia (+1) | Existe |
| Cofre | Cantidad de oro; se cambia por experiencia | Existe |
| Recurso suelto | Tipo y cantidad | Existe |
| Guardián | Fuerza y facción | Existe, hay que generalizarlo |
| Objeto | Uno de los 8 del catálogo (túnica, anillo, casco, broche, botas, piedra azul, guantes, daga) | Existen los objetos; falta ponerlos sueltos en el mapa |
| Santuario | Sube una escuela de magia por esencia | Existe solo en el capítulo I |
| Atalaya | Descubre niebla | Existe solo en el capítulo I |
| Puente | Abierto, o cerrado hasta tomar un castillo concreto | Existe atado al capítulo II |

Quedan fuera las piezas de historia: la corte, los maestros, los tótems, el santuario del brujo y las escenas.

### Guardianes

Para no obligar al usuario a equilibrar tropas una por una, elige **facción y fuerza**: débil, media, fuerte o muy fuerte. El juego arma las tropas y su campo de batalla. Un modo avanzado permite fijar tropas y cantidades (hasta 7 grupos, propuesta).

Las tropas son las que ya existen: humanas, orcas y élficas, con sus versiones evolucionadas. No muertos, enanos y demonios no tienen todavía tropas, así que no aparecen.

### Héroes (propuesta)

En escaramuza cada bando empieza con un héroe genérico de su facción: nombre, retrato y dos habilidades a elegir. Mara, Gorak e Ilvane quedan para la campaña, para no contradecir la historia.

### Condiciones de victoria

- Tomar todos los castillos enemigos (por defecto).
- Derrotar al héroe enemigo.
- Conservar un castillo concreto durante N semanas.
- Reunir una cantidad de oro.

Se pierde al quedarse sin castillos y sin héroe.

## 3. Formato del archivo

Un archivo de texto `.json` por mapa. El terreno va como filas de letras, así se puede leer y corregir a ojo.

```json
{
  "formato": 1,
  "nombre": "El vado de los dos castillos",
  "autor": "",
  "ancho": 10,
  "alto": 5,
  "terreno": [
    "MMMMMMMMMM",
    "..FF~~....",
    ".=======..",
    "..HH~~SS..",
    "MMMMMMMMMM"
  ],
  "jugadores": [
    { "id": "j1", "faccion": "humano", "control": "persona", "heroeEn": [0, 2] },
    { "id": "j2", "faccion": "orco", "control": "maquina", "heroeEn": [9, 2] }
  ],
  "piezas": [
    { "tipo": "castillo", "en": [1, 2], "faccion": "humano", "dueno": "j1" },
    { "tipo": "castillo", "en": [8, 2], "faccion": "orco", "dueno": "j2" },
    { "tipo": "mina", "en": [3, 3], "recurso": "oro" },
    { "tipo": "cofre", "en": [6, 1], "oro": 400 },
    { "tipo": "guardian", "en": [5, 2], "faccion": "orco", "fuerza": "media" }
  ],
  "victoria": { "tipo": "castillos" }
}
```

El mapa del ejemplo es de juguete, más pequeño que los tamaños reales.

Reglas del formato:

- `formato` permite cambiarlo más adelante sin romper mapas viejos.
- El archivo **solo tiene datos**. Nada dentro de él se ejecuta, y los nombres se muestran como texto, porque el mapa puede venir de otra persona.
- Lo que pasa en la partida (quién tomó qué, lo recogido) va en el guardado, no en el mapa.

### Lo programado en la etapa 1

- El cargador y la revisión están en `prototipo/map-format.js`; el capítulo I, en `prototipo/maps/capitulo-01.js`.
- El mapa del capítulo va dentro de un archivo `.js` porque el juego se abre sin servidor y así no puede leer un `.json` suelto. El contenido son los mismos datos. Los mapas que importe el usuario serán `.json`.
- La campaña usa dos cosas que el editor no ofrecerá: la pieza `lugar` (atalaya, santuario, aldea, rastro, avanzada, torre, frontera) y el campo `guardia`, que nombra una guarnición concreta. La victoria `historia` significa que manda el guion.
- La revisión rechaza nombres con `<` o `>`.

### Lo programado en la etapa 2

- La escaramuza está en `prototipo/skirmish.js` y el mapa de prueba, «Los dos pasos», en `prototipo/maps/escaramuza-01.js`. Se entra desde el menú de campaña nueva.
- Un castillo tiene `dueno` (un jugador o nadie) y, si quiere, `fuerza` para su guarnición.
- Hay varios castillos humanos: usan la misma pantalla y reglas de ciudad que orcos y elfos. Cantoalba sigue como estaba en la campaña.
- Se gana al tomar los castillos del rival. Sin ejército no se pierde: se vuelve al punto de partida con una escolta.
- El héroe sigue siendo Mara; los héroes genéricos están pendientes.

### Lo programado en la etapa 3

- El rival está en `prototipo/rival.js`: un héroe (Caudillo Urzag, nombre y retrato provisionales) que construye, recluta en su castillo, recoge, toma minas y castillos, defiende y ataca.
- Sus combates contra guardianes y castillos sin ti se resuelven con las mismas reglas de combate.
- Vencido, vuelve a los 7 días con un ejército pequeño mientras le quede un castillo.
- Ganas cuando no le queda ningún castillo. Pierdes si caes sin castillos, o si pasas 7 días sin ninguno.
- Simulado: sin moverte, pierdes hacia el día 17; yendo directo a sus castillos se gana el día 16.
- Fuera: hechizos del rival, más de un rival y niveles de dificultad.

### Lo programado en la etapa 4

- El editor está en `prototipo/editor.js`, en «Juego nuevo → Editor de mapas».
- «Mis mapas»: crear (tres tamaños), jugar, editar, duplicar, borrar y copiar el ejemplo. Se guardan en el navegador.
- Pintar con pincel fino, pincel 3 × 3, rectángulo o relleno; colocar, mover, cambiar y borrar piezas; poner las salidas; deshacer.
- La revisión impide jugar un mapa roto y avisa si falta oro cerca o hay un guardián fuerte junto a una salida.
- «Probar» juega el mapa sin guardar nada y permite volver al editor. «Jugar» lo guarda como una partida normal.
- Fuera, respecto a las pantallas propuestas: rehacer, mapas sin rival, otras condiciones de victoria, ejército inicial a medida y exportar a archivo (etapa 5).

## 4. Pantallas

### Entrada

En el menú principal, dos botones nuevos: **Escaramuza** y **Editor de mapas**.

### Mis mapas

Lista con miniatura, nombre, tamaño y bandos. Acciones: jugar, editar, duplicar, exportar y borrar. Arriba: nuevo mapa e importar.

### Editor

```
┌──────────────────────────────────────────────────────────────┐
│ ← Mis mapas   Nombre del mapa   Deshacer  Revisar  Probar  Guardar │
├────────────┬────────────────────────────────┬────────────────┤
│ PALETA     │                                │ PROPIEDADES    │
│ Terreno    │                                │ de lo elegido  │
│ Castillos  │            MAPA                │                │
│ Recursos   │      (el mismo del juego,      │ Minimapa       │
│ Guardianes │           sin niebla)          │                │
│ Objetos    │                                │ Avisos (2)     │
│ Borrar     │                                │                │
└────────────┴────────────────────────────────┴────────────────┘
```

- **Terreno:** pincel de 1 o 3 casillas, rectángulo y relleno.
- **Piezas:** se elige en la paleta y se hace clic; se arrastra para mover.
- **Propiedades:** al seleccionar una pieza (dueño, fuerza, cantidad).
- **Probar:** abre la partida y vuelve al editor sin perder cambios.
- En pantalla estrecha (móvil) se puede jugar, pero no editar. Propuesta.

### Revisión del mapa

Impiden jugar:

- Falta el castillo o héroe de algún jugador.
- Un castillo o un héroe queda encerrado sin camino.
- La condición de victoria no se puede cumplir.

Solo avisan:

- Un recurso inalcanzable.
- Un bando empieza sin mina de oro cerca.
- Un guardián fuerte pegado a la salida.

### Preparar escaramuza

Elegir mapa, tu bando, dificultad (débil, normal, dura) y niebla sí o no.

## 5. El rival

Hoy los guardianes esperan quietos y los pocos enemigos que se mueven siguen reglas de su capítulo. Para que un mapa suelto tenga gracia, la máquina necesita:

1. Construir y reclutar en sus castillos cada semana.
2. Recoger recursos y tomar minas.
3. Medir fuerzas antes de atacar.
4. Ir a por tus castillos y defender los suyos.

Primera versión (propuesta): **un héroe por bando**, sin diplomacia ni hechizos de mapa.

## 6. Lo que hay que cambiar en el juego actual

Es la parte que más pesa, y no se ve:

| Hoy | Tiene que pasar a |
|---|---|
| Cada capítulo arma su mapa en código | Un cargador que lee el formato |
| Guardianes, recompensas y campos de batalla registrados por nombre | Generados a partir de facción y fuerza |
| Los castillos solo están «tomados» o no | Cada castillo tiene dueño |
| El castillo humano es único (Cantoalba) | Varios castillos humanos, como ya ocurre con orcos y élficos |
| Un solo bando juega | Turnos de la máquina al terminar el día |
| El guardado asume capítulos | Guardado que también recuerde el mapa usado |

El mayor riesgo es el castillo humano: su pantalla y sus reservas están pensadas para uno solo.

## 7. Etapas

| Etapa | Entrega | Se da por buena cuando |
|---|---|---|
| 1. Formato | Cargador y el capítulo I pasado al formato | El capítulo I se juega igual y las pruebas pasan |
| 2. Piezas generales | Dueños de castillo, guardianes por fuerza, varios castillos humanos | Un mapa escrito a mano se juega sin historia |
| 3. Rival | La máquina recluta, se mueve y ataca | Se puede perder |
| 4. Editor | Pintar, colocar, revisar, probar | Alguien que no seas tú hace un mapa sin ayuda |
| 5. Compartir | Exportar e importar archivos | Un mapa pasa a otro ordenador y funciona |

Los capítulos II a VI pueden pasar al formato después, uno por uno. No hace falta para que el editor funcione.

## 8. Fuera de la primera versión

Escenas y diálogos propios, galería en línea, generador de mapas al azar, varios jugadores en el mismo equipo y mapas subterráneos.

## 9. Preguntas para ti

1. ¿Escaramuza con héroes genéricos, o quieres jugar con Mara?
2. ¿Máximo de bandos? Propuse 4; con 2 el rival es bastante más sencillo.
3. ¿Solo humanos, orcos y elfos al principio?
4. ¿Quieres mapas compartidos solo por archivo?
5. ¿Se hace antes o después del capítulo VII?
