/**
 * Paleta de cores 16-bit estilo Super Nintendo (SNES) e dimensões base.
 * Mantém a limitação estética de cores vibrantes para o Sesc e tons sombrios
 * para as forças do Arquiteto.
 */

export const GAME_WIDTH = 426;
export const GAME_HEIGHT = 240;

export const PALETTE = {
  // Pretos e UI azul-marinho SNES
  BLACK: 0x0f0e17,
  DARK_NAVY: 0x181a33,
  DARK_INDIGO: 0x242854,
  MID_NAVY: 0x2e3c78,
  UI_BG_TOP: 0x1e2c6b,
  UI_BG_BOTTOM: 0x10163b,

  // Roxos (Forças do Arquiteto / Fenda do Multiverso)
  DARK_PURPLE: 0x2b173d,
  MID_PURPLE: 0x5a2d7d,
  BRIGHT_PURPLE: 0x9b4dcc,
  NEON_VIOLET: 0xd080ff,

  // Pratas, cinzas e brancos
  DARK_SLATE: 0x3a3d52,
  MID_SLATE: 0x616882,
  LIGHT_SILVER: 0x9ca7c2,
  WHITE: 0xf4f6fc,
  CREAM: 0xfff3c4,

  // Céu e energia Sesc
  SKY_TOP: 0x2453a6,
  SKY_MID: 0x3f85d4,
  SKY_HORIZON: 0x75c4f0,
  CYAN: 0x5ce1e6,

  // Natureza Sesc
  DARK_GREEN: 0x1c5234,
  MID_GREEN: 0x2e8546,
  BRIGHT_GREEN: 0x5ec248,
  LIME: 0x9ee663,

  // Ouro e destaques
  DARK_GOLD: 0xa35b1c,
  GOLD: 0xeb9f26,
  BRIGHT_GOLD: 0xffe14d,

  // Vermelhos e alerta
  DARK_RED: 0x691426,
  RED: 0xc9243c,
  BRIGHT_RED: 0xff4d5a,
  ORANGE: 0xf56a2a,

  // Azuis dos heróis
  HERO_BLUE_DARK: 0x1e3778,
  HERO_BLUE: 0x3163c4,
  HERO_BLUE_LIGHT: 0x5b9cf5,
};
