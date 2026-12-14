/**
 * GamepadSystem: Suporte completo a controles Xbox (ênfase no Xbox 360).
 * Lê a Gamepad API padrão (W3C Standard) com fallback automático para drivers
 * Linux xpad não-padrão, deadzone analógica anti-drift, repetição de navegação
 * em menus e suporte opcional a vibração (rumble) em impactos e ultimates.
 */

const DEADZONE = 0.24;
const TRIGGER_THRESHOLD = 0.35;
const NAV_INITIAL_DELAY_MS = 320;
const NAV_REPEAT_MS = 135;

export const GAMEPAD_ACTIONS = [
  'confirm',   // A (Verde)
  'cancel',    // B (Vermelho) / Esquiva
  'light',     // X (Azul)
  'heavy',     // Y (Amarelo)
  'sword',     // LB
  'shield',    // RB
  'potion',    // LT
  'ultimate',  // RT ou LB+RB
  'back',      // Back / Select
  'start',     // Start
  'crouch',    // L3
  'synergy',   // R3
  'up',
  'down',
  'left',
  'right',
];

class GamepadSystemClass {
  constructor() {
    this.initialized = false;
    this.activePadIndex = null;
    this.activePadId = '';
    this.currState = this.createEmptyState();
    this.prevState = this.createEmptyState();
    this.moveVector = { x: 0, y: 0 };
    this.navHoldTimers = { up: 0, down: 0, left: 0, right: 0 };
    this.lastPollTime = 0;
    this.onConnectionChange = null;
  }

  createEmptyState() {
    const obj = {};
    GAMEPAD_ACTIONS.forEach((a) => {
      obj[a] = false;
    });
    return obj;
  }

  /**
   * Conecta o GamepadSystem ao loop principal do Phaser (prestep)
   * e aos eventos globais gamepadconnected / gamepaddisconnected.
   */
  attachToGame(game) {
    if (this.initialized) return;
    this.initialized = true;

    window.addEventListener('gamepadconnected', (ev) => {
      this.activePadIndex = ev.gamepad.index;
      this.activePadId = ev.gamepad.id || 'Xbox 360 Controller';
      this.onConnectionChange?.(true, this.getPadLabel());
    });

    window.addEventListener('gamepaddisconnected', (ev) => {
      if (this.activePadIndex === ev.gamepad.index) {
        this.activePadIndex = null;
        this.activePadId = '';
        this.currState = this.createEmptyState();
        this.prevState = this.createEmptyState();
        this.moveVector = { x: 0, y: 0 };
        this.onConnectionChange?.(false, '');
      }
    });

    game.events.on('prestep', (time) => {
      this.poll(time || performance.now());
    });
  }

  getActiveGamepad() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    if (!pads) return null;

    if (this.activePadIndex !== null && pads[this.activePadIndex]?.connected) {
      return pads[this.activePadIndex];
    }

    for (let i = 0; i < pads.length; i += 1) {
      const p = pads[i];
      if (p && p.connected) {
        this.activePadIndex = p.index;
        this.activePadId = p.id || 'Xbox Controller';
        return p;
      }
    }

    return null;
  }

  isConnected() {
    return this.getActiveGamepad() !== null;
  }

  getPadLabel() {
    const pad = this.getActiveGamepad();
    const rawId = (pad?.id || this.activePadId || '').toLowerCase();
    if (rawId.includes('360')) return 'Xbox 360';
    if (rawId.includes('xbox') || rawId.includes('045e') || rawId.includes('xinput')) {
      return 'Xbox Pad';
    }
    return pad ? 'Gamepad' : '';
  }

  poll(now) {
    this.prevState = { ...this.currState };
    const next = this.createEmptyState();
    const pad = this.getActiveGamepad();

    if (!pad) {
      this.currState = next;
      this.moveVector = { x: 0, y: 0 };
      this.lastPollTime = now;
      return;
    }

    const btns = pad.buttons || [];
    const axes = pad.axes || [];
    const isRawXpad = pad.mapping !== 'standard' && btns.length > 0 && btns.length <= 12;

    const btnDown = (idx) => {
      const b = btns[idx];
      return Boolean(b && (b.pressed || b.value > TRIGGER_THRESHOLD));
    };

    // Botões principais Xbox 360: A(0), B(1), X(2), Y(3), LB(4), RB(5)
    next.confirm = btnDown(0);
    next.cancel = btnDown(1);
    next.light = btnDown(2);
    next.heavy = btnDown(3);
    next.sword = btnDown(4);
    next.shield = btnDown(5);

    if (isRawXpad) {
      // Fallback para Linux xpad quando não usa mapping "standard"
      next.back = btnDown(6);
      next.start = btnDown(7);
      next.potion = (axes[2] ?? -1) > 0.2;
      const rtDown = (axes[5] ?? -1) > 0.2;
      next.ultimate = rtDown || (next.sword && next.shield);

      const dpadX = axes[6] ?? 0;
      const dpadY = axes[7] ?? 0;
      next.left = dpadX < -0.5;
      next.right = dpadX > 0.5;
      next.up = dpadY < -0.5;
      next.down = dpadY > 0.5;
    } else {
      // Padrão W3C / XInput (Xbox 360 / One / Series)
      next.potion = btnDown(6);
      next.ultimate = btnDown(7) || (next.sword && next.shield);
      next.back = btnDown(8);
      next.start = btnDown(9);
      next.crouch = btnDown(10);
      next.synergy = btnDown(11);
      next.up = btnDown(12) || (axes[7] ?? 0) < -0.5;
      next.down = btnDown(13) || (axes[7] ?? 0) > 0.5;
      next.left = btnDown(14) || (axes[6] ?? 0) < -0.5;
      next.right = btnDown(15) || (axes[6] ?? 0) > 0.5;
    }

    // Analógico esquerdo com deadzone radial anti-drift
    const rawAx = axes[0] ?? 0;
    const rawAy = axes[1] ?? 0;
    const mag = Math.hypot(rawAx, rawAy);

    let mx = 0;
    let my = 0;
    if (mag > DEADZONE) {
      const scaled = Math.min(1, (mag - DEADZONE) / (1 - DEADZONE));
      mx = (rawAx / mag) * scaled;
      my = (rawAy / mag) * scaled;
    }

    // D-Pad sobrepõe como digital puro se pressionado
    const dX = (next.right ? 1 : 0) - (next.left ? 1 : 0);
    const dY = (next.down ? 1 : 0) - (next.up ? 1 : 0);
    if (dX !== 0 || dY !== 0) {
      const dLen = Math.hypot(dX, dY);
      mx = dX / dLen;
      my = dY / dLen;
    }

    // Também expõe direções digitais a partir do analógico para menus
    if (rawAy < -0.55) next.up = true;
    if (rawAy > 0.55) next.down = true;
    if (rawAx < -0.55) next.left = true;
    if (rawAx > 0.55) next.right = true;

    this.moveVector = { x: mx, y: my };
    this.currState = next;
    this.lastPollTime = now;
  }

  isDown(action) {
    return Boolean(this.currState[action]);
  }

  justPressed(action) {
    return Boolean(this.currState[action] && !this.prevState[action]);
  }

  consumeAction(action) {
    this.prevState[action] = true;
  }

  getMoveVector() {
    return this.moveVector;
  }

  /**
   * Retorna direção de navegação em menus com auto-repetição controlada
   * ao segurar D-Pad ou Analógico Esquerdo no Xbox 360.
   */
  justNavigated(dir, now = performance.now()) {
    const down = this.isDown(dir);
    const prev = Boolean(this.prevState[dir]);

    if (!down) {
      this.navHoldTimers[dir] = 0;
      return false;
    }

    if (!prev) {
      this.navHoldTimers[dir] = now + NAV_INITIAL_DELAY_MS;
      return true;
    }

    if (now >= this.navHoldTimers[dir]) {
      this.navHoldTimers[dir] = now + NAV_REPEAT_MS;
      return true;
    }

    return false;
  }

  /**
   * Vibração tátil (Force Feedback) para controles Xbox 360 / Xbox One compatíveis.
   */
  rumble(strong = 0.4, durationMs = 100, weak = strong * 0.7) {
    const pad = this.getActiveGamepad();
    const actuator = pad?.vibrationActuator;
    if (!actuator || typeof actuator.playEffect !== 'function') return;

    try {
      actuator.playEffect('dual-rumble', {
        startDelay: 0,
        duration: durationMs,
        weakMagnitude: Math.max(0, Math.min(1, weak)),
        strongMagnitude: Math.max(0, Math.min(1, strong)),
      }).catch(() => {});
    } catch (_err) {
      // Ignora silenciosamente se o navegador não suportar rumble
    }
  }
}

export const GamepadSystem = new GamepadSystemClass();
