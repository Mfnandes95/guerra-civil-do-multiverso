/**
 * Ep3Minigames: Mini-games interativos 16-bit SNES do Episódio 3:
 * 1) RuneHackMinigame — Sequência rúnica de Andrey em terminais e drones caídos.
 * 2) LogicDuelMinigame — "Argumentação Lógica" de Andrey vs. Andrey-Livro (3 perguntas).
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP3_LOGIC_QUESTIONS } from '../data/scriptEp3.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';

const RUNE_KEYS = [
  { id: 'up', name: 'CIMA', color: PALETTE.CYAN, codes: ['ArrowUp', 'KeyW'] },
  { id: 'right', name: 'DIR', color: PALETTE.BRIGHT_GOLD, codes: ['ArrowRight', 'KeyD'] },
  { id: 'down', name: 'BAIXO', color: PALETTE.NEON_VIOLET, codes: ['ArrowDown', 'KeyS'] },
  { id: 'left', name: 'ESQ', color: PALETTE.LIME, codes: ['ArrowLeft', 'KeyA'] },
];

/**
 * Desenha uma seta pixelada 16-bit (a fonte bitmap 'snes' não possui glifos ▲►▼◄).
 */
function drawPixelArrow(gfx, cx, cy, dir, color, size = 6) {
  const drawShape = (ox, oy, fillColor) => {
    const x = cx + ox;
    const y = cy + oy;
    const stem = Math.max(2, Math.floor(size * 0.5));
    const halfStem = Math.floor(stem / 2);
    gfx.fillStyle(fillColor, 1);
    if (dir === 'up') {
      gfx.fillTriangle(x, y - size, x - size, y, x + size, y);
      gfx.fillRect(x - halfStem, y, stem, size);
    } else if (dir === 'down') {
      gfx.fillTriangle(x, y + size, x - size, y, x + size, y);
      gfx.fillRect(x - halfStem, y - size, stem, size);
    } else if (dir === 'left') {
      gfx.fillTriangle(x - size, y, x, y - size, x, y + size);
      gfx.fillRect(x, y - halfStem, size, stem);
    } else if (dir === 'right') {
      gfx.fillTriangle(x + size, y, x, y - size, x, y + size);
      gfx.fillRect(x - size, y - halfStem, size, stem);
    }
  };
  drawShape(1, 1, PALETTE.BLACK);
  drawShape(0, 0, color);
}

export const RuneHackMinigame = {
  /**
   * Abre o painel de sequência rúnica. Resolve `true` se o jogador completar a sequência.
   */
  run(scene, title = 'HACK RÚNICO — ANDREY', length = 4) {
    return new Promise((resolve) => {
      const d = 12200;
      const sequence = [];
      for (let i = 0; i < length; i += 1) {
        sequence.push(RUNE_KEYS[Phaser.Math.Between(0, RUNE_KEYS.length - 1)]);
      }

      let cursor = 0;
      let finished = false;
      const objs = [];

      const bg = scene.add
        .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.78)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(d)
        .setInteractive();
      objs.push(bg);

      const pw = 304;
      const ph = 134;
      const px = Math.round(centerX() - pw / 2);
      const py = 53;
      const panel = UIBuilder.drawPanel(scene, px, py, pw, ph, {
        borderColor: PALETTE.CYAN,
        depth: d + 1,
      });
      panel.setScrollFactor?.(0);
      objs.push(panel);

      const titleTxt = UIBuilder.createText(scene, centerX(), py + 11, title, {
        color: PALETTE.BRIGHT_GOLD,
        originX: 0.5,
        depth: d + 2,
      }).setScrollFactor(0);
      const subTxt = UIBuilder.createText(
        scene,
        centerX(),
        py + 27,
        'Sequência rúnica (WASD / Setas ou clique):',
        { color: PALETTE.LIGHT_SILVER, originX: 0.5, depth: d + 2 }
      ).setScrollFactor(0);
      objs.push(titleTxt, subTxt);

      // Slots da sequência com setas pixeladas visíveis
      const slotItems = [];
      const slotSpacing = length >= 5 ? 42 : 44;
      const startSlotX = centerX() - ((length - 1) * slotSpacing) / 2;
      sequence.forEach((rune, idx) => {
        const sx = Math.round(startSlotX + idx * slotSpacing);
        const sy = py + 58;
        const box = scene.add
          .rectangle(sx, sy, 32, 26, PALETTE.DARK_INDIGO, 1)
          .setStrokeStyle(2, rune.color, 0.9)
          .setScrollFactor(0)
          .setDepth(d + 2);
        const arrowGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 3);
        drawPixelArrow(arrowGfx, sx, sy, rune.id, rune.color, 6);
        objs.push(box, arrowGfx);
        slotItems.push({ box, arrowGfx, sx, sy, rune });
      });

      const statusTxt = UIBuilder.createText(scene, centerX(), py + 84, 'Aguardando entrada... [ESC] Sair', {
        color: PALETTE.WHITE,
        originX: 0.5,
        depth: d + 2,
      }).setScrollFactor(0);
      objs.push(statusTxt);

      const cleanup = (result) => {
        if (finished) return;
        finished = true;
        scene.input?.keyboard?.off('keydown', onKeyDown);
        objs.forEach((o) => o?.destroy?.());
        resolve(result);
      };

      const handleInput = (runeId) => {
        if (finished) return;
        const expected = sequence[cursor];
        if (runeId === expected.id) {
          AudioSystem.playConfirm(scene);
          const slot = slotItems[cursor];
          slot.box.setFillStyle(PALETTE.DARK_GREEN, 1);
          slot.box.setStrokeStyle(2, PALETTE.LIME, 1);
          slot.arrowGfx.clear();
          drawPixelArrow(slot.arrowGfx, slot.sx, slot.sy, slot.rune.id, PALETTE.LIME, 6);
          cursor += 1;
          if (cursor >= sequence.length) {
            statusTxt.setText('ACESSO LIBERADO!').setTint(PALETTE.LIME);
            AudioSystem.playSave(scene);
            scene.time.delayedCall(340, () => cleanup(true));
          } else {
            statusTxt.setText(`Runa ${cursor}/${sequence.length} aceita!`).setTint(PALETTE.CYAN);
          }
        } else {
          AudioSystem.playCancel(scene);
          cursor = 0;
          slotItems.forEach((s) => {
            s.box.setFillStyle(PALETTE.DARK_INDIGO, 1);
            s.box.setStrokeStyle(2, s.rune.color, 0.9);
            s.arrowGfx.clear();
            drawPixelArrow(s.arrowGfx, s.sx, s.sy, s.rune.id, s.rune.color, 6);
          });
          statusTxt.setText('Sequência incorreta! Tente novamente.').setTint(PALETTE.BRIGHT_RED);
        }
      };

      // Botões clicáveis no rodapé do painel (com mini-seta pixelada + texto)
      const btnStartX = centerX() - 96;
      RUNE_KEYS.forEach((rk, i) => {
        const bx = Math.round(btnStartX + i * 64);
        const by = py + 111;
        const btn = scene.add
          .rectangle(bx, by, 58, 18, PALETTE.MID_NAVY, 1)
          .setStrokeStyle(1, rk.color, 0.95)
          .setScrollFactor(0)
          .setDepth(d + 2)
          .setInteractive({ useHandCursor: true });
        const miniArrow = scene.add.graphics().setScrollFactor(0).setDepth(d + 3);
        drawPixelArrow(miniArrow, bx - 20, by, rk.id, rk.color, 3);
        const lbl = UIBuilder.createText(scene, bx + 6, by - 4, rk.name, {
          color: PALETTE.WHITE,
          originX: 0.5,
          depth: d + 3,
        }).setScrollFactor(0);
        btn.on('pointerdown', () => handleInput(rk.id));
        objs.push(btn, miniArrow, lbl);
      });

      const onKeyDown = (ev) => {
        if (finished) return;
        if (ev.code === 'Escape') {
          AudioSystem.playCancel(scene);
          cleanup(false);
          return;
        }
        const matched = RUNE_KEYS.find((r) => r.codes.includes(ev.code));
        if (matched) {
          ev.stopPropagation?.();
          handleInput(matched.id);
        }
      };

      scene.input.keyboard.on('keydown', onKeyDown);
    });
  },
};

export const LogicDuelMinigame = {
  /**
   * Abre uma das 3 perguntas lógicas do Duelo 7 (Andrey vs. Andrey-Livro).
   * Resolve `true` se o jogador acertar a refutação lógica.
   */
  async run(scene, questionIdx = 0) {
    const q = EP3_LOGIC_QUESTIONS[questionIdx % EP3_LOGIC_QUESTIONS.length];
    // Embaralha a ordem das opções para não ser sempre a primeira
    const shuffled = [...q.options].sort(() => Math.random() - 0.5);
    const choiceId = await DialogSystem.askChoice(
      scene,
      {
        speaker: 'Argumentação Lógica [Andrey]',
        text: q.prompt,
        color: PALETTE.SKY_HORIZON,
        portraitSheet: 'portraits_ep1',
        portrait: 5,
      },
      shuffled.map((opt) => ({ id: opt.id, label: opt.label }))
    );

    const chosen = q.options.find((o) => o.id === choiceId);
    const isCorrect = Boolean(chosen?.correct);
    if (isCorrect) {
      AudioSystem.playMirrorBreak(scene);
    } else {
      AudioSystem.playCancel(scene);
    }
    return isCorrect;
  },
};
