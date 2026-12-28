// Arranque: se carga después de todos los módulos.

revealAround(state.hero.x, state.hero.y);
state.visited.add(key(state.hero.x, state.hero.y));
renderMap();
refreshSaveStatus();
showOpeningScreen();

matchMedia('(max-width: 599px)').addEventListener('change', () => { if (state.screen === 'map') { centerMapAt(state.hero.x, state.hero.y); renderMap(); } });
