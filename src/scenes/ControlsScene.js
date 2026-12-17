/**
 * ControlsScene: Tela de controles 16-bit SNES.
 * Mostra todas as teclas e mapeamento para controle Xbox 360, destacando a linha
 * correspondente em tempo real quando o jogador testa o teclado ou o controle.
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { CONTROL_ROWS } from '../data/controls.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem, GAMEPAD_ACTIONS } from '../systems/GamepadSystem.js';
import { InputDevice } from '../systems/InputDevice.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';

export class ControlsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ControlsScene' });
  }

  init(data) {
    this.returnTo = data?.returnTo || 'TitleScene';
    this.selectedMode = InputDevice.current || 'keyboard';
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);

    this.skyLayer = this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg_sky').setOrigin(0, 0);
    this._bgOverlay = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.DARK_NAVY, 0.72).setOrigin(0, 0);

    // Cabeçalho com seletor de dispositivo (Teclado / Controle / Android Touch)
    UIBuilder.drawPanel(this, 10, 4, 300, 36, { borderColor: PALETTE.BRIGHT_GOLD, depth: 5 });
    UIBuilder.createText(this, centerX(), 9, 'ESCOLHA SEU MODO DE CONTROLE', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 7,
    });

    const modes = [
      { id: 'keyboard', label: 'TECLADO', x: 22 },
      { id: 'gamepad', label: 'CONTROLE', x: 118 },
      { id: 'touch', label: 'ANDROID', x: 214 },
    ];
    this.modeButtons = modes.map((m) => {
      const box = this.add.rectangle(m.x, 21, 86, 15, PALETTE.DARK_NAVY, 0.95)
        .setOrigin(0, 0).setDepth(7);
      const txt = UIBuilder.createText(this, m.x + 43, 25, m.label, {
        color: PALETTE.WHITE, originX: 0.5, depth: 8,
      });
      const zone = this.add.zone(m.x, 21, 86, 15).setOrigin(0, 0).setDepth(15).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => {
        AudioSystem.playConfirm(this);
        this.applySelectedMode(m.id);
      });
      return { ...m, box, txt, zone };
    });

    // Painel da tabela adaptada ao periférico escolhido
    UIBuilder.drawPanel(this, 10, 44, 300, 162, { borderColor: PALETTE.WHITE, depth: 5 });

    UIBuilder.createText(this, 18, 50, 'AÇÃO', { color: PALETTE.CYAN, depth: 8 });
    this.modeColTitle = UIBuilder.createText(this, 162, 50, 'COMANDO', { color: PALETTE.LIME, depth: 8 });

    const div = this.add.graphics().setDepth(7);
    div.lineStyle(1, PALETTE.MID_NAVY, 1);
    div.lineBetween(16, 60, 304, 60);

    // Renderizar linhas de controles adaptadas ao modo selecionado
    this.renderedRows = CONTROL_ROWS.map((row, idx) => {
      const y = 65 + idx * 15;

      if (idx % 2 === 1) {
        const stripe = this.add.graphics().setDepth(6);
        stripe.fillStyle(PALETTE.DARK_NAVY, 0.45);
        stripe.fillRect(14, y - 2, 292, 13);
      }

      const highlight = this.add.graphics().setDepth(6.5);

      const actionTxt = UIBuilder.createText(this, 18, y, row.action, {
        color: PALETTE.WHITE,
        depth: 8,
      });
      const cmdTxt = UIBuilder.createText(this, 162, y, row.keysLabel, {
        color: PALETTE.BRIGHT_GOLD,
        depth: 8,
      });

      return { row, y, highlight, actionTxt, cmdTxt, timer: null };
    });

    this.feedbackTxt = UIBuilder.createText(this, 12, 215, '', {
      color: PALETTE.CREAM,
      depth: 10,
    });
    this.applySelectedMode(this.selectedMode, false);

    // Botão clicável [VOLTAR]
    UIBuilder.drawPanel(this, 244, 210, 66, 20, { borderColor: PALETTE.BRIGHT_GOLD, depth: 10 });
    UIBuilder.createText(this, 277, 216, 'VOLTAR', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 12,
    });
    const backZone = this.add
      .zone(244, 210, 66, 20)
      .setOrigin(0, 0)
      .setInteractive({ useHandCursor: true })
      .setDepth(15);
    backZone.on('pointerdown', () => this.goBack());

    this.canExitPadAt = this.time.now + 220;

    // Escuta qualquer tecla para destacar a linha correspondente
    const keyMap = this.buildCodeLookup();
    const onKeyDown = (event) => {
      if (event.code === 'Tab') {
        event.preventDefault();
      }

      const token = keyMap[event.code];
      if (token) {
        const matchedIdx = this.renderedRows.findIndex((r) =>
          r.row.testKeyCodes.includes(token)
        );
        if (matchedIdx !== -1) {
          this.flashRow(matchedIdx, 'Teclado');
          AudioSystem.playCursor(this);
        }
      }

      if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
        const order = ['keyboard', 'gamepad', 'touch'];
        const curIdx = Math.max(0, order.indexOf(this.selectedMode));
        const nextIdx = (curIdx + (event.code === 'ArrowRight' ? 1 : order.length - 1)) % order.length;
        AudioSystem.playCursor(this);
        this.applySelectedMode(order[nextIdx]);
        return;
      }

      if (event.code === 'Escape' || event.code === 'Backspace' || event.code === 'KeyC') {
        this.goBack();
      }
    };

    this.input.keyboard.on('keydown', onKeyDown);
    this.events.once('shutdown', () => {
      this.input?.keyboard?.off('keydown', onKeyDown);
    });

    // Centraliza toda a tela de controles na resolução widescreen 16:9
    const ox = Math.round((GAME_WIDTH - 320) / 2);
    this.children.list.forEach((child) => {
      if (child === this.skyLayer || child === this._bgOverlay) return;
      if (child.originX === 0.5 && Math.abs(child.x - centerX()) <= 2) return;
      child.x += ox;
    });
  }

  update(time, delta) {
    this.skyLayer.tilePositionX += 0.08 * (delta / 16.6667);

    // Teste em tempo real dos botões e analógico do controle Xbox 360
    GAMEPAD_ACTIONS.forEach((action) => {
      if (!GamepadSystem.justPressed(action)) return;
      const matchedIdx = this.renderedRows.findIndex((r) =>
        (r.row.padActions || []).includes(action)
      );
      if (matchedIdx !== -1) {
        this.flashRow(matchedIdx, 'Xbox 360');
        AudioSystem.playCursor(this);
      }
      if (time >= this.canExitPadAt && (action === 'start' || action === 'back')) {
        this.goBack();
      }
    });
  }

  applySelectedMode(mode, persist = true) {
    this.selectedMode = mode;
    InputDevice.set(mode, persist);
    const colTitle = mode === 'gamepad' ? 'CONTROLE (XBOX/PAD)' : mode === 'touch' ? 'BOTÕES ANDROID' : 'TECLADO (PC)';
    const colColor = mode === 'gamepad' ? PALETTE.LIME : mode === 'touch' ? PALETTE.CYAN : PALETTE.BRIGHT_GOLD;
    this.modeColTitle?.setText(colTitle).setTint(colColor);

    this.modeButtons?.forEach((b) => {
      const active = b.id === mode;
      b.box.setFillStyle(active ? 0x1e3a5f : PALETTE.DARK_NAVY, 0.96);
      b.box.setStrokeStyle(1.5, active ? PALETTE.BRIGHT_GOLD : PALETTE.MID_NAVY, 1);
      b.txt.setTint(active ? PALETTE.BRIGHT_GOLD : PALETTE.LIGHT_SILVER);
    });

    this.renderedRows?.forEach((item) => {
      const label = mode === 'gamepad'
        ? item.row.xboxLabel
        : mode === 'touch'
          ? item.row.touchLabel
          : item.row.keysLabel;
      item.cmdTxt.setText(label).setTint(colColor);
    });

    const hint = mode === 'gamepad'
      ? (GamepadSystem.isConnected() ? `${GamepadSystem.getPadLabel()} ativo! Start: Voltar` : 'Modo Controle ativo! Conecte seu controle.')
      : mode === 'touch'
        ? 'Modo Android Touch ativo! Botões na tela.'
        : 'Modo Teclado ativo! Teste teclas ou [ESC]';
    this.feedbackTxt?.setText(hint).setTint(colColor);
  }

  buildCodeLookup() {
    return {
      ArrowUp: 'UP',
      ArrowDown: 'DOWN',
      ArrowLeft: 'LEFT',
      ArrowRight: 'RIGHT',
      KeyW: 'W',
      KeyA: 'A',
      KeyS: 'S',
      KeyD: 'D',
      KeyZ: 'Z',
      Enter: 'ENTER',
      KeyX: 'X',
      KeyC: 'C',
      KeyV: 'V',
      KeyR: 'R',
      ShiftLeft: 'SHIFT',
      ShiftRight: 'SHIFT',
      Digit1: 'ONE',
      Digit2: 'TWO',
      Digit3: 'THREE',
      Digit4: 'FOUR',
      Digit5: 'FIVE',
      Digit6: 'SIX',
      Digit7: 'SEVEN',
      Digit8: 'EIGHT',
      KeyQ: 'Q',
      Space: 'SPACE',
      KeyE: 'E',
      Tab: 'TAB',
      Escape: 'ESC',
    };
  }

  flashRow(idx, source = 'Teclado') {
    const entry = this.renderedRows[idx];
    if (!entry) return;

    entry.highlight.clear();
    entry.highlight.fillStyle(PALETTE.MID_GREEN, 0.55);
    entry.highlight.fillRect(14, entry.y - 2, 292, 13);
    entry.actionTxt.setTint(PALETTE.LIME);
    this.feedbackTxt.setText(`${source}: ${entry.row.action}`).setTint(PALETTE.LIME);

    if (entry.timer) entry.timer.remove();
    entry.timer = this.time.delayedCall(450, () => {
      if (!this.sys || !this.sys.isActive()) return;
      entry.highlight.clear();
      entry.actionTxt.setTint(PALETTE.WHITE);
    });
  }

  goBack() {
    AudioSystem.playCancel(this);
    this.scene.start(this.returnTo);
  }
}
