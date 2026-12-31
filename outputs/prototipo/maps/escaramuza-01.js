// Mapa de prueba de la escaramuza, escrito a mano en el formato de mapa.
const SKIRMISH_ONE_DATA = {
  formato: 1,
  nombre: 'Los dos pasos',
  descripcion: 'Dos pasos cruzan la montaña. Un mapa pequeño para aprender: tu villa contra el castillo del Este.',
  ancho: 20,
  alto: 12,
  terreno: [
    'MMMMMMMMMMMMMMMMMMMM',
    'FFFF.........M.~....',
    'FFFF...========~....',
    '.......=.....M=~....',
    '.......=FFF..M=.....',
    '..======FFF..M====..',
    '.......=FFF..M=.....',
    '.......=.....M=.....',
    '.......========.....',
    '.......=.SSS.M.HHHH.',
    '.........SSS.M.HHHH.',
    'MMMMMMMMMMMMMMMMMMMM'
  ],
  jugadores: [
    { id: 'j1', faccion: 'humano', control: 'persona', heroeEn: [2, 5] },
    { id: 'j2', faccion: 'orco', control: 'maquina', heroeEn: [17, 5] }
  ],
  piezas: [
    { tipo: 'castillo', en: [2, 5], faccion: 'humano', dueno: 'j1', nombre: 'Villa del Oeste' },
    { tipo: 'castillo', en: [5, 9], faccion: 'humano', fuerza: 'media', nombre: 'Fuerte del Molino' },
    { tipo: 'castillo', en: [10, 1], faccion: 'elfo', fuerza: 'fuerte', nombre: 'Claro Alto' },
    { tipo: 'castillo', en: [17, 5], faccion: 'orco', dueno: 'j2', fuerza: 'fuerte', nombre: 'Colmillo del Este' },
    { tipo: 'guardian', en: [13, 2], faccion: 'orco', fuerza: 'media', nombre: 'Guardia del paso norte' },
    { tipo: 'guardian', en: [13, 8], faccion: 'orco', fuerza: 'debil', nombre: 'Guardia del paso sur' },
    { tipo: 'guardian', en: [6, 3], faccion: 'humano', fuerza: 'debil', nombre: 'Salteadores' },
    { tipo: 'mina', en: [4, 3], recurso: 'oro', nombre: 'Mina del camino' },
    { tipo: 'mina', en: [6, 2], recurso: 'piedra', nombre: 'Cantera vieja' },
    { tipo: 'mina', en: [3, 8], recurso: 'madera', nombre: 'Serrería' },
    { tipo: 'mina', en: [11, 7], recurso: 'oro', nombre: 'Mina del valle' },
    { tipo: 'mina', en: [16, 2], recurso: 'esencia', nombre: 'Cristales del este' },
    { tipo: 'cofre', en: [1, 9], oro: 500, nombre: 'Cofre olvidado' },
    { tipo: 'cofre', en: [11, 3], oro: 700, nombre: 'Cofre del claro' },
    { tipo: 'recurso', en: [4, 6], recurso: 'madera', cantidad: 6, nombre: 'Leña apilada' },
    { tipo: 'recurso', en: [17, 8], recurso: 'piedra', cantidad: 6, nombre: 'Bloques sueltos' }
  ],
  victoria: { tipo: 'castillos' }
};
