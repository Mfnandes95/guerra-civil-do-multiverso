/**
 * ep4SantinaMaps.js — Os 7 Mapas Monumentais do EPISÓDIO 4: A GUERRA CIVIL EM SANTINA (v2.0).
 * 1. ep4_portoes_santina    — Portões de Ferro de Santina (Abertura + Batalha Campal c/ Variantes)
 * 2. ep4_distrito_central   — Distrito Central Dividido (Central de Bloqueio + Cutscene Paralela Mv/Medeiros)
 * 3. ep4_ala_leste          — Reatores da Ala Leste (3 Núcleos de Dobra + Tanque do Vazio)
 * 4. ep4_ponte_catacumbas   — Ponte das Catacumbas (Queda do Escudo + Pico de Energia do Subsolo)
 * 5. ep4_catacumbas_santina — Catacumbas de Santina (Execução de Medeiros + Chefe Cap. 2: Mv Usurpador)
 * 6. ep4_palacio_escadaria  — Escadaria do Palácio Imperial (Corrida sob Fogo em 2 Ondas Pesadas)
 * 7. ep4_trono_arquiteto    — Sala do Trono de Santina (Chefe Final: O Arquiteto + Mv + Protocolo Ômega)
 */

export const TILE_SIZE_EP4 = 16;
export const EP4_SOLID_TILES = new Set([1, 4, 8]);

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

export const EP4_SANTINA_MAPS = {
  // 1. PORTÕES DE SANTINA (CENAS 01–02)
  ep4_portoes_santina: {
    id: 'ep4_portoes_santina',
    title: 'Portões de Ferro — Santina',
    theme: 'portoes',
    grid: makeRectGrid(24, 14, { top: [10, 13] }),
    entrances: [
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep4_distrito_central', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 24, text: '^ DISTRITO CENTRAL DE SANTINA' },
    ],
    interactables: [
      { id: 'lore_portoes', type: 'lore', x: 72, y: 120, frame: 7, prompt: '[E] Estandarte Imperial', text: 'Símbolo da Coroa de 6 Pontas gravado em aço negro.' },
    ],
  },

  // 2. DISTRITO CENTRAL DIVIDIDO (CENAS 03–04)
  ep4_distrito_central: {
    id: 'ep4_distrito_central',
    title: 'Distrito Central — Cidade Dividida',
    theme: 'distrito',
    grid: makeRectGrid(24, 14, { bottom: [10, 13], right: [5, 8], top: [10, 13] }),
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep4_portoes_santina', targetX: 192, targetY: 38, targetFacing: 'down' },
      { x: 364, y: 80, w: 20, h: 64, dir: 'right', targetMap: 'ep4_ala_leste', targetX: 40, targetY: 112, targetFacing: 'right' },
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep4_ponte_catacumbas', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 24, text: '^ PONTE DAS CATACUMBAS' },
      { x: 300, y: 108, text: 'REATORES LESTE >' },
      { x: 192, y: 196, text: 'v PORTÕES DE SANTINA' },
    ],
    interactables: [
      { id: 'central_bloqueio', type: 'central_bloqueio', x: 192, y: 92, frame: 6, prompt: '[E] Desativar Central de Bloqueio de Santina' },
    ],
  },

  // 3. REATORES DA ALA LESTE (CENA 05 — 3 NÚCLEOS + TANQUE DO VAZIO)
  ep4_ala_leste: {
    id: 'ep4_ala_leste',
    title: 'Reatores da Ala Leste',
    theme: 'reatores',
    grid: makeRectGrid(24, 14, { left: [5, 8] }),
    entrances: [
      { x: 0, y: 80, w: 20, h: 64, dir: 'left', targetMap: 'ep4_distrito_central', targetX: 340, targetY: 112, targetFacing: 'left' },
    ],
    signs: [
      { x: 76, y: 108, text: '< DISTRITO CENTRAL' },
    ],
    interactables: [
      { id: 'nucleo_1', type: 'reator_nucleo', nucleoId: 'n1', x: 120, y: 54, frame: 5, prompt: '[E] Destruir Núcleo de Dobra 1/3' },
      { id: 'nucleo_2', type: 'reator_nucleo', nucleoId: 'n2', x: 292, y: 54, frame: 5, prompt: '[E] Destruir Núcleo de Dobra 2/3' },
      { id: 'nucleo_3', type: 'reator_nucleo', nucleoId: 'n3', x: 292, y: 168, frame: 5, prompt: '[E] Destruir Núcleo de Dobra 3/3' },
    ],
  },

  // 4. PONTE DAS CATACUMBAS (CENA 06)
  ep4_ponte_catacumbas: {
    id: 'ep4_ponte_catacumbas',
    title: 'Ponte das Catacumbas',
    theme: 'ponte',
    grid: makeRectGrid(24, 14, { bottom: [10, 13], top: [10, 13] }),
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep4_distrito_central', targetX: 192, targetY: 38, targetFacing: 'down' },
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep4_catacumbas_santina', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 24, text: '^ DESCER ÀS CATACUMBAS' },
      { x: 192, y: 196, text: 'v DISTRITO CENTRAL' },
    ],
    interactables: [],
  },

  // 5. CATACUMBAS DE SANTINA (CENAS 07–10 — EXECUÇÃO DE MEDEIROS + CHEFE MV USURPADOR)
  ep4_catacumbas_santina: {
    id: 'ep4_catacumbas_santina',
    title: 'Catacumbas de Santina',
    theme: 'catacumbas',
    grid: makeRectGrid(24, 14, { bottom: [10, 13], top: [10, 13] }),
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep4_ponte_catacumbas', targetX: 192, targetY: 38, targetFacing: 'down' },
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep4_palacio_escadaria', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 24, text: '^ ESCADARIA DO PALÁCIO' },
      { x: 192, y: 196, text: 'v PONTE DAS CATACUMBAS' },
    ],
    interactables: [
      { id: 'catacumbas_cura', type: 'catacumbas_cura', x: 56, y: 168, frame: 6, prompt: '[E] Suprimentos da Coalizão (Curar 100% HP)' },
    ],
  },

  // 6. ESCADARIA DO PALÁCIO IMPERIAL (CENA 11 — CORRIDA SOB FOGO EM 2 ONDAS!)
  ep4_palacio_escadaria: {
    id: 'ep4_palacio_escadaria',
    title: 'Escadaria do Palácio Imperial',
    theme: 'palacio',
    grid: makeRectGrid(24, 14, { bottom: [10, 13], top: [10, 13] }),
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep4_catacumbas_santina', targetX: 192, targetY: 38, targetFacing: 'down' },
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep4_trono_arquiteto', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 24, text: '^ SALA DO TRONO (CHEFE FINAL)' },
      { x: 192, y: 196, text: 'v CATACUMBAS DE SANTINA' },
    ],
    interactables: [],
  },

  // 7. SALA DO TRONO DO ARQUITETO (CENAS 12–20 — CHEFE FINAL + INTERFERÊNCIA MV + PROTOCOLO ÔMEGA)
  ep4_trono_arquiteto: {
    id: 'ep4_trono_arquiteto',
    title: 'Sala do Trono — Santina',
    theme: 'trono',
    grid: makeRectGrid(24, 14, { bottom: [10, 13] }),
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep4_palacio_escadaria', targetX: 192, targetY: 38, targetFacing: 'down' },
    ],
    signs: [
      { x: 192, y: 196, text: 'v ESCADARIA DO PALÁCIO' },
    ],
    interactables: [
      { id: 'trono_confronto', type: 'trono_confronto', x: 192, y: 66, frame: 5, prompt: '[E] Confrontar O Arquiteto e Mv no Trono!' },
    ],
  },
};
