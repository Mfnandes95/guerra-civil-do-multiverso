/**
 * Cap2CutsceneSystem: Motor de cutscenes cinematográficas do Capítulo 2 — O Grimório.
 * Implementa Cena 1 (Corredor Bloco B), Ato I Cena 2 (O Pacto na Sala 04),
 * Ato III (Sacrifício da Memória & Transformação Visual), Ato IV (Guardião & Pacto Supremo)
 * e Cena 5 (Sala 04 -> Reencontro no Pátio Central).
 */

import { wrapCutscenes } from './Cinema.js';
import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import {
  CENA1_CORREDOR_VO,
  ATO1_CENA2_PACTO,
  ATO1_TUTORIAL_MSG,
  ATO3_POS_SACRIFICIO,
  ATO4_GUARDIAO_INTRO,
  ATO4_PACTO_SUPREMO,
  CENA5_SALA04_POS,
  buildCena5Reencontro,
} from '../data/scriptCap2.js';
import { TRANSICAO_CAP2_CAP3 } from '../data/scriptCap3.js';
import { AudioSystem } from './AudioSystem.js';
import { DialogSystem } from './DialogSystem.js';
import { GamepadSystem } from './GamepadSystem.js';
import { UIBuilder, centerX } from './UIBuilder.js';

class Cap2CutsceneSystemClass {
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

    scene.tweens.add({ targets: topBar, y: 0, duration: 250, ease: 'Sine.easeOut' });
    scene.tweens.add({ targets: botBar, y: GAME_HEIGHT - 24, duration: 250, ease: 'Sine.easeOut' });

    return {
      close: () =>
        new Promise((resolve) => {
          scene.tweens.add({ targets: topBar, y: -24, duration: 220 });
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

  moveActor(scene, sprite, targetX, targetY, speed = 75, prefix = 'marcelo_vitor') {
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
   * CENA 1 — Corredor do Bloco B (Panorâmica nas janelas com fenda violeta + V.O.).
   */
  async playCorridorOpeningCutscene(scene, hero) {
    this.isPlaying = true;
    AudioSystem.playMusic(scene, 'cap2_dark');
    const bars = this.createLetterbox(scene);
    const cam = scene.cameras.main;

    const titleCard = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.94)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11200);
    const t1 = UIBuilder.createText(scene, centerX(), 94, 'CAPÍTULO 2', {
      color: PALETTE.NEON_VIOLET,
      originX: 0.5,
      depth: 11202,
    });
    const t2 = UIBuilder.createText(scene, centerX(), 112, 'O GRIMÓRIO', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11202,
    });
    await this.wait(scene, 1450);
    titleCard.destroy();
    t1.destroy();
    t2.destroy();

    cam.stopFollow();
    cam.pan(360, 74, 1300, 'Sine.easeInOut');
    await this.wait(scene, 1400);

    await DialogSystem.show(scene, CENA1_CORREDOR_VO);

    cam.pan(hero.sprite.x, hero.sprite.y, 900, 'Sine.easeInOut');
    await this.wait(scene, 920);
    cam.startFollow(hero.sprite, true, 0.16, 0.16);

    await bars.close();
    this.isPlaying = false;
  }

  /**
   * ATO I — Cena 2: O Pacto na Sala de Aula 04.
   */
  async playSala04PactCutscene(scene, hero) {
    this.isPlaying = true;
    AudioSystem.playMusic(scene, 'cap2_dark');
    const bars = this.createLetterbox(scene);
    const cam = scene.cameras.main;

    cam.stopFollow();
    await this.moveActor(scene, hero.sprite, 192, 188, 72, hero.spriteKey);
    hero.setDirection('up');
    hero.playAction('idle', true);
    cam.pan(192, 152, 600, 'Sine.easeInOut');

    // Escurecimento e aura violeta ao redor do grimório flutuante
    const dim = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.DARK_PURPLE, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(9500);
    scene.tweens.add({ targets: dim, fillAlpha: 0.42, duration: 750 });

    const tome = scene.add.sprite(192, 148, 'cap2_props', 4).setDepth(1000).setScale(1.3);
    const halo = scene.add.circle(192, 148, 18, PALETTE.NEON_VIOLET, 0.25).setDepth(999);
    scene.tweens.add({
      targets: [tome, halo],
      y: '-=6',
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    await this.wait(scene, 750);
    await DialogSystem.show(scene, ATO1_CENA2_PACTO);

    // Pulso do Pacto: clarão roxo + choque sonoro
    AudioSystem.playPact(scene);
    GamepadSystem.rumble(0.85, 220);
    cam.flash(260, 208, 128, 255);
    cam.shake(220, 0.011);

    const shockRing = scene.add.circle(hero.sprite.x, hero.sprite.y - 8, 8, PALETTE.NEON_VIOLET, 0).setDepth(9600);
    shockRing.setStrokeStyle(3, PALETTE.BRIGHT_PURPLE, 1);
    scene.tweens.add({
      targets: shockRing,
      scale: 6.5,
      alpha: 0,
      duration: 550,
      onComplete: () => shockRing.destroy(),
    });

    await this.wait(scene, 620);
    await DialogSystem.show(scene, ATO1_TUTORIAL_MSG);

    tome.destroy();
    halo.destroy();
    dim.destroy();
    cam.startFollow(hero.sprite, true, 0.16, 0.16);
    await bars.close();
    this.isPlaying = false;
  }

  /**
   * ATO III — Sacrifício Irreversível de Memória e Transformação Visual de Vitor.
   */
  async playMemorySacrificeCutscene(scene, hero, memoryId, altarVisuals = []) {
    this.isPlaying = true;
    const bars = this.createLetterbox(scene);
    const cam = scene.cameras.main;

    cam.stopFollow();
    cam.pan(192, 178, 450, 'Sine.easeInOut');
    await this.moveActor(scene, hero.sprite, 192, 198, 75, hero.spriteKey);
    hero.setDirection('up');

    const veil = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(9800);
    scene.tweens.add({ targets: veil, fillAlpha: 0.72, duration: 500 });

    const colorMap = {
      memoria_1: PALETTE.BRIGHT_RED,
      memoria_2: PALETTE.SKY_HORIZON,
      memoria_3: PALETTE.NEON_VIOLET,
    };
    const burstColor = colorMap[memoryId] || PALETTE.NEON_VIOLET;

    await this.wait(scene, 520);
    AudioSystem.playMirrorBreak(scene);
    AudioSystem.playPact(scene);
    GamepadSystem.rumble(0.9, 260);
    cam.flash(360, 225, 110, 255);
    cam.shake(300, 0.015);

    altarVisuals.forEach((v) => v?.destroy?.());

    // Partículas convergindo para a transformação do Vitor
    for (let i = 0; i < 10; i += 1) {
      const ang = (i / 10) * Math.PI * 2;
      const orb = scene.add
        .circle(hero.sprite.x + Math.cos(ang) * 76, hero.sprite.y - 10 + Math.sin(ang) * 56, 3, burstColor, 1)
        .setDepth(9950);
      scene.tweens.add({
        targets: orb,
        x: hero.sprite.x,
        y: hero.sprite.y - 10,
        duration: 540,
        ease: 'Cubic.easeIn',
        onComplete: () => orb.destroy(),
      });
    }

    await this.wait(scene, 560);
    hero.transformToPacto(memoryId);
    hero.playAction('attack', true);

    const bonusMsg =
      memoryId === 'memoria_1'
        ? '+15% DANO PERMANENTE'
        : memoryId === 'memoria_2'
        ? '-20% RECARGA DE SKILLS'
        : '+25% ROUBO DE VIDA';
    hero.showFloatingTag(bonusMsg, burstColor);

    await this.wait(scene, 700);
    await DialogSystem.show(scene, ATO3_POS_SACRIFICIO);

    veil.destroy();
    cam.startFollow(hero.sprite, true, 0.16, 0.16);
    await bars.close();
    this.isPlaying = false;
  }

  /**
   * ATO IV — Entrada do Guardião do Grimório no Auditório Sombrio.
   */
  async playGuardiaoIntroCutscene(scene, hero, boss) {
    this.isPlaying = true;
    AudioSystem.playMusic(scene, 'cap2_boss');
    const bars = this.createLetterbox(scene);
    const cam = scene.cameras.main;

    cam.stopFollow();
    cam.pan(boss.sprite.x, boss.sprite.y + 10, 750, 'Sine.easeInOut');
    await this.wait(scene, 820);

    cam.flash(220, 235, 160, 38);
    AudioSystem.playHeavy(scene);
    await DialogSystem.show(scene, ATO4_GUARDIAO_INTRO);

    cam.pan(hero.sprite.x, hero.sprite.y, 550, 'Sine.easeInOut');
    await this.wait(scene, 580);
    cam.startFollow(hero.sprite, true, 0.16, 0.16);

    await bars.close();
    this.isPlaying = false;
  }

  /**
   * ATO IV Clímax — Pacto Supremo: Soberania das Sombras (12 Correntes + Corte Colossal).
   */
  async playPactoSupremoFinisher(scene, hero, boss) {
    this.isPlaying = true;
    const bars = this.createLetterbox(scene);
    const cam = scene.cameras.main;

    cam.stopFollow();
    cam.pan((hero.sprite.x + boss.sprite.x) / 2, (hero.sprite.y + boss.sprite.y) / 2, 320);

    await DialogSystem.show(scene, ATO4_PACTO_SUPREMO);

    AudioSystem.playChains(scene);
    AudioSystem.playDragon(scene);
    GamepadSystem.rumble(1.0, 380);
    cam.shake(420, 0.018);

    const bx = boss.sprite.x;
    const by = boss.sprite.y - 12;

    // 12 correntes negras convergem e aprisionam o Guardião
    const chains = [];
    for (let i = 0; i < 12; i += 1) {
      const ang = (i / 12) * Math.PI * 2;
      const sx = bx + Math.cos(ang) * 96;
      const sy = by + Math.sin(ang) * 72;
      const ch = scene.add.sprite(sx, sy, 'cap2_fx', 6).setRotation(ang).setDepth(9600);
      ch.play('c2_chains');
      scene.tweens.add({ targets: ch, x: bx, y: by, duration: 540, ease: 'Cubic.easeIn' });
      chains.push(ch);
    }

    await this.wait(scene, 560);
    hero.playAction('attack', true);

    // Lâmina colossal de sombra corta a tela em diagonal
    const slash = scene.add.graphics().setDepth(9650);
    slash.lineStyle(22, PALETTE.BLACK, 1);
    slash.lineBetween(bx - 160, by + 95, bx + 160, by - 95);
    slash.lineStyle(7, PALETTE.NEON_VIOLET, 1);
    slash.lineBetween(bx - 160, by + 95, bx + 160, by - 95);
    cam.flash(360, 255, 255, 255);
    AudioSystem.playMirrorBreak(scene);

    boss.hp = 0;
    boss.alive = false;
    boss.realShadow?.destroy();
    boss.telegraphGfx?.setVisible(false);
    boss.hpBarGfx?.clear();
    scene.tweens.add({ targets: boss.sprite, alpha: 0, scale: 1.4, duration: 480 });
    scene.tweens.add({ targets: slash, alpha: 0, duration: 450, onComplete: () => slash.destroy() });

    await this.wait(scene, 820);
    chains.forEach((c) => c.destroy());
    await bars.close();
    this.isPlaying = false;
  }

  /**
   * CENA 5 — O Peso do Novo Poder:
   * Parte 1: Sala 04 (Grimório em letras douradas + reflexo sorridente no vidro).
   * Parte 2: Pátio Central (Reencontro com Dz, Alves e Andrey adaptado à memória sacrificada).
   */
  async playCena5EndingCutscene(scene, hero, sacrificedMemory) {
    this.isPlaying = true;
    const bars = this.createLetterbox(scene);
    const cam = scene.cameras.main;

    // Transição para Sala 04 silenciosa
    cam.fadeOut(320, 15, 14, 23);
    await this.wait(scene, 340);
    scene.loadMap('sala_04', 192, 128, 'up', false, true);
    hero.transformToPacto(sacrificedMemory || 'memoria_1');
    cam.stopFollow();
    cam.centerOn(192, 108);
    cam.fadeIn(360, 15, 14, 23);
    AudioSystem.playMusic(scene, 'cap2_dark');

    const book = scene.add.sprite(192, 74, 'cap2_props', 4).setDepth(9200);
    const goldAura = scene.add.circle(192, 74, 16, PALETTE.BRIGHT_GOLD, 0.30).setDepth(9199);
    // Reflexo sombrio sorridente no canto da lousa/janela!
    const windowRefl = scene.add.sprite(268, 42, 'reflexo_sombrio', 0).setAlpha(0.55).setTint(PALETTE.NEON_VIOLET).setDepth(9201);

    await this.wait(scene, 550);
    await DialogSystem.show(scene, CENA5_SALA04_POS);

    // Pausa inquietante focada no reflexo sorridente
    scene.tweens.add({ targets: windowRefl, alpha: 0.9, duration: 500, yoyo: true });
    await this.wait(scene, 900);
    book.destroy();
    goldAura.destroy();
    windowRefl.destroy();

    // Parte 2: Fade e descida ao Pátio Central com os amigos
    const blackOverlay = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(10800);
    const momentTxt = UIBuilder.createText(scene, centerX(), 108, 'Momentos Depois — Pátio Central', {
      color: PALETTE.CREAM,
      originX: 0.5,
      depth: 10802,
    });
    await this.wait(scene, 1300);
    momentTxt.destroy();
    blackOverlay.destroy();

    AudioSystem.playMusic(scene, 'calm');
    // Monta cenário de Pátio em tempo real sobre a câmera fixa
    const patioGroup = scene.add.group();
    for (let gx = 0; gx < GAME_WIDTH; gx += 16) {
      for (let gy = 0; gy < GAME_HEIGHT; gy += 16) {
        const isWall = gy < 48;
        const t = scene.add
          .image(gx + 8, gy + 8, 'sesc_topdown', isWall ? 4 : 1)
          .setScrollFactor(0)
          .setDepth(10500);
        patioGroup.add(t);
      }
    }

    const sVitor = scene.add.sprite(160, 108, 'marcelo_vitor_pacto', 0).setScrollFactor(0).setDepth(10520);
    const sLima = scene.add.sprite(124, 128, 'npc_marcelo_lima', 0).setScrollFactor(0).setDepth(10525);
    const sAlves = scene.add.sprite(192, 126, 'npc_marcelo_alves', 0).setScrollFactor(0).setDepth(10525);
    const sAndrey = scene.add.sprite(162, 146, 'npc_andrey', 0).setScrollFactor(0).setDepth(10530);

    await this.wait(scene, 400);
    await DialogSystem.show(scene, buildCena5Reencontro(sacrificedMemory));

    // Vitor caminha adiante para as sombras antes dos amigos
    scene.tweens.add({ targets: sVitor, x: 290, alpha: 0.2, duration: 1100, ease: 'Sine.easeIn' });
    await this.wait(scene, 1300);

    patioGroup.clear(true, true);
    sVitor.destroy();
    sLima.destroy();
    sAlves.destroy();
    sAndrey.destroy();

    cam.startFollow(hero.sprite, true, 0.16, 0.16);
    await bars.close();
    this.isPlaying = false;
  }

  /**
   * Cutscene fluida de transição entre o fim do Capítulo 2 e o início do Capítulo 3 (Parte 1).
   */
  async playChapter2ToChapter3Transition(scene) {
    this.isPlaying = true;
    scene.setHudVisible?.(false);
    const bars = this.createLetterbox(scene);
    AudioSystem.playMusic(scene, 'calm');

    const bg = scene.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11200);
    scene.tweens.add({ targets: bg, fillAlpha: 1, duration: 600 });
    await this.wait(scene, 650);

    const light = scene.add.circle(centerX(), 108, 22, PALETTE.BRIGHT_GOLD, 0.28).setScrollFactor(0).setDepth(11205);
    const alvesSpr = scene.add.sprite(centerX() - 60, 118, 'npc_marcelo_alves', 8).setOrigin(0.5, 0.85).setScrollFactor(0).setDepth(11206);
    scene.tweens.add({ targets: alvesSpr, x: centerX(), duration: 1000, ease: 'Sine.easeOut' });
    await this.wait(scene, 1050);

    await DialogSystem.show(scene, TRANSICAO_CAP2_CAP3);

    light.destroy();
    alvesSpr.destroy();

    const t1 = UIBuilder.createText(scene, centerX(), 92, 'CAPÍTULO 3 — PARTE 1', {
      size: 16,
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11220,
    });
    const t2 = UIBuilder.createText(scene, centerX(), 118, 'A FÉ DO SEMINARISTA', {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: 11220,
    });
    AudioSystem.playConfirm(scene);
    await this.wait(scene, 1900);

    // Fade suave do cartão para preto sólido antes da troca de cena (sem corte brusco)
    scene.tweens.add({
      targets: [t1.main, t1.shadow, t2.main, t2.shadow].filter(Boolean),
      alpha: 0,
      duration: 500,
    });
    await this.wait(scene, 550);

    t1.destroy();
    t2.destroy();
    this.isPlaying = false;
  }
}

export const Cap2CutsceneSystem = new Cap2CutsceneSystemClass();

wrapCutscenes(Cap2CutsceneSystem, ['playCorridorOpeningCutscene', 'playSala04PactCutscene', 'playMemorySacrificeCutscene', 'playGuardiaoIntroCutscene', 'playPactoSupremoFinisher', 'playCena5EndingCutscene', 'playChapter2ToChapter3Transition']);
