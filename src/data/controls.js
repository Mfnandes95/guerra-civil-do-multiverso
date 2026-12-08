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
    action: 'Atq Leve / Somb.',
    keysLabel: 'Z',
    xboxLabel: 'Botão X',
    testKeyCodes: ['Z'],
    padActions: ['light'],
  },
  {
    action: 'Pesado / Pacto',
    keysLabel: 'X',
    xboxLabel: 'Botão Y',
    testKeyCodes: ['X'],
    padActions: ['heavy'],
  },
  {
    action: 'Esq. / Etéreo',
    keysLabel: 'C',
    xboxLabel: 'Botão B',
    testKeyCodes: ['C'],
    padActions: ['cancel'],
  },
  {
    action: 'Escudo / Ilusão',
    keysLabel: 'V',
    xboxLabel: 'Botão RB',
    testKeyCodes: ['V'],
    padActions: ['shield'],
  },
  {
    action: 'Drenar (Cap.2)',
    keysLabel: 'F',
    xboxLabel: 'LT',
    testKeyCodes: ['F'],
    padActions: ['potion'],
  },
  {
    action: 'Ult / Supremo',
    keysLabel: 'R / Q+E / Esp.',
    xboxLabel: 'RT / LB+RB',
    testKeyCodes: ['R', 'Q', 'SPACE'],
    padActions: ['ultimate'],
  },
  {
    action: 'Interagir / Agir',
    keysLabel: 'E ou Enter',
    xboxLabel: 'Botão A',
    testKeyCodes: ['E', 'ENTER'],
    padActions: ['confirm'],
  },
  {
    action: 'Menu / HP / Itens',
    keysLabel: 'Esc',
    xboxLabel: 'Start',
    testKeyCodes: ['ESC'],
    padActions: ['start'],
  },
];
