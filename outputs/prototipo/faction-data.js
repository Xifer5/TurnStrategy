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
      class: 'Aprendiz de hechicera', portraitKey: 'mara',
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
        { id: 'townHall', name: 'Ayuntamiento', desc: 'Nivel 1: produce 100 de oro al día.', cost: {}, always: true, effects: { income: 100 } },
        { id: 'fort', name: 'Fuerte', desc: 'Nivel 1: empalizada. Las tropas crecen a su ritmo normal.', cost: {}, always: true, artSlot: 'fort', effects: { growthMultiplier: 1, defense: 'Empalizada' } },
        { id: 'barracks', name: 'Cuartel', desc: 'Recluta lanceros y espadachines.', cost: {}, always: true },
        { id: 'gallery', name: 'Galería de tiro', desc: 'Permite reclutar arqueros.', cost: { gold: 250, wood: 3 }, needs: ['barracks'] },
        { id: 'stables', name: 'Establos', desc: 'Desbloquea caballeros.', cost: { gold: 350, wood: 4, stone: 2 }, needs: ['gallery'] },
        { id: 'workshop', name: 'Taller de asedio', desc: 'Permite fabricar trebuchets.', cost: { gold: 300, wood: 4, stone: 4 }, needs: ['barracks'] },
        { id: 'aerie', name: 'Aviario real', desc: 'Refugio de los grifos.', cost: { gold: 500, wood: 4, stone: 3, essence: 1 }, needs: ['stables'] },
        { id: 'training', name: 'Patio de armas', desc: 'Entrena tropas para evolucionar.', cost: { gold: 400, wood: 3, stone: 3 }, needs: ['gallery'] },
        { id: 'market', name: 'Mercado', artFile: 'art/mercado.webp', desc: 'Compra y vende madera, piedra y esencia.', cost: { gold: 400, wood: 3 }, needs: ['townHall'] },
        { id: 'mageGuild', name: 'Gremio de magia', artFile: 'art/gremio.webp', desc: 'Enseña los hechizos de nivel 1.', cost: { gold: 500, wood: 3, stone: 3 }, needs: ['townHall'] },
        { id: 'mageGuild2', name: 'Gremio de magia superior', artFile: 'art/gremio-2.webp', desc: 'Enseña los hechizos de nivel 2.', cost: { gold: 900, stone: 4, essence: 2 }, needs: ['mageGuild'], upgradeOf: 'mageGuild' },
        { id: 'mageGuild3', name: 'Sala de los sabios', artFile: 'art/gremio-2.webp', desc: 'Enseña el nivel 3 a quien tenga Erudición básica.', cost: { gold: 1100, stone: 5, essence: 3 }, needs: ['mageGuild2'], upgradeOf: 'mageGuild2' },
        { id: 'mageGuild4', name: 'Torre arcana', artFile: 'art/gremio-2.webp', desc: 'Enseña el nivel 4 a quien tenga Erudición avanzada.', cost: { gold: 1400, stone: 5, essence: 4 }, needs: ['mageGuild3'], upgradeOf: 'mageGuild3' },
        { id: 'mageGuild5', name: 'Cúpula de los cinco círculos', artFile: 'art/gremio-2.webp', desc: 'Enseña el nivel 5 a quien tenga Erudición experta.', cost: { gold: 1800, stone: 6, essence: 5 }, needs: ['mageGuild4'], upgradeOf: 'mageGuild4' },
        { id: 'civicHall', name: 'Ayuntamiento ampliado', artFile: 'art/ayuntamiento-nivel-2.webp', desc: 'Nivel 2: produce 250 de oro al día.', cost: { gold: 500, wood: 2, stone: 2 }, needs: ['townHall'], upgradeOf: 'townHall', effects: { income: 250 } },
        { id: 'councilPalace', name: 'Palacio del Concejo', artFile: 'art/ayuntamiento-nivel-3.webp', desc: 'Nivel 3: produce 550 de oro al día.', cost: { gold: 1200, wood: 4, stone: 5 }, needs: ['civicHall'], upgradeOf: 'civicHall', effects: { income: 550 } },
        { id: 'capitol', name: 'Capitolio', artFile: 'art/ayuntamiento-nivel-4.webp', desc: 'Nivel 4: produce 1100 de oro al día, casi todo lo que cuesta reclutar una semana completa.', cost: { gold: 2800, wood: 6, stone: 8, essence: 2 }, needs: ['councilPalace', 'stoneCastle'], upgradeOf: 'councilPalace', effects: { income: 1100 } },
        { id: 'citadel', name: 'Ciudadela', artFile: 'art/tollgate-nivel-2.webp', desc: 'Nivel 2: +25% de tropas cada semana. Defensa: muralla de piedra.', cost: { gold: 500, wood: 2, stone: 4 }, needs: ['fort'], upgradeOf: 'fort', effects: { growthMultiplier: 1.25, defense: 'Muralla de piedra' } },
        { id: 'stoneCastle', name: 'Castillo', artFile: 'art/tollgate-nivel-3.webp', desc: 'Nivel 3: +50% de tropas cada semana. Defensa: muralla y foso.', cost: { gold: 1000, wood: 4, stone: 6 }, needs: ['citadel'], upgradeOf: 'citadel', effects: { growthMultiplier: 1.5, defense: 'Muralla y foso' } },
        { id: 'royalKeep', name: 'Bastión real', artFile: 'art/tollgate-nivel-4.webp', desc: 'Nivel 4: el doble de tropas cada semana. Defensa: muralla, foso y torres.', cost: { gold: 2000, wood: 6, stone: 8, essence: 1 }, needs: ['stoneCastle'], upgradeOf: 'stoneCastle', effects: { growthMultiplier: 2, defense: 'Muralla, foso y torres' } },
        { id: 'royalBarracks', name: 'Cuartel de la Guardia', artFile: 'art/barracks-nivel-2.webp', desc: 'Cuartel ampliado: +4 lanceros y +2 espadachines por semana.', cost: { gold: 320, wood: 3, stone: 3 }, needs: ['barracks'], upgradeOf: 'barracks', effects: { weeklyGrowth: { spearmen: 4, swordsmen: 2 } } },
        { id: 'watchGallery', name: 'Galería de los Vigías', artFile: 'art/gallery-nivel-2.webp', desc: 'Galería ampliada: +3 arqueros por semana.', cost: { gold: 350, wood: 4, stone: 2 }, needs: ['gallery'], upgradeOf: 'gallery', effects: { weeklyGrowth: { archers: 3 } } },
        { id: 'royalStables', name: 'Establos de la Corona', artFile: 'art/stables-nivel-2.webp', desc: 'Establos ampliados: +1 caballero por semana.', cost: { gold: 450, wood: 4, stone: 3 }, needs: ['stables'], upgradeOf: 'stables', effects: { weeklyGrowth: { knights: 1 } } },
        { id: 'siegeFoundry', name: 'Maestranza de Asedio', artFile: 'art/workshop-nivel-2.webp', desc: 'Taller ampliado: +1 trebuchet por semana.', cost: { gold: 450, wood: 5, stone: 4 }, needs: ['workshop'], upgradeOf: 'workshop', effects: { weeklyGrowth: { trebuchets: 1 } } },
        { id: 'griffinAerie', name: 'Aviario de los Grifos', artFile: 'art/aerie-nivel-2.webp', desc: 'Aviario ampliado: +1 grifo por semana.', cost: { gold: 650, wood: 4, stone: 5, essence: 2 }, needs: ['aerie'], upgradeOf: 'aerie', effects: { weeklyGrowth: { griffins: 1 } } },
        { id: 'warAcademy', name: 'Academia de Armas', artFile: 'art/training-nivel-2.webp', desc: 'Academia ampliada: reduce un 20% el coste de evolucionar tropas.', cost: { gold: 450, wood: 3, stone: 4 }, needs: ['training'], upgradeOf: 'training', effects: { evolutionDiscount: 0.2 } }
      ],
      units: [
        { id: 'spearmen', name: 'Lanceros', category: 'regular', tier: 1, role: 'Línea defensiva', buildingId: 'barracks', icon: '⚔', recruit: { cost: { gold: 50 }, groupSize: 3, weeklyGrowth: 12 }, battle: { id: 'p-lancer', hp: 8, attack: 4, defense: 5, damage: [1, 3], speed: 4 } },
        { id: 'archers', name: 'Arqueros', category: 'regular', tier: 2, role: 'Ataque a distancia', buildingId: 'gallery', icon: '➶', recruit: { cost: { gold: 70 }, groupSize: 3, weeklyGrowth: 9 }, battle: { id: 'p-archer', hp: 6, attack: 5, defense: 3, damage: [2, 3], speed: 4, shots: 12 } },
        { id: 'swordsmen', name: 'Espadachines', category: 'regular', tier: 3, role: 'Ataque flexible', buildingId: 'barracks', icon: '✣', recruit: { cost: { gold: 80 }, groupSize: 2, weeklyGrowth: 8 }, battle: { id: 'p-sword', hp: 14, attack: 7, defense: 7, damage: [3, 4], speed: 5 } },
        { id: 'knights', name: 'Caballeros', category: 'regular', tier: 4, role: 'Carga y movilidad', buildingId: 'stables', icon: '♞', recruit: { cost: { gold: 160 }, groupSize: 1, weeklyGrowth: 3 }, battle: { id: 'p-knight', name: 'Caballeros', hp: 30, attack: 10, defense: 9, damage: [6, 9], speed: 7, abilities: ['charge'] } },
        { id: 'trebuchets', name: 'Trebuchet', category: 'siege', tier: 5, role: 'Asedio a distancia', buildingId: 'workshop', icon: '⚒', recruit: { cost: { gold: 220, wood: 2 }, groupSize: 1, weeklyGrowth: 1 }, battle: { id: 'p-trebuchet', hp: 40, attack: 10, defense: 8, damage: [8, 12], speed: 3, shots: 10, abilities: ['noRangePenalty'] } },
        { id: 'griffins', name: 'Grifos', category: 'mythic', tier: 6, role: 'Asalto aéreo', buildingId: 'aerie', icon: '✦', recruit: { cost: { gold: 350, essence: 1 }, groupSize: 1, weeklyGrowth: 1 }, battle: { id: 'p-griffin', hp: 25, attack: 9, defense: 9, damage: [5, 8], speed: 8, abilities: ['flying', 'unlimitedRetaliation'] } },
        { id: 'pikes', name: 'Guardias de pica', category: 'evolved', tier: 1, role: 'Línea defensiva', icon: '⚔', battle: { id: 'p-pikes', hp: 10, attack: 5, defense: 7, damage: [2, 3], speed: 5 } },
        { id: 'royalArchers', name: 'Arqueros de la corona', category: 'evolved', tier: 2, role: 'Ataque a distancia', icon: '➶', battle: { id: 'p-royal', hp: 7, attack: 6, defense: 4, damage: [3, 4], speed: 6, shots: 24 } },
        { id: 'champions', name: 'Adalides', category: 'evolved', tier: 3, role: 'Ataque flexible', icon: '✣', battle: { id: 'p-champion', hp: 16, attack: 8, defense: 9, damage: [3, 5], speed: 5 } },
        { id: 'oathKnights', name: 'Caballeros del juramento', category: 'evolved', tier: 4, role: 'Carga y movilidad', icon: '♞', battle: { id: 'p-oath', hp: 34, attack: 11, defense: 10, damage: [6, 10], speed: 8, abilities: ['charge'] } },
        { id: 'royalTrebuchets', name: 'Trebuchet real', category: 'evolved', tier: 5, role: 'Asedio a distancia', icon: '⚒', battle: { id: 'p-royaltrebuchet', hp: 45, attack: 11, defense: 9, damage: [9, 13], speed: 3, shots: 12, abilities: ['noRangePenalty', 'breaker'] } },
        { id: 'royalGriffins', name: 'Grifos reales', category: 'evolved', tier: 6, role: 'Asalto aéreo', icon: '✦', battle: { id: 'p-royalgriffin', hp: 30, attack: 10, defense: 10, damage: [6, 9], speed: 10, abilities: ['flying', 'unlimitedRetaliation'] } }
      ],
      evolutions: [
        { from: 'spearmen', to: 'pikes', perUnit: 20, desc: '+1 vida por unidad · +daño' },
        { from: 'archers', to: 'royalArchers', perUnit: 25, desc: '+1 iniciativa · +alcance y daño' },
        { from: 'swordsmen', to: 'champions', perUnit: 28, desc: '+vida, ataque y defensa' },
        { from: 'knights', to: 'oathKnights', perUnit: 55, desc: '+1 iniciativa · +vida y daño' },
        { from: 'trebuchets', to: 'royalTrebuchets', perUnit: 75, desc: '+disparos · +daño de asedio' },
        { from: 'griffins', to: 'royalGriffins', perUnit: 90, desc: '+2 iniciativa · +vida y daño' }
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
        { id: 'raiders', name: 'Saqueadores', category: 'regular', tier: 1, role: 'Hostigamiento móvil', buildingId: 'raiderCamp', icon: '⚔', recruit: { cost: { gold: 45 }, groupSize: 4, weeklyGrowth: 17 }, ability: { name: 'Impulso', description: 'Amenazan la retaguardia si avanzan antes de atacar.' }, battle: { id: 'o-raiders', spriteKey: 'orcRaider', hp: 8, attack: 5, defense: 3, damage: [1, 3], speed: 6 } },
        { id: 'warArchers', name: 'Arqueros de guerra', category: 'regular', tier: 2, role: 'Ataque a distancia', buildingId: 'warHunt', icon: '➶', recruit: { cost: { gold: 65 }, groupSize: 3, weeklyGrowth: 11 }, ability: { name: 'Tiro de hostigamiento', description: 'Presionan unidades expuestas desde la retaguardia.' }, battle: { id: 'o-archers', spriteKey: 'orcArcher', hp: 6, attack: 5, defense: 3, damage: [2, 3], speed: 4, shots: 12 } },
        { id: 'bonebreakers', name: 'Quebrantahuesos', category: 'regular', tier: 3, role: 'Línea pesada', buildingId: 'bonePit', icon: '▰', recruit: { cost: { gold: 120 }, groupSize: 2, weeklyGrowth: 7 }, ability: { name: 'Golpe demoledor', description: 'Su ataque castiga a tropas que no se han movido.' }, battle: { id: 'o-breakers', spriteKey: 'orcBreaker', hp: 18, attack: 8, defense: 7, damage: [3, 5], speed: 4 } },
        { id: 'boarRiders', name: 'Jinetes de jabalí', category: 'regular', tier: 4, role: 'Carga y flanqueo', buildingId: 'boarPens', icon: '♞', recruit: { cost: { gold: 180 }, groupSize: 1, weeklyGrowth: 3 }, ability: { name: 'Carga', description: 'Ganan presión al recorrer distancia antes del ataque.' }, battle: { id: 'o-boarriders', spriteKey: 'orcBoar', hp: 24, attack: 9, defense: 6, damage: [5, 7], speed: 7, abilities: ['charge'] } },
        { id: 'batteringRam', name: 'Ariete blindado', category: 'siege', tier: 5, role: 'Asedio y ruptura de línea', buildingId: 'ramForge', icon: '⚒', recruit: { cost: { gold: 240, wood: 2 }, groupSize: 1, weeklyGrowth: 1 }, ability: { name: 'Brecha', description: 'Fuerte contra defensas; lento si queda aislado.' }, battle: { id: 'o-ram', spriteKey: 'sentinel', hp: 45, attack: 9, defense: 10, damage: [6, 10], speed: 3 } },
        { id: 'stormRoc', name: 'Roc de tormenta', category: 'mythic', tier: 6, role: 'Asalto aéreo', buildingId: 'stormNest', icon: '✦', recruit: { cost: { gold: 420, essence: 1 }, groupSize: 1, weeklyGrowth: 1 }, ability: { name: 'Descenso atronador', description: 'Amenaza varias posiciones con una entrada rápida.' }, battle: { id: 'o-roc', spriteKey: 'griffins', hp: 30, attack: 9, defense: 8, damage: [6, 9], speed: 9, abilities: ['flying'] } },
        { id: 'devastators', name: 'Desgarradores', category: 'evolved', tier: 1, role: 'Hostigamiento móvil', icon: '⚔', battle: { id: 'o-raiders-up', spriteKey: 'raiders', hp: 9, attack: 6, defense: 4, damage: [2, 3], speed: 7 } },
        { id: 'stalkers', name: 'Acechadores', category: 'evolved', tier: 2, role: 'Ataque a distancia', icon: '➶', battle: { id: 'o-archers-up', spriteKey: 'enemyArchers', hp: 7, attack: 6, defense: 4, damage: [3, 4], speed: 5, shots: 16 } },
        { id: 'linebreakers', name: 'Rompefilas', category: 'evolved', tier: 3, role: 'Línea pesada', icon: '▰', battle: { id: 'o-breakers-up', spriteKey: 'ashguards', hp: 22, attack: 9, defense: 9, damage: [4, 6], speed: 4 } },
        { id: 'stormRiders', name: 'Jinetes de tormenta', category: 'evolved', tier: 4, role: 'Carga y flanqueo', icon: '♞', battle: { id: 'o-boarriders-up', spriteKey: 'warden', hp: 30, attack: 11, defense: 8, damage: [6, 8], speed: 8, abilities: ['charge'] } },
        { id: 'assaultRam', name: 'Ariete de asalto', category: 'evolved', tier: 5, role: 'Asedio y ruptura de línea', icon: '⚒', battle: { id: 'o-ram-up', spriteKey: 'sentinel', hp: 55, attack: 11, defense: 12, damage: [8, 12], speed: 3 } },
        { id: 'ancientRoc', name: 'Roc ancestral', category: 'evolved', tier: 6, role: 'Asalto aéreo', icon: '✦', battle: { id: 'o-roc-up', spriteKey: 'griffins', hp: 40, attack: 12, defense: 10, damage: [8, 11], speed: 10, abilities: ['flying'] } }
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
            { unitId: 'raiders', count: 4 },
            { unitId: 'warArchers', count: 3 },
            { unitId: 'bonebreakers', count: 2 },
            { unitId: 'boarRiders', count: 2 }
          ]
        }
      }
    }
  }
};
