# Auditoría del prototipo · Las Cenizas del Umbral

Fecha: 28 de diciembre de 2026. Alcance: capítulo I.

**Cómo se revisó:** lectura de datos y de las partes principales del código, capturas de las pantallas en escritorio y móvil, comparación con tus documentos y combates simulados. No se jugó el capítulo completo a mano ni se probó en un teléfono real.

## Resumen

La base de Heroes 3 ya se entiende: mapa, castillo, combate, ficha del héroe y libro. Lo que más falta no son más pantallas, sino **que las decisiones importen**: hoy el enemigo no hace nada, esperar no cuesta, y el objetivo de ejército engaña.

Tamaño de cada mejora: **S** (retoque), **M** (una pantalla o una regla), **L** (sistema nuevo).

## 1. Urgente

| # | Problema | Evidencia | Propuesta | Tamaño |
|---|---|---|---|---|
| 1 | La misión pide 30 soldados y con 30 no se gana ninguna torre. | 0 de 100 victorias en ambas torres. | Cambiar la meta a una medida de fuerza y mostrar "tu ejército contra el de la torre: débil / parejo / fuerte". | M |
| 2 | La segunda torre es un muro. | Con 36 lanceros, 27 arqueros y 16 espadachines (4.970 de oro): 0 %. Sumando 6 caballeros (5.930): 100 %, perdiendo dos tercios de las tropas. | Decidir la dificultad que quieres y ajustar la guarnición; avisar qué tropas ayudan. | S |
| 3 | Casi todo el trabajo está sin guardar en git. | Un solo commit, anterior al rediseño del combate. | Hacer commit ya. | S |

Sobre las simulaciones: la IA del juego manejó ambos bandos, 100 combates por ejército, con Mara en 2/2 y sin moral, suerte ni objetos. Una persona jugando bien ganará con algo menos.

## 2. Jugabilidad: lo que más lo acerca a Heroes 3

| # | Falta | Por qué importa | Propuesta | Tamaño |
|---|---|---|---|---|
| 4 | El enemigo no se mueve, no crece ni ataca. | Puedes pasar semanas acumulando tropas sin riesgo. No hay tensión, aunque la historia habla de urgencia por el rey. | Guarniciones que crecen cada semana y alguna incursión orca contra minas o Cantoalba. | L |
| 5 | Pocos premios al explorar. | No vi cofres, montones de recursos ni criaturas errantes en el mapa. | Cofres (oro o experiencia), recursos sueltos y guardianes pequeños delante de las minas. | M |
| 6 | No hay gremio de magia ni mercado. | Los hechizos son siempre cuatro y el material sobrante no sirve. | Gremio en Cantoalba que enseñe hechizos, incluidos los de mapa; mercado de recursos. | L |
| 7 | La subida de nivel solo da +1. | En Heroes 3 se eligen habilidades (Liderazgo, Logística, Sabiduría). Es lo que distingue a un héroe de otro. | Atributo automático y elección entre dos habilidades. | M |
| 8 | Las torres se pelean como un combate normal. | No hay muralla, puerta ni arma de asedio con uso propio, y los grupos solo se dividen en el castillo. | Empezar por el asedio de las torres, que es el clímax del capítulo. | L |
| 9 | Solo hay un héroe y las casillas de héroes y castillos quedan vacías. | La interfaz promete algo que no existe. | Ocultar las vacías hasta que haya un segundo héroe. | S |

## 3. Interfaz y claridad

| # | Problema | Propuesta | Tamaño |
|---|---|---|---|
| 10 | El mapa deja franjas negras arriba y abajo y queda pequeño. | Que ocupe toda la altura disponible; es la pantalla principal. | M |
| 11 | El movimiento se repite tres veces en el mismo recuadro, que es grande. | Una barra junto al retrato de Mara, como en Heroes 3. | S |
| 12 | Al terminar el día no se resume qué entró y de dónde. | Aviso de "nuevo día / nueva semana" con ingresos y tropas. | S |
| 13 | Hay textos de 9 a 11 px (9 de 68 en el mapa son menores de 12). | Mínimo de 12 px. | S |
| 14 | En móvil el minimapa es casi ilegible. | Abrirlo grande al tocarlo. | S |
| 15 | Una sola partida y autoguardado: no puedes volver atrás tras un mal combate. | Varias ranuras, o guardado aparte al empezar cada semana. | M |

## 4. Arte, sonido y ambiente

| # | Problema | Propuesta | Tamaño |
|---|---|---|---|
| 16 | No hay ningún sonido ni música. | Música por pantalla y efectos de golpe, moneda y construcción. Es de lo que más cambia la sensación. | M |
| 17 | Los orcos no parecen orcos: son humanos de rojo, un gólem y un caballero a pie que hace de jinete de jabalí. | Arte propio para las cuatro tropas orcas. | M |
| 18 | Los objetos son emojis. | Iconos ilustrados con el mismo estilo que las tropas. | S |
| 19 | Los niveles 3 y 4 de ayuntamiento y fuerte repiten la imagen del nivel 2. | Una imagen por nivel. | M |
| 20 | El arte pesa unos 30 MB, casi todo en PNG de 2 a 3 MB. | Convertir a WebP; cargaría bastante más rápido. | S |

## 5. Historia

| # | Problema | Propuesta | Tamaño |
|---|---|---|---|
| 21 | Fuera del texto inicial y el final, casi no hay escenas. El maestro no aparece. | Diálogos cortos al llegar a Cantoalba, al hallar el rastro y ante cada torre, a partir de las escenas del capítulo I. | M |
| 22 | El spec y el documento de campaña todavía describen la caravana y las ruinas. | Actualizarlos para que coincidan con el capítulo I actual. | S |
| 23 | El capítulo II no existe, y la historia exige conservar las tropas supervivientes. | Definir qué pasa al cerrar el capítulo I antes de construirlo. | L |

## 6. Código

| # | Problema | Propuesta | Tamaño |
|---|---|---|---|
| 24 | Queda código sin uso: el castillo de Ceniza no se puede desbloquear, y hay estilos de ventanas y de un combate anteriores. | Borrarlo. | S |
| 25 | `game.js` tiene más de 1.200 líneas con mapa, economía, historia y guardado juntos. | Separar por tema antes de sumar el capítulo II. | M |
| 26 | Las pruebas solo cubren el combate. El fallo del cursor en combate llegó a ti por eso. | Pruebas de guardar y cargar, economía y una pasada automática por las pantallas. | M |

## Orden recomendado

1. **Commit** (3).
2. **Equilibrio y aviso de fuerza** (1, 2).
3. **Enemigo vivo y premios en el mapa** (4, 5): es el salto más grande en diversión.
4. **Mapa más grande, resumen del día y sonido** (10, 12, 16).
5. **Escenas de historia y arte orco** (21, 17).
6. Después, gremio de magia, habilidades, asedio y capítulo II.
