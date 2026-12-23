/**
 * DialogSystem: Caixas de diálogo estilo SNES (Chrono Trigger / Zelda ALTTP).
 * Suporta retrato 32x32, placa do falante, efeito typewriter com blips 16-bit,
 * quebra automática de linha e avanço por teclado ou clique.
 */

import { InputDevice } from './InputDevice.js';
import { PALETTE, GAME_WIDTH } from '../data/palette.js';
import { AudioSystem } from './AudioSystem.js';
import { AUDIO_EVENTS } from './MultiverseAudioManager.js';
import { GamepadSystem } from './GamepadSystem.js';
import { UIBuilder } from './UIBuilder.js';
import { VigiaSystem } from './VigiaSystem.js';

function wrapTextLines(rawText, maxChars = 39) {
  const paragraphs = String(rawText || '').split('\n');
  const lines = [];

  paragraphs.forEach((para) => {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      return;
    }
    let current = '';
    words.forEach((word) => {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    });
    if (current) lines.push(current);
  });

  return lines.slice(0, 3).join('\n');
}

class DialogSystemClass {
  constructor() {
    this.isOpen = false;
    this.lastClosedAt = -9999;
    this._queue = Promise.resolve();
  }

  isRecentlyClosed(scene, windowMs = 140) {
    const now = scene?.time?.now ?? 0;
    return now >= this.lastClosedAt && now - this.lastClosedAt < windowMs;
  }

  /**
   * Exibe sequência de páginas de diálogo em fila única (evita sobreposições).
   * Cada item: { speaker, portrait (0..9 ou null), color, text }
   */
  show(scene, pages) {
    if (!pages || pages.length === 0) return Promise.resolve();
    const task = () => this._showInternal(scene, pages);
    const nextPromise = this._queue.then(task, task);
    this._queue = nextPromise.catch(() => {});
    return nextPromise;
  }

  _showInternal(scene, pages) {
    if (!scene?.sys?.isActive?.()) return Promise.resolve();
    // Evita conflito de teclas [E]/[Enter] com banners flutuantes do Vigia
    if (VigiaSystem.isActive && !VigiaSystem.isPausedModal) {
      VigiaSystem.dismissActive();
    }
    this.isOpen = true;
    scene.game?.events?.emit(AUDIO_EVENTS.DIALOGUE_STARTED, { fator: 0.4 });

    return new Promise((resolve) => {
      let pageIdx = 0;
      let fullText = '';
      let charIdx = 0;
      let isTyping = true;
      let timer = null;
      let finished = false;

      // Painel principal SNES centralizado em 16:9 no rodapé da tela
      const boxW = 360;
      const boxX = Math.round((GAME_WIDTH - boxW) / 2);
      const box = UIBuilder.drawPanel(scene, boxX, 166, boxW, 68, {
        borderColor: PALETTE.WHITE,
        depth: 12000,
      });

      // Moldura do retrato 32x32
      const portFrame = scene.add.graphics().setDepth(12001).setScrollFactor(0);
      portFrame.fillStyle(PALETTE.DARK_NAVY, 1);
      portFrame.fillRect(boxX + 7, 174, 36, 36);
      portFrame.lineStyle(1, PALETTE.BRIGHT_GOLD, 1);
      portFrame.strokeRect(boxX + 7, 174, 36, 36);

      const portrait = scene.add
        .sprite(boxX + 25, 192, 'portraits', 0)
        .setDepth(12002)
        .setScrollFactor(0);

      // Placa do falante
      const nameBadge = scene.add.graphics().setDepth(12002).setScrollFactor(0);
      const speakerTxt = UIBuilder.createText(scene, boxX + 54, 159, '', {
        color: PALETTE.BRIGHT_GOLD,
        depth: 12003,
      });

      // Texto do diálogo
      const bodyTxt = UIBuilder.createText(scene, boxX + 50, 177, '', {
        color: PALETTE.WHITE,
        depth: 12003,
      });
      bodyTxt.main.setLineSpacing(3);
      if (bodyTxt.shadow) bodyTxt.shadow.setLineSpacing(3);

      // Seta piscante indicando que a página acabou
      const nextArrow = UIBuilder.createText(scene, boxX + boxW - 14, 220, '>>', {
        color: PALETTE.BRIGHT_GOLD,
        originX: 1,
        depth: 12004,
      });
      nextArrow.setVisible(false);

      const arrowTween = scene.tweens.add({
        targets: [nextArrow.main, nextArrow.shadow].filter(Boolean),
        x: '+=2',
        duration: 320,
        yoyo: true,
        repeat: -1,
      });

      const clickZone = scene.add
        .zone(boxX, 166, boxW, 68)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(12010)
        .setInteractive({ useHandCursor: true });

      const canAcceptInputAt = (scene.time?.now || 0) + 150;

      const onPadUpdate = () => {
        if (finished || (scene.time?.now || 0) < canAcceptInputAt) return;
        if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('light')) {
          GamepadSystem.consumeAction('confirm');
          GamepadSystem.consumeAction('light');
          advance();
        }
      };

      const onShutdown = () => {
        this._queue = Promise.resolve();
        if (!finished) cleanup();
      };

      const cleanup = () => {
        if (finished) return;
        finished = true;
        if (timer) timer.remove();
        arrowTween.stop();
        scene.input?.keyboard?.off('keydown', onKeyDown);
        scene.events?.off('update', onPadUpdate);
        scene.events?.off('shutdown', onShutdown);
        clickZone.destroy();
        box.destroy();
        portFrame.destroy();
        portrait.destroy();
        nameBadge.destroy();
        speakerTxt.destroy();
        bodyTxt.destroy();
        nextArrow.destroy();
        this.lastClosedAt = scene.time?.now || 0;
        this.isOpen = false;
        scene.game?.events?.emit(AUDIO_EVENTS.DIALOGUE_ENDED);
        resolve();
      };

      const renderPage = () => {
        const page = pages[pageIdx];
        const speaker = page.speaker || 'Sistema';
        const speakerColor = page.color || PALETTE.BRIGHT_GOLD;
        const portFrameIdx = typeof page.portrait === 'number' ? page.portrait : 5;

        const portSheet = page.portraitSheet || 'portraits';
        const prevKey = `${portrait.texture?.key}_${portrait.frame?.name}`;
        portrait.setTexture(portSheet, portFrameIdx);
        portrait.setDisplaySize(34, 34);
        if (`${portSheet}_${portFrameIdx}` !== prevKey) {
          portrait.setAlpha(0.35);
          scene.tweens.add({ targets: portrait, alpha: 1, duration: 150, ease: 'Sine.easeOut' });
        }

        // Moldura 32-bit com cor dinâmica do falante
        portFrame.clear();
        portFrame.fillStyle(0x070a14, 1);
        portFrame.fillRect(boxX + 6, 173, 38, 38);
        portFrame.lineStyle(1.5, speakerColor, 0.95);
        portFrame.strokeRect(boxX + 6, 173, 38, 38);
        portFrame.lineStyle(1, PALETTE.WHITE, 0.28);
        portFrame.strokeRect(boxX + 7.5, 174.5, 35, 35);

        speakerTxt.setText(speaker).setTint(speakerColor);

        const badgeW = Math.min(220, speaker.length * 6 + 14);
        nameBadge.clear();
        nameBadge.fillStyle(0x090d1a, 0.96);
        nameBadge.fillRect(boxX + 48, 156, badgeW, 13);
        nameBadge.fillStyle(speakerColor, 0.95);
        nameBadge.fillRect(boxX + 48, 156, 3, 13);
        nameBadge.lineStyle(1, speakerColor, 0.85);
        nameBadge.strokeRect(boxX + 48, 156, badgeW, 13);

        fullText = wrapTextLines(InputDevice.adapt(page.text), 48);
        charIdx = 0;
        isTyping = true;
        nextArrow.setVisible(false);
        bodyTxt.setText('');

        if (timer) timer.remove();
        timer = scene.time.addEvent({
          delay: 16,
          loop: true,
          callback: () => {
            if (charIdx < fullText.length) {
              charIdx += 1;
              bodyTxt.setText(fullText.slice(0, charIdx));
              const ch = fullText[charIdx - 1];
              if (ch && ch !== ' ' && ch !== '\n' && charIdx % 2 === 1) {
                AudioSystem.playTalk(scene);
              }
            } else {
              isTyping = false;
              nextArrow.setVisible(true);
              timer.remove();
            }
          },
        });
      };

      const advance = () => {
        if (finished) return;
        if (isTyping) {
          if (timer) timer.remove();
          charIdx = fullText.length;
          bodyTxt.setText(fullText);
          isTyping = false;
          nextArrow.setVisible(true);
          return;
        }
        AudioSystem.playCursor(scene);
        pageIdx += 1;
        if (pageIdx >= pages.length) {
          cleanup();
        } else {
          renderPage();
        }
      };

      const onKeyDown = (event) => {
        if (finished || (scene.time?.now || 0) < canAcceptInputAt) return;
        if (['KeyZ', 'Enter', 'Space', 'KeyE'].includes(event.code)) {
          event.stopPropagation?.();
          event.stopImmediatePropagation?.();
          advance();
        }
      };

      clickZone.on('pointerdown', () => {
        if ((scene.time?.now || 0) >= canAcceptInputAt) advance();
      });
      scene.input.keyboard.on('keydown', onKeyDown);
      scene.events.on('update', onPadUpdate);
      scene.events.once('shutdown', onShutdown);

      renderPage();
    });
  }

  /**
   * Exibe janela de escolha SNES com retrato + opções navegáveis por Teclado, Mouse e Xbox 360.
   */
  askChoice(scene, promptPage, choices) {
    const task = () => this._askChoiceInternal(scene, promptPage, choices);
    const nextPromise = this._queue.then(task, task);
    this._queue = nextPromise.catch(() => {});
    return nextPromise;
  }

  _askChoiceInternal(scene, promptPage, choices) {
    if (!scene?.sys?.isActive?.()) return Promise.resolve(choices?.[0]?.id ?? null);
    if (VigiaSystem.isActive && !VigiaSystem.isPausedModal) {
      VigiaSystem.dismissActive();
    }
    this.isOpen = true;
    return new Promise((resolve) => {
      let finished = false;
      const boxW = 360;
      const boxX = Math.round((GAME_WIDTH - boxW) / 2);
      const box = UIBuilder.drawPanel(scene, boxX, 166, boxW, 68, {
        borderColor: PALETTE.BRIGHT_GOLD,
        depth: 12000,
      });

      const portFrame = scene.add.graphics().setDepth(12001).setScrollFactor(0);
      portFrame.fillStyle(PALETTE.DARK_NAVY, 1);
      portFrame.fillRect(boxX + 7, 174, 36, 36);
      portFrame.lineStyle(1, PALETTE.BRIGHT_GOLD, 1);
      portFrame.strokeRect(boxX + 7, 174, 36, 36);

      const portrait = scene.add
        .sprite(boxX + 25, 192, promptPage.portraitSheet || 'portraits', promptPage.portrait ?? 5)
        .setDisplaySize(34, 34)
        .setDepth(12002)
        .setScrollFactor(0);

      const speakerTxt = UIBuilder.createText(scene, boxX + 50, 172, promptPage.speaker || 'Escolha', {
        color: promptPage.color || PALETTE.BRIGHT_GOLD,
        depth: 12003,
      });
      const bodyTxt = UIBuilder.createText(scene, boxX + 50, 185, wrapTextLines(promptPage.text, 48), {
        color: PALETTE.WHITE,
        depth: 12003,
      });

      const maxLabelLen = choices.reduce((m, c) => Math.max(m, String(c.label || '').length), 18);
      const menuH = 16 + choices.length * 18;
      const menuY = 158 - menuH;
      const menuW = Math.min(boxW, Math.max(190, maxLabelLen * 6 + 38));
      const menuX = boxX + boxW - menuW;
      const choicePanel = UIBuilder.drawPanel(scene, menuX, menuY, menuW, menuH, {
        borderColor: PALETTE.CYAN,
        depth: 12005,
      });

      let menu = null;
      const finishChoice = (chosenId) => {
        if (finished) return;
        finished = true;
        scene.events?.off('shutdown', onShutdown);
        GamepadSystem.consumeAction('confirm');
        menu?.destroy?.();
        choicePanel?.destroy?.();
        box?.destroy?.();
        portFrame?.destroy?.();
        portrait?.destroy?.();
        speakerTxt?.destroy?.();
        bodyTxt?.destroy?.();
        this.lastClosedAt = scene.time?.now || 0;
        this.isOpen = false;
        resolve(chosenId);
      };

      const onShutdown = () => {
        this._queue = Promise.resolve();
        finishChoice(choices?.[0]?.id ?? null);
      };
      scene.events.once('shutdown', onShutdown);

      menu = UIBuilder.createMenu(
        scene,
        choices.map((c) => ({ id: c.id, label: c.label, enabled: true })),
        {
          startX: menuX + 24,
          startY: menuY + 10,
          spacingY: 18,
          hitWidth: menuW - 28,
          depth: 12008,
          onSelect: (chosen) => finishChoice(chosen.id),
        }
      );
    });
  }
}

export const DialogSystem = new DialogSystemClass();
