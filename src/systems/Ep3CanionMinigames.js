/**
 * Ep3CanionMinigames.js — Minigames & QTEs do EPISÓDIO 3: CÂNION DAS TEIAS (v2.0).
 * 1. TribunalDebateMinigame — Cena 09 (Pilar Leste): Debate Jurídico + Fé (3 rodadas)
 * 2. JasonBlockQteMinigame  — Cena 14 Fase 2: "ESSA BOLA NÃO PASSA!" (Escudo Holográfico Sólido
 *    no mesmo padrão estético 16-bit full-width do Episódio 1!)
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP3C_TRIBUNAIS_DEBATE, EP3C_CENA14_FASE2_JASON_BLOCK } from '../data/scriptEp3Canion.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';

// =============================================================================
// 1. CENA 09 — PILAR LESTE: DEBATE JURÍDICO + FÉ (ANDREY & ALVES VS. SENTINELAS)
// =============================================================================
export const TribunalDebateMinigame = {
  async run(scene) {
    scene.inCutscene = true;
    const d = 11750;
    let roundIdx = 0;
    const topPanel = UIBuilder.drawPanel(scene, centerX() - 156, 12, 312, 30, {
      borderColor: PALETTE.SKY_HORIZON, depth: d,
    });
    const hdrTxt = UIBuilder.createText(scene, centerX(), 20, '', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2,
    });

    try {
      while (roundIdx < EP3C_TRIBUNAIS_DEBATE.length) {
        hdrTxt.setText(`TRIBUNAL SUSPENSO — RODADA ${roundIdx + 1}/${EP3C_TRIBUNAIS_DEBATE.length}`);
        const round = EP3C_TRIBUNAIS_DEBATE[roundIdx];
        const chosenId = await DialogSystem.askChoice(
          scene,
          {
            speaker: roundIdx === 1 ? 'Sentinela Espada' : 'Sentinela Livro',
            portraitSheet: 'portraits_ep1',
            portrait: roundIdx === 1 ? 4 : 5,
            color: PALETTE.NEON_VIOLET,
            text: round.prompt,
          },
          round.choices.map((c) => ({ id: c.id, label: c.label }))
        );
        const picked = round.choices.find((c) => c.id === chosenId) || round.choices[0];
        if (picked.correct) {
          AudioSystem.playConfirm(scene);
          scene.cameras.main.flash(150, 120, 220, 255);
          await DialogSystem.show(scene, [
            {
              speaker: roundIdx === 1 ? 'Alves' : 'Andrey',
              portraitSheet: 'portraits_ep1',
              portrait: roundIdx === 1 ? 4 : 5,
              color: roundIdx === 1 ? PALETTE.BRIGHT_GOLD : PALETTE.SKY_HORIZON,
              text: picked.reply,
            },
          ]);
          roundIdx += 1;
        } else {
          AudioSystem.playCancel(scene);
          scene.cameras.main.shake(160, 0.008);
          await DialogSystem.show(scene, [
            {
              speaker: 'Sentinela Livro',
              portraitSheet: 'portraits_ep1',
              portrait: 5,
              color: PALETTE.BRIGHT_RED,
              text: picked.retort,
            },
          ]);
        }
      }
      return { won: true };
    } finally {
      topPanel.destroy();
      hdrTxt.destroy();
      scene.inCutscene = false;
    }
  },
};

// =============================================================================
// 2. CENA 14 FASE 2 — QTE "ESSA BOLA NÃO PASSA!" (JASON KRUEGER)
//    Padrão estético 16-bit do Episódio 1: palco full-width (y: 44..156) + HUD topo + QTE embaixo
// =============================================================================
export const JasonBlockQteMinigame = {
  async run(scene) {
    const prevCutscene = Boolean(scene.inCutscene);
    scene.inCutscene = true;
    scene.setHudVisible?.(false);
    try {
      await scene.watcher.playDialogue(EP3C_CENA14_FASE2_JASON_BLOCK);

      await new Promise((resolve) => {
        const d = 12360;
        const objs = [];
        let finished = false;
        let power = 20; // 0..100 para refletir o Canhão Sombrio de Mv!
        let animTime = 0;
        let blockPulse = 0;

        const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x090616, 1)
          .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
        const stageGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 1);
        const hudBarGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 4);

        const title = UIBuilder.createText(scene, centerX(), 8, 'ESCUDO HOLOGRÁFICO — "ESSA BOLA NÃO PASSA!"', {
          color: 0x38bdf8, originX: 0.5, depth: d + 5,
        });
        const sub = UIBuilder.createText(scene, centerX(), 31, 'Aperte [E] / [ESPAÇO] / Clique rápido para refletir o Canhão Sombrio!', {
          color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 5,
        });

        const jasonKey = scene.textures.exists('hero_jason_holo') ? 'hero_jason_holo' : 'hero_jason';
        const jasonSpr = scene.add.sprite(112, 128, scene.textures.exists(jasonKey) ? jasonKey : 'marcelo_lima', 0)
          .setOrigin(0.5, 0.85).setScale(1.38).setScrollFactor(0).setDepth(d + 3);
        const mvKey = scene.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv';
        const mvSpr = scene.add.sprite(GAME_WIDTH - 86, 128, scene.textures.exists(mvKey) ? mvKey : 'hero_mv', 0)
          .setOrigin(0.5, 0.85).setScale(1.35).setFlipX(true).setTint(0xe879f9).setScrollFactor(0).setDepth(d + 3);

        const sparks = Array.from({ length: 18 }, (_, i) => ({
          x: (i * 29) % GAME_WIDTH,
          y: 48 + ((i * 17) % 100),
          vx: (i % 2 === 0 ? 1 : -1) * (35 + (i % 4) * 14),
          vy: -14 - (i % 3) * 8,
          color: i % 2 === 0 ? 0x38bdf8 : PALETTE.NEON_VIOLET,
        }));

        const qtePanel = UIBuilder.drawPanel(scene, centerX() - 166, 162, 332, 68, {
          borderColor: 0x38bdf8, depth: d + 4,
        });
        const statusTxt = UIBuilder.createText(scene, centerX(), 170, 'Sustente o Escudo Holográfico Sólido contra o Canhão!', {
          color: PALETTE.WHITE, originX: 0.5, depth: d + 5,
        });
        const btnBg = UIBuilder.drawPanel(scene, centerX() - 104, 192, 208, 28, {
          borderColor: PALETTE.BRIGHT_GOLD, depth: d + 5,
        });
        const btnTxt = UIBuilder.createText(scene, centerX(), 202, '[E / ESPAÇO] REFLETIR DISPARO!', {
          color: PALETTE.WHITE, originX: 0.5, depth: d + 6,
        });
        const zone = scene.add.zone(0, 44, GAME_WIDTH, GAME_HEIGHT - 44)
          .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 9).setInteractive({ useHandCursor: true });

        objs.push(
          bg, stageGfx, hudBarGfx, title, sub, jasonSpr, mvSpr,
          qtePanel, statusTxt, btnBg, btnTxt, zone
        );

        const draw = (dt = 0) => {
          const cx = centerX();
          stageGfx.clear();
          hudBarGfx.clear();

          UIBuilder.drawBar(hudBarGfx, cx - 140, 20, 280, 7, power / 100, power > 65 ? PALETTE.LIME : 0x38bdf8);

          // Palco do Pináculo das Teias (y: 44..156)
          stageGfx.fillStyle(0x160a24, 1);
          stageGfx.fillRect(0, 44, GAME_WIDTH, 112);
          stageGfx.fillStyle(0x2c1b3d, 1);
          stageGfx.fillRect(0, 130, GAME_WIDTH, 26);

          sparks.forEach((sp) => {
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
            if (sp.x < 4) sp.x = GAME_WIDTH - 4;
            if (sp.x > GAME_WIDTH - 4) sp.x = 4;
            if (sp.y < 46) sp.y = 148;
            stageGfx.fillStyle(sp.color, 0.85);
            stageGfx.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 2);
          });

          // Choque de feixes: Escudo Holográfico Ciano (esquerda) vs Canhão Sombrio Roxo (direita)
          const clashX = 136 + (power / 100) * (GAME_WIDTH - 244);
          // Feixe de Jason (ciano)
          stageGfx.fillStyle(0x38bdf8, 0.72);
          stageGfx.fillRect(126, 94, Math.max(8, clashX - 126), 24);
          stageGfx.fillStyle(PALETTE.WHITE, 0.88);
          stageGfx.fillRect(126, 102, Math.max(6, clashX - 126), 8);

          // Feixe sombrio de Mv (roxo/vermelho)
          stageGfx.fillStyle(PALETTE.NEON_VIOLET, 0.8);
          stageGfx.fillRect(clashX, 92, Math.max(8, GAME_WIDTH - 96 - clashX), 28);
          stageGfx.fillStyle(PALETTE.BRIGHT_RED, 0.85);
          stageGfx.fillRect(clashX, 100, Math.max(6, GAME_WIDTH - 96 - clashX), 10);

          // Esfera de impacto no ponto de choque
          const clashR = 16 + Math.sin(animTime * 22) * 3 + blockPulse * 8;
          stageGfx.fillStyle(PALETTE.WHITE, 0.9);
          stageGfx.fillCircle(clashX, 106, clashR * 0.65);
          stageGfx.lineStyle(2.5, 0x38bdf8, 0.95);
          stageGfx.strokeCircle(clashX, 106, clashR);

          // Escudo holográfico em arco na frente de Jason
          stageGfx.lineStyle(3, 0x38bdf8, 0.95);
          stageGfx.strokeCircle(jasonSpr.x + 12, jasonSpr.y - 18, 22 + blockPulse * 6);

          jasonSpr.setPosition(112 - Math.sin(animTime * 35) * 1.5, 130);
          mvSpr.setPosition(GAME_WIDTH - 86 + Math.sin(animTime * 35) * 1.5, 130);

          stageGfx.lineStyle(1, 0x38bdf8, 0.55);
          stageGfx.strokeRect(1, 44, GAME_WIDTH - 2, 112);
        };

        const pushBack = () => {
          if (finished) return;
          blockPulse = 1;
          power = Math.min(100, power + 9.5);
          AudioSystem.playParry(scene);
          scene.cameras.main.shake(55, 0.006);
          if (power >= 100) {
            finished = true;
            AudioSystem.playMirrorBreak(scene);
            scene.cameras.main.flash(400, 120, 235, 255);
            scene.cameras.main.shake(320, 0.018);
            statusTxt.setText('REFLETIDO! TODAS AS MÁSCARAS DAS SENTINELAS ESTILHAÇARAM!').setTint(PALETTE.BRIGHT_GOLD);
            scene.input?.keyboard?.off('keydown', onKeyDown);
            scene.events?.off('update', onUpdate);
            scene.events?.off('shutdown', onShutdown);
            scene.time.delayedCall(750, () => {
              objs.forEach((o) => o?.destroy?.());
              resolve();
            });
          }
        };

        const onUpdate = (_t, delta) => {
          if (finished) return;
          const dt = delta / 1000;
          animTime += dt;
          blockPulse = Math.max(0, blockPulse - dt * 4.0);
          power = Math.max(8, power - 14 * dt);
          if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('light') || GamepadSystem.justPressed('shield')) {
            GamepadSystem.consumeAction('confirm');
            pushBack();
          }
          draw(dt);
        };

        const onKeyDown = (ev) => {
          if (['KeyE', 'Space', 'Enter', 'KeyZ', 'KeyV'].includes(ev.code)) {
            ev.stopPropagation?.();
            pushBack();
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

        zone.on('pointerdown', pushBack);
        scene.input.keyboard.on('keydown', onKeyDown);
        scene.events.on('update', onUpdate);
        scene.events.once('shutdown', onShutdown);
        draw(0);
      });

      return { won: true };
    } finally {
      scene.setHudVisible?.(true);
      scene.inCutscene = prevCutscene;
    }
  },
};
