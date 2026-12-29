// Iconos propios de los objetos, dibujados en SVG.
const ITEM_ART = (() => {
  const icon = body => `<svg class="item-art" viewBox="0 0 48 48" aria-hidden="true" stroke="#24160a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  return {
    apprentice_robe: icon('<path d="M17 6h14l11 9-5 7-4-3 4 23H11l4-23-4 3-5-7z" fill="#5a4a9e"/><path d="M17 6l7 12 7-12" fill="#39306b"/><path d="M14 30h20" stroke="#e8c55a" stroke-width="3"/>'),
    watcher_ring: icon('<circle cx="24" cy="30" r="12" fill="none" stroke="#e8c55a" stroke-width="6"/><path d="M24 6l8 8-8 9-8-9z" fill="#c4412f"/>'),
    left_hand_ring: icon('<circle cx="24" cy="30" r="12" fill="none" stroke="#cfd8d2" stroke-width="6"/><path d="M24 6c9 4 9 14 0 18-9-4-9-14 0-18z" fill="#6fae58"/>'),
    mason_helmet: icon('<path d="M9 31c0-14 7-22 15-22s15 8 15 22z" fill="#a9b0ad"/><path d="M6 31h36v7H6z" fill="#7d8583"/><path d="M24 9v22" stroke="#e8c55a" stroke-width="4"/>'),
    elven_brooch: icon('<path d="M10 38C9 17 22 7 41 8c1 19-10 32-31 30z" fill="#6fae58"/><path d="M11 37L34 15M19 29l1-10M25 23l10 1" fill="none"/><circle cx="14" cy="34" r="4" fill="#e8c55a"/>'),
    road_boots: icon('<path d="M15 7h14v22l13 7v7H15z" fill="#8a5a2c"/><path d="M15 38h27v5H15z" fill="#4a2e14"/><path d="M15 14h14M15 20h14" stroke="#e8c55a"/>'),
    blue_stone: icon('<path d="M14 9h20l9 13-19 21L5 22z" fill="#4fb6e8"/><path d="M5 22h38M14 9l10 34L34 9" fill="none" stroke="#d8f4ff"/>'),
    scout_gloves: icon('<path d="M13 43V24L9 14c0-3 4-4 5-1l3 7V9c0-3 5-3 5 0v9V7c0-3 5-3 5 0v11V10c0-3 5-3 5 0v14l3-4c3-2 6 1 4 4l-7 11v8z" fill="#9a6b3a"/><path d="M13 36h19" stroke="#e8c55a" stroke-width="3"/>'),
    mage_staff: icon('<path d="M14 44L30 14" stroke="#6b4320" stroke-width="5"/><circle cx="33" cy="10" r="8" fill="#8f7ae0"/><path d="M24 13c3 8 11 9 17 4" fill="none" stroke="#e8c55a" stroke-width="3"/>'),
    druid_staff: icon('<path d="M16 44C20 34 24 26 29 12" stroke="#7a5630" stroke-width="5" fill="none"/><path d="M29 12c2-8 10-9 14-7-1 8-7 11-14 7z" fill="#6fae58"/><path d="M26 20c-8-1-11-8-10-12 7 0 11 5 10 12z" fill="#8cc56e"/>'),
    tower_blade: icon('<path d="M39 5L41 7 36 21 23 34l-7-7L29 12z" fill="#cfd8da"/><path d="M11 24l15 15" stroke="#e8c55a" stroke-width="5"/><path d="M17 33L7 43" stroke="#6b4320" stroke-width="7"/>')
  };
})();
