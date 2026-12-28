## Castillo: flujo de gestión

- Construir: cada tarjeta muestra función, coste, requisitos concretos y estado. Los edificios terminados enlazan a reclutamiento o a su mejora.
- Reclutar: reserva visible, crecimiento semanal, precio unitario; seleccionar cantidad y destino (castillo o Mara presente), coste total y resultado antes de comprar.
- Ejército: cantidades de guarnición y heroína separadas por columna; trasladar cantidad elegida conservando al menos una tropa con Mara.
- Acceso remoto: construir y reclutar a guarnición; para llevar o mover tropas, Mara debe estar presente.
- Pantalla completa: resumen persistente, listados paginados, controles de al menos 44 px; el diálogo admite desplazamiento propio en pantallas pequeñas.
- Verificación: construcción diaria/requisitos, compra parcial y máxima, destino remoto, conservación de tropas en traslados, escritorio y móvil sin scroll de página.

## Ciudad: edificios y mejoras visibles

- Galería sobre el panorama del castillo, con ilustraciones grandes y posiciones estables por edificio.
- Cada parcela distingue construido, nivel 2 y por construir con texto e iconos.
- Una mejora sustituye al edificio base en la misma parcela; el detalle compara nivel actual y siguiente, beneficio y coste.
- Selección en escritorio muestra un detalle lateral y acciones; en móvil abre ficha para conservar espacio.
- Paginación según espacio; el total cuenta edificios físicos, no el edificio base y su mejora por separado.
- Mantener construcciones, reservas y partidas existentes.

## Resultado visual de una obra

- Confirmar construcción o mejora abre Ciudad, selecciona el edificio y lleva su parcela a la página visible.
- Una transición de 240 ms señala el paso de parcela atenuada a edificio; una mejora muestra la imagen anterior y la nueva.
- Edificio recién terminado con borde, sello y mensaje del beneficio. La señal textual permanece al volver a Ciudad ese día; al recargar no se repite la animación.
- El Ayuntamiento de nivel II usa una ilustración distinta con torres y murallas, también en fichas y listado de construcción.
- Respetar movimiento reducido, navegación con teclado y no bloquear nuevas acciones durante la señal visual.
- Comprobar obra en parcela fuera de la primera página, mejora desde ficha, guardado/carga, ambas ciudades y viewport móvil.

## Crecimiento del castillo y mejoras de todos los edificios

- Nivel II para seis edificios restantes de Cantoalba y dos edificios de Ceniza; cada uno usa una ilustración original propia.
- Cuartel: +4 lanceros y +2 espadachines/semana. Galería: +3 arqueros. Establos: +1 caballero. Taller: +1 trebuchet. Aviario: +1 grifo. Academia: evoluciones 20% más baratas.
- Al completar un edificio militar de nivel II, sumar su incremento de reserva una vez. Los siguientes crecimientos semanales usan el total aumentado.
- Almacén y peaje de Ceniza: cada mejora añade +25 oro/día al beneficio del edificio base.
- Ciudad muestra avance de Puesto fronterizo a Villa fortificada, Ciudadela y Capital de frontera según edificios y mejoras terminadas; indicador visible también en móvil.
- Mejora visible en la misma parcela, conserva efectos de finalización, coste y requisito base, límite diario y guardados anteriores.
- Verificar mejoras, economía, crecimiento semanal, coste de evolución, persistencia, acciones de reclutamiento y pantalla completa.

## Mapa ampliado y economía para probar construcciones

- Mundo de 20×12; conservar posiciones de campaña y partidas previas.
- Doce explotaciones de recursos: tres aserraderos, tres canteras, tres minas de oro y tres yacimientos de esencia. Todas disponibles desde el capítulo I al descubrirlas.
- Madera/piedra: +6 al reclamar, +3/día. Oro: +120 al reclamar, +200/día. Esencia: +2 al reclamar, +1/día. No repetir recompensa de captura.
- Movimiento diario de 12 y caminos que enlazan las nuevas regiones. Se conservan las condiciones de los encuentros.
- Vista cercana 12×8, desplazamiento por botones/minimapa y vista completa 20×12 sin scroll de página.
- Guardado v4 compatible con v1–v3; las posesiones existentes usan la nueva producción sin reiniciar campaña.
- Verificar que un recorrido normal y producción diaria permitan pagar todos los edificios y sus mejoras, además de comprobar guardados y responsive.
