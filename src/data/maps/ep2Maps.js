/**
 * Mapas Top-Down 16x16 do EPISÓDIO 2 — ACRELÂNDIA: CINZAS E ESTÁTICA.
 * - Colisões limpas: apenas paredes de perímetro e obstáculos visíveis (sem barreiras invisíveis).
 * - Entradas e saídas largas com zonas de transição confortáveis e spawns seguros.
 * - Total exato de 25 Civis em Estase (3 Praça + 2 Poço + 3 Mercado + 2 Hospital + 4 Saguão + 4 Sala Prefeito + 7 Guerra).
 */

export const TILE_SIZE_EP2 = 16;

const EP2_CHAR = {
  '.': 0,  // Grama
  'p': 2,  // Pedra / Calçada
  's': 3,  // Pátio / Asfalto
  'b': 4,  // Arbusto / Cerca viva (sólido)
  'W': 6,  // Parede tijolinho (sólido)
  'w': 7,  // Parede janela (sólido)
  'R': 8,  // Telhado (sólido)
  'r': 9,  // Beiral (sólido)
  'D': 10, // Porta (caminhável)
  'm': 11, // Tapete / Piso interno
  'B': 14, // Banco / Mesa (sólido)
  'X': 15, // Fenda dimensional (caminhável)
  '#': 17, // Parede interna (sólido)
  '_': 20, // Mármore / Piso claro
  '=': 21, // Tapete vermelho / Faixa
  'A': 22, // Pedestal / Coreto / Altar (sólido)
  'E': 25, // Saída / Transição (caminhável)
  ' ': 26, // Vazio escuro (sólido)
  'V': 28, // Piso especial / Vitral / Água rasa
};

export const EP2_SOLID_TILES = new Set([4, 6, 7, 8, 9, 14, 17, 22, 26]);

function parseEp2(rows) {
  const w = rows[0].length;
  return rows.map((row, y) => {
    if (row.length !== w) throw new Error(`Ep2 map linha ${y}: esperado ${w}, veio ${row.length}`);
    return [...row].map((ch) => EP2_CHAR[ch] ?? 20);
  });
}

export const EP2_MAPS = {
  // ===== PRÓLOGO: PÁTIO DO SESC EM COLAPSO =====
  ep2_sesc_patio: {
    id: 'ep2_sesc_patio',
    title: 'Prólogo — Sesc: Pátio em Colapso',
    tint: 0xc4a2e6,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'Wssssssss====ssssssssssW',
      'Wssssssss====ssssssssssW',
      'Wssssssss====ssssssssssW',
      'WsssspppppppppppppsssssW',
      'WsssspppppppppppppsssssW',
      'WsssspppppppppppppsssssW',
      'WsssspppppppppppppsssssW',
      'WsssspppppppppppppsssssW',
      'WssssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 22, text: 'PORTÃO NORTE — FENDA' },
    ],
    entrances: [],
    interactables: [],
  },

  // ===== CAPÍTULO 1: ACRELÂNDIA — PRAÇA DO CAOS (HUB + FURTIVIDADE + LIPE) =====
  ep2_praca_central: {
    id: 'ep2_praca_central',
    title: 'Acrelândia — Praça do Caos',
    tint: 0xc8bba8,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'Wpp..pppp====pppp..ppppW',
      'Wpp..pppp====pppp..ppppW',
      'WppppppppppppppppppppppW',
      'E====pppppppppppp====ppE',
      'E====ppppAAVVpppp====ppE',
      'E====pppppppppppp====ppE',
      'WppppppppppppppppppppppW',
      'Wpp..pppp====pppp..ppDDW',
      'Wpp..pppp====pppp..ppDDW',
      'Wpppppppp====ppppppppppW',
      'WWWWWWWWWEEEEWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 24, text: '^ BAIRRO NORTE / TEMPLO' },
      { x: 56, y: 74, text: '< MERCADO NEGRO' },
      { x: 318, y: 74, text: 'HOSPITAL (SEC.) >' },
      { x: 318, y: 136, text: 'CAPELA EM RUÍNAS >' },
      { x: 184, y: 176, text: 'v AVENIDA SUL (SEC.)' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_bairro_norte', targetX: 184, targetY: 142, targetFacing: 'up', label: 'Bairro Norte & Templo-Pirâmide' },
      { x: 0, y: 76, w: 24, h: 56, dir: 'left', targetMap: 'ep2_mercado', targetX: 332, targetY: 100, targetFacing: 'left', label: 'Mercado Negro Subterrâneo' },
      { x: 358, y: 76, w: 26, h: 56, dir: 'right', targetMap: 'ep2_hospital', targetX: 46, targetY: 74, targetFacing: 'right', label: 'Hospital Regional (Missão Sec. 2)' },
      { x: 332, y: 142, w: 40, h: 34, dir: 'right', targetMap: 'ep2_igreja_abrigo', targetX: 184, targetY: 118, targetFacing: 'up', label: 'Capela em Ruínas' },
      { x: 140, y: 184, w: 76, h: 24, dir: 'down', targetMap: 'ep2_avenida_sul', targetX: 184, targetY: 42, targetFacing: 'down', label: 'Avenida Sul (Missão Sec. 3)' },
    ],
    interactables: [
      { id: 'praca_telao_medeiros', type: 'telao_medeiros', frame: 8, x: 184, y: 128, prompt: '[E] Observar Telão de Medeiros' },
      { id: 'praca_estatua_medeiros', type: 'estatua_medeiros', frame: 10, x: 184, y: 78, prompt: '[E] Estátua de Medeiros' },
      { id: 'praca_quadro_missoes', type: 'quadro_missoes', frame: 6, x: 134, y: 66, prompt: '[E] Quadro de Missões da Cidade (10 Secundárias)' },
      { id: 'praca_poco', type: 'side4_poco_enter', frame: 9, x: 104, y: 148, prompt: '[E] Descer ao Poço dos Desejos (Missão Sec. 4)' },
      { id: 'praca_arena_elite', type: 'side5_arena_enter', frame: 10, x: 266, y: 112, prompt: '[E] Arena de Elite — 3 Ondas (Missão Sec. 5)' },
    ],
  },

  // ===== CAPELA EM RUÍNAS (CENA 04 — ALVES VS DEMÔNIO DA DÚVIDA) =====
  ep2_igreja_abrigo: {
    id: 'ep2_igreja_abrigo',
    title: 'Acrelândia — Capela em Ruínas',
    tint: 0xdccaa8,
    grid: parseEp2([
      '########################',
      '#______________________#',
      '#______________________#',
      '#_________==___________#',
      '#_________==___________#',
      '#_________==___________#',
      '#_________==___________#',
      '#_________==___________#',
      '#_________==___________#',
      '#########EEEE###########',
    ]),
    signs: [{ x: 192, y: 28, text: 'CAPELA EM RUÍNAS' }],
    entrances: [
      { x: 140, y: 136, w: 76, h: 24, dir: 'down', targetMap: 'ep2_praca_central', targetX: 306, targetY: 158, targetFacing: 'left', label: 'Sair para Praça do Caos' },
    ],
    interactables: [
      { id: 'capela_altar_fe', type: 'capela_duelo_alves', frame: 4, x: 192, y: 58, prompt: '[E] Altar da Capela (Provação de Fé)' },
    ],
  },

  // ===== POÇO DOS DESEJOS (CAVERNA SUBTERRÂNEA — MISSÃO SECUNDÁRIA 4) =====
  ep2_poco_caverna: {
    id: 'ep2_poco_caverna',
    title: 'Missão Sec. 4 — Poço dos Desejos',
    tint: 0x7aa4d6,
    grid: parseEp2([
      '#########EEEE###########',
      '#VVVV____====______VVVV#',
      '#VV__________________VV#',
      '#______________________#',
      '#______VVVVVVVV________#',
      '#______VVVVVVVV________#',
      '#______VVVVVVVV________#',
      '#VV__________________VV#',
      '#______________________#',
      '########################',
    ]),
    signs: [{ x: 192, y: 126, text: 'INSCRIÇÃO ANTIGA' }],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_praca_central', targetX: 104, targetY: 162, targetFacing: 'down', label: 'Subir para a Praça' },
    ],
    interactables: [
      { id: 'poco_inscricao_fe', type: 'side4_poco_altar', frame: 5, x: 192, y: 102, prompt: '[E] Examinar Inscrição Antiga (Bênção de Alves)' },
    ],
  },

  // ===== CAPÍTULO 2: MERCADO NEGRO SUBTERRÂNEO (BOLETO, GRIMÓRIO, RESISTÊNCIA & TELHADO) =====
  ep2_mercado: {
    id: 'ep2_mercado',
    title: 'Cap. 2 — Mercado Negro Subterrâneo',
    tint: 0x8c8fa8,
    grid: parseEp2([
      'WWWWWWWWWWWWWWWWWWWWWWWW',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'W_____________________=E',
      'W_____________________=E',
      'W_____________________=E',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'W________====__________W',
      'WWWWWWWWWEEEEWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 22, text: 'MERCADO NEGRO SUBTERRÂNEO' },
      { x: 82, y: 40, text: 'CELA / RESISTÊNCIA' },
      { x: 76, y: 134, text: 'ALCOVA DO GRIMÓRIO' },
      { x: 268, y: 40, text: 'ACESSO AO TELHADO ^' },
      { x: 184, y: 162, text: 'v TÚNEIS / ESGOTO (SEC. 10)' },
    ],
    entrances: [
      { x: 358, y: 60, w: 26, h: 56, dir: 'right', targetMap: 'ep2_praca_central', targetX: 44, targetY: 100, targetFacing: 'right', label: 'Praça do Caos' },
      { x: 140, y: 168, w: 76, h: 24, dir: 'down', targetMap: 'ep2_esgoto_mercado', targetX: 184, targetY: 42, targetFacing: 'down', label: 'Túneis de Contrabando (Missão Sec. 10)' },
    ],
    interactables: [
      { id: 'mercado_tranca_hack', type: 'mercado_hack_boleto', frame: 8, x: 138, y: 64, prompt: '[E] Tranca Magnética (Acerola Hack / Combate)' },
      { id: 'mercado_boleto_cela', type: 'mercado_boleto', frame: 4, x: 84, y: 64, prompt: '[E] Falar com Boleto' },
      { id: 'mercado_grimorio', type: 'mercado_grimorio_mv', frame: 5, x: 74, y: 152, prompt: '[E] Alcova — Examinar Grimório Sombrio (Mv)' },
      { id: 'mercado_telhado', type: 'mercado_telhado_cena09', frame: 10, x: 268, y: 54, prompt: '[E] Subir ao Telhado do Mercado (Cap. 3)' },
    ],
  },

  // ===== BAIRRO RESIDENCIAL NORTE (CASA DO LIMA, DELEGACIA & CERCO AO TEMPLO-PIRÂMIDE) =====
  ep2_bairro_norte: {
    id: 'ep2_bairro_norte',
    title: 'Cap. 3 — Bairro Norte (Cerco ao Templo)',
    tint: 0xbfb4a6,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'WWRRRRRWpp==ppWRRRRRWWpW',
      'WWwWWwWWpp==ppWWwWWwWWpW',
      'WWWDDWWWpp==ppWWWDDWWWpW',
      'Wppppppppp==pppppppppppW',
      'Wpp..ppppp==ppppp..ppppW',
      'Wppppppppp==pppppppppppW',
      'Wpp..ppppp==ppppp..ppppW',
      'Wppppppppp==pppppppppppW',
      'Wppppppppp==pppppppppppW',
      'WWWWWWWWWEEEEWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 22, text: '^ TEMPLO-PIRÂMIDE (ÁTRIO)' },
      { x: 68, y: 84, text: 'CASA DO LIMA (SEC. 1)' },
      { x: 294, y: 84, text: 'DELEGACIA (SEC. 6)' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_prefeitura_saguao', targetX: 184, targetY: 118, targetFacing: 'up', label: 'Templo-Pirâmide — Átrio' },
      { x: 140, y: 168, w: 76, h: 24, dir: 'down', targetMap: 'ep2_praca_central', targetX: 184, targetY: 42, targetFacing: 'down', label: 'Praça do Caos' },
      { x: 44, y: 60, w: 40, h: 26, dir: 'up', targetMap: 'ep2_casa_lima', targetX: 184, targetY: 112, targetFacing: 'up', label: 'Casa da Variante do Lima' },
      { x: 268, y: 60, w: 42, h: 26, dir: 'up', targetMap: 'ep2_delegacia', targetX: 184, targetY: 112, targetFacing: 'up', label: 'Delegacia de Acrelândia (Missão Sec. 6)' },
    ],
    interactables: [
      { id: 'bairro_placa_lima', type: 'lore', frame: 6, x: 112, y: 98, prompt: '[E] Caixa de Correio', text: 'Caixa de correio: "Família Lima — Rua das Cinzas, 42". A porta da casa está entreaberta.' },
    ],
  },

  // ===== INTERIOR DA CASA DO LIMA (MISSÃO SECUNDÁRIA 1) =====
  ep2_casa_lima: {
    id: 'ep2_casa_lima',
    title: 'Missão Sec. 1 — Casa da Variante do Lima',
    tint: 0x9ab0ca,
    grid: parseEp2([
      '########################',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#_________==___________#',
      '#_________==___________#',
      '#########EEEE###########',
    ]),
    signs: [{ x: 192, y: 26, text: 'QUARTO DO LIMA (VARIANTE)' }],
    entrances: [
      { x: 140, y: 120, w: 76, h: 24, dir: 'down', targetMap: 'ep2_bairro_norte', targetX: 64, targetY: 102, targetFacing: 'down', label: 'Sair para Bairro Norte' },
    ],
    interactables: [
      { id: 'casa_lima_caderno', type: 'side1_casa_lima_diario', frame: 7, x: 192, y: 52, prompt: '[E] Examinar Caderno Rasgado (Upgrade Lima)' },
    ],
  },

  // ===== HOSPITAL REGIONAL & FARMÁCIA (MISSÃO SECUNDÁRIA 2 + SAÍDA RODOVIÁRIA) =====
  ep2_hospital: {
    id: 'ep2_hospital',
    title: 'Missão Sec. 2 — Hospital Regional',
    tint: 0xb6cce0,
    grid: parseEp2([
      'WWWWWWWWWWWWWWWWWWWWWWWW',
      'W______________________W',
      'W______________________W',
      'E=____________________=E',
      'E=____________________=E',
      'E=____________________=E',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 22, text: 'HOSPITAL REGIONAL' },
      { x: 312, y: 74, text: 'RODOVIÁRIA (SEC. 7) >' },
    ],
    entrances: [
      { x: 0, y: 46, w: 24, h: 56, dir: 'left', targetMap: 'ep2_praca_central', targetX: 332, targetY: 96, targetFacing: 'left', label: 'Praça do Caos' },
      { x: 358, y: 46, w: 26, h: 56, dir: 'right', targetMap: 'ep2_estacao_onibus', targetX: 44, targetY: 74, targetFacing: 'right', label: 'Rodoviária / Estação (Missão Sec. 7)' },
    ],
    interactables: [
      { id: 'hospital_capacitor', type: 'side2_hospital_reward', frame: 3, x: 184, y: 64, prompt: '[E] Capacitor & Farmácia (+3 Poções + Upgrade Marya)' },
    ],
  },

  // ===== AVENIDA COMERCIAL SUL (MISSÃO SEC. 3 + ESCOLA OESTE + SUBESTAÇÃO LESTE) =====
  ep2_avenida_sul: {
    id: 'ep2_avenida_sul',
    title: 'Missão Sec. 3 — Avenida Sul (Sabotagem)',
    tint: 0xc2b29e,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'E=sssssss====sssssssss=E',
      'E=sssssss====sssssssss=E',
      'Wpppppppp====ppppppppppW',
      'Wpp..pppp====pppp..ppppW',
      'WppppppppppppppppppppppW',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 132, text: 'TORRE DE TRANSMISSÃO SUL' },
      { x: 64, y: 72, text: '< ESCOLA (SEC. 9)' },
      { x: 310, y: 72, text: 'SUBESTAÇÃO (SEC. 8) >' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_praca_central', targetX: 184, targetY: 162, targetFacing: 'up', label: 'Praça do Caos' },
      { x: 0, y: 58, w: 24, h: 42, dir: 'left', targetMap: 'ep2_escola_velha', targetX: 332, targetY: 74, targetFacing: 'left', label: 'Escola Abandonada (Missão Sec. 9)' },
      { x: 358, y: 58, w: 26, h: 42, dir: 'right', targetMap: 'ep2_subestacao', targetX: 44, targetY: 74, targetFacing: 'right', label: 'Subestação Elétrica (Missão Sec. 8)' },
    ],
    interactables: [
      { id: 'avenida_clara', type: 'side3_avenida_clara', frame: 5, x: 184, y: 100, prompt: '[E] Falar com Professora Clara (Sabotagem 55s)' },
    ],
  },

  // ===== CAPÍTULO 3: TEMPLO-PIRÂMIDE — ÁTRIO (2 ONDAS + ACESSO AOS 2 GERADORES & ANTECÂMARA) =====
  ep2_prefeitura_saguao: {
    id: 'ep2_prefeitura_saguao',
    title: 'Cap. 3 — Templo-Pirâmide: Átrio',
    tint: 0xa898b0,
    grid: parseEp2([
      '#########EEEE###########',
      '#________====__________#',
      '#________====__________#',
      'E========____==========E',
      'E========____==========E',
      'E========____==========E',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#########EEEE###########',
    ]),
    signs: [
      { x: 184, y: 22, text: '^ ANTECÂMARA / TRONO' },
      { x: 64, y: 58, text: '< GERADOR OESTE' },
      { x: 312, y: 58, text: 'GERADOR LESTE >' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_torre_forja', targetX: 184, targetY: 132, targetFacing: 'up', label: 'Antecâmara da Forja' },
      { x: 0, y: 46, w: 24, h: 56, dir: 'left', targetMap: 'ep2_prefeitura_galeria', targetX: 332, targetY: 74, targetFacing: 'left', label: 'Gerador da Forja Oeste' },
      { x: 358, y: 46, w: 26, h: 56, dir: 'right', targetMap: 'ep2_prefeitura_porao', targetX: 44, targetY: 74, targetFacing: 'right', label: 'Gerador da Forja Leste' },
      { x: 140, y: 136, w: 76, h: 24, dir: 'down', targetMap: 'ep2_bairro_norte', targetX: 184, targetY: 42, targetFacing: 'down', label: 'Bairro Norte' },
    ],
    interactables: [],
  },

  // ===== TEMPLO-PIRÂMIDE — ALA LESTE (GERADOR DA FORJA LESTE) =====
  ep2_prefeitura_porao: {
    id: 'ep2_prefeitura_porao',
    title: 'Templo-Pirâmide — Gerador Leste',
    tint: 0x9c828c,
    grid: parseEp2([
      '########################',
      '#______________________#',
      '#______________________#',
      'E=_____________________#',
      'E=_____________________#',
      'E=_____________________#',
      '#______________________#',
      '#______________________#',
      '########################',
    ]),
    signs: [{ x: 248, y: 28, text: 'GERADOR DA FORJA LESTE' }],
    entrances: [
      { x: 0, y: 46, w: 24, h: 56, dir: 'left', targetMap: 'ep2_prefeitura_saguao', targetX: 332, targetY: 74, targetFacing: 'left', label: 'Átrio do Templo' },
    ],
    interactables: [
      { id: 'gerador_forja_leste', type: 'gerador_forja_leste', frame: 8, x: 296, y: 74, prompt: '[E] Destruir Gerador da Forja Leste' },
    ],
  },

  // ===== TEMPLO-PIRÂMIDE — ALA OESTE (GERADOR DA FORJA OESTE) =====
  ep2_prefeitura_galeria: {
    id: 'ep2_prefeitura_galeria',
    title: 'Templo-Pirâmide — Gerador Oeste',
    tint: 0xa288a8,
    grid: parseEp2([
      '########################',
      '#______________________#',
      '#______________________#',
      '#____________________=E#',
      '#____________________=E#',
      '#____________________=E#',
      '#______________________#',
      '#______________________#',
      '########################',
    ]),
    signs: [{ x: 120, y: 28, text: 'GERADOR DA FORJA OESTE' }],
    entrances: [
      { x: 354, y: 46, w: 30, h: 56, dir: 'right', targetMap: 'ep2_prefeitura_saguao', targetX: 44, targetY: 74, targetFacing: 'right', label: 'Átrio do Templo' },
    ],
    interactables: [
      { id: 'gerador_forja_oeste', type: 'gerador_forja_oeste', frame: 8, x: 76, y: 74, prompt: '[E] Destruir Gerador da Forja Oeste' },
    ],
  },

  // ===== CAPÍTULO 3: TEMPLO-PIRÂMIDE — SALÃO DO TRONO (CHEFE MEDEIROS — 3 FASES) =====
  ep2_prefeitura_sala: {
    id: 'ep2_prefeitura_sala',
    title: 'Cap. 3 — Templo-Pirâmide (Salão do Trono)',
    tint: 0xb87c96,
    grid: parseEp2([
      '########################',
      '#______________________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#########EEEE###########',
    ]),
    signs: [{ x: 184, y: 20, text: 'TRONO DE MEDEIROS' }],
    entrances: [
      { x: 140, y: 136, w: 76, h: 24, dir: 'down', targetMap: 'ep2_torre_forja', targetX: 184, targetY: 42, targetFacing: 'down', label: 'Voltar à Antecâmara da Forja' },
    ],
    interactables: [],
  },

  // ===== MISSÃO SECUNDÁRIA 5: ARENA DE ELITE (3 ONDAS CONSECUTIVAS) =====
  ep2_praca_guerra: {
    id: 'ep2_praca_guerra',
    title: 'Missão Sec. 5 — Arena de Elite (3 Ondas)',
    tint: 0xd87a7a,
    grid: parseEp2([
      'WWWWWWWWWXXXXWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'WppppppppppppppppppppppW',
      'W====pppppppppppp====ppW',
      'W====ppppAAVVpppp====ppW',
      'WppppppppppppppppppppppW',
      'WppppppppppppppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'WWWWWWWWWEEEEWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 20, text: 'ARENA DA GUARDA DE ELITE' },
    ],
    entrances: [
      { x: 140, y: 184, w: 76, h: 24, dir: 'down', targetMap: 'ep2_praca_central', targetX: 256, targetY: 132, targetFacing: 'left', label: 'Sair da Arena' },
    ],
    interactables: [
      { id: 'arena_elite_bau', type: 'side5_arena_reward', frame: 3, x: 184, y: 128, prompt: '[E] Recompensa da Elite (Upgrade Jason & Andrey)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 6: DELEGACIA DE ACRELÂNDIA =====
  ep2_delegacia: {
    id: 'ep2_delegacia',
    title: 'Missão Sec. 6 — Delegacia de Acrelândia',
    tint: 0x9cb4d4,
    grid: parseEp2([
      '########################',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#_________==___________#',
      '#_________==___________#',
      '#########EEEE###########',
    ]),
    signs: [{ x: 192, y: 24, text: 'ARSENAL DA DELEGACIA' }],
    entrances: [
      { x: 140, y: 120, w: 76, h: 24, dir: 'down', targetMap: 'ep2_bairro_norte', targetX: 290, targetY: 102, targetFacing: 'down', label: 'Sair para Bairro Norte' },
    ],
    interactables: [
      { id: 'delegacia_arsenal', type: 'side6_delegacia_reward', frame: 3, x: 192, y: 52, prompt: '[E] Abrir Arsenal (+20 HP Máx. Todos + 2 Poções)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 7: RODOVIÁRIA / ESTAÇÃO DE ÔNIBUS =====
  ep2_estacao_onibus: {
    id: 'ep2_estacao_onibus',
    title: 'Missão Sec. 7 — Rodoviária de Acrelândia',
    tint: 0xc2b8a8,
    grid: parseEp2([
      'WWWWWWWWWWWWWWWWWWWWWWWW',
      'WssssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'E=pppppppppppppppppppppW',
      'E=pppppppppppppppppppppW',
      'E=pppppppppppppppppppppW',
      'WssssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [{ x: 204, y: 22, text: 'PLATAFORMA DE REFUGIADOS' }],
    entrances: [
      { x: 0, y: 46, w: 24, h: 56, dir: 'left', targetMap: 'ep2_hospital', targetX: 332, targetY: 74, targetFacing: 'left', label: 'Voltar ao Hospital Regional' },
    ],
    interactables: [
      { id: 'estacao_comboio', type: 'side7_estacao_reward', frame: 4, x: 292, y: 76, prompt: '[E] Suprimentos do Comboio (+VEL Todos +40% EN)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 8: SUBESTAÇÃO ELÉTRICA =====
  ep2_subestacao: {
    id: 'ep2_subestacao',
    title: 'Missão Sec. 8 — Subestação Elétrica',
    tint: 0x8cc8e6,
    grid: parseEp2([
      'WWWWWWWWWWWWWWWWWWWWWWWW',
      'W______________________W',
      'W______________________W',
      'E=_____________________W',
      'E=_____________________W',
      'E=_____________________W',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [{ x: 204, y: 22, text: 'REDE DE ALTA TENSÃO' }],
    entrances: [
      { x: 0, y: 46, w: 24, h: 56, dir: 'left', targetMap: 'ep2_avenida_sul', targetX: 332, targetY: 74, targetFacing: 'left', label: 'Voltar à Avenida Sul' },
    ],
    interactables: [
      { id: 'subestacao_console', type: 'side8_subestacao_reward', frame: 8, x: 298, y: 74, prompt: '[E] Console da Subestação (+4 ATQ Mv & Marya)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 9: ESCOLA ABANDONADA (ECOS DO SESC) =====
  ep2_escola_velha: {
    id: 'ep2_escola_velha',
    title: 'Missão Sec. 9 — Escola Abandonada',
    tint: 0xb6a8cc,
    grid: parseEp2([
      '########################',
      '#______________________#',
      '#______________________#',
      '#____________________=E#',
      '#____________________=E#',
      '#____________________=E#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '########################',
    ]),
    signs: [{ x: 164, y: 24, text: 'SALA 101 — ECOS DO SESC' }],
    entrances: [
      { x: 354, y: 46, w: 30, h: 56, dir: 'right', targetMap: 'ep2_avenida_sul', targetX: 44, targetY: 74, targetFacing: 'right', label: 'Voltar à Avenida Sul' },
    ],
    interactables: [
      { id: 'escola_quadro', type: 'side9_escola_reward', frame: 7, x: 96, y: 58, prompt: '[E] Examinar Quadro Escolar (+3 ATQ Lima & Alves)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 10: TÚNEIS DE CONTRABANDO / ESGOTO =====
  ep2_esgoto_mercado: {
    id: 'ep2_esgoto_mercado',
    title: 'Missão Sec. 10 — Túneis de Contrabando',
    tint: 0x76949e,
    grid: parseEp2([
      '#########EEEE###########',
      '#________====__________#',
      '#______________________#',
      '#____VVVV____VVVV______#',
      '#____VVVV____VVVV______#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '########################',
    ]),
    signs: [{ x: 184, y: 128, text: 'ARMEIRO DA RESISTÊNCIA' }],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_mercado', targetX: 184, targetY: 148, targetFacing: 'up', label: 'Subir ao Mercado Negro' },
    ],
    interactables: [
      { id: 'esgoto_armeiro', type: 'side10_esgoto_reward', frame: 4, x: 184, y: 112, prompt: '[E] Armeiro da Resistência (+3 ATQ Todos + Poções)' },
    ],
  },

  // ===== CAPÍTULO 3: ANTECÂMARA DA FORJA (GUARDIÃO SUPREMO ANTES DE MEDEIROS) =====
  ep2_torre_forja: {
    id: 'ep2_torre_forja',
    title: 'Cap. 3 — Antecâmara da Forja',
    tint: 0xc2809a,
    grid: parseEp2([
      '#########EEEE###########',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#########EEEE###########',
    ]),
    signs: [{ x: 184, y: 22, text: '^ SALÃO DO TRONO (MEDEIROS)' }],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_prefeitura_sala', targetX: 184, targetY: 122, targetFacing: 'up', label: 'Salão do Trono — Medeiros' },
      { x: 140, y: 136, w: 76, h: 24, dir: 'down', targetMap: 'ep2_prefeitura_saguao', targetX: 184, targetY: 42, targetFacing: 'down', label: 'Voltar ao Átrio do Templo' },
    ],
    interactables: [],
  },
};
