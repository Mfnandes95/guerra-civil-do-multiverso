/**
 * Mapas Top-Down 16x16 do Capítulo 3:
 * - Parte 1 (A Fé do Seminarista): corredor_vitrais, capela_sesc
 * - Parte 2 (A Primeira Incursão): patio_incursao
 */

export const TILE_SIZE_C3 = 16;

const C3_CHAR = {
  '.': 0,  // Grama
  'p': 2,  // Pedra
  's': 3,  // Pátio Sesc
  'b': 4,  // Arbusto (sólido)
  'W': 6,  // Parede tijolinho (sólido)
  'w': 7,  // Parede janela (sólido)
  'R': 8,  // Telhado (sólido)
  'r': 9,  // Beiral (sólido)
  'D': 10, // Porta
  'm': 11, // Tapete
  'B': 14, // Banco (sólido)
  'X': 15, // Fenda
  '#': 17, // Parede interna (sólido)
  '_': 20, // Mármore
  '=': 21, // Tapete vermelho
  'A': 22, // Altar (sólido)
  'E': 25, // Saída
  ' ': 26, // Vazio escuro (sólido)
  'V': 28, // Vitral chão
};

export const C3_SOLID_TILES = new Set([4, 6, 7, 8, 9, 14, 17, 22, 26]);

function parseC3(rows) {
  const w = rows[0].length;
  return rows.map((row, y) => {
    if (row.length !== w) throw new Error(`Cap3 linha ${y}: esperado ${w}, veio ${row.length}`);
    return [...row].map((ch) => C3_CHAR[ch] ?? 20);
  });
}

export const CAP3_MAPS = {
  corredor_vitrais: {
    id: 'corredor_vitrais',
    title: 'Cap. 3 (P1) — Corredor dos Vitrais',
    grid: parseC3([
      '                        ',
      ' ###################### ',
      ' #__V____V____V____V__# ',
      ' #____________________# ',
      ' #____________________D ',
      ' #====================D ',
      ' #____________________# ',
      ' #__V____V____V____V__# ',
      ' ###################### ',
      '                        ',
    ]),
    signs: [
      { x: 344, y: 50, text: 'CAPELA >>' },
    ],
    entrances: [
      {
        x: 346, y: 60, w: 30, h: 36,
        targetMap: 'capela_sesc', targetX: 192, targetY: 204, targetFacing: 'up',
        label: 'Capela do Silêncio',
      },
    ],
    interactables: [
      { id: 'bebedouro_vitrais', type: 'humor', frame: 8, x: 164, y: 40, prompt: '[E] Bebedouro' },
      { id: 'pocao_vitrais', type: 'potion', frame: 3, x: 256, y: 112, prompt: '[E] Pegar Poção' },
    ],
  },

  capela_sesc: {
    id: 'capela_sesc',
    title: 'Cap. 3 (P1) — Capela do Silêncio',
    grid: parseC3([
      '                        ',
      ' #######VVVVVVVV####### ',
      ' #____________________# ',
      ' #________AAAA________# ',
      ' #_________==_________# ',
      ' #__BBB____==____BBB__# ',
      ' #_________==_________# ',
      ' #__BBB____==____BBB__# ',
      ' #_________==_________# ',
      ' #__BBB____==____BBB__# ',
      ' #_________==_________# ',
      ' #____________________# ',
      ' #____________________# ',
      ' ##########EE########## ',
      '                        ',
    ]),
    signs: [],
    entrances: [],
    interactables: [
      { id: 'altar_capela', type: 'altar', frame: 5, x: 192, y: 74, prompt: '[E] Tocar Altar' },
    ],
  },

  patio_incursao: {
    id: 'patio_incursao',
    title: 'Cap. 3 (P2) — A Primeira Incursão',
    grid: parseC3([
      'bbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      'b.RRRRRRRRRRRRRRRRRRRRRRRR.b',
      'b.rrrrrrrrrrrrrrrrrrrrrrrr.b',
      'b.WwWWWWwWWWWWWwWWWWwWWWWw.b',
      'b.wwwwwwwWDDWwwwwwwwwwwwww.b',
      'b..........mm..............b',
      'b..ssssssssssssssssssssss..b',
      'b..ssssssssssssssssssssss..b',
      'b..ssssssBssssssssBssssss..b',
      'b..ssssssssssXXssssssssss..b',
      'b..ssssssssssXXssssssssss..b',
      'b..ssssssssssssssssssssss..b',
      'b..ssssssBssssssssBssssss..b',
      'b..ssssssssssssssssssssss..b',
      'b..pppppppppppppppppppppp..b',
      'b..........................b',
      'bbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      'bbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    ]),
    signs: [],
    entrances: [],
    interactables: [],
  },
};
