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
    tint: 0xc9b8e0,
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

  // ===== CAPÍTULO 1: ACRELÂNDIA — PRAÇA CENTRAL (HUB) =====
  ep2_praca_central: {
    id: 'ep2_praca_central',
    title: 'Acrelândia — Praça Central',
    tint: 0xaac4de,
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
      { x: 184, y: 30, text: '^ BAIRRO NORTE / PREFEITURA' },
      { x: 52, y: 74, text: '< MERCADO' },
      { x: 326, y: 74, text: 'HOSPITAL >' },
      { x: 184, y: 184, text: 'v AVENIDA SUL (TORRE)' },
      { x: 324, y: 136, text: 'IGREJA VELHA' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_bairro_norte', targetX: 184, targetY: 148, targetFacing: 'up', label: 'Bairro Norte & Prefeitura' },
      { x: 0, y: 76, w: 24, h: 56, dir: 'left', targetMap: 'ep2_mercado', targetX: 332, targetY: 100, targetFacing: 'left', label: 'Mercado Municipal' },
      { x: 360, y: 76, w: 24, h: 56, dir: 'right', targetMap: 'ep2_hospital', targetX: 44, targetY: 84, targetFacing: 'right', label: 'Hospital Regional' },
      { x: 140, y: 184, w: 76, h: 24, dir: 'down', targetMap: 'ep2_avenida_sul', targetX: 184, targetY: 42, targetFacing: 'down', label: 'Avenida Comercial Sul' },
      { x: 332, y: 142, w: 40, h: 34, dir: 'right', targetMap: 'ep2_igreja_abrigo', targetX: 184, targetY: 118, targetFacing: 'up', label: 'Igreja Velha (Abrigo)' },
    ],
    interactables: [
      { id: 'praca_poco', type: 'poco_entrada', frame: 9, x: 184, y: 138, prompt: '[E] Desenhar Corda (Lima) — Poço dos Desejos' },
      { id: 'civil_praca_1', type: 'civil', x: 104, y: 60, prompt: '[E] Libertar Civil (Seu Joaquim)', isJoaquim: true },
      { id: 'civil_praca_2', type: 'civil', x: 264, y: 60, prompt: '[E] Libertar Civil em Estase' },
      { id: 'civil_praca_3', type: 'civil', x: 104, y: 156, prompt: '[E] Libertar Civil em Estase' },
      { id: 'praca_cap3_trigger', type: 'cap3_trigger', frame: 10, x: 184, y: 78, prompt: '[E] Coreto — Iniciar Batalha Final (Cap. 3)' },
    ],
  },

  // ===== IGREJA VELHA (ABRIGO DOS CIVIS) =====
  ep2_igreja_abrigo: {
    id: 'ep2_igreja_abrigo',
    title: 'Acrelândia — Igreja Velha (Abrigo)',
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
    signs: [{ x: 192, y: 28, text: 'ABRIGO DOS SOBREVIVENTES' }],
    entrances: [
      { x: 140, y: 136, w: 76, h: 24, dir: 'down', targetMap: 'ep2_praca_central', targetX: 306, targetY: 158, targetFacing: 'left', label: 'Sair para Praça Central' },
    ],
    interactables: [
      { id: 'igreja_joaquim', type: 'heal_shelter', frame: 4, x: 192, y: 58, prompt: '[E] Falar com Seu Joaquim (Curar Esquadrão)' },
    ],
  },

  // ===== POÇO DOS DESEJOS (CAVERNA SUBTERRÂNEA — MISSÃO SECUNDÁRIA 1) =====
  ep2_poco_caverna: {
    id: 'ep2_poco_caverna',
    title: 'Poço dos Desejos — Caverna',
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
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_praca_central', targetX: 184, targetY: 162, targetFacing: 'down', label: 'Subir para a Praça' },
    ],
    interactables: [
      { id: 'poco_cristal_1', type: 'cristal_1', frame: 5, x: 192, y: 102, prompt: '[E] Examinar Inscrição & 1º Cristal' },
      { id: 'civil_poco_1', type: 'civil', x: 76, y: 80, prompt: '[E] Libertar Civil (Explorador)' },
      { id: 'civil_poco_2', type: 'civil', x: 300, y: 80, prompt: '[E] Libertar Civil (Explorador)' },
    ],
  },

  // ===== MERCADO MUNICIPAL (MISSÃO SECUNDÁRIA 2) =====
  ep2_mercado: {
    id: 'ep2_mercado',
    title: 'Acrelândia — Mercado Municipal',
    tint: 0xb8c0d4,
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
      'W______________________W',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [{ x: 184, y: 22, text: 'MERCADO MUNICIPAL' }],
    entrances: [
      { x: 358, y: 60, w: 26, h: 56, dir: 'right', targetMap: 'ep2_praca_central', targetX: 44, targetY: 100, targetFacing: 'right', label: 'Praça Central' },
    ],
    interactables: [
      { id: 'mercado_suprimentos', type: 'mercado_reward', frame: 3, x: 64, y: 144, prompt: '[E] Suprimentos (+3 Poções + Defesa Acerola)' },
      { id: 'civil_mercado_1', type: 'civil', x: 64, y: 42, prompt: '[E] Libertar Civil (Feirante)' },
      { id: 'civil_mercado_2', type: 'civil', x: 184, y: 42, prompt: '[E] Libertar Civil (Feirante)' },
      { id: 'civil_mercado_3', type: 'civil', x: 296, y: 152, prompt: '[E] Libertar Civil (Cliente)' },
    ],
  },

  // ===== BAIRRO RESIDENCIAL NORTE (CASA DE LIMA & ACESSO À PREFEITURA) =====
  ep2_bairro_norte: {
    id: 'ep2_bairro_norte',
    title: 'Acrelândia — Bairro Residencial Norte',
    tint: 0xaec2da,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'WWRRRRRWpp==ppWRRRRRWWpW',
      'WWwWWwWWpp==ppWWwWWwWWpW',
      'WWWDDWWWpp==ppWWWWWWWWpW',
      'Wppppppppp==pppppppppppW',
      'Wpp..ppppp==ppppp..ppppW',
      'Wppppppppp==pppppppppppW',
      'Wpp..ppppp==ppppp..ppppW',
      'Wppppppppp==pppppppppppW',
      'Wppppppppp==pppppppppppW',
      'WWWWWWWWWEEEEWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 22, text: '^ PREFEITURA MUNICIPAL' },
      { x: 68, y: 84, text: 'FAMÍLIA LIMA' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_prefeitura_saguao', targetX: 184, targetY: 118, targetFacing: 'up', label: 'Prefeitura Municipal' },
      { x: 140, y: 168, w: 76, h: 24, dir: 'down', targetMap: 'ep2_praca_central', targetX: 184, targetY: 44, targetFacing: 'down', label: 'Praça Central' },
      { x: 44, y: 60, w: 40, h: 26, dir: 'up', targetMap: 'ep2_casa_lima', targetX: 184, targetY: 112, targetFacing: 'up', label: 'Casa de Marcelo Lima' },
    ],
    interactables: [
      { id: 'bairro_placa_lima', type: 'lore', frame: 6, x: 112, y: 98, prompt: '[E] Caixa de Correio', text: 'Caixa de correio: "Família Lima — Rua das Cinzas, 42". A porta da casa está entreaberta.' },
    ],
  },

  // ===== INTERIOR DA CASA DE MARCELO LIMA (MISSÃO SECUNDÁRIA 3) =====
  ep2_casa_lima: {
    id: 'ep2_casa_lima',
    title: 'Bairro Norte — Casa da Família Lima',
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
    signs: [{ x: 192, y: 26, text: 'QUARTO DE LIMA (VARIANTE)' }],
    entrances: [
      { x: 140, y: 120, w: 76, h: 24, dir: 'down', targetMap: 'ep2_bairro_norte', targetX: 64, targetY: 102, targetFacing: 'down', label: 'Sair para Bairro Norte' },
    ],
    interactables: [
      { id: 'casa_lima_diario', type: 'lima_diario', frame: 7, x: 192, y: 52, prompt: '[E] Ler Diário da Variante de Lima' },
    ],
  },

  // ===== HOSPITAL REGIONAL & FARMÁCIA =====
  ep2_hospital: {
    id: 'ep2_hospital',
    title: 'Acrelândia — Hospital Regional',
    tint: 0xb6cce0,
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
    signs: [
      { x: 184, y: 22, text: 'HOSPITAL REGIONAL' },
    ],
    entrances: [
      { x: 0, y: 46, w: 24, h: 56, dir: 'left', targetMap: 'ep2_praca_central', targetX: 332, targetY: 100, targetFacing: 'left', label: 'Praça Central' },
    ],
    interactables: [
      { id: 'hospital_farmacia', type: 'hospital_potions', frame: 3, x: 184, y: 64, prompt: '[E] Farmácia & Gerador (+3 Poções + Upgrade Marya)' },
      { id: 'civil_hosp_1', type: 'civil', x: 96, y: 114, prompt: '[E] Libertar Civil (Médico)' },
      { id: 'civil_hosp_2', type: 'civil', x: 284, y: 114, prompt: '[E] Libertar Civil (Enfermeira)' },
    ],
  },

  // ===== AVENIDA COMERCIAL SUL (3º CRISTAL + 4º DOCUMENTO) =====
  ep2_avenida_sul: {
    id: 'ep2_avenida_sul',
    title: 'Acrelândia — Avenida Comercial Sul',
    tint: 0xaabed6,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wpppppppp====ppppppppppW',
      'Wssssssss====ssssssssssW',
      'Wssssssss====ssssssssssW',
      'Wpppppppp====ppppppppppW',
      'Wpp..pppp====pppp..ppppW',
      'WppppppppppppppppppppppW',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [{ x: 184, y: 132, text: 'PRAÇA DA TORRE' }],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_praca_central', targetX: 184, targetY: 162, targetFacing: 'up', label: 'Praça Central' },
    ],
    interactables: [
      { id: 'avenida_professora', type: 'professora_quest', frame: 5, x: 184, y: 100, prompt: '[E] Falar com Professora Clara (3º Cristal + Doc. 4)' },
    ],
  },

  // ===== CAPÍTULO 2: PREFEITURA MUNICIPAL — SAGUÃO =====
  ep2_prefeitura_saguao: {
    id: 'ep2_prefeitura_saguao',
    title: 'Cap. 2 — Prefeitura: Saguão',
    tint: 0xbcc4dc,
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
      { x: 184, y: 22, text: '^ SALA DO PREFEITO' },
      { x: 52, y: 58, text: '< GALERIA' },
      { x: 326, y: 58, text: 'PORÃO (CELA) >' },
    ],
    entrances: [
      { x: 140, y: 0, w: 76, h: 24, dir: 'up', targetMap: 'ep2_prefeitura_sala', targetX: 184, targetY: 118, targetFacing: 'up', label: 'Sala do Prefeito' },
      { x: 0, y: 46, w: 24, h: 56, dir: 'left', targetMap: 'ep2_prefeitura_galeria', targetX: 332, targetY: 74, targetFacing: 'left', label: 'Galeria Oeste' },
      { x: 358, y: 46, w: 26, h: 56, dir: 'right', targetMap: 'ep2_prefeitura_porao', targetX: 44, targetY: 74, targetFacing: 'right', label: 'Subsolo / Porão' },
      { x: 140, y: 136, w: 76, h: 24, dir: 'down', targetMap: 'ep2_bairro_norte', targetX: 184, targetY: 44, targetFacing: 'down', label: 'Bairro Norte' },
    ],
    interactables: [
      { id: 'civil_pref_1', type: 'civil', x: 76, y: 36, prompt: '[E] Libertar Civil (Funcionário)' },
      { id: 'civil_pref_2', type: 'civil', x: 296, y: 36, prompt: '[E] Libertar Civil (Funcionária)' },
      { id: 'civil_pref_3', type: 'civil', x: 76, y: 124, prompt: '[E] Libertar Civil (Arquivista)' },
      { id: 'civil_pref_4', type: 'civil', x: 296, y: 124, prompt: '[E] Libertar Civil (Segurança)' },
    ],
  },

  // ===== PREFEITURA — SUBSOLO / CELA DE BOLETO =====
  ep2_prefeitura_porao: {
    id: 'ep2_prefeitura_porao',
    title: 'Cap. 2 — Prefeitura: Porão',
    tint: 0x868ea8,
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
    signs: [{ x: 236, y: 28, text: 'CELA ENERGÉTICA' }],
    entrances: [
      { x: 0, y: 46, w: 24, h: 56, dir: 'left', targetMap: 'ep2_prefeitura_saguao', targetX: 332, targetY: 74, targetFacing: 'left', label: 'Saguão da Prefeitura' },
    ],
    interactables: [
      { id: 'porao_painel_andrey', type: 'boleto_panel_andrey', frame: 8, x: 176, y: 46, prompt: '[E] Hackear Painel (Andrey [6])' },
      { id: 'porao_carga_marya', type: 'boleto_charge_marya', frame: 5, x: 176, y: 106, prompt: '[E] Absorver Carga Elétrica (Marya [4])' },
      { id: 'porao_boleto_cela', type: 'boleto_rescue', frame: 4, x: 224, y: 76, prompt: '[E] Falar com o Prisioneiro (Boleto)' },
    ],
  },

  // ===== PREFEITURA — GALERIA OESTE (MISSÃO SECUNDÁRIA 6 — 2º CRISTAL) =====
  ep2_prefeitura_galeria: {
    id: 'ep2_prefeitura_galeria',
    title: 'Cap. 2 — Galeria Oeste',
    tint: 0xa49ec8,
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
    signs: [{ x: 84, y: 34, text: 'RETRATO ANTIGO' }],
    entrances: [
      { x: 354, y: 46, w: 30, h: 56, dir: 'right', targetMap: 'ep2_prefeitura_saguao', targetX: 44, targetY: 74, targetFacing: 'right', label: 'Saguão da Prefeitura' },
    ],
    interactables: [
      { id: 'galeria_simbolo', type: 'galeria_cristal2', frame: 5, x: 64, y: 74, prompt: '[E] Tocar Símbolo Oculto (2º Cristal)' },
      { id: 'galeria_papel_codigo', type: 'papel_codigo_cofre', frame: 7, x: 184, y: 44, prompt: '[E] Pegar Papel Amassado (Código do Cofre)' },
    ],
  },

  // ===== PREFEITURA — SALA DO PREFEITO (MINI-CHEFE + COFRE 13-7-1) =====
  ep2_prefeitura_sala: {
    id: 'ep2_prefeitura_sala',
    title: 'Cap. 2 — Sala do Prefeito',
    tint: 0xb298c8,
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
    signs: [{ x: 184, y: 20, text: 'COFRE DO PREFEITO' }],
    entrances: [
      { x: 140, y: 136, w: 76, h: 24, dir: 'down', targetMap: 'ep2_prefeitura_saguao', targetX: 184, targetY: 44, targetFacing: 'down', label: 'Saguão da Prefeitura' },
    ],
    interactables: [
      { id: 'prefeito_cofre', type: 'cofre_prefeito', frame: 7, x: 184, y: 42, prompt: '[E] Examinar Cofre do Prefeito' },
      { id: 'civil_sala_1', type: 'civil', x: 60, y: 44, prompt: '[E] Libertar Civil (Secretária)' },
      { id: 'civil_sala_2', type: 'civil', x: 312, y: 44, prompt: '[E] Libertar Civil (Assessor)' },
      { id: 'civil_sala_3', type: 'civil', x: 60, y: 112, prompt: '[E] Libertar Civil (Vereador)' },
      { id: 'civil_sala_4', type: 'civil', x: 312, y: 112, prompt: '[E] Libertar Civil (Vereadora)' },
    ],
  },

  // ===== CAPÍTULO 3: PRAÇA CENTRAL — ZONA DE GUERRA (GENERAL VEX) =====
  ep2_praca_guerra: {
    id: 'ep2_praca_guerra',
    title: 'Cap. 3 — Praça Central (Zona de Guerra)',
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
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 18, text: 'FENDA DO SESC' },
      { x: 184, y: 80, text: 'CORETO — ESCUDO' },
    ],
    entrances: [],
    interactables: [
      { id: 'guerra_coreto', type: 'ativar_escudo', frame: 5, x: 184, y: 128, prompt: '[E] Instalar 3 Cristais & Ativar Escudo!' },
      { id: 'civil_guerra_1', type: 'civil', x: 60, y: 48, prompt: '[E] Libertar Civil em Estase' },
      { id: 'civil_guerra_2', type: 'civil', x: 320, y: 48, prompt: '[E] Libertar Civil em Estase' },
      { id: 'civil_guerra_3', type: 'civil', x: 60, y: 164, prompt: '[E] Libertar Civil em Estase' },
      { id: 'civil_guerra_4', type: 'civil', x: 320, y: 164, prompt: '[E] Libertar Civil em Estase' },
      { id: 'civil_guerra_5', type: 'civil', x: 120, y: 104, prompt: '[E] Libertar Civil em Estase' },
      { id: 'civil_guerra_6', type: 'civil', x: 256, y: 104, prompt: '[E] Libertar Civil em Estase' },
      { id: 'civil_guerra_7', type: 'civil', x: 184, y: 176, prompt: '[E] Libertar Civil em Estase' },
    ],
  },
};
