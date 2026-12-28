// Arranque: se carga después de todos los módulos.

revealAround(state.hero.x, state.hero.y);
state.visited.add(key(state.hero.x, state.hero.y));
renderMap();
refreshSaveStatus();
showOpeningScreen();
