/**
 * Ep1Minigames: Minigames e sequências interativas oficiais do Episódio 1 (PDF v2.4):
 * 1. CatRescueMinigame   — Cena 04: Resgate furtivo do gato siamês (3 estágios, Ruído > 70% reseta, Soft Fail até 3 tentativas)
 * 2. PenaltyQteMinigame  — Cena 05: Pênaltis QTE 0.8s ([D] Dir, [A] Esq, [S] Centro -> manopla racha + 4º chute roteirizado)
 * 3. ClariceDebateMinigame — Cena 06: Debate jurídico contra Dona Clarice (Paciência = 3, 3 rodadas, Soft Fail = expulsão)
 * 4. CrownSlashQte       — Cena 17: Bullet-time mash [E] para Lima riscar um X na 7ª ponta vazia do caderno
 * 5. EscapeSescMinigame  — Cena 18: Fuga do Sesc com sesc_integrity_bar (100% -> 65% -> 30% -> 0%) e whiteout final
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import {
  CENA06_DEBATE_ROUNDS,
  CENA18_TRECHO1_PATIO,
  CENA18_TRECHO2_BIBLIOTECA,
  CENA18_TRECHO3_ESCADARIA,
} from '../data/scriptCap1.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
import { SaveSystem } from './SaveSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';

function waitMs(scene, ms) {
  return new Promise((resolve) => scene.time.delayedCall(ms, resolve));
}

// =============================================================================
// 1. CENA 04 — RESGATE FURTIVO DO GATO SIAMÊS (MV)
// =============================================================================
export const CatRescueMinigame = {
  run(scene) {
    scene.inMinigame = true;
    scene.setHudVisible?.(false);

    return new Promise((resolve) => {
      const d = 11600;
      const objs = [];
      let finished = false;
      let stage = 1; // 1..3
      let progress = 0; // 0..100 por estágio
      let noise = 12; // 0..100 (>70 reseta estágio)
      let fails = 0;
      let calmPhase = 0;

      const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0b161c, 0.92)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
      const panel = UIBuilder.drawPanel(scene, centerX() - 166, 18, 332, 204, {
        borderColor: PALETTE.NEON_VIOLET,
        depth: d + 1,
      });
      const title = UIBuilder.createText(scene, centerX(), 26, 'CENA 04 — RESGATE NA FIGUEIRA', {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 3,
      });
      const sub = UIBuilder.createText(scene, centerX(), 38, 'Aproxime-se devagar! Não deixe o ruído passar de 70%', {
        color: PALETTE.CYAN, originX: 0.5, depth: d + 3,
      });

      const gfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 2);
      const stageTxt = UIBuilder.createText(scene, centerX() - 150, 56, 'ESTÁGIO: 1/3', {
        color: PALETTE.WHITE, depth: d + 3,
      });
      const failTxt = UIBuilder.createText(scene, centerX() + 150, 56, 'TENTATIVAS: 0/3', {
        color: PALETTE.ORANGE, originX: 1, depth: d + 3,
      });
      const statusTxt = UIBuilder.createText(scene, centerX(), 164, 'Pressione [E] ou [ESPAÇO] no ritmo calmo!', {
        color: PALETTE.LIME, originX: 0.5, depth: d + 3,
      });

      // Botão clicável/touch para Android e Mouse
      const btnBg = UIBuilder.drawPanel(scene, centerX() - 78, 182, 156, 26, {
        borderColor: PALETTE.LIME,
        depth: d + 4,
      });
      const btnTxt = UIBuilder.createText(scene, centerX(), 190, '[E] PASSO SILENCIOSO', {
        color: PALETTE.WHITE, originX: 0.5, depth: d + 5,
      });
      const btnZone = scene.add.zone(centerX() - 78, 182, 156, 26)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 8).setInteractive({ useHandCursor: true });

      objs.push(bg, panel, title, sub, gfx, stageTxt, failTxt, statusTxt, btnBg, btnTxt, btnZone);

      const drawScene = () => {
        gfx.clear();
        const px = centerX() - 140;

        // Galho da figueira + gato siamês (com cicatriz de 6cm atrás da orelha)
        gfx.fillStyle(0x4a2f1d, 1);
        gfx.fillRect(px + 20, 108, 240, 10);
        gfx.fillStyle(0x215935, 0.9);
        gfx.fillCircle(px + 235, 92, 24);
        gfx.fillCircle(px + 210, 88, 18);

        // Gato siamês pixelado
        const catX = px + 228;
        const catY = 98;
        gfx.fillStyle(0xe8dcc8, 1);
        gfx.fillRect(catX - 8, catY - 4, 16, 10);
        gfx.fillStyle(0x473328, 1);
        gfx.fillRect(catX - 9, catY - 9, 8, 7); // cabeça escura
        gfx.fillRect(catX - 9, catY - 12, 2, 3); // orelha esquerda
        gfx.fillRect(catX - 3, catY - 12, 2, 3); // orelha direita
        gfx.fillStyle(0xff6b8b, 1);
        gfx.fillRect(catX - 9, catY - 10, 2, 1); // cicatriz 6cm
        gfx.fillStyle(0x5ce1e6, 1);
        gfx.fillRect(catX - 7, catY - 7, 2, 2); // olho azul siamês

        // Posição de Mv avançando ao longo dos 3 estágios
        const totalFrac = ((stage - 1) + progress / 100) / 3;
        const mvX = px + 26 + totalFrac * 172;
        gfx.fillStyle(0x6b3fa0, 1);
        gfx.fillRect(mvX - 6, 92, 12, 16);
        gfx.fillStyle(0xf2c8ae, 1);
        gfx.fillRect(mvX - 4, 84, 8, 8);

        // Barra de Progresso do Estágio
        UIBuilder.drawBar(gfx, px, 128, 280, 7, progress / 100, PALETTE.CYAN);

        // Barra de Ruído (0..100%) com marca vermelha em 70%
        const noiseColor = noise > 55 ? PALETTE.BRIGHT_RED : noise > 35 ? PALETTE.ORANGE : PALETTE.LIME;
        UIBuilder.drawBar(gfx, px, 146, 280, 9, noise / 100, noiseColor);
        gfx.lineStyle(2, PALETTE.BRIGHT_RED, 1);
        gfx.lineBetween(px + Math.round(280 * 0.7), 144, px + Math.round(280 * 0.7), 157);
      };

      const stepForward = () => {
        if (finished) return;
        const isCalmMoment = Math.sin(calmPhase) > -0.35;
        if (isCalmMoment) {
          progress = Math.min(100, progress + 28);
          noise = Math.min(100, noise + 16);
          AudioSystem.playCursor(scene);
          statusTxt.setText('Passo suave... continue devagar!').setTint(PALETTE.LIME);
        } else {
          progress = Math.min(100, progress + 12);
          noise = Math.min(100, noise + 34);
          AudioSystem.playCancel(scene);
          statusTxt.setText('Galho estalou! Espere o ruído baixar!').setTint(PALETTE.ORANGE);
        }

        if (noise > 70) {
          fails += 1;
          failTxt.setText(`TENTATIVAS: ${fails}/3`);
          AudioSystem.playCancel(scene);
          scene.cameras.main.shake(160, 0.006);
          if (fails >= 3) {
            statusTxt.setText('Mv assobia baixinho e acalma o siamês!').setTint(PALETTE.BRIGHT_GOLD);
            finish(true);
            return;
          }
          progress = 0;
          noise = 15;
          statusTxt.setText('Ruído > 70%! O gato recuou — estágio resetado!').setTint(PALETTE.BRIGHT_RED);
          return;
        }

        if (progress >= 100) {
          if (stage >= 3) {
            AudioSystem.playSave(scene);
            statusTxt.setText('Gato siamês resgatado em segurança!').setTint(PALETTE.BRIGHT_GOLD);
            finish(true);
          } else {
            stage += 1;
            progress = 0;
            noise = Math.max(10, noise - 20);
            stageTxt.setText(`ESTÁGIO: ${stage}/3`);
            AudioSystem.playConfirm(scene);
            statusTxt.setText(`Estágio ${stage}/3 — Quase alcançando o galho!`).setTint(PALETTE.CYAN);
          }
        }
      };

      const onUpdate = (_t, delta) => {
        if (finished) return;
        const dt = delta / 1000;
        calmPhase += dt * 2.6;
        noise = Math.max(0, noise - 26 * dt);
        if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('light')) {
          GamepadSystem.consumeAction('confirm');
          stepForward();
        }
        drawScene();
      };

      const onKeyDown = (event) => {
        if (finished) return;
        if (['KeyE', 'Space', 'Enter', 'KeyD', 'ArrowRight'].includes(event.code)) {
          event.stopPropagation?.();
          stepForward();
        }
      };

      const finish = (won) => {
        if (finished) return;
        finished = true;
        scene.input?.keyboard?.off('keydown', onKeyDown);
        scene.events?.off('update', onUpdate);
        scene.time.delayedCall(700, () => {
          objs.forEach((o) => o?.destroy?.());
          scene.inMinigame = false;
          scene.setHudVisible?.(true);
          resolve({ won, fails });
        });
      };

      btnZone.on('pointerdown', stepForward);
      scene.input.keyboard.on('keydown', onKeyDown);
      scene.events.on('update', onUpdate);
      drawScene();
    });
  },
};

// =============================================================================
// 2. CENA 05 — PÊNALTIS QTE 0.8s (ACEROLA & JASON KRUEGER)
// =============================================================================
export const PenaltyQteMinigame = {
  run(scene) {
    scene.inMinigame = true;
    scene.setHudVisible?.(false);

    return new Promise((resolve) => {
      const d = 11600;
      const objs = [];
      let finished = false;
      const kicks = [
        { num: 1, dir: 'D', label: 'DIREITA [D]', codes: ['KeyD', 'ArrowRight'], pad: 'right', xTarget: centerX() + 88 },
        { num: 2, dir: 'A', label: 'ESQUERDA [A]', codes: ['KeyA', 'ArrowLeft'], pad: 'left', xTarget: centerX() - 88 },
        { num: 3, dir: 'S', label: 'CENTRO [S]', codes: ['KeyS', 'ArrowDown'], pad: 'down', xTarget: centerX() },
      ];
      let kickIdx = 0;
      let phase = 'ready'; // ready | active | resolving | kick4
      let windowLeft = 0;
      const WINDOW_MS = 800; // 0.8s exato conforme PDF v2.4!

      const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0b2416, 0.94)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
      const panel = UIBuilder.drawPanel(scene, centerX() - 168, 16, 336, 208, {
        borderColor: PALETTE.BRIGHT_GREEN,
        depth: d + 1,
      });
      const title = UIBuilder.createText(scene, centerX(), 24, 'CENA 05 — PÊNALTIS NO CAMPO SOCIETY', {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 3,
      });
      const info = UIBuilder.createText(scene, centerX(), 38, 'Defenda com Jason! Janela de reação: 0.8s', {
        color: PALETTE.CYAN, originX: 0.5, depth: d + 3,
      });

      const gfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 2);
      const promptTxt = UIBuilder.createText(scene, centerX(), 116, 'Prepare-se...', {
        size: 16, color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 4,
      });
      const subTxt = UIBuilder.createText(scene, centerX(), 144, '', {
        color: PALETTE.WHITE, originX: 0.5, depth: d + 4,
      });

      // Botões clicáveis para Mouse / Android (Esquerda [A], Centro [S], Direita [D])
      const btns = [
        { dir: 'A', label: '[A] ESQ', x: centerX() - 144 },
        { dir: 'S', label: '[S] CENTRO', x: centerX() - 46 },
        { dir: 'D', label: '[D] DIR', x: centerX() + 52 },
      ];
      btns.forEach((b) => {
        const bp = UIBuilder.drawPanel(scene, b.x, 178, 92, 28, { borderColor: PALETTE.CYAN, depth: d + 4 });
        const bt = UIBuilder.createText(scene, b.x + 46, 187, b.label, {
          color: PALETTE.WHITE, originX: 0.5, depth: d + 5,
        });
        const bz = scene.add.zone(b.x, 178, 92, 28)
          .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 8).setInteractive({ useHandCursor: true });
        bz.on('pointerdown', () => handleDirInput(b.dir));
        objs.push(bp, bt, bz);
      });

      objs.push(bg, panel, title, info, gfx, promptTxt, subTxt);

      const drawPitch = (ballX = centerX(), ballY = 92) => {
        gfx.clear();
        // Trave do gol
        gfx.lineStyle(3, PALETTE.WHITE, 0.95);
        gfx.strokeRect(centerX() - 115, 56, 230, 52);
        // Jason no gol (sem manopla — a manopla de papelão é do Acerola!)
        gfx.fillStyle(0x25a85e, 1);
        gfx.fillRect(centerX() - 10, 82, 20, 24);
        gfx.fillStyle(0xf2c199, 1);
        gfx.fillRect(centerX() - 14, 88, 4, 8);
        gfx.fillRect(centerX() + 10, 88, 4, 8);
        // Bola
        gfx.fillStyle(phase === 'kick4' ? PALETTE.BRIGHT_RED : PALETTE.WHITE, 1);
        gfx.fillCircle(ballX, ballY, 7);

        if (phase === 'active') {
          UIBuilder.drawBar(gfx, centerX() - 110, 158, 220, 8, Math.max(0, windowLeft / WINDOW_MS), PALETTE.BRIGHT_GOLD);
        }
      };

      const launchKick = async () => {
        if (finished) return;
        if (kickIdx >= kicks.length) {
          // 4º chute roteirizado com bola de borracha maciça quebra o nariz de Jason!
          phase = 'kick4';
          promptTxt.setText('4º CHUTE: BOLA DE BORRACHA MACIÇA!').setTint(PALETTE.BRIGHT_RED);
          subTxt.setText('Jason pula sem saber o peso da bola...');
          drawPitch(centerX(), 88);
          await waitMs(scene, 750);
          AudioSystem.playExplosion(scene);
          scene.cameras.main.shake(320, 0.015);
          scene.cameras.main.flash(200, 255, 70, 70);
          promptTxt.setText('CRACK!! NARIZ DO JASON QUEBRADO!').setTint(PALETTE.BRIGHT_RED);
          subTxt.setText('Acerola: "Eu avisei que era a bola maciça, pô!"');
          await waitMs(scene, 1300);
          cleanup();
          return;
        }

        phase = 'ready';
        const cur = kicks[kickIdx];
        promptTxt.setText(`CHUTE ${cur.num}/3...`).setTint(PALETTE.CREAM);
        subTxt.setText('Acerola toma distância...');
        drawPitch(centerX(), 102);
        await waitMs(scene, 650);
        if (finished) return;

        phase = 'active';
        windowLeft = WINDOW_MS;
        AudioSystem.playCursor(scene);
        promptTxt.setText(`DEFENDA: ${cur.label}!`).setTint(PALETTE.BRIGHT_GOLD);
        subTxt.setText('Pressione agora!');
        drawPitch(cur.xTarget, 78);
      };

      const handleDirInput = async (dir) => {
        if (finished || phase !== 'active') return;
        const cur = kicks[kickIdx];
        phase = 'resolving';
        if (dir === cur.dir) {
          AudioSystem.playParry(scene);
          scene.cameras.main.flash(140, 120, 255, 160);
          if (cur.num === 3) {
            promptTxt.setText('DEFENDEU! MÃOS ARDENDO NO TERCEIRO CHUTE!').setTint(PALETTE.ORANGE);
            subTxt.setText('Jason: "Ardeu a mão, mas não entrou!"');
          } else {
            promptTxt.setText(`DEFESA PERFEITA (${cur.num}/3)!`).setTint(PALETTE.LIME);
            subTxt.setText('Boa defesa de Jason!');
          }
          kickIdx += 1;
        } else {
          AudioSystem.playCancel(scene);
          promptTxt.setText('LADO ERRADO! TENTE ESSE CHUTE DE NOVO!').setTint(PALETTE.BRIGHT_RED);
          subTxt.setText(`Acerola bate de novo na ${cur.label}`);
        }
        await waitMs(scene, 820);
        launchKick();
      };

      const onUpdate = (_t, delta) => {
        if (finished || phase !== 'active') return;
        windowLeft -= delta;
        drawPitch(kicks[kickIdx].xTarget, 78);

        if (GamepadSystem.justPressed('left')) { handleDirInput('A'); return; }
        if (GamepadSystem.justPressed('down')) { handleDirInput('S'); return; }
        if (GamepadSystem.justPressed('right')) { handleDirInput('D'); return; }

        if (windowLeft <= 0) {
          phase = 'resolving';
          AudioSystem.playCancel(scene);
          promptTxt.setText('TEMPO ESGOTADO (0.8s)! REPETINDO CHUTE...').setTint(PALETTE.ORANGE);
          scene.time.delayedCall(750, () => launchKick());
        }
      };

      const onKeyDown = (event) => {
        if (finished || phase !== 'active') return;
        if (['KeyA', 'ArrowLeft'].includes(event.code)) handleDirInput('A');
        else if (['KeyS', 'ArrowDown'].includes(event.code)) handleDirInput('S');
        else if (['KeyD', 'ArrowRight'].includes(event.code)) handleDirInput('D');
      };

      const cleanup = () => {
        if (finished) return;
        finished = true;
        scene.input?.keyboard?.off('keydown', onKeyDown);
        scene.events?.off('update', onUpdate);
        objs.forEach((o) => o?.destroy?.());
        scene.inMinigame = false;
        scene.setHudVisible?.(true);
        resolve({ won: true });
      };

      scene.input.keyboard.on('keydown', onKeyDown);
      scene.events.on('update', onUpdate);
      launchKick();
    });
  },
};

// =============================================================================
// 3. CENA 06 — DEBATE JURÍDICO CONTRA DONA CLARICE (ANDREY)
// =============================================================================
export const ClariceDebateMinigame = {
  async run(scene) {
    scene.inMinigame = true;
    const d = 11580;
    let patience = 3;
    let roundIdx = 0;

    // HUD de Paciência de Dona Clarice no topo
    const topPanel = UIBuilder.drawPanel(scene, centerX() - 150, 12, 300, 32, {
      borderColor: PALETTE.ORANGE,
      depth: d,
    });
    const patTxt = UIBuilder.createText(scene, centerX(), 20, '', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2,
    });
    const refreshHeader = () => {
      const icons = '●'.repeat(patience) + '○'.repeat(Math.max(0, 3 - patience));
      patTxt.setText(`DEBATE JURÍDICO (${roundIdx + 1}/3) — PACIÊNCIA CLARICE: ${icons} (${patience}/3)`);
    };

    try {
      while (roundIdx < CENA06_DEBATE_ROUNDS.length) {
        refreshHeader();
        const round = CENA06_DEBATE_ROUNDS[roundIdx];
        const chosenId = await DialogSystem.askChoice(
          scene,
          {
            speaker: 'Dona Clarice',
            portraitSheet: 'portraits_ep1',
            portrait: 14, // EP1_PORTRAITS.CLARICE
            color: PALETTE.ORANGE,
            text: round.clariceSpeech,
          },
          round.choices.map((c) => ({ id: c.id, label: c.label }))
        );

        const picked = round.choices.find((c) => c.id === chosenId) || round.choices[0];
        if (picked.correct) {
          AudioSystem.playConfirm(scene);
          await DialogSystem.show(scene, [
            {
              speaker: 'Andrey',
              portraitSheet: 'portraits_ep1',
              portrait: 5,
              color: PALETTE.SKY_HORIZON,
              text: picked.reply,
            },
          ]);
          roundIdx += 1;
        } else {
          patience -= 1;
          refreshHeader();
          AudioSystem.playCancel(scene);
          scene.cameras.main.shake(180, 0.008);
          await DialogSystem.show(scene, [
            {
              speaker: 'Dona Clarice',
              portraitSheet: 'portraits_ep1',
              portrait: 14,
              color: PALETTE.BRIGHT_RED,
              text: picked.retort,
            },
          ]);

          if (patience <= 0) {
            // Soft Fail: expulsão rápida -> Andrey respira e reinicia a audiência!
            await DialogSystem.show(scene, [
              {
                speaker: 'Dona Clarice',
                portraitSheet: 'portraits_ep1',
                portrait: 14,
                color: PALETTE.BRIGHT_RED,
                text: 'FORA DA MINHA BIBLIOTECA! Volte quando tiver argumentos sérios!',
              },
              {
                speaker: 'Andrey',
                portraitSheet: 'portraits_ep1',
                portrait: 5,
                color: PALETTE.SKY_HORIZON,
                text: 'Respira, Lima... embargos de declaração! Vamos voltar ao balcão e usar a técnica certa.',
              },
            ]);
            patience = 3;
            roundIdx = 0;
          }
        }
      }

      // Carimbo PRORROGADO!
      AudioSystem.playHeavy(scene);
      scene.cameras.main.flash(180, 255, 225, 90);
      const stamp = UIBuilder.createText(scene, centerX(), 94, '[ PRORROGADO ]', {
        size: 16, color: PALETTE.LIME, originX: 0.5, depth: d + 5,
      });
      await waitMs(scene, 950);
      stamp.destroy();
      return { won: true };
    } finally {
      topPanel.destroy();
      patTxt.destroy();
      scene.inMinigame = false;
    }
  },
};

// =============================================================================
// 4. CENA 17 FASE FINAL — BULLET-TIME LIMA QTE (RISCAR X NA 7ª PONTA)
// =============================================================================
export const CrownSlashQte = {
  run(scene) {
    scene.inMinigame = true;
    scene.setHudVisible?.(false);

    return new Promise((resolve) => {
      const d = 11700;
      const objs = [];
      let presses = 0;
      const TARGET = 12;
      let finished = false;

      const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x050712, 0.92)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
      const panel = UIBuilder.drawPanel(scene, centerX() - 156, 20, 312, 198, {
        borderColor: PALETTE.CYAN,
        depth: d + 1,
      });
      const title = UIBuilder.createText(scene, centerX(), 28, 'BULLET-TIME — RASGUE A SÉTIMA PONTA!', {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 3,
      });
      const sub = UIBuilder.createText(scene, centerX(), 42, 'Aperte [E] / [ESPAÇO] / Clique rápido para riscar o X!', {
        color: PALETTE.CYAN, originX: 0.5, depth: d + 3,
      });

      const gfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 2);
      const btnBg = UIBuilder.drawPanel(scene, centerX() - 80, 178, 160, 28, {
        borderColor: PALETTE.BRIGHT_GOLD,
        depth: d + 4,
      });
      const btnTxt = UIBuilder.createText(scene, centerX(), 187, '[E] RISCAR CADERNO (0/12)', {
        color: PALETTE.WHITE, originX: 0.5, depth: d + 5,
      });
      const zone = scene.add.zone(0, 0, GAME_WIDTH, GAME_HEIGHT)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 8).setInteractive({ useHandCursor: true });

      objs.push(bg, panel, title, sub, gfx, btnBg, btnTxt, zone);

      const drawNotebook = () => {
        gfx.clear();
        const cx = centerX();
        // Página aberta do caderno espiral preto
        gfx.fillStyle(0xf5f0e1, 1);
        gfx.fillRect(cx - 96, 58, 192, 92);
        gfx.lineStyle(2, 0x1b1c2e, 1);
        gfx.strokeRect(cx - 96, 58, 192, 92);

        // Desenho da Coroa Medieval de 6 pontas + vão vazio na 7ª (direita)
        gfx.lineStyle(2, 0x1b1c2e, 1);
        gfx.beginPath();
        gfx.moveTo(cx - 64, 130);
        gfx.lineTo(cx - 56, 82); // Ponta 1
        gfx.lineTo(cx - 42, 112);
        gfx.lineTo(cx - 28, 76); // Ponta 2
        gfx.lineTo(cx - 14, 112);
        gfx.lineTo(cx, 74);      // Ponta 3
        gfx.lineTo(cx + 14, 112);
        gfx.lineTo(cx + 28, 76); // Ponta 4
        gfx.lineTo(cx + 40, 112);
        gfx.lineTo(cx + 50, 84); // Ponta 5 & 6
        gfx.lineTo(cx + 58, 130);
        gfx.closePath();
        gfx.strokePath();

        // Vão vazio da 7ª ponta (direita)
        gfx.lineStyle(1, PALETTE.NEON_VIOLET, 0.85);
        gfx.strokeRect(cx + 56, 76, 26, 48);

        // Risco em X brilhante crescendo conforme presses!
        const frac = Math.min(1, presses / TARGET);
        if (frac > 0) {
          gfx.lineStyle(3, PALETTE.CYAN, 1);
          const diag1 = Math.min(1, frac * 2);
          gfx.lineBetween(cx + 58, 78, cx + 58 + 22 * diag1, 78 + 44 * diag1);
          if (frac > 0.5) {
            const diag2 = (frac - 0.5) * 2;
            gfx.lineBetween(cx + 80, 78, cx + 80 - 22 * diag2, 78 + 44 * diag2);
          }
        }

        UIBuilder.drawBar(gfx, cx - 100, 160, 200, 9, frac, PALETTE.CYAN);
      };

      const doSlash = () => {
        if (finished) return;
        presses += 1;
        AudioSystem.playSlash(scene);
        scene.cameras.main.shake(60, 0.005);
        btnTxt.setText(`[E] RISCAR CADERNO (${Math.min(presses, TARGET)}/${TARGET})`);
        drawNotebook();
        if (presses >= TARGET) {
          finished = true;
          AudioSystem.playMirrorBreak(scene);
          scene.cameras.main.flash(300, 92, 225, 230);
          scene.cameras.main.shake(380, 0.018);
          title.setText('RESSONÂNCIA QUÂNTICA! 6ª PONTA ESTILHAÇADA!').setTint(PALETTE.BRIGHT_GOLD);
          scene.input?.keyboard?.off('keydown', onKeyDown);
          scene.events?.off('update', onUpdate);
          scene.time.delayedCall(950, () => {
            objs.forEach((o) => o?.destroy?.());
            scene.inMinigame = false;
            scene.setHudVisible?.(true);
            resolve({ won: true });
          });
        }
      };

      const onKeyDown = (event) => {
        if (['KeyE', 'Space', 'Enter', 'KeyZ'].includes(event.code)) {
          event.stopPropagation?.();
          doSlash();
        }
      };

      const onUpdate = () => {
        if (finished) return;
        if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('light')) {
          GamepadSystem.consumeAction('confirm');
          doSlash();
        }
      };

      zone.on('pointerdown', doSlash);
      scene.input.keyboard.on('keydown', onKeyDown);
      scene.events.on('update', onUpdate);
      drawNotebook();
    });
  },
};

// =============================================================================
// 5. CENA 18 — FUGA DO SESC (sesc_integrity_bar: 100% -> 65% -> 30% -> 0%)
//    Com animações 16-bit ao vivo dos 7 heróis, lajes flutuantes, viga da
//    biblioteca com Andrey, colapso da Praça Central e salto no portal!
// =============================================================================
export const EscapeSescMinigame = {
  async run(scene) {
    scene.inMinigame = true;
    scene.setHudVisible?.(false);
    AudioSystem.playMusic(scene, 'escape');

    const d = 11650;
    const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120614, 1)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const stageGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 1);
    const barGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 4);
    const hdrTxt = UIBuilder.createText(scene, centerX(), 8, 'INTEGRIDADE DO SESC: 100%', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 5,
    });
    const stageBanner = UIBuilder.createText(scene, centerX(), 31, '', {
      color: PALETTE.CYAN, originX: 0.5, depth: d + 5,
    });

    // Sprites animados dos 7 amigos na fuga!
    const heroKeys = ['marcelo_lima', 'hero_marya', 'hero_mv', 'hero_jason', 'hero_andrey', 'hero_acerola', 'hero_alves'];
    const heroSprites = heroKeys.map((key, idx) => {
      const spr = scene.add.sprite(74 + idx * 36, 126, key, 0)
        .setOrigin(0.5, 0.85)
        .setScale(1.15)
        .setScrollFactor(0)
        .setDepth(d + 3);
      return spr;
    });

    // Partículas de brasas / estilhaços subindo no fundo
    const embers = Array.from({ length: 16 }, (_, i) => ({
      x: (i * 29) % GAME_WIDTH,
      y: 52 + ((i * 19) % 100),
      vx: -28 - (i % 4) * 14,
      vy: -12 - (i % 3) * 8,
      color: i % 3 === 0 ? PALETTE.NEON_VIOLET : i % 2 === 0 ? PALETTE.ORANGE : PALETTE.BRIGHT_GOLD,
    }));

    let currentStage = 1; // 1 = Pátio Flutuante, 2 = Biblioteca (Viga), 3 = Praça -> Portal
    let stageProgress = 0; // 0..1 conforme o jogador acerta os QTEs
    let animTime = 0;
    let jumpPulse = 0;
    let beamLift = 0;

    const onStageUpdate = (_t, delta) => {
      const dt = delta / 1000;
      animTime += dt;
      jumpPulse = Math.max(0, jumpPulse - dt * 3.8);
      beamLift = Math.max(0, beamLift - dt * 2.4);

      stageGfx.clear();
      // Fundo dramático da janela de ação (y: 44..156)
      stageGfx.fillStyle(currentStage === 3 ? 0x26091a : currentStage === 2 ? 0x1e0e1e : 0x1a0c24, 1);
      stageGfx.fillRect(0, 44, GAME_WIDTH, 112);
      stageGfx.fillStyle(0xff5e2b, currentStage === 3 ? 0.30 : 0.18);
      stageGfx.fillRect(0, 114, GAME_WIDTH, 42);

      // Fenda do Vazio avançando pela esquerda!
      const voidW = 34 + currentStage * 18 + Math.sin(animTime * 6) * 5;
      stageGfx.fillStyle(0x4c1d95, 0.72);
      stageGfx.fillRect(0, 44, voidW, 112);
      stageGfx.lineStyle(2, PALETTE.NEON_VIOLET, 0.95);
      stageGfx.lineBetween(voidW, 44, voidW + Math.sin(animTime * 9) * 8, 156);

      // Brasas e detritos voando
      embers.forEach((eb) => {
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        if (eb.x < 0) eb.x = GAME_WIDTH - 4;
        if (eb.y < 46) eb.y = 150;
        stageGfx.fillStyle(eb.color, 0.8);
        stageGfx.fillRect(Math.round(eb.x), Math.round(eb.y), 3, 2);
      });

      if (currentStage === 1) {
        // TRECHO 1: 4 lajes flutuantes balançando sobre o abismo do Pátio!
        for (let s = 0; s < 4; s += 1) {
          const sx = 54 + s * 84;
          const sy = 132 + Math.sin(animTime * 4 + s * 1.4) * 5;
          stageGfx.fillStyle(0x64748b, 1);
          stageGfx.fillRect(sx, sy, 62, 12);
          stageGfx.lineStyle(1.5, PALETTE.CYAN, 0.8);
          stageGfx.strokeRect(sx, sy, 62, 12);
        }
        heroSprites.forEach((spr, idx) => {
          const baseX = 66 + idx * 36 + stageProgress * 58;
          const bob = Math.abs(Math.sin(animTime * 8 + idx * 0.9)) * 7 + jumpPulse * 14;
          spr.setPosition(Math.min(GAME_WIDTH - 24, baseX), 130 - bob);
          spr.setAngle(Math.sin(animTime * 10 + idx) * 6);
        });
      } else if (currentStage === 2) {
        // TRECHO 2: Biblioteca em colapso — Andrey segura a viga com o Martelo de Juiz!
        // Estantes tombando ao fundo
        [68, 134, 294, 344].forEach((bx, bi) => {
          stageGfx.fillStyle(0x5c3721, 0.9);
          stageGfx.fillRect(bx, 66 + (bi % 2) * 8, 22, 86);
        });
        // Chão da biblioteca
        stageGfx.fillStyle(0x47382c, 1);
        stageGfx.fillRect(0, 136, GAME_WIDTH, 20);
        // Viga de concreto caindo no centro — sobe quando o jogador pressiona QTE!
        const beamY = 82 - stageProgress * 16 - beamLift * 14 + Math.sin(animTime * 14) * 2;
        stageGfx.fillStyle(0x94a3b8, 1);
        stageGfx.fillRect(118, beamY, 188, 14);
        stageGfx.lineStyle(2, PALETTE.BRIGHT_RED, 0.9);
        stageGfx.strokeRect(118, beamY, 188, 14);
        // Aura azul do Martelo de Juiz de Andrey segurando a viga!
        stageGfx.lineStyle(2, PALETTE.SKY_HORIZON, 0.95);
        stageGfx.strokeCircle(centerX(), beamY + 26, 16 + beamLift * 10);

        heroSprites.forEach((spr, idx) => {
          if (idx === 4) {
            // Andrey centralizado segurando a viga!
            spr.setPosition(centerX(), 138);
            spr.setAngle(0);
          } else {
            const runX = 64 + ((idx * 48 + animTime * 42 + stageProgress * 90) % 280);
            const hop = Math.abs(Math.sin(animTime * 9 + idx)) * 5;
            spr.setPosition(runX, 138 - hop);
            spr.setAngle(4);
          }
        });
      } else {
        // TRECHO 3: Praça Central rachando em direção ao Portal de Extração à direita!
        const crackX = 90 + stageProgress * 60;
        stageGfx.fillStyle(0x6b635c, 1);
        stageGfx.fillRect(crackX, 134, GAME_WIDTH - crackX - 42, 22);
        // Portal luminoso no portão leste
        const portalX = GAME_WIDTH - 34;
        stageGfx.fillStyle(PALETTE.CYAN, 0.45);
        stageGfx.fillEllipse(portalX, 114, 34, 64);
        stageGfx.lineStyle(3, PALETTE.WHITE, 0.95);
        stageGfx.strokeEllipse(portalX, 114, 22 + Math.sin(animTime * 10) * 3, 52);

        heroSprites.forEach((spr, idx) => {
          const rushX = Math.min(portalX - 8, 92 + idx * 24 + stageProgress * 145);
          const hop = Math.abs(Math.sin(animTime * 11 + idx)) * 6 + jumpPulse * 14;
          spr.setPosition(rushX, 134 - hop);
          spr.setAngle(8);
        });
      }

      // Moldura limpa da cena animada
      stageGfx.lineStyle(1, PALETTE.BRIGHT_GOLD, 0.45);
      stageGfx.strokeRect(1, 44, GAME_WIDTH - 2, 112);
    };

    scene.events.on('update', onStageUpdate);

    const updateIntegrityHud = (pct, label, stageNum) => {
      currentStage = stageNum;
      stageProgress = 0;
      SaveSystem.setSescIntegrity(pct);
      hdrTxt.setText(`INTEGRIDADE DO SESC: ${pct}%`);
      stageBanner.setText(label);
      barGfx.clear();
      const col = pct > 60 ? PALETTE.LIME : pct > 30 ? PALETTE.ORANGE : PALETTE.BRIGHT_RED;
      UIBuilder.drawBar(barGfx, centerX() - 140, 20, 280, 7, pct / 100, col);
    };

    const runActionChallenge = (promptLabel, btnLabel, neededHits) =>
      new Promise((resolve) => {
        let hits = 0;
        let done = false;
        // Painel QTE posicionado embaixo da animação (y: 162) para nunca cobrir os 7 heróis correndo!
        const pPanel = UIBuilder.drawPanel(scene, centerX() - 154, 162, 308, 68, {
          borderColor: PALETTE.BRIGHT_RED, depth: d + 5,
        });
        const pTxt = UIBuilder.createText(scene, centerX(), 170, promptLabel, {
          color: PALETTE.WHITE, originX: 0.5, depth: d + 6,
        });
        const bTxt = UIBuilder.createText(scene, centerX(), 190, `${btnLabel} (0/${neededHits})`, {
          color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 6,
        });
        const pBar = scene.add.graphics().setScrollFactor(0).setDepth(d + 6);
        const z = scene.add.zone(0, 44, GAME_WIDTH, GAME_HEIGHT - 44)
          .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 9).setInteractive({ useHandCursor: true });

        const drawP = () => {
          pBar.clear();
          UIBuilder.drawBar(pBar, centerX() - 116, 210, 232, 8, hits / neededHits, PALETTE.CYAN);
        };

        const hit = () => {
          if (done) return;
          hits += 1;
          stageProgress = hits / neededHits;
          jumpPulse = 1;
          beamLift = 1;
          AudioSystem.playHeavy(scene);
          scene.cameras.main.shake(90, 0.009);
          bTxt.setText(`${btnLabel} (${Math.min(hits, neededHits)}/${neededHits})`);
          drawP();
          if (hits >= neededHits) {
            done = true;
            scene.input?.keyboard?.off('keydown', onKey);
            scene.events?.off('update', onPad);
            pPanel.destroy();
            pTxt.destroy();
            bTxt.destroy();
            pBar.destroy();
            z.destroy();
            resolve();
          }
        };

        const onKey = (ev) => {
          if (['KeyE', 'Space', 'Enter', 'KeyZ'].includes(ev.code)) {
            ev.stopPropagation?.();
            hit();
          }
        };
        const onPad = () => {
          if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('light')) {
            GamepadSystem.consumeAction('confirm');
            hit();
          }
        };

        z.on('pointerdown', hit);
        scene.input.keyboard.on('keydown', onKey);
        scene.events.on('update', onPad);
        drawP();
      });

    try {
      // TRECHO 1: 100% -> 65% (Pátio Flutuante)
      updateIntegrityHud(100, 'TRECHO 1: PÁTIO FLUTUANTE', 1);
      await DialogSystem.show(scene, CENA18_TRECHO1_PATIO);
      await runActionChallenge('Salte sobre as lajes flutuantes do Pátio!', '[E / ESPAÇO] SALTAR LAJES', 5);
      AudioSystem.playExplosion(scene);
      scene.cameras.main.shake(300, 0.015);
      updateIntegrityHud(65, 'TRECHO 2: COLAPSO DA BIBLIOTECA', 2);

      // TRECHO 2: 65% -> 30% (Biblioteca — Andrey segura viga com martelo)
      await DialogSystem.show(scene, CENA18_TRECHO2_BIBLIOTECA);
      await runActionChallenge('Segure a viga com o martelo do Andrey!', '[E / ESPAÇO] SEGURAR VIGA', 8);
      AudioSystem.playExplosion(scene);
      scene.cameras.main.shake(340, 0.018);
      updateIntegrityHud(30, 'TRECHO 3: PRAÇA CENTRAL EM COLAPSO', 3);

      // TRECHO 3: 30% -> 0% (Praça Central — Mv puxa Jason, Lima puxa Marya!)
      await DialogSystem.show(scene, CENA18_TRECHO3_ESCADARIA);
      await runActionChallenge('Agarre a mão de Marya e salte pelo portão!', '[E / ESPAÇO] PULAR NO PORTÃO', 6);

      // Integridade chega a 0% -> Salto final e Whiteout cegante!
      updateIntegrityHud(0, 'COLAPSO TOTAL — EXTRAÇÃO!', 3);
      AudioSystem.playExplosion(scene);
      scene.cameras.main.shake(450, 0.025);
      const whiteout = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xffffff, 0)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 20);
      await new Promise((r) => {
        scene.tweens.add({ targets: whiteout, fillAlpha: 1, duration: 750, onComplete: r });
      });
      await waitMs(scene, 750);
      whiteout.destroy();
      return { won: true };
    } finally {
      scene.events?.off('update', onStageUpdate);
      heroSprites.forEach((s) => s?.destroy?.());
      stageGfx.destroy();
      bg.destroy();
      barGfx.destroy();
      hdrTxt.destroy();
      stageBanner.destroy();
      scene.inMinigame = false;
      scene.setHudVisible?.(true);
    }
  },
};
