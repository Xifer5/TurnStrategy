// Retratos de quienes hablan o mandan.
const PORTRAITS = {
  Mara: 'mara', Gorak: 'gorak', 'Jefa de los Corrales': 'jefa', 'Maestro forjador': 'forjador', 'Portavoz del Consejo': 'portavoz',
  Consejero: 'consejero', 'El maestro mago': 'maestro', Maestro: 'maestro', 'El druida': 'druida',
  'Capitana Elen': 'elen', 'Capitana Ilvane': 'ilvane', Hydro: 'hydro', Ozag: 'ozag', Archivista: 'archivista',
  'Vecina del Vado': 'vecina', 'Jefe disidente': 'disidente',
  'Castellano Torvel': 'torvel', 'Castellana Nerys': 'nerys', 'Castellano Aelar': 'aelar',
  'Caudillo Urzag': 'urzag', 'Señor Aldemar': 'aldemar', 'Dama Saelin': 'saelin',
  'El rey': 'rey', Nhazir: 'nhazir', // No hablan: solo salen en la crónica.
  Fujur: 'fujur', Ardan: 'ardan', 'El Azuzador': 'azuzador', 'El Cortacaminos': 'cortacaminos', 'El Portero': 'portero',
  'Capitán del rey demonio': 'capitan', Nereth: 'capitan',
  Kharzug: 'lord', 'Bórek': 'rey-enano',
  Vorga: 'vorga', 'Rógin': 'rogin', Odrik: 'odrik', 'Vélda': 'velda', Durna: 'durna', Brinna: 'brinna', Alda: 'alda',
  'General Rodan': 'rodan', Rodan: 'rodan', Harlok: 'harlok', Torm: 'torm', Dorin: 'dorin', Ghazza: 'ghazza',
  'Capataz de la Brasa': 'capataz', 'Carcelera de los Grilletes': 'carcelera', 'General de segundo rango': 'general'
};
function portraitImg(name) {
  const img = document.createElement('img');
  const source = PORTRAITS[name] || '';
  img.src = source.startsWith('data:') ? source : `art/retratos/${source}.webp`;
  img.alt = '';
  img.className = 'portrait';
  return img;
}
// Líneas de diálogo: el retrato acompaña la primera frase seguida de cada personaje.
function dialogueLines(lines) {
  return lines.map(([who, text], index) => {
    const line = document.createElement('p'), name = document.createElement('b');
    name.textContent = who;
    line.append(name, document.createTextNode(text));
    if (PORTRAITS[who] && lines[index - 1]?.[0] !== who) {
      line.className = 'with-portrait';
      line.prepend(portraitImg(who));
    }
    return line;
  });
}
