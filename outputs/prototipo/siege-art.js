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
  // La de abajo va una fila más lejos para no tapar la puerta; las de los extremos, si caben.
  const lower = Math.min(below + 1, battle.rows - 1);
  const ends = [1, battle.rows - 1].filter(row => row <= above - 2 || row >= lower + 2);
  const towers = tier === 1 ? [above] : [above, lower, ...ends].sort((a, b) => a - b);
  return { column, gates, tier, towers, shooter: above };
}

function siegeTower({ x, y }, tier) {
  const base = y + 0.42, tall = [0, 1, 1.1, 1.2][tier], half = 0.44, top = base - tall;
  const body = tier === 1 ? '#7a5532' : '#9a9384', edge = '#221d15';
  let art = `<ellipse cx="${x}" cy="${base}" rx="0.62" ry="0.17" fill="#000" opacity=".4"/>`;
  art += `<path d="M${x - half} ${base}L${x - half * 0.86} ${top}H${x + half * 0.86}L${x + half} ${base}Z" fill="${body}" stroke="${edge}" stroke-width=".05"/>`;
  art += `<path d="M${x + 0.1} ${base}L${x + 0.08} ${top}H${x + half * 0.86}L${x + half} ${base}Z" fill="#000" opacity=".22"/>`;
  if (tier === 1) for (const dx of [-0.24, 0, 0.24]) art += `<path d="M${x + dx} ${top}V${base}" stroke="${edge}" stroke-width=".04"/>`;
  else for (let row = top + 0.3; row < base - 0.1; row += 0.3) art += `<path d="M${x - half * 0.9} ${row}H${x + half * 0.9}" stroke="${edge}" stroke-width=".03" opacity=".55"/>`;
  art += `<rect x="${x - 0.07}" y="${top + 0.36}" width=".14" height=".34" rx=".07" fill="#14100b"/>`;
  art += `<rect x="${x - half - 0.05}" y="${top - 0.12}" width="${half * 2 + 0.1}" height=".2" fill="${body}" stroke="${edge}" stroke-width=".05"/>`;
  for (let i = 0; i < 4; i++) art += `<rect x="${x - half - 0.05 + i * 0.28}" y="${top - 0.29}" width=".18" height=".19" fill="${body}" stroke="${edge}" stroke-width=".04"/>`;
  if (tier === 3) art += `<path d="M${x - 0.46} ${top - 0.29}L${x} ${top - 0.88}L${x + 0.46} ${top - 0.29}Z" fill="#6d2b23" stroke="${edge}" stroke-width=".05"/>`;
  const mast = tier === 3 ? top - 0.88 : top - 0.29;
  art += `<path d="M${x} ${mast}v-.55" stroke="${edge}" stroke-width=".06"/><path d="M${x} ${mast - 0.55}l.5 .13l-.5 .18z" fill="#c0392b" stroke="${edge}" stroke-width=".03"/>`;
  return art;
}

// Un tramo recto de muralla: adarve, sillares y almenas mirando fuera.
function siegeWall(points, tier) {
  if (!points.length) return '';
  const x = points[0].column + 0.75, top = points[0].y - 0.55, bottom = points.at(-1).y + 0.55, tall = bottom - top;
  const half = tier === 1 ? 0.26 : tier === 3 ? 0.46 : 0.4, edge = tier === 1 ? '#2a1c10' : '#221d15';
  let art = `<rect x="${x - half - 0.12}" y="${top + 0.18}" width="${half * 2}" height="${tall}" fill="#000" opacity=".4"/>`;
  art += `<rect x="${x - half}" y="${top}" width="${half * 2}" height="${tall}" fill="${tier === 1 ? '#8a6136' : '#948d7d'}" stroke="${edge}" stroke-width=".07"/>`;
  if (tier === 1) {
    for (let y = top + 0.22; y < bottom; y += 0.22) art += `<path d="M${x - half} ${y}l.12 -.12h${half * 2 - 0.12}" fill="none" stroke="${edge}" stroke-width=".045"/>`;
    return art;
  }
  art += `<rect x="${x - half + 0.22}" y="${top}" width="${half * 2 - 0.3}" height="${tall}" fill="#b4ad9b" stroke="${edge}" stroke-width=".04"/>`;
  for (let y = top + 0.3; y < bottom; y += 0.3) art += `<path d="M${x - half + 0.22} ${y}H${x + half - 0.08}" stroke="${edge}" stroke-width=".025" opacity=".45"/>`;
  for (let y = top + 0.04; y < bottom - 0.2; y += 0.36) art += `<rect x="${x - half - 0.09}" y="${y}" width=".27" height=".22" fill="#d3ccb9" stroke="${edge}" stroke-width=".05"/>`;
  return art;
}

function siegeGate({ x, y }, hp, tier) {
  const edge = '#221d15', stone = tier === 1 ? '#6b4a2b' : '#b4ad9b';
  if (hp <= 0) return [[-0.25, 0.25, 0.2], [0.18, 0.3, 0.16], [0, 0.05, 0.13], [-0.1, -0.22, 0.1], [0.28, -0.05, 0.09]]
    .map(([dx, dy, r]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${r}" ry="${r * 0.7}" fill="${stone}" stroke="${edge}" stroke-width=".04"/>`).join('');
  let art = `<rect x="${x - 0.56}" y="${y - 0.5}" width="1.12" height=".98" rx=".08" fill="${stone}" stroke="${edge}" stroke-width=".07"/>`;
  art += `<path d="M${x - 0.4} ${y + 0.42}V${y - 0.2}Q${x} ${y - 0.72} ${x + 0.4} ${y - 0.2}V${y + 0.42}Z" fill="#6e4522" stroke="${edge}" stroke-width=".07"/>`;
  art += `<path d="M${x - 0.18} ${y - 0.35}V${y + 0.42}M${x} ${y - 0.45}V${y + 0.42}M${x + 0.18} ${y - 0.35}V${y + 0.42}" stroke="${edge}" stroke-width=".035"/>`;
  art += `<path d="M${x - 0.34} ${y - 0.08}H${x + 0.34}M${x - 0.34} ${y + 0.24}H${x + 0.34}" stroke="#b8b0a0" stroke-width=".07"/>`;
  if (hp === 1) art += `<path d="M${x - 0.2} ${y - 0.3}l.14 .26l-.12 .18l.2 .3M${x + 0.22} ${y}l-.1 .16l.08 .2" fill="none" stroke="#ffb14a" stroke-width=".06"/>`;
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
  if (plan.tier === 3) {
    const x = width - 1.55, y = height / 2 + 0.4;
    art += `<g transform="translate(${x + 0.75} ${y + 0.6}) scale(1.25) translate(${-x - 0.75} ${-y - 0.6})"><rect x="${x}" y="${y - 2.4}" width="1.5" height="3" fill="#8a8374" stroke="#221d15" stroke-width=".06"/>`;
    for (let i = 0; i < 4; i++) art += `<rect x="${x + i * 0.4}" y="${y - 2.65}" width=".26" height=".27" fill="#8a8374" stroke="#221d15" stroke-width=".05"/>`;
    art += `<path d="M${x + 0.5} ${y + 0.6}v-.6q.25 -.35 .5 0v.6z" fill="#241a10"/><rect x="${x + 0.3}" y="${y - 1.7}" width=".18" height=".4" fill="#241a10"/><rect x="${x + 1}" y="${y - 1.7}" width=".18" height=".4" fill="#241a10"/></g>`;
  }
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
    const x = plan.column + 0.3, { y } = siegeCenter(plan.column, row);
    art += `<path d="M${x} ${y + 0.32}l-.5 -.24M${x} ${y - 0.1}l-.44 -.3" stroke="#221d15" stroke-width=".13" stroke-linecap="round"/>`;
    art += `<path d="M${x} ${y + 0.32}l-.5 -.24M${x} ${y - 0.1}l-.44 -.3" stroke="#9a6b3a" stroke-width=".07" stroke-linecap="round"/>`;
  }
  return art;
}

// Se vuelve a dibujar cuando la puerta cambia.
function paintSiege(battle, layer) {
  const plan = siegePlan(battle);
  const runs = [[]];
  for (let row = 0; row < battle.rows; row++) {
    if (plan.gates.includes(row)) runs.push([]);
    else runs.at(-1).push({ ...siegeCenter(plan.column, row), column: plan.column });
  }
  const art = siegeStakes(battle, plan) + runs.map(run => siegeWall(run, plan.tier)).join('')
    + plan.towers.map(row => siegeTower({ x: plan.column + 0.75, y: siegeCenter(plan.column, row).y }, plan.tier)).join('')
    + plan.gates.map(row => siegeGate({ x: plan.column + 0.75, y: siegeCenter(plan.column, row).y }, battle.gates[`${plan.column},${row}`] || 0, plan.tier)).join('');
  layer.innerHTML = siegeLayer('', battle, art).innerHTML;
}

// Desde dónde dispara la torre, en porcentaje del tablero.
function siegeShotOrigin(battle) {
  const plan = siegePlan(battle), { y } = siegeCenter(plan.column, plan.shooter), x = plan.column + 0.75;
  return { left: `${(x - 0.5) / (battle.cols + 0.5) * 100}%`, top: `${(y - 1.8) / (battle.rows * 0.866 + 0.289) * 100}%` };
}
