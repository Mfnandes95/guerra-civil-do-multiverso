/**
 * Ep3Minigames: Mini-games interativos 16-bit SNES do Episódio 3:
 * 1) RuneHackMinigame — Sequência rúnica de Andrey em terminais e drones caídos.
 * 2) LogicDuelMinigame — "Argumentação Lógica" de Andrey vs. Andrey-Livro (3 perguntas).
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP3_LOGIC_QUESTIONS, EP3_V27_CENA05_CORRIDA, EP3_V27_CENA15_DESTRUICAO_PONTE } from '../data/scriptEp3.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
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

// =============================================================================
// CENA 05 — RUA PRINCIPAL: A CORRIDA (CORRIDA [SHIFT] + CHICOTE DE MARYA [E])
// Puxar Jason sobre 4 crateras abertas pelos caças da Frota do Arquiteto!
// =============================================================================
export const AvenidaEscapeQTEMinigame = {
  async run(scene) {
    scene.inCutscene = true;
    scene.setHudVisible?.(false);
    try {
      AudioSystem.playMusic(scene, 'ep3_bombardeio');
      await scene.watcher.playDialogue(EP3_V27_CENA05_CORRIDA);

      await new Promise((resolve) => {
        const d = 12300;
        const objs = [];
        let finished = false;
        let progress = 0; // 0..100 até o Porto Dimensional
        let craterActive = false;
        let craterTimer = 0;
        let nextCraterIn = 1.6;
        let cratersCleared = 0;
        let sprintHeld = false;
        let animTime = 0;
        let whipFlash = 0;

        // Padrão estético 16-bit do Episódio 1: palco full-width (y: 44..156) + HUD no topo + QTE embaixo
        const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120614, 1)
          .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
        const stageGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 1);
        const hudBarGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 4);

        const title = UIBuilder.createText(scene, centerX(), 8, 'CENA 05 — AVENIDA EM COLAPSO (FUGA)', {
          color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 5,
        });
        const sub = UIBuilder.createText(scene, centerX(), 31, 'Segure [SHIFT] ou clique • [E/ESPAÇO] Chicote de Marya!', {
          color: PALETTE.CYAN, originX: 0.5, depth: d + 5,
        });

        // Sprites animados 16-bit do grupo correndo pela avenida + Caça da Frota rasgando o céu
        const runnerKeys = ['hero_marya', 'marcelo_lima', 'hero_acerola', 'hero_alves', 'hero_andrey', 'hero_mv', 'hero_jason'];
        const runnerSprites = runnerKeys.map((key, idx) =>
          scene.add.sprite(96 - idx * 14, 134, scene.textures.exists(key) ? key : 'marcelo_lima', 0)
            .setOrigin(0.5, 0.85).setScale(1.08).setScrollFactor(0).setDepth(d + 3)
        );
        const jetSpr = scene.textures.exists('ep3_caca_frota')
          ? scene.add.sprite(GAME_WIDTH + 30, 68, 'ep3_caca_frota', 0).setScale(0.95).setScrollFactor(0).setDepth(d + 3)
          : null;

        const embers = Array.from({ length: 16 }, (_, i) => ({
          x: (i * 29) % GAME_WIDTH,
          y: 48 + ((i * 19) % 102),
          vx: -40 - (i % 4) * 16,
          vy: -10 - (i % 3) * 8,
          color: i % 3 === 0 ? PALETTE.BRIGHT_RED : i % 2 === 0 ? PALETTE.ORANGE : PALETTE.BRIGHT_GOLD,
        }));

        // Painel QTE inferior (y: 162..230) para nunca cobrir os personagens!
        const qtePanel = UIBuilder.drawPanel(scene, centerX() - 166, 162, 332, 68, {
          borderColor: PALETTE.ORANGE, depth: d + 4,
        });
        const promptTxt = UIBuilder.createText(scene, centerX(), 170, 'Corra rumo ao Porto Dimensional!', {
          color: PALETTE.WHITE, originX: 0.5, depth: d + 5,
        });
        const btnBg = UIBuilder.drawPanel(scene, centerX() - 102, 192, 204, 28, {
          borderColor: PALETTE.BRIGHT_GOLD, depth: d + 5,
        });
        const btnTxt = UIBuilder.createText(scene, centerX(), 202, '[E / ESPAÇO] PUXAR JASON / CORRER', {
          color: PALETTE.WHITE, originX: 0.5, depth: d + 6,
        });
        const zone = scene.add.zone(0, 44, GAME_WIDTH, GAME_HEIGHT - 44)
          .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 9).setInteractive({ useHandCursor: true });

        objs.push(
          bg, stageGfx, hudBarGfx, title, sub, ...runnerSprites,
          qtePanel, promptTxt, btnBg, btnTxt, zone
        );
        if (jetSpr) objs.push(jetSpr);

        const draw = (dt = 0) => {
          const cx = centerX();
          stageGfx.clear();
          hudBarGfx.clear();

          // Barra de progresso no topo (padrão Ep. 1)
          UIBuilder.drawBar(hudBarGfx, cx - 140, 20, 280, 7, progress / 100, PALETTE.LIME);

          // Céu em chamas + prédios de Acrelândia ao fundo (y: 44..156)
          stageGfx.fillStyle(0x210b1c, 1);
          stageGfx.fillRect(0, 44, GAME_WIDTH, 112);
          stageGfx.fillStyle(0xff5226, 0.22);
          stageGfx.fillRect(0, 96, GAME_WIDTH, 60);
          for (let b = 0; b < 7; b += 1) {
            const bx = ((b * 72 - animTime * 48) % (GAME_WIDTH + 60) + GAME_WIDTH + 60) % (GAME_WIDTH + 60) - 40;
            const bh = 28 + (b % 3) * 14;
            stageGfx.fillStyle(0x1b1526, 0.9);
            stageGfx.fillRect(bx, 126 - bh, 34, bh);
          }

          // Avenida asfaltada com faixas passando
          stageGfx.fillStyle(0x2d2a3d, 1);
          stageGfx.fillRect(0, 126, GAME_WIDTH, 30);
          stageGfx.fillStyle(PALETTE.BRIGHT_GOLD, 0.55);
          for (let m = 0; m < 8; m += 1) {
            const mx = ((m * 60 - animTime * 130) % (GAME_WIDTH + 40) + GAME_WIDTH + 40) % (GAME_WIDTH + 40) - 20;
            stageGfx.fillRect(mx, 140, 22, 3);
          }

          // Explosões dos caças à esquerda
          const fireR = 16 + Math.sin(animTime * 12) * 4;
          stageGfx.fillStyle(PALETTE.BRIGHT_RED, 0.55);
          stageGfx.fillCircle(24, 126, fireR);
          stageGfx.fillStyle(PALETTE.ORANGE, 0.6);
          stageGfx.fillCircle(18, 128, fireR * 0.6);

          // Brasas voando
          embers.forEach((eb) => {
            eb.x += eb.vx * dt;
            eb.y += eb.vy * dt;
            if (eb.x < 0) eb.x = GAME_WIDTH - 4;
            if (eb.y < 46) eb.y = 150;
            stageGfx.fillStyle(eb.color, 0.85);
            stageGfx.fillRect(Math.round(eb.x), Math.round(eb.y), 3, 2);
          });

          // Caça da Frota cruzando o céu
          const jetX = GAME_WIDTH - ((animTime * 155) % (GAME_WIDTH + 90)) + 40;
          if (jetSpr) {
            jetSpr.setPosition(jetX, 66 + Math.sin(animTime * 5) * 4);
          }

          // Posição do grupo correndo (Marya na frente, Jason atrás)
          const leadX = 112 + (progress / 100) * (GAME_WIDTH - 148);
          runnerSprites.forEach((spr, idx) => {
            const isJason = idx === runnerSprites.length - 1;
            const sx = Math.max(22, Math.min(GAME_WIDTH - 24, isJason ? leadX - 66 : leadX - idx * 10));
            const hop = Math.abs(Math.sin(animTime * 11 + idx * 0.85)) * 6 + (isJason ? whipFlash * 16 : 0);
            spr.setPosition(sx, 136 - hop);
            spr.setAngle(6);
          });

          // Cratera fumegante + Chicote de fogo/energia de Marya puxando Jason!
          const maryaSpr = runnerSprites[0];
          const jasonSpr = runnerSprites[runnerSprites.length - 1];
          if (craterActive) {
            const craterX = (maryaSpr.x + jasonSpr.x) / 2 + 8;
            stageGfx.fillStyle(0x0b0512, 1);
            stageGfx.fillEllipse(craterX, 138, 46, 16);
            stageGfx.lineStyle(2, PALETTE.BRIGHT_RED, 1);
            stageGfx.strokeEllipse(craterX, 138, 46, 16);
          }
          if (craterActive || whipFlash > 0) {
            stageGfx.lineStyle(3, 0x66f0ff, craterActive ? 0.95 : whipFlash);
            stageGfx.lineBetween(maryaSpr.x - 4, maryaSpr.y - 10, jasonSpr.x + 4, jasonSpr.y - 10);
            stageGfx.lineStyle(1.5, PALETTE.ORANGE, craterActive ? 0.85 : whipFlash);
            stageGfx.lineBetween(maryaSpr.x - 4, maryaSpr.y - 12, jasonSpr.x + 4, jasonSpr.y - 12);
          }

          // Moldura limpa do palco (padrão Ep. 1)
          stageGfx.lineStyle(1, PALETTE.BRIGHT_GOLD, 0.45);
          stageGfx.strokeRect(1, 44, GAME_WIDTH - 2, 112);
        };

        const finish = () => {
          if (finished) return;
          finished = true;
          AudioSystem.playConfirm(scene);
          scene.input?.keyboard?.off('keydown', onKeyDown);
          scene.input?.keyboard?.off('keyup', onKeyUp);
          scene.events?.off('update', onUpdate);
          scene.events?.off('shutdown', onShutdown);
          scene.time.delayedCall(450, () => {
            objs.forEach((o) => o?.destroy?.());
            resolve();
          });
        };

        const triggerWhipOrSprint = () => {
          if (finished) return;
          if (craterActive) {
            craterActive = false;
            whipFlash = 1;
            cratersCleared += 1;
            nextCraterIn = 1.9;
            progress = Math.min(100, progress + 18);
            AudioSystem.playSlash(scene);
            scene.cameras.main.flash(130, 100, 230, 255);
            promptTxt.setText(`Marya puxou Jason sobre a cratera (${cratersCleared})! Continue correndo!`).setTint(PALETTE.LIME);
            if (progress >= 100) finish();
          } else {
            progress = Math.min(100, progress + 5.5);
            AudioSystem.playDodge(scene);
            if (progress >= 100) finish();
          }
        };

        const onUpdate = (_t, delta) => {
          if (finished) return;
          const dt = delta / 1000;
          animTime += dt;
          whipFlash = Math.max(0, whipFlash - dt * 3.0);
          const shiftDown = sprintHeld || Boolean(scene.keys?.shift?.isDown || GamepadSystem.isDown('sword'));
          if (!craterActive) {
            progress = Math.min(100, progress + (shiftDown ? 13 : 6) * dt);
            nextCraterIn -= dt;
            if (nextCraterIn <= 0 && progress < 92) {
              craterActive = true;
              craterTimer = 2.0;
              AudioSystem.playExplosion(scene);
              scene.cameras.main.shake(150, 0.012);
              promptTxt.setText('CRATERA! Aperte [E] ou [ESPAÇO] para o Chicote de Marya puxar Jason!').setTint(PALETTE.BRIGHT_RED);
            }
          } else {
            craterTimer -= dt;
            if (craterTimer <= 0) {
              craterActive = false;
              nextCraterIn = 1.6;
              progress = Math.max(0, progress - 12);
              AudioSystem.playCancel(scene);
              scene.cameras.main.shake(180, 0.014);
              promptTxt.setText('Jason tropeçou na borda! Aperte [E] mais rápido na próxima cratera!').setTint(PALETTE.ORANGE);
            }
          }

          if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('light')) {
            GamepadSystem.consumeAction('confirm');
            triggerWhipOrSprint();
          }
          if (progress >= 100) finish();
          draw(dt);
        };

        const onKeyDown = (ev) => {
          if (ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') sprintHeld = true;
          if (['KeyE', 'Space', 'Enter', 'KeyZ'].includes(ev.code)) {
            ev.stopPropagation?.();
            triggerWhipOrSprint();
          }
        };
        const onKeyUp = (ev) => {
          if (ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') sprintHeld = false;
        };
        const onShutdown = () => {
          if (finished) return;
          finished = true;
          scene.input?.keyboard?.off('keydown', onKeyDown);
          scene.input?.keyboard?.off('keyup', onKeyUp);
          scene.events?.off('update', onUpdate);
          objs.forEach((o) => o?.destroy?.());
          resolve();
        };

        zone.on('pointerdown', triggerWhipOrSprint);
        scene.input.keyboard.on('keydown', onKeyDown);
        scene.input.keyboard.on('keyup', onKeyUp);
        scene.events.on('update', onUpdate);
        scene.events.once('shutdown', onShutdown);
        draw(0);
      });

      return { won: true };
    } finally {
      scene.setHudVisible?.(true);
      scene.inCutscene = false;
    }
  },
};

// =============================================================================
// CENA 15 — DESTRUIÇÃO DE ACRELÂNDIA: PONTE HOLOGRÁFICA DE JASON
// A Nave-Mãe apaga Acrelândia em estática branca! Projete a Ponte de Luz [E/ESPAÇO]
// mantendo a convicção de Jason para toda a equipe atravessar o portal!
// =============================================================================
export const JasonHologramBridgeMinigame = {
  async run(scene) {
    scene.inCutscene = true;
    scene.setHudVisible?.(false);
    try {
      AudioSystem.playMusic(scene, 'ep3_ponte');
      await scene.watcher.playDialogue(EP3_V27_CENA15_DESTRUICAO_PONTE);

      await new Promise((resolve) => {
        const d = 12350;
        const objs = [];
        let finished = false;
        let bridgeBuilt = 0; // 0..100% da ponte holográfica atravessada
        let erasureWave = 0; // 0..100% da onda branca de apagamento vindo da esquerda
        let conviction = 100;
        let animTime = 0;
        let holoPulse = 0;

        // Padrão estético 16-bit do Episódio 1: palco full-width (y: 44..156) + HUD no topo + QTE embaixo
        const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x070916, 1)
          .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
        const stageGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 1);
        const hudBarGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 4);

        const title = UIBuilder.createText(scene, centerX(), 8, 'CLÍMAX — PONTE HOLOGRÁFICA DE JASON!', {
          color: 0x38bdf8, originX: 0.5, depth: d + 5,
        });
        const sub = UIBuilder.createText(scene, centerX(), 31, 'Aperte [E] / [ESPAÇO] / Clique rápido para projetar a ponte de luz!', {
          color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 5,
        });

        // Sprites 16-bit: Jason Holográfico ancorando a ponte + equipe atravessando para o portal!
        const jasonKey = scene.textures.exists('hero_jason_holo') ? 'hero_jason_holo' : 'hero_jason';
        const jasonSpr = scene.add.sprite(72, 128, scene.textures.exists(jasonKey) ? jasonKey : 'marcelo_lima', 0)
          .setOrigin(0.5, 0.85).setScale(1.18).setScrollFactor(0).setDepth(d + 3);
        const allyKeys = ['marcelo_lima', 'hero_marya', 'hero_acerola', 'hero_alves', 'hero_andrey'];
        const allySprites = allyKeys.map((key, idx) =>
          scene.add.sprite(52 - idx * 10, 128, scene.textures.exists(key) ? key : 'marcelo_lima', 0)
            .setOrigin(0.5, 0.85).setScale(1.04).setScrollFactor(0).setDepth(d + 3)
        );

        const sparks = Array.from({ length: 18 }, (_, i) => ({
          x: (i * 27) % GAME_WIDTH,
          y: 48 + ((i * 17) % 102),
          vx: 24 + (i % 4) * 12,
          vy: -12 - (i % 3) * 8,
          color: i % 3 === 0 ? PALETTE.WHITE : i % 2 === 0 ? 0x38bdf8 : PALETTE.NEON_VIOLET,
        }));

        // Painel QTE inferior (y: 162..230) para nunca cobrir os personagens!
        const qtePanel = UIBuilder.drawPanel(scene, centerX() - 166, 162, 332, 68, {
          borderColor: 0x38bdf8, depth: d + 4,
        });
        const statusTxt = UIBuilder.createText(scene, centerX(), 170, 'Mantenha a convicção firme enquanto a onda branca avança!', {
          color: PALETTE.WHITE, originX: 0.5, depth: d + 5,
        });
        const btnBg = UIBuilder.drawPanel(scene, centerX() - 102, 192, 204, 28, {
          borderColor: 0x38bdf8, depth: d + 5,
        });
        const btnTxt = UIBuilder.createText(scene, centerX(), 202, '[E / ESPAÇO] PROJETAR PONTE DE LUZ!', {
          color: PALETTE.WHITE, originX: 0.5, depth: d + 6,
        });
        const zone = scene.add.zone(0, 44, GAME_WIDTH, GAME_HEIGHT - 44)
          .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 9).setInteractive({ useHandCursor: true });

        objs.push(
          bg, stageGfx, hudBarGfx, title, sub, jasonSpr, ...allySprites,
          qtePanel, statusTxt, btnBg, btnTxt, zone
        );

        const draw = (dt = 0) => {
          const cx = centerX();
          stageGfx.clear();
          hudBarGfx.clear();

          // Barra de progresso da ponte no topo (padrão Ep. 1)
          UIBuilder.drawBar(hudBarGfx, cx - 140, 20, 280, 7, bridgeBuilt / 100, 0x38bdf8);

          // Abismo cósmico até o portal à direita (y: 44..156)
          stageGfx.fillStyle(0x0c081c, 1);
          stageGfx.fillRect(0, 44, GAME_WIDTH, 112);

          // Partículas de luz holográfica e estática
          sparks.forEach((sp) => {
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
            if (sp.x > GAME_WIDTH - 4) sp.x = 4;
            if (sp.y < 46) sp.y = 150;
            stageGfx.fillStyle(sp.color, 0.78);
            stageGfx.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 2);
          });

          // Onda de apagamento branco engolindo Acrelândia pela esquerda!
          const eraseW = Math.round((erasureWave / 100) * (GAME_WIDTH - 86));
          if (eraseW > 0) {
            stageGfx.fillStyle(0xffffff, 0.92);
            stageGfx.fillRect(0, 44, eraseW, 112);
            stageGfx.lineStyle(3, PALETTE.NEON_VIOLET, 0.95);
            stageGfx.lineBetween(eraseW, 44, eraseW + Math.sin(animTime * 14) * 6, 156);
          }

          // Portal luminoso na extrema direita (mesmo estilo do Ep. 1!)
          const portalX = GAME_WIDTH - 34;
          stageGfx.fillStyle(0x5ce1e6, 0.48);
          stageGfx.fillEllipse(portalX, 112, 34, 66);
          stageGfx.lineStyle(3, PALETTE.NEON_VIOLET, 0.95);
          stageGfx.strokeEllipse(portalX, 112, 24 + Math.sin(animTime * 10) * 3, 54);
          stageGfx.lineStyle(1.5, PALETTE.WHITE, 0.95);
          stageGfx.strokeEllipse(portalX, 112, 14, 38);

          // Ponte Holográfica Azul Sólida projetada por Jason!
          const bridgeStart = 44;
          const maxBridgeW = portalX - bridgeStart - 10;
          const bridgeW = Math.round((bridgeBuilt / 100) * maxBridgeW);
          if (bridgeW > 0) {
            stageGfx.fillStyle(0x38bdf8, 0.28 + holoPulse * 0.25);
            stageGfx.fillRect(bridgeStart, 128, bridgeW, 16);
            stageGfx.fillStyle(0x38bdf8, 0.88);
            stageGfx.fillRect(bridgeStart, 130, bridgeW, 8);
            stageGfx.lineStyle(1.5, PALETTE.WHITE, 0.95);
            stageGfx.strokeRect(bridgeStart, 130, bridgeW, 8);
          }

          // Jason Holográfico + equipe correndo sobre a ponte de luz
          const jasonX = Math.min(portalX - 10, bridgeStart + Math.max(12, bridgeW));
          jasonSpr.setPosition(jasonX, 130 - Math.abs(Math.sin(animTime * 10)) * 5 - holoPulse * 6);
          jasonSpr.setAngle(5);
          stageGfx.lineStyle(2, 0x38bdf8, 0.75 + holoPulse * 0.25);
          stageGfx.strokeCircle(jasonSpr.x, jasonSpr.y - 12, 16 + holoPulse * 8);

          allySprites.forEach((spr, idx) => {
            const ax = Math.max(20, Math.min(portalX - 14, jasonX - 20 - idx * 14));
            const hop = Math.abs(Math.sin(animTime * 11 + idx * 0.9)) * 5;
            spr.setPosition(ax, 130 - hop);
            spr.setAngle(6);
          });

          // Moldura limpa do palco (padrão Ep. 1)
          stageGfx.lineStyle(1, 0x38bdf8, 0.55);
          stageGfx.strokeRect(1, 44, GAME_WIDTH - 2, 112);
        };

        const projectSegment = () => {
          if (finished) return;
          holoPulse = 1;
          bridgeBuilt = Math.min(100, bridgeBuilt + 7.2);
          conviction = Math.min(100, conviction + 6);
          AudioSystem.playParry(scene);
          scene.cameras.main.shake(50, 0.004);
          if (bridgeBuilt >= 100) {
            finished = true;
            AudioSystem.playUltimate(scene);
            scene.cameras.main.flash(520, 255, 255, 255);
            scene.input?.keyboard?.off('keydown', onKeyDown);
            scene.events?.off('update', onUpdate);
            scene.events?.off('shutdown', onShutdown);
            statusTxt.setText('TODOS ATRAVESSARAM! ACRELÂNDIA DESAPARECE NO VAZIO BRANCO!').setTint(PALETTE.BRIGHT_GOLD);
            scene.time.delayedCall(700, () => {
              objs.forEach((o) => o?.destroy?.());
              resolve();
            });
          }
        };

        const onUpdate = (_t, delta) => {
          if (finished) return;
          const dt = delta / 1000;
          animTime += dt;
          holoPulse = Math.max(0, holoPulse - dt * 3.6);
          erasureWave = Math.min(100, erasureWave + 6.4 * dt);
          if (erasureWave >= 96 && bridgeBuilt < 100) {
            // Soft retry sem travar o jogador
            erasureWave = 0;
            bridgeBuilt = 0;
            AudioSystem.playCancel(scene);
            statusTxt.setText('A estática alcançou a passarela! Projete a ponte mais rápido!').setTint(PALETTE.BRIGHT_RED);
          }
          if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('light') || GamepadSystem.justPressed('dodge')) {
            GamepadSystem.consumeAction('confirm');
            projectSegment();
          }
          draw(dt);
        };

        const onKeyDown = (ev) => {
          if (['KeyE', 'Space', 'Enter', 'KeyZ', 'KeyD', 'ArrowRight'].includes(ev.code)) {
            ev.stopPropagation?.();
            projectSegment();
          }
        };

        const onShutdown = () => {
          if (finished) return;
          finished = true;
          scene.input?.keyboard?.off('keydown', onKeyDown);
          scene.events?.off('update', onUpdate);
          objs.forEach((o) => o?.destroy?.());
          resolve();
        };

        zone.on('pointerdown', projectSegment);
        scene.input.keyboard.on('keydown', onKeyDown);
        scene.events.on('update', onUpdate);
        scene.events.once('shutdown', onShutdown);
        draw(0);
      });

      return { won: true };
    } finally {
      scene.setHudVisible?.(true);
      scene.inCutscene = false;
    }
  },
};
