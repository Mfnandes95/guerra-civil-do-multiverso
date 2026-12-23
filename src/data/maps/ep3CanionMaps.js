/**
 * ep3CanionMaps.js — Os 9 Mapas Verticais Oficiais do EPISÓDIO 3: CÂNION DAS TEIAS (v2.1 HD).
 * 1. ep3c_mirante_teias      — Mirante das Teias (Abertura + Lipe [7] Jogável + Treino Convicção)
 * 2. ep3c_viaduto_suspenso   — Viaduto Suspenso (Stealth + Sentinela de Teias + 3 Folhas Cinzentas)
 * 3. ep3c_fenda_refugio      — Fenda do Refúgio (Hub + Boleto [8] + 7ª Ponta + Gato Siamês + Fogueira)
 * 4. ep3c_pilar_norte        — Pilar Norte: Torre de Sinal (Marya & Acerola vs. Marya-Energia)
 * 5. ep3c_pilar_oeste        — Pilar Oeste: Ponte Quebrada (Jason & Lipe vs. Jason-Holo & Acerola-Manopla)
 * 6. ep3c_pilar_leste        — Pilar Leste: Tribunal Suspenso (Andrey & Alves vs. Andrey-Livro & Alves-Espada)
 * 7. ep3c_praca_vanguarda    — Praça do Fio Central (Cerco de Hordas da Vanguarda — 3 Ondas)
 * 8. ep3c_rampa_pinaculo     — Rampa Vertical do Pináculo (Subida sob fogo — 2 Ondas Pesadas)
 * 9. ep3c_pinaculo_teias     — Pináculo das Teias (Subida + Coroa 7 Pontas + Chefe Final: Mv & Queda das Máscaras)
 */

export const TILE_SIZE_EP3C = 16;
export const EP3C_SOLID_TILES = new Set([1, 4, 8]);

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

export const EP3_CANION_MAPS = {
  // ===========================================================================
  // 1. MIRANTE DAS TEIAS (ABERTURA + LIPE [7] JOGÁVEL + MISSÕES SEC. 1 E 4)
  // ===========================================================================
  ep3c_mirante_teias: {
    id: 'ep3c_mirante_teias',
    title: 'Mirante das Teias',
    theme: 'mirante',
    grid: makeRectGrid(24, 14, { top: [10, 13] }),
    obstacles: [
      { x: 34, y: 54, w: 20, h: 38 }, // Caixotes de suprimentos (mantém interactable 64,74 acessível)
    ],
    entrances: [
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep3c_viaduto_suspenso', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 38, text: '^ VIADUTO SUSPENSO' },
    ],
    interactables: [
      {
        id: 'side1_suprimentos_gato',
        type: 'side1_suprimentos_gato',
        x: 64,
        y: 74,
        frame: 6,
        prompt: '[E] Suprimentos do Telhado (Para o Gato Siamês)',
      },
      {
        id: 'side4_treino_conviccao',
        type: 'side4_treino_conviccao',
        x: 324,
        y: 86,
        frame: 5,
        prompt: '[E] Treino de Convicção Holográfica (Jason & Lipe)',
      },
      {
        id: 'lore_mirante',
        type: 'lore',
        x: 192,
        y: 130,
        frame: 7,
        prompt: '[E] Observar Fios do Cânion',
        text: 'Fios luminosos sustentam pontes sobre um abismo sem fundo.',
      },
    ],
  },

  // ===========================================================================
  // 2. VIADUTO SUSPENSO (STEALTH + SENTINELA DE TEIAS + 3 FOLHAS CINZENTAS)
  // ===========================================================================
  ep3c_viaduto_suspenso: {
    id: 'ep3c_viaduto_suspenso',
    title: 'Viaduto Suspenso',
    theme: 'viaduto',
    grid: makeRectGrid(24, 14, { top: [10, 13], bottom: [10, 13] }),
    obstacles: [
      { x: 38, y: 42, w: 28, h: 14 },  // Carro abandonado NO (mantém folha f3 em 76,54 livre)
      { x: 314, y: 152, w: 30, h: 14 }, // Carro abandonado SE
      { x: 116, y: 56, w: 28, h: 7 },  // Barreira New Jersey NO
      { x: 236, y: 142, w: 32, h: 7 }, // Barreira New Jersey SE
    ],
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep3c_mirante_teias', targetX: 192, targetY: 38, targetFacing: 'down' },
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep3c_fenda_refugio', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 38, text: '^ FENDA DO REFÚGIO (HUB)' },
      { x: 192, y: 194, text: 'v MIRANTE DAS TEIAS' },
    ],
    interactables: [
      { id: 'folha_cinzenta_1', type: 'side2_folha', folhaId: 'f1', x: 58, y: 148, frame: 5, prompt: '[E] Folha Cinzenta (1/3)' },
      { id: 'folha_cinzenta_2', type: 'side2_folha', folhaId: 'f2', x: 326, y: 112, frame: 5, prompt: '[E] Folha Cinzenta (2/3)' },
      { id: 'folha_cinzenta_3', type: 'side2_folha', folhaId: 'f3', x: 76, y: 54, frame: 5, prompt: '[E] Folha Cinzenta (3/3)' },
    ],
  },

  // ===========================================================================
  // 3. FENDA DO REFÚGIO (HUB CENTRAL + BOLETO [8] + GATO + FOGUEIRA + 3 PILARES)
  // ===========================================================================
  ep3c_fenda_refugio: {
    id: 'ep3c_fenda_refugio',
    title: 'Fenda do Refúgio (Hub)',
    theme: 'refugio',
    grid: makeRectGrid(24, 14, { top: [10, 13], bottom: [10, 13], left: [5, 8], right: [5, 8] }),
    obstacles: [
      { x: 28, y: 28, w: 74, h: 38 },  // Tenda / lona de descanso NO
      { x: 184, y: 116, w: 16, h: 12 }, // Pedras centrais da fogueira (interação livre em 360°)
    ],
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep3c_viaduto_suspenso', targetX: 192, targetY: 38, targetFacing: 'down' },
      { x: 0, y: 80, w: 20, h: 64, dir: 'left', targetMap: 'ep3c_pilar_oeste', targetX: 344, targetY: 112, targetFacing: 'left' },
      { x: 364, y: 80, w: 20, h: 64, dir: 'right', targetMap: 'ep3c_pilar_leste', targetX: 40, targetY: 112, targetFacing: 'right' },
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep3c_pilar_norte', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 38, text: '^ PILAR NORTE / PINÁCULO' },
      { x: 78, y: 108, text: '< PILAR OESTE' },
      { x: 306, y: 108, text: 'PILAR LESTE >' },
      { x: 192, y: 194, text: 'v VIADUTO SUSPENSO' },
    ],
    interactables: [
      { id: 'refugio_boleto', type: 'refugio_boleto', x: 146, y: 112, frame: 0, prompt: '[E] Falar com Boleto & Gato Siamês' },
      { id: 'refugio_fogueira', type: 'refugio_fogueira', x: 192, y: 122, frame: 6, prompt: '[E] Fogueira do Refúgio (Descansar / Curar)' },
      { id: 'refugio_pinaculo_portal', type: 'refugio_pinaculo_portal', x: 246, y: 66, frame: 5, prompt: '[E] Subir ao Pináculo das Teias (Requer 3 Pilares)' },
    ],
  },

  // ===========================================================================
  // 4. PILAR NORTE: TORRE DE SINAL (MARYA & ACEROLA VS. MARYA-ENERGIA)
  // ===========================================================================
  ep3c_pilar_norte: {
    id: 'ep3c_pilar_norte',
    title: 'Pilar Norte — Torre de Sinal',
    theme: 'pilar_norte',
    grid: makeRectGrid(24, 14, { bottom: [10, 13] }),
    obstacles: [
      { x: 28, y: 28, w: 24, h: 34 },  // Rack de servidor NO
      { x: 28, y: 152, w: 24, h: 34 }, // Rack de servidor SO
      { x: 332, y: 152, w: 24, h: 34 }, // Rack de servidor SE
    ],
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep3c_fenda_refugio', targetX: 192, targetY: 42, targetFacing: 'down' },
    ],
    signs: [
      { x: 192, y: 194, text: 'v FENDA DO REFÚGIO' },
    ],
    interactables: [
      { id: 'side3_transmissor_br364', type: 'side3_transmissor_br364', x: 320, y: 62, frame: 6, prompt: '[E] Desligar Transmissor Pirata (Eco da BR-364)' },
    ],
  },

  // ===========================================================================
  // 5. PILAR OESTE: PONTE QUEBRADA (JASON & LIPE VS. JASON-HOLO & ACEROLA-MANOPLA)
  // ===========================================================================
  ep3c_pilar_oeste: {
    id: 'ep3c_pilar_oeste',
    title: 'Pilar Oeste — Ponte Quebrada',
    theme: 'pilar_oeste',
    grid: makeRectGrid(24, 14, { right: [5, 8] }),
    obstacles: [
      { x: 24, y: 168, w: 46, h: 12 }, // Viga metálica caída SO
      { x: 302, y: 34, w: 42, h: 12 }, // Bloco de concreto quebrado NE
    ],
    entrances: [
      { x: 364, y: 80, w: 20, h: 64, dir: 'right', targetMap: 'ep3c_fenda_refugio', targetX: 42, targetY: 112, targetFacing: 'right' },
    ],
    signs: [
      { x: 312, y: 108, text: 'REFÚGIO >' },
    ],
    interactables: [
      { id: 'lore_ponte_oeste', type: 'lore', x: 76, y: 64, frame: 7, prompt: '[E] Pilar do Medo (Oeste)', text: 'Um pulso sombrio do Grimório tentava enfraquecer o escudo de Jason.' },
    ],
  },

  // ===========================================================================
  // 6. PILAR LESTE: TRIBUNAL SUSPENSO (ANDREY & ALVES — DEBATE + COMBATE)
  // ===========================================================================
  ep3c_pilar_leste: {
    id: 'ep3c_pilar_leste',
    title: 'Pilar Leste — Tribunal Suspenso',
    theme: 'pilar_leste',
    grid: makeRectGrid(24, 14, { left: [5, 8] }),
    obstacles: [
      { x: 136, y: 22, w: 112, h: 22 }, // Estrado do Juiz ao norte
      { x: 48, y: 36, w: 16, h: 16 },   // Coluna clássica NO
      { x: 320, y: 36, w: 16, h: 16 },  // Coluna clássica NE
      { x: 48, y: 168, w: 16, h: 16 },  // Coluna clássica SO
      { x: 320, y: 168, w: 16, h: 16 }, // Coluna clássica SE
      { x: 92, y: 140, w: 42, h: 9 },   // Banco esquerdo
      { x: 250, y: 148, w: 42, h: 9 },  // Banco direito
    ],
    entrances: [
      { x: 0, y: 80, w: 20, h: 64, dir: 'left', targetMap: 'ep3c_fenda_refugio', targetX: 340, targetY: 112, targetFacing: 'left' },
    ],
    signs: [
      { x: 72, y: 108, text: '< REFÚGIO' },
    ],
    interactables: [
      { id: 'lore_tribunal_leste', type: 'lore', x: 312, y: 64, frame: 7, prompt: '[E] Púlpito do Sistema', text: 'As balanças holográficas do Arquiteto se partiram diante da verdade.' },
    ],
  },

  // ===========================================================================
  // 7. PRAÇA DO FIO CENTRAL (CERCO DE HORDAS DA VANGUARDA — 3 ONDAS!)
  // ===========================================================================
  ep3c_praca_vanguarda: {
    id: 'ep3c_praca_vanguarda',
    title: 'Praça do Fio Central — Hordas',
    theme: 'praca_vanguarda',
    grid: makeRectGrid(24, 14, { top: [10, 13], bottom: [10, 13] }),
    obstacles: [
      { x: 52, y: 56, w: 36, h: 12 },  // Barricada metálica NO
      { x: 296, y: 56, w: 36, h: 12 }, // Barricada metálica NE
      { x: 52, y: 152, w: 36, h: 12 }, // Barricada metálica SO
      { x: 296, y: 152, w: 36, h: 12 }, // Barricada metálica SE
    ],
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep3c_fenda_refugio', targetX: 246, targetY: 86, targetFacing: 'down' },
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep3c_rampa_pinaculo', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 38, text: '^ RAMPA DO PINÁCULO' },
      { x: 192, y: 194, text: 'v FENDA DO REFÚGIO' },
    ],
    interactables: [
      { id: 'lore_praca_vanguarda', type: 'lore', x: 64, y: 112, frame: 7, prompt: '[E] Destroços da Vanguarda', text: 'Mv enviou pelotões inteiros de bots para atrasar a chegada ao Farol.' },
    ],
  },

  // ===========================================================================
  // 8. RAMPA DO PINÁCULO (ESCADARIA VERTICAL SOB FOGO — 2 ONDAS PESADAS!)
  // ===========================================================================
  ep3c_rampa_pinaculo: {
    id: 'ep3c_rampa_pinaculo',
    title: 'Rampa Vertical do Pináculo',
    theme: 'rampa_pinaculo',
    grid: makeRectGrid(24, 14, { top: [10, 13], bottom: [10, 13] }),
    obstacles: [
      { x: 46, y: 62, w: 18, h: 18 },  // Pilar de energia NO
      { x: 320, y: 62, w: 18, h: 18 }, // Pilar de energia NE
      { x: 46, y: 140, w: 18, h: 18 }, // Pilar de energia SO
      { x: 320, y: 140, w: 18, h: 18 }, // Pilar de energia SE
    ],
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep3c_praca_vanguarda', targetX: 192, targetY: 38, targetFacing: 'down' },
      { x: 160, y: 0, w: 64, h: 20, dir: 'up', targetMap: 'ep3c_pinaculo_teias', targetX: 192, targetY: 186, targetFacing: 'up' },
    ],
    signs: [
      { x: 192, y: 38, text: '^ PINÁCULO DAS TEIAS (CHEFE)' },
      { x: 192, y: 194, text: 'v PRAÇA DO FIO CENTRAL' },
    ],
    interactables: [],
  },

  // ===========================================================================
  // 9. PINÁCULO DAS TEIAS (SUBIDA + COROA 7 PONTAS + CHEFE FINAL MV 3 FASES)
  // ===========================================================================
  ep3c_pinaculo_teias: {
    id: 'ep3c_pinaculo_teias',
    title: 'Pináculo das Teias — Farol da Purga',
    theme: 'pinaculo',
    grid: makeRectGrid(24, 14, { bottom: [10, 13] }),
    obstacles: [
      // Limita os 4 cantos fora da elipse da arena circular para ninguém andar no abismo vazio
      { x: 16, y: 16, w: 32, h: 28 },
      { x: 336, y: 16, w: 32, h: 28 },
      { x: 16, y: 178, w: 34, h: 30 },
      { x: 334, y: 178, w: 34, h: 30 },
    ],
    entrances: [
      { x: 160, y: 204, w: 64, h: 20, dir: 'down', targetMap: 'ep3c_rampa_pinaculo', targetX: 192, targetY: 38, targetFacing: 'down' },
    ],
    signs: [
      { x: 192, y: 194, text: 'v RAMPA DO PINÁCULO' },
    ],
    interactables: [
      { id: 'farol_purga_trigger', type: 'farol_purga_trigger', x: 192, y: 58, frame: 5, prompt: '[E] Avançar até o Farol da Purga (Batalha Final!)' },
    ],
  },
};
