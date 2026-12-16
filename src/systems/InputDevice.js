/**
 * Descobre o periférico em uso (teclado, controle ou toque) pelo último comando
 * e troca os nomes das teclas em todos os textos do jogo.
 */
import { GamepadSystem, GAMEPAD_ACTIONS } from './GamepadSystem.js';

const LABELS = {
  gamepad: { E: 'A', ENTER: 'A', Z: 'X', X: 'Y', C: 'B', V: 'RB', R: 'RT', T: 'R3', H: 'LT', Q: 'SELECT', ESC: 'START', TAB: 'START', CTRL: 'L3', SHIFT: 'LB', SPACE: 'RT' },
  touch: { E: 'A', ENTER: 'A', Z: 'X', X: 'Y', C: 'B', V: 'PODER', R: 'ULT', T: 'SIN.', H: 'POÇÃO', Q: 'HERÓI', ESC: 'MENU', TAB: 'MENU', CTRL: 'FURT.', SHIFT: 'CORRER', SPACE: 'ULT' },
};

export const InputDevice = {
  current: window.matchMedia?.('(pointer: coarse)').matches ? 'touch' : 'keyboard',

  set(device) {
    this.current = device;
    document.body.dataset.input = device;
  },

  /** Converte "[E]", "[ESC/TAB]", "[Ctrl/S]" ou "[5]" para o periférico atual. */
  adapt(text) {
    const map = LABELS[this.current];
    if (!map || typeof text !== 'string') return text;
    return text
      .replace(/\[(ESC|TAB|Ctrl|ENTER|SPACE|SHIFT|[EZXCVRTHQ])(?:\/(?:TAB|S))?\]/gi, (all, key) => `[${map[key.toUpperCase()] ?? key}]`)
      .replace(/\[[1-8]\](?=\s*(\+|!|\.|,|$))/g, `[${map.Q}]`)
      .replace(/Enter\/Z/g, map.E)
      .replace(/Esc\/X/g, map.C);
  },

  attach(game) {
    this.set(this.current);
    window.addEventListener('keydown', (e) => { if (e.isTrusted) this.set('keyboard'); }, true);
    window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') this.set('touch'); }, true);
    game.events.on('prestep', () => {
      const move = GamepadSystem.getMoveVector();
      if (move.x || move.y || GAMEPAD_ACTIONS.some((a) => GamepadSystem.justPressed(a))) this.set('gamepad');
    });

    // Todo texto do jogo passa por aqui
    const proto = window.Phaser.GameObjects.BitmapText.prototype;
    const setText = proto.setText;
    proto.setText = function adaptedSetText(value) {
      return setText.call(this, Array.isArray(value) ? value.map((v) => InputDevice.adapt(v)) : InputDevice.adapt(value));
    };
  },
};
