/**
 * NPCs aleatórios e ambientes do Sesc para tornar o campus vivo e imersivo.
 * Durante o Prólogo, alunos e funcionários circulam pelas áreas; durante o
 * Capítulo 1, alguns ficam refugiados ou torcendo nos abrigos.
 */

import { PALETTE } from './palette.js';
import { PORTRAITS } from './scriptCap1.js';

export const RANDOM_NPCS_BY_MAP = {
  sesc_patio_central: [
    {
      id: 'aluno_patio_1',
      name: 'Estudante Lucas',
      variant: 1, // Boné azul
      x: 196,
      y: 230,
      patrol: [
        { x: 196, y: 230 },
        { x: 260, y: 230 },
        { x: 260, y: 268 },
        { x: 196, y: 268 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Estudante Lucas',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'Ei, Lima! Viu o céu alaranjado hoje? Parece até tela de abertura de jogo antigo.',
        },
      ],
    },
    {
      id: 'aluna_patio_2',
      name: 'Aluna Beatriz',
      variant: 0, // Mochila vermelha
      x: 360,
      y: 256,
      patrol: [
        { x: 360, y: 256 },
        { x: 420, y: 256 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Beatriz',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'A prova de matemática acabou comigo... ainda bem que o pessoal vai jogar bola na quadra!',
        },
      ],
    },
  ],

  sesc_norte_jardim: [
    {
      id: 'leitor_jardim',
      name: 'Aluno Rafael',
      variant: 3, // Moletom verde
      x: 344,
      y: 162,
      patrol: [
        { x: 344, y: 162 },
        { x: 392, y: 162 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Rafael',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'O Marcelo Vitor tá esquisito hoje perto daquele ipê... tá lendo um livro que parece soltar fumaça roxa!',
        },
      ],
    },
  ],

  corredores_bloco_a: [
    {
      id: 'aluno_corredor',
      name: 'Aluna Camila',
      variant: 0,
      x: 110,
      y: 132,
      patrol: [
        { x: 110, y: 132 },
        { x: 168, y: 132 },
      ],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluna Camila',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CREAM,
          text: 'Ouvi dizer que a Biblioteca tá com livros novos de física... mas a porta norte tá dando arrepio.',
        },
      ],
    },
    {
      id: 'aluno_refugiado_1',
      name: 'Aluno Protegido',
      variant: 1,
      x: 360,
      y: 116,
      patrol: [],
      onlyInChapter1: true,
      lines: [
        {
          speaker: 'Aluno Protegido',
          portrait: PORTRAITS.NPC,
          color: PALETTE.CYAN,
          text: 'O Marcelo Alves segurou aquela mesa pra gente passar! Tomara que vocês vençam esse monstro!',
        },
      ],
    },
  ],

  cantina: [
    {
      id: 'tia_cantina',
      name: 'Tia Sandra',
      variant: 2, // Avental amarelo
      x: 152,
      y: 86,
      patrol: [],
      lines: [
        {
          speaker: 'Tia Sandra',
          portrait: PORTRAITS.NPC,
          color: PALETTE.BRIGHT_GOLD,
          text: 'Salgado quentinho na hora! Só cuidado com os monstros de tinta lá fora, meu filho!',
        },
      ],
    },
  ],

  vestiario: [
    {
      id: 'atleta_vestiario',
      name: 'Goleiro Reserva',
      variant: 1,
      x: 190,
      y: 130,
      patrol: [],
      lines: [
        {
          speaker: 'Goleiro Reserva',
          portrait: PORTRAITS.NPC,
          color: PALETTE.SKY_HORIZON,
          text: 'O Felipe tá impossível no gol hoje! Quase quebrou o travessão na defesa.',
        },
      ],
    },
  ],

  biblioteca: [
    {
      id: 'estudioso_bib',
      name: 'Aluno Thiago',
      variant: 3,
      x: 64,
      y: 160,
      patrol: [],
      onlyInPrologue: true,
      lines: [
        {
          speaker: 'Aluno Thiago',
          portrait: PORTRAITS.NPC,
          color: PALETTE.LIME,
          text: 'Silêncio na biblioteca! ...Quer dizer, exceto pelo Andrey jogando dados na área coberta.',
        },
      ],
    },
  ],
};
