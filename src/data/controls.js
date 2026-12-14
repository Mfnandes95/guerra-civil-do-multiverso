/**
 * Mapa oficial de controles do jogo (GDD Episódio 1 — Teclado + Controle Xbox 360).
 */

export const CONTROL_ROWS = [
  {
    action: 'Mover / Correr',
    keysLabel: 'WASD/Setas + Shift',
    xboxLabel: 'LS/D-Pad + LB',
    testKeyCodes: ['UP', 'DOWN', 'LEFT', 'RIGHT', 'W', 'A', 'S', 'D', 'SHIFT'],
    padActions: ['up', 'down', 'left', 'right', 'sword'],
  },
  {
    action: 'Interagir / Texto',
    keysLabel: 'E ou Enter',
    xboxLabel: 'Botão A',
    testKeyCodes: ['E', 'ENTER'],
    padActions: ['confirm'],
  },
  {
    action: 'Ataque Leve (3x)',
    keysLabel: 'Z',
    xboxLabel: 'Botão X',
    testKeyCodes: ['Z'],
    padActions: ['light'],
  },
  {
    action: 'Ataque Pesado',
    keysLabel: 'X',
    xboxLabel: 'Botão Y',
    testKeyCodes: ['X'],
    padActions: ['heavy'],
  },
  {
    action: 'Esquiva (0.25s)',
    keysLabel: 'C',
    xboxLabel: 'Botão B',
    testKeyCodes: ['C'],
    padActions: ['cancel'],
  },
  {
    action: 'Defesa / Habilidade',
    keysLabel: 'V',
    xboxLabel: 'Botão RB',
    testKeyCodes: ['V'],
    padActions: ['shield'],
  },
  {
    action: 'Ultimate (100%)',
    keysLabel: 'R',
    xboxLabel: 'RT / LB+RB',
    testKeyCodes: ['R'],
    padActions: ['ultimate'],
  },
  {
    action: 'Troca Personagem',
    keysLabel: 'Teclas 1 a 7',
    xboxLabel: 'Select (LT: Ep.1)',
    testKeyCodes: ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'Q'],
    padActions: ['potion'],
  },
  {
    action: 'Pausar / Status',
    keysLabel: 'ESC ou TAB',
    xboxLabel: 'Start',
    testKeyCodes: ['ESC', 'TAB'],
    padActions: ['start'],
  },
];
