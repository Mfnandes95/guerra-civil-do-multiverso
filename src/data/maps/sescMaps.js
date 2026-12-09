/**
 * Mapas Top-Down 16x16 imersivos do Campus Sesc (Prólogo + Capítulo 1):
 * - sesc_patio_central (Pátio Principal — hub ao ar livre + Batalha Final Ato IV)
 * - sesc_norte_jardim (Pátio Norte com Ipê do Vitor & Jardim Interno com Fonte do Alves)
 * - area_coberta (Área Coberta com Mesa de RPG do Andrey & acesso à Cantina)
 * - cantina (Cantina do Sesc)
 * - quadra_sesc (Quadra Poliesportiva / Coberta & acesso ao Vestiário)
 * - vestiario (Vestiário da Quadra)
 * - corredores_bloco_a (Corredores do Bloco A — Setor 1 + Ponte de Rascunho)
 * - biblioteca (Biblioteca — Setor 2 + Labirinto + Jaula do Andrey)
 */

export const TILE_SIZE = 16;

const CHAR_TO_TILE = {
  '.': 0,  // Grama
  ',': 1,  // Grama flores
  'p': 2,  // Caminho pedra
  's': 3,  // Lajota Pátio Sesc
  'b': 4,  // Arbusto (sólido)
  'f': 5,  // Cerca (sólido)
  'W': 6,  // Parede tijolinho (sólido)
  'w': 7,  // Parede com janela (sólido)
  'R': 8,  // Telhado topo (sólido)
  'r': 9,  // Telhado beiral (sólido)
  'D': 10, // Porta entrada
  'm': 11, // Tapete entrada
  'T': 12, // Tronco árvore (sólido, gera copa 13)
  'B': 14, // Banco (sólido)
  'X': 15, // Fenda roxa
  'o': 16, // Piso madeira
  '#': 17, // Parede interna (sólido)
  'Q': 18, // Quadro negro (sólido)
  'C': 19, // Carteira (sólido)
  '_': 20, // Mármore
  '=': 21, // Tapete vermelho
  'A': 22, // Altar (sólido)
  'S': 23, // Estante livros (sólido)
  '~': 24, // Tapete azul
  'E': 25, // Saída sul luminosa
  ' ': 26, // Vazio escuro (sólido)
  'P': 27, // Passagem entre áreas externas
  'V': 28, // Vitral chão
  'M': 29, // Mesa madeira (sólido)
  'F': 30, // Fonte jardim (sólido)
  'G': 31, // Mesa RPG Andrey (sólido)
  'q': 32, // Piso Quadra Poliesportiva
  'l': 33, // Linha branca Quadra
  'c': 34, // Piso Corredor Bloco A
  'L': 35, // Armário Escolar (sólido)
  'H': 36, // Fenda no Corredor (sólido até desenhar Ponte!)
  'u': 37, // Ponte de Rascunho (passável)
  'K': 38, // Balcão Cantina/Vestiário (sólido)
  'I': 12, // Tronco de Ipê (sólido, gera copa amarela 39!)
  'z': 40, // Barreira sombria (sólido quando ativa)
  'N': 41, // Gol da Quadra (sólido fundo)
  'h': 42, // Escadaria do prédio
  'k': 43, // Piso Cantina/Vestiário
};

export const SOLID_TILES = new Set([
  4, 5, 6, 7, 8, 9, 12, 14, 17, 18, 19, 21, 22, 23, 25, 26, 29, 30, 31, 35, 36, 38, 40, 41,
]);

function parseGrid(rows) {
  const width = rows[0].length;
  return rows.map((row, y) => {
    if (row.length !== width) {
      throw new Error(`Largura inconsistente na linha ${y}: esperado ${width}, veio ${row.length}`);
    }
    return [...row].map((ch) => {
      if (ch === 'I') return -39; // Marcador especial para gerar copa amarela de Ipê (tile 39)
      return CHAR_TO_TILE[ch] ?? 0;
    });
  });
}

export const SESC_MAPS = {
  // =========================================================================
  // 1. PÁTIO CENTRAL DO SESC (HUB PRINCIPAL + ATO I + ATO IV CHEFE)
  //    34 x 22 tiles (544 x 352 px) — Remodelado com arte dedicada bg_sesc_patio
  // =========================================================================
  sesc_patio_central: {
    id: 'sesc_patio_central',
    title: 'Sesc — Pátio Central',
    isExterior: true,
    customBgKey: 'bg_sesc_patio',
    grid: parseGrid([
      'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      'WWWWWWbbbbWWWWWWWWWWWbbbbbbbbbbbbb',
      'WWWWWWbbbbWWWWWWWWWWWfffffffffffff',
      'WWWWWWbbbbWWWWWWWWWWWfffffffffffff',
      'WWWWWWbbbbWWWWWWWWWWWfffffffffffff',
      'WWWWWWbbbbWWWWWWWWWWWfffffffffffff',
      'WWWWWWbbbbWWWWWWWWWWWfffffffffffff',
      'WWWWWWPPPPWWWWWWWWWWWfffffffffffff',
      'WWWWWWPPPPWWWWWWWWWWWfffffffffffff',
      'WWWWWWppppWWWWDDWWWWWffffPPfffffff',
      'WWWWWWppppppppmmppppppppppppppWWWW',
      'WWWWp.pppp.TT.pp.ssssssssss.ppWWWW',
      'WWWWp.pppp.TT.B..ssssssssss.TTWWWW',
      'WWWWp.pppp.......sssssMMsss.TTWWWW',
      'WWWWp.ppBBB......sssssMMsss...WWWW',
      'WWWWp.pppp.....BBBBssssssss...WWWW',
      'WWWWp.pppp.................s..WWWW',
      'WWWWp.pppMMMM.........MMMM.s..WWWW',
      'WWWWp.pppMMMM.........MMMM.s..WWWW',
      'bbbbPPbbbbbbbbppppppbbbbbbPPbbWWWW',
      'bbbbPPbbbbbbbbppppppbbbbbbPPbbbbbb',
    ]),
    signs: [
      { x: 118, y: 158, text: 'PÁTIO NORTE / JARDIM ^' },
      { x: 248, y: 170, text: 'BLOCO A (INTERNO)' },
      { x: 416, y: 170, text: 'QUADRA ^' },
      { x: 80, y: 318, text: 'ÁREA COBERTA v' },
      { x: 272, y: 320, text: 'PISCINA & DECK v' },
      { x: 432, y: 320, text: 'GALERIA BLOCO C v' },
    ],
    entrances: [
      {
        x: 96, y: 124, w: 56, h: 32,
        targetMap: 'sesc_norte_jardim', targetX: 96, targetY: 214, targetFacing: 'up',
        label: 'Pátio Norte',
      },
      {
        x: 224, y: 154, w: 48, h: 28,
        targetMap: 'corredores_bloco_a', targetX: 138, targetY: 192, targetFacing: 'up',
        label: 'Corredores Bloco A',
      },
      {
        x: 64, y: 316, w: 36, h: 36,
        targetMap: 'area_coberta', targetX: 316, targetY: 136, targetFacing: 'left',
        label: 'Área Coberta',
      },
      {
        x: 396, y: 154, w: 40, h: 28,
        targetMap: 'quadra_sesc', targetX: 38, targetY: 144, targetFacing: 'right',
        label: 'Quadra Poliesportiva',
      },
      {
        x: 224, y: 324, w: 96, h: 28,
        targetMap: 'piscina_sesc', targetX: 208, targetY: 44, targetFacing: 'down',
        label: 'Piscina & Deck',
      },
      {
        x: 410, y: 320, w: 44, h: 32,
        targetMap: 'bloco_c_galeria', targetX: 48, targetY: 112, targetFacing: 'right',
        label: 'Galeria Bloco C (25 Salas)',
      },
    ],
    interactables: [
      { id: 'bebedouro_patio', type: 'humor', frame: 8, x: 202, y: 214, dialogKey: 'bebedouro', prompt: '[E] Bebedouro' },
      { id: 'mural_patio', type: 'humor', frame: 11, x: 292, y: 184, dialogKey: 'mural_avisos', prompt: '[E] Mural Sesc' },
      { id: 'maquina_patio', type: 'humor', frame: 9, x: 468, y: 268, dialogKey: 'maquina_salgadinhos', prompt: '[E] Salgadinhos' },
      { id: 'lixeira_patio', type: 'humor', frame: 10, x: 412, y: 214, dialogKey: 'lixeira', prompt: '[E] Lixeira' },
      { id: 'cristal_patio_central', type: 'crystal', x: 316, y: 244, prompt: '[E] Salvar' },
    ],
  },

  // =========================================================================
  // 2. PÁTIO NORTE & JARDIM INTERNO (VITOR NO IPÊ + ALVES NA FONTE)
  //    28 x 16 tiles (448 x 256 px)
  // =========================================================================
  sesc_norte_jardim: {
    id: 'sesc_norte_jardim',
    title: 'Pátio Norte e Jardim',
    isExterior: true,
    customBgKey: 'bg_sesc_norte_jardim',
    grid: parseGrid([
      'bbbbbbbbbbbbbbPPPbbbbbbbbbbb',
      'b.TT.......TT.ppp..TT...TT.b',
      'b.TT.......TT.ppp..TT...TT.b',
      'b..pppppppppp.ppp..BB...bb.b',
      'b..pppppppppp.ppp.pppppppp.b',
      'b..pppIIIpppB.ppB.pppppppB.b',
      'b..pppIIIpppp.ppp.ppFFFppp.b',
      'b.BpppIIIpppppppppppFFFpppPP',
      'b.BpppIIIpppppppppppFFFpppPP',
      'b..pppppppppp.ppB.pppppppB.b',
      'b..pppppppppp.TTT.pppppppp.b',
      'b..pppppppppp.TTT.BB....TT.b',
      'b.....ppp....bTTT.......TT.b',
      'bbbbbbpppbbbbbbbbbbbbbbbbbbb',
      'bbbbbbPPPbbbbbbbbbbbbbbbbbbb',
      'bbbbbbPPPbbbbbbbbbbbbbbbbbbb',
    ]),
    signs: [
      { x: 108, y: 34, text: 'PÁTIO NORTE (IPÊS)' },
      { x: 320, y: 34, text: 'JARDIM DA FONTE' },
      { x: 416, y: 112, text: 'HORTA >>' },
    ],
    entrances: [
      {
        x: 84, y: 224, w: 52, h: 32,
        targetMap: 'sesc_patio_central', targetX: 120, targetY: 166, targetFacing: 'down',
        label: 'Pátio Central',
      },
      {
        x: 420, y: 112, w: 28, h: 40,
        targetMap: 'horta_sesc', targetX: 36, targetY: 128, targetFacing: 'right',
        label: 'Horta Comunitária',
      },
      {
        x: 224, y: 0, w: 48, h: 24,
        targetMap: 'capela_patio', targetX: 160, targetY: 198, targetFacing: 'up',
        label: 'Capela do Sesc',
      },
    ],
    interactables: [
      { id: 'nota_grimorio', type: 'note', frame: 1, x: 112, y: 152, dialogKey: 'nota_grimorio', prompt: '[E] Nota do Grimório', requiresFlag: 'talkedVitor' },
      { id: 'bebedouro_jardim', type: 'humor', frame: 8, x: 200, y: 92, dialogKey: 'bebedouro', prompt: '[E] Bebedouro' },
    ],
  },

  // =========================================================================
  // 3. ÁREA COBERTA — MESA DE JOGOS (ANDREY + ACESSO CANTINA)
  //    22 x 15 tiles (352 x 240 px)
  // =========================================================================
  area_coberta: {
    id: 'area_coberta',
    title: 'Área Coberta — Jogos',
    isExterior: false,
    customBgKey: 'bg_area_coberta',
    grid: parseGrid([
      'RRRRRRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRRRRRR',
      'RRRRRRRRRRRRRRRRRRRRRR',
      'WWWWWsssGGGsssMMsWWWWW',
      'WWWWWsssssssssMMsWWWWW',
      'WWWWDsssGGGsssBBsDWWWW',
      'WWWWmssssssssssssmWWWW',
      'WWWWssssssssssssssWWWW',
      'WWssssssssssssssssssWW',
      'bbbbssBssssssssBssbbbb',
      'bbbbbbbbbPPPPbbbbbbbbb',
      'bbbbbbbbbPPPPbbbbbbbbb',
    ]),
    signs: [
      { x: 66, y: 124, text: '<< CANTINA' },
      { x: 286, y: 124, text: 'ATELIÊ >>' },
      { x: 176, y: 214, text: 'PÁTIO CENTRAL v' },
    ],
    entrances: [
      {
        x: 42, y: 128, w: 36, h: 36,
        targetMap: 'cantina', targetX: 144, targetY: 186, targetFacing: 'up',
        label: 'Cantina do Sesc',
      },
      {
        x: 274, y: 128, w: 36, h: 36,
        targetMap: 'atelie_artes', targetX: 160, targetY: 202, targetFacing: 'up',
        label: 'Ateliê de Artes',
      },
      {
        x: 144, y: 212, w: 64, h: 28,
        targetMap: 'sesc_patio_central', targetX: 80, targetY: 300, targetFacing: 'up',
        label: 'Pátio Central',
      },
    ],
    interactables: [
      { id: 'maquina_coberta', type: 'humor', frame: 9, x: 232, y: 150, dialogKey: 'maquina_salgadinhos', prompt: '[E] Bebedouro / Lanches' },
      { id: 'lixeira_coberta', type: 'humor', frame: 10, x: 124, y: 154, dialogKey: 'lixeira', prompt: '[E] Lixeira' },
    ],
  },

  // =========================================================================
  // 4. CANTINA DO SESC (INTERIOR IMERSIVO + PÁGINA ARRANHADA #2)
  //    18 x 14 tiles (288 x 224 px)
  // =========================================================================
  cantina: {
    id: 'cantina',
    title: 'Cantina do Sesc',
    isExterior: false,
    grid: parseGrid([
      '                  ',
      ' ################ ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkKKKKKKkkkkkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkkkMMkkkkMMkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkkkMMkkkkMMkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #######EE####### ',
      '                  ',
    ]),
    signs: [],
    entrances: [
      {
        x: 112, y: 192, w: 32, h: 24,
        targetMap: 'area_coberta', targetX: 88, targetY: 74, targetFacing: 'down',
        label: 'Área Coberta',
      },
    ],
    interactables: [
      { id: 'balcao_cantina', type: 'shop', frame: 2, x: 108, y: 72, prompt: '[E] Comprar na Cantina' },
      { id: 'maquina_cantina', type: 'humor', frame: 9, x: 224, y: 54, dialogKey: 'maquina_salgadinhos', prompt: '[E] Salgadinhos' },
      { id: 'pocao_cantina', type: 'potion', frame: 3, x: 44, y: 56, prompt: '[E] Pegar Poção' },
      { id: 'salgado_cantina', type: 'salgado', frame: 2, x: 196, y: 68, prompt: '[E] Pegar Salgado' },
    ],
  },

  // =========================================================================
  // 5. QUADRA POLIESPORTIVA / COBERTA (VITOR, MARCOS, FELIPE + FUTEBOL + ATO II/III)
  //    26 x 18 tiles (416 x 288 px)
  // =========================================================================
  quadra_sesc: {
    id: 'quadra_sesc',
    title: 'Quadra Poliesportiva',
    isExterior: false,
    customBgKey: 'bg_quadra_sesc',
    grid: parseGrid([
      'WWWWWWWWWWWWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWWWWWWDDWWWW',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssqqqqqqqqqqqqqqssBBBB',
      'BBBBssssssssssssssssssBBBB',
      'WWWWWWWWWWWPPPPWWWWWWWWWWW',
      'WWWWWWWWWWWPPPPWWWWWWWWWWW',
    ]),
    signs: [
      { x: 332, y: 204, text: 'VESTIÁRIO >>' },
      { x: 208, y: 254, text: 'PÁTIO CENTRAL v' },
    ],
    entrances: [
      {
        x: 176, y: 256, w: 64, h: 32,
        targetMap: 'sesc_patio_central', targetX: 416, targetY: 190, targetFacing: 'down',
        label: 'Pátio Central',
      },
      {
        x: 320, y: 212, w: 36, h: 36,
        targetMap: 'vestiario', targetX: 144, targetY: 186, targetFacing: 'up',
        label: 'Vestiário',
      },
    ],
    interactables: [
      { id: 'bebedouro_quadra', type: 'humor', frame: 8, x: 160, y: 74, dialogKey: 'bebedouro', prompt: '[E] Bebedouro' },
      { id: 'cristal_quadra', type: 'crystal', x: 324, y: 230, prompt: '[E] Salvar' },
    ],
  },

  // =========================================================================
  // 6. VESTIÁRIO DA QUADRA (INTERIOR + PÁGINA ARRANHADA #3 + ORBE #1)
  //    18 x 14 tiles (288 x 224 px)
  // =========================================================================
  vestiario: {
    id: 'vestiario',
    title: 'Vestiário do Sesc',
    isExterior: false,
    grid: parseGrid([
      '                  ',
      ' ################ ',
      ' #LLkLLkLLkLLkLL# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkBBkkkkkkBBkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkBBkkkkkkBBkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #kkkkkkkkkkkkkk# ',
      ' #######EE####### ',
      '                  ',
    ]),
    signs: [],
    entrances: [
      {
        x: 112, y: 192, w: 32, h: 24,
        targetMap: 'quadra_sesc', targetX: 216, targetY: 74, targetFacing: 'down',
        label: 'Quadra Poliesportiva',
      },
    ],
    interactables: [
      { id: 'bebedouro_vest', type: 'humor', frame: 8, x: 44, y: 74, dialogKey: 'bebedouro', prompt: '[E] Bebedouro' },
    ],
  },

  // =========================================================================
  // 7. CORREDORES DO BLOCO A (SETOR 1: PONTE DE RASCUNHO + RESGATE ALVES)
  //    28 x 15 tiles (448 x 240 px)
  // =========================================================================
  corredores_bloco_a: {
    id: 'corredores_bloco_a',
    title: 'Corredores — Bloco A',
    isExterior: false,
    customBgKey: 'bg_corredores_bloco_a',
    grid: parseGrid([
      '############################',
      '############################',
      '############################',
      '###########DD#####DD###DD###',
      '###LLLLL##cmmccHccmmcccmm###',
      '###LLLLL#ccccccHcccccccccc##',
      '###ccccccccccccHccccccccccPP',
      '###ccccccccccccHccccccccccPP',
      '###ccccccccccccHcccccccccc##',
      '###ccccccccccccHcccccccccc##',
      '###ccc##cccc###Hcccccccccc##',
      '###ccc##cccc###Hcccccccccc##',
      '###ccc##cccc###HccBBBccBBB##',
      '########EEEE################',
      '############################',
    ]),
    signs: [
      { x: 184, y: 54, text: 'DEPÓSITO' },
      { x: 296, y: 54, text: 'BIBLIOTECA' },
      { x: 376, y: 54, text: 'LAB. INFO' },
      { x: 396, y: 112, text: 'MIRANTE >>' },
    ],
    entrances: [
      {
        x: 128, y: 204, w: 96, h: 28,
        targetMap: 'sesc_patio_central', targetX: 248, targetY: 186, targetFacing: 'down',
        label: 'Pátio Central',
      },
      {
        x: 168, y: 44, w: 40, h: 32,
        targetMap: 'deposito_materiais', targetX: 160, targetY: 184, targetFacing: 'up',
        label: 'Depósito de Materiais',
      },
      {
        x: 276, y: 44, w: 40, h: 32,
        targetMap: 'biblioteca', targetX: 192, targetY: 204, targetFacing: 'up',
        label: 'Biblioteca Distorcida',
      },
      {
        x: 356, y: 44, w: 40, h: 32,
        targetMap: 'lab_bloco_a', targetX: 160, targetY: 184, targetFacing: 'up',
        label: 'Laboratório de Informática',
      },
      {
        x: 412, y: 92, w: 36, h: 40,
        targetMap: 'terraco_sesc', targetX: 192, targetY: 198, targetFacing: 'up',
        label: 'Mirante / Terraço',
      },
    ],
    interactables: [
      { id: 'mural_bloco_a', type: 'humor', frame: 11, x: 108, y: 66, dialogKey: 'mural_avisos', prompt: '[E] Mural' },
      { id: 'ponte_rascunho', type: 'bridge', frame: 15, x: 206, y: 112, prompt: '[E] Desenhar Ponte' },
    ],
    bridgeTiles: [
      { rx: 14, ry: 6 }, { rx: 14, ry: 7 }, { rx: 14, ry: 8 },
    ],
  },

  // =========================================================================
  // 8. BIBLIOTECA DISTORCIDA (SETOR 2: LABIRINTO, 3 PÁGINAS, SENTINELAS, ANDREY)
  //    24 x 17 tiles (384 x 272 px)
  // =========================================================================
  biblioteca: {
    id: 'biblioteca',
    title: 'Biblioteca do Sesc',
    isExterior: false,
    customBgKey: 'bg_biblioteca_sesc',
    grid: parseGrid([
      '########################',
      '########################',
      '########################',
      '########################',
      '########################',
      '#oooooooooooooooooooooo#',
      '#ooMMMMoSSooooSSoMMMMoo#',
      '#ooMMMMoSSoAAoSSoMMMMoo#',
      '#oooooooSSoAAoSSooooooo#',
      '#ooMMMMoSSoAAoSSoMMMMoo#',
      '#ooMMMMoSSooooSSoMMMMoo#',
      '#oooooooSSooooSSooooooo#',
      '#SSSSSSSSooEEooSSSSSSSS#',
      '#SSSSSSSSooEEooSSSSSSSS#',
      '#SSSSSSSSooEEooSSSSSSSS#',
      '###########EE###########',
      '########################',
    ]),
    signs: [],
    entrances: [
      {
        x: 168, y: 230, w: 48, h: 32,
        targetMap: 'corredores_bloco_a', targetX: 294, targetY: 70, targetFacing: 'down',
        label: 'Corredores Bloco A',
      },
      {
        x: 174, y: 74, w: 36, h: 24,
        targetMap: 'terraco_sesc', targetX: 192, targetY: 198, targetFacing: 'up',
        label: 'Terraço Panorâmico',
      },
    ],
    interactables: [
      { id: 'pocao_biblioteca', type: 'potion', frame: 3, x: 44, y: 92, prompt: '[E] Pegar Poção' },
      { id: 'cafe_biblioteca', type: 'cafe', frame: 2, x: 332, y: 92, prompt: '[E] Pegar Café' },
      { id: 'cristal_biblioteca', type: 'crystal', x: 192, y: 174, prompt: '[E] Salvar' },
    ],
  },

  // =========================================================================
  // 9. PISCINA & DECK DO SESC (NOVA ÁREA EXPANDIDA — SUL DO PÁTIO CENTRAL)
  //    26 x 18 tiles (416 x 288 px)
  // =========================================================================
  piscina_sesc: {
    id: 'piscina_sesc',
    title: 'Piscina & Deck do Sesc',
    isExterior: true,
    customBgKey: 'bg_piscina_sesc',
    grid: parseGrid([
      'bbbbbbbbbbbbPPbbbbbbbbbbbb',
      'b.,..T..ssssPPssss..I..,.b',
      'b..B....ssssssssss....B..b',
      'b...ssssssssssssssssss...b',
      'b..ssss~~~~~~~~~~~~ssss..b',
      'b..ssss~~~~~~~~~~~~ssss..b',
      'b..ssss~~~~~~~~~~~~ssss..b',
      'b.Tssss~~~~~~~~~~~~ssssT.b',
      'b..ssss~~~~~~~~~~~~ssss..b',
      'b..ssss~~~~~~~~~~~~ssss..b',
      'b..ssss~~~~~~~~~~~~ssss..b',
      'b...ssssssssssssssssss...b',
      'b..B..ssssssssssssss..B..b',
      'b.,....pppppppppppp....,.b',
      'b..I...pp..B..B..pp...T..b',
      'b......pppppppppppp......b',
      'bbbbbbbbbbbbbbbbbbbbbbbbbb',
      'bbbbbbbbbbbbbbbbbbbbbbbbbb',
    ]),
    signs: [
      { x: 208, y: 24, text: 'PÁTIO CENTRAL ^' },
      { x: 208, y: 212, text: 'DECK & QUIOSQUE' },
    ],
    entrances: [
      {
        x: 192, y: 0, w: 36, h: 24,
        targetMap: 'sesc_patio_central', targetX: 272, targetY: 310, targetFacing: 'up',
        label: 'Pátio Central',
      },
    ],
    interactables: [
      { id: 'bebedouro_piscina', type: 'humor', frame: 8, x: 94, y: 102, dialogKey: 'bebedouro', prompt: '[E] Bebedouro' },
      { id: 'salgado_piscina', type: 'salgado', frame: 2, x: 304, y: 242, prompt: '[E] Pegar Salgado' },
      { id: 'pocao_piscina', type: 'potion', frame: 3, x: 112, y: 242, prompt: '[E] Pegar Poção' },
    ],
  },

  // =========================================================================
  // 10. ATELIÊ DE ARTES (NOVA ÁREA EXPANDIDA — NORTE DA ÁREA COBERTA)
  //     20 x 15 tiles (320 x 240 px)
  // =========================================================================
  atelie_artes: {
    id: 'atelie_artes',
    title: 'Ateliê de Artes',
    isExterior: false,
    grid: parseGrid([
      '                    ',
      ' ###QQQ######SSS### ',
      ' #oooooooooooooooo# ',
      ' #ooMMooooooooMMoo# ',
      ' #oooooooooooooooo# ',
      ' #ooooooo~~ooooooo# ',
      ' #ooMMooo~~oooMMoo# ',
      ' #ooooooo~~ooooooo# ',
      ' #oooooooooooooooo# ',
      ' #ooCCooooooooCCoo# ',
      ' #oooooooooooooooo# ',
      ' #oooooooooooooooo# ',
      ' ########EE######## ',
      '                    ',
      '                    ',
    ]),
    signs: [],
    entrances: [
      {
        x: 128, y: 192, w: 36, h: 24,
        targetMap: 'area_coberta', targetX: 264, targetY: 74, targetFacing: 'down',
        label: 'Área Coberta',
      },
    ],
    interactables: [
      { id: 'cafe_atelie', type: 'cafe', frame: 2, x: 264, y: 54, prompt: '[E] Pegar Café' },
      { id: 'mural_atelie', type: 'humor', frame: 11, x: 160, y: 36, dialogKey: 'mural_avisos', prompt: '[E] Quadro de Desenhos' },
    ],
  },

  // =========================================================================
  // 11. HORTA COMUNITÁRIA DO SESC (LESTE DO PÁTIO NORTE / JARDIM)
  //     24 x 16 tiles (384 x 256 px)
  // =========================================================================
  horta_sesc: {
    id: 'horta_sesc',
    title: 'Horta Comunitária',
    isExterior: true,
    customBgKey: 'bg_horta_sesc',
    grid: parseGrid([
      'bbbbbbbbbbbbbbbbbbbbbbbb',
      'b.TT.BB..bbbbbb..BB.II.b',
      'b.TT.....pppppp.....II.b',
      'b....bbbbpbbbbpbbbb....b',
      'b..b.bbbbpbbbbpbbbb.b..b',
      'b..b.bbbbpbbbbpbbbb.b..b',
      'b........pppppp........b',
      'PPppppppppFFpppppppppp.b',
      'PPppppppppFFpppppppppp.b',
      'b........pppppp........b',
      'b..B.bbbbpbbbbpbbbb.B..b',
      'b..B.bbbbpbbbbpbbbb.B..b',
      'b....bbbbpbbbbpbbbb....b',
      'b....BB..pppppp..BB....b',
      'bbbbbbbbbbbbbbbbbbbbbbbb',
      'bbbbbbbbbbbbbbbbbbbbbbbb',
    ]),
    signs: [
      { x: 48, y: 98, text: '<< JARDIM' },
      { x: 192, y: 34, text: 'HORTA DO SESC' },
    ],
    entrances: [
      {
        x: 0, y: 108, w: 26, h: 40,
        targetMap: 'sesc_norte_jardim', targetX: 404, targetY: 132, targetFacing: 'left',
        label: 'Pátio Norte e Jardim',
      },
    ],
    interactables: [
      { id: 'pocao_horta', type: 'potion', frame: 3, x: 332, y: 100, prompt: '[E] Erva Curativa (Poção)' },
      { id: 'salgado_horta', type: 'salgado', frame: 2, x: 332, y: 164, prompt: '[E] Lanche Natural' },
    ],
  },

  // =========================================================================
  // 12. SALA DE AULA 101 (BLOCO A — ALA OESTE)
  //     20 x 15 tiles (320 x 240 px)
  // =========================================================================
  sala_aula_1: {
    id: 'sala_aula_1',
    title: 'Sala de Aula 101',
    isExterior: false,
    customBgKey: 'bg_sala_aula',
    grid: parseGrid([
      '####################',
      '####################',
      '####################',
      '####################',
      '#ooooMMoooooooooooo#',
      '#oooooooooooooooooo#',
      '#ooCCooCCooCCooCCoo#',
      '#oooooooooooooooooo#',
      '#ooCCooCCooCCooCCoo#',
      '#oooooooooooooooooo#',
      '#ooCCooCCooCCooCCoo#',
      '#oooooooooooooooooo#',
      '#oooooooooooooooooo#',
      '########EEEE########',
      '####################',
    ]),
    signs: [],
    entrances: [
      {
        x: 128, y: 192, w: 36, h: 24,
        targetMap: 'corredores_bloco_a', targetX: 144, targetY: 70, targetFacing: 'down',
        label: 'Corredores Bloco A',
      },
    ],
    interactables: [
      { id: 'cafe_sala101', type: 'cafe', frame: 2, x: 264, y: 54, prompt: '[E] Café do Professor' },
      { id: 'pocao_sala101', type: 'potion', frame: 3, x: 48, y: 54, prompt: '[E] Kit Primeiros Socorros' },
    ],
  },

  // =========================================================================
  // 13. SALA DE AULA 102 (BLOCO A — ALA LESTE)
  //     20 x 15 tiles (320 x 240 px)
  // =========================================================================
  sala_aula_2: {
    id: 'sala_aula_2',
    title: 'Sala de Aula 102',
    isExterior: false,
    customBgKey: 'bg_sala_aula',
    grid: parseGrid([
      '####################',
      '####################',
      '####################',
      '####################',
      '#ooooMMoooooooooooo#',
      '#oooooooooooooooooo#',
      '#ooCCooCCooCCooCCoo#',
      '#oooooooooooooooooo#',
      '#ooCCooCCooCCooCCoo#',
      '#oooooooooooooooooo#',
      '#ooCCooCCooCCooCCoo#',
      '#oooooooooooooooooo#',
      '#oooooooooooooooooo#',
      '########EEEE########',
      '####################',
    ]),
    signs: [],
    entrances: [
      {
        x: 128, y: 192, w: 36, h: 24,
        targetMap: 'corredores_bloco_a', targetX: 386, targetY: 70, targetFacing: 'down',
        label: 'Corredores Bloco A',
      },
    ],
    interactables: [
      { id: 'salgado_sala102', type: 'salgado', frame: 2, x: 264, y: 174, prompt: '[E] Salgado Esquecido' },
      { id: 'pocao_sala102', type: 'potion', frame: 3, x: 48, y: 174, prompt: '[E] Poção na Carteira' },
    ],
  },

  // =========================================================================
  // 14. TEATRO DO SESC (SUL DA QUADRA POLIESPORTIVA)
  //     24 x 16 tiles (384 x 256 px)
  // =========================================================================
  teatro_sesc: {
    id: 'teatro_sesc',
    title: 'Teatro do Sesc',
    isExterior: false,
    grid: parseGrid([
      '                        ',
      ' ##########DD########## ',
      ' #ooooooooo==ooooooooo# ',
      ' #ooBBBBBoo==ooBBBBBoo# ',
      ' #ooooooooo==ooooooooo# ',
      ' #ooBBBBBoo==ooBBBBBoo# ',
      ' #ooooooooo==ooooooooo# ',
      ' #ooBBBBBoo==ooBBBBBoo# ',
      ' #oooooooooooooooooooo# ',
      ' #====================# ',
      ' #oooooooooooooooooooo# ',
      ' #ooooooo======ooooooo# ',
      ' #ooQQooooooooooooQQoo# ',
      ' #oooooooooooooooooooo# ',
      ' ###################### ',
      '                        ',
    ]),
    signs: [
      { x: 192, y: 150, text: 'PALCO PRINCIPAL' },
    ],
    entrances: [
      {
        x: 174, y: 14, w: 36, h: 26,
        targetMap: 'quadra_sesc', targetX: 208, targetY: 246, targetFacing: 'up',
        label: 'Quadra Poliesportiva',
      },
    ],
    interactables: [
      { id: 'cafe_teatro', type: 'cafe', frame: 2, x: 52, y: 196, prompt: '[E] Café dos Bastidores' },
      { id: 'pocao_teatro', type: 'potion', frame: 3, x: 332, y: 196, prompt: '[E] Poção do Camarim' },
    ],
  },

  // =========================================================================
  // 15. CAPELA DO SESC (NORTE DO PÁTIO NORTE / JARDIM)
  //     20 x 15 tiles (320 x 240 px)
  // =========================================================================
  capela_patio: {
    id: 'capela_patio',
    title: 'Capela do Sesc',
    isExterior: false,
    customBgKey: 'bg_capela_patio',
    grid: parseGrid([
      '####################',
      '####################',
      '####################',
      '#######AAAAAA#######',
      '#______AAAAAA______#',
      '#___B____==____B___#',
      '#________==________#',
      '#_BBBBBB_==_BBBBBB_#',
      '#_BBBBBB_==_BBBBBB_#',
      '#_BBBBBB_==_BBBBBB_#',
      '#_BBBBBB_==_BBBBBB_#',
      '#________==________#',
      '########EEEE########',
      '########EEEE########',
      '####################',
    ]),
    signs: [],
    entrances: [
      {
        x: 128, y: 196, w: 64, h: 28,
        targetMap: 'sesc_norte_jardim', targetX: 248, targetY: 36, targetFacing: 'down',
        label: 'Pátio Norte e Jardim',
      },
    ],
    interactables: [
      { id: 'cristal_capela', type: 'crystal', x: 160, y: 96, prompt: '[E] Salvar e Curar' },
    ],
  },

  // =========================================================================
  // 16. TERRAÇO PANORÂMICO DO SESC (TOPO DA BIBLIOTECA)
  //     24 x 15 tiles (384 x 240 px)
  // =========================================================================
  terraco_sesc: {
    id: 'terraco_sesc',
    title: 'Terraço Panorâmico',
    isExterior: true,
    grid: parseGrid([
      'ffffffffffffffffffffffff',
      'f..I....ssssssss....I..f',
      'f.......ssssssss.......f',
      'f..B..ssssssssssss..B..f',
      'f.....ssssssssssss.....f',
      'f.....ssssppppssss.....f',
      'f..T..ssssppppssss..T..f',
      'f.....ssssssssssss.....f',
      'f.....ssssssssssss.....f',
      'f..B..ssssssssssss..B..f',
      'f.......ssssssss.......f',
      'f.,.....ssssssss.....,.f',
      'fffffffffffEEfffffffffff',
      'ffffffffffffffffffffffff',
      '                        ',
    ]),
    signs: [
      { x: 192, y: 24, text: 'MIRANTE DO SESC' },
    ],
    entrances: [
      {
        x: 174, y: 190, w: 36, h: 26,
        targetMap: 'corredores_bloco_a', targetX: 392, targetY: 112, targetFacing: 'left',
        label: 'Corredores Bloco A',
      },
    ],
    interactables: [
      { id: 'salgado_terraco', type: 'salgado', frame: 2, x: 84, y: 74, prompt: '[E] Lanche no Mirante' },
      { id: 'cafe_terraco', type: 'cafe', frame: 2, x: 300, y: 74, prompt: '[E] Café do Mirante' },
    ],
  },

  // =========================================================================
  // 17. DEPÓSITO DE MATERIAIS (CENA 7: DESPERTAR DE ACEROLA)
  //     20 x 15 tiles (320 x 240 px)
  // =========================================================================
  deposito_materiais: {
    id: 'deposito_materiais',
    title: 'Depósito de Materiais',
    isExterior: false,
    grid: parseGrid([
      '                    ',
      ' ###SSS######SSS### ',
      ' #oooooooooooooooo# ',
      ' #ooMMooooooooMMoo# ',
      ' #oooooooooooooooo# ',
      ' #oooooooooooooooo# ',
      ' #ooBBooooooooBBoo# ',
      ' #oooooooooooooooo# ',
      ' #oooooooooooooooo# ',
      ' #ooMMooooooooMMoo# ',
      ' #oooooooooooooooo# ',
      ' #oooooooooooooooo# ',
      ' ########EE######## ',
      '                    ',
      '                    ',
    ]),
    signs: [
      { x: 160, y: 40, text: 'CAIXAS & ARTES' },
    ],
    entrances: [
      {
        x: 128, y: 188, w: 44, h: 28,
        targetMap: 'corredores_bloco_a', targetX: 184, targetY: 74, targetFacing: 'down',
        label: 'Corredores Bloco A',
      },
    ],
    interactables: [
      { id: 'pocao_deposito', type: 'potion', frame: 3, x: 52, y: 62, prompt: '[E] Kit Primeiros Socorros' },
    ],
  },

  // =========================================================================
  // 18. LABORATÓRIO DE INFORMÁTICA — BLOCO A (CENA 9: DESPERTAR DE MARYA)
  //     20 x 15 tiles (320 x 240 px)
  // =========================================================================
  lab_bloco_a: {
    id: 'lab_bloco_a',
    title: 'Lab. de Informática',
    isExterior: false,
    grid: parseGrid([
      '                    ',
      ' ###QQQ######SSS### ',
      ' #oooooooooooooooo# ',
      ' #ooMMooooooooMMoo# ',
      ' #oooooooooooooooo# ',
      ' #oooooooooooooooo# ',
      ' #ooCCooooooooCCoo# ',
      ' #oooooooooooooooo# ',
      ' #oooooooooooooooo# ',
      ' #ooBBooooooooBBoo# ',
      ' #oooooooooooooooo# ',
      ' #oooooooooooooooo# ',
      ' ########EE######## ',
      '                    ',
      '                    ',
    ]),
    signs: [
      { x: 160, y: 40, text: 'SERVIDORES & REDE' },
    ],
    entrances: [
      {
        x: 128, y: 188, w: 44, h: 28,
        targetMap: 'corredores_bloco_a', targetX: 376, targetY: 74, targetFacing: 'down',
        label: 'Corredores Bloco A',
      },
    ],
    interactables: [
      { id: 'cafe_lab_info', type: 'cafe', frame: 2, x: 264, y: 60, prompt: '[E] Energético de TI' },
    ],
  },
};

// =============================================================================
// EXPANSÃO DO CAMPUS SESC: GALERIA BLOCO C + 25 NOVAS ENTRADAS / SALAS REAIS!
// =============================================================================
const EXTRA_SESC_ROOMS = [
  { id: 'sala_musica', title: 'Sala de Música', item: 'cafe' },
  { id: 'sala_danca', title: 'Estúdio de Dança', item: 'salgado' },
  { id: 'academia_sesc', title: 'Academia do Sesc', item: 'potion' },
  { id: 'enfermaria_sesc', title: 'Enfermaria', item: 'potion' },
  { id: 'secretaria_sesc', title: 'Secretaria', item: 'cafe' },
  { id: 'diretoria_sesc', title: 'Diretoria', item: 'cafe' },
  { id: 'sala_professores', title: 'Sala dos Professores', item: 'cafe' },
  { id: 'lab_informatica', title: 'Lab. de Informática', item: 'salgado' },
  { id: 'lab_robotica', title: 'Lab. de Robótica', item: 'potion' },
  { id: 'lab_quimica', title: 'Lab. de Química', item: 'potion' },
  { id: 'sala_jogos', title: 'Salão de Jogos', item: 'salgado' },
  { id: 'brinquedoteca', title: 'Brinquedoteca', item: 'salgado' },
  { id: 'auditorio_sesc', title: 'Auditório Principal', item: 'potion' },
  { id: 'sala_cinema', title: 'Cine Sesc', item: 'salgado' },
  { id: 'galeria_arte', title: 'Galeria de Arte', item: 'cafe' },
  { id: 'cafeteria_sesc', title: 'Cafeteria Gourmet', item: 'cafe' },
  { id: 'livraria_sesc', title: 'Livraria do Sesc', item: 'cafe' },
  { id: 'sala_estudos_1', title: 'Sala de Estudos A', item: 'cafe' },
  { id: 'sala_estudos_2', title: 'Sala de Estudos B', item: 'salgado' },
  { id: 'sala_aula_103', title: 'Sala de Aula 103', item: 'potion' },
  { id: 'sala_aula_104', title: 'Sala de Aula 104', item: 'salgado' },
  { id: 'sala_aula_105', title: 'Sala de Aula 105', item: 'cafe' },
  { id: 'deposito_esportes', title: 'Depósito de Esportes', item: 'potion' },
  { id: 'estufa_horta', title: 'Estufa da Horta', item: 'potion' },
  { id: 'praca_convivencia', title: 'Praça de Convivência', item: 'salgado' },
];

// Constrói a Galeria Bloco C (corredor amplo com 13 portas ao norte e 12 portas ao sul = 25 novas entradas!)
(() => {
  const cols = 58;
  const topWall = ['#', '#', '#'];
  const topFloor = ['#', 'c', 'c'];
  const botFloor = ['#', 'c', 'c'];
  const botWall = ['#', '#', '#'];
  const signs = [];
  const entrances = [
    {
      x: 0, y: 76, w: 30, h: 48,
      targetMap: 'sesc_patio_central', targetX: 416, targetY: 296, targetFacing: 'up',
      label: 'Pátio Central',
    },
  ];

  // 13 portas ao norte (colunas 3, 7, 11, ..., 51)
  for (let i = 0; i < 13; i += 1) {
    const rm = EXTRA_SESC_ROOMS[i];
    const colStart = 3 + i * 4;
    topWall.push('D', 'D', '#', '#');
    topFloor.push('m', 'm', 'c', 'c');
    signs.push({ x: colStart * 16 + 16, y: 38, text: rm.title.slice(0, 6) });
    entrances.push({
      x: colStart * 16 - 4, y: 16, w: 40, h: 40,
      targetMap: rm.id, targetX: 160, targetY: 192, targetFacing: 'up',
      label: rm.title,
    });
  }
  while (topWall.length < cols - 1) topWall.push('#');
  topWall.push('#');
  while (topFloor.length < cols - 1) topFloor.push('c');
  topFloor.push('#');

  // 12 portas ao sul (colunas 3, 7, 11, ..., 47)
  for (let i = 0; i < 12; i += 1) {
    const rm = EXTRA_SESC_ROOMS[13 + i];
    const colStart = 3 + i * 4;
    botWall.push('D', 'D', '#', '#');
    botFloor.push('m', 'm', 'c', 'c');
    signs.push({ x: colStart * 16 + 16, y: 156, text: rm.title.slice(0, 6) });
    entrances.push({
      x: colStart * 16 - 4, y: 140, w: 40, h: 40,
      targetMap: rm.id, targetX: 160, targetY: 192, targetFacing: 'up',
      label: rm.title,
    });
  }
  while (botWall.length < cols - 1) botWall.push('#');
  botWall.push('#');
  while (botFloor.length < cols - 1) botFloor.push('c');
  botFloor.push('#');

  const midOpen = 'P' + 'c'.repeat(cols - 2) + '#';
  const midRow = '#' + 'c'.repeat(cols - 2) + '#';
  // Fileiras centrais com colisões reais para bancos (B), armários (L) e vitrines/murais (M)
  const midFurnTop = '#ccccccccccccBBBccMMMccccBBBccMccLLLLLLLLccMMMccBBBcccccc#';
  const midFurnBot = 'PccccccccccccccBBBccLLLLccMccccccMMMccccMMMccBBBccbbbcccc#';
  const blank = ' '.repeat(cols);

  SESC_MAPS.bloco_c_galeria = {
    id: 'bloco_c_galeria',
    title: 'Galeria Bloco C (25 Salas)',
    isExterior: false,
    grid: parseGrid([
      blank,
      topWall.join(''),
      topFloor.join(''),
      midRow,
      midFurnTop,
      midOpen,
      midFurnBot,
      midRow,
      midRow,
      botFloor.join(''),
      botWall.join(''),
      blank,
    ]),
    signs: [],
    entrances,
    interactables: [
      { id: 'cristal_bloco_c', type: 'crystal', x: 460, y: 96, prompt: '[E] Salvar Progresso' },
    ],
  };

  const ROOM_BG_MAP = {
    sala_aula_103: { key: 'bg_sala_aula', crop: null },
    sala_aula_104: { key: 'bg_sala_aula', crop: null },
    sala_aula_105: { key: 'bg_sala_aula', crop: null },
  };

  // Cria cada uma das 25 salas com interior próprio e saída de volta exatamente para sua porta na Galeria!
  EXTRA_SESC_ROOMS.forEach((rm, idx) => {
    const isNorth = idx < 13;
    const colStart = 3 + (isNorth ? idx : idx - 13) * 4;
    const returnX = colStart * 16 + 16;
    const returnY = isNorth ? 64 : 130;
    const itemPrompt = rm.item === 'cafe' ? '[E] Pegar Café' : rm.item === 'salgado' ? '[E] Pegar Salgado' : '[E] Pegar Poção';
    const bgInfo = ROOM_BG_MAP[rm.id];

    SESC_MAPS[rm.id] = {
      id: rm.id,
      title: rm.title,
      isExterior: false,
      ...(bgInfo ? { customBgKey: bgInfo.key, ...(bgInfo.crop ? { customBgCrop: bgInfo.crop } : {}) } : {}),
      grid: parseGrid([
        '                    ',
        ' ###QQQ######SSS### ',
        ' #oooooooooooooooo# ',
        ' #ooMMooooooooMMoo# ',
        ' #oooooooooooooooo# ',
        ' #ooooooo~~ooooooo# ',
        ' #ooCCooo~~oooCCoo# ',
        ' #ooooooo~~ooooooo# ',
        ' #oooooooooooooooo# ',
        ' #ooBBooooooooBBoo# ',
        ' #oooooooooooooooo# ',
        ' #oooooooooooooooo# ',
        ' ########EE######## ',
        '                    ',
        '                    ',
      ]),
      signs: [],
      entrances: [
        {
          x: 128, y: 188, w: 40, h: 28,
          targetMap: 'bloco_c_galeria', targetX: returnX, targetY: returnY, targetFacing: isNorth ? 'down' : 'up',
          label: 'Galeria Bloco C',
        },
      ],
      interactables: [
        { id: `item_${rm.id}`, type: rm.item, frame: rm.item === 'potion' ? 3 : 2, x: 160, y: 74, prompt: itemPrompt },
      ],
    };
  });
})();
