// Editor de mapas y «Mis mapas». Etapa 4 (outputs/diseno-editor-de-mapas.md).
// Trabaja sobre los datos del formato de mapa; para jugar usa la escaramuza.
const MAPS_KEY = 'cantoalba-maps-v1';
const EDITOR_SIZES = [['pequeno', 'Pequeño', 20, 12], ['mediano', 'Mediano', 28, 18], ['grande', 'Grande', 36, 24], ['enorme', 'Enorme', 48, 32]];
const EDITOR_LETTERS = { '.': ['plains', 'Llanura'], '=': ['road', 'Camino'], F: ['forest', 'Bosque'], H: ['hill', 'Colina'], S: ['marsh', 'Pantano'], '~': ['water', 'Agua'], M: ['mountain', 'Montaña'] };
const EDITOR_PIECES = [['castillo', 'Castillo'], ['mina', 'Mina'], ['cofre', 'Cofre'], ['recurso', 'Recurso suelto'], ['guardian', 'Guardián'], ['lugar', 'Lugar']];
const EDITOR_PLACES = [['market', 'Mercado'], ['spring', 'Manantial'], ['house', 'Casa'], ['guardpost', 'Guardia que orienta']];
const EDITOR_FACTIONS = [['humano', 'Humanos'], ['orco', 'Orcos'], ['elfo', 'Elfos'], ['enano', 'Enanos'], ['demonio', 'Demonios']];
const EDITOR_STRENGTHS = [['debil', 'Débil'], ['media', 'Media'], ['fuerte', 'Fuerte'], ['muy-fuerte', 'Muy fuerte']];
const EDITOR_RESOURCES = [['oro', 'Oro'], ['madera', 'Madera'], ['piedra', 'Piedra'], ['esencia', 'Esencia']];
const EDITOR_UNDO = 60;
const EDITOR_COLORS = { '.': '#5d7a4c', '=': '#a58e5e', F: '#24503a', H: '#8d8354', S: '#4a6e60', '~': '#3f7a8a', M: '#8b877f' };

// --- Operaciones sobre el mapa (sin pantalla) ---
function editorBlank(width, height, name) {
  const row = '.'.repeat(width), middle = Math.floor(height / 2);
  return {
    formato: MapFormat.VERSION, nombre: name, ancho: width, alto: height, terreno: Array.from({ length: height }, () => row),
    jugadores: [{ id: 'j1', faccion: 'humano', control: 'persona', heroeEn: [1, middle] }, { id: 'j2', faccion: 'orco', control: 'maquina', heroeEn: [width - 2, middle] }],
    piezas: [
      { tipo: 'castillo', en: [1, middle], faccion: 'humano', dueno: 'j1', nombre: 'Tu castillo' },
      { tipo: 'castillo', en: [width - 2, middle], faccion: 'orco', dueno: 'j2', fuerza: 'fuerte', nombre: 'Castillo rival' }
    ],
    victoria: { tipo: 'castillos' }
  };
}
const editorInside = (data, x, y) => x >= 0 && y >= 0 && x < data.ancho && y < data.alto;
const editorPieceAt = (data, x, y) => data.piezas.find(piece => piece.en[0] === x && piece.en[1] === y);
function editorPaint(data, cells, letter) {
  const rows = data.terreno.map(row => [...row]);
  for (const [x, y] of cells) if (editorInside(data, x, y)) rows[y][x] = letter;
  data.terreno = rows.map(row => row.join(''));
}
const editorBrush = ([x, y], size) => size === 1 ? [[x, y]] : [-1, 0, 1].flatMap(dy => [-1, 0, 1].map(dx => [x + dx, y + dy]));
function editorRect([ax, ay], [bx, by]) {
  const cells = [];
  for (let y = Math.min(ay, by); y <= Math.max(ay, by); y++) for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x++) cells.push([x, y]);
  return cells;
}
// Casillas entre dos puntos: al arrastrar rápido no quedan huecos.
function editorLine([ax, ay], [bx, by]) {
  const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
  return Array.from({ length: steps + 1 }, (_, i) => [Math.round(ax + (bx - ax) * i / steps), Math.round(ay + (by - ay) * i / steps)]);
}
// Todas las casillas unidas a la elegida que tienen su mismo terreno.
function editorFill(data, [x, y]) {
  const kind = data.terreno[y][x], seen = new Set([`${x},${y}`]), cells = [[x, y]];
  for (let i = 0; i < cells.length; i++) {
    const [cx, cy] = cells[i];
    for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
      if (!editorInside(data, nx, ny) || seen.has(`${nx},${ny}`) || data.terreno[ny][nx] !== kind) continue;
      seen.add(`${nx},${ny}`);
      cells.push([nx, ny]);
    }
  }
  return cells;
}
function editorNewPiece(data, tool, [x, y]) {
  const piece = { tipo: tool, en: [x, y] };
  const count = data.piezas.filter(entry => entry.tipo === tool).length + 1;
  if (tool === 'castillo') Object.assign(piece, { faccion: 'humano', fuerza: 'media', nombre: `Castillo ${count}` });
  if (tool === 'mina') piece.recurso = 'oro';
  if (tool === 'cofre') piece.oro = 500;
  if (tool === 'lugar') piece.clase = 'market';
  if (tool === 'recurso') Object.assign(piece, { recurso: 'madera', cantidad: 5 });
  if (tool === 'guardian') Object.assign(piece, { faccion: 'orco', fuerza: 'debil', nombre: 'Guardianes' });
  return piece;
}
// Devuelve por qué no se puede, o la pieza puesta.
function editorPlace(data, tool, x, y) {
  if (['~', 'M'].includes(data.terreno[y][x])) return 'Sobre agua o montaña no se puede poner nada.';
  if (editorPieceAt(data, x, y)) return 'Ahí ya hay una pieza.';
  const piece = editorNewPiece(data, tool, [x, y]);
  data.piezas.push(piece);
  return piece;
}
// Mueve una pieza. El héroe que empezaba en su castillo se va con él.
function editorMove(data, piece, x, y) {
  if (!editorInside(data, x, y) || ['~', 'M'].includes(data.terreno[y][x]) || editorPieceAt(data, x, y)) return false;
  for (const player of data.jugadores) if (player.heroeEn[0] === piece.en[0] && player.heroeEn[1] === piece.en[1]) player.heroeEn = [x, y];
  piece.en = [x, y];
  return true;
}
function editorRemove(data, piece) { data.piezas = data.piezas.filter(entry => entry !== piece); }
function editorSetFaction(data, playerId, faction) {
  data.jugadores.find(player => player.id === playerId).faccion = faction;
  // Sus castillos cambian con él.
  for (const piece of data.piezas) if (piece.tipo === 'castillo' && piece.dueno === playerId) piece.faccion = faction;
}
// Los mensajes de la revisión, en palabras de quien edita.
const editorMessage = text => text.replace(/\bj1\b/g, 'tu bando').replace(/\bj2\b/g, 'el rival')
  .replace(/(\d+),(\d+)/g, (_, x, y) => `columna ${Number(x) + 1}, fila ${Number(y) + 1}`)
  .replace(/^./, letter => letter.toUpperCase());

// --- Mapas guardados en este navegador ---
function storedMaps() {
  try {
    const list = JSON.parse(localStorage.getItem(MAPS_KEY) || '[]');
    return Array.isArray(list) ? list.filter(entry => entry?.id && entry.data?.terreno && Array.isArray(entry.data.piezas) && Array.isArray(entry.data.jugadores)) : [];
  } catch { return []; }
}
function storeMaps(list) {
  try { localStorage.setItem(MAPS_KEY, JSON.stringify(list)); return true; } catch { return false; }
}
function saveStoredMap(id, data) {
  const list = storedMaps(), entry = { id, data: JSON.parse(JSON.stringify(data)) };
  const index = list.findIndex(item => item.id === id);
  if (index < 0) list.push(entry); else list[index] = entry;
  return storeMaps(list);
}
const newMapId = () => `m${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

// --- Pantalla ---
const editor = { data: null, id: null, tool: 'select', brush: 'one', selected: null, history: [], dirty: false, zoom: 34, drag: null, note: '' };
const editorDialog = document.querySelector('#map-editor');
const editorEl = (tag, className, text) => Object.assign(document.createElement(tag), { className: className || '', textContent: text ?? '' });
const editorButton = (text, className, onclick) => Object.assign(editorEl('button', className, text), { type: 'button', onclick });
function editorSelect(label, options, value, onchange) {
  const wrap = editorEl('label', 'editor-field'), select = document.createElement('select');
  select.append(...options.map(([id, name]) => Object.assign(document.createElement('option'), { value: id, textContent: name })));
  select.value = value;
  select.onchange = () => onchange(select.value);
  wrap.append(editorEl('span', '', label), select);
  return wrap;
}
function editorInput(label, value, type, onchange) {
  const wrap = editorEl('label', 'editor-field'), input = document.createElement('input');
  input.type = type;
  if (label === 'Descripción') input.dataset.long = '1';
  input.value = value;
  if (type === 'number') { input.min = 1; input.step = 1; } else input.maxLength = label === 'Descripción' ? 240 : 40;
  input.onchange = () => onchange(type === 'number' ? Math.max(1, Math.round(Number(input.value) || 1)) : input.value.replace(/[<>]/g, '').trim());
  wrap.append(editorEl('span', '', label), input);
  return wrap;
}

function openMapList() {
  editor.data = null;
  if (!editorDialog.open) editorDialog.showModal();
  renderMapList();
}
function mapThumbnail(data) {
  const canvas = document.createElement('canvas'), size = 4;
  canvas.width = data.ancho * size; canvas.height = data.alto * size;
  canvas.className = 'editor-thumb';
  const paint = canvas.getContext?.('2d');
  if (!paint) return canvas;
  data.terreno.forEach((row, y) => [...row].forEach((letter, x) => { paint.fillStyle = EDITOR_COLORS[letter] || '#000'; paint.fillRect(x * size, y * size, size, size); }));
  for (const piece of data.piezas) {
    paint.fillStyle = piece.tipo === 'castillo' ? (piece.dueno === 'j1' ? '#7fe08a' : piece.dueno ? '#ff7a63' : '#fff') : piece.tipo === 'guardian' ? '#c4473a' : '#f0cf6a';
    paint.fillRect(piece.en[0] * size, piece.en[1] * size, size, size);
  }
  return canvas;
}
function mapCard(data, actions) {
  const card = editorEl('article', 'editor-card'), text = editorEl('div', 'editor-card-text'), buttons = editorEl('div', 'editor-actions');
  const size = EDITOR_SIZES.find(entry => entry[2] === data.ancho && entry[3] === data.alto);
  const sides = data.jugadores.map(player => EDITOR_FACTIONS.find(entry => entry[0] === player.faccion)?.[1] || '?');
  text.append(editorEl('h3', '', data.nombre), editorEl('p', '', `${size ? size[1] : `${data.ancho} × ${data.alto}`} · ${sides.join(' contra ')}`));
  buttons.append(...actions);
  card.append(mapThumbnail(data), text, buttons);
  return card;
}
function playCustomMap(data, test = false) {
  const { errors } = MapFormat.check(data);
  if (errors.length) { editor.note = `No se puede jugar todavía: ${editorMessage(errors[0])}`; return false; }
  if (!test) {
    let hasSave = false;
    try { hasSave = !!localStorage.getItem(SAVE_KEY); } catch { /* jugar sigue permitido */ }
    if (hasSave && !window.confirm('Jugar este mapa reemplazará el autoguardado (las ranuras manuales se conservan). ¿Continuar?')) return false;
  }
  editorDialog.close();
  setTitleOpen(false);
  startSkirmish(data, { test });
  document.querySelector('#editor-return').hidden = !test;
  return true;
}
function renderMapList() {
  const head = editorEl('header', 'editor-bar'), body = editorEl('div', 'editor-list');
  head.append(editorEl('h2', '', 'Escaramuza y mis mapas'), editorButton('Cerrar', '', () => editorDialog.close()));

  const create = editorEl('section', 'editor-new');
  let size = EDITOR_SIZES[0][0], name = '';
  create.append(editorEl('h3', '', 'Nuevo mapa'),
    editorInput('Nombre', '', 'text', value => { name = value; }),
    editorSelect('Tamaño', EDITOR_SIZES.map(([id, label, w, h]) => [id, `${label} (${w} × ${h})`]), size, value => { size = value; }),
    editorButton('Crear', 'editor-main', () => {
      const [, , width, height] = EDITOR_SIZES.find(entry => entry[0] === size);
      openEditor(newMapId(), editorBlank(width, height, name || 'Mapa sin nombre'), true);
    }));

  const mine = storedMaps().map(({ id, data }) => mapCard(data, [
    editorButton('Jugar', 'editor-main', () => { if (!playCustomMap(data)) renderMapList(); }),
    editorButton('Editar', '', () => openEditor(id, data)),
    editorButton('Duplicar', '', () => { saveStoredMap(newMapId(), { ...data, nombre: `${data.nombre} (copia)` }); renderMapList(); }),
    editorButton('Borrar', 'editor-danger', () => {
      if (!window.confirm(`¿Borrar «${data.nombre}»? No se puede recuperar.`)) return;
      storeMaps(storedMaps().filter(entry => entry.id !== id));
      renderMapList();
    })
  ]));
  const official = SKIRMISH_MAPS.map(data => mapCard(data, [
    editorButton('Jugar', 'editor-main', () => { if (!playCustomMap(data)) renderMapList(); }),
    editorButton('Copiar y editar', '', () => openEditor(newMapId(), { ...data, nombre: `${data.nombre} (copia)` }, true))
  ]));

  body.append(...(editor.note ? [editorEl('p', 'editor-note', editor.note)] : []),
    editorEl('h3', '', 'Escaramuzas del juego'), ...official, create,
    editorEl('h3', '', 'Guardados en este navegador'), ...(mine.length ? mine : [editorEl('p', '', 'Todavía no hay ninguno.')]));
  editor.note = '';
  editorDialog.replaceChildren(head, body);
}

function openEditor(id, data, unsaved = false) {
  if (window.innerWidth < 800) { editor.note = 'Para editar hace falta una pantalla más ancha. Aquí puedes jugar tus mapas.'; renderMapList(); return; }
  Object.assign(editor, { id, data: JSON.parse(JSON.stringify(data)), tool: 'select', brush: 'one', selected: null, history: [], dirty: unsaved, drag: null, note: '' });
  // El mapa entra entero a lo ancho siempre que las casillas sigan siendo pulsables.
  editor.zoom = Math.max(28, Math.min(44, Math.floor((window.innerWidth - 154 - 228 - 48) / editor.data.ancho) - 1));
  if (!editorDialog.open) editorDialog.showModal();
  renderEditor();
}
// Antes de cada cambio se guarda una foto para deshacer.
function editorRemember() {
  editor.history.push(JSON.stringify(editor.data));
  if (editor.history.length > EDITOR_UNDO) editor.history.shift();
  editor.dirty = true;
}
function editorUndo() {
  const previous = editor.history.pop();
  if (!previous) return;
  editor.data = JSON.parse(previous);
  editor.selected = null;
  renderEditor();
}
function editorSave() {
  if (!editor.data.nombre) editor.data.nombre = 'Mapa sin nombre';
  if (saveStoredMap(editor.id, editor.data)) { editor.dirty = false; editor.note = 'Mapa guardado.'; }
  else editor.note = 'No se pudo guardar. Revisa el almacenamiento del navegador.';
  renderEditor();
}
function editorLeave() {
  if (editor.dirty && !window.confirm('Hay cambios sin guardar. ¿Salir igualmente?')) return;
  openMapList();
}
function editorTest() {
  if (!playCustomMap(editor.data, true)) renderEditor();
}

function renderEditor() {
  const board = editorDialog.querySelector('.editor-board'), scroll = board ? [board.scrollLeft, board.scrollTop] : null;
  const bar = editorEl('header', 'editor-bar'), undo = editorButton('Deshacer', '', editorUndo);
  undo.disabled = !editor.history.length;
  const title = editorEl('h2', '', editor.data.nombre + (editor.dirty ? ' •' : ''));
  bar.append(editorButton('← Mis mapas', '', editorLeave), title, undo,
    editorButton('−', 'editor-zoom', () => { editor.zoom = Math.max(18, editor.zoom - 6); renderEditor(); }),
    editorButton('+', 'editor-zoom', () => { editor.zoom = Math.min(58, editor.zoom + 6); renderEditor(); }),
    editorButton('Probar', '', editorTest), editorButton('Guardar', 'editor-main', editorSave));
  const work = editorEl('div', 'editor-work');
  work.append(editorPalette(), editorBoard(), editorSide());
  editorDialog.replaceChildren(bar, work);
  if (scroll) Object.assign(editorDialog.querySelector('.editor-board') || {}, { scrollLeft: scroll[0], scrollTop: scroll[1] });
}
function editorPalette() {
  const palette = editorEl('nav', 'editor-palette');
  const tool = (id, label, extra) => {
    const button = editorButton(label, `editor-tool${editor.tool === id ? ' active' : ''}${extra ? ` ${extra}` : ''}`, () => { editor.tool = id; editor.selected = null; renderEditor(); });
    button.setAttribute('aria-pressed', String(editor.tool === id));
    return button;
  };
  palette.append(tool('select', 'Elegir y mover'), editorEl('h4', '', 'Terreno'),
    ...Object.entries(EDITOR_LETTERS).map(([letter, [, name]]) => {
      const button = tool(`t${letter}`, name, 'swatch');
      button.style.borderLeft = `14px solid ${EDITOR_COLORS[letter]}`;
      return button;
    }));
  if (editor.tool.startsWith('t')) palette.append(editorSelect('Forma', [['one', 'Pincel fino'], ['three', 'Pincel 3 × 3'], ['rect', 'Rectángulo'], ['fill', 'Rellenar zona']], editor.brush, value => { editor.brush = value; }));
  palette.append(editorEl('h4', '', 'Piezas'), ...EDITOR_PIECES.map(([id, name]) => tool(id, name)),
    tool('start-j1', 'Tu salida'), tool('start-j2', 'Salida rival'), tool('erase', 'Borrar pieza'));
  return palette;
}
function editorTile(x, y) {
  const data = editor.data, tile = document.createElement('button'), piece = editorPieceAt(data, x, y);
  const [kind, name] = EDITOR_LETTERS[data.terreno[y][x]];
  tile.type = 'button';
  tile.className = `tile terrain-${kind}`;
  tile.dataset.x = x; tile.dataset.y = y;
  dressTerrain(tile, x, y, (cx, cy) => editorInside(data, cx, cy) ? EDITOR_LETTERS[data.terreno[cy][cx]][0] : null);
  const labels = [name];
  if (piece) {
    const type = piece.tipo === 'lugar' ? piece.clase : piece.tipo === 'castillo' ? 'stronghold' : piece.tipo === 'guardian' ? 'orcCamp' : piece.tipo === 'cofre' ? 'chest' : piece.tipo === 'recurso' ? 'pile' : { oro: 'gold', madera: 'wood', piedra: 'stone', esencia: 'essence' }[piece.recurso];
    tile.append(mapPlaceArt(type, piece.tipo === 'castillo' ? SKIRMISH_FACTIONS[piece.faccion].art : SERVICE_ART[piece.clase] && `art/mapa/${SERVICE_ART[piece.clase][0]}.webp`));
    if (piece.tipo === 'castillo') tile.classList.add(piece.dueno === 'j1' ? 'owner-mine' : piece.dueno ? 'owner-rival' : 'owner-none');
    labels.push(piece.nombre || EDITOR_PIECES.find(entry => entry[0] === piece.tipo)[1]);
  }
  for (const player of data.jugadores) if (player.heroeEn[0] === x && player.heroeEn[1] === y) {
    const who = player.id === 'j1' ? 'Tú' : 'Rival';
    tile.append(editorEl('span', `editor-hero ${player.id}`, who));
    labels.push(`Salida: ${who}`);
  }
  if (piece && piece === editor.selected) tile.classList.add('editor-selected');
  tile.title = `${labels.join(' · ')} (columna ${x + 1}, fila ${y + 1})`;
  tile.setAttribute('aria-label', tile.title);
  return tile;
}
function editorBoard() {
  const board = editorEl('div', 'editor-board'), grid = editorEl('div', 'editor-grid');
  grid.style.gridTemplateColumns = `repeat(${editor.data.ancho}, ${editor.zoom}px)`;
  grid.style.gridAutoRows = `${editor.zoom}px`;
  for (let y = 0; y < editor.data.alto; y++) for (let x = 0; x < editor.data.ancho; x++) grid.append(editorTile(x, y));
  grid.addEventListener('pointerdown', editorPointerDown);
  grid.addEventListener('pointermove', editorPointerMove);
  grid.addEventListener('pointerup', editorPointerUp);
  // Con teclado: Intro o espacio hacen lo mismo que un clic.
  grid.addEventListener('click', event => { if (event.detail === 0) { editorPointerDown(event); editorPointerUp(event); } });
  board.append(grid);
  return board;
}
// Redibuja solo las casillas tocadas mientras se pinta, para no perder el puntero.
function editorRefresh(cells) {
  const grid = editorDialog.querySelector('.editor-grid');
  if (!grid) return;
  // Las orillas de las vecinas también cambian.
  const touched = new Map(cells.flatMap(([x, y]) => [[x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]).map(cell => [cell.join(), cell]));
  for (const [x, y] of touched.values()) if (editorInside(editor.data, x, y)) {
    const old = grid.children[y * editor.data.ancho + x], tile = editorTile(x, y);
    old.className = tile.className;
    old.classList.add(`wx${x % 4}`, `wy${y % 4}`);
    old.title = tile.title;
    old.setAttribute('aria-label', tile.title);
    old.replaceChildren(...tile.childNodes);
  }
}
function editorCell(event) {
  const target = document.elementFromPoint && event.clientX ? document.elementFromPoint(event.clientX, event.clientY) : event.target;
  const tile = target?.closest?.('.editor-grid .tile');
  return tile ? [Number(tile.dataset.x), Number(tile.dataset.y)] : null;
}
function editorApplyBrush(cell) {
  const cells = editor.brush === 'fill' ? editorFill(editor.data, cell) : editorBrush(cell, editor.brush === 'three' ? 3 : 1);
  editorPaint(editor.data, cells, editor.tool.slice(1));
  editorRefresh(cells);
}
function editorPointerDown(event) {
  const cell = editorCell(event);
  if (!cell || event.button > 0) return;
  const [x, y] = cell, data = editor.data, piece = editorPieceAt(data, x, y);
  event.currentTarget?.setPointerCapture?.(event.pointerId);
  editor.note = '';
  if (editor.tool.startsWith('t')) {
    editorRemember();
    editor.drag = { paint: true, start: cell, last: cell };
    if (editor.brush !== 'rect') editorApplyBrush(cell);
    return;
  }
  if (editor.tool === 'erase') {
    if (piece) { editorRemember(); editorRemove(data, piece); }
  } else if (editor.tool.startsWith('start-')) {
    editorRemember();
    data.jugadores.find(player => player.id === editor.tool.slice(6)).heroeEn = cell;
  } else if (piece) {
    editor.selected = piece;
    editor.drag = { piece, start: cell, last: cell };
  } else if (editor.tool !== 'select') {
    editorRemember();
    const placed = editorPlace(data, editor.tool, x, y);
    if (typeof placed === 'string') { editor.history.pop(); editor.note = placed; }
    else editor.selected = placed;
  } else editor.selected = null;
  if (!editor.drag) renderEditor();
}
function editorPointerMove(event) {
  const drag = editor.drag, cell = drag && editorCell(event);
  if (!cell || (cell[0] === drag.last[0] && cell[1] === drag.last[1])) return;
  const from = drag.last;
  drag.last = cell;
  if (drag.paint && ['one', 'three'].includes(editor.brush)) for (const step of editorLine(from, cell)) editorApplyBrush(step);
}
function editorPointerUp(event) {
  if (event) editorPointerMove(event);
  const drag = editor.drag;
  if (!drag) return;
  editor.drag = null;
  if (drag.paint && editor.brush === 'rect') editorPaint(editor.data, editorRect(drag.start, drag.last), editor.tool.slice(1));
  if (drag.piece && (drag.last[0] !== drag.start[0] || drag.last[1] !== drag.start[1])) {
    editorRemember();
    if (!editorMove(editor.data, drag.piece, ...drag.last)) { editor.history.pop(); editor.note = 'No se puede mover ahí.'; }
  }
  renderEditor();
}

function editorSide() {
  const side = editorEl('aside', 'editor-side'), data = editor.data;
  if (editor.note) side.append(editorEl('p', 'editor-note', editor.note));
  const change = apply => value => { editorRemember(); apply(value); renderEditor(); };
  const piece = editor.selected;
  if (piece) {
    side.append(editorEl('h4', '', EDITOR_PIECES.find(entry => entry[0] === piece.tipo)[1]));
    if (piece.tipo !== 'recurso' || piece.nombre !== undefined) side.append(editorInput('Nombre', piece.nombre || '', 'text', change(value => { piece.nombre = value || undefined; })));
    if (['castillo', 'guardian'].includes(piece.tipo)) side.append(
      editorSelect('Pueblo', EDITOR_FACTIONS, piece.faccion, change(value => { piece.faccion = value; })),
      editorSelect(piece.tipo === 'castillo' ? 'Guarnición' : 'Fuerza', EDITOR_STRENGTHS, piece.fuerza || (piece.dueno ? 'fuerte' : 'media'), change(value => { piece.fuerza = value; })));
    if (piece.tipo === 'castillo') side.append(editorSelect('Dueño', [['', 'Sin señor'], ['j1', 'Tú'], ['j2', 'El rival']], piece.dueno || '', change(value => { if (value) piece.dueno = value; else delete piece.dueno; })));
    if (['mina', 'recurso'].includes(piece.tipo)) side.append(editorSelect('Recurso', EDITOR_RESOURCES, piece.recurso, change(value => { piece.recurso = value; })));
    if (piece.tipo === 'lugar') side.append(editorSelect('Qué es', EDITOR_PLACES, piece.clase, change(value => { piece.clase = value; })));
    if (piece.tipo === 'cofre') side.append(editorInput('Oro', piece.oro, 'number', change(value => { piece.oro = value; })));
    if (piece.tipo === 'recurso') side.append(editorInput('Cantidad', piece.cantidad, 'number', change(value => { piece.cantidad = value; })));
    side.append(editorButton('Quitar pieza', 'editor-danger', () => { editorRemember(); editorRemove(editor.data, piece); editor.selected = null; renderEditor(); }));
  } else {
    side.append(editorEl('h4', '', 'El mapa'), editorInput('Nombre', data.nombre, 'text', change(value => { data.nombre = value || 'Mapa sin nombre'; })),
      editorSelect('Tu pueblo', EDITOR_FACTIONS, data.jugadores[0].faccion, change(value => editorSetFaction(editor.data, 'j1', value))),
      editorSelect('Pueblo rival', EDITOR_FACTIONS, data.jugadores[1].faccion, change(value => editorSetFaction(editor.data, 'j2', value))),
      editorInput('Descripción', data.descripcion || '', 'text', change(value => { data.descripcion = value || undefined; })),
      editorEl('p', 'editor-hint', 'Gana quien deje al otro sin castillos.'));
  }
  side.append(editorChecks());
  return side;
}
function editorChecks() {
  const { errors, warnings } = MapFormat.check(editor.data), box = editorEl('section', 'editor-checks');
  box.append(editorEl('h4', '', errors.length ? `Revisión: ${errors.length} que impiden jugar` : warnings.length ? `Revisión: se puede jugar, ${warnings.length} avisos` : 'Revisión: todo en orden'));
  for (const [list, className] of [[errors, 'error'], [warnings, 'warning']]) box.append(...list.slice(0, 8).map(text => {
    const found = text.match(/(\d+),(\d+)/);
    return editorButton(editorMessage(text), `editor-check ${className}`, () => {
      if (!found) return;
      const tile = editorDialog.querySelector('.editor-grid')?.children[Number(found[2]) * editor.data.ancho + Number(found[1])];
      tile?.scrollIntoView({ block: 'center', inline: 'center' });
      tile?.focus();
    });
  }));
  return box;
}

// Las teclas del editor no llegan al juego que queda debajo. Esc no descarta cambios.
editorDialog.addEventListener('keydown', event => {
  event.stopPropagation();
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && editor.data && event.target.tagName !== 'INPUT') { event.preventDefault(); editorUndo(); }
});
editorDialog.addEventListener('cancel', event => {
  if (!editor.data) return;
  event.preventDefault();
  editorLeave();
});
document.querySelector('#open-editor').addEventListener('click', openMapList);
// Vuelta de una prueba: la partida de campaña se recupera con «Continuar».
document.querySelector('#editor-return').addEventListener('click', () => {
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  sceneQueue.length = 0;
  document.querySelector('#editor-return').hidden = true;
  state.battle = null;
  state.campaignStarted = false;
  showScreen('map');
  showOpeningScreen();
  editorDialog.showModal();
  renderEditor();
});
