/**
 * InputDevice: Detecta ou permite escolher o periférico em uso (teclado, controle ou toque Android)
 * e adapta automaticamente todos os prompts e textos do jogo para os botões corretos.
 */
import { GamepadSystem, GAMEPAD_ACTIONS } from './GamepadSystem.js';

const STORAGE_KEY = 'gcm_input_device_v1';

const LABELS = {
  gamepad: {
    E: 'A',
    ENTER: 'A',
    Z: 'X',
    X: 'Y',
    C: 'B',
    V: 'RB',
    R: 'RT',
    T: 'R3',
    H: 'LT',
    Q: 'SELECT',
    ESC: 'START',
    TAB: 'START',
    CTRL: 'L3',
    SHIFT: 'LB',
    SPACE: 'A',
    'ESPAÇO': 'A',
    ESPACO: 'A',
  },
  touch: {
    E: 'A',
    ENTER: 'A',
    Z: 'X',
    X: 'Y',
    C: 'B',
    V: 'PODER',
    R: 'ULT',
    T: 'SIN.',
    H: 'POÇÃO',
    Q: 'HERÓI',
    ESC: 'MENU',
    TAB: 'MENU',
    CTRL: 'FURT.',
    SHIFT: 'CORRER',
    SPACE: 'A',
    'ESPAÇO': 'A',
    ESPACO: 'A',
  },
};

function detectInitialDevice() {
  if (typeof window === 'undefined') return 'keyboard';
  try {
    if (window.Capacitor?.isNativePlatform?.()) return 'touch';
    const saved = window.localStorage?.getItem(STORAGE_KEY);
    if (saved === 'keyboard' || saved === 'gamepad' || saved === 'touch') return saved;
  } catch (_) {}
  if (window.matchMedia?.('(pointer: coarse)').matches) return 'touch';
  return 'keyboard';
}

export const InputDevice = {
  current: detectInitialDevice(),
  manualLock: false,

  set(device, persist = false) {
    if (!['keyboard', 'gamepad', 'touch'].includes(device)) return;
    const changed = this.current !== device;
    this.current = device;
    if (persist) {
      this.manualLock = true;
      try {
        window.localStorage?.setItem(STORAGE_KEY, device);
      } catch (_) {}
    }
    if (typeof document !== 'undefined' && document.body) {
      document.body.dataset.input = device;
      document.body.classList.toggle('touch-active', device === 'touch');
    }
    if (changed && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gcm-input-changed', { detail: { device } }));
    }
  },

  /** Converte "[E]", "[ESPAÇO]", "[E / ESPAÇO]", "[ESC/TAB]", "[1-8]", etc. para o periférico ativo. */
  adapt(text) {
    const map = LABELS[this.current];
    if (!map || typeof text !== 'string') return text;
    return text
      .replace(/\[\s*E\s*\/\s*(?:ESPAÇO|ESPACO|SPACE|ENTER)\s*\]/gi, `[${map.E}]`)
      .replace(/\[\s*(?:ESPAÇO|ESPACO|SPACE)\s*\/\s*E\s*\]/gi, `[${map.E}]`)
      .replace(/\[\s*(?:1\s*[-a–]\s*[78]|1\.\.[78])\s*\]/gi, `[${map.Q}]`)
      .replace(
        /\[(ESC|TAB|CTRL|ENTER|SPACE|ESPAÇO|ESPACO|SHIFT|[EZXCVRTHQ])(?:\s*\/\s*(?:TAB|S|ENTER|SPACE|ESPAÇO))?\]/gi,
        (_all, key) => `[${map[key.toUpperCase()] ?? key}]`
      )
      .replace(/\[[1-8]\](?=\s*(\+|!|\.|,|$))/g, `[${map.Q}]`)
      .replace(/Enter\/Z/gi, map.E)
      .replace(/Esc\/X/gi, map.C);
  },

  attach(game) {
    this.set(this.current, false);
    if (typeof window !== 'undefined') {
      window.__GCM_INPUT__ = this;
    }

    window.addEventListener(
      'keydown',
      (e) => {
        if (e.isTrusted && !this.manualLock) this.set('keyboard');
      },
      true
    );
    window.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType === 'touch') this.set('touch');
      },
      true
    );
    window.addEventListener('gamepadconnected', () => {
      if (!this.manualLock) this.set('gamepad');
    });
    game.events.on('prestep', () => {
      const move = GamepadSystem.getMoveVector();
      if (move.x || move.y || GAMEPAD_ACTIONS.some((a) => GamepadSystem.justPressed(a))) {
        this.set('gamepad');
      }
    });

    // Todo texto BitmapText do jogo passa automaticamente pela adaptação do periférico ativo
    const proto = window.Phaser.GameObjects.BitmapText.prototype;
    const setText = proto.setText;
    proto.setText = function adaptedSetText(value) {
      return setText.call(
        this,
        Array.isArray(value) ? value.map((v) => InputDevice.adapt(v)) : InputDevice.adapt(value)
      );
    };
  },
};
