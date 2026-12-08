/**
 * Catálogo dos 7 personagens jogáveis da demo (Ato 1 — Universo Sesc).
 * Na Parte 1, apenas Marcelo Lima começa desbloqueado no menu de seleção;
 * os demais já estão definidos para integração nas Partes 2 a 5.
 */

import { PALETTE } from './palette.js';

export const CHARACTERS = [
  {
    id: 'marcelo_lima',
    name: 'Marcelo Lima',
    shortName: 'M. Lima',
    title: 'O Desenhista',
    weapon: 'Stylus & Espada',
    unlockChapter: 'Prólogo / Cap. 1',
    unlockedByDefault: true,
    spriteKey: 'marcelo_lima',
    accentColor: PALETTE.CYAN,
    stats: { hp: 120, atk: 14, def: 10, spd: 13 },
    abilities: [
      'Ataque Leve / Pesado',
      'Esquiva Ágil',
      'Desenho de Armas',
      'ULT: Traço Infinito',
    ],
    bio: 'Converte rascunhos em espadas e escudos reais.',
  },
  {
    id: 'marcelo_vitor',
    name: 'Marcelo Vitor',
    shortName: 'M. Vitor',
    title: 'Mago do Grimório',
    weapon: 'Grimório Sombrio',
    unlockChapter: 'Cap. 2 — O Grimório',
    unlockedByDefault: true,
    spriteKey: 'marcelo_vitor',
    accentColor: PALETTE.BRIGHT_PURPLE,
    stats: { hp: 115, atk: 17, def: 9, spd: 13 },
    abilities: [
      'Z: Corte Sombrio',
      'X: Pacto Demoníaco',
      'C: Passo Etéreo / V: Ilusão',
      'F: Drenar / R: Pacto Supremo',
    ],
    bio: 'Usa segredos do Grimório arriscando a própria vida.',
  },
  {
    id: 'marcelo_alves',
    name: 'Marcelo Alves',
    shortName: 'M. Alves',
    title: 'Fé do Seminarista',
    weapon: 'Cruz & Escudo',
    unlockChapter: 'Cap. 3 — A Fé',
    unlockedByDefault: true,
    spriteKey: 'npc_marcelo_alves',
    accentColor: PALETTE.BRIGHT_GOLD,
    stats: { hp: 135, atk: 12, def: 15, spd: 9 },
    abilities: [
      'Escudo Sagrado',
      'Expulsão',
      'Bênção',
    ],
    bio: 'Protege os aliados e expulsa demônios com fé.',
  },
  {
    id: 'andrey',
    name: 'Andrey',
    shortName: 'Andrey',
    title: 'Mago dos Dados',
    weapon: 'Dados Arcanos',
    unlockChapter: 'Cap. 4 — Profecia',
    unlockedByDefault: false,
    spriteKey: null,
    accentColor: PALETTE.SKY_HORIZON,
    stats: { hp: 105, atk: 16, def: 9, spd: 14 },
    abilities: [
      'Feitiço Elemental',
      'Dados Mágicos',
      'Ilusão',
      'ULT: Tempestade Dados',
    ],
    bio: 'Manipula sorte e elementos para decifrar o Arquiteto.',
  },
  {
    id: 'vitor',
    name: 'Vitor',
    shortName: 'Vitor',
    title: 'Punho Sísmico',
    weapon: 'Manoplas Pesadas',
    unlockChapter: 'Cap. 5 — Batalha',
    unlockedByDefault: false,
    spriteKey: null,
    accentColor: PALETTE.ORANGE,
    stats: { hp: 150, atk: 18, def: 13, spd: 8 },
    abilities: [
      'Soco Sísmico',
      'Fúria',
      'ULT: Terremoto',
    ],
    bio: 'Linha de frente com golpes de impacto em área.',
  },
  {
    id: 'marcos',
    name: 'Marcos',
    shortName: 'Marcos',
    title: 'O Estrategista',
    weapon: 'Lâmina Tática',
    unlockChapter: 'Cap. 5 — Batalha',
    unlockedByDefault: false,
    spriteKey: null,
    accentColor: PALETTE.BRIGHT_GREEN,
    stats: { hp: 115, atk: 15, def: 11, spd: 16 },
    abilities: [
      'Marcar Inimigo',
      'Contra-Ataque',
      'ULT: Plano Perfeito',
    ],
    bio: 'Expõe fraquezas e guia a Sinergia da Equipe.',
  },
  {
    id: 'felipe',
    name: 'Felipe',
    shortName: 'Felipe',
    title: 'Guardião Previsor',
    weapon: 'Escudo Aegis',
    unlockChapter: 'Cap. 5 — Batalha',
    unlockedByDefault: false,
    spriteKey: null,
    accentColor: PALETTE.HERO_BLUE_LIGHT,
    stats: { hp: 145, atk: 11, def: 18, spd: 11 },
    abilities: [
      'Previsão',
      'Defesa Absoluta',
      'ULT: Muralha Invisível',
    ],
    bio: 'Antecipa ataques inimigos e blinda todo o grupo.',
  },
];

export function getCharacterById(id) {
  return CHARACTERS.find((char) => char.id === id) || CHARACTERS[0];
}
