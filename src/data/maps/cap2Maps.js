/**
 * Mapas Top-Down 16x16 do Capítulo 2 — O Grimório (2º Andar do Bloco B + Auditório Sombrio):
 * - bloco_b_corredor (36x16 = 576x256)
 * - sala_04 (24x16 = 384x256) — Puzzle da Lousa + Altar do Sacrifício
 * - lab_ciencias (26x17 = 416x272) — Ácido Sombrio + 3 Espelhos Ópticos + Cofre
 * - arquivo_morto (26x17 = 416x272) — Labirinto de Documentos + Página 3 + Reflexo
 * - auditorio_sombrio (26x18 = 416x288) — Arena Final em 3 Fases + 4 Pilares + Abismo Fase 3
 */

export const TILE_SIZE_C2 = 16;

const C2_CHAR = {
  '.': 0,  // Linóleo escuro
  ',': 1,  // Linóleo reflexo roxo
  '#': 2,  // Parede escura Bloco B (sólido)
  'J': 3,  // Janela alta (mostra parallax cicatriz violeta) (sólido)
  'A': 4,  // Armário metálico enferrujado (sólido)
  'M': 5,  // Mural rasgado (sólido)
  'C': 6,  // Porta trancada com correntes de sombra (sólido)
  'D': 7,  // Porta aberta / Passagem
  'o': 8,  // Piso Sala 04
  'd': 9,  // Carteira flutuante (sólido)
  'L': 10, // Lousa com equações (sólido)
  'P': 11, // Mesa do professor (sólido)
  'B': 12, // Barreira de tinta negra (sólido normal, PASSÁVEL COM C PASSO ETÉREO!)
  'i': 13, // Piso Laboratório
  '~': 14, // Poça de ácido sombrio (DANO AO PISAR!)
  'T': 15, // Bancada de laboratório (sólido)
  'S': 16, // Pilhas gigantescas Arquivo Morto (sólido)
  'a': 17, // Piso Arquivo Morto
  '_': 18, // Piso Auditório (página gigante)
  'O': 19, // Pilar / borda obsidiana (sólido)
  'V': 20, // Abismo / fenda na Fase 3 (sólido normal, ATRAVESSÁVEL COM C PASSO ETÉREO!)
  '^': 21, // Pilar elevado seguro (Fase 3)
  'E': 22, // Saída escadaria
  ' ': 23, // Vazio sombrio (sólido)
};

// Paredes e obstáculos físicos comuns
export const C2_SOLID_TILES = new Set([2, 3, 4, 5, 6, 9, 10, 11, 15, 16, 19, 23]);
// Barreiras que bloqueiam passo comum mas permitem atravessar com Passo Etéreo [C]
export const C2_ETHEREAL_GAPS = new Set([12, 20]);

function parseC2(rows) {
  const w = rows[0].length;
  return rows.map((r, idx) => {
    if (r.length !== w) throw new Error(`Cap2 linha ${idx}: esperado ${w}, veio ${r.length}`);
    return [...r].map((ch) => C2_CHAR[ch] ?? 0);
  });
}

export const CAP2_MAPS = {
  bloco_b_corredor: {
    id: 'bloco_b_corredor',
    title: 'Bloco B — 2º Andar',
    hasParallaxWindow: true,
    grid: parseC2([
      '####################################',
      '#AAJJJMMMJJJD###C###JJJMMMJJJAAAC###',
      '#.......,.......,,.........,......D#',
      '#.................................D#',
      '#..,,,.........,,,,.........,,,....#',
      '#..................................#',
      '#..........,,,......,,,............#',
      '#..C..............................D#',
      '#..C..............................D#',
      '#..........,,,......,,,............#',
      '#..................................#',
      '#EE................................#',
      '#EE................................#',
      '#AA##M######C#######M#######AAAA####',
      '                                    ',
      '                                    ',
    ]),
    signs: [
      { x: 200, y: 4, text: 'SALA 04' },
      { x: 540, y: 40, text: 'LAB >>' },
      { x: 540, y: 122, text: 'ARQUIVO >>' },
      { x: 40, y: 162, text: '<< TERRAÇO' },
    ],
    entrances: [
      {
        x: 176, y: 14, w: 36, h: 24,
        targetMap: 'sala_04', targetX: 192, targetY: 214, targetFacing: 'up',
        label: 'Sala de Aula 04',
        requiresDoorOpen: true,
      },
      {
        x: 538, y: 24, w: 32, h: 36,
        targetMap: 'lab_ciencias', targetX: 34, targetY: 136, targetFacing: 'right',
        label: 'Laboratório Distorcido',
        requiresPactAwakened: true,
      },
      {
        x: 538, y: 106, w: 32, h: 36,
        targetMap: 'arquivo_morto', targetX: 34, targetY: 136, targetFacing: 'right',
        label: 'Arquivo Morto',
        requiresPactAwakened: true,
      },
      {
        x: 12, y: 168, w: 34, h: 36,
        targetMap: 'terraco_bloco_b', targetX: 340, targetY: 120, targetFacing: 'left',
        label: 'Terraço Noturno',
      },
    ],
    interactables: [
      { id: 'quadro_honra_b', type: 'humor', frame: 1, x: 120, y: 34, dialogKey: 'quadro_honra', prompt: '[E] Quadro de Honra' },
      { id: 'trofeus_b', type: 'humor', frame: 2, x: 404, y: 34, dialogKey: 'trofeus', prompt: '[E] Vitrine Troféus' },
      { id: 'bilhete_b', type: 'humor', frame: 3, x: 266, y: 124, dialogKey: 'bilhete_aluno', prompt: '[E] Bilhete Caído' },
      { id: 'porta_sala04_check', type: 'sala04_door', frame: 0, x: 192, y: 38, prompt: '[E] Porta Sala 04' },
      { id: 'cristal_bloco_b', type: 'crystal', frame: 15, x: 96, y: 172, prompt: '[E] Salvar Progresso' },
    ],
  },

  sala_04: {
    id: 'sala_04',
    title: 'Sala de Aula 04',
    hasParallaxWindow: false,
    grid: parseC2([
      '                        ',
      ' ####LLLLLLLLLLLLLL#### ',
      ' #oooooooooPPooooooooo# ',
      ' #ooooBooooooooooBoooo# ',
      ' #ooodBooooooooooBoooo# ',
      ' #ooooBooooooooooBoooo# ',
      ' #BBBBBBBBBBBBBBBBBBBB# ',
      ' #oooooooooooooooooooo# ',
      ' #ooodooooBBBBoooodooo# ',
      ' #ooooooooBooBoooooooo# ',
      ' #ooodooooBBBBoooodooo# ',
      ' #oooooooooooooooooooo# ',
      ' #oooooooooooooooooooo# ',
      ' #oooooooooooooooooooo# ',
      ' ###########DD######### ',
      '                        ',
    ]),
    signs: [],
    entrances: [
      {
        x: 170, y: 218, w: 44, h: 24,
        targetMap: 'bloco_b_corredor', targetX: 192, targetY: 50, targetFacing: 'down',
        label: 'Corredor Bloco B',
      },
    ],
    interactables: [
      { id: 'lousa_puzzle', type: 'lousa_clue', frame: 1, x: 192, y: 34, prompt: '[E] Ler Equações' },
      { id: 'sw_esq', type: 'seal_switch', order: 1, frame: 5, x: 52, y: 66, prompt: '[E] Selo Esquerda' },
      { id: 'sw_dir', type: 'seal_switch', order: 2, frame: 5, x: 332, y: 66, prompt: '[E] Selo Direita' },
      { id: 'sw_cen', type: 'seal_switch', order: 3, frame: 5, x: 176, y: 152, prompt: '[E] Selo Centro' },
      { id: 'pagina_1_grimorio', type: 'page_1', frame: 4, x: 192, y: 52, prompt: '[E] Puxar Adaga (Página 1)' },
    ],
  },

  lab_ciencias: {
    id: 'lab_ciencias',
    title: 'Laboratório Distorcido',
    hasParallaxWindow: true,
    grid: parseC2([
      '                          ',
      ' ###JJJ#####JJJ#####JJJ## ',
      ' #iiiiiiiiiiiiiiiiiiiiii# ',
      ' #iii~~iiiiiiiiiiii~~iii# ',
      ' #iiiiiiiiTTiiTTiiiiiiii# ',
      ' #iiiiiiiiiiiiiiiiiiiiii# ',
      ' #iiiiiiiii~~~~iiiiiiiii# ',
      ' #iiiiiiiiiiiiiiiiiiiiii# ',
      ' DiiiiTTiiiiiiiiiiTTiiii# ',
      ' Diiiiiiiiiiiiiiiiiiiiii# ',
      ' #iiiiiiii~~iiii~~iiiiii# ',
      ' #iiiiiiiiiiiiiiiiiiiiii# ',
      ' #iiiiTTiiiiiiiiiiTTiiii# ',
      ' #iiiiiiiiiiiiiiiiiiiiii# ',
      ' #iiiiiiiiiiiiiiiiiiiiii# ',
      ' ######################## ',
      '                          ',
    ]),
    signs: [{ x: 356, y: 62, text: 'COFRE' }],
    entrances: [
      {
        x: 0, y: 122, w: 28, h: 36,
        targetMap: 'bloco_b_corredor', targetX: 520, targetY: 46, targetFacing: 'left',
        label: 'Corredor Bloco B',
      },
    ],
    interactables: [
      { id: 'espelho_1', type: 'mirror', idx: 0, frame: 7, x: 112, y: 84, prompt: '[E] Girar Espelho 1' },
      { id: 'espelho_2', type: 'mirror', idx: 1, frame: 7, x: 208, y: 84, prompt: '[E] Girar Espelho 2' },
      { id: 'espelho_3', type: 'mirror', idx: 2, frame: 7, x: 304, y: 84, prompt: '[E] Girar Espelho 3' },
      { id: 'cofre_lab', type: 'lab_vault', frame: 8, x: 356, y: 84, prompt: '[E] Cofre de Vidro' },
      { id: 'tonico_lab', type: 'tonico', frame: 10, x: 356, y: 176, prompt: '[E] Pegar Tônico Sombrio' },
      { id: 'cristal_lab', type: 'crystal', frame: 15, x: 56, y: 214, prompt: '[E] Salvar' },
    ],
  },

  arquivo_morto: {
    id: 'arquivo_morto',
    title: 'Arquivo Morto do Sesc',
    hasParallaxWindow: false,
    grid: parseC2([
      '                          ',
      ' ######################## ',
      ' #aaaaaaaaaaaaaaaaaaaaaa# ',
      ' #aaSSSSaaaaSSaaaaSSSSaa# ',
      ' #aaaaaaaaaaSSaaaaaaaaaa# ',
      ' #aaSSSSaaaaaaaaaaSSSSaa# ',
      ' #aaaaaaaaaaaaaaaaaaaaaa# ',
      ' #aaaaSSaaaaaaaaaaSSaaaa# ',
      ' DaaaaSSaaaaaaaaaaSSaaaa# ',
      ' Daaaaaaaaaaaaaaaaaaaaaa# ',
      ' #aaaaSSaaaaaaaaaaSSaaaa# ',
      ' #aaaaaaaaaaSSaaaaaaaaaa# ',
      ' #aaSSSSaaaaSSaaaaSSSSaa# ',
      ' #aaaaaaaaaaaaaaaaaaaaaa# ',
      ' #aaaaaaaaaaaaaaaaaaaaaa# ',
      ' ######################## ',
      '                          ',
    ]),
    signs: [],
    entrances: [
      {
        x: 0, y: 122, w: 28, h: 36,
        targetMap: 'bloco_b_corredor', targetX: 520, targetY: 128, targetFacing: 'left',
        label: 'Corredor Bloco B',
      },
    ],
    interactables: [
      { id: 'espelho_antigo', type: 'humor', frame: 14, x: 208, y: 50, dialogKey: 'bilhete_aluno', prompt: '[E] Espelho Antigo' },
      { id: 'pagina_3_sangue', type: 'page_3', frame: 4, x: 208, y: 138, prompt: '[E] Pegar Página 3' },
    ],
  },

  auditorio_sombrio: {
    id: 'auditorio_sombrio',
    title: 'Auditório Sombrio',
    hasParallaxWindow: true,
    grid: parseC2([
      '                          ',
      ' OOOOOOOOOOOOOOOOOOOOOOOO ',
      ' O______________________O ',
      ' O__^________________^__O ',
      ' O______________________O ',
      ' O______________________O ',
      ' O______________________O ',
      ' O______________________O ',
      ' O______________________O ',
      ' O______________________O ',
      ' O______________________O ',
      ' O______________________O ',
      ' O______________________O ',
      ' O______________________O ',
      ' O__^________________^__O ',
      ' O______________________O ',
      ' OOOOOOOOOOOOOOOOOOOOOOOO ',
      '                          ',
    ]),
    // Coordenadas de blocos centrais que colapsam para abismo (tile 20) na Fase 3 do Guardião!
    phase3CollapseTiles: [
      { rx: 6, ry: 5 }, { rx: 7, ry: 5 }, { rx: 8, ry: 5 }, { rx: 9, ry: 5 },
      { rx: 16, ry: 5 }, { rx: 17, ry: 5 }, { rx: 18, ry: 5 }, { rx: 19, ry: 5 },
      { rx: 6, ry: 12 }, { rx: 7, ry: 12 }, { rx: 8, ry: 12 }, { rx: 9, ry: 12 },
      { rx: 16, ry: 12 }, { rx: 17, ry: 12 }, { rx: 18, ry: 12 }, { rx: 19, ry: 12 },
      { rx: 11, ry: 8 }, { rx: 12, ry: 8 }, { rx: 13, ry: 8 }, { rx: 14, ry: 8 },
    ],
    // Centros seguros dos 4 pilares elevados (tile '^' 21)
    pillarSpots: [
      { x: 72, y: 56 },
      { x: 344, y: 56 },
      { x: 72, y: 232 },
      { x: 344, y: 232 },
    ],
    signs: [],
    entrances: [],
    interactables: [],
  },

  terraco_bloco_b: {
    id: 'terraco_bloco_b',
    title: 'Terraço Noturno — Bloco B',
    hasParallaxWindow: true,
    grid: parseC2([
      '                        ',
      ' ###JJJJJJJJJJJJJJJJ### ',
      ' #.,,,,,,,,,,,,,,,,,,.# ',
      ' #....................# ',
      ' #..O......,,......O..# ',
      ' #....................# ',
      ' #......,,,..,,,......# ',
      ' #...................DD ',
      ' #...................DD ',
      ' #......,,,..,,,......# ',
      ' #....................# ',
      ' #..O......,,......O..# ',
      ' #....................# ',
      ' ###################### ',
      '                        ',
    ]),
    signs: [
      { x: 332, y: 98, text: 'CORREDOR >>' },
    ],
    entrances: [
      {
        x: 348, y: 106, w: 32, h: 36,
        targetMap: 'bloco_b_corredor', targetX: 60, targetY: 184, targetFacing: 'right',
        label: 'Corredor Bloco B',
      },
    ],
    interactables: [
      { id: 'eco_terraco', type: 'humor', frame: 3, x: 112, y: 66, dialogKey: 'trofeus', prompt: '[E] Eco do Terraço' },
      { id: 'tonico_terraco', type: 'tonico', frame: 10, x: 72, y: 168, prompt: '[E] Pegar Tônico Sombrio' },
      { id: 'elixir_terraco', type: 'elixir_pickup', frame: 15, x: 248, y: 168, prompt: '[E] Pegar Elixir Carmesim' },
    ],
  },
};
