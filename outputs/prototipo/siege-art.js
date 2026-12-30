// Fortificación que se dibuja en los asedios. La fuerza de la torre marca el nivel:
// 1 empalizada con una atalaya, 2 muralla de piedra con torres, 3 castillo con torreón.
const siegeTier = turret => turret >= 16 ? 3 : turret >= 10 ? 2 : 1;
const siegeCenter = (column, row) => ({ x: column + (row % 2 ? 0.5 : 0) + 0.5, y: row * 0.866 + 0.577 });

function siegePlan(battle) {
  const config = CombatRules.scenarios[battle.scenario];
  const column = Number(config.gates[0].split(',')[0]);
  const gates = config.gates.map(k => Number(k.split(',')[1])).sort((a, b) => a - b);
  const tier = siegeTier(config.turret);
  const above = gates[0] - 1, below = gates.at(-1) + 1;
  // Dos torres guardan la puerta; la de abajo, una fila más lejos para no taparla.
  const towers = tier === 1 ? [above] : [above, Math.min(below + 1, battle.rows - 1)];
  return { column, gates, tier, towers, shooter: above };
}

const siegeImage = (name, x, y, width, height) =>
  `<image href="art/asedio/${name}.webp" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="none"/>`;

// Ancho, alto de cada atalaya según el nivel.
const SIEGE_TOWERS = [null, ['torre-madera', 1.35, 2.18], ['torre-piedra', 1.5, 2.49], ['torre-tejado', 1.36, 2.82]];
function siegeTower({ x, y }, tier) {
  const [name, width, height] = SIEGE_TOWERS[tier], base = y + 0.55;
  return `<ellipse cx="${x}" cy="${base - 0.12}" rx="${width * 0.45}" ry=".2" fill="#000" opacity=".4"/>` + siegeImage(name, x - width / 2, base - height, width, height);
}

// Un tramo recto de muralla: la pieza pintada se repite hacia abajo y se recorta al largo.
function siegeWall(points, tier) {
  if (!points.length) return '';
  const width = tier === 1 ? 1.1 : 1.25, tile = width * 640 / 220;
  const x = points[0].column + 0.75 - width / 2, top = points[0].y - 0.55, tall = points.at(-1).y + 0.55 - top;
  const name = tier === 1 ? 'muralla-madera' : 'muralla-piedra';
  let tiles = '';
  for (let y = 0; y < tall; y += tile - 0.02) tiles += siegeImage(name, 0, y, width, tile);
  return `<rect x="${x - 0.1}" y="${top + 0.18}" width="${width}" height="${tall}" fill="#000" opacity=".4"/>`
    + `<svg x="${x}" y="${top}" width="${width}" height="${tall}">${tiles}</svg>`;
}

// Entera o agrietada, la puerta pintada; derribada, solo escombros en el hueco.
function siegeGate({ x, y }, hp, tier) {
  const stone = tier === 1 ? '#6b4a2b' : '#8d877a';
  if (hp <= 0) return [[-0.3, 0.28, 0.22], [0.2, 0.32, 0.18], [0.02, 0.06, 0.14], [-0.14, -0.2, 0.1], [0.32, -0.04, 0.1]]
    .map(([dx, dy, r]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${r}" ry="${r * 0.7}" fill="${stone}" stroke="#221d15" stroke-width=".04"/>`).join('');
  let art = siegeImage(tier === 1 ? 'puerta-madera' : 'puerta-piedra', x - 0.47, y - 0.52, 0.94, 1.02);
  if (hp === 1) art += `<path d="M${x - 0.2} ${y - 0.32}l.14 .26l-.12 .18l.2 .3M${x + 0.22} ${y - 0.05}l-.1 .16l.08 .2" fill="none" stroke="#ffb14a" stroke-width=".06"/>`;
  return art;
}

// El suelo de dentro: enlosado, casas y, en los castillos, el torreón.
function siegeGround(battle, plan) {
  const width = battle.cols + 0.5, height = battle.rows * 0.866 + 0.289;
  const edge = Array.from({ length: battle.rows }, (_, row) => siegeCenter(plan.column, row));
  const inside = `M${edge[0].x} 0${edge.map(p => `L${p.x} ${p.y}`).join('')}L${edge.at(-1).x} ${height}H${width}V0Z`;
  const wood = plan.tier === 1;
  let art = `<path d="${inside}" fill="${wood ? '#5d4a2f' : '#6b665a'}" opacity=".72"/>`;
  for (let y = 0.45; y < height; y += 0.55) art += `<path d="M${plan.column + 1.1} ${y}H${width}" stroke="#000" stroke-width=".03" stroke-dasharray=".55 .18" opacity=".3"/>`;
  return art;
}

function siegeLayer(className, battle, art) {
  const layer = document.createElement('div');
  layer.className = className;
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `<svg viewBox="0 0 ${battle.cols + 0.5} ${battle.rows * 0.866 + 0.289}" width="100%" height="100%" preserveAspectRatio="none">${art}</svg>`;
  return layer;
}

// Estacas clavadas delante del muro, apuntando al atacante.
function siegeStakes(battle, plan) {
  let art = '';
  for (let row = 0; row < battle.rows; row++) {
    if (plan.gates.includes(row)) continue;
    const x = plan.column + 0.14, { y } = siegeCenter(plan.column, row);
    art += `<path d="M${x} ${y + 0.32}l-.5 -.24M${x} ${y - 0.1}l-.44 -.3" stroke="#221d15" stroke-width=".13" stroke-linecap="round"/>`;
    art += `<path d="M${x} ${y + 0.32}l-.5 -.24M${x} ${y - 0.1}l-.44 -.3" stroke="#9a6b3a" stroke-width=".07" stroke-linecap="round"/>`;
  }
  return art;
}

// Se vuelve a dibujar cuando la puerta cambia.
function paintSiege(battle, layer) {
  const state = JSON.stringify(battle.gates);
  if (layer.dataset.gates === state) return;
  layer.dataset.gates = state;
  const plan = siegePlan(battle);
  const runs = [[]];
  for (let row = 0; row < battle.rows; row++) {
    if (plan.gates.includes(row)) runs.push([]);
    else runs.at(-1).push({ ...siegeCenter(plan.column, row), column: plan.column });
  }
  // El torreón va en esta capa para que la rejilla no lo apague.
  const keep = plan.tier === 3 ? siegeImage('torreon', battle.cols + 0.5 - 2.6, battle.rows * 0.866 / 2 - 1.4, 2.6, 2.8) : '';
  const art = keep + siegeStakes(battle, plan) + runs.map(run => siegeWall(run, plan.tier)).join('')
    + plan.towers.map(row => siegeTower({ x: plan.column + 0.75, y: siegeCenter(plan.column, row).y }, plan.tier)).join('')
    + plan.gates.map(row => siegeGate({ x: plan.column + 0.75, y: siegeCenter(plan.column, row).y }, battle.gates[`${plan.column},${row}`] || 0, plan.tier)).join('');
  layer.innerHTML = siegeLayer('', battle, art).innerHTML;
}

// Desde dónde dispara la torre, en porcentaje del tablero.
function siegeShotOrigin(battle) {
  const plan = siegePlan(battle), { y } = siegeCenter(plan.column, plan.shooter), x = plan.column + 0.75;
  return { left: `${(x - 0.5) / (battle.cols + 0.5) * 100}%`, top: `${(y - 1.8) / (battle.rows * 0.866 + 0.289) * 100}%` };
}
