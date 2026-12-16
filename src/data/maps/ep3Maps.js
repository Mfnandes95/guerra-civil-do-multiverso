/**
 * Mapas do EPISÓDIO 3 — O ESPELHO DO ARANHAVERSO ("Nova Teia").
 * Tile size: 16x16 px (mesmo padrão 16-bit SNES do Episódio 1 e 2).
 *
 * Legenda de tiles:
 *  0 = chão livre (asfalto / telhado / passarela / praça)
 *  1 = parede / prédio / barreira sólida
 *  2 = abismo / fenda entre prédios (só atravessável com Chicote-Gancho de Marya)
 *  3 = área de sombra (reduz detecção visualmente e ajuda Stealth)
 *  4 = porta magnética trancada (aberta pelo terminal de Andrey)
 */

export const TILE_SIZE_EP3 = 16;
export const EP3_SOLID_TILES = new Set([1, 2]);

function buildGrid(cols, rows, fn) {
  const grid = [];
  for (let r = 0; r < rows; r += 1) {
    const row = [];
    for (let c = 0; c < cols; c += 1) {
      const border = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
      row.push(border ? 1 : fn(c, r, cols, rows));
    }
    grid.push(row);
  }
  return grid;
}

export const EP3_MAPS = {
  // =========================================================================
  // EPISÓDIO 3 (v2.7 — A FROTA DO ARQUITETO): 4 MAPAS CANÔNICOS
  // =========================================================================
  ep3_fronteira_estrada: {
    id: 'ep3_fronteira_estrada',
    name: 'Estrada de Fronteira de Acrelândia',
    chapterLabel: 'Abertura — O Céu se Abre',
    music: 'ep3_fronteira',
    cols: 26,
    rows: 15,
    grid: buildGrid(26, 15, (_c, r) => (r <= 3 || r >= 11 ? 1 : 0)),
    shadows: [],
    grappleBeams: [],
    patrols: [],
    interactables: [
      {
        id: 'fronteira_marco',
        type: 'lore',
        x: 220,
        y: 92,
        prompt: '[E] Olhar Acrelândia ao longe',
        text: 'Colunas de fumaça preta sobem da cidade devastada sob a sombra colossal da Nave-Mãe.',
      },
    ],
    entrances: [
      {
        x: 376,
        y: 66,
        w: 36,
        h: 108,
        targetMap: 'ep3_perimetro_bombardeio',
        targetX: 44,
        targetY: 120,
        targetFacing: 'right',
        label: 'PERÍMETRO EXTERNO — BOMBARDEIO',
      },
    ],
  },

  ep3_perimetro_bombardeio: {
    id: 'ep3_perimetro_bombardeio',
    name: 'Perímetro Externo — Entroncamento',
    chapterLabel: 'Cap. 1 — Sobrevivência Sob Fogo (45s)',
    music: 'ep3_bombardeio',
    cols: 28,
    rows: 16,
    grid: buildGrid(28, 16, (c, r) => {
      if ((c === 9 || c === 18) && (r === 4 || r === 11)) return 1;
      return 0;
    }),
    shadows: [],
    grappleBeams: [],
    patrols: [],
    interactables: [],
    entrances: [
      {
        x: 408,
        y: 64,
        w: 36,
        h: 112,
        targetMap: 'ep3_porto_dimensional',
        targetX: 52,
        targetY: 120,
        targetFacing: 'right',
        label: 'AVENIDA EM COLAPSO -> PORTO DIMENSIONAL',
      },
    ],
  },

  ep3_porto_dimensional: {
    id: 'ep3_porto_dimensional',
    name: 'Porto Dimensional — Plataforma do Portal',
    chapterLabel: 'Cap. 2 & 3 — A Forja, A Traição e O Renascimento',
    music: 'ep3_porto_forja',
    cols: 28,
    rows: 16,
    grid: buildGrid(28, 16, (c, r) => {
      // Pilares laterais da plataforma antiga
      if ((c === 7 || c === 20) && (r === 3 || r === 12)) return 1;
      return 0;
    }),
    shadows: [],
    grappleBeams: [],
    patrols: [],
    interactables: [
      {
        id: 'porto_lipe_forja',
        type: 'lipe_forja',
        x: 248,
        y: 116,
        prompt: '[E] Falar com Lipe, o Mago (Forja Elemental)',
      },
      {
        id: 'porto_portal_arco',
        type: 'portal_canion',
        x: 376,
        y: 120,
        prompt: '[E] Portal para o Cânion das Teias',
      },
    ],
    entrances: [],
  },

  ep3_canion_teias: {
    id: 'ep3_canion_teias',
    name: 'Cânion das Teias — Desfiladeiro Urbano',
    chapterLabel: 'Conclusão — Chegada ao Cânion das Teias',
    music: 'ep3_canion',
    cols: 26,
    rows: 15,
    grid: buildGrid(26, 15, () => 0),
    shadows: [],
    grappleBeams: [],
    patrols: [],
    interactables: [],
    entrances: [],
  },

  // =========================================================================
  // MAPAS LEGADOS PRESERVADOS POR COMPATIBILIDADE
  // =========================================================================
  ep3_beco_neon: {
    id: 'ep3_beco_neon',
    name: 'Beco de Néon — Setor Sul',
    chapterLabel: 'Cap. 1 — O Despertar no Aranhaverso',
    music: 'cap2_dark',
    cols: 30,
    rows: 17,
    grid: buildGrid(30, 17, (c, r) => {
      // Prédios laterais e caixotes criando corredores furtivos
      if ((c === 9 || c === 10) && r >= 1 && r <= 7) return 1;
      if ((c === 9 || c === 10) && r >= 12 && r <= 15) return 1;
      if ((c === 19 || c === 20) && r >= 4 && r <= 11) return 1;
      // Zonas de sombra densa
      if (c >= 2 && c <= 7 && r >= 2 && r <= 5) return 3;
      if (c >= 12 && c <= 17 && r >= 12 && r <= 14) return 3;
      if (c >= 22 && c <= 26 && r >= 2 && r <= 4) return 3;
      return 0;
    }),
    shadows: [
      { x: 32, y: 32, w: 96, h: 64 },
      { x: 192, y: 192, w: 96, h: 48 },
      { x: 352, y: 32, w: 80, h: 48 },
    ],
    grappleBeams: [
      {
        id: 'beco_viga_norte',
        x: 416,
        y: 128,
        targetX: 432,
        targetY: 72,
        prompt: '[E] Marya: Chicote-Gancho p/ Telhado!',
      },
    ],
    patrols: [
      {
        id: 'patrol_beco_1',
        x: 215,
        y: 120,
        waypoints: [
          { x: 215, y: 60 },
          { x: 215, y: 180 },
        ],
        visionRange: 92,
      },
      {
        id: 'patrol_beco_2',
        x: 360,
        y: 190,
        waypoints: [
          { x: 345, y: 190 },
          { x: 430, y: 190 },
        ],
        visionRange: 88,
      },
    ],
    interactables: [
      {
        id: 'beco_caixa_sombras',
        type: 'lore',
        x: 96,
        y: 205,
        prompt: '[E] Inspecionar Letreiro Holográfico',
        text: 'Letreiro de Nova Teia: "CONSELHO DAS ARANHAS — VIGILÂNCIA 24H. PATROCÍNIO: O ARQUITETO."',
      },
    ],
    entrances: [
      {
        x: 416,
        y: 22,
        w: 48,
        h: 28,
        targetMap: 'ep3_telhados_nova_teia',
        targetX: 52,
        targetY: 210,
        targetFacing: 'right',
        label: 'TELHADOS DE NOVA TEIA',
      },
    ],
  },

  // =========================================================================
  // CAPÍTULO 1 — TELHADOS DE NOVA TEIA (Monitor + 3 Missões Secundárias)
  // =========================================================================
  ep3_telhados_nova_teia: {
    id: 'ep3_telhados_nova_teia',
    name: 'Telhados de Nova Teia',
    chapterLabel: 'Cap. 1 — Infiltração pelos Telhados',
    music: 'cap2_dark',
    cols: 36,
    rows: 19,
    grid: buildGrid(36, 19, (c, r) => {
      // Abismo central entre prédios (colunas 16-18), atravessável por ponte sul OU gancho de Marya ao norte
      if ((c === 16 || c === 17) && r >= 1 && r <= 12) return 2;
      // Telhado elevado de suprimentos (canto superior direito)
      if ((c === 27 || c === 28) && r >= 1 && r <= 7) return 2;
      // Sombras de antenas e caixas d'água
      if (c >= 4 && c <= 9 && r >= 4 && r <= 7) return 3;
      if (c >= 20 && c <= 24 && r >= 12 && r <= 15) return 3;
      return 0;
    }),
    shadows: [
      { x: 64, y: 64, w: 96, h: 64 },
      { x: 320, y: 192, w: 80, h: 64 },
    ],
    grappleBeams: [
      {
        id: 'telhado_viga_ponte',
        x: 242,
        y: 96,
        targetX: 304,
        targetY: 96,
        prompt: '[E] Marya: Gancho sobre o Abismo ->',
      },
      {
        id: 'telhado_viga_ponte_volta',
        x: 300,
        y: 120,
        targetX: 236,
        targetY: 120,
        prompt: '[E] Marya: Gancho de Volta <-',
      },
      {
        id: 'telhado_viga_suprimentos',
        x: 418,
        y: 72,
        targetX: 484,
        targetY: 72,
        prompt: '[E] Marya: Gancho p/ Suprimentos nas Alturas!',
      },
      {
        id: 'telhado_viga_suprimentos_volta',
        x: 480,
        y: 96,
        targetX: 414,
        targetY: 96,
        prompt: '[E] Marya: Voltar ao Telhado Principal',
      },
    ],
    patrols: [
      {
        id: 'patrol_telhado_1',
        x: 180,
        y: 145,
        waypoints: [
          { x: 120, y: 145 },
          { x: 225, y: 145 },
        ],
        visionRange: 90,
      },
      {
        id: 'patrol_telhado_2',
        x: 365,
        y: 155,
        waypoints: [
          { x: 330, y: 105 },
          { x: 395, y: 215 },
        ],
        visionRange: 94,
      },
    ],
    interactables: [
      {
        id: 'monitor_noticias',
        type: 'news_monitor',
        x: 130,
        y: 62,
        prompt: '[E] Assistir Telão de Notícias de Nova Teia',
      },
      {
        id: 'drone_caido_andrey',
        type: 'side_mapa_rede',
        x: 215,
        y: 238,
        prompt: '[E] Andrey [6]: Hackear Drone Caído (O Mapa da Rede)',
      },
      {
        id: 'suprimentos_alturas',
        type: 'side_suprimentos',
        x: 520,
        y: 66,
        prompt: '[E] Coletar Caixa de Suprimentos (+3 Poções)',
      },
      {
        id: 'gravacao_arquiteto',
        type: 'side_rastro',
        x: 375,
        y: 60,
        prompt: '[E] Acessar Gravação Holográfica (O Rastro do Arquiteto)',
      },
    ],
    entrances: [
      {
        x: 18,
        y: 194,
        w: 22,
        h: 48,
        targetMap: 'ep3_beco_neon',
        targetX: 420,
        targetY: 70,
        targetFacing: 'down',
        label: 'BECO DE NÉON',
      },
      {
        x: 526,
        y: 204,
        w: 32,
        h: 52,
        targetMap: 'ep3_torre_servidores',
        targetX: 52,
        targetY: 136,
        targetFacing: 'right',
        label: 'DUTOS DA TORRE DO ARQUITETO',
      },
    ],
  },

  // =========================================================================
  // CAPÍTULO 2 — TORRE DO ARQUITETO: DUTOS & SERVIDORES
  // =========================================================================
  ep3_torre_servidores: {
    id: 'ep3_torre_servidores',
    name: 'Torre do Arquiteto — Servidores',
    chapterLabel: 'Cap. 2 — A Infiltração na Torre',
    music: 'corrupted',
    cols: 34,
    rows: 18,
    grid: buildGrid(34, 18, (c, r) => {
      // Racks de servidores formando corredores táticos
      if ((c === 10 || c === 11) && r >= 2 && r <= 7) return 1;
      if ((c === 10 || c === 11) && r >= 11 && r <= 15) return 1;
      if ((c === 21 || c === 22) && r >= 3 && r <= 12) return 1;
      // Sombras atrás dos servidores
      if (c >= 4 && c <= 8 && r >= 12 && r <= 15) return 3;
      if (c >= 14 && c <= 18 && r >= 2 && r <= 5) return 3;
      return 0;
    }),
    shadows: [
      { x: 64, y: 192, w: 80, h: 64 },
      { x: 224, y: 32, w: 80, h: 64 },
    ],
    grappleBeams: [],
    patrols: [
      {
        id: 'patrol_torre_1',
        x: 240,
        y: 138,
        waypoints: [
          { x: 215, y: 138 },
          { x: 310, y: 138 },
        ],
        visionRange: 96,
      },
      {
        id: 'patrol_torre_2',
        x: 425,
        y: 120,
        waypoints: [
          { x: 410, y: 65 },
          { x: 475, y: 205 },
        ],
        visionRange: 98,
      },
    ],
    interactables: [
      {
        id: 'terminal_porta_magnetica',
        type: 'terminal_porta',
        x: 300,
        y: 72,
        prompt: '[E] Andrey [6]: Hackear Terminal Magnético (Destrancar Lab)',
      },
      {
        id: 'terminal_arquivo_variantes',
        type: 'side_arquivo',
        x: 132,
        y: 232,
        prompt: '[E] Andrey [6]: Terminal Secreto (O Arquivo das Variantes)',
      },
      {
        id: 'iniciar_sabotagem',
        type: 'side_sabotagem',
        x: 265,
        y: 226,
        prompt: '[E] Sabotagem Relâmpago (Destruir 3 Transmissores em 45s)',
      },
    ],
    entrances: [
      {
        x: 18,
        y: 112,
        w: 22,
        h: 52,
        targetMap: 'ep3_telhados_nova_teia',
        targetX: 500,
        targetY: 226,
        targetFacing: 'left',
        label: 'TELHADOS DE NOVA TEIA',
      },
      {
        x: 504,
        y: 112,
        w: 24,
        h: 56,
        targetMap: 'ep3_torre_laboratorio',
        targetX: 52,
        targetY: 132,
        targetFacing: 'right',
        requiresDoorUnlocked: true,
        label: 'LABORATÓRIO CENTRAL',
      },
    ],
  },

  // =========================================================================
  // CAPÍTULO 2 — LABORATÓRIO (Mini-Chefes: Aranha-2099 & Aranha-Punk)
  // =========================================================================
  ep3_torre_laboratorio: {
    id: 'ep3_torre_laboratorio',
    name: 'Torre — Laboratório Central',
    chapterLabel: 'Cap. 2 — Guardiões do Elevador',
    music: 'battle',
    cols: 28,
    rows: 17,
    grid: buildGrid(28, 17, (c, r) => {
      if ((c === 8 || c === 19) && (r === 4 || r === 12)) return 1;
      return 0;
    }),
    shadows: [],
    grappleBeams: [],
    patrols: [],
    interactables: [
      {
        id: 'elevador_praca_central',
        type: 'elevador_praca',
        x: 382,
        y: 132,
        prompt: '[E] Usar Elevador Central -> Praça do Aranhaverso (Cap. 3)',
      },
    ],
    entrances: [
      {
        x: 18,
        y: 108,
        w: 22,
        h: 52,
        targetMap: 'ep3_torre_servidores',
        targetX: 482,
        targetY: 138,
        targetFacing: 'left',
        label: 'SERVIDORES DA TORRE',
      },
    ],
  },

  // =========================================================================
  // CAPÍTULO 3 — PRAÇA CENTRAL DO ARANHAVERSO (GAUNTLET 1v1 — 7 ESPELHOS)
  // =========================================================================
  ep3_praca_espelhos: {
    id: 'ep3_praca_espelhos',
    name: 'Praça Central — Arena dos Espelhos',
    chapterLabel: 'Cap. 3 — Gauntlet de Duelos 1v1',
    music: 'boss',
    cols: 26,
    rows: 16,
    grid: buildGrid(26, 16, () => 0),
    shadows: [],
    grappleBeams: [],
    patrols: [],
    interactables: [],
    entrances: [],
    arenaCenter: { x: 208, y: 128 },
    // Pilares usados nos duelos 2 (Mv) e 5 (Acerola)
    pillars: [
      { x: 112, y: 84 },
      { x: 304, y: 84 },
      { x: 112, y: 178 },
      { x: 304, y: 178 },
    ],
    // Vigas elevadas isoladas usadas no duelo 3 (Marya vs Marya-Energia)
    ceilingBeams: [
      { x: 110, y: 66 },
      { x: 208, y: 54 },
      { x: 306, y: 66 },
    ],
    // Escombros arremessáveis usados no duelo 6 (Jason vs Jason-Holograma)
    debrisPoints: [
      { x: 96, y: 128 },
      { x: 320, y: 128 },
      { x: 208, y: 196 },
    ],
  },
};
