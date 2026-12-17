/**
 * Ep2Minigames: Mecânicas interativas oficiais do Episódio 2 — Acrelândia em Caos (PDF v2.4):
 * 1. AlvesFaithDuelMinigame    — Cena 04: Provação de Fé (Alves solo vs Demônio da Dúvida; Firmeza 100%, 3 ondas)
 * 2. MvGrimoireChoiceSequence  — Cena 07: Alcova do Mercado Negro (Escolha solo de Mv -> Pacto Demoníaco + Corrupção 1)
 * 3. TempleExtractionMinigame  — Cena 13: Corrida de Extração no Templo-Pirâmide + Sacrifício de Boleto
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import {
  EP2_CENA04_CAPELA_INTRO,
  EP2_CENA04_CAPELA_VITORIA,
  EP2_CENA07_GRIMORIO_INTRO,
  EP2_CENA07_GRIMORIO_POS_ACEITAR,
  EP2_CENA07_GRIMORIO_POS_HESITAR,
  EP2_CENA13_SACRIFICIO_BOLETO,
} from '../data/scriptEp2.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';

function waitMs(scene, ms) {
  return new Promise((resolve) => scene.time.delayedCall(ms, resolve));
}

// =============================================================================
// 1. CENA 04 — PROVAÇÃO DE FÉ: SEMINARISTA ALVES SOLO VS DEMÔNIO DA DÚVIDA
//    Firmeza: 100% | 3 ondas de sussurro sombrio | [Espaço] ritmo do terço + [E] contra-ataque
//    Se Firmeza zerar, Alves ajoelha e reinicia a rodada.
// =============================================================================
export const AlvesFaithDuelMinigame = {
  async run(scene) {
    scene.inCutscene = true;
    scene.setHudVisible?.(false);
    try {
      AudioSystem.playMusic(scene, 'chapel');
      await scene.watcher.playDialogue(EP2_CENA04_CAPELA_INTRO);
      AudioSystem.playMusic(scene, 'duel');

    await new Promise((resolve) => {
      const d = 11650;
      const objs = [];
      let finished = false;
      let wave = 1; // 1..5
      const MAX_WAVES = 5;
      let firmeza = 100;
      let counterCharge = 0; // 0..100 -> ao chegar a 100, libera [E] Contra-ataque!
      let beatPhase = 0;
      let animTime = 0;
      let prayerPulse = 0;
      let counterFlash = 0;
      let hitShake = 0;

      // Padrão estético 16-bit do Episódio 1: palco cinematográfico full-width (y: 44..152) + HUD no topo + QTE embaixo
      const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0b0716, 1)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
      const stageGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 1);
      const hudBarGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 4);

      const title = UIBuilder.createText(scene, centerX(), 8, `PROVAÇÃO DE FÉ — ALVES SOLO (ONDA 1/${MAX_WAVES})`, {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 5,
      });
      const sub = UIBuilder.createText(scene, centerX(), 31, '[ESPAÇO] no ritmo dourado do terço • [E] Contra-atacar', {
        color: PALETTE.CYAN, originX: 0.5, depth: d + 5,
      });

      // Sprites 16-bit oficiais de Alves e do Demônio da Dúvida no palco da Capela
      const alvesSpr = scene.add.sprite(98, 128, scene.textures.exists('hero_alves') ? 'hero_alves' : 'marcelo_lima', 0)
        .setOrigin(0.5, 0.85).setScale(1.35).setScrollFactor(0).setDepth(d + 3);
      const demonKey = scene.textures.exists('boss_fragmento') ? 'boss_fragmento' : 'enemy_espectro';
      const demonSpr = scene.add.sprite(GAME_WIDTH - 96, 118, demonKey, 0)
        .setOrigin(0.5, 0.85).setScale(1.15).setTint(0x9333ea).setFlipX(true).setScrollFactor(0).setDepth(d + 3);

      // Partículas de luz sagrada (esquerda) e sussurros sombrios (direita)
      const motes = Array.from({ length: 16 }, (_, i) => ({
        x: (i * 29) % GAME_WIDTH,
        y: 50 + ((i * 17) % 94),
        vx: i % 2 === 0 ? 10 + (i % 3) * 5 : -18 - (i % 4) * 6,
        vy: -8 - (i % 3) * 5,
        color: i % 2 === 0 ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET,
      }));

      // Painel QTE posicionado abaixo da animação (y: 158..232) para nunca cobrir os personagens!
      const qtePanel = UIBuilder.drawPanel(scene, centerX() - 166, 158, 332, 74, {
        borderColor: PALETTE.BRIGHT_GOLD,
        depth: d + 4,
      });
      const qteGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 5);
      const statusTxt = UIBuilder.createText(scene, centerX(), 164, 'Sustente a postura no ritmo da batida!', {
        color: PALETTE.WHITE, originX: 0.5, depth: d + 6,
      });

      // Botões clicáveis / touch (Android e Mouse) integrados ao painel inferior
      const b1Panel = UIBuilder.drawPanel(scene, centerX() - 150, 204, 142, 22, { borderColor: PALETTE.BRIGHT_GOLD, depth: d + 5 });
      const b1Txt = UIBuilder.createText(scene, centerX() - 79, 211, '[ESPAÇO] TERÇO', {
        color: PALETTE.WHITE, originX: 0.5, depth: d + 6,
      });
      const b1Zone = scene.add.zone(centerX() - 150, 204, 142, 22)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 9).setInteractive({ useHandCursor: true });

      const b2Panel = UIBuilder.drawPanel(scene, centerX() + 8, 204, 142, 22, { borderColor: PALETTE.CYAN, depth: d + 5 });
      const b2Txt = UIBuilder.createText(scene, centerX() + 79, 211, '[E] CONTRA-ATAQUE', {
        color: PALETTE.WHITE, originX: 0.5, depth: d + 6,
      });
      const b2Zone = scene.add.zone(centerX() + 8, 204, 142, 22)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 9).setInteractive({ useHandCursor: true });

      objs.push(
        bg, stageGfx, hudBarGfx, title, sub, alvesSpr, demonSpr,
        qtePanel, qteGfx, statusTxt, b1Panel, b1Txt, b1Zone, b2Panel, b2Txt, b2Zone
      );

      const drawDuel = (dt = 0) => {
        const cx = centerX();
        stageGfx.clear();
        hudBarGfx.clear();
        qteGfx.clear();

        // Barra de Firmeza no topo (padrão Ep. 1)
        UIBuilder.drawBar(hudBarGfx, cx - 140, 20, 280, 7, firmeza / 100, firmeza > 40 ? PALETTE.BRIGHT_GOLD : PALETTE.BRIGHT_RED);

        // Palco da Capela em Ruínas (y: 44..152)
        stageGfx.fillStyle(0x130b22, 1);
        stageGfx.fillRect(0, 44, GAME_WIDTH, 108);
        // Vitrais quebrados ao fundo + feixe de luz dourada sobre Alves
        [54, 134, 292, 368].forEach((wx, idx) => {
          stageGfx.fillStyle(idx < 2 ? 0x2a1f47 : 0x241038, 0.85);
          stageGfx.fillRect(wx - 14, 52, 28, 66);
          stageGfx.lineStyle(1, idx < 2 ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET, 0.45);
          stageGfx.strokeRect(wx - 14, 52, 28, 66);
        });
        stageGfx.fillStyle(PALETTE.BRIGHT_GOLD, 0.12 + prayerPulse * 0.14);
        stageGfx.fillTriangle(98, 44, 54, 152, 146, 152);
        // Chão de pedra da Capela
        stageGfx.fillStyle(0x282238, 1);
        stageGfx.fillRect(0, 130, GAME_WIDTH, 22);
        stageGfx.lineStyle(1, 0x4c4166, 0.7);
        stageGfx.lineBetween(0, 130, GAME_WIDTH, 130);

        // Partículas flutuantes no palco
        motes.forEach((m) => {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.x < 4) m.x = GAME_WIDTH - 4;
          if (m.x > GAME_WIDTH - 4) m.x = 4;
          if (m.y < 46) m.y = 146;
          stageGfx.fillStyle(m.color, 0.72);
          stageGfx.fillRect(Math.round(m.x), Math.round(m.y), 2, 2);
        });

        // Aura dourada do terço de Alves + aura sombria do Demônio
        const auraR = 20 + Math.sin(animTime * 6) * 3 + prayerPulse * 12;
        stageGfx.lineStyle(2, PALETTE.BRIGHT_GOLD, 0.55 + prayerPulse * 0.4);
        stageGfx.strokeCircle(alvesSpr.x, alvesSpr.y - 14, auraR);
        const darkR = 24 + Math.cos(animTime * 5) * 4 + wave * 1.5;
        stageGfx.fillStyle(0x581c87, 0.22);
        stageGfx.fillCircle(demonSpr.x, demonSpr.y - 16, darkR);
        stageGfx.lineStyle(1.5, PALETTE.BRIGHT_RED, 0.65);
        stageGfx.strokeCircle(demonSpr.x, demonSpr.y - 16, darkR);

        // Feixe dourado de contra-ataque cruzando a capela!
        if (counterFlash > 0) {
          stageGfx.fillStyle(PALETTE.BRIGHT_GOLD, counterFlash * 0.55);
          stageGfx.fillRect(alvesSpr.x + 8, 92, demonSpr.x - alvesSpr.x - 12, 18);
          stageGfx.lineStyle(2, PALETTE.WHITE, counterFlash);
          stageGfx.lineBetween(alvesSpr.x + 8, 101, demonSpr.x, 101);
        }

        // Posição e animação viva dos sprites
        alvesSpr.setPosition(98 + (hitShake > 0 ? Math.sin(animTime * 45) * 3 : 0), 130 - prayerPulse * 5);
        demonSpr.setPosition(GAME_WIDTH - 96 + counterFlash * 10, 120 + Math.sin(animTime * 4.2) * 5);

        // Moldura limpa do palco (padrão Ep. 1)
        stageGfx.lineStyle(1, PALETTE.BRIGHT_GOLD, 0.5);
        stageGfx.strokeRect(1, 44, GAME_WIDTH - 2, 108);

        // Barra rítmica do terço + barra de carga do contra-ataque no painel inferior
        const cursorX = cx - 110 + ((Math.sin(beatPhase) + 1) / 2) * 220;
        qteGfx.fillStyle(0x1e293b, 1);
        qteGfx.fillRect(cx - 114, 177, 228, 10);
        const goldHalf = wave >= 4 ? 22 : 30;
        qteGfx.fillStyle(PALETTE.BRIGHT_GOLD, 0.78);
        qteGfx.fillRect(cx - goldHalf, 177, goldHalf * 2, 10);
        qteGfx.fillStyle(PALETTE.WHITE, 1);
        qteGfx.fillRect(cursorX - 3, 174, 6, 16);

        UIBuilder.drawBar(qteGfx, cx - 114, 193, 228, 6, counterCharge / 100, counterCharge >= 100 ? PALETTE.LIME : PALETTE.CYAN);
      };

      const pressRosaryBeat = () => {
        if (finished) return;
        const goldLimit = wave >= 4 ? 0.27 : 0.36;
        const inGoldZone = Math.abs(Math.sin(beatPhase)) <= goldLimit;
        if (inGoldZone) {
          prayerPulse = 1;
          AudioSystem.playConfirm(scene);
          firmeza = Math.min(100, firmeza + 9);
          counterCharge = Math.min(100, counterCharge + (wave >= 4 ? 34 : 36));
          if (counterCharge >= 100) {
            statusTxt.setText('POSTURA FIRME! Pressione [E] para dissipar a onda!').setTint(PALETTE.LIME);
          } else {
            statusTxt.setText('Fé sustentada! Continue no ritmo do terço!').setTint(PALETTE.BRIGHT_GOLD);
          }
        } else {
          hitShake = 0.45;
          AudioSystem.playCancel(scene);
          firmeza = Math.max(0, firmeza - 22);
          scene.cameras.main.shake(120, 0.008);
          statusTxt.setText('Os sussurros abalaram a postura! Acerte na faixa dourada!').setTint(PALETTE.ORANGE);
          checkResetWave();
        }
      };

      const pressCounter = () => {
        if (finished) return;
        if (counterCharge < 100) {
          AudioSystem.playCancel(scene);
          statusTxt.setText('Encha a barra no ritmo do terço [ESPAÇO] antes de contra-atacar!').setTint(PALETTE.ORANGE);
          return;
        }
        counterFlash = 1;
        AudioSystem.playHeavy(scene);
        scene.cameras.main.flash(200, 255, 225, 90);
        if (wave >= MAX_WAVES) {
          finished = true;
          statusTxt.setText('Sombra dissipada pela oração firme!').setTint(PALETTE.BRIGHT_GOLD);
          scene.input?.keyboard?.off('keydown', onKeyDown);
          scene.events?.off('update', onUpdate);
          scene.events?.off('shutdown', onShutdown);
          scene.time.delayedCall(800, () => {
            objs.forEach((o) => o?.destroy?.());
            resolve();
          });
        } else {
          wave += 1;
          counterCharge = 0;
          firmeza = Math.min(100, firmeza + 16);
          title.setText(`PROVAÇÃO DE FÉ — ALVES SOLO (ONDA ${wave}/${MAX_WAVES})`);
          statusTxt.setText(
            wave >= 4
              ? `Onda ${wave}/${MAX_WAVES}! Faixa dourada menor e sussurro intenso!`
              : `Onda ${wave}/${MAX_WAVES}! O sussurro ficou mais rápido!`
          ).setTint(wave >= 4 ? PALETTE.ORANGE : PALETTE.CYAN);
        }
      };

      const checkResetWave = () => {
        if (firmeza <= 0) {
          AudioSystem.playCancel(scene);
          firmeza = 100;
          counterCharge = 0;
          statusTxt.setText('Alves ajoelhou... mas se ergue! Rodada reiniciada!').setTint(PALETTE.BRIGHT_RED);
        }
      };

      const onUpdate = (_t, delta) => {
        if (finished) return;
        const dt = delta / 1000;
        animTime += dt;
        prayerPulse = Math.max(0, prayerPulse - dt * 3.2);
        counterFlash = Math.max(0, counterFlash - dt * 2.8);
        hitShake = Math.max(0, hitShake - dt * 2.5);
        beatPhase += dt * (2.8 + wave * 0.58);
        // Sussurro drena firmeza com intensidade crescente
        firmeza = Math.max(0, firmeza - (5.5 + wave * 1.6) * dt);
        checkResetWave();

        if (GamepadSystem.justPressed('dodge') || GamepadSystem.justPressed('confirm')) {
          GamepadSystem.consumeAction('confirm');
          if (counterCharge >= 100) pressCounter();
          else pressRosaryBeat();
        } else if (GamepadSystem.justPressed('light')) {
          GamepadSystem.consumeAction('light');
          pressCounter();
        }
        drawDuel(dt);
      };

      const onKeyDown = (ev) => {
        if (finished) return;
        if (ev.code === 'Space') {
          ev.stopPropagation?.();
          pressRosaryBeat();
        } else if (ev.code === 'KeyE' || ev.code === 'Enter' || ev.code === 'KeyC') {
          ev.stopPropagation?.();
          if (counterCharge >= 100) pressCounter();
          else pressRosaryBeat();
        } else if (ev.code === 'KeyZ' || ev.code === 'KeyX' || ev.code === 'KeyV') {
          ev.stopPropagation?.();
          pressCounter();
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

      b1Zone.on('pointerdown', pressRosaryBeat);
      b2Zone.on('pointerdown', pressCounter);
      scene.input.keyboard.on('keydown', onKeyDown);
      scene.events.on('update', onUpdate);
      scene.events.once('shutdown', onShutdown);
      drawDuel(0);
    });

    AudioSystem.playMusic(scene, 'chapel');
    await scene.watcher.playDialogue(EP2_CENA04_CAPELA_VITORIA);
    return { won: true };
    } finally {
      scene.setHudVisible?.(true);
      scene.inCutscene = false;
    }
  },
};

// =============================================================================
// 2. CENA 07 — MERCADO NEGRO: O GRIMÓRIO DE MV (ESCOLHA SOLO CANÔNICA)
//    Opção A (Aceitar) ou Opção B (Hesitar -> visão de Medeiros esmagando o grupo)
//    Resultado canônico: mv_grimoire_pact = true, mv_corruption_seed = 1
// =============================================================================
export const MvGrimoireChoiceSequence = {
  async run(scene) {
    scene.inCutscene = true;
    try {
      AudioSystem.playMusic(scene, 'ep2_pacto');
      await scene.watcher.playDialogue(EP2_CENA07_GRIMORIO_INTRO);

      const choice = await DialogSystem.askChoice(
        scene,
        {
          speaker: 'Mv',
          portraitSheet: 'portraits_ep1',
          portrait: 6, // EP1_PORTRAITS.MV
          color: PALETTE.NEON_VIOLET,
          text: 'O Grimório pulsa nas mãos de Mv. O que fazer?',
        },
        [
          { id: 'accept', label: 'A) Aceitar o Pacto pela força' },
          { id: 'hesitate', label: 'B) Hesitar e tentar recusar' },
        ]
      );

      if (choice === 'accept') {
        AudioSystem.playPact(scene);
        scene.cameras.main.flash(260, 170, 60, 255);
        await scene.watcher.playDialogue(EP2_CENA07_GRIMORIO_POS_ACEITAR);
      } else {
        // Visão sombria de Medeiros esmagando o grupo força Mv a aceitar por instinto de proteção!
        AudioSystem.playMirrorBreak(scene);
        scene.cameras.main.shake(320, 0.015);
        scene.cameras.main.flash(260, 255, 60, 90);
        await scene.watcher.playDialogue(EP2_CENA07_GRIMORIO_POS_HESITAR);
      }

      scene.worldState.activateGrimoirePact();
      scene.party.unlockMvGrimoirePact();
      scene.syncSaveState();
      UIBuilder.showToast(scene, 'Mv desbloqueou o Pacto Demoníaco!', PALETTE.NEON_VIOLET, 48);
      return { choice };
    } finally {
      scene.inCutscene = false;
    }
  },
};

// =============================================================================
// 3. CENA 13 — TEMPLO-PIRÂMIDE: CORRIDA DE EXTRAÇÃO & SACRIFÍCIO DE BOLETO
// =============================================================================
export const TempleExtractionMinigame = {
  async run(scene) {
    const prevCutscene = Boolean(scene.inCutscene);
    scene.inCutscene = true;
    scene.setHudVisible?.(false);
    try {
      AudioSystem.playMusic(scene, 'ep2_sabotagem');

    await new Promise((resolve) => {
      const d = 11680;
      const objs = [];
      let finished = false;
      let progress = 0; // 0..100 até a comporta blindada
      const MAX_GATE_TIME = 22;
      let gateTimeLeft = MAX_GATE_TIME; // segundos antes de a comporta fechar
      let debrisCooldown = 2.6;
      let debrisWarning = 0; // >0 = alerta de escombro caindo (pular com [C]/Shift ou esperar cair)
      let jumpSafeUntil = 0;
      let animTime = 0;
      let jumpPulse = 0;

      // Padrão estético 16-bit do Episódio 1: palco full-width (y: 44..156) + HUD no topo + QTE embaixo
      const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120610, 1)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
      const stageGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 1);
      const hudBarGfx = scene.add.graphics().setScrollFactor(0).setDepth(d + 4);

      const title = UIBuilder.createText(scene, centerX(), 8, 'TEMPLO EM COLAPSO — CORRA PARA A COMPORTA!', {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 5,
      });
      const timerTxt = UIBuilder.createText(scene, centerX(), 31, `COMPORTA FECHANDO: ${MAX_GATE_TIME}s`, {
        color: PALETTE.BRIGHT_RED, originX: 0.5, depth: d + 5,
      });

      // Sprites animados 16-bit do esquadrão correndo + Boleto segurando a retaguarda!
      const squadKeys = ['marcelo_lima', 'hero_marya', 'hero_mv', 'hero_jason', 'hero_andrey', 'hero_acerola', 'hero_alves'];
      const squadSprites = squadKeys.map((key, idx) =>
        scene.add.sprite(56 + idx * 20, 134, scene.textures.exists(key) ? key : 'marcelo_lima', 0)
          .setOrigin(0.5, 0.85).setScale(1.05).setScrollFactor(0).setDepth(d + 3)
      );
      const boletoSpr = scene.add.sprite(34, 134, scene.textures.exists('npc_boleto') ? 'npc_boleto' : 'marcelo_lima', 0)
        .setOrigin(0.5, 0.85).setScale(1.15).setScrollFactor(0).setDepth(d + 3);

      const embers = Array.from({ length: 16 }, (_, i) => ({
        x: (i * 31) % GAME_WIDTH,
        y: 48 + ((i * 19) % 102),
        vx: -34 - (i % 4) * 14,
        vy: -10 - (i % 3) * 8,
        color: i % 3 === 0 ? PALETTE.BRIGHT_RED : i % 2 === 0 ? PALETTE.ORANGE : PALETTE.BRIGHT_GOLD,
      }));

      // Painel QTE inferior (y: 162..230) para nunca cobrir os sprites correndo!
      const qtePanel = UIBuilder.drawPanel(scene, centerX() - 162, 162, 324, 68, {
        borderColor: PALETTE.BRIGHT_RED, depth: d + 4,
      });
      const hintTxt = UIBuilder.createText(scene, centerX(), 170, 'Aperte [ESPAÇO] / [E] para correr e saltar os escombros!', {
        color: PALETTE.CYAN, originX: 0.5, depth: d + 5,
      });
      const btnBg = UIBuilder.drawPanel(scene, centerX() - 94, 192, 188, 28, {
        borderColor: PALETTE.BRIGHT_GOLD, depth: d + 5,
      });
      const btnTxt = UIBuilder.createText(scene, centerX(), 202, '[ESPAÇO] CORRER E SALTAR!', {
        color: PALETTE.WHITE, originX: 0.5, depth: d + 6,
      });
      const zone = scene.add.zone(0, 44, GAME_WIDTH, GAME_HEIGHT - 44)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 9).setInteractive({ useHandCursor: true });

      objs.push(
        bg, stageGfx, hudBarGfx, title, timerTxt, boletoSpr, ...squadSprites,
        qtePanel, hintTxt, btnBg, btnTxt, zone
      );

      const drawRun = (dt = 0) => {
        const cx = centerX();
        stageGfx.clear();
        hudBarGfx.clear();

        // Barra de progresso no topo (padrão Ep. 1)
        UIBuilder.drawBar(hudBarGfx, cx - 140, 20, 280, 7, progress / 100, PALETTE.LIME);

        // Corredor da Forja desmoronando (y: 44..156)
        stageGfx.fillStyle(0x210d1b, 1);
        stageGfx.fillRect(0, 44, GAME_WIDTH, 112);
        stageGfx.fillStyle(0xff5a2b, 0.20);
        stageGfx.fillRect(0, 112, GAME_WIDTH, 44);

        // Colunas do Templo passando ao fundo
        for (let p = 0; p < 5; p += 1) {
          const px = ((p * 96 - animTime * 72) % (GAME_WIDTH + 48) + GAME_WIDTH + 48) % (GAME_WIDTH + 48) - 24;
          stageGfx.fillStyle(0x3b2434, 0.85);
          stageGfx.fillRect(px, 46, 18, 86);
        }

        // Chão de pedra rachado
        stageGfx.fillStyle(0x3a2e39, 1);
        stageGfx.fillRect(0, 134, GAME_WIDTH, 22);
        stageGfx.lineStyle(1, PALETTE.ORANGE, 0.5);
        stageGfx.lineBetween(0, 134, GAME_WIDTH, 134);

        // Brasas e estilhaços voando
        embers.forEach((eb) => {
          eb.x += eb.vx * dt;
          eb.y += eb.vy * dt;
          if (eb.x < 0) eb.x = GAME_WIDTH - 4;
          if (eb.y < 46) eb.y = 150;
          stageGfx.fillStyle(eb.color, 0.85);
          stageGfx.fillRect(Math.round(eb.x), Math.round(eb.y), 3, 2);
        });

        // Comporta blindada descendo na direita
        const gateX = GAME_WIDTH - 36;
        const gateDrop = Math.round(((MAX_GATE_TIME - gateTimeLeft) / MAX_GATE_TIME) * 62);
        stageGfx.fillStyle(0x0f172a, 0.85);
        stageGfx.fillRect(gateX, 46, 28, 88);
        stageGfx.fillStyle(0x64748b, 1);
        stageGfx.fillRect(gateX + 2, 46, 24, 18 + gateDrop);
        stageGfx.lineStyle(2, PALETTE.BRIGHT_GOLD, 0.9);
        stageGfx.strokeRect(gateX + 2, 46, 24, 18 + gateDrop);

        // Posição do esquadrão correndo + Boleto cobrindo a retaguarda
        const leadX = 96 + (progress / 100) * (gateX - 116);
        const jumping = scene.time.now < jumpSafeUntil;
        squadSprites.forEach((spr, idx) => {
          const sx = Math.max(24, Math.min(gateX - 6, leadX - idx * 14));
          const hop = Math.abs(Math.sin(animTime * 11 + idx * 0.8)) * 5 + (jumping ? 14 : jumpPulse * 10);
          spr.setPosition(sx, 134 - hop);
          spr.setAngle(6);
        });
        const bolX = Math.max(22, leadX - 112);
        boletoSpr.setPosition(bolX, 134 - Math.abs(Math.sin(animTime * 9)) * 4);
        boletoSpr.setAngle(-4);

        // Alerta de escombro caindo do teto sobre o esquadrão!
        if (debrisWarning > 0) {
          const dropY = 48 + (1 - debrisWarning / 1.1) * 72;
          stageGfx.fillStyle(PALETTE.BRIGHT_RED, 0.28);
          stageGfx.fillRect(leadX - 24, 46, 48, 90);
          stageGfx.fillStyle(0x94a3b8, 1);
          stageGfx.fillRect(leadX - 16, dropY, 32, 16);
          stageGfx.lineStyle(2, PALETTE.ORANGE, 1);
          stageGfx.strokeRect(leadX - 16, dropY, 32, 16);
        }

        // Moldura limpa do palco (padrão Ep. 1)
        stageGfx.lineStyle(1, PALETTE.BRIGHT_GOLD, 0.45);
        stageGfx.strokeRect(1, 44, GAME_WIDTH - 2, 112);
      };

      const stepRun = () => {
        if (finished) return;
        jumpPulse = 1;
        const dodgedDebris = debrisWarning > 0 && debrisWarning < 0.65;
        if (dodgedDebris) {
          debrisWarning = 0;
          debrisCooldown = 2.8;
          jumpSafeUntil = scene.time.now + 280;
          progress = Math.min(100, progress + 8.5);
          hintTxt.setText('Salto limpo sobre os escombros! Continue correndo!').setTint(PALETTE.LIME);
        } else {
          jumpSafeUntil = scene.time.now + 140;
          progress = Math.min(100, progress + 6.2);
        }
        AudioSystem.playDodge(scene);
        scene.cameras.main.shake(60, 0.005);
        if (progress >= 100) {
          finished = true;
          AudioSystem.playExplosion(scene);
          scene.cameras.main.flash(260, 255, 190, 120);
          scene.input?.keyboard?.off('keydown', onKeyDown);
          scene.events?.off('update', onUpdate);
          scene.events?.off('shutdown', onShutdown);
          scene.time.delayedCall(550, () => {
            objs.forEach((o) => o?.destroy?.());
            resolve();
          });
        }
      };

      const onUpdate = (_t, delta) => {
        if (finished) return;
        const dt = delta / 1000;
        animTime += dt;
        jumpPulse = Math.max(0, jumpPulse - dt * 4.0);
        gateTimeLeft = Math.max(0, gateTimeLeft - dt);
        timerTxt.setText(`COMPORTA FECHANDO: ${Math.ceil(gateTimeLeft)}s`);

        if (debrisWarning > 0) {
          debrisWarning -= dt;
          if (debrisWarning <= 0) {
            debrisWarning = 0;
            debrisCooldown = 2.9;
            if (scene.time.now >= jumpSafeUntil) {
              progress = Math.max(0, progress - 8);
              AudioSystem.playCancel(scene);
              scene.cameras.main.shake(150, 0.012);
              hintTxt.setText('Escombro caiu no caminho! Salte na hora certa!').setTint(PALETTE.ORANGE);
            }
          }
        } else {
          debrisCooldown -= dt;
          if (debrisCooldown <= 0) {
            debrisWarning = 1.1;
            hintTxt.setText('ESCOMBRO CAINDO! Aperte [ESPAÇO] para saltar!').setTint(PALETTE.BRIGHT_RED);
          }
        }

        if (gateTimeLeft <= 0) {
          // Soft retry sem travar o jogador
          gateTimeLeft = MAX_GATE_TIME;
          progress = 0;
          debrisWarning = 0;
          debrisCooldown = 2.6;
          AudioSystem.playCancel(scene);
          hintTxt.setText('A comporta fechou! Recomeçando a corrida!').setTint(PALETTE.BRIGHT_RED);
        }
        if (GamepadSystem.justPressed('confirm') || GamepadSystem.justPressed('dodge') || GamepadSystem.justPressed('light')) {
          GamepadSystem.consumeAction('confirm');
          stepRun();
        }
        drawRun(dt);
      };

      const onKeyDown = (ev) => {
        if (['Space', 'KeyE', 'Enter', 'ShiftLeft', 'ShiftRight', 'KeyD', 'ArrowRight'].includes(ev.code)) {
          ev.stopPropagation?.();
          stepRun();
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

      zone.on('pointerdown', stepRun);
      scene.input.keyboard.on('keydown', onKeyDown);
      scene.events.on('update', onUpdate);
      scene.events.once('shutdown', onShutdown);
      drawRun(0);
    });

    // Sacrifício de Boleto travando os bots enquanto a comporta fecha!
    AudioSystem.playMusic(scene, 'ep2_sacrificio');
    await scene.watcher.playDialogue(EP2_CENA13_SACRIFICIO_BOLETO);
    scene.worldState.setBoletoAllyActive(false);
    scene.ep2.cena13FugaSacrificioDone = true;
    scene.syncSaveState();
    return { won: true };
    } finally {
      scene.setHudVisible?.(true);
      scene.inCutscene = prevCutscene;
    }
  },
};
