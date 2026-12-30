// El héroe camina casilla a casilla. Solo es lo que se ve: las reglas se aplican al llegar.
let mapWalking = null;
// Recorridos de los enemigos durante el cambio de día: se apuntan al mover y se ven después.
let enemyTrails = [];
// Devuelve la función que apunta cada paso de `mover`. `guard` dice qué ejército lleva.
function trackEnemy(mover, guard) {
  let avatar;
  try { avatar = garrisonFor(guard).avatar; } catch { return () => {}; }
  const trail = { avatar, path: [{ x: mover.x, y: mover.y }] };
  enemyTrails.push(trail);
  return () => trail.path.push({ x: mover.x, y: mover.y });
}
// ¿Queda la casilla dentro de la vista, con una de margen? Si no, la cámara la sigue.
function mapNearView(x, y) {
  if (mapCamera.mode === 'all') return true;
  const view = mapViewport();
  const inside = (value, start, size, total) => value >= start + (start > 0 ? 1 : 0) && value < start + size - (start + size < total ? 1 : 0);
  return inside(x, view.x, view.width, W) && inside(y, view.y, view.height, H);
}
function canAnimateWalk() {
  return typeof mapGrid.animate === 'function' && !reducedMotion() && Boolean(tileRefs.get(key(state.hero.x, state.hero.y))?.querySelector?.('.unit-sprite'));
}
// Recorre `steps` y llama a `done` al terminar, con el héroe devuelto a su casilla de salida.
async function walkHero(steps, done) {
  const origin = { ...state.hero };
  const sprite = () => tileRefs.get(key(state.hero.x, state.hero.y))?.querySelector('.unit-sprite:not(.enemy-map-avatar)');
  const first = sprite(), size = first.getBoundingClientRect();
  const walker = document.createElement('div');
  walker.className = 'map-walker';
  walker.append(first.cloneNode(true));
  Object.assign(walker.style, { width: `${size.width}px`, height: `${size.height}px` });
  // Mientras camina no se puede tocar nada más: un clic o una tecla saltan al final.
  const shield = document.createElement('div');
  shield.className = 'map-walk-shield';
  let skipped = false, current = null;
  const skip = event => { event.preventDefault(); event.stopPropagation(); skipped = true; current?.finish(); };
  shield.addEventListener('pointerdown', skip);
  window.addEventListener('keydown', skip, true);
  document.body.append(walker, shield);
  mapWalking = walker;
  mapGrid.classList.add('walking');
  // Dónde queda el dibujo del héroe dentro de cualquier casilla.
  const home = tileRefs.get(key(origin.x, origin.y)).getBoundingClientRect();
  const offset = { x: size.left - home.left, y: size.top - home.top };
  const spot = ({ x, y }) => {
    const rect = tileRefs.get(key(x, y))?.getBoundingClientRect();
    return rect && { left: `${rect.left + offset.x}px`, top: `${rect.top + offset.y}px` };
  };
  const pace = Math.max(110, Math.min(200, 2600 / steps.length));
  let facing = 1;
  try {
    for (const step of steps) {
      if (skipped) break;
      const from = state.hero;
      if (!mapNearView(step.x, step.y)) { centerMapAt(step.x, step.y); renderMap(); }
      const start = spot(from), end = spot(step);
      if (!start || !end) break;
      if (step.x !== from.x) facing = step.x < from.x ? -1 : 1;
      walker.firstChild.style.scale = `${facing} 1`;
      Object.assign(walker.style, end);
      const hop = { left: `calc((${start.left} + ${end.left}) / 2)`, top: `calc((${start.top} + ${end.top}) / 2 - ${size.height * 0.12}px)` };
      current = walker.animate([start, hop, end], { duration: pace, easing: 'linear' });
      await Promise.race([current.finished.catch(() => {}), new Promise(resolve => setTimeout(resolve, pace + 120))]);
      state.hero = { x: step.x, y: step.y };
      revealAround(step.x, step.y);
      if (!skipped) renderMap();
    }
  } finally {
    window.removeEventListener('keydown', skip, true);
    walker.remove();
    shield.remove();
    mapGrid.classList.remove('walking');
    mapWalking = null;
    state.hero = origin;
  }
  done();
}
// Los enemigos recorren sus pasos. Devuelve false si no hay nada que enseñar.
function playEnemyWalk(done) {
  const trails = enemyTrails.filter(trail => trail.path.length > 1);
  enemyTrails = [];
  if (!trails.length || typeof mapGrid.animate !== 'function' || reducedMotion() || !mapGrid.getBoundingClientRect().width) return false;
  walkEnemies(trails).finally(done);
  return true;
}
async function walkEnemies(trails) {
  const shield = document.createElement('div');
  shield.className = 'map-walk-shield';
  let skipped = false, current = null, walker = null, hidden = null;
  const skip = event => { event.preventDefault(); event.stopPropagation(); skipped = true; current?.finish(); };
  shield.addEventListener('pointerdown', skip);
  window.addEventListener('keydown', skip, true);
  document.body.append(shield);
  mapWalking = shield;
  // La figura de verdad, ya en su destino, se oculta mientras camina la copia.
  const draw = () => {
    renderMap();
    if (hidden && (hidden.x !== state.hero.x || hidden.y !== state.hero.y)) tileRefs.get(key(hidden.x, hidden.y))?.classList.add('enemy-arriving');
  };
  try {
    for (const trail of trails) {
      if (skipped) break;
      const [first] = trail.path;
      hidden = trail.path[trail.path.length - 1];
      if (!mapNearView(first.x, first.y)) centerMapAt(first.x, first.y);
      draw();
      walker = document.createElement('div');
      walker.className = 'map-walker enemy';
      walker.append(unitSprite(trail.avatar));
      document.body.append(walker);
      const spot = ({ x, y }) => {
        const rect = tileRefs.get(key(x, y))?.getBoundingClientRect();
        return rect && { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` };
      };
      Object.assign(walker.style, spot(first));
      // Un instante quieto para que el ojo lo encuentre.
      await new Promise(resolve => setTimeout(resolve, 260));
      let from = first;
      for (const step of trail.path.slice(1)) {
        if (skipped) break;
        if (!mapNearView(step.x, step.y)) { centerMapAt(step.x, step.y); draw(); }
        const start = spot(from), end = spot(step);
        if (!start || !end) break;
        if (step.x !== from.x) walker.firstChild.style.scale = `${step.x < from.x ? -1 : 1} 1`;
        Object.assign(walker.style, end);
        current = walker.animate([start, end], { duration: 190, easing: 'linear' });
        await Promise.race([current.finished.catch(() => {}), new Promise(resolve => setTimeout(resolve, 310))]);
        from = step;
      }
      if (!skipped) await new Promise(resolve => setTimeout(resolve, 220));
      walker.remove();
    }
  } finally {
    window.removeEventListener('keydown', skip, true);
    walker?.remove();
    shield.remove();
    mapWalking = null;
    hidden = null;
    centerMapAt(state.hero.x, state.hero.y);
    renderMap();
  }
}
