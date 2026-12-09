/**
 * Mapas Top-Down 16x16 do EPISÓDIO 2 — ACRELÂNDIA: A CIDADE PARADA NO TEMPO.
 * Inclui:
 * - Prólogo: Pátio do Sesc em Ruínas + Entrada Principal do Colégio Sesc (Portaria & Fenda)
 * - Mundo Semi-Aberto de Acrelândia (Expandido):
 *   Praça Central, Igreja Velha (Abrigo), Poço dos Desejos, Mercado Municipal,
 *   Bairro Residencial Norte, Casa de Marcelo Lima, Hospital Regional,
 *   Estação Ferroviária, Avenida Comercial Sul,
 *   Prefeitura (Saguão, Porão/Cela de Boleto, Galeria Oeste, Sala do Prefeito),
 *   Praça Central — Zona de Guerra (Capítulo 3).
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
  'D': 10, // Porta
  'm': 11, // Tapete / Piso interno
  'B': 14, // Banco / Mesa (sólido)
  'X': 15, // Fenda dimensional
  '#': 17, // Parede interna (sólido)
  '_': 20, // Mármore / Piso claro
  '=': 21, // Tapete vermelho / Faixa
  'A': 22, // Pedestal / Coreto / Altar (sólido)
  'E': 25, // Saída / Transição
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
  // ===== PRÓLOGO: SESC EM RUÍNAS & ENTRADA DO COLÉGIO SESC =====
  ep2_sesc_patio: {
    id: 'ep2_sesc_patio',
    title: 'Prólogo — Sesc: Pátio em Ruínas',
    tint: 0xc9b8e0,
    grid: parseEp2([
      'WWWWWWWWWWEEWWWWWWWWWWWW',
      'Wsssssssss==sssssssssssW',
      'WssBssssss==ssssssBssssW',
      'Wsssssssss==sssssssssssW',
      'WsssspppppppppppppsssssW',
      'Wssssp...sssss...psssssW',
      'Wssssp...s...s...psssssW',
      'Wssssp...sssss...psssssW',
      'WsssspppppppppppppsssssW',
      'WssBssssssssssssssBssssW',
      'WssssssssssssssssssssssW',
      'WbbbbssssssssssssssbbbbW',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [
      { x: 176, y: 20, text: 'ENTRADA DO COLÉGIO SESC ^' },
    ],
    entrances: [
      {
        x: 156, y: 0, w: 40, h: 20,
        targetMap: 'ep2_sesc_entrada', targetX: 192, targetY: 184, targetFacing: 'up',
        label: 'Entrada do Colégio Sesc',
      },
    ],
    interactables: [
      { id: 'sesc_patio_placa', type: 'lore', frame: 6, x: 112, y: 92, prompt: '[E] Marcas da Incursão', text: 'O chão do pátio ainda está marcado pelas chamas da Primeira Incursão.' },
    ],
  },

  ep2_sesc_entrada: {
    id: 'ep2_sesc_entrada',
    title: 'Prólogo — Entrada do Colégio Sesc',
    tint: 0xd4c8ea,
    grid: parseEp2([
      'WWWWWWWWWXXXXWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'Wpp..pppp====pppp..ppppW',
      'Wpp..pppp====pppp..ppppW',
      'WWWWWWpp======ppWWWWWWWW',
      'W#____pp==VV==pp____w#WW',
      'W#_B__pp==VV==pp__B_w#WW',
      'W#____pp======pp____w#WW',
      'WWWWWWpp======ppWWWWWWWW',
      'Wssssssss====ssssssssssW',
      'Wssbbssss====ssssbbssssW',
      'Wssssssss====ssssssssssW',
      'WWWWWWWWWEEEEWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 66, text: 'COLÉGIO SESC — PORTARIA' },
      { x: 184, y: 18, text: 'PORTÃO NORTE / FENDA' },
    ],
    entrances: [
      {
        x: 140, y: 188, w: 72, h: 20,
        targetMap: 'ep2_sesc_patio', targetX: 176, targetY: 36, targetFacing: 'down',
        label: 'Pátio do Sesc',
      },
    ],
    interactables: [
      { id: 'sesc_catraca', type: 'lore', frame: 8, x: 120, y: 108, prompt: '[E] Catracas do Colégio', text: 'Catracas eletrônicas do Colégio Sesc. O visor pisca: "AULA SUSPENSA — ANOMALIA".' },
      { id: 'sesc_guarita', type: 'lore', frame: 6, x: 256, y: 108, prompt: '[E] Guarita / Secretaria', text: 'Quadro de avisos do Colégio Sesc: "Feira de Ciências adiada. Fiquem em segurança."' },
      { id: 'sesc_fenda_portal', type: 'prologo_portal', frame: 10, x: 176, y: 28, prompt: '[E] Falar com Andrey & Abrir Fenda' },
    ],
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
      'E====ppppAAAApppp====ppE',
      'E====ppppAVVApppp====ppE',
      'WppppppppAAAAppppppppppW',
      'WppppppppppppppppppppppW',
      'Wpp..pppp====pppp..ppDDW',
      'Wpp..pppp====pppp..ppppW',
      'Wpppppppp====ppppppppppW',
      'WWWWWWWWWEEEEWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 18, text: '^ BAIRRO NORTE / PREFEITURA' },
      { x: 46, y: 78, text: '< MERCADO' },
      { x: 332, y: 78, text: 'HOSPITAL / ESTAÇÃO >' },
      { x: 184, y: 188, text: 'v AVENIDA COMERCIAL SUL' },
      { x: 330, y: 146, text: 'IGREJA VELHA' },
    ],
    entrances: [
      { x: 144, y: 0, w: 68, h: 18, targetMap: 'ep2_bairro_norte', targetX: 184, targetY: 176, targetFacing: 'up', label: 'Bairro Norte & Prefeitura' },
      { x: 0, y: 76, w: 18, h: 40, targetMap: 'ep2_mercado', targetX: 344, targetY: 104, targetFacing: 'left', label: 'Mercado Municipal' },
      { x: 366, y: 76, w: 18, h: 40, targetMap: 'ep2_hospital', targetX: 32, targetY: 104, targetFacing: 'right', label: 'Hospital & Estação' },
      { x: 144, y: 190, w: 68, h: 18, targetMap: 'ep2_avenida_sul', targetX: 184, targetY: 32, targetFacing: 'down', label: 'Avenida Comercial Sul' },
      { x: 330, y: 144, w: 36, h: 24, targetMap: 'ep2_igreja_abrigo', targetX: 184, targetY: 176, targetFacing: 'up', label: 'Igreja Velha (Abrigo)' },
    ],
    interactables: [
      { id: 'praca_poco', type: 'poco_entrada', frame: 9, x: 184, y: 136, prompt: '[E] Descer no Poço dos Desejos' },
      { id: 'civil_praca_1', type: 'civil', x: 104, y: 60, prompt: '[E] Pulso Libertador (Dona Marta)', isMarta: true },
      { id: 'civil_praca_2', type: 'civil', x: 264, y: 60, prompt: '[E] Pulso Libertador (Civil)' },
      { id: 'civil_praca_3', type: 'civil', x: 104, y: 156, prompt: '[E] Pulso Libertador (Civil)' },
      { id: 'praca_cap3_trigger', type: 'cap3_trigger', frame: 10, x: 184, y: 74, prompt: '[E] Coreto — Iniciar Batalha Final (Cap. 3)' },
    ],
  },

  // ===== IGREJA VELHA (ABRIGO DOS CIVIS) =====
  ep2_igreja_abrigo: {
    id: 'ep2_igreja_abrigo',
    title: 'Acrelândia — Igreja Velha (Abrigo)',
    tint: 0xdccaa8,
    grid: parseEp2([
      '                        ',
      ' ###################### ',
      ' #________AAAA________# ',
      ' #_________==_________# ',
      ' #__BB_____==_____BB__# ',
      ' #_________==_________# ',
      ' #__BB_____==_____BB__# ',
      ' #_________==_________# ',
      ' #____________________# ',
      ' ##########EE########## ',
      '                        ',
    ]),
    signs: [{ x: 192, y: 30, text: 'ABRIGO DOS SOBREVIVENTES' }],
    entrances: [
      { x: 156, y: 140, w: 48, h: 24, targetMap: 'ep2_praca_central', targetX: 316, targetY: 162, targetFacing: 'left', label: 'Praça Central' },
    ],
    interactables: [
      { id: 'igreja_marta', type: 'heal_shelter', frame: 4, x: 192, y: 66, prompt: '[E] Falar com Dona Marta (Curar Grupo)' },
    ],
  },

  // ===== POÇO DOS DESEJOS (CAVERNA SUBTERRÂNEA — MISSÃO SECUNDÁRIA 1) =====
  ep2_poco_caverna: {
    id: 'ep2_poco_caverna',
    title: 'Poço dos Desejos — Caverna',
    tint: 0x7aa4d6,
    grid: parseEp2([
      '                        ',
      ' #########EEEE######### ',
      ' #VVVV____====____VVVV# ',
      ' #VV________________VV# ',
      ' #______VVVVVVVV______# ',
      ' #______V______V______# ',
      ' #______V__AA__V______# ',
      ' #______V______V______# ',
      ' #VV________________VV# ',
      ' ###################### ',
      '                        ',
    ]),
    signs: [{ x: 192, y: 122, text: 'INSCRIÇÃO ANTIGA' }],
    entrances: [
      { x: 156, y: 16, w: 68, h: 20, targetMap: 'ep2_praca_central', targetX: 184, targetY: 156, targetFacing: 'down', label: 'Subir para a Praça' },
    ],
    interactables: [
      { id: 'poco_cristal_1', type: 'cristal_1', frame: 5, x: 192, y: 112, prompt: '[E] Examinar Inscrição & 1º Cristal' },
      { id: 'civil_poco_1', type: 'civil', x: 76, y: 80, prompt: '[E] Pulso Libertador (Explorador)' },
      { id: 'civil_poco_2', type: 'civil', x: 300, y: 80, prompt: '[E] Pulso Libertador (Explorador)' },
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
      'W__BBB____BBB____BBB___W',
      'W______________________W',
      'W__BBB____BBB____BBB___W',
      'W_____________________=E',
      'W_____________________=E',
      'W__BBB____BBB____BBB___W',
      'W______________________W',
      'W__BBB___________BBB___W',
      'W______________________W',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [{ x: 184, y: 20, text: 'MERCADO MUNICIPAL' }],
    entrances: [
      { x: 364, y: 76, w: 20, h: 40, targetMap: 'ep2_praca_central', targetX: 30, targetY: 100, targetFacing: 'right', label: 'Praça Central' },
    ],
    interactables: [
      { id: 'mercado_suprimentos', type: 'mercado_reward', frame: 3, x: 64, y: 144, prompt: '[E] Caixa de Suprimentos (3 Poções + Blindagem)' },
      { id: 'civil_mercado_1', type: 'civil', x: 64, y: 36, prompt: '[E] Pulso Libertador (Feirante)' },
      { id: 'civil_mercado_2', type: 'civil', x: 184, y: 36, prompt: '[E] Pulso Libertador (Feirante)' },
      { id: 'civil_mercado_3', type: 'civil', x: 296, y: 152, prompt: '[E] Pulso Libertador (Cliente)' },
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
      { x: 184, y: 18, text: '^ PREFEITURA MUNICIPAL' },
      { x: 64, y: 84, text: 'FAMÍLIA LIMA' },
    ],
    entrances: [
      { x: 144, y: 0, w: 68, h: 18, targetMap: 'ep2_prefeitura_saguao', targetX: 184, targetY: 176, targetFacing: 'up', label: 'Prefeitura Municipal' },
      { x: 144, y: 174, w: 68, h: 18, targetMap: 'ep2_praca_central', targetX: 184, targetY: 32, targetFacing: 'down', label: 'Praça Central' },
      { x: 44, y: 60, w: 36, h: 24, targetMap: 'ep2_casa_lima', targetX: 184, targetY: 144, targetFacing: 'up', label: 'Casa de Marcelo Lima' },
    ],
    interactables: [
      { id: 'civil_bairro_1', type: 'civil', x: 292, y: 112, prompt: '[E] Pulso Libertador (Vizinho)' },
      { id: 'civil_bairro_2', type: 'civil', x: 84, y: 136, prompt: '[E] Pulso Libertador (Vizinha)' },
    ],
  },

  // ===== INTERIOR DA CASA DE MARCELO LIMA (MISSÃO SECUNDÁRIA 3) =====
  ep2_casa_lima: {
    id: 'ep2_casa_lima',
    title: 'Bairro Norte — Casa da Família Lima',
    tint: 0x9ab0ca,
    grid: parseEp2([
      '                        ',
      ' ###################### ',
      ' #__BB____________BB__# ',
      ' #____________________# ',
      ' #____BB________BB____# ',
      ' #____________________# ',
      ' #_________==_________# ',
      ' #_________==_________# ',
      ' ##########EE########## ',
      '                        ',
    ]),
    signs: [{ x: 192, y: 30, text: 'QUARTO DE LIMA (VARIANTE)' }],
    entrances: [
      { x: 156, y: 124, w: 56, h: 24, targetMap: 'ep2_bairro_norte', targetX: 64, targetY: 96, targetFacing: 'down', label: 'Sair para Bairro Norte' },
    ],
    interactables: [
      { id: 'casa_lima_diario', type: 'lima_diario', frame: 7, x: 192, y: 54, prompt: '[E] Ler Diário da Variante de Lima' },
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
      'W__BB____AAAA____BB____W',
      'W______________________W',
      'E=____________________=E',
      'E=____________________=E',
      'W______________________W',
      'W__BB____________BB____W',
      'W______________________W',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [
      { x: 184, y: 20, text: 'HOSPITAL & FARMÁCIA' },
      { x: 326, y: 56, text: 'ESTAÇÃO >' },
    ],
    entrances: [
      { x: 0, y: 60, w: 18, h: 40, targetMap: 'ep2_praca_central', targetX: 344, targetY: 100, targetFacing: 'left', label: 'Praça Central' },
      { x: 364, y: 60, w: 20, h: 40, targetMap: 'ep2_estacao', targetX: 32, targetY: 88, targetFacing: 'right', label: 'Estação Ferroviária' },
    ],
    interactables: [
      { id: 'hospital_farmacia', type: 'hospital_potions', frame: 3, x: 184, y: 64, prompt: '[E] Farmácia Comunitária (3 Poções)' },
      { id: 'civil_hosp_1', type: 'civil', x: 84, y: 112, prompt: '[E] Pulso Libertador (Médico)' },
      { id: 'civil_hosp_2', type: 'civil', x: 284, y: 112, prompt: '[E] Pulso Libertador (Enfermeira)' },
    ],
  },

  // ===== ESTAÇÃO FERROVIÁRIA ABANDONADA (MINI-CHEFE ARCONTE DE FERRO) =====
  ep2_estacao: {
    id: 'ep2_estacao',
    title: 'Acrelândia — Estação Ferroviária',
    tint: 0x9aa4b8,
    grid: parseEp2([
      'WWWWWWWWWWWWWWWWWWWWWWWW',
      'WssssssssssssssssssssssW',
      'W======================W',
      'WssssssssssssssssssssssW',
      'E=sssssssssssssssssssssW',
      'E=sssssssssssssssssssssW',
      'WssssssssssssssssssssssW',
      'W======================W',
      'WssssssssssssssssssssssW',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [{ x: 184, y: 20, text: 'POSTO AVANÇADO DOS BOTS' }],
    entrances: [
      { x: 0, y: 60, w: 18, h: 40, targetMap: 'ep2_hospital', targetX: 344, targetY: 84, targetFacing: 'left', label: 'Hospital Regional' },
    ],
    interactables: [],
  },

  // ===== AVENIDA COMERCIAL SUL (EXPANSÃO DA CIDADE — 3º CRISTAL + 4º DOCUMENTO) =====
  ep2_avenida_sul: {
    id: 'ep2_avenida_sul',
    title: 'Acrelândia — Avenida Comercial Sul',
    tint: 0xaabed6,
    grid: parseEp2([
      'WWWWWWWWWEEEEWWWWWWWWWWW',
      'Wpppppppp====ppppppppppW',
      'WppBBpppp====ppppBBppppW',
      'Wpppppppp====ppppppppppW',
      'Wssssssss====ssssssssssW',
      'Wssssssss====ssssssssssW',
      'Wpppppppp====ppppppppppW',
      'Wpp..ppppAAAApppp..ppppW',
      'WppppppppppppppppppppppW',
      'WWWWWWWWWWWWWWWWWWWWWWWW',
    ]),
    signs: [{ x: 184, y: 136, text: 'PRAÇA DA TORRE' }],
    entrances: [
      { x: 144, y: 0, w: 68, h: 18, targetMap: 'ep2_praca_central', targetX: 184, targetY: 174, targetFacing: 'up', label: 'Praça Central' },
    ],
    interactables: [
      { id: 'avenida_professora', type: 'professora_quest', frame: 5, x: 184, y: 100, prompt: '[E] Falar com Professora Clara (3º Cristal)' },
      { id: 'civil_sul_1', type: 'civil', x: 76, y: 80, prompt: '[E] Pulso Libertador (Jornaleiro)' },
      { id: 'civil_sul_2', type: 'civil', x: 300, y: 80, prompt: '[E] Pulso Libertador (Frentista)' },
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
      '#__BB____====____BB____#',
      '#________====__________#',
      'E========____==========E',
      'E========____==========E',
      '#________====__________#',
      '#__BB____====____BB____#',
      '#________====__________#',
      '#########EEEE###########',
    ]),
    signs: [
      { x: 176, y: 18, text: '^ SALA DO PREFEITO' },
      { x: 46, y: 66, text: '< GALERIA' },
      { x: 332, y: 66, text: 'PORÃO (CELA) >' },
    ],
    entrances: [
      { x: 140, y: 0, w: 68, h: 18, targetMap: 'ep2_prefeitura_sala', targetX: 184, targetY: 136, targetFacing: 'up', label: 'Sala do Prefeito' },
      { x: 0, y: 60, w: 18, h: 40, targetMap: 'ep2_prefeitura_galeria', targetX: 344, targetY: 84, targetFacing: 'left', label: 'Galeria Oeste' },
      { x: 364, y: 60, w: 20, h: 40, targetMap: 'ep2_prefeitura_porao', targetX: 32, targetY: 84, targetFacing: 'right', label: 'Subsolo / Porão' },
      { x: 140, y: 144, w: 68, h: 20, targetMap: 'ep2_bairro_norte', targetX: 184, targetY: 32, targetFacing: 'down', label: 'Bairro Norte' },
    ],
    interactables: [
      { id: 'civil_pref_1', type: 'civil', x: 76, y: 36, prompt: '[E] Pulso Libertador (Funcionário)' },
      { id: 'civil_pref_2', type: 'civil', x: 296, y: 36, prompt: '[E] Pulso Libertador (Funcionária)' },
      { id: 'civil_pref_3', type: 'civil', x: 76, y: 124, prompt: '[E] Pulso Libertador (Arquivista)' },
      { id: 'civil_pref_4', type: 'civil', x: 296, y: 124, prompt: '[E] Pulso Libertador (Segurança)' },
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
      '#____________#####_____#',
      '#____________#VVV#_____#',
      'E=___________DVVD______#',
      'E=___________#VVV#_____#',
      '#____________#####_____#',
      '#______________________#',
      '########################',
    ]),
    signs: [{ x: 244, y: 30, text: 'CELA ENERGÉTICA' }],
    entrances: [
      { x: 0, y: 60, w: 18, h: 40, targetMap: 'ep2_prefeitura_saguao', targetX: 344, targetY: 84, targetFacing: 'left', label: 'Saguão da Prefeitura' },
    ],
    interactables: [
      { id: 'porao_boleto_cela', type: 'boleto_rescue', frame: 8, x: 212, y: 76, prompt: '[E] Desativar Cela & Libertar Boleto' },
    ],
  },

  // ===== PREFEITURA — GALERIA OESTE (MISSÃO SECUNDÁRIA 6 — 2º CRISTAL) =====
  ep2_prefeitura_galeria: {
    id: 'ep2_prefeitura_galeria',
    title: 'Cap. 2 — Galeria Oeste',
    tint: 0xa49ec8,
    grid: parseEp2([
      '########################',
      '#__VV____VV____VV______#',
      '#______________________#',
      '#__AA__________________#',
      '#____________________=E#',
      '#____________________=E#',
      '#______________________#',
      '#__VV____VV____VV______#',
      '########################',
    ]),
    signs: [{ x: 84, y: 36, text: 'RETRATO ANTIGO' }],
    entrances: [
      { x: 356, y: 60, w: 28, h: 40, targetMap: 'ep2_prefeitura_saguao', targetX: 32, targetY: 84, targetFacing: 'right', label: 'Saguão da Prefeitura' },
    ],
    interactables: [
      { id: 'galeria_simbolo', type: 'galeria_cristal2', frame: 5, x: 64, y: 76, prompt: '[E] Tocar Símbolo Oculto (2º Cristal)' },
    ],
  },

  // ===== PREFEITURA — SALA DO PREFEITO (MINI-CHEFE + COFRE 13-7-1) =====
  ep2_prefeitura_sala: {
    id: 'ep2_prefeitura_sala',
    title: 'Cap. 2 — Sala do Prefeito',
    tint: 0xb298c8,
    grid: parseEp2([
      '########################',
      '#________AAAA__________#',
      '#________====__________#',
      '#________====__________#',
      '#__BB____====____BB____#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#________====__________#',
      '#########EEEE###########',
    ]),
    signs: [{ x: 184, y: 20, text: 'COFRE DO PREFEITO (13-7-1)' }],
    entrances: [
      { x: 140, y: 144, w: 68, h: 20, targetMap: 'ep2_prefeitura_saguao', targetX: 176, targetY: 32, targetFacing: 'down', label: 'Saguão da Prefeitura' },
    ],
    interactables: [
      { id: 'prefeito_cofre', type: 'cofre_prefeito', frame: 7, x: 184, y: 40, prompt: '[E] Abrir Cofre do Prefeito (13-7-1)' },
      { id: 'civil_sala_1', type: 'civil', x: 60, y: 40, prompt: '[E] Pulso Libertador (Secretária)' },
      { id: 'civil_sala_2', type: 'civil', x: 312, y: 40, prompt: '[E] Pulso Libertador (Assessor)' },
      { id: 'civil_sala_3', type: 'civil', x: 60, y: 112, prompt: '[E] Pulso Libertador (Vereador)' },
      { id: 'civil_sala_4', type: 'civil', x: 312, y: 112, prompt: '[E] Pulso Libertador (Vereadora)' },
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
      'W====ppppAAAApppp====ppW',
      'W====ppppAVVApppp====ppW',
      'WppppppppAAAAppppppppppW',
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
      { id: 'guerra_coreto', type: 'ativar_escudo', frame: 5, x: 184, y: 126, prompt: '[E] Instalar 3 Cristais & Ativar Escudo!' },
      { id: 'civil_guerra_1', type: 'civil', x: 60, y: 48, prompt: '[E] Pulso Libertador (Civil)' },
      { id: 'civil_guerra_2', type: 'civil', x: 320, y: 48, prompt: '[E] Pulso Libertador (Civil)' },
      { id: 'civil_guerra_3', type: 'civil', x: 60, y: 164, prompt: '[E] Pulso Libertador (Civil)' },
      { id: 'civil_guerra_4', type: 'civil', x: 320, y: 164, prompt: '[E] Pulso Libertador (Civil)' },
      { id: 'civil_guerra_5', type: 'civil', x: 120, y: 104, prompt: '[E] Pulso Libertador (Civil)' },
      { id: 'civil_guerra_6', type: 'civil', x: 256, y: 104, prompt: '[E] Pulso Libertador (Civil)' },
      { id: 'civil_guerra_7', type: 'civil', x: 184, y: 176, prompt: '[E] Pulso Libertador (Civil)' },
    ],
  },
};
