/**
 * ep5SescConvergenteMaps.js — Os 5 Mapas do SESC CONVERGENTE (EPISÓDIO 5 — O ÚLTIMO DIA DO MULTIVERSO).
 * 1. ep5_sesc_catraca       — A Catraca do Vazio (Hub flutuando no espaço branco/violeta)
 * 2. ep5_sesc_quadra        — Setor 1: A Quadra Poliesportiva (Selo 1)
 * 3. ep5_sesc_biblioteca    — Setor 2: Biblioteca & Capela (Selo 2)
 * 4. ep5_sesc_patio_norte   — Setor 3: Banco Curvo & Figueira (Selo 3)
 * 5. ep5_sesc_patio_central — Pátio Central Convergente (O Vigia + Arquiteto Supremo + Mv Admin. Central 6 Fases!)
 */

export const TILE_SIZE_EP5 = 16;
export const EP5_SOLID_TILES = new Set([1, 4, 8]);

function makeRectGrid(cols, rows, openings = {}) {
  const g = [];
  for (let r = 0; r < rows; r += 1) {
    const row = [];
    for (let c = 0; c < cols; c += 1) {
      let tile = 2;
      const isTop = r === 0;
      const isBot = r === rows - 1;
      const isLeft = c === 0;
      const isRight = c === cols - 1;
      if (isTop || isBot || isLeft || isRight) {
        tile = 1;
        if (isTop && openings.top && c >= openings.top[0] && c <= openings.top[1]) tile = 2;
        if (isBot && openings.bottom && c >= openings.bottom[0] && c <= openings.bottom[1]) tile = 2;
        if (isLeft && openings.left && r >= openings.left[0] && r <= openings.left[1]) tile = 2;
        if (isRight && openings.right && r >= openings.right[0] && r <= openings.right[1]) tile = 2;
      }
      row.push(tile);
    }
    g.push(row);
  }
  return g;
}

export const EP5_SESC_MAPS = {
  // 1. A CATRACA DO VAZIO (HUB CENTRAL)
  ep5_sesc_catraca: {
    id: 'ep5_sesc_catraca',
    title: 'Sesc Convergente — A Catraca',
    theme: 'catraca',
    grid: makeRectGrid(24, 14, { top: [10, 13], left: [5, 8], right: [5, 8], bottom: [10, 13] }),
    obstacles: [
      { x: 180, y: 92, w: 24, h: 26 },   // Máquina de Salgadinho Mola B4 (interactable 192,122 logo abaixo)
      { x: 16, y: 16, w: 122, h: 52 },   // Espaço cósmico e mural NO
      { x: 246, y: 16, w: 122, h: 52 },  // Espaço cósmico e jardineira NE
      { x: 16, y: 156, w: 122, h: 52 },  // Catracas e borda SO
      { x: 246, y: 156, w: 122, h: 52 }, // Banco e borda SE
    ],
    entrances: [
      { x: 0, y: 80, w: 20, h: 64, dir: 'left', targetMap: 'ep5_sesc_quadra', targetX: 344, targetY: 112, targetFacing: 'left' },
      { x: 364, y: 80, w: 20, h: 64, dir: 'right', targetMap: 'ep5_sesc_biblioteca', targetX: 40, targetY: 112, targetFacing: 'right' },
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep5_sesc_patio_norte', targetX: 192, targetY: 38, targetFacing: 'down' },
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep5_sesc_patio_central', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 38, text: '^ PÁTIO CENTRAL (3 SELOS)' },
      { x: 76, y: 108, text: '< QUADRA (SELO 1)' },
      { x: 298, y: 108, text: 'BIBLIOTECA (SELO 2) >' },
      { x: 192, y: 196, text: 'v FIGUEIRA (SELO 3)' },
    ],
    interactables: [
      { id: 'catraca_cura', type: 'catraca_cura', x: 192, y: 122, frame: 6, prompt: '[E] Máquina de Salgadinho Mola B4 (Curar 100% HP)' },
    ],
  },

  // 2. SETOR 1: A QUADRA POLIESPORTIVA (SELO 1)
  ep5_sesc_quadra: {
    id: 'ep5_sesc_quadra',
    title: 'Setor 1 — Quadra Poliesportiva',
    theme: 'quadra',
    grid: makeRectGrid(24, 14, { right: [5, 8] }),
    obstacles: [
      { x: 16, y: 16, w: 352, h: 34 },  // Arquibancada superior e espaço norte
      { x: 16, y: 176, w: 352, h: 32 }, // Arquibancada inferior e borda sul
      { x: 16, y: 50, w: 36, h: 126 },  // Alambrado e tabela oeste
    ],
    entrances: [
      { x: 364, y: 80, w: 20, h: 64, dir: 'right', targetMap: 'ep5_sesc_catraca', targetX: 40, targetY: 112, targetFacing: 'right' },
    ],
    signs: [
      { x: 312, y: 108, text: 'CATRACA >' },
    ],
    interactables: [
      { id: 'selo_1_quadra', type: 'selo_memoria', seloKey: 'selo1QuadraDone', x: 96, y: 112, frame: 5, prompt: '[E] Quebrar Selo 1 da Memória (Quadra)' },
    ],
  },

  // 3. SETOR 2: BIBLIOTECA & CAPELA (SELO 2)
  ep5_sesc_biblioteca: {
    id: 'ep5_sesc_biblioteca',
    title: 'Setor 2 — Biblioteca & Capela',
    theme: 'biblioteca',
    grid: makeRectGrid(24, 14, { left: [5, 8] }),
    obstacles: [
      { x: 16, y: 16, w: 352, h: 36 },  // Estantes e parede do vitral ao norte
      { x: 16, y: 178, w: 352, h: 30 }, // Borda inferior da ilha flutuante
      { x: 324, y: 88, w: 36, h: 48 },  // Altar do Selo 2 a leste (mantém 288,112 livre)
      { x: 144, y: 88, w: 24, h: 16 },  // Mesa central da biblioteca
    ],
    entrances: [
      { x: 0, y: 80, w: 20, h: 64, dir: 'left', targetMap: 'ep5_sesc_catraca', targetX: 344, targetY: 112, targetFacing: 'left' },
    ],
    signs: [
      { x: 76, y: 108, text: '< CATRACA' },
    ],
    interactables: [
      { id: 'selo_2_biblioteca', type: 'selo_memoria', seloKey: 'selo2BibliotecaDone', x: 288, y: 112, frame: 5, prompt: '[E] Purificar Selo 2 da Memória (Biblioteca & Capela)' },
    ],
  },

  // 4. SETOR 3: BANCO CURVO & FIGUEIRA (SELO 3)
  ep5_sesc_patio_norte: {
    id: 'ep5_sesc_patio_norte',
    title: 'Setor 3 — Banco Curvo & Figueira',
    theme: 'figueira',
    grid: makeRectGrid(24, 14, { top: [10, 13] }),
    obstacles: [
      { x: 16, y: 16, w: 132, h: 66 },  // Espaço cósmico e muro com Banco Curvo NO
      { x: 256, y: 24, w: 108, h: 92 }, // Tronco e copa densa da Figueira NE
      { x: 90, y: 134, w: 14, h: 24 },  // Bebedouro de pedra SO (mantém 112,134 livre)
      { x: 16, y: 176, w: 100, h: 32 }, // Borda inferior SO
      { x: 274, y: 176, w: 94, h: 32 }, // Borda inferior SE
    ],
    entrances: [
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep5_sesc_catraca', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 38, text: '^ CATRACA DO VAZIO' },
    ],
    interactables: [
      { id: 'selo_3_figueira', type: 'selo_memoria', seloKey: 'selo3FigueiraDone', x: 192, y: 146, frame: 5, prompt: '[E] Quebrar Selo 3 da Memória (Figueira)' },
    ],
  },

  // 5. PÁTIO CENTRAL CONVERGENTE (GRANDE FINAL DA SAGA!)
  ep5_sesc_patio_central: {
    id: 'ep5_sesc_patio_central',
    title: 'Pátio Central — O Último Dia',
    theme: 'patio_final',
    grid: makeRectGrid(24, 14, { bottom: [10, 13] }),
    obstacles: [
      { x: 16, y: 16, w: 92, h: 66 },   // Espaço cósmico NO fora da ilha
      { x: 276, y: 16, w: 92, h: 66 },  // Espaço cósmico NE fora da ilha
      { x: 176, y: 24, w: 32, h: 34 },  // Tronco sagrado do Ipê Amarelo (mantém 192,74 livre)
      { x: 16, y: 178, w: 120, h: 30 }, // Borda inferior SO ao lado do portão
      { x: 248, y: 178, w: 120, h: 30 }, // Borda inferior SE ao lado do portão
    ],
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep5_sesc_catraca', targetX: 192, targetY: 38, targetFacing: 'down' },
    ],
    signs: [
      { x: 192, y: 196, text: 'v CATRACA DO VAZIO' },
    ],
    interactables: [
      { id: 'patio_climax_trigger', type: 'patio_climax_trigger', x: 192, y: 74, frame: 5, prompt: '[E] Subir ao Ipê Amarelo (Confronto Final da Saga!)' },
    ],
  },
};
