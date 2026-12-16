/**
 * Construtor reutilizável de janelas, textos pixelados, barras e menus
 * no estilo RPG clássico de Super Nintendo (FF6 / Chrono Trigger).
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { AudioSystem } from './AudioSystem.js';
import { GamepadSystem } from './GamepadSystem.js';

export const UIBuilder = {
  /**
   * Desenha uma janela RPG azul/dourada com borda dupla pixelada.
   */
  drawPanel(scene, x, y, width, height, options = {}) {
    const {
      borderColor = PALETTE.WHITE,
      innerColor = PALETTE.MID_NAVY,
      topColor = PALETTE.UI_BG_TOP,
      bottomColor = PALETTE.UI_BG_BOTTOM,
      alpha = 0.94,
      depth = 10,
      scrollFactor = 0,
    } = options;

    const gfx = scene.add.graphics();
    gfx.setDepth(depth);
    gfx.setScrollFactor(scrollFactor);

    // Sombra projetada estilo GBA (Minish Cap / Golden Sun)
    gfx.fillStyle(PALETTE.BLACK, 0.45);
    gfx.fillRect(x + 2, y + 2, width, height);

    // Fundo com gradiente vertical 16-bit GBA
    gfx.fillGradientStyle(topColor, topColor, bottomColor, bottomColor, alpha);
    gfx.fillRect(x + 2, y + 2, width - 4, height - 4);

    // Contorno externo escuro
    gfx.lineStyle(1, PALETTE.BLACK, 1);
    gfx.strokeRect(x, y, width, height);

    // Borda clara estilo GBA 16-bit
    gfx.lineStyle(1, borderColor, 1);
    gfx.strokeRect(x + 1, y + 1, width - 2, height - 2);

    // Brilho superior interno 1px (acabamento polido)
    gfx.fillStyle(PALETTE.WHITE, 0.16);
    gfx.fillRect(x + 3, y + 3, width - 6, 1);

    // Linha interna de relevo
    gfx.lineStyle(1, innerColor, 1);
    gfx.strokeRect(x + 2, y + 2, width - 4, height - 4);

    // Rebites dourados sutis nos 4 cantos
    gfx.fillStyle(PALETTE.BRIGHT_GOLD, 1);
    gfx.fillRect(x + 1, y + 1, 2, 2);
    gfx.fillRect(x + width - 3, y + 1, 2, 2);
    gfx.fillRect(x + 1, y + height - 3, 2, 2);
    gfx.fillRect(x + width - 3, y + height - 3, 2, 2);

    return gfx;
  },

  /**
   * Cria texto bitmap 16-bit com sombra de 1px para máxima legibilidade.
   */
  createText(scene, x, y, content, options = {}) {
    const {
      size = 8,
      color = PALETTE.WHITE,
      originX = 0,
      originY = 0,
      depth = 12,
      scrollFactor = 0,
      shadow = true,
      align = 0,
    } = options;

    const scaleOffset = size >= 16 ? 2 : 1;
    let shadowObj = null;

    if (shadow) {
      shadowObj = scene.add
        .bitmapText(x + scaleOffset, y + scaleOffset, 'snes', content, size, align)
        .setOrigin(originX, originY)
        .setTint(PALETTE.BLACK)
        .setDepth(depth)
        .setScrollFactor(scrollFactor);
    }

    const mainObj = scene.add
      .bitmapText(x, y, 'snes', content, size, align)
      .setOrigin(originX, originY)
      .setTint(color)
      .setDepth(depth + 0.1)
      .setScrollFactor(scrollFactor);

    return {
      main: mainObj,
      shadow: shadowObj,
      setText(newText) {
        mainObj.setText(newText);
        if (shadowObj) shadowObj.setText(newText);
        return this;
      },
      setTint(newColor) {
        mainObj.setTint(newColor);
        return this;
      },
      setAlpha(a) {
        mainObj.setAlpha(a);
        if (shadowObj) shadowObj.setAlpha(a);
        return this;
      },
      setVisible(v) {
        mainObj.setVisible(v);
        if (shadowObj) shadowObj.setVisible(v);
        return this;
      },
      setPosition(nx, ny) {
        mainObj.setPosition(nx, ny);
        if (shadowObj) shadowObj.setPosition(nx + scaleOffset, ny + scaleOffset);
        return this;
      },
      setScrollFactor(sx, sy = sx) {
        mainObj.setScrollFactor(sx, sy);
        if (shadowObj) shadowObj.setScrollFactor(sx, sy);
        return this;
      },
      setDepth(d) {
        if (shadowObj) shadowObj.setDepth(d);
        mainObj.setDepth(d + 0.1);
        return this;
      },
      destroy() {
        mainObj.destroy();
        if (shadowObj) shadowObj.destroy();
      },
    };
  },

  /**
   * Desenha barra de status pixelada (HP, Ultimate, Atributos).
   */
  drawBar(gfx, x, y, width, height, ratio, fillColor, bgColor = PALETTE.DARK_NAVY) {
    const clamped = Math.max(0, Math.min(1, ratio));
    const innerW = Math.max(0, width - 2);
    const fillW = Math.round(innerW * clamped);

    gfx.fillStyle(PALETTE.BLACK, 1);
    gfx.fillRect(x, y, width, height);

    gfx.fillStyle(bgColor, 1);
    gfx.fillRect(x + 1, y + 1, innerW, height - 2);

    if (fillW > 0) {
      gfx.fillStyle(fillColor, 1);
      gfx.fillRect(x + 1, y + 1, fillW, height - 2);
      // Brilho superior 1px estilo SNES
      gfx.fillStyle(PALETTE.WHITE, 0.25);
      gfx.fillRect(x + 1, y + 1, fillW, 1);
    }
  },

  /**
   * Cria menu interativo com cursor animado, teclado e mouse.
   */
  createMenu(scene, items, options = {}) {
    const {
      startX = 110,
      startY = 140,
      spacingY = 16,
      hitWidth = 130,
      depth = 20,
      initialIndex = 0,
      onSelect = () => {},
      onFocusChange = () => {},
    } = options;

    let selectedIndex = Math.max(0, Math.min(items.length - 1, initialIndex));
    // Se o item inicial estiver desabilitado, avança para o primeiro habilitado
    if (items[selectedIndex] && items[selectedIndex].enabled === false) {
      const firstValid = items.findIndex((it) => it.enabled !== false);
      if (firstValid !== -1) selectedIndex = firstValid;
    }

    const cursor = scene.add
      .sprite(startX - 14, startY + selectedIndex * spacingY + 4, 'ui_icons', 0)
      .setDepth(depth + 2)
      .setScrollFactor(0);

    // Animação sutil de flutuação horizontal do cursor SNES
    const cursorTween = scene.tweens.add({
      targets: cursor,
      x: startX - 11,
      duration: 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const renderedItems = items.map((item, idx) => {
      const y = startY + idx * spacingY;
      const enabled = item.enabled !== false;
      const labelObj = UIBuilder.createText(scene, startX, y, item.label, {
        color: enabled ? PALETTE.WHITE : PALETTE.MID_SLATE,
        depth,
      });

      let tagObj = null;
      if (item.tag) {
        tagObj = UIBuilder.createText(scene, startX + hitWidth - 4, y + 1, item.tag, {
          color: enabled ? PALETTE.BRIGHT_GOLD : PALETTE.DARK_SLATE,
          originX: 1,
          depth,
        });
      }

      const zone = scene.add
        .zone(startX - 16, y - 2, hitWidth + 20, spacingY - 1)
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: enabled })
        .setDepth(depth + 3)
        .setScrollFactor(0);

      zone.on('pointerover', () => {
        if (selectedIndex !== idx) {
          setFocus(idx, true);
        }
      });

      zone.on('pointerdown', () => {
        setFocus(idx, false);
        triggerSelect();
      });

      return { item, labelObj, tagObj, zone, y };
    });

    function refreshVisuals() {
      renderedItems.forEach(({ item, labelObj, y }, idx) => {
        const enabled = item.enabled !== false;
        const isSelected = idx === selectedIndex;
        if (!enabled) {
          labelObj.setTint(PALETTE.MID_SLATE);
        } else if (isSelected) {
          labelObj.setTint(PALETTE.BRIGHT_GOLD);
        } else {
          labelObj.setTint(PALETTE.WHITE);
        }
        if (isSelected) {
          cursor.y = y + 4;
        }
      });
    }

    function setFocus(newIdx, playSound = true) {
      selectedIndex = (newIdx + items.length) % items.length;
      if (playSound) AudioSystem.playCursor(scene);
      refreshVisuals();
      onFocusChange(items[selectedIndex], selectedIndex);
    }

    function move(delta) {
      const next = (selectedIndex + delta + items.length) % items.length;
      setFocus(next, true);
    }

    function triggerSelect() {
      const current = items[selectedIndex];
      if (!current) return;
      GamepadSystem.consumeAction('confirm');
      canAcceptPadAt = (scene.time?.now || 0) + 180;
      if (current.enabled === false) {
        AudioSystem.playCancel(scene);
        onSelect(current, selectedIndex, false);
        return;
      }
      AudioSystem.playConfirm(scene);
      onSelect(current, selectedIndex, true);
    }

    refreshVisuals();

    let active = true;
    let canAcceptPadAt = (scene.time?.now || 0) + 160;

    const onKeyDown = (event) => {
      if (!active) return;
      const code = event.code;
      if (code === 'ArrowUp' || code === 'KeyW') {
        move(-1);
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        move(1);
      } else if (
        (scene.time?.now || 0) >= canAcceptPadAt &&
        (code === 'Enter' || code === 'KeyZ' || code === 'KeyE' || code === 'Space')
      ) {
        event.stopPropagation?.();
        event.stopImmediatePropagation?.();
        triggerSelect();
      }
    };

    const onPadUpdate = (time) => {
      if (!active) return;
      const now = time || performance.now();
      if (GamepadSystem.justNavigated('up', now)) {
        move(-1);
      } else if (GamepadSystem.justNavigated('down', now)) {
        move(1);
      } else if (
        (scene.time?.now || 0) >= canAcceptPadAt &&
        GamepadSystem.justPressed('confirm')
      ) {
        triggerSelect();
      }
    };

    scene.input.keyboard.on('keydown', onKeyDown);
    scene.events.on('update', onPadUpdate);

    const controller = {
      setActive(val) {
        active = val;
        cursor.setVisible(val);
        if (val) {
          canAcceptPadAt = (scene.time?.now || 0) + 160;
        }
      },
      setItemEnabled(id, enabled, newTag = null) {
        const entry = renderedItems.find((r) => r.item.id === id);
        if (!entry) return;
        entry.item.enabled = enabled;
        if (newTag !== null && entry.tagObj) {
          entry.tagObj.setText(newTag);
          entry.tagObj.setTint(enabled ? PALETTE.BRIGHT_GOLD : PALETTE.DARK_SLATE);
        }
        refreshVisuals();
      },
      destroy() {
        active = false;
        scene.input?.keyboard?.off('keydown', onKeyDown);
        scene.events?.off('update', onPadUpdate);
        cursorTween.stop();
        cursor.destroy();
        renderedItems.forEach((r) => {
          r.labelObj.destroy();
          if (r.tagObj) r.tagObj.destroy();
          r.zone.destroy();
        });
      },
    };

    scene.events.once('shutdown', () => controller.destroy());
    return controller;
  },

  /**
   * Exibe aviso rápido estilo SNES no topo/centro da tela.
   */
  showToast(scene, message, color = PALETTE.BRIGHT_GOLD, y = 22) {
    if (scene._activeToast) {
      scene._activeToast.timer?.remove?.();
      scene._activeToast.tween?.stop?.();
      scene._activeToast.panel?.destroy?.();
      scene._activeToast.text?.destroy?.();
      scene._activeToast = null;
    }

    const cleanMsg = String(message || '').slice(0, 48);
    const padding = 10;
    const boxW = Math.min(GAME_WIDTH - 12, cleanMsg.length * 6 + padding * 2);
    const boxX = Math.round((GAME_WIDTH - boxW) / 2);

    const panel = UIBuilder.drawPanel(scene, boxX, y, boxW, 20, {
      borderColor: color,
      depth: 13000,
    });
    const text = UIBuilder.createText(scene, GAME_WIDTH / 2, y + 6, cleanMsg, {
      color,
      originX: 0.5,
      depth: 13002,
    });

    const toastRef = { panel, text, timer: null, tween: null };
    scene._activeToast = toastRef;

    toastRef.timer = scene.time.delayedCall(1800, () => {
      if (!scene.sys || !scene.sys.isActive()) return;
      toastRef.tween = scene.tweens.add({
        targets: [panel, text.main, text.shadow].filter(Boolean),
        alpha: 0,
        duration: 280,
        onComplete: () => {
          panel.destroy();
          text.destroy();
          if (scene._activeToast === toastRef) {
            scene._activeToast = null;
          }
        },
      });
    });
  },
};

export function centerX() {
  return Math.round(GAME_WIDTH / 2);
}

export function centerY() {
  return Math.round(GAME_HEIGHT / 2);
}
