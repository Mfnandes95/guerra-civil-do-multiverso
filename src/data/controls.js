/**
 * Mapa oficial de controles do jogo (Teclado, Controle Xbox/Gamepad e Botões Touch Android).
 */

export const CONTROL_ROWS = [
  {
    action: 'Mover / Correr',
    keysLabel: 'WASD/Setas + Shift',
    xboxLabel: 'LS/D-Pad + LB',
    touchLabel: 'D-Pad + [CORRER]',
    testKeyCodes: ['UP', 'DOWN', 'LEFT', 'RIGHT', 'W', 'A', 'S', 'D', 'SHIFT'],
    padActions: ['up', 'down', 'left', 'right', 'sword'],
  },
  {
    action: 'Interagir / Texto',
    keysLabel: 'E ou Enter',
    xboxLabel: 'Botão A',
    touchLabel: 'Botão A',
    testKeyCodes: ['E', 'ENTER'],
    padActions: ['confirm'],
  },
  {
    action: 'Ataque Leve (3x)',
    keysLabel: 'Z',
    xboxLabel: 'Botão X',
    touchLabel: 'Botão X',
    testKeyCodes: ['Z'],
    padActions: ['light'],
  },
  {
    action: 'Ataque Pesado',
    keysLabel: 'X',
    xboxLabel: 'Botão Y',
    touchLabel: 'Botão Y',
    testKeyCodes: ['X'],
    padActions: ['heavy'],
  },
  {
    action: 'Esquiva / Furtivo',
    keysLabel: 'C / Ctrl',
    xboxLabel: 'Botão B / L3',
    touchLabel: 'Botão B / [FURT.]',
    testKeyCodes: ['C'],
    padActions: ['cancel'],
  },
  {
    action: 'Defesa / Habilidade',
    keysLabel: 'V',
    xboxLabel: 'Botão RB',
    touchLabel: 'Botão [PODER]',
    testKeyCodes: ['V'],
    padActions: ['shield'],
  },
  {
    action: 'Ultimate / Sinergia',
    keysLabel: 'R / T',
    xboxLabel: 'RT / R3',
    touchLabel: '[ULT] / [SIN.]',
    testKeyCodes: ['R', 'T'],
    padActions: ['ultimate'],
  },
  {
    action: 'Trocar Herói / Poção',
    keysLabel: '1-8 ou Q / H',
    xboxLabel: 'Select / LT',
    touchLabel: '[HERÓI] / [POÇÃO]',
    testKeyCodes: ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'Q', 'H'],
    padActions: ['potion'],
  },
  {
    action: 'Pausar / Menu',
    keysLabel: 'ESC ou TAB',
    xboxLabel: 'Start',
    touchLabel: 'Botão [MENU]',
    testKeyCodes: ['ESC', 'TAB'],
    padActions: ['start'],
  },
];
