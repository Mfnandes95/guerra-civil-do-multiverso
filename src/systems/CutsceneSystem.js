/**
 * CutsceneSystem: Motor cinematográfico 16-bit SNES do Episódio 1 ("O Último Dia no Sesc").
 * Dirige:
 * - Cena 1: Abertura Cósmica de O Vigia (Olho prateado, fios das linhas do tempo, descida ao Sesc)
 * - Cena 2: Dz desenhando no banco do pátio
 * - Cena 3 (Quadra): Cutscene de resenha na quadra ("Só Conversar")
 * - Cenas 4, 5 e 6: O Crepúsculo Roxo, O Céu Se Parte (O Arquiteto & O Fragmento) e O Caderno Ganha Vida
 * - Cena 13: O Alvorecer de uma Nova Guerra + Olho Prateado de O Vigia
 * - Cena Pós-Créditos: O Olhar do Arquiteto (Losangos Dimensionais, Fio Vermelho de Acrelândia e Colapso do Sesc)
 */

import { wrapCutscenes } from './Cinema.js';
import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import {
  CENA1_VIGIA_COSMIC_1,
  CENA1_VIGIA_COSMIC_2,
  CENA2_LIMA_BANCO,
  CENA4_CREPUSCULO_ROXO,
  CENA5_ARQUITETO,
  CENA5_FRAGMENTO_QUEDA,
  CENA6_CADERNO_VIVO,
  CENA13_ENCERRAMENTO,
  CENA13_VIGIA_VO,
  POS_CREDITOS_ARQUITETO_1,
  POS_CREDITOS_ARQUITETO_2,
  POS_CREDITOS_ARQUITETO_3,
  POS_CREDITOS_VIGIA_FINAL,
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
    scene.setHudVisible?.(false);

    const topBar = scene.add
      .rectangle(0, -22, GAME_WIDTH, 22, PALETTE.BLACK, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11000);
    const botBar = scene.add
      .rectangle(0, GAME_HEIGHT, GAME_WIDTH, 22, PALETTE.BLACK, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11000);

    scene.tweens.add({ targets: topBar, y: 0, duration: 240, ease: 'Sine.easeOut' });
    scene.tweens.add({ targets: botBar, y: GAME_HEIGHT - 22, duration: 240, ease: 'Sine.easeOut' });

    return {
      close: () =>
        new Promise((resolve) => {
          scene.tweens.add({ targets: topBar, y: -22, duration: 220 });
          scene.tweens.add({
            targets: botBar,
            y: GAME_HEIGHT,
            duration: 220,
            onComplete: () => {
              topBar.destroy();
              botBar.destroy();
              scene.setHudVisible?.(true);
              resolve();
            },
          });
        }),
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

  /**
   * Desenha o Olho Cósmico Prateado de O Vigia em pixel art vetorial/16-bit.
   */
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

  /**
   * CENA 1 & CENA 2 — Abertura Cósmica de O Vigia + Dz desenhando no banco do Sesc.
   */
  async playPrologueComicIntro(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    scene.setHudVisible?.(false);

    const bg = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x050712, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11200);

    // Fios de luz representando infinitas linhas do tempo
    const threadsGfx = scene.add.graphics().setScrollFactor(0).setDepth(11210);
    const drawTimelineThreads = (phase = 0) => {
      threadsGfx.clear();
      for (let i = 0; i < 11; i += 1) {
        const yOff = 18 + i * 15;
        const color = i % 3 === 0 ? 0xe8f4ff : i % 2 === 0 ? PALETTE.CYAN : PALETTE.NEON_VIOLET;
        threadsGfx.lineStyle(i === 5 ? 2 : 1, color, i === 5 ? 0.85 : 0.35);
        threadsGfx.beginPath();
        threadsGfx.moveTo(0, yOff + Math.sin(phase + i) * 8);
        threadsGfx.lineTo(centerX() - 60, 78 + (i - 5) * 7);
        threadsGfx.lineTo(centerX(), 78);
        threadsGfx.lineTo(centerX() + 60, 78 + (5 - i) * 7);
        threadsGfx.lineTo(GAME_WIDTH, yOff + Math.cos(phase + i) * 8);
        threadsGfx.strokePath();
      }
    };
    let threadPhase = 0;
    drawTimelineThreads(0);
    const threadTimer = scene.time.addEvent({
      delay: 90,
      loop: true,
      callback: () => {
        threadPhase += 0.18;
        if (threadsGfx?.active) drawTimelineThreads(threadPhase);
      },
    });

    // Olho cósmico prateado se abre no centro + silhueta encapuzada de O Vigia
    const eyeGlow = this.drawCosmicSilverEye(scene, centerX(), 46, 11214);
    eyeGlow.setScale(1, 0.05);
    scene.tweens.add({ targets: eyeGlow, scaleY: 1, duration: 850, ease: 'Sine.easeOut' });
    AudioSystem.playSave(scene);

    const vigiaSilhouette = scene.add
      .sprite(centerX(), 126, 'hero_vigia', 0)
      .setScale(2.8)
      .setScrollFactor(0)
      .setAlpha(0)
      .setDepth(11215);
    scene.tweens.add({ targets: vigiaSilhouette, alpha: 1, duration: 750, delay: 300 });
    await this.wait(scene, 950);

    await DialogSystem.show(scene, CENA1_VIGIA_COSMIC_1);

    // Câmera atravessa um dos fios de luz e desce das nuvens diretamente para o pátio do Sesc!
    scene.cameras.main.flash(260, 210, 235, 255);
    vigiaSilhouette.destroy();
    eyeGlow.destroy();
    threadTimer.remove();
    threadsGfx.destroy();

    const sunsetSky = scene.add
      .image(0, 0, 'bg_title_sesc')
      .setOrigin(0, 0)
      .setDisplaySize(GAME_WIDTH, 174)
      .setScrollFactor(0)
      .setDepth(11212);
    const cloudsParallax = scene.add
      .tileSprite(0, 12, GAME_WIDTH, 56, 'ep1_clouds_sunset')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(0.75)
      .setDepth(11213);
    const cloudTween = scene.tweens.add({
      targets: cloudsParallax,
      tilePositionX: 90,
      duration: 6000,
      repeat: -1,
    });

    await DialogSystem.show(scene, CENA1_VIGIA_COSMIC_2);

    // Corta para preto + Som de página sendo virada bruscamente!
    cloudTween.stop();
    sunsetSky.destroy();
    cloudsParallax.destroy();
    AudioSystem.playPage(scene);
    await this.wait(scene, 350);

    const epSub = UIBuilder.createText(scene, centerX(), 92, 'EPISÓDIO 1', {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: 11222,
    });
    const epTitle = UIBuilder.createText(scene, centerX(), 110, 'O ÚLTIMO DIA NO SESC', {
      size: 16,
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11222,
    });

    await this.wait(scene, 2000);
    epSub.destroy();
    epTitle.destroy();

    await new Promise((res) => {
      scene.tweens.add({
        targets: bg,
        alpha: 0,
        duration: 420,
        onComplete: () => {
          bg.destroy();
          res();
        },
      });
    });

    // CENA 2 — Dz no banco de madeira rabiscando no caderno
    await DialogSystem.show(scene, CENA2_LIMA_BANCO);

    scene.setHudVisible?.(true);
    hero?.setCutsceneLock?.(false);
    scene.cameras.main.startFollow(hero.sprite, true, 0.16, 0.16);
    this.isPlaying = false;
  }

  /**
   * Cutscene curta do grupo zoando na quadra quando escolhe "Só Conversar".
   */
  async playSoccerWatchCutscene(scene) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    const bars = this.createLetterbox(scene);

    const acerola = scene.add.sprite(196, 134, 'hero_acerola', 0).setOrigin(0.5, 0.85).setDepth(134);
    const jason = scene.add.sprite(242, 146, 'hero_jason', 0).setOrigin(0.5, 0.85).setDepth(146);
    const marya = scene.add.sprite(208, 92, 'hero_marya', 0).setOrigin(0.5, 0.85).setDepth(92);
    const ball = scene.add.sprite(206, 136, 'props_objects', 12).setDepth(148);

    AudioSystem.playHeavy(scene);
    scene.tweens.add({ targets: ball, x: 356, y: 76, duration: 360 });
    await this.wait(scene, 380);
    AudioSystem.playHit(scene);
    UIBuilder.showToast(scene, 'Acerola isolou a bola direto no placar! Jason riu alto!', PALETTE.ORANGE, 42);
    await this.wait(scene, 1350);

    acerola.destroy();
    jason.destroy();
    marya.destroy();
    ball.destroy();
    await bars.close();
    this.isPlaying = false;
  }

  /**
   * CENAS 4, 5 e 6 — O Crepúsculo Roxo, O Céu Se Parte (O Arquiteto & O Fragmento) e O Caderno Ganha Vida!
   */
  async playSkySplitsAndChapter1Start(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cam = scene.cameras.main;
    const bars = this.createLetterbox(scene);

    const cx = 272;
    const cy = 228;
    cam.stopFollow();
    await this.moveActor(scene, hero.sprite, cx, cy + 26, 95, 'marcelo_lima');
    hero.setDirection('up');
    hero.playAction('idle');
    cam.pan(cx, cy, 500, 'Sine.easeInOut');

    // Reúne os amigos (menos Mv, que sumiu pelos corredores!) no pátio externo
    const mates = [
      { key: 'hero_jason', x: cx - 48, y: cy + 8 },
      { key: 'hero_marya', x: cx - 22, y: cy - 6 },
      { key: 'hero_andrey', x: cx + 22, y: cy - 6 },
      { key: 'hero_acerola', x: cx + 48, y: cy + 8 },
      { key: 'hero_alves', x: cx, y: cy + 4 },
    ].map((m) => scene.add.sprite(m.x, m.y, m.key, 0).setOrigin(0.5, 0.85).setDepth(m.y));

    // CENA 4 — O Crepúsculo Roxo
    const purpleVeil = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.DARK_PURPLE, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(10500);
    scene.tweens.add({ targets: purpleVeil, fillAlpha: 0.44, duration: 700 });
    await this.wait(scene, 550);

    await DialogSystem.show(scene, CENA4_CREPUSCULO_ROXO);

    // CENA 5 — Som ensurdecedor de vidro quebrando! Uma fenda vertical rasga o céu!
    AudioSystem.playMirrorBreak(scene);
    AudioSystem.playMusic(scene, 'corrupted');
    cam.flash(320, 220, 140, 255);
    cam.shake(520, 0.016);

    const rift = scene.add.rectangle(cx, cy - 36, 4, 56, PALETTE.NEON_VIOLET, 0.95).setDepth(10550);
    scene.tweens.add({ targets: rift, width: 28, duration: 360 });

    const arquiteto = scene.add
      .sprite(cx, cy - 38, 'arquiteto_vision', 0)
      .setDepth(10600)
      .setAlpha(0);
    if (scene.anims.exists('arquiteto_vision_idle')) arquiteto.play('arquiteto_vision_idle');
    scene.tweens.add({ targets: arquiteto, alpha: 1, y: cy - 44, duration: 480 });
    await this.wait(scene, 580);

    await DialogSystem.show(scene, CENA5_ARQUITETO);

    // O Arquiteto estala os dedos e deixa cair O FRAGMENTO -> Onda de choque espalha os amigos!
    AudioSystem.playExplosion(scene);
    cam.shake(560, 0.02);
    cam.flash(260, 255, 77, 110);

    const scatterDirs = [
      { dx: -140, dy: -60 },
      { dx: 140, dy: -50 },
      { dx: -130, dy: 60 },
      { dx: 145, dy: 55 },
      { dx: 0, dy: -115 },
    ];
    mates.forEach((m, idx) => {
      const sc = scatterDirs[idx];
      scene.tweens.add({
        targets: m,
        x: m.x + sc.dx,
        y: m.y + sc.dy,
        alpha: 0,
        duration: 460,
        onComplete: () => m.destroy(),
      });
    });

    scene.tweens.add({
      targets: [arquiteto, rift],
      alpha: 0,
      duration: 360,
      onComplete: () => {
        arquiteto.destroy();
        rift.destroy();
      },
    });

    const bossPreview = scene.add
      .sprite(cx, cy - 18, 'boss_fragmento', 0)
      .setDepth(10600)
      .setAlpha(0);
    if (scene.anims.exists('boss_fragmento_idle')) bossPreview.play('boss_fragmento_idle');
    scene.tweens.add({ targets: bossPreview, alpha: 1, duration: 420 });

    // Caderno do Dz brilhando em azul ciano intenso no chão!
    const notebookGlow = scene.add
      .circle(hero.sprite.x + 12, hero.sprite.y - 4, 10, PALETTE.CYAN, 0.55)
      .setDepth(10605);
    scene.tweens.add({ targets: notebookGlow, scale: 1.5, alpha: 0.2, yoyo: true, repeat: -1, duration: 360 });

    await this.wait(scene, 500);
    await DialogSystem.show(scene, CENA5_FRAGMENTO_QUEDA);

    // Cartão FIM DO PRÓLOGO -> CAPÍTULO 1: O DESPERTAR DAS ARMAS
    const card = UIBuilder.drawPanel(scene, centerX() - 126, 82, 252, 56, {
      borderColor: PALETTE.CYAN,
      depth: 11200,
    });
    const c1 = UIBuilder.createText(scene, centerX(), 94, 'FIM DO PRÓLOGO', {
      color: PALETTE.LIGHT_SILVER,
      originX: 0.5,
      depth: 11202,
    });
    const c2 = UIBuilder.createText(scene, centerX(), 112, 'CAP. 1 — O DESPERTAR DAS ARMAS', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11202,
    });
    AudioSystem.playConfirm(scene);
    await this.wait(scene, 1800);
    card.destroy();
    c1.destroy();
    c2.destroy();

    // CENA 6 — Dz agarra o caderno brilhante e materializa a Espada de Grafite!
    await DialogSystem.show(scene, CENA6_CADERNO_VIVO);
    cam.flash(260, 92, 225, 230);
    AudioSystem.playSlash(scene);
    hero.playAction('attack');
    await this.wait(scene, 350);

    notebookGlow.destroy();
    purpleVeil.destroy();
    bossPreview.destroy();

    hero?.setCutsceneLock?.(false);
    cam.startFollow(hero.sprite, true, 0.16, 0.16);
    await bars.close();
    this.isPlaying = false;
  }

  /**
   * CENA 13 — Transição Final: O Alvorecer de uma Nova Guerra + Olho Prateado de O Vigia.
   */
  async playChapter1EndingCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cam = scene.cameras.main;
    const bars = this.createLetterbox(scene);
    AudioSystem.playMusic(scene, 'calm');

    const cx = 272;
    const cy = 228;
    cam.stopFollow();
    hero.applyCharacterSprite(1, false);
    await this.moveActor(scene, hero.sprite, cx, cy + 16, 85, 'marcelo_lima');
    hero.setDirection('up');
    hero.playAction('idle');
    cam.pan(cx, cy, 480, 'Sine.easeInOut');

    const squadSprites = [
      scene.add.sprite(cx - 52, cy + 12, 'hero_acerola', 0).setOrigin(0.5, 0.85).setDepth(cy + 12),
      scene.add.sprite(cx - 28, cy + 26, 'hero_jason', 0).setOrigin(0.5, 0.85).setDepth(cy + 26),
      scene.add.sprite(cx + 28, cy + 26, 'hero_marya', 0).setOrigin(0.5, 0.85).setDepth(cy + 26),
      scene.add.sprite(cx + 52, cy + 12, 'hero_alves', 0).setOrigin(0.5, 0.85).setDepth(cy + 12),
      scene.add.sprite(cx - 18, cy - 6, 'hero_andrey', 0).setOrigin(0.5, 0.85).setDepth(cy - 6),
      scene.add.sprite(cx + 22, cy - 8, 'hero_mv', 0).setOrigin(0.5, 0.85).setDepth(cy - 8),
    ];

    await DialogSystem.show(scene, CENA13_ENCERRAMENTO);

    // Câmera sobe para o céu estrelado, onde o olho prateado de O Vigia observa silenciosamente
    const nightSky = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x070c1f, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(10800);
    scene.tweens.add({ targets: nightSky, fillAlpha: 0.96, duration: 900 });
    await this.wait(scene, 950);

    const stars = [];
    for (let i = 0; i < 28; i += 1) {
      const st = scene.add
        .rectangle(Phaser.Math.Between(14, GAME_WIDTH - 14), Phaser.Math.Between(12, 148), 2, 2, PALETTE.WHITE, 0.8)
        .setScrollFactor(0)
        .setDepth(10805);
      scene.tweens.add({ targets: st, alpha: 0.2, yoyo: true, repeat: -1, duration: 650 + (i % 5) * 180 });
      stars.push(st);
    }

    const watcherEye = this.drawCosmicSilverEye(scene, centerX(), 74, 10812);
    watcherEye.setAlpha(0);
    scene.tweens.add({ targets: watcherEye, alpha: 1, duration: 750 });
    await this.wait(scene, 750);

    await DialogSystem.show(scene, CENA13_VIGIA_VO);

    watcherEye.destroy();
    stars.forEach((s) => s.destroy());
    squadSprites.forEach((s) => s.destroy());
    nightSky.destroy();
    await bars.close();
    hero?.setCutsceneLock?.(false);
    this.isPlaying = false;
  }

  /**
   * CENA PÓS-CRÉDITOS — O OLHAR DO ARQUITETO (Gancho Oficial para o Episódio 2: Acrelândia).
   */
  async playPostCreditsArchitectCutscene(scene) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    scene.setHudVisible?.(false);
    AudioSystem.stopMusic();

    const blackScreen = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11300);

    // 3 segundos de escuridão + tique-taque grave fora de compasso!
    for (let t = 0; t < 5; t += 1) {
      await this.wait(scene, t % 2 === 0 ? 680 : 480);
      AudioSystem.playCursor(scene);
    }

    AudioSystem.playMusic(scene, 'cap2_dark');

    // Vazio geométrico entre as dimensões + dezenas de telas translúcidas em forma de losangos!
    const voidGfx = scene.add.graphics().setScrollFactor(0).setDepth(11305);
    const drawDiamond = (g, x, y, w, h, fill, stroke, alpha = 0.35) => {
      g.fillStyle(fill, alpha);
      g.beginPath();
      g.moveTo(x, y - h / 2);
      g.lineTo(x + w / 2, y);
      g.lineTo(x, y + h / 2);
      g.lineTo(x - w / 2, y);
      g.closePath();
      g.fillPath();
      g.lineStyle(1, stroke, 0.9);
      g.strokePath();
    };

    const diamondCoords = [
      { x: 64, y: 52, w: 38, h: 26, c: PALETTE.CYAN },
      { x: 112, y: 84, w: 42, h: 28, c: PALETTE.CYAN },
      { x: 68, y: 118, w: 36, h: 24, c: PALETTE.NEON_VIOLET },
      { x: 144, y: 44, w: 34, h: 22, c: PALETTE.BRIGHT_GOLD },
      { x: 282, y: 44, w: 34, h: 22, c: 0x66f0ff },
      { x: 314, y: 84, w: 42, h: 28, c: PALETTE.NEON_VIOLET },
      { x: 362, y: 54, w: 44, h: 30, c: PALETTE.BRIGHT_RED }, // Tela de Acrelândia!
      { x: 356, y: 118, w: 38, h: 26, c: PALETTE.ORANGE },
    ];

    const renderVoid = (highlightZoom = false, redThread = false, sescCracks = false) => {
      voidGfx.clear();
      // Grade geométrica dimensional
      voidGfx.lineStyle(1, 0x2a1745, 0.45);
      for (let gx = 0; gx < GAME_WIDTH; gx += 32) voidGfx.lineBetween(gx, 0, centerX(), 150);

      diamondCoords.forEach((d, idx) => {
        const isLima = idx === 1;
        const isMv = idx === 5;
        const isAcrelandia = idx === 6;
        const scale = highlightZoom && (isLima || isMv) ? 1.38 : 1.0;
        const fill = sescCracks && !isAcrelandia ? 0x590d22 : 0x16122e;
        const stroke = sescCracks && !isAcrelandia ? PALETTE.BRIGHT_RED : d.c;
        drawDiamond(voidGfx, d.x, d.y, d.w * scale, d.h * scale, fill, stroke, 0.55);

        if (sescCracks && !isAcrelandia) {
          voidGfx.lineStyle(1, PALETTE.BRIGHT_RED, 0.95);
          voidGfx.lineBetween(d.x - 8, d.y - 6, d.x + 7, d.y + 7);
          voidGfx.lineBetween(d.x + 5, d.y - 7, d.x - 4, d.y + 6);
        }
      });

      if (redThread) {
        // Fio de energia vermelha puxado da tela de Acrelândia (x: 362, y: 54) até a mão do Arquiteto!
        voidGfx.lineStyle(2, PALETTE.BRIGHT_RED, 0.95);
        voidGfx.beginPath();
        voidGfx.moveTo(362, 54);
        voidGfx.lineTo(280, 74);
        voidGfx.lineTo(centerX() + 14, 86);
        voidGfx.strokePath();
      }
    };
    renderVoid(false, false, false);

    // Retratos miniaturizados nos losangos de Dz, Mv e rótulo de Acrelândia
    const limaMini = scene.add.sprite(112, 84, 'portraits_ep1', 0).setScale(0.55).setScrollFactor(0).setDepth(11306);
    const mvMini = scene.add.sprite(314, 84, 'portraits_ep1', 6).setScale(0.55).setScrollFactor(0).setDepth(11306);
    const acreLbl = UIBuilder.createText(scene, 362, 72, 'ACRELÂNDIA', {
      color: PALETTE.BRIGHT_RED,
      originX: 0.5,
      depth: 11307,
    });

    const arquiteto = scene.add
      .sprite(centerX(), 88, 'arquiteto_vision', 0)
      .setScale(1.75)
      .setScrollFactor(0)
      .setDepth(11308);
    if (scene.anims.exists('arquiteto_vision_idle')) arquiteto.play('arquiteto_vision_idle');

    await this.wait(scene, 650);
    await DialogSystem.show(scene, POS_CREDITOS_ARQUITETO_1);

    // Amplia a imagem de Dz (caderno) e Mv (pistola laser)
    AudioSystem.playPact(scene);
    renderVoid(true, false, false);
    limaMini.setScale(0.75);
    mvMini.setScale(0.75);
    await DialogSystem.show(scene, POS_CREDITOS_ARQUITETO_2);

    // Puxa o fio de energia vermelha de Acrelândia
    AudioSystem.playChains(scene);
    renderVoid(true, true, false);
    await DialogSystem.show(scene, POS_CREDITOS_ARQUITETO_3);

    // Fecha o punho -> Rachaduras roxas e carmesim + Alarme dimensional!
    AudioSystem.playMirrorBreak(scene);
    scene.cameras.main.shake(480, 0.016);
    scene.cameras.main.flash(240, 255, 50, 80);
    renderVoid(true, true, true);

    const alarmPulse = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BRIGHT_RED, 0.14)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11309);
    const alarmTw = scene.tweens.add({ targets: alarmPulse, fillAlpha: 0.02, yoyo: true, repeat: -1, duration: 320 });

    await DialogSystem.show(scene, POS_CREDITOS_VIGIA_FINAL);

    // Corta bruscamente para preto com um estrondo ensurdecedor!
    alarmTw.stop();
    alarmPulse.destroy();
    voidGfx.destroy();
    limaMini.destroy();
    mvMini.destroy();
    acreLbl.destroy();
    arquiteto.destroy();

    AudioSystem.stopMusic();
    AudioSystem.playExplosion(scene);
    scene.cameras.main.shake(420, 0.022);

    const endCard = UIBuilder.createText(scene, centerX(), 112, 'FIM DO EPISÓDIO 1', {
      size: 16,
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11320,
    });
    await this.wait(scene, 2200);

    endCard.destroy();
    blackScreen.destroy();
    scene.setHudVisible?.(true);
    this.isPlaying = false;
  }
}

export const CutsceneSystem = new CutsceneSystemClass();

wrapCutscenes(CutsceneSystem, ['playPrologueComicIntro', 'playSoccerWatchCutscene', 'playSkySplitsAndChapter1Start', 'playChapter1EndingCutscene', 'playPostCreditsArchitectCutscene']);
