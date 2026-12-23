/**
 * CutsceneSystem: Motor cinematográfico 16-bit SNES do Episódio 1 ("O Último Dia no Sesc" — PDF v2.4).
 * Remodelado no mesmo padrão 2x supersampled dos cenários (Ep1CutsceneArt) com Y-sorting correto
 * (computeEntityDepth), proteção try/finally e encenação completa das 23 cenas:
 * - Cenas 01 & 02: Dimensão do Vigia + Estacionamento (ônibus azul 2x + caderno com 6 pontas faiscando)
 * - Cena 09: Grande Escadaria (7 amigos reunidos, Boleto, O Vigia congela o tempo)
 * - Cena 10: O Céu se Parte (obsidiana-roxo, trovão reverso, folhas sobem, O Arquiteto desce O Fragmento)
 * - Cena 12: Lipe, o Mago (vórtice roxo, TOC! no tempo, choque elétrico nos óculos de Acerola)
 * - Cena 13: Subsolo / Vestiário (integrado à mesa de ping-pong real do cenário remodelado)
 * - Cena 14: Armário / Almoxarifado (encenação completa dos 7 amigos equipando os 5 upgrades)
 * - Cena 15: Corredor — O Vigia translúcido e Acerola atravessando-o sem vê-lo nem ouvi-lo
 * - Cena 16: Chegada de Medeiros (pilar de luz, coroa neon de 6 pontas flutuando + formação de Soldados do Vazio)
 * - Cena 19: Acrelândia, Praça do Caos (todos os 7 amigos, cinzas/brasas, close 2x no caderno rasurado)
 * - Cenas 20–23: 4 Pós-Créditos 2x (Arquiteto wireframe, Lipe/Frasco, Beco Chuvoso/Boleto, 3º Degrau/Caneta)
 */

import { letterbox, wrapCutscenes } from './Cinema.js';
import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { computeEntityDepth } from '../rendering/RenderLayers.js';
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
import { Ep1CutsceneArt, CUTSCENE_ART_KEYS } from './Ep1CutsceneArt.js';
import { AUX_KEYS, ensureSharedAuxTextures } from './SescArtKit.js';

const DEPTH_FULL_BG = 10940;   // Abaixo do letterbox (11000) para manter as barras de cinema visíveis
const DEPTH_FULL_MID = 10955;
const DEPTH_FULL_FX = 10970;
const DEPTH_CARD = 11200;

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
        sprite.setDepth(computeEntityDepth(targetY));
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
        onUpdate: () => sprite.setDepth(computeEntityDepth(sprite.y)),
        onComplete: () => {
          if (scene.anims.exists(idleAnim)) sprite.play(idleAnim, true);
          resolve();
        },
      });
    });
  }

  drawCosmicSilverEye(scene, cx, cy, depth = DEPTH_FULL_FX) {
    const gfx = scene.add.graphics().setScrollFactor(0).setDepth(depth);
    gfx.fillStyle(0xdbeeff, 0.14);
    gfx.fillEllipse(cx, cy, 98, 42);
    gfx.lineStyle(2, 0xe8f4ff, 0.95);
    gfx.strokeEllipse(cx, cy, 66, 26);
    gfx.fillStyle(0x75c4f0, 0.88);
    gfx.fillCircle(cx, cy, 11);
    gfx.fillStyle(0xffffff, 1);
    gfx.fillCircle(cx, cy, 5);
    return gfx;
  }

  spawnArtBackdrop(scene, artKey, depth = DEPTH_FULL_BG, { kenBurns = true } = {}) {
    Ep1CutsceneArt.ensure(scene, artKey);
    const img = scene.add
      .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, artKey)
      .setOrigin(0.5, 0.5)
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
      .setScrollFactor(0)
      .setDepth(depth);
    if (kenBurns) {
      scene.tweens.add({
        targets: img,
        scaleX: img.scaleX * 1.045,
        scaleY: img.scaleY * 1.045,
        duration: 9500,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1,
      });
    }
    return img;
  }

  drawFloatingNeonCrown(scene, x, y, depth) {
    const g = scene.add.graphics().setDepth(depth);
    g.lineStyle(3.5, 0x38bdf8, 0.45);
    const trace = () => {
      g.beginPath();
      g.moveTo(-14, 4);
      g.lineTo(-12, -8);
      g.lineTo(-6, -1);
      g.lineTo(0, -11);
      g.lineTo(6, -1);
      g.lineTo(12, -8);
      g.lineTo(14, 4);
      g.closePath();
      g.strokePath();
    };
    trace();
    g.lineStyle(1.4, 0xe0f2fe, 0.98);
    trace();
    g.setPosition(x, y);
    scene.tweens.add({ targets: g, y: y - 4, yoyo: true, repeat: -1, duration: 680, ease: 'Sine.easeInOut' });
    return g;
  }

  // ===========================================================================
  // CENAS 01 & 02 — DIMENSÃO DO VIGIA + ESTACIONAMENTO (ÔNIBUS 2x & CADERNO)
  // ===========================================================================
  async playPrologueComicIntro(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    ensureSharedAuxTextures(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    scene.setHudVisible?.(false);

    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      AudioSystem.playMusic(scene, 'title');

      const bg = track(scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 1)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH_FULL_BG));

      // Silêncio inicial tenso + Olho prateado de O Vigia (só para o jogador)
      await this.wait(scene, 950);
      const eye = track(this.drawCosmicSilverEye(scene, centerX(), 76, DEPTH_FULL_FX));
      eye.setScale(1, 0.05);
      scene.tweens.add({ targets: eye, scaleY: 1, duration: 750, ease: 'Sine.easeOut' });
      await this.wait(scene, 820);

      await DialogSystem.show(scene, CENA01_VIGIA_ABERTURA);

      // Corte seco: som de freio/suspensão do ônibus azul desbotado!
      eye.destroy();
      AudioSystem.playHeavy(scene);
      scene.cameras.main.shake(220, 0.01);
      scene.cameras.main.flash(180, 255, 220, 160);

      // Ilustração 2x do Estacionamento (ônibus azul + caderno com coroa de 6 pontas)
      const art = track(this.spawnArtBackdrop(scene, CUTSCENE_ART_KEYS.ESTACIONAMENTO, DEPTH_FULL_MID));
      // Faíscas ciano saindo do vão da 7ª ponta do caderno!
      const sparks = track(scene.add.particles(GAME_WIDTH * 0.72 + 44, 108, AUX_KEYS.SPARK, {
        lifespan: { min: 450, max: 900 },
        speed: { min: 8, max: 26 },
        angle: { min: 210, max: 330 },
        scale: { start: 1.1, end: 0 },
        alpha: { start: 0.95, end: 0 },
        frequency: 240,
        blendMode: 'ADD',
        tint: 0x5ce1e6,
      }).setScrollFactor(0).setDepth(DEPTH_FULL_FX));

      await DialogSystem.show(scene, CENA02_ESTACIONAMENTO);
      sparks.destroy();
      art.destroy();

      // Cartão oficial do Episódio 1
      AudioSystem.playPage(scene);
      const epSub = track(UIBuilder.createText(scene, centerX(), 90, 'GUERRA CIVIL DO MULTIVERSO — EPISÓDIO 1', {
        color: PALETTE.CYAN, originX: 0.5, depth: DEPTH_CARD,
      }));
      const epTitle = track(UIBuilder.createText(scene, centerX(), 110, 'O ÚLTIMO DIA NO SESC', {
        size: 16, color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: DEPTH_CARD,
      }));
      await this.wait(scene, 1650);
      epSub.destroy();
      epTitle.destroy();

      await new Promise((res) => {
        scene.tweens.add({ targets: bg, alpha: 0, duration: 380, onComplete: () => { bg.destroy(); res(); } });
      });
    } finally {
      cleanup.forEach((o) => { if (o?.active !== false) o.destroy?.(); });
      scene.setHudVisible?.(true);
      hero?.setCutsceneLock?.(false);
      if (hero?.sprite) scene.cameras.main.startFollow(hero.sprite, true, 0.16, 0.16);
      this.isPlaying = false;
    }
  }

  // ===========================================================================
  // CENA 09 — GRANDE ESCADARIA: TURMA REUNIDA + BOLETO + VIGIA CONGELA TEMPO
  // ===========================================================================
  async playEscadariaReuniaoCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cam = scene.cameras.main;

    const cx = 272;
    const cy = 224;
    const hiddenVisuals = [];
    const hideObj = (obj) => {
      if (obj && obj.visible) {
        hiddenVisuals.push(obj);
        obj.setVisible(false);
      }
    };
    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      AudioSystem.playMusic(scene, 'calm');
      (scene.npcs || []).forEach((n) => { hideObj(n.sprite); hideObj(n.badge); hideObj(n.shadow); });
      (scene.allies || []).forEach((a) => { hideObj(a.sprite); hideObj(a.shadow); });

      cam.stopFollow();
      await this.moveActor(scene, hero.sprite, cx, cy + 20, 95, 'marcelo_lima');
      hero.setDirection('up');
      hero.playAction('idle');
      cam.pan(cx, cy, 420, 'Sine.easeInOut');

      const sunsetVeil = track(scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xf5842c, 0.14)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(10450));

      // Exatamente os 7 amigos reunidos na Praça Central (com computeEntityDepth!)
      const mateSpecs = [
        [-56, 6, 'hero_mv'],
        [-34, -2, 'hero_jason'],
        [-14, -8, 'hero_acerola'],
        [16, -8, 'hero_andrey'],
        [36, -2, 'hero_alves'],
        [56, 6, 'hero_marya'],
      ];
      mateSpecs.forEach(([dx, dy, key]) => {
        track(scene.add.sprite(cx + dx, cy + dy, key, 0)
          .setOrigin(0.5, 0.85)
          .setDepth(computeEntityDepth(cy + dy)));
      });

      // Boleto passa empurrando o carrinho de lixo
      const boleto = track(scene.add.sprite(cx - 110, cy + 32, 'npc_boleto', 0)
        .setOrigin(0.5, 0.85)
        .setDepth(computeEntityDepth(cy + 32)));
      await this.moveActor(scene, boleto, cx - 18, cy + 32, 70, 'npc_boleto');

      await DialogSystem.show(scene, CENA09_ESCADARIA_PARTE1);
      await this.moveActor(scene, boleto, cx + 128, cy + 32, 75, 'npc_boleto');
      boleto.destroy();

      await DialogSystem.show(scene, CENA09_ESCADARIA_PLANOS);

      // O Vigia congela o tempo momentaneamente (só para o jogador) + olho cósmico sutil
      const freezeTint = track(scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xa8d5ff, 0.22)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(10460));
      const freezeEye = track(this.drawCosmicSilverEye(scene, centerX(), 52, 10470));
      freezeEye.setAlpha(0.65);
      AudioSystem.playSave(scene);
      await DialogSystem.show(scene, CENA09_VIGIA_FREEZE);

      freezeEye.destroy();
      freezeTint.destroy();
      sunsetVeil.destroy();
    } finally {
      cleanup.forEach((o) => { if (o?.active !== false) o.destroy?.(); });
      hiddenVisuals.forEach((obj) => { if (obj?.active) obj.setVisible(true); });
      if (hero?.sprite) cam.startFollow(hero.sprite, true, 0.16, 0.16);
      hero?.setCutsceneLock?.(false);
      this.isPlaying = false;
    }
  }

  // ===========================================================================
  // CENA 10 — O CÉU SE PARTE (O ARQUITETO & QUEDA DO FRAGMENTO)
  // ===========================================================================
  async playSkySplitsAndChapter1Start(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cam = scene.cameras.main;

    const cx = 272;
    const cy = 224;
    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      cam.stopFollow();
      cam.pan(cx, cy, 380, 'Sine.easeInOut');

      AudioSystem.playMirrorBreak(scene);
      AudioSystem.playMusic(scene, 'architect');
      cam.flash(360, 210, 120, 255);
      cam.shake(620, 0.02);

      track(scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x16072b, 0.54)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(10500));

      // Relâmpago vertical rasgando o céu
      const boltGfx = track(scene.add.graphics().setDepth(10545));
      boltGfx.lineStyle(5, PALETTE.NEON_VIOLET, 0.78);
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

      // Folhas e pedras subindo contra a gravidade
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

      const riftOuter = track(scene.add.ellipse(cx, cy - 46, 10, 74, PALETTE.NEON_VIOLET, 0.45).setDepth(10548));
      const rift = track(scene.add.rectangle(cx, cy - 46, 4, 68, 0xffffff, 0.95).setDepth(10550));
      scene.tweens.add({ targets: riftOuter, scaleX: 5.5, duration: 420, ease: 'Back.easeOut' });
      scene.tweens.add({ targets: rift, width: 26, duration: 380 });

      const arquitetoAura = track(scene.add.circle(cx, cy - 46, 26, PALETTE.NEON_VIOLET, 0.32).setDepth(10595));
      scene.tweens.add({ targets: arquitetoAura, scale: 1.4, alpha: 0.14, yoyo: true, repeat: -1, duration: 460 });

      const arquiteto = track(scene.add.sprite(cx, cy - 50, 'arquiteto_vision', 0).setDepth(10600).setAlpha(0));
      if (scene.anims.exists('arquiteto_vision_idle')) arquiteto.play('arquiteto_vision_idle');
      scene.tweens.add({ targets: arquiteto, alpha: 1, duration: 480 });
      await this.wait(scene, 560);

      // O Arquiteto arremessa O Fragmento de concreto e vergalhões com queda violenta!
      const bossDrop = track(scene.add.sprite(cx, cy - 108, 'boss_fragmento', 0).setDepth(10605).setScale(1.15));
      if (scene.anims.exists('boss_fragmento_idle')) bossDrop.play('boss_fragmento_idle');
      scene.tweens.add({ targets: bossDrop, y: cy - 14, duration: 360, ease: 'Cubic.easeIn' });
      await this.wait(scene, 360);

      AudioSystem.playExplosion(scene);
      cam.shake(460, 0.022);
      cam.flash(220, 255, 190, 120);
      scene.stampArenaDamage?.(cx, cy - 4, 'slam');

      const shock = scene.add.circle(cx, cy - 6, 12, PALETTE.NEON_VIOLET, 0).setDepth(10602);
      shock.setStrokeStyle(3, 0xe879f9, 0.95);
      scene.tweens.add({ targets: shock, scale: 6.5, alpha: 0, duration: 520, onComplete: () => shock.destroy() });

      await DialogSystem.show(scene, CENA10_CEU_SE_PARTE);

      AudioSystem.playExplosion(scene);
      cam.shake(380, 0.018);

      const card = track(UIBuilder.drawPanel(scene, centerX() - 126, 82, 252, 54, {
        borderColor: PALETTE.NEON_VIOLET, depth: DEPTH_CARD,
      }));
      const c1 = track(UIBuilder.createText(scene, centerX(), 94, 'CAPÍTULO 2', {
        color: PALETTE.CYAN, originX: 0.5, depth: DEPTH_CARD + 2,
      }));
      const c2 = track(UIBuilder.createText(scene, centerX(), 112, 'O FIM DO SEMESTRE', {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: DEPTH_CARD + 2,
      }));
      await this.wait(scene, 1450);
      card.destroy();
      c1.destroy();
      c2.destroy();
    } finally {
      cleanup.forEach((o) => { if (o?.active !== false) o.destroy?.(); });
      hero?.setCutsceneLock?.(false);
      if (hero?.sprite) cam.startFollow(hero.sprite, true, 0.16, 0.16);
      this.isPlaying = false;
    }
  }

  // ===========================================================================
  // CENA 12 — LIPE, O MAGO (VÓRTICE ROXO, TOC! & CHOQUE NOS ÓCULOS DO ACEROLA)
  // ===========================================================================
  async playLipeEntranceCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    ensureSharedAuxTextures(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cam = scene.cameras.main;
    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      const px = hero.sprite.x;
      const py = hero.sprite.y;

      track(scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2a0f4d, 0.34)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(10500));
      const vortex = track(scene.add.circle(px, py - 34, 24, PALETTE.NEON_VIOLET, 0.55).setDepth(computeEntityDepth(py - 36)));
      vortex.setStrokeStyle(2, 0xe879f9, 0.95);
      scene.tweens.add({ targets: vortex, scale: 1.35, alpha: 0.25, yoyo: true, repeat: -1, duration: 360 });

      AudioSystem.playPact(scene);
      AudioSystem.playMusic(scene, 'corrupted');
      cam.flash(220, 195, 110, 255);

      track(scene.add.sprite(px, py - 32, 'npc_lipe', 0).setOrigin(0.5, 0.85).setDepth(computeEntityDepth(py - 32)));
      const acerola = track(scene.add.sprite(px - 34, py + 4, 'hero_acerola', 0).setOrigin(0.5, 0.85).setDepth(computeEntityDepth(py + 4)));
      track(scene.add.sprite(px + 34, py + 4, 'hero_marya', 0).setOrigin(0.5, 0.85).setDepth(computeEntityDepth(py + 4)));

      // TOC! do cajado chamuscado + onda de choque & faísca elétrica nos óculos do Acerola
      await this.wait(scene, 420);
      AudioSystem.playHeavy(scene);
      cam.shake(160, 0.008);
      const ring = scene.add.circle(px, py - 24, 10, 0xc084fc, 0).setDepth(computeEntityDepth(py + 10));
      ring.setStrokeStyle(2, 0xe879f9, 0.9);
      scene.tweens.add({ targets: ring, scale: 4.5, alpha: 0, duration: 420, onComplete: () => ring.destroy() });

      const glassSpark = scene.add.particles(acerola.x, acerola.y - 16, AUX_KEYS.SPARK, {
        lifespan: 340,
        speed: { min: 18, max: 48 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.2, end: 0 },
        blendMode: 'ADD',
        tint: 0x38bdf8,
        emitting: false,
      }).setDepth(computeEntityDepth(py + 20));
      glassSpark.explode(10);
      scene.time.delayedCall(450, () => glassSpark.destroy());

      await DialogSystem.show(scene, CENA12_LIPE_MAGO);

      AudioSystem.playPact(scene);
      cam.flash(200, 180, 90, 255);
    } finally {
      cleanup.forEach((o) => { if (o?.active !== false) o.destroy?.(); });
      hero?.setCutsceneLock?.(false);
      this.isPlaying = false;
    }
  }

  // ===========================================================================
  // CENA 13 — SUBSOLO / VESTIÁRIO (INTEGRADA À MESA REAL DO CENÁRIO)
  // ===========================================================================
  async playSubsoloPingPongCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      // Usa a mesa de ping-pong real do Vestiário remodelado (centro em x=144, y=107) — sem duplicar!
      const cx = 144;
      const cy = 108;
      // Foco de luz sobre a mesa durante a estratégia da 7ª ponta
      track(scene.add.ellipse(cx, cy, 118, 66, 0xfff4c4, 0.14).setDepth(computeEntityDepth(cy - 40)));

      const mateSpecs = [
        [-40, -2, 'hero_mv'],
        [40, -2, 'hero_andrey'],
        [-24, 24, 'hero_jason'],
        [24, 24, 'hero_marya'],
        [0, -24, 'hero_alves'],
      ];
      mateSpecs.forEach(([dx, dy, key]) => {
        track(scene.add.sprite(cx + dx, cy + dy, key, 0)
          .setOrigin(0.5, 0.85)
          .setDepth(computeEntityDepth(cy + dy)));
      });

      await DialogSystem.show(scene, CENA13_SUBSOLO_PINGPONG);
    } finally {
      cleanup.forEach((o) => { if (o?.active !== false) o.destroy?.(); });
      hero?.setCutsceneLock?.(false);
      this.isPlaying = false;
    }
  }

  // ===========================================================================
  // CENA 14 — ARMÁRIO / ALMOXARIFADO (ENCENAÇÃO DOS 5 UPGRADES + MV 3 MUNIÇÕES)
  // ===========================================================================
  async playArmarioUpgradesCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    ensureSharedAuxTextures(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      const cx = 160;
      const cy = 112;
      const crew = [
        { x: cx - 56, y: cy + 8, key: 'hero_jason', col: 0x4ade80 },
        { x: cx - 28, y: cy - 6, key: 'hero_acerola', col: 0xfb923c },
        { x: cx + 28, y: cy - 6, key: 'hero_andrey', col: 0x38bdf8 },
        { x: cx + 56, y: cy + 8, key: 'hero_marya', col: 0x67e8f9 },
        { x: cx, y: cy + 28, key: 'hero_mv', col: 0xc084fc },
      ];
      crew.forEach((c) => {
        track(scene.add.sprite(c.x, c.y, c.key, 0).setOrigin(0.5, 0.85).setDepth(computeEntityDepth(c.y)));
      });

      AudioSystem.playSave(scene);
      scene.cameras.main.flash(200, 255, 220, 100);
      await DialogSystem.show(scene, CENA14_ARMARIO_UPGRADES);

      // Brilho individual de equipamento em cada amigo!
      for (const c of crew) {
        const p = scene.add.particles(c.x, c.y - 10, AUX_KEYS.SPARK, {
          lifespan: 420,
          speed: { min: 16, max: 52 },
          angle: { min: 0, max: 360 },
          scale: { start: 1.2, end: 0 },
          blendMode: 'ADD',
          tint: c.col,
          emitting: false,
        }).setDepth(computeEntityDepth(c.y + 30));
        p.explode(10);
        scene.time.delayedCall(500, () => p.destroy());
        AudioSystem.playConfirm(scene);
        await this.wait(scene, 140);
      }

      const card = track(UIBuilder.drawPanel(scene, centerX() - 146, 66, 292, 86, {
        borderColor: PALETTE.BRIGHT_GOLD, depth: DEPTH_CARD,
      }));
      const t1 = track(UIBuilder.createText(scene, centerX(), 76, 'EQUIPAMENTOS DO ARMÁRIO EQUIPADOS!', {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: DEPTH_CARD + 2,
      }));
      const t2 = track(UIBuilder.createText(
        scene,
        centerX(),
        94,
        'Jason: Luvas Chumbo | Acerola: +40% Armadura\nAndrey: Martelo Juiz | Marya: Chicote Alta Tensão\nMv: Caixa de Latão (3 Munições)',
        { color: PALETTE.CYAN, originX: 0.5, depth: DEPTH_CARD + 2 }
      ));
      await this.wait(scene, 2200);
      card.destroy();
      t1.destroy();
      t2.destroy();
    } finally {
      cleanup.forEach((o) => { if (o?.active !== false) o.destroy?.(); });
      hero?.setCutsceneLock?.(false);
      this.isPlaying = false;
    }
  }

  // ===========================================================================
  // CENA 15 — CORREDOR: O VIGIA TRANSLÚCIDO & ACEROLA (NÃO VÊ NEM OUVE O VIGIA)
  // ===========================================================================
  async playCorredorVigiaCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      AudioSystem.playMusic(scene, 'mystery');
      // Clampa posição dentro da área aberta do corredor para Acerola nunca atravessar parede
      const cx = Phaser.Math.Clamp(hero.sprite.x, 118, 340);
      const cy = Phaser.Math.Clamp(hero.sprite.y, 108, 178);

      const vigiaAura = track(scene.add.circle(cx, cy - 22, 18, 0xdbeeff, 0.16).setDepth(computeEntityDepth(cy - 20)));
      scene.tweens.add({ targets: vigiaAura, scale: 1.25, alpha: 0.06, yoyo: true, repeat: -1, duration: 900 });

      const vigiaGhost = track(scene.add.sprite(cx, cy - 18, 'hero_vigia', 0)
        .setOrigin(0.5, 0.85).setAlpha(0.48).setTint(0xdbeeff).setDepth(computeEntityDepth(cy - 18)));
      scene.tweens.add({ targets: vigiaGhost, y: cy - 23, yoyo: true, repeat: -1, duration: 900 });

      const acerola = track(scene.add.sprite(cx - 56, cy - 14, 'hero_acerola', 0)
        .setOrigin(0.5, 0.85).setDepth(computeEntityDepth(cy - 14)));
      await this.moveActor(scene, acerola, cx + 10, cy - 14, 72, 'hero_acerola');

      await DialogSystem.show(scene, CENA15_CORREDOR_VIGIA);
    } finally {
      cleanup.forEach((o) => { if (o?.active !== false) o.destroy?.(); });
      hero?.setCutsceneLock?.(false);
      this.isPlaying = false;
    }
  }

  // ===========================================================================
  // CENA 16 — PÁTIO CENTRAL: CHEGADA DE MEDEIROS (COROA NEON & SOLDADOS DO VAZIO)
  // ===========================================================================
  async playMedeirosArrivalCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    const cam = scene.cameras.main;
    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      const cx = 272;
      const cy = 186;
      cam.stopFollow();
      cam.pan(cx, cy, 420, 'Sine.easeInOut');
      AudioSystem.playMusic(scene, 'boss');

      track(scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xdbeeff, 0.14)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(10450));

      // Pilar de luz branco-ciano na descida de Medeiros
      const beam = track(scene.add.rectangle(cx, cy - 40, 38, 220, 0xe0f2fe, 0.65).setDepth(computeEntityDepth(cy + 20)));
      cam.flash(260, 220, 245, 255);
      AudioSystem.playMirrorBreak(scene);
      scene.tweens.add({ targets: beam, alpha: 0, scaleX: 2.2, duration: 540 });

      const medeiros = track(scene.add.sprite(cx, cy - 64, 'boss_medeiros', 0)
        .setOrigin(0.5, 0.85).setScale(1.25).setDepth(computeEntityDepth(cy)));
      scene.tweens.add({ targets: medeiros, y: cy - 10, duration: 420, ease: 'Cubic.easeOut' });
      await this.wait(scene, 420);
      cam.shake(180, 0.01);

      // Coroa neon de 6 pontas flutuando sobre a cabeça de Medeiros!
      track(this.drawFloatingNeonCrown(scene, cx, cy - 42, computeEntityDepth(cy + 8)));

      // Formação de 6 Soldados do Vazio cercando o pátio
      const guardPos = [
        [-74, -4], [-48, 12], [-96, 18],
        [74, -4], [48, 12], [96, 18],
      ];
      guardPos.forEach(([dx, dy], idx) => {
        const g = track(scene.add.sprite(cx + dx, cy + dy, 'enemy_soldado_vazio', 0)
          .setOrigin(0.5, 0.85).setAlpha(0).setDepth(computeEntityDepth(cy + dy)));
        scene.tweens.add({ targets: g, alpha: 1, duration: 260, delay: idx * 55 });
      });
      await this.wait(scene, 420);

      await DialogSystem.show(scene, CENA16_MEDEIROS_CHEGADA);
    } finally {
      cleanup.forEach((o) => { if (o?.active !== false) o.destroy?.(); });
      if (hero?.sprite) cam.startFollow(hero.sprite, true, 0.16, 0.16);
      hero?.setCutsceneLock?.(false);
      this.isPlaying = false;
    }
  }

  // ===========================================================================
  // CENA 19 — ACRELÂNDIA, PRAÇA DO CAOS (7 AMIGOS + CLOSE 2x NO CADERNO)
  // ===========================================================================
  async playChapter1EndingCutscene(scene, hero) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    hero?.setCutsceneLock?.(true);
    scene.setHudVisible?.(false);
    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      AudioSystem.playMusic(scene, 'epilogue');
      track(this.spawnArtBackdrop(scene, CUTSCENE_ART_KEYS.PRACA_CAOS, DEPTH_FULL_BG));

      // Cinzas e brasas animadas
      for (let e = 0; e < 26; e += 1) {
        const isEmber = e % 3 === 0;
        const p = track(scene.add.rectangle(
          (e * 37) % GAME_WIDTH,
          (e * 19) % 150,
          isEmber ? 2 : 3,
          2,
          isEmber ? 0xff6b35 : 0xcbd5e1,
          isEmber ? 0.85 : 0.55
        ).setScrollFactor(0).setDepth(DEPTH_FULL_FX));
        scene.tweens.add({
          targets: p,
          y: p.y + 42,
          x: p.x - 14,
          alpha: 0.1,
          duration: 1500 + (e % 4) * 350,
          repeat: -1,
        });
      }

      // Todos os 7 amigos sobreviventes na Praça do Caos!
      const sevenKeys = ['hero_acerola', 'hero_jason', 'hero_mv', 'marcelo_lima', 'hero_marya', 'hero_andrey', 'hero_alves'];
      sevenKeys.forEach((key, idx) => {
        track(scene.add.sprite(centerX() - 108 + idx * 36, 134 + (idx % 2) * 3, key, 0)
          .setOrigin(0.5, 0.85).setScrollFactor(0).setDepth(DEPTH_FULL_MID + idx));
      });

      await DialogSystem.show(scene, CENA19_PRACA_DO_CAOS.slice(0, 4));

      // Close 2x no caderno aberto: 7 silhuetas na estrada vermelha — 3ª violentamente apagada!
      const pageImg = track(this.spawnArtBackdrop(scene, CUTSCENE_ART_KEYS.CADERNO_APAGADO, DEPTH_FULL_FX + 2));
      pageImg.setAlpha(0);
      scene.tweens.add({ targets: pageImg, alpha: 1, duration: 360 });
      const erasePulse = track(scene.add.circle(centerX() - 26, 112, 16, PALETTE.BRIGHT_RED, 0.28)
        .setScrollFactor(0).setDepth(DEPTH_FULL_FX + 4));
      scene.tweens.add({ targets: erasePulse, scale: 1.45, alpha: 0.05, yoyo: true, repeat: -1, duration: 540 });

      await DialogSystem.show(scene, CENA19_PRACA_DO_CAOS.slice(4));
    } finally {
      cleanup.forEach((o) => {
        if (o) {
          scene.tweens?.killTweensOf?.(o);
          if (o.active !== false) o.destroy?.();
        }
      });
      hero?.setCutsceneLock?.(false);
      this.isPlaying = false;
    }
  }

  // ===========================================================================
  // PÓS-CRÉDITOS OFICIAIS — CENAS 20, 21, 22 E 23 (ILUSTRAÇÕES 2x)
  // ===========================================================================
  async playPostCreditsArchitectCutscene(scene) {
    Ep1SpriteGenerator.ensureAll(scene);
    this.isPlaying = true;
    scene.setHudVisible?.(false);
    const cleanup = [];
    const track = (o) => { if (o) cleanup.push(o); return o; };

    try {
      AudioSystem.stopMusic();

      const blackScreen = track(scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 1)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH_FULL_BG - 5));

      const credTxt = track(UIBuilder.createText(scene, centerX(), 110, 'PÓS-CRÉDITOS — GUERRA CIVIL DO MULTIVERSO', {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: DEPTH_CARD,
      }));
      await this.wait(scene, 1300);
      credTxt.destroy();

      AudioSystem.playMusic(scene, 'mystery');

      // CENA 20 — O ARQUITETO (Wireframe 3D Verde + Holograma do Sesc)
      const wireBg = track(this.spawnArtBackdrop(scene, CUTSCENE_ART_KEYS.ARQUITETO_WIRE, DEPTH_FULL_BG));
      const arquiteto = track(scene.add.sprite(centerX(), 90, 'arquiteto_vision', 0)
        .setScale(1.7).setScrollFactor(0).setDepth(DEPTH_FULL_MID));
      if (scene.anims.exists('arquiteto_vision_idle')) arquiteto.play('arquiteto_vision_idle');

      await DialogSystem.show(scene, CENA20_POS_ARQUITETO);
      AudioSystem.playMirrorBreak(scene);
      wireBg.destroy();
      arquiteto.destroy();

      // CENA 21 — LIPE, O MAGO (Vórtice Roxo + Frasco com Terra Vermelha)
      const lipeBg = track(this.spawnArtBackdrop(scene, CUTSCENE_ART_KEYS.LIPE_VORTEX, DEPTH_FULL_BG));
      const lipeSpr = track(scene.add.sprite(centerX() - 16, 98, 'npc_lipe', 0)
        .setScale(2.1).setScrollFactor(0).setDepth(DEPTH_FULL_MID));
      await DialogSystem.show(scene, CENA21_POS_LIPE);
      lipeBg.destroy();
      lipeSpr.destroy();

      // CENA 22 — BECO CHUVOSO: BOLETO COM A 7ª PONTA DA COROA (NEON ROXO)
      const alleyBg = track(this.spawnArtBackdrop(scene, CUTSCENE_ART_KEYS.BECO_BOLETO, DEPTH_FULL_BG));
      const rainDrops = [];
      for (let r = 0; r < 28; r += 1) {
        const rx = (r * 23) % GAME_WIDTH;
        const ry = (r * 17) % 140;
        const drop = track(scene.add.rectangle(rx, ry, 1, 14, 0x7dd3fc, 0.55)
          .setAngle(20).setScrollFactor(0).setDepth(DEPTH_FULL_FX));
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

      const shardHalo = track(scene.add.circle(centerX() + 42, 84, 22, 0xa855f7, 0.35).setScrollFactor(0).setDepth(DEPTH_FULL_MID));
      const shardTri = track(scene.add.triangle(centerX() + 42, 84, 0, 28, 12, 0, 24, 28, 0xa855f7, 1)
        .setStrokeStyle(2, 0xf0abfc, 1).setScrollFactor(0).setDepth(DEPTH_FULL_MID + 2));
      scene.tweens.add({ targets: [shardHalo, shardTri], y: '-=6', yoyo: true, repeat: -1, duration: 680, ease: 'Sine.easeInOut' });
      scene.tweens.add({ targets: shardHalo, scale: 1.35, alpha: 0.15, yoyo: true, repeat: -1, duration: 680 });

      const boletoSpr = track(scene.add.sprite(centerX() - 8, 102, 'npc_boleto', 0)
        .setScale(2.1).setScrollFactor(0).setDepth(DEPTH_FULL_MID + 2));
      await DialogSystem.show(scene, CENA22_POS_BOLETO);
      rainDrops.forEach((d) => { scene.tweens.killTweensOf(d); d.destroy(); });
      shardHalo.destroy();
      shardTri.destroy();
      alleyBg.destroy();
      boletoSpr.destroy();

      // CENA 23 — 3º DEGRAU / LAJE DA PRAÇA CENTRAL + CANETA GASTA ROLANDO
      AudioSystem.stopMusic();
      const lajeBg = track(this.spawnArtBackdrop(scene, CUTSCENE_ART_KEYS.LAJE_VAZIO, DEPTH_FULL_BG));
      const pen = track(scene.add.rectangle(centerX() - 22, 91, 22, 3, PALETTE.CYAN, 1)
        .setScrollFactor(0).setDepth(DEPTH_FULL_FX));
      scene.tweens.add({ targets: pen, x: centerX() + 78, y: 128, angle: 45, alpha: 0, duration: 2600 });

      await DialogSystem.show(scene, CENA23_POS_ESCADARIA);
      lajeBg.destroy();
      pen.destroy();

      // Cartão Final Oficial do Episódio 1
      const endSub = track(UIBuilder.createText(scene, centerX(), 94, 'GUERRA CIVIL DO MULTIVERSO', {
        color: PALETTE.CYAN, originX: 0.5, depth: DEPTH_CARD,
      }));
      const endCard = track(UIBuilder.createText(scene, centerX(), 114, 'FIM DO EPISÓDIO 1', {
        size: 16, color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: DEPTH_CARD,
      }));
      await this.wait(scene, 2200);
      endSub.destroy();
      endCard.destroy();
      blackScreen.destroy();
    } finally {
      cleanup.forEach((o) => {
        if (o) {
          scene.tweens?.killTweensOf?.(o);
          if (o.active !== false) o.destroy?.();
        }
      });
      scene.setHudVisible?.(true);
      this.isPlaying = false;
    }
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
