/**
 * Mapa oficial de controles do jogo (Teclado + Controle Xbox 360)
 * preservando exatamente as teclas e mecânicas do roteiro do Capítulo 1.
 */

export const CONTROL_ROWS = [
  {
    action: 'Mover / Correr',
    keysLabel: 'WASD + Shift',
    xboxLabel: 'LS/D-Pad + LB',
    testKeyCodes: ['UP', 'DOWN', 'LEFT', 'RIGHT', 'W', 'A', 'S', 'D', 'SHIFT'],
    padActions: ['up', 'down', 'left', 'right', 'sword'],
  },
  {
    action: 'Espada / Passe',
    keysLabel: 'Z',
    xboxLabel: 'Botão X',
    testKeyCodes: ['Z'],
    padActions: ['light'],
  },
  {
    action: 'Pesado / Lança',
    keysLabel: 'X',
    xboxLabel: 'Botão Y',
    testKeyCodes: ['X'],
    padActions: ['heavy'],
  },
  {
    action: 'Esquiva / Desarme',
    keysLabel: 'C',
    xboxLabel: 'Botão B',
    testKeyCodes: ['C'],
    padActions: ['cancel'],
  },
  {
    action: 'Escudo / Parry',
    keysLabel: 'V',
    xboxLabel: 'Botão RB',
    testKeyCodes: ['V'],
    padActions: ['shield'],
  },
  {
    action: 'Poção / Isotônico',
    keysLabel: '1 / 2',
    xboxLabel: 'LT / Back',
    testKeyCodes: ['ONE', 'TWO'],
    padActions: ['potion', 'back'],
  },
  {
    action: 'Ult: Dragaozinho',
    keysLabel: 'R / Q+E / Esp.',
    xboxLabel: 'RT / LB+RB',
    testKeyCodes: ['R', 'Q', 'SPACE'],
    padActions: ['ultimate'],
  },
  {
    action: 'Interagir / Ponte',
    keysLabel: 'E ou Enter',
    xboxLabel: 'Botão A',
    testKeyCodes: ['E', 'ENTER'],
    padActions: ['confirm'],
  },
  {
    action: 'Menu / Pausar',
    keysLabel: 'Esc',
    xboxLabel: 'Start',
    testKeyCodes: ['ESC'],
    padActions: ['start'],
  },
];
