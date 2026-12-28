// Catálogo de contenido del prototipo. Las reglas del juego viven en game.js;
// aquí se guardan los datos para que castillo, ejército y combate compartan fuente.
window.STRATEGY_CONTENT = {
  schemaVersion: 1,
  resourceKeys: ['gold', 'wood', 'stone', 'essence'],
  factionCatalog: [
    { id: 'human', name: 'Humanos', status: 'playable' },
    { id: 'orc', name: 'Orcos', status: 'combat-prototype' },
    { id: 'undead', name: 'No muertos', status: 'planned' },
    { id: 'elf', name: 'Elfos', status: 'planned' },
    { id: 'dwarf', name: 'Enanos', status: 'planned' },
    { id: 'demon', name: 'Demonios', status: 'planned' }
  ],
  heroProfiles: {
    mara: {
      id: 'mara', name: 'Mara Vey', factionId: 'human', race: 'Humana', alignment: 'Custodia',
      class: 'Guardiana de frontera', portraitKey: 'mara',
      equipmentSlots: ['helmet', 'armor', 'pants', 'boots', 'gloves', 'rightWeapon', 'leftHand', 'amulet', 'rightRing', 'leftRing'],
      starting: {
        position: { x: 2, y: 4 }, hp: 18, magic: 6,
        stats: { level: 1, xp: 0, nextXp: 100, attack: 2, defense: 2, stamina: 5, maxStamina: 5 },
        magicSchools: { elemental: 1, vital: 1, umbral: 0, arcane: 0 }
      }
    }
  },
  factions: {
    human: {
      id: 'human', name: 'Humanos', alignment: 'Custodia',
      buildings: [
        { id: 'townHall', name: 'Ayuntamiento', desc: 'Produce oro cada día.', cost: {}, always: true },
        { id: 'barracks', name: 'Cuartel', desc: 'Recluta lanceros y espadachines.', cost: {}, always: true },
        { id: 'gallery', name: 'Galería de tiro', desc: 'Permite reclutar arqueros.', cost: { gold: 250, wood: 3 }, needs: ['barracks'] },
        { id: 'stables', name: 'Establos', desc: 'Desbloquea caballeros.', cost: { gold: 350, wood: 4, stone: 2 }, needs: ['gallery'] },
        { id: 'workshop', name: 'Taller de asedio', desc: 'Permite fabricar trebuchets.', cost: { gold: 300, wood: 4, stone: 4 }, needs: ['barracks'] },
        { id: 'aerie', name: 'Aviario real', desc: 'Refugio de los grifos.', cost: { gold: 500, wood: 4, stone: 3, essence: 1 }, needs: ['stables'] },
        { id: 'training', name: 'Patio de armas', desc: 'Entrena tropas para evolucionar.', cost: { gold: 400, wood: 3, stone: 3 }, needs: ['gallery'] },
        { id: 'civicHall', name: 'Ayuntamiento ampliado', artFile: 'art/ayuntamiento-nivel-2.png', desc: 'Eleva el ingreso de Cantoalba a 150 de oro al día.', cost: { gold: 380, stone: 2 }, needs: ['townHall'], upgradeOf: 'townHall' },
        { id: 'royalBarracks', name: 'Cuartel de la Guardia', artFile: 'art/barracks-nivel-2.png', desc: 'Cuartel ampliado: +4 lanceros y +2 espadachines por semana.', cost: { gold: 320, wood: 3, stone: 3 }, needs: ['barracks'], upgradeOf: 'barracks', effects: { weeklyGrowth: { spearmen: 4, swordsmen: 2 } } },
        { id: 'watchGallery', name: 'Galería de los Vigías', artFile: 'art/gallery-nivel-2.png', desc: 'Galería ampliada: +3 arqueros por semana.', cost: { gold: 350, wood: 4, stone: 2 }, needs: ['gallery'], upgradeOf: 'gallery', effects: { weeklyGrowth: { archers: 3 } } },
        { id: 'royalStables', name: 'Establos de la Corona', artFile: 'art/stables-nivel-2.png', desc: 'Establos ampliados: +1 caballero por semana.', cost: { gold: 450, wood: 4, stone: 3 }, needs: ['stables'], upgradeOf: 'stables', effects: { weeklyGrowth: { knights: 1 } } },
        { id: 'siegeFoundry', name: 'Maestranza de Asedio', artFile: 'art/workshop-nivel-2.png', desc: 'Taller ampliado: +1 trebuchet por semana.', cost: { gold: 450, wood: 5, stone: 4 }, needs: ['workshop'], upgradeOf: 'workshop', effects: { weeklyGrowth: { trebuchets: 1 } } },
        { id: 'griffinAerie', name: 'Aviario de los Grifos', artFile: 'art/aerie-nivel-2.png', desc: 'Aviario ampliado: +1 grifo por semana.', cost: { gold: 650, wood: 4, stone: 5, essence: 2 }, needs: ['aerie'], upgradeOf: 'aerie', effects: { weeklyGrowth: { griffins: 1 } } },
        { id: 'warAcademy', name: 'Academia de Armas', artFile: 'art/training-nivel-2.png', desc: 'Academia ampliada: reduce un 20% el coste de evolucionar tropas.', cost: { gold: 450, wood: 3, stone: 4 }, needs: ['training'], upgradeOf: 'training', effects: { evolutionDiscount: 0.2 } }
      ],
      units: [
        { id: 'spearmen', name: 'Lanceros', category: 'regular', tier: 1, role: 'Línea defensiva', buildingId: 'barracks', icon: '⚔', recruit: { cost: { gold: 50 }, groupSize: 3, weeklyGrowth: 12 }, battle: { id: 'p-lancer', position: { x: 2, y: 5 }, hp: 5, initiative: 3, movement: 2, range: 1, power: 1.2, icon: '⚔' } },
        { id: 'archers', name: 'Arqueros', category: 'regular', tier: 2, role: 'Ataque a distancia', buildingId: 'gallery', icon: '➶', recruit: { cost: { gold: 70 }, groupSize: 3, weeklyGrowth: 9 }, battle: { id: 'p-archer', position: { x: 1, y: 5 }, hp: 3, initiative: 4, movement: 2, range: 3, power: 1.7, icon: '➶' } },
        { id: 'swordsmen', name: 'Espadachines', category: 'regular', tier: 3, role: 'Ataque flexible', buildingId: 'barracks', icon: '✣', recruit: { cost: { gold: 80 }, groupSize: 2, weeklyGrowth: 8 }, battle: { id: 'p-sword', position: { x: 1, y: 4 }, hp: 5, initiative: 3, movement: 3, range: 1, power: 1.4, icon: '✣' } },
        { id: 'knights', name: 'Caballeros', category: 'regular', tier: 4, role: 'Carga y movilidad', buildingId: 'stables', icon: '♞', recruit: { cost: { gold: 160 }, groupSize: 1, weeklyGrowth: 3 }, battle: { id: 'p-knight', name: 'Caballeros', position: { x: 4, y: 5 }, hp: 7, initiative: 4, movement: 4, range: 1, power: 1.8, icon: '♞' } },
        { id: 'trebuchets', name: 'Trebuchet', category: 'siege', tier: 5, role: 'Asedio a distancia', buildingId: 'workshop', icon: '⚒', recruit: { cost: { gold: 220, wood: 2 }, groupSize: 1, weeklyGrowth: 1 }, battle: { id: 'p-trebuchet', position: { x: 0, y: 5 }, hp: 9, initiative: 1, movement: 1, range: 4, power: 2.4, icon: '⚒' } },
        { id: 'griffins', name: 'Grifos', category: 'mythic', tier: 6, role: 'Asalto aéreo', buildingId: 'aerie', icon: '✦', recruit: { cost: { gold: 350, essence: 1 }, groupSize: 1, weeklyGrowth: 1 }, battle: { id: 'p-griffin', position: { x: 5, y: 5 }, hp: 10, initiative: 5, movement: 4, range: 1, power: 2.2, icon: '✦' } },
        { id: 'pikes', name: 'Guardias de pica', category: 'evolved', tier: 1, role: 'Línea defensiva', icon: '⚔', battle: { id: 'p-pikes', position: { x: 2, y: 4 }, hp: 6, initiative: 3, movement: 2, range: 1, power: 1.5, icon: '⚔' } },
        { id: 'royalArchers', name: 'Arqueros de la corona', category: 'evolved', tier: 2, role: 'Ataque a distancia', icon: '➶', battle: { id: 'p-royal', position: { x: 0, y: 4 }, hp: 3, initiative: 5, movement: 2, range: 4, power: 2, icon: '➶' } }
      ],
      evolutions: [
        { from: 'spearmen', to: 'pikes', perUnit: 20, desc: '+1 vida por unidad · +daño' },
        { from: 'archers', to: 'royalArchers', perUnit: 25, desc: '+1 iniciativa · +alcance y daño' }
      ]
    },
    orc: {
      id: 'orc', name: 'Orcos', alignment: 'Vanguardia', affinity: ['elemental', 'umbral'],
      buildings: [
        { id: 'orcHall', name: 'Salón del clan', desc: 'Centro de mando del asentamiento orco.', cost: {}, always: true },
        { id: 'raiderCamp', name: 'Campamento de saqueadores', desc: 'Recluta saqueadores para hostigar la línea enemiga.', cost: {}, always: true },
        { id: 'warHunt', name: 'Pabellón de caza', desc: 'Recluta arqueros de guerra.', cost: { gold: 260, wood: 3 }, needs: ['raiderCamp'] },
        { id: 'bonePit', name: 'Foso de quebrantahuesos', desc: 'Entrena infantería orca de gran aguante.', cost: { gold: 340, wood: 3, stone: 2 }, needs: ['raiderCamp'] },
        { id: 'boarPens', name: 'Corrales de jabalíes', desc: 'Prepara monturas para cargas rápidas.', cost: { gold: 420, wood: 5, stone: 2 }, needs: ['warHunt'] },
        { id: 'ramForge', name: 'Forja de asedio', desc: 'Construye arietes blindados.', cost: { gold: 360, wood: 4, stone: 4 }, needs: ['bonePit'] },
        { id: 'stormNest', name: 'Nido de tormenta', desc: 'Atrae y adiestra al Roc de tormenta.', cost: { gold: 600, wood: 5, stone: 3, essence: 2 }, needs: ['boarPens'] },
        { id: 'orcDrill', name: 'Círculo de desafío', desc: 'Permite evolucionar las tropas del clan.', cost: { gold: 400, wood: 4, stone: 3 }, needs: ['raiderCamp'] }
      ],
      units: [
        { id: 'raiders', name: 'Saqueadores', category: 'regular', tier: 1, role: 'Hostigamiento móvil', buildingId: 'raiderCamp', icon: '⚔', recruit: { cost: { gold: 45 }, groupSize: 4, weeklyGrowth: 14 }, ability: { name: 'Impulso', description: 'Amenazan la retaguardia si avanzan antes de atacar.' }, battle: { id: 'o-raiders', spriteKey: 'raiders', hp: 4, initiative: 5, movement: 3, range: 1, power: 1.25, icon: '⚔' } },
        { id: 'warArchers', name: 'Arqueros de guerra', category: 'regular', tier: 2, role: 'Ataque a distancia', buildingId: 'warHunt', icon: '➶', recruit: { cost: { gold: 65 }, groupSize: 3, weeklyGrowth: 9 }, ability: { name: 'Tiro de hostigamiento', description: 'Presionan unidades expuestas desde la retaguardia.' }, battle: { id: 'o-archers', spriteKey: 'enemyArchers', hp: 3, initiative: 4, movement: 2, range: 4, power: 1.6, icon: '➶' } },
        { id: 'bonebreakers', name: 'Quebrantahuesos', category: 'regular', tier: 3, role: 'Línea pesada', buildingId: 'bonePit', icon: '▰', recruit: { cost: { gold: 120 }, groupSize: 2, weeklyGrowth: 6 }, ability: { name: 'Golpe demoledor', description: 'Su ataque castiga a tropas que no se han movido.' }, battle: { id: 'o-breakers', spriteKey: 'ashguards', hp: 7, initiative: 2, movement: 2, range: 1, power: 1.8, icon: '▰' } },
        { id: 'boarRiders', name: 'Jinetes de jabalí', category: 'regular', tier: 4, role: 'Carga y flanqueo', buildingId: 'boarPens', icon: '♞', recruit: { cost: { gold: 180 }, groupSize: 1, weeklyGrowth: 3 }, ability: { name: 'Carga', description: 'Ganan presión al recorrer distancia antes del ataque.' }, battle: { id: 'o-boarriders', spriteKey: 'warden', hp: 8, initiative: 5, movement: 4, range: 1, power: 2, icon: '♞' } },
        { id: 'batteringRam', name: 'Ariete blindado', category: 'siege', tier: 5, role: 'Asedio y ruptura de línea', buildingId: 'ramForge', icon: '⚒', recruit: { cost: { gold: 240, wood: 2 }, groupSize: 1, weeklyGrowth: 1 }, ability: { name: 'Brecha', description: 'Fuerte contra defensas; lento si queda aislado.' }, battle: { id: 'o-ram', spriteKey: 'sentinel', hp: 12, initiative: 1, movement: 1, range: 2, power: 2.8, icon: '⚒' } },
        { id: 'stormRoc', name: 'Roc de tormenta', category: 'mythic', tier: 6, role: 'Asalto aéreo', buildingId: 'stormNest', icon: '✦', recruit: { cost: { gold: 420, essence: 1 }, groupSize: 1, weeklyGrowth: 1 }, ability: { name: 'Descenso atronador', description: 'Amenaza varias posiciones con una entrada rápida.' }, battle: { id: 'o-roc', spriteKey: 'griffins', hp: 12, initiative: 6, movement: 5, range: 1, power: 2.4, icon: '✦' } },
        { id: 'devastators', name: 'Desgarradores', category: 'evolved', tier: 1, role: 'Hostigamiento móvil', icon: '⚔', battle: { id: 'o-raiders-up', spriteKey: 'raiders', hp: 4, initiative: 6, movement: 4, range: 1, power: 1.45, icon: '⚔' } },
        { id: 'stalkers', name: 'Acechadores', category: 'evolved', tier: 2, role: 'Ataque a distancia', icon: '➶', battle: { id: 'o-archers-up', spriteKey: 'enemyArchers', hp: 3, initiative: 5, movement: 2, range: 4, power: 1.9, icon: '➶' } },
        { id: 'linebreakers', name: 'Rompefilas', category: 'evolved', tier: 3, role: 'Línea pesada', icon: '▰', battle: { id: 'o-breakers-up', spriteKey: 'ashguards', hp: 8, initiative: 2, movement: 2, range: 1, power: 2.1, icon: '▰' } },
        { id: 'stormRiders', name: 'Jinetes de tormenta', category: 'evolved', tier: 4, role: 'Carga y flanqueo', icon: '♞', battle: { id: 'o-boarriders-up', spriteKey: 'warden', hp: 8, initiative: 6, movement: 5, range: 1, power: 2.3, icon: '♞' } },
        { id: 'assaultRam', name: 'Ariete de asalto', category: 'evolved', tier: 5, role: 'Asedio y ruptura de línea', icon: '⚒', battle: { id: 'o-ram-up', spriteKey: 'sentinel', hp: 15, initiative: 1, movement: 1, range: 2, power: 3.2, icon: '⚒' } },
        { id: 'ancientRoc', name: 'Roc ancestral', category: 'evolved', tier: 6, role: 'Asalto aéreo', icon: '✦', battle: { id: 'o-roc-up', spriteKey: 'griffins', hp: 14, initiative: 6, movement: 5, range: 1, power: 2.8, icon: '✦' } }
      ],
      evolutions: [
        { from: 'raiders', to: 'devastators', perUnit: 18, desc: '+1 iniciativa · +movimiento y daño' },
        { from: 'warArchers', to: 'stalkers', perUnit: 25, desc: '+1 iniciativa · +daño' },
        { from: 'bonebreakers', to: 'linebreakers', perUnit: 30, desc: '+1 vida · +daño' },
        { from: 'boarRiders', to: 'stormRiders', perUnit: 45, desc: '+1 iniciativa · +movimiento y daño' },
        { from: 'batteringRam', to: 'assaultRam', perUnit: 70, desc: '+resistencia · +daño de asedio' },
        { from: 'stormRoc', to: 'ancientRoc', perUnit: 90, desc: '+2 vida · +daño' }
      ],
      encounters: {
        scouts: {
          name: 'Avanzada orca', avatarUnitId: 'raiders',
          groups: [
            { unitId: 'raiders', count: 4, position: { x: 2, y: 0 } },
            { unitId: 'warArchers', count: 3, position: { x: 4, y: 0 } },
            { unitId: 'bonebreakers', count: 2, position: { x: 6, y: 0 } },
            { unitId: 'boarRiders', count: 2, position: { x: 3, y: 1 } }
          ]
        }
      }
    }
  }
};
