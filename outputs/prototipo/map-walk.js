// El héroe camina casilla a casilla. Solo es lo que se ve: las reglas se aplican al llegar.
let mapWalking = null;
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
