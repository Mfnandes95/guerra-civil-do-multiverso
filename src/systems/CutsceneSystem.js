/**
 * CutsceneSystem: Motor de cutscenes cinematográficas estilo História em Quadrinhos / Chrono Trigger.
 * Implementa todas as cenas do Prólogo ("O Último Dia no Sesc") e Capítulo 1 ("O Fragmento").
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import {
  CENA1_PROLOGUE_INTRO,
  CENA1_CLOSE_CADERNO,
  DIALOGO4_REUNIAO_PATIO,
  CENA3_CEU_SE_PARTE,
  CENA3_ARQUITETO,
  CENA3_FRAGMENTO_SURGE,
  CAP1_ATO1_DESPERTAR,
  CENA5_ENCERRAMENTO,
} from '../data/scriptCap1.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';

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
      .rectangle(0, -24, GAME_WIDTH, 24, PALETTE.BLACK, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11000);
    const botBar = scene.add
      .rectangle(0, GAME_HEIGHT, GAME_WIDTH, 24, PALETTE.BLACK, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11000);

    scene.tweens.add({ targets: topBar, y: 0, duration: 260, ease: 'Sine.easeOut' });
    scene.tweens.add({ targets: botBar, y: GAME_HEIGHT - 24, duration: 260, ease: 'Sine.easeOut' });

    return {
      close: () =>
        new Promise((resolve) => {
          scene.tweens.add({ targets: topBar, y: -24, duration: 240 });
          scene.tweens.add({
            targets: botBar,
            y: GAME_HEIGHT,
            duration: 240,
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

  showEmote(scene, sprite, symbol = '!', color = PALETTE.BRIGHT_GOLD, duration = 600) {
    const bx = sprite.x;
    const by = sprite.y - 34;

    const bg = scene.add.graphics().setDepth(9000);
    bg.fillStyle(PALETTE.WHITE, 1);
    bg.fillRect(bx - 7, by - 6, 14, 12);
    bg.lineStyle(1, PALETTE.BLACK, 1);
    bg.strokeRect(bx - 7, by - 6, 14, 12);

    const txt = UIBuilder.createText(scene, bx, by - 4, symbol, {
      color: symbol === '!' ? PALETTE.RED : color,
      originX: 0.5,
      depth: 9001,
      scrollFactor: 1,
      shadow: false,
    });

    return new Promise((resolve) => {
      scene.time.delayedCall(duration, () => {
        bg.destroy();
        txt.destroy();
        resolve();
      });
    });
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
   * CENA 1 — Prólogo em estilo história em quadrinhos animada + Narrador V.O.
   */
  async playPrologueComicIntro(scene, hero) {
    this.isPlaying = true;
    scene.setHudVisible?.(false);

    const bg = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11200);

    // Painel 1: Cena cinematográfica 16-bit da fenda se abrindo sobre o Sesc à noite
    let introKey = 'bg_cutscene_intro';
    if (scene.textures.exists('bg_cutscene_intro')) {
      const croppedKey = 'bg_cutscene_intro_16bit';
      if (!scene.textures.exists(croppedKey)) {
        const srcImg = scene.textures.get('bg_cutscene_intro').getSourceImage();
        const sw = srcImg.width;
        const sh = Math.round(srcImg.height * 0.74); // Remove a caixa de diálogo da imagem base
        const cTex = scene.textures.createCanvas(croppedKey, sw, sh);
        const ctx = cTex.getContext();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(srcImg, 0, 0, sw, sh, 0, 0, sw, sh);
        cTex.refresh();
      }
      introKey = croppedKey;
    }

    const introImg = scene.add
      .image(0, 0, introKey)
      .setOrigin(0, 0)
      .setDisplaySize(GAME_WIDTH, 180)
      .setScrollFactor(0)
      .setDepth(11210);

    // Aura pulsante da fenda no céu (alinhada ao centro da fenda)
    const riftX = centerX();
    const riftY = 70;
    const riftGlowOuter = scene.add
      .circle(riftX, riftY, 44, PALETTE.NEON_VIOLET, 0.24)
      .setScrollFactor(0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(11212);
    const riftGlowCore = scene.add
      .circle(riftX, riftY, 18, 0xffb8ff, 0.34)
      .setScrollFactor(0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(11213);

    scene.tweens.add({
      targets: riftGlowOuter,
      scale: { from: 0.9, to: 1.25 },
      alpha: { from: 0.16, to: 0.36 },
      duration: 720,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    scene.tweens.add({
      targets: riftGlowCore,
      scale: { from: 0.85, to: 1.3 },
      alpha: { from: 0.22, to: 0.5 },
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Raios animados saindo da fenda dimensional em 16-bit
    const riftBoltsGfx = scene.add
      .graphics()
      .setScrollFactor(0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(11214);

    const drawRiftBolts = () => {
      riftBoltsGfx.clear();
      const boltCount = 5;
      for (let b = 0; b < boltCount; b += 1) {
        const angle = (Math.PI * 2 * b) / boltCount + Phaser.Math.FloatBetween(-0.35, 0.35);
        let px = riftX + Phaser.Math.Between(-6, 6);
        let py = riftY + Phaser.Math.Between(-10, 10);
        riftBoltsGfx.lineStyle(b % 2 === 0 ? 1.5 : 1, b % 2 === 0 ? 0xf5c4ff : PALETTE.NEON_VIOLET, Phaser.Math.FloatBetween(0.55, 0.95));
        riftBoltsGfx.beginPath();
        riftBoltsGfx.moveTo(px, py);
        for (let seg = 0; seg < 4; seg += 1) {
          const dist = Phaser.Math.Between(9, 16);
          px += Math.cos(angle) * dist + Phaser.Math.Between(-5, 5);
          py += Math.sin(angle) * dist + Phaser.Math.Between(-5, 5);
          riftBoltsGfx.lineTo(px, py);
        }
        riftBoltsGfx.strokePath();
      }
    };
    drawRiftBolts();

    const boltEv = scene.time.addEvent({
      delay: 110,
      loop: true,
      callback: () => {
        if (riftBoltsGfx?.active) drawRiftBolts();
      },
    });

    // Partículas/faíscas violeta e brancas emanando da fenda
    const embers = [];
    for (let i = 0; i < 16; i += 1) {
      const ex = riftX + Phaser.Math.Between(-68, 68);
      const ey = riftY + Phaser.Math.Between(-42, 48);
      const em = scene.add
        .rectangle(ex, ey, 2, 2, i % 3 === 0 ? PALETTE.WHITE : PALETTE.NEON_VIOLET, 0.75)
        .setScrollFactor(0)
        .setDepth(11215);
      scene.tweens.add({
        targets: em,
        y: ey - Phaser.Math.Between(12, 26),
        alpha: 0.08,
        yoyo: true,
        repeat: -1,
        duration: 900 + i * 95,
      });
      embers.push(em);
    }

    // Diálogo usando a fonte padrão 16-bit SNES do jogo (DialogSystem)
    await DialogSystem.show(scene, CENA1_PROLOGUE_INTRO);

    // Corta para Painel 2: Close nas mãos rabiscando no caderno sob aura sombria
    boltEv.remove();
    introImg.destroy();
    riftGlowOuter.destroy();
    riftGlowCore.destroy();
    riftBoltsGfx.destroy();
    embers.forEach((e) => e.destroy());

    const p2w = 280;
    const p2x = Math.round(centerX() - p2w / 2);
    const panel2 = UIBuilder.drawPanel(scene, p2x, 20, p2w, 130, {
      borderColor: PALETTE.CYAN,
      depth: 11210,
    });
    const bookBg = scene.add.rectangle(centerX(), 85, 164, 94, PALETTE.CREAM).setScrollFactor(0).setDepth(11211);
    const shadowAura = scene.add.rectangle(centerX(), 85, 174, 102, PALETTE.NEON_VIOLET, 0.18).setScrollFactor(0).setDepth(11210.5);
    scene.tweens.add({ targets: shadowAura, alpha: 0.42, yoyo: true, repeat: -1, duration: 650 });

    const sketchGfx = scene.add.graphics().setScrollFactor(0).setDepth(11212);
    sketchGfx.lineStyle(2, PALETTE.HERO_BLUE_DARK, 1);
    sketchGfx.strokeRect(centerX() - 62, 49, 124, 72);
    const penHero = scene.add.sprite(centerX(), 85, 'marcelo_lima', 48).setScale(1.8).setScrollFactor(0).setDepth(11213);
    const pencil = scene.add.sprite(centerX() + 26, 77, 'props_objects', 15).setScale(1.6).setScrollFactor(0).setDepth(11214);
    scene.tweens.add({ targets: pencil, x: '+=8', y: '+=6', duration: 220, yoyo: true, repeat: -1 });

    await DialogSystem.show(scene, CENA1_CLOSE_CADERNO);

    // Corta para preto + som de página virada bruscamente
    panel2.destroy();
    bookBg.destroy();
    shadowAura.destroy();
    sketchGfx.destroy();
    penHero.destroy();
    pencil.destroy();

    AudioSystem.playPage(scene);
    await this.wait(scene, 400);

    const epLabel = UIBuilder.createText(scene, centerX(), 94, 'PRÓLOGO', {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: 11220,
    });
    const epTitle = UIBuilder.createText(scene, centerX(), 112, 'O ÚLTIMO DIA NO SESC', {
      size: 16,
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11220,
    });

    await this.wait(scene, 1850);
    epLabel.destroy();
    epTitle.destroy();

    await new Promise((res) => {
      scene.tweens.add({
        targets: bg,
        alpha: 0,
        duration: 450,
        onComplete: () => {
          bg.destroy();
          res();
        },
      });
    });

    scene.setHudVisible?.(true);
    scene.cameras.main.startFollow(hero.sprite, true, 0.16, 0.16);
    this.isPlaying = false;
  }

  /**
   * Cutscene rápida caso o jogador escolha "Só assistir" na Quadra.
   */
  async playSoccerWatchCutscene(scene) {
    this.isPlaying = true;
    const bars = this.createLetterbox(scene);
    const felipe = scene.add.sprite(70, 140, 'npc_felipe', 8).setDepth(140);
    const vitor = scene.add.sprite(240, 140, 'npc_vitor', 8).setDepth(140);
    const ball = scene.add.sprite(130, 140, 'props_objects', 12).setDepth(145);

    AudioSystem.playWhistle(scene);
    scene.tweens.add({ targets: ball, x: 76, y: 126, duration: 360 });
    await this.wait(scene, 380);
    AudioSystem.playParry(scene);
    await this.showEmote(scene, felipe, '!', PALETTE.CYAN, 420);

    scene.tweens.add({ targets: ball, x: 244, y: 136, duration: 420 });
    await this.wait(scene, 450);
    AudioSystem.playHeavy(scene);
    scene.tweens.add({ targets: ball, x: 372, y: 138, duration: 320 });
    await this.wait(scene, 400);
    UIBuilder.showToast(scene, 'GOLAÇO DE VOLEIO DO VITOR!', PALETTE.BRIGHT_GOLD, 44);
    await this.wait(scene, 900);

    felipe.destroy();
    vitor.destroy();
    ball.destroy();
    await bars.close();
    this.isPlaying = false;
  }

  /**
   * CENA 3 & ATO I — Reunião dos 6 amigos no Pátio, O Céu Se Parte, O Arquiteto e O Fragmento!
   */
  async playSkySplitsAndChapter1Start(scene, hero) {
    this.isPlaying = true;
    const cam = scene.cameras.main;
    const bars = this.createLetterbox(scene);

    const cx = 272;
    const cy = 228;
    cam.stopFollow();
    await this.moveActor(scene, hero.sprite, cx, cy + 28, 95, 'marcelo_lima');
    hero.setDirection('up');
    hero.playAction('idle');
    cam.pan(cx, cy, 550, 'Sine.easeInOut');

    // Reúne os 6 amigos em semicírculo no Pátio Central
    const mates = [
      { key: 'npc_marcelo_vitor', x: cx - 54, y: cy + 8 },
      { key: 'npc_marcelo_alves', x: cx - 28, y: cy - 6 },
      { key: 'npc_andrey', x: cx + 28, y: cy - 6 },
      { key: 'npc_vitor', x: cx + 54, y: cy + 8 },
      { key: 'npc_marcos', x: cx - 36, y: cy + 30 },
      { key: 'npc_felipe', x: cx + 36, y: cy + 30 },
    ].map((m) => scene.add.sprite(m.x, m.y, m.key, 0).setOrigin(0.5, 0.85).setDepth(m.y));

    await this.wait(scene, 550);
    await DialogSystem.show(scene, DIALOGO4_REUNIAO_PATIO);

    // O Céu Se Parte!
    AudioSystem.playMusic(scene, 'corrupted');
    const veil = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.DARK_PURPLE, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(10500);
    scene.tweens.add({ targets: veil, fillAlpha: 0.48, duration: 550 });
    cam.shake(380, 0.008);
    await this.wait(scene, 500);

    await DialogSystem.show(scene, CENA3_CEU_SE_PARTE);

    // Fenda vertical abre e O Arquiteto flutua
    cam.flash(320, 208, 128, 255);
    cam.shake(480, 0.014);
    AudioSystem.playUltimate(scene);

    const rift = scene.add.rectangle(cx, cy - 34, 6, 48, PALETTE.NEON_VIOLET, 0.92).setDepth(10550);
    scene.tweens.add({ targets: rift, width: 28, duration: 350 });

    const arquiteto = scene.add
      .sprite(cx, cy - 36, 'arquiteto_vision', 0)
      .setDepth(10600)
      .setAlpha(0);
    arquiteto.play('arquiteto_vision_idle');
    scene.tweens.add({ targets: arquiteto, alpha: 1, y: cy - 42, duration: 480 });
    await this.wait(scene, 600);

    await DialogSystem.show(scene, CENA3_ARQUITETO);

    // Onda de choque derruba os amigos e surge O FRAGMENTO
    AudioSystem.playExplosion(scene);
    cam.shake(520, 0.018);
    cam.flash(260, 255, 77, 90);
    mates.forEach((m, idx) => {
      const pushX = idx % 2 === 0 ? -24 : 24;
      scene.tweens.add({ targets: m, x: m.x + pushX, y: m.y + 18, duration: 280 });
    });

    scene.tweens.add({
      targets: [arquiteto, rift],
      alpha: 0,
      duration: 380,
      onComplete: () => {
        arquiteto.destroy();
        rift.destroy();
      },
    });

    const bossPreview = scene.add
      .sprite(cx, cy - 18, 'boss_fragmento', 0)
      .setDepth(10600)
      .setAlpha(0);
    bossPreview.play('boss_fragmento_idle');
    scene.tweens.add({ targets: bossPreview, alpha: 1, duration: 420 });
    await this.wait(scene, 500);

    await DialogSystem.show(scene, CENA3_FRAGMENTO_SURGE);

    // Fim do Prólogo -> Capítulo 1: Ato I — O Despertar do Traço
    const card = UIBuilder.drawPanel(scene, centerX() - 112, 84, 224, 54, {
      borderColor: PALETTE.CYAN,
      depth: 11200,
    });
    const c1 = UIBuilder.createText(scene, centerX(), 96, 'FIM DO PRÓLOGO', {
      color: PALETTE.LIGHT_SILVER,
      originX: 0.5,
      depth: 11202,
    });
    const c2 = UIBuilder.createText(scene, centerX(), 112, 'CAPÍTULO 1 — O FRAGMENTO', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11202,
    });
    AudioSystem.playConfirm(scene);
    await this.wait(scene, 1700);
    card.destroy();
    c1.destroy();
    c2.destroy();

    // Brilho ciano do caderno e despertar da Espada de Grafite e Luz
    cam.flash(260, 92, 225, 230);
    hero.playAction('attack');
    await DialogSystem.show(scene, CAP1_ATO1_DESPERTAR);

    veil.destroy();
    bossPreview.destroy();
    mates.forEach((m) => m.destroy());

    cam.startFollow(hero.sprite, true, 0.16, 0.16);
    await bars.close();
    this.isPlaying = false;
  }

  /**
   * CENA 5 — O Silêncio Após a Tempestade (Encerramento do Capítulo 1).
   */
  async playChapter1EndingCutscene(scene, hero) {
    this.isPlaying = true;
    const cam = scene.cameras.main;
    const bars = this.createLetterbox(scene);
    AudioSystem.playMusic(scene, 'calm');

    const cx = 272;
    const cy = 228;
    cam.stopFollow();
    await this.moveActor(scene, hero.sprite, cx, cy + 18, 85, 'marcelo_lima');
    hero.setDirection('up');
    hero.playAction('idle');
    cam.pan(cx, cy, 500, 'Sine.easeInOut');

    const mates = [
      scene.add.sprite(cx - 44, cy + 16, 'npc_felipe', 0).setOrigin(0.5, 0.85).setDepth(cy + 16),
      scene.add.sprite(cx - 24, cy + 28, 'npc_marcos', 0).setOrigin(0.5, 0.85).setDepth(cy + 28),
      scene.add.sprite(cx + 30, cy + 24, 'npc_vitor', 0).setOrigin(0.5, 0.85).setDepth(cy + 24),
      scene.add.sprite(cx + 50, cy + 14, 'npc_marcelo_alves', 0).setOrigin(0.5, 0.85).setDepth(cy + 14),
      scene.add.sprite(cx + 18, cy + 36, 'npc_andrey', 0).setOrigin(0.5, 0.85).setDepth(cy + 36),
    ];
    // Marcelo Vitor desce as escadas do prédio
    const mVitor = scene.add.sprite(cx, 114, 'npc_marcelo_vitor', 0).setOrigin(0.5, 0.85).setDepth(114);
    await this.moveActor(scene, mVitor, cx - 8, cy - 12, 65, 'npc_marcelo_vitor');

    await DialogSystem.show(scene, CENA5_ENCERRAMENTO);

    // Câmera sobe para o céu estrelado revelando 3 colunas sutis de luz violeta no horizonte!
    const nightSky = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.DARK_NAVY, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(10800);
    scene.tweens.add({ targets: nightSky, fillAlpha: 0.92, duration: 900 });
    await this.wait(scene, 950);

    // 3 Fendas cinematográficas simétricas em 16:9 com núcleo brilhante e aura pulsante!
    const pillarXs = [centerX() - 124, centerX(), centerX() + 124];
    const pillars = [];
    pillarXs.forEach((px, idx) => {
      const outer = scene.add.rectangle(px, 110, 14, 185, PALETTE.BRIGHT_PURPLE, 0).setScrollFactor(0).setDepth(10809);
      const core = scene.add.rectangle(px, 110, 4, 185, PALETTE.WHITE, 0).setScrollFactor(0).setDepth(10810);
      const halo = scene.add.circle(px, 34, 16, PALETTE.NEON_VIOLET, 0).setScrollFactor(0).setDepth(10810);
      scene.tweens.add({ targets: outer, fillAlpha: 0.45, duration: 500, delay: idx * 220 });
      scene.tweens.add({ targets: core, fillAlpha: 0.9, duration: 500, delay: idx * 220 });
      scene.tweens.add({ targets: halo, fillAlpha: 0.5, scale: 1.35, yoyo: true, repeat: -1, duration: 700, delay: idx * 220 });
      pillars.push(outer, core, halo);
    });

    const stars = [];
    for (let i = 0; i < 24; i += 1) {
      const sx = Phaser.Math.Between(16, GAME_WIDTH - 16);
      const sy = Phaser.Math.Between(14, 140);
      const st = scene.add.rectangle(sx, sy, 2, 2, PALETTE.WHITE, 0.85).setScrollFactor(0).setDepth(10808);
      scene.tweens.add({ targets: st, alpha: 0.2, yoyo: true, repeat: -1, duration: 600 + (i % 5) * 200 });
      stars.push(st);
    }

    const hookTxt = UIBuilder.createText(scene, centerX(), 184, 'Três novas fendas surgem no horizonte...', {
      color: PALETTE.NEON_VIOLET,
      originX: 0.5,
      depth: 10820,
    });
    AudioSystem.playPact(scene);
    await this.wait(scene, 2600);

    nightSky.destroy();
    pillars.forEach((p) => p.destroy());
    stars.forEach((s) => s.destroy());
    hookTxt.destroy();
    mates.forEach((m) => m.destroy());
    mVitor.destroy();

    cam.startFollow(hero.sprite, true, 0.16, 0.16);
    await bars.close();
    this.isPlaying = false;
  }

  /**
   * Cutscene fluida de ponte entre o fim do Capítulo 1 e o início do Capítulo 2,
   * sem precisar voltar ao menu principal.
   */
  async playChapter1ToChapter2Transition(scene) {
    this.isPlaying = true;
    const bars = this.createLetterbox(scene);
    AudioSystem.playMusic(scene, 'cap2_dark');

    const bg = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11200);
    scene.tweens.add({ targets: bg, fillAlpha: 1, duration: 600 });
    await this.wait(scene, 650);

    // Silhueta de Marcelo Vitor caminhando sozinho sob o brilho violeta do Grimório
    const aura = scene.add
      .circle(centerX(), 108, 22, PALETTE.NEON_VIOLET, 0.25)
      .setScrollFactor(0)
      .setDepth(11205);
    const vitorSpr = scene.add
      .sprite(centerX() - 70, 118, 'npc_marcelo_vitor', 8)
      .setOrigin(0.5, 0.85)
      .setScrollFactor(0)
      .setDepth(11206);
    if (scene.anims.exists('npc_marcelo_vitor_side_walk')) {
      vitorSpr.play('npc_marcelo_vitor_side_walk');
    }
    scene.tweens.add({ targets: vitorSpr, x: centerX(), duration: 1100, ease: 'Sine.easeOut' });
    scene.tweens.add({ targets: aura, scale: 1.35, alpha: 0.45, yoyo: true, repeat: -1, duration: 700 });
    await this.wait(scene, 1150);

    if (scene.anims.exists('npc_marcelo_vitor_down_idle')) {
      vitorSpr.play('npc_marcelo_vitor_down_idle');
    }
    AudioSystem.playPage(scene);

    await DialogSystem.show(scene, [
      {
        speaker: 'NARRADOR (V.O.)',
        portrait: 5,
        color: PALETTE.CREAM,
        text: 'Enquanto o pátio respirava aliviado, uma única sombra subia as escadas do Bloco B em silêncio...',
      },
      {
        speaker: 'Marcelo Vitor',
        portrait: 1,
        color: PALETTE.BRIGHT_PURPLE,
        text: 'Eles comemoram cedo demais. Se a porra do Multiverso tá quebrando, eu não vou ficar esperando na plateia.',
      },
      {
        speaker: 'VOZ DO GRIMÓRIO',
        portrait: 4,
        color: PALETTE.NEON_VIOLET,
        text: 'Sobe logo, Vitor... o segundo andar tá te esperando.',
      },
    ]);

    aura.destroy();
    vitorSpr.destroy();

    // Cartão cinematográfico do Capítulo 2
    const capTitle = UIBuilder.createText(scene, centerX(), 96, 'CAPÍTULO 2', {
      size: 16,
      color: PALETTE.NEON_VIOLET,
      originX: 0.5,
      depth: 11220,
    });
    const capSub = UIBuilder.createText(scene, centerX(), 120, 'O GRIMÓRIO — MARCELO VITOR', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11220,
    });
    AudioSystem.playPact(scene);
    await this.wait(scene, 1900);

    // Fade suave do cartão para preto sólido antes da troca de cena (sem corte brusco)
    scene.tweens.add({
      targets: [capTitle.main, capTitle.shadow, capSub.main, capSub.shadow].filter(Boolean),
      alpha: 0,
      duration: 500,
    });
    await this.wait(scene, 550);

    capTitle.destroy();
    capSub.destroy();
    this.isPlaying = false;
  }
}

export const CutsceneSystem = new CutsceneSystemClass();
