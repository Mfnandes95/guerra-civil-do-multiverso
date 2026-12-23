/**
 * Mapas Top-Down 16x16 do EPISÓDIO 2 — ACRELÂNDIA: CINZAS E ESTÁTICA.
 * - Todos os 20 cenários utilizam ilustrações dedicadas (`customBgKey`) em proporção
 *   widescreen 16:9 uniforme (24x13 tiles = 384x208px) com fallback procedural automático.
 * - Colisões limpas alinhadas aos elementos arquitetônicos reais de cada arte
 *   (sem barreiras invisíveis nem travamentos).
 * - Entradas, saídas, spawns e pontos de interação posicionados diretamente nos
 *   marcos visuais correspondentes (portas, telão, jaula holográfica, altares, consoles).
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
    tileSize: 26,
    title: 'Prólogo — Sesc: Pátio em Colapso',
    // Continuidade visual 100% fiel: usa o Pátio Central destruído procedural do Ep. 1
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
    tileSize: 30,
    title: 'Acrelândia — Praça do Caos',
    customBgKey: 'bg_ep2_praca_central',
    tint: 0xc8bba8,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'WWppppppW====WppppppWWWW',
      'WWp..pppW====Wppp..pWWWW',
      'WWp..pppp====pppp..pWWWW',
      'WppppppppppppppppppppppW',
      'E====ppppAAVVpppp====ppE',
      'E====ppppAAVVpppp====ppE',
      'E====pppppppppppp====ppE',
      'WWpppppppppppppppppppWWW',
      'WWp..pppp====pppp..DDppW',
      'WWp..pppp====pppp..DDppW',
      'WWWWWWWpp====ppWWppDDppW',
      'WWWWWWWWWEEEEWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 22, text: '^ BAIRRO NORTE / TEMPLO' },
      { x: 54, y: 74, text: '< MERCADO NEGRO' },
      { x: 318, y: 74, text: 'HOSPITAL (SEC.) >' },
      { x: 318, y: 146, text: 'CAPELA EM RUÍNAS >' },
      { x: 184, y: 178, text: 'v AVENIDA SUL (SEC.)' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_bairro_norte', targetX: 184, targetY: 162, targetFacing: 'up', label: 'Bairro Norte & Templo-Pirâmide' },
      { x: 0, y: 76, w: 24, h: 56, dir: 'left', targetMap: 'ep2_mercado', targetX: 332, targetY: 104, targetFacing: 'left', label: 'Mercado Negro Subterrâneo' },
      { x: 358, y: 76, w: 26, h: 56, dir: 'right', targetMap: 'ep2_hospital', targetX: 46, targetY: 108, targetFacing: 'right', label: 'Hospital Regional (Missão Sec. 2)' },
      { x: 300, y: 156, w: 54, h: 34, dir: 'right', targetMap: 'ep2_igreja_abrigo', targetX: 192, targetY: 166, targetFacing: 'up', label: 'Capela em Ruínas' },
      { x: 140, y: 184, w: 76, h: 24, dir: 'down', targetMap: 'ep2_avenida_sul', targetX: 184, targetY: 46, targetFacing: 'down', label: 'Avenida Sul (Missão Sec. 3)' },
    ],
    interactables: [
      { id: 'praca_telao_medeiros', type: 'telao_medeiros', frame: 8, x: 92, y: 74, prompt: '[E] Observar Telão de Medeiros' },
      { id: 'praca_estatua_medeiros', type: 'estatua_medeiros', frame: 10, x: 168, y: 66, prompt: '[E] Estátua de Medeiros' },
      { id: 'praca_quadro_missoes', type: 'quadro_missoes', frame: 6, x: 132, y: 68, prompt: '[E] Quadro de Missões da Cidade (10 Secundárias)' },
      { id: 'praca_poco', type: 'side4_poco_enter', frame: 9, x: 108, y: 148, prompt: '[E] Descer ao Poço dos Desejos (Missão Sec. 4)' },
      { id: 'praca_arena_elite', type: 'side5_arena_enter', frame: 10, x: 256, y: 112, prompt: '[E] Arena de Elite — 3 Ondas (Missão Sec. 5)' },
    ],
  },

  // ===== CAPELA EM RUÍNAS (CENA 04 — ALVES VS DEMÔNIO DA DÚVIDA) =====
  ep2_igreja_abrigo: {
    id: 'ep2_igreja_abrigo',
    tileSize: 26,
    title: 'Acrelândia — Capela em Ruínas',
    customBgKey: 'bg_ep2_igreja_velha',
    tint: 0xdccaa8,
    grid: parseEp2([
      '########################',
      '########################',
      '########################',
      '########################',
      '###__________________###',
      '###_______====_______###',
      '###_______====_______###',
      '###___BBB_====_BBB___###',
      '###___BBB_====_BBB___###',
      '###___BBB_====_BBB___###',
      '###_______====_______###',
      '###_______====_______###',
      '#########EEEEEE#########',
    ]),
    signs: [{ x: 192, y: 26, text: 'CAPELA EM RUÍNAS' }],
    entrances: [
      { x: 148, y: 184, w: 88, h: 24, dir: 'down', targetMap: 'ep2_praca_central', targetX: 276, targetY: 166, targetFacing: 'left', label: 'Sair para Praça do Caos' },
    ],
    interactables: [
      { id: 'capela_altar_fe', type: 'capela_duelo_alves', frame: 4, x: 192, y: 94, prompt: '[E] Altar da Capela (Provação de Fé)' },
    ],
  },

  // ===== POÇO DOS DESEJOS (CAVERNA SUBTERRÂNEA — MISSÃO SECUNDÁRIA 4) =====
  ep2_poco_caverna: {
    id: 'ep2_poco_caverna',
    tileSize: 26,
    title: 'Missão Sec. 4 — Poço dos Desejos',
    customBgKey: 'bg_ep2_caverna',
    tint: 0x7aa4d6,
    grid: parseEp2([
      '#########EEEEEE#########',
      '#VVVV____======____VVVV#',
      '#VV__________________VV#',
      '#______________________#',
      '#______________________#',
      '#______VVVVVVVV________#',
      '#______VVVVVVVV________#',
      '#______VVVVVVVV________#',
      '#______VVVVVVVV________#',
      '#VV__________________VV#',
      '#______________________#',
      '#______________________#',
      '########################',
    ]),
    signs: [{ x: 192, y: 156, text: 'INSCRIÇÃO ANTIGA' }],
    entrances: [
      { x: 148, y: 0, w: 88, h: 24, dir: 'up', targetMap: 'ep2_praca_central', targetX: 108, targetY: 164, targetFacing: 'down', label: 'Subir para a Praça' },
    ],
    interactables: [
      { id: 'poco_inscricao_fe', type: 'side4_poco_altar', frame: 5, x: 192, y: 118, prompt: '[E] Examinar Inscrição Antiga (Bênção de Alves)' },
    ],
  },

  // ===== CAPÍTULO 2: MERCADO NEGRO SUBTERRÂNEO (BOLETO, GRIMÓRIO, RESISTÊNCIA & TELHADO) =====
  ep2_mercado: {
    id: 'ep2_mercado',
    tileSize: 30,
    title: 'Cap. 2 — Mercado Negro Subterrâneo',
    customBgKey: 'bg_ep2_mercado',
    tint: 0x8c8fa8,
    grid: parseEp2([
      'WWWWWWWWWWWWWWWWWWWWWWWW',
      'W______________________W',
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
      { x: 168, y: 38, text: 'ACESSO AO TELHADO ^' },
      { x: 224, y: 74, text: 'CELA HOLOGRÁFICA' },
      { x: 74, y: 148, text: 'ALCOVA DO GRIMÓRIO' },
      { x: 184, y: 178, text: 'v TÚNEIS / ESGOTO (SEC. 10)' },
    ],
    entrances: [
      { x: 358, y: 76, w: 26, h: 56, dir: 'right', targetMap: 'ep2_praca_central', targetX: 44, targetY: 100, targetFacing: 'right', label: 'Praça do Caos' },
      { x: 140, y: 184, w: 76, h: 24, dir: 'down', targetMap: 'ep2_esgoto_mercado', targetX: 184, targetY: 46, targetFacing: 'down', label: 'Túneis de Contrabando (Missão Sec. 10)' },
    ],
    interactables: [
      { id: 'mercado_tranca_hack', type: 'mercado_hack_boleto', frame: 8, x: 268, y: 138, prompt: '[E] Tranca Magnética (Acerola Hack / Combate)' },
      { id: 'mercado_boleto_cela', type: 'mercado_boleto', frame: 4, x: 224, y: 114, prompt: '[E] Falar com Boleto' },
      { id: 'mercado_grimorio', type: 'mercado_grimorio_mv', frame: 5, x: 68, y: 164, prompt: '[E] Alcova — Examinar Grimório Sombrio (Mv)' },
      { id: 'mercado_telhado', type: 'mercado_telhado_cena09', frame: 10, x: 168, y: 54, prompt: '[E] Subir ao Telhado do Mercado (Cap. 3)' },
    ],
  },

  // ===== BAIRRO RESIDENCIAL NORTE (CASA DO LIMA, DELEGACIA & CERCO AO TEMPLO-PIRÂMIDE) =====
  ep2_bairro_norte: {
    id: 'ep2_bairro_norte',
    tileSize: 26,
    title: 'Cap. 3 — Bairro Norte (Cerco ao Templo)',
    customBgKey: 'bg_ep2_rua_residencial',
    tint: 0xbfb4a6,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'WWWRRRWWpp==ppWWWRRRWWpW',
      'WWwWWwWWpp==ppWWwWWwWWpW',
      'WWwWWwWWpp==ppWWwWWwWWpW',
      'WWwWWwWWpp==ppWWwWWwWWpW',
      'WWWDDWWWpp==ppWWWDDWWWpW',
      'Wppppppppp==pppppppppppW',
      'Wsssssssss==sssssssssssW',
      'Wsssssssss==sssssssssssW',
      'Wsssssssss==sssssssssssW',
      'Wppppppppp==pppppppppppW',
      'WWWWWWWWWEEEEWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 22, text: '^ TEMPLO-PIRÂMIDE (ÁTRIO)' },
      { x: 68, y: 94, text: 'CASA DO LIMA (SEC. 1)' },
      { x: 308, y: 94, text: 'DELEGACIA (SEC. 6)' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_prefeitura_saguao', targetX: 192, targetY: 164, targetFacing: 'up', label: 'Templo-Pirâmide — Átrio' },
      { x: 140, y: 184, w: 76, h: 24, dir: 'down', targetMap: 'ep2_praca_central', targetX: 184, targetY: 42, targetFacing: 'down', label: 'Praça do Caos' },
      { x: 46, y: 102, w: 42, h: 24, dir: 'up', targetMap: 'ep2_casa_lima', targetX: 192, targetY: 166, targetFacing: 'up', label: 'Casa da Variante do Lima' },
      { x: 286, y: 102, w: 48, h: 24, dir: 'up', targetMap: 'ep2_delegacia', targetX: 192, targetY: 166, targetFacing: 'up', label: 'Delegacia de Acrelândia (Missão Sec. 6)' },
    ],
    interactables: [
      { id: 'bairro_placa_lima', type: 'lore', frame: 6, x: 92, y: 122, prompt: '[E] Caixa de Correio', text: 'Caixa de correio: "Família Lima — Rua das Cinzas, 42". A porta da casa está entreaberta.' },
    ],
  },

  // ===== INTERIOR DA CASA DO LIMA (MISSÃO SECUNDÁRIA 1) =====
  ep2_casa_lima: {
    id: 'ep2_casa_lima',
    tileSize: 24,
    title: 'Missão Sec. 1 — Casa da Variante do Lima',
    customBgKey: 'bg_ep2_quarto_marcos',
    tint: 0x9ab0ca,
    grid: parseEp2([
      '########################',
      '########################',
      '########################',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#_________====_________#',
      '#_________====_________#',
      '#########EEEEEE#########',
    ]),
    signs: [{ x: 192, y: 26, text: 'QUARTO DO LIMA (VARIANTE)' }],
    entrances: [
      { x: 148, y: 184, w: 88, h: 24, dir: 'down', targetMap: 'ep2_bairro_norte', targetX: 68, targetY: 146, targetFacing: 'down', label: 'Sair para Bairro Norte' },
    ],
    interactables: [
      { id: 'casa_lima_caderno', type: 'side1_casa_lima_diario', frame: 7, x: 244, y: 112, prompt: '[E] Examinar Caderno Rasgado (Upgrade Lima)' },
    ],
  },

  // ===== HOSPITAL REGIONAL & FARMÁCIA (MISSÃO SECUNDÁRIA 2 + SAÍDA RODOVIÁRIA) =====
  ep2_hospital: {
    id: 'ep2_hospital',
    tileSize: 26,
    title: 'Missão Sec. 2 — Hospital Regional',
    customBgKey: 'bg_ep2_hospital',
    tint: 0xb6cce0,
    grid: parseEp2([
      'WWWWWWWWWWWWWWWWWWWWWWWW',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'E=____________________=E',
      'E=____________________=E',
      'E=____________________=E',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [
      { x: 84, y: 58, text: 'FARMÁCIA HOSPITALAR' },
      { x: 312, y: 102, text: 'RODOVIÁRIA (SEC. 7) >' },
    ],
    entrances: [
      { x: 0, y: 80, w: 24, h: 56, dir: 'left', targetMap: 'ep2_praca_central', targetX: 332, targetY: 96, targetFacing: 'left', label: 'Praça do Caos' },
      { x: 358, y: 80, w: 26, h: 56, dir: 'right', targetMap: 'ep2_estacao_onibus', targetX: 44, targetY: 108, targetFacing: 'right', label: 'Rodoviária / Estação (Missão Sec. 7)' },
    ],
    interactables: [
      { id: 'hospital_capacitor', type: 'side2_hospital_reward', frame: 3, x: 84, y: 80, prompt: '[E] Capacitor & Farmácia (+3 Poções + Upgrade Marya)' },
    ],
  },

  // ===== AVENIDA COMERCIAL SUL (MISSÃO SEC. 3 + ESCOLA OESTE + SUBESTAÇÃO LESTE) =====
  ep2_avenida_sul: {
    id: 'ep2_avenida_sul',
    tileSize: 26,
    title: 'Missão Sec. 3 — Avenida Sul (Sabotagem)',
    customBgKey: 'bg_ep2_avenida_bloqueada',
    customBgKeyCleared: 'bg_ep2_avenida_comercial',
    tint: 0xc2b29e,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'E=sssssss====sssssssss=E',
      'E=sssssss====sssssssss=E',
      'E=sssssss====sssssssss=E',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wpp..pppp====pppp..ppppW',
      'WppppppppppppppppppppppW',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [
      { x: 274, y: 44, text: 'TORRES DE TRANSMISSÃO' },
      { x: 64, y: 102, text: '< ESCOLA (SEC. 9)' },
      { x: 310, y: 102, text: 'SUBESTAÇÃO (SEC. 8) >' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_praca_central', targetX: 184, targetY: 162, targetFacing: 'up', label: 'Praça do Caos' },
      { x: 0, y: 80, w: 24, h: 56, dir: 'left', targetMap: 'ep2_escola_velha', targetX: 332, targetY: 108, targetFacing: 'left', label: 'Escola Abandonada (Missão Sec. 9)' },
      { x: 358, y: 80, w: 26, h: 56, dir: 'right', targetMap: 'ep2_subestacao', targetX: 44, targetY: 108, targetFacing: 'right', label: 'Subestação Elétrica (Missão Sec. 8)' },
    ],
    interactables: [
      { id: 'avenida_clara', type: 'side3_avenida_clara', frame: 5, x: 184, y: 146, prompt: '[E] Falar com Professora Clara (Sabotagem 55s)' },
    ],
  },

  // ===== CAPÍTULO 3: TEMPLO-PIRÂMIDE — ÁTRIO (2 ONDAS + ACESSO AOS 2 GERADORES & ANTECÂMARA) =====
  ep2_prefeitura_saguao: {
    id: 'ep2_prefeitura_saguao',
    tileSize: 26,
    title: 'Cap. 3 — Templo-Pirâmide: Átrio',
    customBgKey: 'bg_ep2_prefeitura',
    tint: 0xa898b0,
    grid: parseEp2([
      '########################',
      '########################',
      '########################',
      '#########EEEE###########',
      '#________====__________#',
      'E========____==========E',
      'E========____==========E',
      'E========____==========E',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#########EEEEEE#########',
    ]),
    signs: [
      { x: 192, y: 40, text: '^ ANTECÂMARA / TRONO' },
      { x: 74, y: 74, text: '< GERADOR OESTE' },
      { x: 310, y: 74, text: 'GERADOR LESTE >' },
    ],
    entrances: [
      { x: 156, y: 52, w: 72, h: 26, dir: 'up', targetMap: 'ep2_torre_forja', targetX: 192, targetY: 162, targetFacing: 'up', label: 'Antecâmara da Forja' },
      { x: 0, y: 80, w: 48, h: 56, dir: 'left', targetMap: 'ep2_prefeitura_galeria', targetX: 310, targetY: 120, targetFacing: 'left', label: 'Gerador da Forja Oeste' },
      { x: 336, y: 80, w: 48, h: 56, dir: 'right', targetMap: 'ep2_prefeitura_porao', targetX: 74, targetY: 120, targetFacing: 'right', label: 'Gerador da Forja Leste' },
      { x: 148, y: 184, w: 88, h: 24, dir: 'down', targetMap: 'ep2_bairro_norte', targetX: 184, targetY: 46, targetFacing: 'down', label: 'Bairro Norte' },
    ],
    interactables: [],
  },

  // ===== TEMPLO-PIRÂMIDE — ALA LESTE (GERADOR DA FORJA LESTE) =====
  ep2_prefeitura_porao: {
    id: 'ep2_prefeitura_porao',
    tileSize: 26,
    title: 'Templo-Pirâmide — Gerador Leste',
    customBgKey: 'bg_ep2_gerador_leste',
    tint: 0x9c828c,
    grid: parseEp2([
      '########################',
      '########################',
      '########################',
      '#______________________#',
      '#______________________#',
      'E=_____________________#',
      'E=_____________________#',
      'E=_____________________#',
      'E=_____________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '########################',
    ]),
    signs: [{ x: 258, y: 42, text: 'GERADOR DA FORJA LESTE' }],
    entrances: [
      { x: 0, y: 92, w: 48, h: 56, dir: 'left', targetMap: 'ep2_prefeitura_saguao', targetX: 312, targetY: 112, targetFacing: 'left', label: 'Átrio do Templo' },
    ],
    interactables: [
      { id: 'gerador_forja_leste', type: 'gerador_forja_leste', frame: 8, x: 258, y: 126, prompt: '[E] Destruir Gerador da Forja Leste' },
    ],
  },

  // ===== TEMPLO-PIRÂMIDE — ALA OESTE (GERADOR DA FORJA OESTE) =====
  ep2_prefeitura_galeria: {
    id: 'ep2_prefeitura_galeria',
    tileSize: 26,
    title: 'Templo-Pirâmide — Gerador Oeste',
    customBgKey: 'bg_ep2_gerador_oeste',
    tint: 0xa288a8,
    grid: parseEp2([
      '########################',
      '########################',
      '########################',
      '#______________________#',
      '#______________________#',
      '#_____________________=E',
      '#_____________________=E',
      '#_____________________=E',
      '#_____________________=E',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '########################',
    ]),
    signs: [{ x: 126, y: 42, text: 'GERADOR DA FORJA OESTE' }],
    entrances: [
      { x: 336, y: 92, w: 48, h: 56, dir: 'right', targetMap: 'ep2_prefeitura_saguao', targetX: 72, targetY: 112, targetFacing: 'right', label: 'Átrio do Templo' },
    ],
    interactables: [
      { id: 'gerador_forja_oeste', type: 'gerador_forja_oeste', frame: 8, x: 126, y: 126, prompt: '[E] Destruir Gerador da Forja Oeste' },
    ],
  },

  // ===== CAPÍTULO 3: TEMPLO-PIRÂMIDE — SALÃO DO TRONO (CHEFE MEDEIROS — 3 FASES) =====
  ep2_prefeitura_sala: {
    id: 'ep2_prefeitura_sala',
    tileSize: 26,
    title: 'Cap. 3 — Templo-Pirâmide (Salão do Trono)',
    customBgKey: 'bg_ep2_arena_final',
    tint: 0xb87c96,
    grid: parseEp2([
      '########################',
      '########################',
      '########################',
      '########################',
      '###__________________###',
      '###______====________###',
      '###______====________###',
      '###______====________###',
      '###______====________###',
      '###______====________###',
      '###______====________###',
      '###______====________###',
      '#########EEEEEE#########',
    ]),
    signs: [{ x: 192, y: 24, text: 'TRONO DE MEDEIROS' }],
    entrances: [
      { x: 148, y: 184, w: 88, h: 24, dir: 'down', targetMap: 'ep2_torre_forja', targetX: 192, targetY: 84, targetFacing: 'down', label: 'Voltar à Antecâmara da Forja' },
    ],
    interactables: [],
  },

  // ===== MISSÃO SECUNDÁRIA 5: ARENA DE ELITE (3 ONDAS CONSECUTIVAS) =====
  ep2_praca_guerra: {
    id: 'ep2_praca_guerra',
    tileSize: 30,
    title: 'Missão Sec. 5 — Arena de Elite (3 Ondas)',
    customBgKey: 'bg_ep2_praca_central',
    isWarZone: true,
    tint: 0xd87a7a,
    grid: parseEp2([
      'WWWWWWWWWXXXXWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'WppppppppppppppppppppppW',
      'W====ppppAAVVpppp====ppW',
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
      { id: 'arena_elite_bau', type: 'side5_arena_reward', frame: 3, x: 184, y: 134, prompt: '[E] Recompensa da Elite (Upgrade Jason & Andrey)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 6: DELEGACIA DE ACRELÂNDIA =====
  ep2_delegacia: {
    id: 'ep2_delegacia',
    tileSize: 24,
    title: 'Missão Sec. 6 — Delegacia de Acrelândia',
    customBgKey: 'bg_ep2_delegacia',
    tint: 0x9cb4d4,
    grid: parseEp2([
      '########################',
      '########################',
      '########################',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '#_________====_________#',
      '#_________====_________#',
      '#########EEEEEE#########',
    ]),
    signs: [{ x: 192, y: 24, text: 'DELEGACIA — ARSENAL' }],
    entrances: [
      { x: 148, y: 184, w: 88, h: 24, dir: 'down', targetMap: 'ep2_bairro_norte', targetX: 310, targetY: 146, targetFacing: 'down', label: 'Sair para Bairro Norte' },
    ],
    interactables: [
      { id: 'delegacia_arsenal', type: 'side6_delegacia_reward', frame: 3, x: 92, y: 74, prompt: '[E] Abrir Arsenal (+20 HP Máx. Todos + 2 Poções)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 7: RODOVIÁRIA / ESTAÇÃO DE ÔNIBUS =====
  ep2_estacao_onibus: {
    id: 'ep2_estacao_onibus',
    tileSize: 26,
    title: 'Missão Sec. 7 — Rodoviária de Acrelândia',
    customBgKey: 'bg_ep2_estacao_onibus',
    tint: 0xc2b8a8,
    grid: parseEp2([
      'WWWWWWWWWWWWWWWWWWWWWWWW',
      'WssssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'WppppppppppppppppppppppW',
      'E=pppppppppppppppppppppW',
      'E=pppppppppppppppppppppW',
      'E=pppppppppppppppppppppW',
      'WssssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'Wsssssssss====sssssssssW',
      'WWWWWWWWWWEEEEWWWWWWWWWW',
    ]),
    signs: [
      { x: 204, y: 22, text: 'PLATAFORMA DE REFUGIADOS' },
      { x: 192, y: 172, text: 'v SUBESTAÇÃO ELÉTRICA' },
    ],
    entrances: [
      { x: 0, y: 80, w: 24, h: 56, dir: 'left', targetMap: 'ep2_hospital', targetX: 332, targetY: 108, targetFacing: 'left', label: 'Hospital Regional' },
      { x: 148, y: 184, w: 88, h: 24, dir: 'down', targetMap: 'ep2_subestacao', targetX: 192, targetY: 42, targetFacing: 'down', label: 'Subestação Elétrica' },
    ],
    interactables: [
      { id: 'estacao_comboio', type: 'side7_estacao_reward', frame: 4, x: 236, y: 126, prompt: '[E] Suprimentos do Comboio (+VEL Todos +40% EN)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 8: SUBESTAÇÃO ELÉTRICA =====
  ep2_subestacao: {
    id: 'ep2_subestacao',
    tileSize: 24,
    title: 'Missão Sec. 8 — Subestação Elétrica',
    customBgKey: 'bg_ep2_subestacao',
    tint: 0x8cc8e6,
    grid: parseEp2([
      'WWWWWWWWWWEEEEWWWWWWWWWW',
      'WWWWWWWWWW====WWWWWWWWWW',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'E=_____________________W',
      'E=_____________________W',
      'E=_____________________W',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'W______________________W',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [
      { x: 192, y: 22, text: '^ RODOVIÁRIA (ANEL LESTE)' },
    ],
    entrances: [
      { x: 0, y: 80, w: 24, h: 56, dir: 'left', targetMap: 'ep2_avenida_sul', targetX: 332, targetY: 108, targetFacing: 'left', label: 'Avenida Sul' },
      { x: 148, y: 0, w: 88, h: 24, dir: 'up', targetMap: 'ep2_estacao_onibus', targetX: 192, targetY: 162, targetFacing: 'up', label: 'Rodoviária' },
    ],
    interactables: [
      { id: 'subestacao_console', type: 'side8_subestacao_reward', frame: 8, x: 192, y: 80, prompt: '[E] Console da Subestação (+4 ATQ Mv & Marya)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 9: ESCOLA ABANDONADA (ECOS DO SESC) =====
  ep2_escola_velha: {
    id: 'ep2_escola_velha',
    tileSize: 24,
    title: 'Missão Sec. 9 — Escola Abandonada',
    customBgKey: 'bg_ep2_escola_velha',
    tint: 0xb6a8cc,
    grid: parseEp2([
      '########################',
      '########################',
      '########################',
      '#______________________#',
      '#______________________#',
      'E=____________________=E',
      'E=____________________=E',
      'E=____________________=E',
      'E=____________________=E',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '########################',
    ]),
    signs: [
      { x: 234, y: 24, text: 'SALA 101 — ECOS DO SESC' },
      { x: 64, y: 158, text: '<< TÚNEIS DO MERCADO' },
    ],
    entrances: [
      { x: 354, y: 74, w: 30, h: 64, dir: 'right', targetMap: 'ep2_avenida_sul', targetX: 44, targetY: 108, targetFacing: 'right', label: 'Avenida Sul' },
      { x: 0, y: 74, w: 28, h: 64, dir: 'left', targetMap: 'ep2_esgoto_mercado', targetX: 332, targetY: 108, targetFacing: 'left', label: 'Túneis do Mercado' },
    ],
    interactables: [
      { id: 'escola_quadro', type: 'side9_escola_reward', frame: 7, x: 234, y: 92, prompt: '[E] Examinar Quadro Escolar (+3 ATQ Lima & Alves)' },
    ],
  },

  // ===== MISSÃO SECUNDÁRIA 10: TÚNEIS DE CONTRABANDO / ESGOTO =====
  ep2_esgoto_mercado: {
    id: 'ep2_esgoto_mercado',
    tileSize: 26,
    title: 'Missão Sec. 10 — Túneis de Contrabando',
    customBgKey: 'bg_ep2_esgoto_mercado',
    tint: 0x76949e,
    grid: parseEp2([
      '#########EEEE###########',
      '#________====__________#',
      '#______________________#',
      '#____VVVV____VVVV______#',
      '#____VVVV____VVVV______#',
      '#______________________#',
      '#_____________________=E',
      '#_____________________=E',
      '#_____________________=E',
      '#______________________#',
      '#______________________#',
      '#______________________#',
      '########################',
    ]),
    signs: [
      { x: 242, y: 120, text: 'ARMEIRO DA RESISTÊNCIA' },
      { x: 318, y: 158, text: 'ESCOLA >>' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_mercado', targetX: 184, targetY: 162, targetFacing: 'up', label: 'Mercado Negro' },
      { x: 354, y: 80, w: 30, h: 56, dir: 'right', targetMap: 'ep2_escola_velha', targetX: 44, targetY: 108, targetFacing: 'right', label: 'Escola Abandonada' },
    ],
    interactables: [
      { id: 'esgoto_armeiro', type: 'side10_esgoto_reward', frame: 4, x: 224, y: 150, prompt: '[E] Armeiro da Resistência (+3 ATQ Todos + Poções)' },
    ],
  },

  // ===== CAPÍTULO 3: ANTECÂMARA DA FORJA (GUARDIÃO SUPREMO ANTES DE MEDEIROS) =====
  ep2_torre_forja: {
    id: 'ep2_torre_forja',
    tileSize: 26,
    title: 'Cap. 3 — Antecâmara da Forja',
    customBgKey: 'bg_ep2_corredor_vulcanico',
    tint: 0xc2809a,
    grid: parseEp2([
      '########################',
      '########################',
      '#########EEEEEE#########',
      '#######__======__#######',
      '#######__======__#######',
      '#######__======__#######',
      '#######__======__#######',
      '#######__======__#######',
      '#######__======__#######',
      '#######__======__#######',
      '#######__======__#######',
      '#######__======__#######',
      '#########EEEEEE#########',
    ]),
    signs: [{ x: 192, y: 22, text: '^ SALÃO DO TRONO (MEDEIROS)' }],
    entrances: [
      { x: 148, y: 36, w: 88, h: 28, dir: 'up', targetMap: 'ep2_prefeitura_sala', targetX: 192, targetY: 164, targetFacing: 'up', label: 'Salão do Trono — Medeiros' },
      { x: 148, y: 184, w: 88, h: 24, dir: 'down', targetMap: 'ep2_prefeitura_saguao', targetX: 192, targetY: 98, targetFacing: 'down', label: 'Voltar ao Átrio do Templo' },
    ],
    interactables: [],
  },
};
