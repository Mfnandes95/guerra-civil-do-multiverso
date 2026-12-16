/**
 * CutsceneSystem: Motor cinematográfico 16-bit SNES do Episódio 1 ("O Último Dia no Sesc" — PDF v2.4).
 * Dirige todas as sequências narrativas das 23 cenas:
 * - Cenas 01 & 02: Dimensão do Vigia + Estacionamento (ônibus azul, tropeço, caderno com coroa de 6 pontas)
 * - Cena 09: Grande Escadaria (Turma reunida, Boleto alerta sobre a 7ª ponta, O Vigia congela o tempo)
 * - Cena 10: O Céu se Parte (obsidiana-roxo, trovão reverso, folhas sobem, O Arquiteto desce O Fragmento)
 * - Cena 12: Lipe, o Mago (35 anos, não jogável; vórtice roxo, TOC! no tempo, choque nos óculos de Acerola)
 * - Cena 13: Subsolo / Vestiário (mesa de ping-pong, memória fotográfica de Mv sobre o vão de 3cm)
 * - Cena 14: Armário / Almoxarifado (5 upgrades + caixa de latão -> STATE_MV_AMMO = 3)
 * - Cena 15: Corredor — O Vigia translúcido e Acerola atravessando-o sem vê-lo nem ouvi-lo
 * - Cena 16: Chegada de Medeiros (terno branco + coroa neon de 6 pontas + Soldados do Vazio)
 * - Cena 19: Acrelândia, Praça do Caos (cinzas, Acerola sem piada, gato siamês, página com 3º vulto apagado)
 * - Cenas 20, 21, 22 e 23: 4 Pós-Créditos (Arquiteto wireframe verde, Lipe, Boleto c/ 7ª Ponta, 3º Degrau + Caneta)
 */

import { letterbox, wrapCutscenes } from './Cinema.js';
import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import {
  CENA01_VIGIA_ABERTURA,
  CENA02_ESTACIONAMENTO,
  CENA09_ESCADARIA_PARTE1,
  CENA09_ESCADARIA_PLANOS,
  CENA09_VIGIA_FREEZE,
  CENA10_CEU_SE_PARTE,
  CENA12_LIPE_MAGO,
  CENA13_SUBSOLO_PINGPONG,
  CENA14_ARMARIO_UPGRADES,
  CENA15_CORREDOR_VIGIA,
  CENA16_MEDEIROS_CHEGADA,
  CENA19_PRACA_DO_CAOS,
  CENA20_POS_ARQUITETO,
  CENA21_POS_LIPE,
  CENA22_POS_BOLETO,
  CENA23_POS_ESCADARIA,
} from '../data/scriptCap1.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';
import { Ep1SpriteGenerator } from './Ep1SpriteGenerator.js';

class CutsceneSystemClass {
  constructor() {
    this.isPlaying = false;
  }

  wait(scene, ms) {
    return new Promise((resolve) => scene.time.delayedCall(ms, resolve));
  }

  createLetterbox(scene) {
    const off = letterbox(scene, 11000);
    return {
      close: async () => {
        await off();
      },
    };
  }

  moveActor(scene, sprite, targetX, targetY, speed = 85, prefix = 'marcelo_lima') {
    return new Promise((resolve) => {
      const dx = targetX - sprite.x;
      const dy = targetY - sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 2) {
        sprite.setPosition(targetX, targetY);
        resolve();
        return;
      }
      const duration = Math.max(120, Math.round((dist / speed) * 1000));
      let facing = 'down';
      if (Math.abs(dx) > Math.abs(dy)) {
        facing = 'side';
        sprite.setFlipX(dx < 0);
      } else {
        facing = dy < 0 ? 'up' : 'down';
        sprite.setFlipX(false);
      }
      const walkAnim = `${prefix}_${facing}_walk`;
      const idleAnim = `${prefix}_${facing}_idle`;
      if (scene.anims.exists(walkAnim)) sprite.play(walkAnim, true);

      scene.tweens.add({
        targets: sprite,
        x: targetX,
        y: targetY,
        duration,
        onUpdate: () => sprite.setDepth(sprite.y),
        onComplete: () => {
          if (scene.anims.exists(idleAnim)) sprite.play(idleAnim, true);
          resolve();
        },
      });
    });
  }

  drawCosmicSilverEye(scene, cx, cy, depth = 11220) {
    const gfx = scene.add.graphics().setScrollFactor(0).setDepth(depth);
    gfx.fillStyle(0xdbeeff, 0.16);
    gfx.fillEllipse(cx, cy, 88, 38);
    gfx.lineStyle(2, 0xe8f4ff, 0.95);
    gfx.strokeEllipse(cx, cy, 62, 24);
    gfx.fillStyle(0x75c4f0, 0.85);
    gfx.fillCircle(cx, cy, 10);
    gfx.fillStyle(0xffffff, 1);
    gfx.fillCircle(cx, cy, 5);
    return gfx;
  }

  // ===========================================================================
  // CENAS 01 & 02 — DIMENSÃO DO VIGIA + ESTACIONAMENTO (ÔNIBUS & CADERNO)
  // ===========================================================================
  async playPrologueComicIntro(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    scene.setHudVisible?.(false);
    // Abertura cósmica de O Cronista / O Vigia: mantém/inicia o Marker 1 (`bgm_misterio`)
    AudioSystem.playMusic(scene, 'title');

    const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 1)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(11200);

    // Silêncio inicial tenso na tela preta + Olho prateado de O Vigia (só para o jogador)
    await this.wait(scene, 1100);
    const eye = this.drawCosmicSilverEye(scene, centerX(), 68, 11214);
    eye.setScale(1, 0.05);
    scene.tweens.add({ targets: eye, scaleY: 1, duration: 750, ease: 'Sine.easeOut' });
    await this.wait(scene, 850);

    await DialogSystem.show(scene, CENA01_VIGIA_ABERTURA);

    // Corte seco: som de freio/suspensão de ônibus azul desbotado!
    eye.destroy();
    AudioSystem.playHeavy(scene);
    scene.cameras.main.shake(220, 0.01);
    scene.cameras.main.flash(180, 255, 220, 160);

    // Ilustração 16-bit do Estacionamento: ônibus azul desbotado + caderno aberto na coroa de 6 pontas
    const artGfx = scene.add.graphics().setScrollFactor(0).setDepth(11212);
    artGfx.fillStyle(0x2a2438, 1);
    artGfx.fillRect(0, 0, GAME_WIDTH, 168);
    // Céu alaranjado de fim de tarde em Acrelândia
    artGfx.fillStyle(0xd96b38, 0.85);
    artGfx.fillRect(0, 0, GAME_WIDTH, 86);
    artGfx.fillStyle(0xf5a623, 0.65);
    artGfx.fillRect(0, 44, GAME_WIDTH, 42);
    // Ônibus azul desbotado saindo à esquerda
    artGfx.fillStyle(0x3a5f8a, 1);
    artGfx.fillRect(16, 62, 138, 52);
    artGfx.fillStyle(0x8be9fd, 0.85);
    artGfx.fillRect(26, 72, 26, 18);
    artGfx.fillRect(58, 72, 26, 18);
    artGfx.fillRect(90, 72, 26, 18);
    artGfx.fillStyle(0x16161d, 1);
    artGfx.fillCircle(44, 114, 10);
    artGfx.fillCircle(124, 114, 10);
    // Caderno espiral preto caído aberto no meio-fio (Coroa de 6 pontas faiscando!)
    const cx = centerX() + 68;
    artGfx.fillStyle(0x14141f, 1);
    artGfx.fillRect(cx - 48, 74, 96, 66);
    artGfx.fillStyle(0xf5f0e1, 1);
    artGfx.fillRect(cx - 42, 79, 84, 56);
    artGfx.lineStyle(2, 0x1b1c2e, 1);
    artGfx.beginPath();
    artGfx.moveTo(cx - 30, 122);
    artGfx.lineTo(cx - 24, 92);
    artGfx.lineTo(cx - 14, 108);
    artGfx.lineTo(cx - 6, 88);
    artGfx.lineTo(cx + 2, 108);
    artGfx.lineTo(cx + 10, 90);
    artGfx.lineTo(cx + 18, 122);
    artGfx.closePath();
    artGfx.strokePath();
    // Vão vazio da 7ª ponta + faísca azul
    artGfx.lineStyle(1, PALETTE.CYAN, 0.95);
    artGfx.strokeRect(cx + 19, 92, 12, 26);

    await DialogSystem.show(scene, CENA02_ESTACIONAMENTO);
    artGfx.destroy();

    // Cartão oficial do Episódio 1
    AudioSystem.playPage(scene);
    const epSub = UIBuilder.createText(scene, centerX(), 90, 'GUERRA CIVIL DO MULTIVERSO — EPISÓDIO 1', {
      color: PALETTE.CYAN, originX: 0.5, depth: 11222,
    });
    const epTitle = UIBuilder.createText(scene, centerX(), 110, 'O ÚLTIMO DIA NO SESC', {
      size: 16, color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 11222,
    });
    await this.wait(scene, 1700);
    epSub.destroy();
    epTitle.destroy();

    await new Promise((res) => {
      scene.tweens.add({ targets: bg, alpha: 0, duration: 380, onComplete: () => { bg.destroy(); res(); } });
    });

    scene.setHudVisible?.(true);
    hero?.setCutsceneLock?.(false);
    scene.cameras.main.startFollow(hero.sprite, true, 0.16, 0.16);
    this.isPlaying = false;
  }

  // ===========================================================================
  // CENA 09 — GRANDE ESCADARIA: TURMA REUNIDA + BOLETO + VIGIA CONGELA TEMPO
  // ===========================================================================
  async playEscadariaReuniaoCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cam = scene.cameras.main;
    const bars = this.createLetterbox(scene);
    AudioSystem.playMusic(scene, 'calm');

    const cx = 272;
    const cy = 224;
    // Oculta NPCs/aliados pré-existentes no mapa para não duplicar personagens na reunião dos 7!
    const hiddenVisuals = [];
    const hideObj = (obj) => {
      if (obj && obj.visible) {
        hiddenVisuals.push(obj);
        obj.setVisible(false);
      }
    };
    (scene.npcs || []).forEach((n) => {
      hideObj(n.sprite);
      hideObj(n.badge);
      hideObj(n.shadow);
    });
    (scene.allies || []).forEach((a) => {
      hideObj(a.sprite);
      hideObj(a.shadow);
    });

    cam.stopFollow();
    await this.moveActor(scene, hero.sprite, cx, cy + 20, 95, 'marcelo_lima');
    hero.setDirection('up');
    hero.playAction('idle');
    cam.pan(cx, cy, 420, 'Sine.easeInOut');

    // Céu alaranjado de fim de tarde em Acrelândia
    const sunsetVeil = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xf5842c, 0.16)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(10450);

    // Exatamente os 7 amigos reunidos na Praça Central (Marcelo Lima + 6 companheiros)
    const mates = [
      scene.add.sprite(cx - 56, cy + 6, 'hero_mv', 0).setOrigin(0.5, 0.85).setDepth(cy + 6),
      scene.add.sprite(cx - 34, cy - 2, 'hero_jason', 0).setOrigin(0.5, 0.85).setDepth(cy - 2),
      scene.add.sprite(cx - 14, cy - 8, 'hero_acerola', 0).setOrigin(0.5, 0.85).setDepth(cy - 8),
      scene.add.sprite(cx + 16, cy - 8, 'hero_andrey', 0).setOrigin(0.5, 0.85).setDepth(cy - 8),
      scene.add.sprite(cx + 36, cy - 2, 'hero_alves', 0).setOrigin(0.5, 0.85).setDepth(cy - 2),
      scene.add.sprite(cx + 56, cy + 6, 'hero_marya', 0).setOrigin(0.5, 0.85).setDepth(cy + 6),
    ];

    // Boleto passa empurrando o carrinho de lixo com duas vassouras amarradas
    const boleto = scene.add.sprite(cx - 110, cy + 32, 'npc_boleto', 0).setOrigin(0.5, 0.85).setDepth(cy + 32);
    await this.moveActor(scene, boleto, cx - 18, cy + 32, 70, 'npc_boleto');

    await DialogSystem.show(scene, CENA09_ESCADARIA_PARTE1);
    await this.moveActor(scene, boleto, cx + 128, cy + 32, 75, 'npc_boleto');
    boleto.destroy();

    await DialogSystem.show(scene, CENA09_ESCADARIA_PLANOS);

    // O Vigia congela o tempo momentaneamente (só para o jogador)
    const freezeTint = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xa8d5ff, 0.22)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(10460);
    AudioSystem.playSave(scene);
    await DialogSystem.show(scene, CENA09_VIGIA_FREEZE);

    freezeTint.destroy();
    sunsetVeil.destroy();
    mates.forEach((m) => m.destroy());
    hiddenVisuals.forEach((obj) => {
      if (obj?.active) obj.setVisible(true);
    });
    await bars.close();
    hero?.setCutsceneLock?.(false);
    this.isPlaying = false;
  }

  // ===========================================================================
  // CENA 10 — O CÉU SE PARTE (O ARQUITETO & QUEDA DO FRAGMENTO)
  // ===========================================================================
  async playSkySplitsAndChapter1Start(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cam = scene.cameras.main;
    const bars = this.createLetterbox(scene);

    const cx = 272;
    const cy = 224;
    cam.stopFollow();
    cam.pan(cx, cy, 380, 'Sine.easeInOut');

    // Céu vira roxo-obsidiana bruscamente + trovão reverso + folhas e detritos sobem!
    AudioSystem.playMirrorBreak(scene);
    AudioSystem.playMusic(scene, 'architect');
    cam.flash(360, 210, 120, 255);
    cam.shake(620, 0.02);

    const purpleVeil = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x16072b, 0.56)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(10500);

    // Relâmpago vertical rasgando o céu em ziguezague
    const boltGfx = scene.add.graphics().setDepth(10545);
    boltGfx.lineStyle(5, PALETTE.NEON_VIOLET, 0.75);
    boltGfx.beginPath();
    boltGfx.moveTo(cx, cy - 130);
    boltGfx.lineTo(cx - 14, cy - 92);
    boltGfx.lineTo(cx + 12, cy - 64);
    boltGfx.lineTo(cx - 8, cy - 36);
    boltGfx.lineTo(cx + 4, cy - 10);
    boltGfx.strokePath();
    boltGfx.lineStyle(2, 0xffffff, 0.95);
    boltGfx.strokePath();
    scene.tweens.add({ targets: boltGfx, alpha: 0, duration: 520, onComplete: () => boltGfx.destroy() });

    // Folhas e pedras subindo contra a gravidade com rotação
    for (let i = 0; i < 24; i += 1) {
      const isRock = i % 3 === 0;
      const piece = scene.add.rectangle(
        cx - 125 + i * 11,
        cy + 46 + (i % 4) * 12,
        isRock ? 5 : 4,
        isRock ? 4 : 3,
        isRock ? 0x64748b : PALETTE.BRIGHT_GREEN,
        0.92
      ).setDepth(10510);
      scene.tweens.add({
        targets: piece,
        y: cy - 110 - (i % 3) * 16,
        angle: (i % 2 === 0 ? 1 : -1) * 260,
        alpha: 0,
        duration: 1350 + (i % 4) * 180,
        delay: (i % 5) * 60,
        onComplete: () => piece.destroy(),
      });
    }

    const riftOuter = scene.add.ellipse(cx, cy - 46, 10, 74, PALETTE.NEON_VIOLET, 0.45).setDepth(10548);
    const rift = scene.add.rectangle(cx, cy - 46, 4, 68, 0xffffff, 0.95).setDepth(10550);
    scene.tweens.add({ targets: riftOuter, scaleX: 5.5, duration: 420, ease: 'Back.easeOut' });
    scene.tweens.add({ targets: rift, width: 26, duration: 380 });

    const arquitetoAura = scene.add.circle(cx, cy - 46, 26, PALETTE.NEON_VIOLET, 0.32).setDepth(10595);
    scene.tweens.add({ targets: arquitetoAura, scale: 1.4, alpha: 0.14, yoyo: true, repeat: -1, duration: 460 });

    const arquiteto = scene.add.sprite(cx, cy - 50, 'arquiteto_vision', 0).setDepth(10600).setAlpha(0);
    if (scene.anims.exists('arquiteto_vision_idle')) arquiteto.play('arquiteto_vision_idle');
    scene.tweens.add({ targets: arquiteto, alpha: 1, duration: 480 });
    await this.wait(scene, 560);

    // O Arquiteto arremessa O Fragmento de concreto e vergalhões com queda violenta e cratera!
    const bossDrop = scene.add.sprite(cx, cy - 108, 'boss_fragmento', 0).setDepth(10605).setScale(1.15);
    if (scene.anims.exists('boss_fragmento_idle')) bossDrop.play('boss_fragmento_idle');
    scene.tweens.add({ targets: bossDrop, y: cy - 14, duration: 360, ease: 'Cubic.easeIn' });
    await this.wait(scene, 360);

    AudioSystem.playExplosion(scene);
    cam.shake(460, 0.022);
    cam.flash(220, 255, 190, 120);

    // Cratera rachada + onda de choque + estilhaços de concreto
    const crater = scene.add.graphics().setDepth(10590);
    crater.fillStyle(0x0b0a12, 0.85);
    crater.fillEllipse(cx, cy - 4, 56, 20);
    crater.lineStyle(2, PALETTE.NEON_VIOLET, 0.85);
    crater.strokeEllipse(cx, cy - 4, 58, 22);
    const shock = scene.add.circle(cx, cy - 6, 12, PALETTE.NEON_VIOLET, 0).setDepth(10602);
    shock.setStrokeStyle(3, 0xe879f9, 0.95);
    scene.tweens.add({ targets: shock, scale: 6.5, alpha: 0, duration: 520, onComplete: () => shock.destroy() });
    for (let s = 0; s < 14; s += 1) {
      const ang = (s / 14) * Math.PI * 2;
      const chunk = scene.add.rectangle(cx, cy - 6, 5, 4, s % 2 ? 0x94a3b8 : 0x475569, 1).setDepth(10608);
      scene.tweens.add({
        targets: chunk,
        x: cx + Math.cos(ang) * (44 + (s % 3) * 18),
        y: cy - 6 + Math.sin(ang) * (24 + (s % 3) * 10),
        angle: 220,
        alpha: 0,
        duration: 540,
        ease: 'Quad.easeOut',
        onComplete: () => chunk.destroy(),
      });
    }

    await DialogSystem.show(scene, CENA10_CEU_SE_PARTE);

    AudioSystem.playExplosion(scene);
    cam.shake(380, 0.018);

    // Cartão de Capítulo 2
    const card = UIBuilder.drawPanel(scene, centerX() - 126, 82, 252, 54, {
      borderColor: PALETTE.NEON_VIOLET, depth: 11200,
    });
    const c1 = UIBuilder.createText(scene, centerX(), 94, 'CAPÍTULO 2', {
      color: PALETTE.CYAN, originX: 0.5, depth: 11202,
    });
    const c2 = UIBuilder.createText(scene, centerX(), 112, 'O FIM DO SEMESTRE', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 11202,
    });
    await this.wait(scene, 1450);

    card.destroy();
    c1.destroy();
    c2.destroy();
    crater.destroy();
    arquitetoAura.destroy();
    arquiteto.destroy();
    riftOuter.destroy();
    rift.destroy();
    bossDrop.destroy();
    purpleVeil.destroy();

    hero?.setCutsceneLock?.(false);
    cam.startFollow(hero.sprite, true, 0.16, 0.16);
    await bars.close();
    this.isPlaying = false;
  }

  // ===========================================================================
  // CENA 12 — LIPE, O MAGO (35 ANOS — NÃO JOGÁVEL)
  // ===========================================================================
  async playLipeEntranceCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const bars = this.createLetterbox(scene);
    const cam = scene.cameras.main;

    const px = hero.sprite.x;
    const py = hero.sprite.y;

    // Tempo congela + vórtice de fogo roxo!
    const freezeVeil = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2a0f4d, 0.34)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(10500);
    const vortex = scene.add.circle(px, py - 34, 24, PALETTE.NEON_VIOLET, 0.55).setDepth(10510);
    vortex.setStrokeStyle(2, 0xe879f9, 0.95);
    scene.tweens.add({ targets: vortex, scale: 1.35, alpha: 0.25, yoyo: true, repeat: -1, duration: 360 });

    AudioSystem.playPact(scene);
    AudioSystem.playMusic(scene, 'corrupted');
    cam.flash(220, 195, 110, 255);
    const lipe = scene.add.sprite(px, py - 32, 'npc_lipe', 0).setOrigin(0.5, 0.85).setDepth(10520);
    const acerola = scene.add.sprite(px - 34, py + 4, 'hero_acerola', 0).setOrigin(0.5, 0.85).setDepth(py + 4);
    const marya = scene.add.sprite(px + 34, py + 4, 'hero_marya', 0).setOrigin(0.5, 0.85).setDepth(py + 4);

    // TOC! do cajado chamuscado
    await this.wait(scene, 420);
    AudioSystem.playHeavy(scene);
    cam.shake(160, 0.008);

    await DialogSystem.show(scene, CENA12_LIPE_MAGO);

    // Lipe desaparece no vórtice roxo
    AudioSystem.playPact(scene);
    cam.flash(200, 180, 90, 255);
    lipe.destroy();
    acerola.destroy();
    marya.destroy();
    vortex.destroy();
    freezeVeil.destroy();

    await bars.close();
    hero?.setCutsceneLock?.(false);
    this.isPlaying = false;
  }

  // ===========================================================================
  // CENA 13 — SUBSOLO / VESTIÁRIO (MESA DE PING-PONG & A 7ª PONTA)
  // ===========================================================================
  async playSubsoloPingPongCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const bars = this.createLetterbox(scene);

    // Mesa de ping-pong verde no centro do Vestiário
    const cx = 144;
    const cy = 112;
    const tableGfx = scene.add.graphics().setDepth(cy - 6);
    tableGfx.fillStyle(0x166534, 1);
    tableGfx.fillRect(cx - 34, cy - 16, 68, 32);
    tableGfx.lineStyle(1, 0xffffff, 0.9);
    tableGfx.strokeRect(cx - 34, cy - 16, 68, 32);
    tableGfx.lineBetween(cx, cy - 16, cx, cy + 16);

    const mates = [
      scene.add.sprite(cx - 44, cy, 'hero_mv', 0).setOrigin(0.5, 0.85).setDepth(cy + 2),
      scene.add.sprite(cx + 44, cy, 'hero_andrey', 0).setOrigin(0.5, 0.85).setDepth(cy + 2),
      scene.add.sprite(cx - 24, cy + 26, 'hero_jason', 0).setOrigin(0.5, 0.85).setDepth(cy + 26),
      scene.add.sprite(cx + 24, cy + 26, 'hero_marya', 0).setOrigin(0.5, 0.85).setDepth(cy + 26),
    ];

    await DialogSystem.show(scene, CENA13_SUBSOLO_PINGPONG);

    tableGfx.destroy();
    mates.forEach((m) => m.destroy());
    await bars.close();
    hero?.setCutsceneLock?.(false);
    this.isPlaying = false;
  }

  // ===========================================================================
  // CENA 14 — ARMÁRIO / ALMOXARIFADO (5 UPGRADES + STATE_MV_AMMO = 3)
  // ===========================================================================
  async playArmarioUpgradesCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const bars = this.createLetterbox(scene);

    AudioSystem.playSave(scene);
    scene.cameras.main.flash(220, 255, 220, 100);
    await DialogSystem.show(scene, CENA14_ARMARIO_UPGRADES);

    const card = UIBuilder.drawPanel(scene, centerX() - 146, 66, 292, 86, {
      borderColor: PALETTE.BRIGHT_GOLD, depth: 11200,
    });
    const t1 = UIBuilder.createText(scene, centerX(), 76, 'EQUIPAMENTOS DO ARMÁRIO EQUIPADOS!', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 11202,
    });
    const t2 = UIBuilder.createText(
      scene,
      centerX(),
      94,
      'Jason: Luvas Chumbo | Acerola: +40% Armadura\nAndrey: Martelo Juiz | Marya: Chicote Alta Tensão\nMv: Caixa de Latão (3 Munições)',
      { color: PALETTE.CYAN, originX: 0.5, depth: 11202 }
    );
    await this.wait(scene, 2200);
    card.destroy();
    t1.destroy();
    t2.destroy();

    await bars.close();
    hero?.setCutsceneLock?.(false);
    this.isPlaying = false;
  }

  // ===========================================================================
  // CENA 15 — CORREDOR: O VIGIA TRANSLÚCIDO & ACEROLA (NÃO VÊ NEM OUVE O VIGIA)
  // ===========================================================================
  async playCorredorVigiaCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const bars = this.createLetterbox(scene);
    AudioSystem.playMusic(scene, 'mystery');

    const cx = hero.sprite.x;
    const cy = hero.sprite.y;

    // O Vigia flutua translúcido no meio do corredor — invisível a todos os personagens
    const vigiaGhost = scene.add.sprite(cx, cy - 18, 'hero_vigia', 0)
      .setOrigin(0.5, 0.85).setAlpha(0.45).setTint(0xdbeeff).setDepth(cy - 18);
    scene.tweens.add({ targets: vigiaGhost, y: cy - 23, yoyo: true, repeat: -1, duration: 900 });

    // Acerola anda de costas atravessando o peito translúcido de O Vigia sem sentir nada!
    const acerola = scene.add.sprite(cx - 56, cy - 14, 'hero_acerola', 0)
      .setOrigin(0.5, 0.85).setDepth(cy - 14);
    await this.moveActor(scene, acerola, cx + 6, cy - 14, 72, 'hero_acerola');

    await DialogSystem.show(scene, CENA15_CORREDOR_VIGIA);

    vigiaGhost.destroy();
    acerola.destroy();
    await bars.close();
    hero?.setCutsceneLock?.(false);
    this.isPlaying = false;
  }

  // ===========================================================================
  // CENA 16 — PÁTIO CENTRAL: CHEGADA DE MEDEIROS & SOLDADOS DO VAZIO
  // ===========================================================================
  async playMedeirosArrivalCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const bars = this.createLetterbox(scene);
    const cam = scene.cameras.main;

    const cx = 272;
    const cy = 186;
    cam.stopFollow();
    cam.pan(cx, cy, 420, 'Sine.easeInOut');
    AudioSystem.playMusic(scene, 'boss');

    const milkyGlow = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xdbeeff, 0.14)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(10450);

    const medeiros = scene.add.sprite(cx, cy - 12, 'boss_medeiros', 0)
      .setOrigin(0.5, 0.85).setScale(1.25).setDepth(cy);
    const guards = [
      scene.add.sprite(cx - 54, cy + 4, 'enemy_soldado_vazio', 0).setOrigin(0.5, 0.85).setDepth(cy + 4),
      scene.add.sprite(cx + 54, cy + 4, 'enemy_soldado_vazio', 0).setOrigin(0.5, 0.85).setDepth(cy + 4),
    ];

    await DialogSystem.show(scene, CENA16_MEDEIROS_CHEGADA);

    milkyGlow.destroy();
    medeiros.destroy();
    guards.forEach((g) => g.destroy());
    cam.startFollow(hero.sprite, true, 0.16, 0.16);
    await bars.close();
    hero?.setCutsceneLock?.(false);
    this.isPlaying = false;
  }

  // ===========================================================================
  // CENA 19 — ACRELÂNDIA, PRAÇA DO CAOS (CINZAS, GATO & 3º VULTO APAGADO)
  // ===========================================================================
  async playChapter1EndingCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    scene.setHudVisible?.(false);
    AudioSystem.playMusic(scene, 'epilogue');

    const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x16141c, 1)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(11200);

    // Ilustração 16-bit da Praça do Caos em Acrelândia + cinzas e brasas animadas
    const gfx = scene.add.graphics().setScrollFactor(0).setDepth(11205);
    gfx.fillStyle(0x211929, 1);
    gfx.fillRect(0, 0, GAME_WIDTH, 118);
    gfx.fillStyle(0x6b241c, 0.65);
    gfx.fillRect(0, 62, GAME_WIDTH, 56); // horizonte queimando
    gfx.fillStyle(0x14121b, 1);
    // Silhuetas de prédios destruídos no horizonte
    gfx.fillRect(14, 78, 34, 40);
    gfx.fillRect(62, 66, 28, 52);
    gfx.fillRect(298, 72, 42, 46);
    gfx.fillRect(354, 84, 38, 34);
    gfx.fillStyle(0x23242e, 1);
    gfx.fillRect(0, 118, GAME_WIDTH, 122); // asfalto rachado
    gfx.lineStyle(1, 0x0d0e14, 0.9);
    gfx.lineBetween(48, 134, 146, 152);
    gfx.lineBetween(240, 128, 368, 156);

    const embers = [];
    for (let e = 0; e < 22; e += 1) {
      const isEmber = e % 3 === 0;
      const p = scene.add.rectangle(
        (e * 37) % GAME_WIDTH,
        (e * 19) % 150,
        isEmber ? 2 : 3,
        2,
        isEmber ? 0xff6b35 : 0xcbd5e1,
        isEmber ? 0.85 : 0.55
      ).setScrollFactor(0).setDepth(11212);
      scene.tweens.add({
        targets: p,
        y: p.y + 42,
        x: p.x - 14,
        alpha: 0.1,
        duration: 1500 + (e % 4) * 350,
        repeat: -1,
      });
      embers.push(p);
    }

    const acerola = scene.add.sprite(centerX() - 78, 132, 'hero_acerola', 0).setScrollFactor(0).setDepth(11210);
    const mv = scene.add.sprite(centerX() - 28, 132, 'hero_mv', 0).setScrollFactor(0).setDepth(11210);
    const lima = scene.add.sprite(centerX() + 22, 132, 'marcelo_lima', 0).setScrollFactor(0).setDepth(11210);
    const alves = scene.add.sprite(centerX() + 72, 132, 'hero_alves', 0).setScrollFactor(0).setDepth(11210);

    await DialogSystem.show(scene, CENA19_PRACA_DO_CAOS.slice(0, 4));

    // Close no caderno aberto: 7 silhuetas na estrada de terra vermelha — 3ª da esquerda violentamente apagada!
    const pageGfx = scene.add.graphics().setScrollFactor(0).setDepth(11215);
    const cx = centerX();
    pageGfx.fillStyle(0xf2ead7, 1);
    pageGfx.fillRect(cx - 108, 22, 216, 124);
    pageGfx.lineStyle(2, 0x16161d, 1);
    pageGfx.strokeRect(cx - 108, 22, 216, 124);
    // Estrada de terra vermelha rumo ao horizonte em chamas
    pageGfx.fillStyle(0x9e3b24, 0.85);
    pageGfx.fillTriangle(cx, 54, cx - 86, 144, cx + 86, 144);
    pageGfx.fillStyle(0xff6b35, 0.8);
    pageGfx.fillRect(cx - 104, 26, 208, 28);
    // 7 silhuetas — a 3ª da esquerda (índice 2) está borrada/rasurada!
    for (let i = 0; i < 7; i += 1) {
      const sx = cx - 72 + i * 24;
      if (i === 2) {
        pageGfx.fillStyle(0x111111, 0.92);
        pageGfx.fillRect(sx - 6, 78, 14, 34);
        pageGfx.lineStyle(2, PALETTE.BRIGHT_RED, 0.95);
        pageGfx.lineBetween(sx - 9, 76, sx + 11, 114);
        pageGfx.lineBetween(sx + 11, 76, sx - 9, 114);
      } else {
        pageGfx.fillStyle(0x1b1c2e, 1);
        pageGfx.fillRect(sx - 4, 84, 8, 24);
        pageGfx.fillCircle(sx, 80, 4);
      }
    }
    const erasePulse = scene.add.circle(cx - 24, 95, 16, PALETTE.BRIGHT_RED, 0.25).setScrollFactor(0).setDepth(11216);
    scene.tweens.add({ targets: erasePulse, scale: 1.4, alpha: 0.05, yoyo: true, repeat: -1, duration: 540 });

    await DialogSystem.show(scene, CENA19_PRACA_DO_CAOS.slice(4));

    erasePulse.destroy();
    embers.forEach((p) => { scene.tweens.killTweensOf(p); p.destroy(); });
    pageGfx.destroy();
    acerola.destroy();
    mv.destroy();
    lima.destroy();
    alves.destroy();
    gfx.destroy();
    bg.destroy();
    hero?.setCutsceneLock?.(false);
    this.isPlaying = false;
  }

  // ===========================================================================
  // PÓS-CRÉDITOS OFICIAIS — CENAS 20, 21, 22 E 23
  // ===========================================================================
  async playPostCreditsArchitectCutscene(scene) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    scene.setHudVisible?.(false);
    AudioSystem.stopMusic();

    const blackScreen = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 1)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(11300);

    // Cartão rápido de transição para os Pós-Créditos
    const credTxt = UIBuilder.createText(scene, centerX(), 110, 'PÓS-CRÉDITOS — GUERRA CIVIL DO MULTIVERSO', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 11310,
    });
    await this.wait(scene, 1300);
    credTxt.destroy();

    AudioSystem.playMusic(scene, 'mystery');

    // -------------------------------------------------------------------------
    // CENA 20 — O ARQUITETO (Vazio Wireframe 3D Verde + Holograma do Sesc)
    // -------------------------------------------------------------------------
    const wireGfx = scene.add.graphics().setScrollFactor(0).setDepth(11305);
    wireGfx.lineStyle(1, 0x22c55e, 0.55);
    for (let x = 0; x <= GAME_WIDTH; x += 28) wireGfx.lineBetween(x, 0, centerX(), 120);
    for (let y = 24; y <= 160; y += 22) wireGfx.lineBetween(0, y, GAME_WIDTH, y);
    wireGfx.strokeRect(centerX() - 48, 52, 96, 52); // holograma wireframe do Sesc

    const arquiteto = scene.add.sprite(centerX(), 88, 'arquiteto_vision', 0)
      .setScale(1.7).setScrollFactor(0).setDepth(11308);
    if (scene.anims.exists('arquiteto_vision_idle')) arquiteto.play('arquiteto_vision_idle');

    await DialogSystem.show(scene, CENA20_POS_ARQUITETO);
    AudioSystem.playMirrorBreak(scene);
    wireGfx.destroy();
    arquiteto.destroy();

    // -------------------------------------------------------------------------
    // CENA 21 — LIPE, O MAGO (Vórtice Roxo + Frasco com Terra Vermelha do Sesc)
    // -------------------------------------------------------------------------
    const lipeGfx = scene.add.graphics().setScrollFactor(0).setDepth(11305);
    lipeGfx.fillStyle(0x2e1065, 0.8);
    lipeGfx.fillCircle(centerX(), 86, 68);
    lipeGfx.lineStyle(2, 0xc084fc, 0.9);
    lipeGfx.strokeCircle(centerX(), 86, 54);
    // Frasco com terra vermelha do campo do Sesc
    lipeGfx.fillStyle(0xb91c1c, 1);
    lipeGfx.fillRect(centerX() + 34, 86, 12, 16);
    lipeGfx.lineStyle(1, 0xffffff, 0.9);
    lipeGfx.strokeRect(centerX() + 34, 78, 12, 24);

    const lipeSpr = scene.add.sprite(centerX() - 12, 96, 'npc_lipe', 0)
      .setScale(2.1).setScrollFactor(0).setDepth(11308);
    await DialogSystem.show(scene, CENA21_POS_LIPE);
    lipeGfx.destroy();
    lipeSpr.destroy();

    // -------------------------------------------------------------------------
    // CENA 22 — O BECO CHUVOSO: BOLETO COM A SÉTIMA PONTA DA COROA (NEON ROXO)
    // -------------------------------------------------------------------------
    const alleyGfx = scene.add.graphics().setScrollFactor(0).setDepth(11305);
    alleyGfx.fillStyle(0x0b1120, 1);
    alleyGfx.fillRect(0, 0, GAME_WIDTH, 168);
    // Paredes do beco e poça refletindo neon roxo no asfalto
    alleyGfx.fillStyle(0x161d31, 1);
    alleyGfx.fillRect(0, 22, 86, 130);
    alleyGfx.fillRect(GAME_WIDTH - 86, 22, 86, 130);
    alleyGfx.fillStyle(0x1e1b2e, 1);
    alleyGfx.fillRect(0, 126, GAME_WIDTH, 42);
    alleyGfx.fillStyle(0xa855f7, 0.28);
    alleyGfx.fillEllipse(centerX() + 34, 142, 68, 12);

    // Chuva diagonal animada em Acrelândia
    const rainDrops = [];
    for (let r = 0; r < 26; r += 1) {
      const rx = (r * 23) % GAME_WIDTH;
      const ry = (r * 17) % 140;
      const drop = scene.add.rectangle(rx, ry, 1, 14, 0x7dd3fc, 0.55)
        .setAngle(20).setScrollFactor(0).setDepth(11309);
      scene.tweens.add({
        targets: drop,
        x: rx - 18,
        y: ry + 48,
        alpha: 0.1,
        duration: 420 + (r % 4) * 90,
        repeat: -1,
      });
      rainDrops.push(drop);
    }

    // Sétima Ponta da Coroa levitando com halo neon pulsante
    const shardHalo = scene.add.circle(centerX() + 42, 84, 22, 0xa855f7, 0.35).setScrollFactor(0).setDepth(11307);
    const shardTri = scene.add.triangle(centerX() + 42, 84, 0, 28, 12, 0, 24, 28, 0xa855f7, 1)
      .setStrokeStyle(2, 0xf0abfc, 1).setScrollFactor(0).setDepth(11308);
    scene.tweens.add({ targets: [shardHalo, shardTri], y: '-=6', yoyo: true, repeat: -1, duration: 680, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: shardHalo, scale: 1.35, alpha: 0.15, yoyo: true, repeat: -1, duration: 680 });

    const boletoSpr = scene.add.sprite(centerX() - 8, 102, 'npc_boleto', 0)
      .setScale(2.1).setScrollFactor(0).setDepth(11308);
    await DialogSystem.show(scene, CENA22_POS_BOLETO);
    rainDrops.forEach((d) => { scene.tweens.killTweensOf(d); d.destroy(); });
    shardHalo.destroy();
    shardTri.destroy();
    alleyGfx.destroy();
    boletoSpr.destroy();

    // -------------------------------------------------------------------------
    // CENA 23 — A PRAÇA CENTRAL (Laje de Pedra + Caneta Gasta rolando no vazio)
    // -------------------------------------------------------------------------
    AudioSystem.stopMusic();
    const stepGfx = scene.add.graphics().setScrollFactor(0).setDepth(11305);
    // Fragmento solitário da laje da Praça Central flutuando no vazio escuro
    stepGfx.fillStyle(0x64748b, 1);
    stepGfx.fillRect(centerX() - 62, 92, 124, 18);
    stepGfx.fillStyle(0x94a3b8, 1);
    stepGfx.fillRect(centerX() - 62, 92, 124, 5);
    // Caneta metálica gasta do Lima rolando para a borda
    const pen = scene.add.rectangle(centerX() - 20, 88, 22, 3, PALETTE.CYAN, 1)
      .setScrollFactor(0).setDepth(11309);
    scene.tweens.add({ targets: pen, x: centerX() + 76, y: 124, angle: 45, alpha: 0, duration: 2600 });

    await DialogSystem.show(scene, CENA23_POS_ESCADARIA);
    stepGfx.destroy();
    pen.destroy();

    // Cartão Final Oficial do Episódio 1
    const endSub = UIBuilder.createText(scene, centerX(), 94, 'GUERRA CIVIL DO MULTIVERSO', {
      color: PALETTE.CYAN, originX: 0.5, depth: 11320,
    });
    const endCard = UIBuilder.createText(scene, centerX(), 114, 'FIM DO EPISÓDIO 1', {
      size: 16, color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 11320,
    });
    await this.wait(scene, 2200);

    endSub.destroy();
    endCard.destroy();
    blackScreen.destroy();
    scene.setHudVisible?.(true);
    this.isPlaying = false;
  }
}

export const CutsceneSystem = new CutsceneSystemClass();

wrapCutscenes(CutsceneSystem, [
  'playPrologueComicIntro',
  'playEscadariaReuniaoCutscene',
  'playSkySplitsAndChapter1Start',
  'playLipeEntranceCutscene',
  'playSubsoloPingPongCutscene',
  'playArmarioUpgradesCutscene',
  'playCorredorVigiaCutscene',
  'playMedeirosArrivalCutscene',
  'playChapter1EndingCutscene',
  'playPostCreditsArchitectCutscene',
]);
