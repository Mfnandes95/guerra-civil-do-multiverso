/**
 * Ep1SpriteGenerator: Gerador procedural de spritesheets e retratos 16-bit (SNES/GBA)
 * remodelados em alta qualidade pixel-art para todos os protagonistas, entidades cósmicas
 * e camadas de parallax do Episódio 1 e Episódio 2:
 *   1. Dz (Caderno & Espada/Escudo de Grafite)
 *   2. Acerola (Bandana, Manopla de Papelão Reforçado & Pedaço de Pau)
 *   3. Jason Krueger (Jaqueta Tech & Projetor de Hologramas Sólidos)
 *   4. Marya (Fones de Ouvido, Cabelo Longo & Chicote Elétrico Laminado)
 *   5. Seminarista Alves (Túnica Templária, Capa & Espada/Escudo da Cruz Dourada)
 *   6. Andrey (Óculos, Blazer Rúnico, Grimório & Pistola de Fogo)
 *   7. Mv (Sobretudo Violeta, Cabelo Estilizado, Grimório Oculto & Pistola Laser)
 *   8. O Vigia (Manto Cósmico Encapuzado, Olho Prateado & Fios do Tempo — NG+)
 *   9. Boleto (via PartyManager — Moletom Esportivo Verde & Poderes Elásticos)
 */

import { Character32BitRenderer } from './Character32BitRenderer.js';
import { Portrait32BitRenderer } from './Portrait32BitRenderer.js';
import { Enemy32BitRenderer } from './Enemy32BitRenderer.js';

export const EP1_PORTRAITS = {
  LIMA: 0,
  ACEROLA: 1,
  JASON: 2,
  MARYA: 3,
  ALVES: 4,
  ANDREY: 5,
  MV: 6,
  VIGIA: 7,
  ARQUITETO: 8,
  FRAGMENTO: 9,
  SISTEMA: 10,
  ALUNO: 11,
  LIPE: 12,
  BOLETO: 13,
  CLARICE: 14,
  MEDEIROS: 15,
};

const OUTLINE = '#151226';

const CHAR_VISUAL_PALETTES = {
  hero_lima: {
    isDragon: true,
    skin: '#8894ab',
    skinHi: '#b8c5dc',
    skinShade: '#5b667d',
    wingColor: '#66738c',
    wingMembrane: '#581c87',
    hair: '#66738c',
    hairHi: '#9aa7bf',
    hairStyle: 'dragon',
    eyeColor: '#38bdf8',
    shirt: '#9333ea',
    shirtHi: '#d946ef',
    shirtShade: '#581c87',
    shirtStripes: true,
    collar: '#e0f2fe',
    belt: '#1c243b',
    pants: '#28334d',
    pantsShade: '#192033',
    shoes: '#1e2436',
    shoeTrim: '#5ce1e6',
    accent: '#5ce1e6',
    weaponType: 'graphite_sword',
    personalityType: 'artist',
  },
  hero_acerola: {
    skin: '#e6ae84',
    skinHi: '#f7c9a6',
    skinShade: '#bd7f55',
    hair: '#211714',
    hairHi: '#4a352e',
    hairStyle: 'spiky',
    headband: '#ffbe3b',
    eyeColor: '#b83b14',
    shirt: '#e05626',
    shirtHi: '#ff7d4d',
    shirtShade: '#9c3211',
    collar: '#2b2422',
    belt: '#59361e',
    pants: '#323a47',
    pantsShade: '#1f2530',
    shoes: '#29221f',
    shoeTrim: '#f5a623',
    accent: '#f5a623',
    gauntletLeft: true,
    weaponType: 'cardboard_club',
    personalityType: 'artist',
  },
  hero_jason: {
    skin: '#f2c199',
    skinHi: '#ffdcbe',
    skinShade: '#cc936a',
    hair: '#4f311d',
    hairHi: '#7d5235',
    hairStyle: 'swept',
    eyeColor: '#1d9e58',
    shirt: '#25a85e',
    shirtHi: '#4fd688',
    shirtShade: '#156e3b',
    collar: '#f0f7ff',
    jacketStripe: '#e8f5ff',
    belt: '#1c283d',
    pants: '#23324d',
    pantsShade: '#162033',
    shoes: '#eef3fa',
    shoeTrim: '#25a85e',
    accent: '#5ce1e6',
    weaponType: 'hologram',
    personalityType: 'artist',
  },
  hero_marya: {
    skin: '#f7ceb4',
    skinHi: '#ffe5d4',
    skinShade: '#d49d7d',
    hair: '#1f1730',
    hairHi: '#48386e',
    hairStyle: 'long',
    headphones: '#5ce1e6',
    eyeColor: '#4be8ff',
    shirt: '#483070',
    shirtHi: '#6f4da8',
    shirtShade: '#281842',
    collar: '#66f0ff',
    belt: '#231936',
    pants: '#1d2236',
    pantsShade: '#111421',
    shoes: '#1a1b29',
    shoeTrim: '#66f0ff',
    accent: '#66f0ff',
    weaponType: 'electric_whip',
    personalityType: 'reader',
  },
  hero_alves: {
    skin: '#edb991',
    skinHi: '#ffd4b3',
    skinShade: '#c48b62',
    hair: '#261b14',
    hairHi: '#4d392b',
    hairStyle: 'short',
    eyeColor: '#c98a1c',
    shirt: '#f2f5fa',
    shirtHi: '#ffffff',
    shirtShade: '#c4ccde',
    collar: '#ffe14d',
    crossGold: '#ffd93d',
    cape: '#2d4b8e',
    belt: '#c9971c',
    pants: '#262d40',
    pantsShade: '#171c29',
    shoes: '#30231b',
    shoeTrim: '#ffe14d',
    accent: '#ffe14d',
    weaponType: 'templar_light',
    personalityType: 'athlete',
  },
  hero_andrey: {
    skin: '#f5ccb0',
    skinHi: '#ffe3cf',
    skinShade: '#cf9b7a',
    hair: '#3d281b',
    hairHi: '#694732',
    hairStyle: 'parted',
    glasses: '#8be9fd',
    eyeColor: '#2d6cdf',
    shirt: '#3258a8',
    shirtHi: '#537fd6',
    shirtShade: '#1d366e',
    collar: '#e8f1ff',
    tie: '#ff7847',
    belt: '#26201d',
    pants: '#2c3345',
    pantsShade: '#1b202e',
    shoes: '#2b221e',
    shoeTrim: '#75c4f0',
    accent: '#ff7847',
    weaponType: 'book_pistol',
    personalityType: 'ner',
  },
  hero_mv: {
    skin: '#f2c8ae',
    skinHi: '#ffe0cc',
    skinShade: '#c99779',
    hair: '#1a1324',
    hairHi: '#45335e',
    hairStyle: 'slick',
    eyeColor: '#c76bff',
    shirt: '#321b4a',
    shirtHi: '#543078',
    shirtShade: '#190c29',
    collar: '#d080ff',
    tie: '#ff3864',
    cape: '#241138',
    belt: '#522c75',
    pants: '#191729',
    pantsShade: '#0f0e1a',
    shoes: '#141221',
    shoeTrim: '#d080ff',
    accent: '#d080ff',
    weaponType: 'laser_grimoire',
    personalityType: 'ner',
  },
  hero_vigia: {
    skin: '#cad8f0',
    skinHi: '#e8f2ff',
    skinShade: '#8fa4c9',
    hair: '#e8f0ff',
    hairHi: '#ffffff',
    hooded: true,
    shirt: '#1d2b57',
    shirtHi: '#344c91',
    shirtShade: '#0e1630',
    collar: '#e8f4ff',
    cape: '#162247',
    pants: '#131b38',
    pantsShade: '#0b1024',
    shoes: '#dceaff',
    shoeTrim: '#75c4f0',
    accent: '#e8f4ff',
    weaponType: 'cosmic_threads',
    personalityType: 'reader',
  },
  npc_lipe: {
    skin: '#e0b08b',
    skinHi: '#f2c8a5',
    skinShade: '#b58460',
    hair: '#3d3942',
    hairHi: '#787382',
    hairStyle: 'messy',
    eyeColor: '#c76bff',
    shirt: '#2b2024',
    shirtHi: '#45343a',
    shirtShade: '#171114',
    collar: '#c76bff',
    cape: '#1f1521',
    belt: '#523426',
    pants: '#1c1821',
    pantsShade: '#100d14',
    shoes: '#241815',
    shoeTrim: '#a855f7',
    accent: '#c76bff',
    weaponType: 'staff',
    personalityType: 'reader',
  },
  npc_boleto: {
    skin: '#d9a47c',
    skinHi: '#edb891',
    skinShade: '#ab7854',
    hair: '#6e737d',
    hairHi: '#a3a8b3',
    hairStyle: 'swept',
    eyeColor: '#3b4a5e',
    shirt: '#3b577a',
    shirtHi: '#5478a3',
    shirtShade: '#253952',
    collar: '#d4dce6',
    belt: '#2b221e',
    pants: '#28313d',
    pantsShade: '#181e26',
    shoes: '#2b2623',
    shoeTrim: '#eab308',
    accent: '#eab308',
    weaponType: 'broom',
    personalityType: 'athlete',
  },
  npc_clarice: {
    skin: '#ebc0a4',
    skinHi: '#fae0ce',
    skinShade: '#c29274',
    hair: '#b8bec9',
    hairHi: '#e4e8f0',
    hairStyle: 'long',
    eyeColor: '#2c3d59',
    shirt: '#6e324a',
    shirtHi: '#964968',
    shirtShade: '#4a1e30',
    collar: '#f2e8dc',
    belt: '#2e1c24',
    pants: '#2b2433',
    pantsShade: '#1a1521',
    shoes: '#261e21',
    shoeTrim: '#f2e8dc',
    accent: '#f5a623',
    weaponType: 'stamp',
    personalityType: 'reader',
  },
  boss_medeiros: {
    skin: '#f0c7ab',
    skinHi: '#ffe0cc',
    skinShade: '#c49678',
    hair: '#1f232e',
    hairHi: '#4a5266',
    hairStyle: 'slick',
    eyeColor: '#5ce1e6',
    shirt: '#f2f5fa',
    shirtHi: '#ffffff',
    shirtShade: '#cad3e3',
    collar: '#5ce1e6',
    tie: '#1e3a8a',
    belt: '#b0bac9',
    pants: '#e6ecf5',
    pantsShade: '#b8c3d6',
    shoes: '#dbe7f5',
    shoeTrim: '#5ce1e6',
    accent: '#5ce1e6',
    weaponType: 'energy_baton',
    personalityType: 'ner',
  },
  enemy_soldado_vazio: {
    skin: '#0e0f17',
    skinHi: '#1c1f2e',
    skinShade: '#06070c',
    hair: '#0a0b12',
    hairHi: '#1a1d2b',
    hooded: true,
    eyeColor: '#ff3864',
    shirt: '#171926',
    shirtHi: '#2a2f45',
    shirtShade: '#0c0d14',
    collar: '#7c3aed',
    belt: '#3b1d6e',
    pants: '#131521',
    pantsShade: '#090a12',
    shoes: '#11121c',
    shoeTrim: '#a855f7',
    accent: '#a855f7',
    weaponType: 'void_rifle',
    personalityType: 'athlete',
  },
};

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export const Ep1SpriteGenerator = {
  ensureAll(scene) {
    this.ensurePortraits(scene);
    this.ensureParallaxTextures(scene);
    Enemy32BitRenderer.ensureAll(scene);
    const alreadyBuilt = Boolean(scene.registry?.get?.('ep1_char32_done'));
    Object.entries(CHAR_VISUAL_PALETTES).forEach(([key, cfg]) => {
      const rebuilt = !alreadyBuilt || !scene.textures.exists(key);
      if (rebuilt) {
        Character32BitRenderer.generateHeroSheet(scene, key, cfg);
      }
      this.ensureHeroAnimations(scene, key, rebuilt);
    });
    if (!alreadyBuilt) {
      // Remodela também o sprite inicial do jogador (`marcelo_lima`) e todos os NPCs (`npc_random`) para 32x48!
      Character32BitRenderer.generateHeroSheet(scene, 'marcelo_lima', CHAR_VISUAL_PALETTES.hero_lima);
      this.ensureHeroAnimations(scene, 'marcelo_lima', true);
      Character32BitRenderer.generateRandomNpcSheet(scene, 'npc_random');
      // Recria animações de npc_random apontando para o novo spritesheet 32x48
      for (let v = 0; v < 4; v += 1) {
        const base = v * 4;
        [`npc_random_${v}_down`, `npc_random_${v}_side`].forEach((k) => {
          if (scene.anims.exists(k)) scene.anims.remove(k);
        });
        scene.anims.create({
          key: `npc_random_${v}_down`,
          frames: scene.anims.generateFrameNumbers('npc_random', { start: base, end: base + 1 }),
          frameRate: 4,
          repeat: -1,
        });
        scene.anims.create({
          key: `npc_random_${v}_side`,
          frames: scene.anims.generateFrameNumbers('npc_random', { start: base + 2, end: base + 3 }),
          frameRate: 6,
          repeat: -1,
        });
      }
      scene.registry?.set?.('ep1_char32_done', true);
    }
  },

  /**
   * Gera spritesheet 256x288 (8 colunas x 9 linhas de 32x32) compatível com BaseCharacter:
   * Row 0 (0..3): down_idle | Row 1 (8..13): down_walk
   * Row 2 (16..19): up_idle | Row 3 (24..29): up_walk
   * Row 4 (32..35): side_idle | Row 5 (40..45): side_walk
   * Row 6 (48..51): down_attack, (52..55): up_attack
   * Row 7 (56..59): side_attack, (60..61): dodge_down, (62..63): dodge_side
   * Row 8 (64..67): ultimate, (68..69): hurt, (70..71): dead
   */
  ensureHeroSheet(scene, texKey, cfg) {
    if (scene.textures.exists(texKey)) return;
    Character32BitRenderer.generateHeroSheet(scene, texKey, cfg);
  },

  _legacyEnsureHeroSheet(scene, texKey, cfg) {
    if (scene.textures.exists(texKey)) return;

    const w = 256;
    const h = 288;
    const canvasTex = scene.textures.createCanvas(texKey, w, h);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const drawFrame = (col, row, dir, pose, step = 0) => {
      const ox = col * 32;
      const oy = row * 32;
      this.drawCharacterSprite32(ctx, ox, oy, cfg, dir, pose, step);
    };

    for (let i = 0; i < 4; i++) drawFrame(i, 0, 'down', 'idle', i);
    for (let i = 0; i < 6; i++) drawFrame(i, 1, 'down', 'walk', i);
    for (let i = 0; i < 4; i++) drawFrame(i, 2, 'up', 'idle', i);
    for (let i = 0; i < 6; i++) drawFrame(i, 3, 'up', 'walk', i);
    for (let i = 0; i < 4; i++) drawFrame(i, 4, 'side', 'idle', i);
    for (let i = 0; i < 6; i++) drawFrame(i, 5, 'side', 'walk', i);
    for (let i = 0; i < 4; i++) drawFrame(i, 6, 'down', 'attack', i);
    for (let i = 0; i < 4; i++) drawFrame(4 + i, 6, 'up', 'attack', i);
    for (let i = 0; i < 4; i++) drawFrame(i, 7, 'side', 'attack', i);
    for (let i = 0; i < 2; i++) drawFrame(4 + i, 7, 'down', 'dodge', i);
    for (let i = 0; i < 2; i++) drawFrame(6 + i, 7, 'side', 'dodge', i);
    for (let i = 0; i < 4; i++) drawFrame(i, 8, 'down', 'ultimate', i);
    for (let i = 0; i < 2; i++) drawFrame(4 + i, 8, 'down', 'hurt', i);
    for (let i = 0; i < 2; i++) drawFrame(6 + i, 8, 'down', 'dead', i);

    canvasTex.refresh();

    const texture = scene.textures.get(texKey);
    let idx = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 8; c++) {
        texture.add(idx, 0, c * 32, r * 32, 32, 32);
        idx += 1;
      }
    }
  },

  drawCharacterSprite32(ctx, ox, oy, rawCfg, dir, pose, step) {
    // Normaliza configs externas (como BOLETO_VISUAL_PALETTE) com fallbacks seguros
    const cfg = {
      skinHi: rawCfg.skinHi || rawCfg.skin,
      hairHi: rawCfg.hairHi || '#4d3b32',
      shirtHi: rawCfg.shirtHi || rawCfg.shirt,
      pantsShade: rawCfg.pantsShade || '#151926',
      shoeTrim: rawCfg.shoeTrim || rawCfg.accent || '#ffffff',
      eyeColor: rawCfg.eyeColor || '#1e293b',
      hairStyle: rawCfg.hairStyle || (rawCfg.hairSpiky ? 'spiky' : rawCfg.longHair ? 'long' : rawCfg.slickHair ? 'slick' : 'short'),
      ...rawCfg,
    };

    const walkCycle = [0, 1, 2, 0, -1, -2];
    const legSwing = pose === 'walk' ? walkCycle[step % 6] : 0;
    const bob = pose === 'idle'
      ? (step === 1 || step === 2 ? 1 : 0)
      : pose === 'walk'
        ? (step % 3 === 1 ? -1 : 0)
        : pose === 'ultimate'
          ? (step % 2 === 0 ? -1 : 0)
          : 0;
    const leanX = pose === 'dodge' ? (dir === 'side' ? 2 : 0) : pose === 'hurt' ? (step === 0 ? -2 : 1) : 0;

    ctx.save();

    if (pose === 'dead') {
      // Pose caído detalhada
      px(ctx, ox + 5, oy + 24, 22, 5, 'rgba(15, 14, 23, 0.35)');
      px(ctx, ox + 5, oy + 20, 22, 8, OUTLINE);
      px(ctx, ox + 6, oy + 21, 7, 6, cfg.pants);
      px(ctx, ox + 12, oy + 21, 8, 6, cfg.shirt);
      px(ctx, ox + 12, oy + 25, 8, 2, cfg.shirtShade);
      px(ctx, ox + 20, oy + 21, 6, 6, cfg.hooded ? cfg.shirt : cfg.skin);
      px(ctx, ox + 22, oy + 21, 4, 3, cfg.hair);
      ctx.restore();
      return;
    }

    if (pose === 'hurt' && step === 0) {
      ctx.globalAlpha = 0.82;
    }

    const bx = ox + leanX;
    const by = oy + bob;

    // 1. Sombra de chão sutil + Aura cósmica/ultimate/dodge
    px(ctx, ox + 9, oy + 28, 14, 3, 'rgba(15, 14, 23, 0.32)');
    if (pose === 'dodge') {
      px(ctx, bx - 4, by + 10, 5, 2, cfg.accent);
      px(ctx, bx - 6, by + 16, 6, 2, cfg.accent);
      px(ctx, bx - 3, by + 22, 4, 2, 'rgba(255,255,255,0.65)');
    }
    if (cfg.hooded || pose === 'ultimate') {
      const haloColor = cfg.hooded ? 'rgba(150, 215, 255, 0.36)' : 'rgba(92, 225, 230, 0.38)';
      px(ctx, ox + 7, oy + 27, 18, 4, haloColor);
      const sparkOff = (step % 2) * 2;
      px(ctx, bx + 4, by + 6 + sparkOff, 2, 2, cfg.accent);
      px(ctx, bx + 26, by + 10 - sparkOff, 2, 2, '#ffffff');
      px(ctx, bx + 6, by + 21 - sparkOff, 1, 2, '#ffffff');
      px(ctx, bx + 25, by + 19 + sparkOff, 2, 2, cfg.accent);
    }

    // 2. Capa traseira (para Alves, Mv, O Vigia quando vistos de frente ou lado)
    if (cfg.cape && dir !== 'up') {
      const sway = pose === 'walk' ? (legSwing > 0 ? 1 : -1) : 0;
      if (dir === 'down') {
        px(ctx, bx + 8 + sway, by + 15, 16, 11, OUTLINE);
        px(ctx, bx + 9 + sway, by + 16, 14, 9, cfg.cape);
      } else {
        px(ctx, bx + 8, by + 15, 6, 11, OUTLINE);
        px(ctx, bx + 9, by + 16, 4, 9, cfg.cape);
      }
    }

    // 3. Pernas & Tênis / Botas (com sombreamento e sola)
    if (dir === 'side') {
      const fLeg = legSwing;
      const bLeg = -legSwing;
      // Perna de trás
      px(ctx, bx + 13 + bLeg, by + 21, 5, 8, OUTLINE);
      px(ctx, bx + 14 + bLeg, by + 22, 3, 4, cfg.pantsShade);
      px(ctx, bx + 14 + bLeg, by + 26, 4, 2, cfg.shoes);
      // Perna da frente
      px(ctx, bx + 13 + fLeg, by + 21, 6, 8, OUTLINE);
      px(ctx, bx + 14 + fLeg, by + 22, 4, 4, cfg.pants);
      px(ctx, bx + 14 + fLeg, by + 26, 5, 2, cfg.shoes);
      px(ctx, bx + 16 + fLeg, by + 26, 2, 1, cfg.shoeTrim);
    } else {
      const lLift = legSwing > 0 ? 1 : 0;
      const rLift = legSwing < 0 ? 1 : 0;
      // Perna esquerda
      px(ctx, bx + 10, by + 21 - lLift, 5, 8, OUTLINE);
      px(ctx, bx + 11, by + 22 - lLift, 3, 4, cfg.pants);
      px(ctx, bx + 11, by + 22 - lLift, 1, 4, cfg.pantsShade);
      px(ctx, bx + 11, by + 26 - lLift, 3, 2, cfg.shoes);
      px(ctx, bx + 12, by + 26 - lLift, 2, 1, cfg.shoeTrim);
      // Perna direita
      px(ctx, bx + 17, by + 21 - rLift, 5, 8, OUTLINE);
      px(ctx, bx + 18, by + 22 - rLift, 3, 4, cfg.pants);
      px(ctx, bx + 20, by + 22 - rLift, 1, 4, cfg.pantsShade);
      px(ctx, bx + 18, by + 26 - rLift, 3, 2, cfg.shoes);
      px(ctx, bx + 18, by + 26 - rLift, 2, 1, cfg.shoeTrim);
    }

    // 4. Braço traseiro (lado)
    const armSwing = pose === 'walk' ? -Math.sign(legSwing) : 0;
    if (dir === 'side') {
      px(ctx, bx + 11 - armSwing, by + 15, 4, 7, OUTLINE);
      px(ctx, bx + 12 - armSwing, by + 16, 2, 3, cfg.shirtShade);
      px(ctx, bx + 12 - armSwing, by + 19, 2, 2, cfg.skinShade);
    }

    // 5. Torso / Roupa estilizada com 3 tons + gola + cinto
    if (dir === 'side') {
      px(ctx, bx + 11, by + 13, 10, 10, OUTLINE);
      px(ctx, bx + 12, by + 14, 8, 8, cfg.shirt);
      px(ctx, bx + 12, by + 14, 2, 7, cfg.shirtShade);
      px(ctx, bx + 17, by + 14, 3, 4, cfg.shirtHi);
      px(ctx, bx + 12, by + 20, 8, 2, cfg.belt || cfg.shirtShade);
      if (cfg.collar) px(ctx, bx + 15, by + 14, 4, 1, cfg.collar);
    } else {
      px(ctx, bx + 9, by + 13, 14, 10, OUTLINE);
      px(ctx, bx + 10, by + 14, 12, 8, cfg.shirt);
      // Sombreamento lateral e brilho superior
      px(ctx, bx + 10, by + 14, 2, 8, cfg.shirtShade);
      px(ctx, bx + 20, by + 14, 2, 8, cfg.shirtShade);
      px(ctx, bx + 12, by + 14, 8, 2, cfg.shirtHi);
      // Cinto / barra
      px(ctx, bx + 10, by + 20, 12, 2, cfg.belt || cfg.shirtShade);
      if (dir === 'down') {
        if (cfg.collar) px(ctx, bx + 13, by + 14, 6, 2, cfg.collar);
        if (cfg.tie) px(ctx, bx + 15, by + 15, 2, 5, cfg.tie);
        if (cfg.jacketStripe) {
          px(ctx, bx + 11, by + 15, 1, 5, cfg.jacketStripe);
          px(ctx, bx + 20, by + 15, 1, 5, cfg.jacketStripe);
        }
        if (cfg.crossGold) {
          px(ctx, bx + 15, by + 15, 2, 6, cfg.crossGold);
          px(ctx, bx + 13, by + 17, 6, 2, cfg.crossGold);
        }
      }
      if (cfg.cape && dir === 'up') {
        px(ctx, bx + 9, by + 14, 14, 10, OUTLINE);
        px(ctx, bx + 10, by + 15, 12, 8, cfg.cape);
        px(ctx, bx + 12, by + 15, 8, 2, cfg.shirtHi);
      }
      if (cfg.hooded) {
        px(ctx, bx + 11, by + 14, 10, 1, '#e8f4ff');
        px(ctx, bx + 15, by + 15, 2, 7, '#a8d5ff');
      }
    }

    // 6. Braços (com manopla de papelão para Acerola e movimento de ataque)
    const atkLift = pose === 'attack' ? -2 : pose === 'ultimate' ? -4 : 0;
    if (dir === 'side') {
      px(ctx, bx + 16 + armSwing, by + 14 + atkLift, 5, 7, OUTLINE);
      px(ctx, bx + 17 + armSwing, by + 15 + atkLift, 3, 3, cfg.shirtHi);
      px(ctx, bx + 17 + armSwing, by + 18 + atkLift, 3, 2, cfg.gauntletLeft ? '#d49b57' : cfg.skin);
    } else {
      // Braço esquerdo (manopla do Acerola ou manga + mão)
      px(ctx, bx + 6, by + 14 + armSwing, 4, 7, OUTLINE);
      if (cfg.gauntletLeft) {
        px(ctx, bx + 6, by + 15 + armSwing, 4, 6, '#d49b57');
        px(ctx, bx + 7, by + 15 + armSwing, 2, 2, '#f0c482');
        px(ctx, bx + 6, by + 18 + armSwing, 4, 1, '#8c5a2b');
      } else {
        px(ctx, bx + 7, by + 15 + armSwing, 2, 3, cfg.shirt);
        px(ctx, bx + 7, by + 18 + armSwing, 2, 2, cfg.skin);
      }
      // Braço direito (arma)
      px(ctx, bx + 22, by + 14 - armSwing + atkLift, 4, 7, OUTLINE);
      px(ctx, bx + 23, by + 15 - armSwing + atkLift, 2, 3, cfg.shirtHi);
      px(ctx, bx + 23, by + 18 - armSwing + atkLift, 2, 2, cfg.skin);
    }

    // 7. Cabeça esculpida (arredondada, sem parecer bloco!)
    this.drawHead32(ctx, bx, by, cfg, dir, pose, step);

    // 8. Arma e rastro de ataque/ultimate
    if (pose === 'attack' || pose === 'ultimate') {
      this.drawWeaponOverlay(ctx, bx, by, cfg, dir, step, pose);
    }

    ctx.restore();
  },

  drawHead32(ctx, bx, by, cfg, dir, pose, step) {
    // Contorno arredondado da cabeça (cantos chanfrados)
    px(ctx, bx + 10, by + 2, 12, 1, OUTLINE);
    px(ctx, bx + 9, by + 3, 14, 9, OUTLINE);
    px(ctx, bx + 10, by + 12, 12, 2, OUTLINE);

    if (cfg.hooded) {
      // Capuz cósmico esculpido de O Vigia
      px(ctx, bx + 10, by + 3, 12, 9, cfg.shirt);
      px(ctx, bx + 11, by + 3, 10, 2, cfg.shirtHi);
      px(ctx, bx + 10, by + 11, 12, 2, cfg.shirtShade);
      // Borda prateada do capuz
      px(ctx, bx + 10, by + 4, 1, 8, '#a8d5ff');
      px(ctx, bx + 21, by + 4, 1, 8, '#a8d5ff');
      if (dir !== 'up') {
        px(ctx, bx + 12, by + 5, 8, 7, '#090c1a');
        // Olho cósmico brilhante
        const glowW = step % 2 === 0 ? 6 : 4;
        const glowX = step % 2 === 0 ? 13 : 14;
        px(ctx, bx + glowX, by + 8, glowW, 2, '#75c4f0');
        px(ctx, bx + 14, by + 7, 4, 4, '#bce6ff');
        px(ctx, bx + 15, by + 8, 2, 2, '#ffffff');
      }
      return;
    }

    // Rosto (arredondado no queixo)
    px(ctx, bx + 10, by + 5, 12, 7, cfg.skin);
    px(ctx, bx + 11, by + 12, 10, 1, cfg.skinShade);
    px(ctx, bx + 11, by + 6, 10, 2, cfg.skinHi);

    if (dir === 'up') {
      // Costas da cabeça: cabelo volumoso + brilho
      px(ctx, bx + 10, by + 3, 12, 9, cfg.hair);
      px(ctx, bx + 11, by + 4, 10, 2, cfg.hairHi);
      if (cfg.hairStyle === 'long') {
        px(ctx, bx + 9, by + 6, 14, 10, OUTLINE);
        px(ctx, bx + 10, by + 6, 12, 9, cfg.hair);
        px(ctx, bx + 12, by + 7, 8, 2, cfg.hairHi);
      }
    } else if (dir === 'side') {
      // Perfil lateral: cabelo na nuca + topo + franja
      px(ctx, bx + 10, by + 3, 12, 3, cfg.hair);
      px(ctx, bx + 10, by + 5, 6, 6, cfg.hair);
      px(ctx, bx + 11, by + 4, 8, 1, cfg.hairHi);
      if (cfg.hairStyle === 'long') {
        px(ctx, bx + 8, by + 6, 6, 10, OUTLINE);
        px(ctx, bx + 9, by + 7, 5, 8, cfg.hair);
        px(ctx, bx + 10, by + 8, 2, 4, cfg.hairHi);
      }
      // Olho lateral expressivo (2x3)
      px(ctx, bx + 19, by + 7, 2, 3, '#151226');
      px(ctx, bx + 19, by + 8, 1, 2, cfg.eyeColor);
      px(ctx, bx + 20, by + 7, 1, 1, '#ffffff');
      if (cfg.glasses) {
        px(ctx, bx + 18, by + 7, 4, 1, cfg.glasses);
        px(ctx, bx + 18, by + 10, 4, 1, cfg.glasses);
        px(ctx, bx + 18, by + 8, 1, 2, cfg.glasses);
      }
    } else {
      // Frente (down): topo do cabelo + franja + mechas laterais
      px(ctx, bx + 10, by + 3, 12, 3, cfg.hair);
      px(ctx, bx + 11, by + 4, 10, 1, cfg.hairHi);
      // Franja estilizada
      px(ctx, bx + 10, by + 6, 2, 2, cfg.hair);
      px(ctx, bx + 14, by + 6, 3, 1, cfg.hair);
      px(ctx, bx + 20, by + 6, 2, 2, cfg.hair);

      if (cfg.hairStyle === 'long') {
        px(ctx, bx + 8, by + 6, 3, 10, OUTLINE);
        px(ctx, bx + 21, by + 6, 3, 10, OUTLINE);
        px(ctx, bx + 9, by + 6, 2, 9, cfg.hair);
        px(ctx, bx + 21, by + 6, 2, 9, cfg.hair);
      } else if (cfg.hairStyle === 'slick') {
        px(ctx, bx + 10, by + 2, 12, 3, cfg.hair);
        px(ctx, bx + 12, by + 3, 7, 1, cfg.hairHi);
        px(ctx, bx + 20, by + 5, 2, 3, cfg.hair);
      }

      // Olhos expressivos 16-bit (2x3 com íris + brilho branco)
      px(ctx, bx + 12, by + 8, 2, 3, '#151226');
      px(ctx, bx + 18, by + 8, 2, 3, '#151226');
      px(ctx, bx + 12, by + 9, 1, 2, cfg.eyeColor);
      px(ctx, bx + 19, by + 9, 1, 2, cfg.eyeColor);
      px(ctx, bx + 12, by + 8, 1, 1, '#ffffff');
      px(ctx, bx + 18, by + 8, 1, 1, '#ffffff');

      // Blush suave nas bochechas
      px(ctx, bx + 11, by + 10, 1, 1, '#e89d8a');
      px(ctx, bx + 20, by + 10, 1, 1, '#e89d8a');

      // Óculos do Andrey
      if (cfg.glasses) {
        px(ctx, bx + 11, by + 7, 4, 1, cfg.glasses);
        px(ctx, bx + 17, by + 7, 4, 1, cfg.glasses);
        px(ctx, bx + 11, by + 11, 4, 1, cfg.glasses);
        px(ctx, bx + 17, by + 11, 4, 1, cfg.glasses);
        px(ctx, bx + 15, by + 8, 2, 1, cfg.glasses);
      }
    }

    // Spikes / topete (Acerola, Jason, Boleto, Dz)
    if (cfg.hairStyle === 'spiky') {
      px(ctx, bx + 10, by + 1, 3, 2, OUTLINE);
      px(ctx, bx + 15, by + 0, 3, 3, OUTLINE);
      px(ctx, bx + 20, by + 1, 3, 2, OUTLINE);
      px(ctx, bx + 11, by + 1, 2, 2, cfg.hair);
      px(ctx, bx + 16, by + 1, 2, 2, cfg.hairHi);
      px(ctx, bx + 20, by + 2, 2, 1, cfg.hair);
    } else if (cfg.hairStyle === 'swept' || cfg.hairStyle === 'messy') {
      px(ctx, bx + 12, by + 1, 5, 2, cfg.hair);
      px(ctx, bx + 14, by + 1, 3, 1, cfg.hairHi);
    }

    // Bandana do Acerola
    if (cfg.headband) {
      px(ctx, bx + 9, by + 5, 14, 2, cfg.headband);
      px(ctx, bx + 11, by + 5, 10, 1, '#fff2a6');
    }

    // Fones de ouvido de Marya
    if (cfg.headphones) {
      px(ctx, bx + 10, by + 1, 12, 2, '#1f2937');
      px(ctx, bx + 12, by + 1, 8, 1, cfg.headphones);
      if (dir === 'side') {
        px(ctx, bx + 13, by + 6, 4, 5, OUTLINE);
        px(ctx, bx + 14, by + 7, 2, 3, cfg.headphones);
      } else {
        px(ctx, bx + 7, by + 6, 3, 5, OUTLINE);
        px(ctx, bx + 8, by + 7, 2, 3, cfg.headphones);
        px(ctx, bx + 22, by + 6, 3, 5, OUTLINE);
        px(ctx, bx + 22, by + 7, 2, 3, cfg.headphones);
      }
    }
  },

  drawWeaponOverlay(ctx, bx, by, cfg, dir, step, pose) {
    const swing = step % 4;
    const wx = dir === 'side' ? bx + 21 : bx + 22;
    const wy = dir === 'up' ? by + 3 : by + 12;

    switch (cfg.weaponType) {
      case 'cardboard_club': {
        // Manopla reforçada + taco/porrete com rastro laranja
        px(ctx, bx + 4, by + 13, 6, 7, OUTLINE);
        px(ctx, bx + 5, by + 14, 4, 5, '#d99e52');
        px(ctx, bx + 5, by + 14, 4, 2, '#f5c782');
        const clubY = wy - 5 + swing;
        px(ctx, wx, clubY, 5, 13, OUTLINE);
        px(ctx, wx + 1, clubY + 1, 3, 11, '#8c5223');
        px(ctx, wx + 1, clubY + 1, 1, 9, '#bd7b42');
        if (swing >= 1) px(ctx, wx + 4, clubY + 2, 3, 7, 'rgba(255, 166, 35, 0.72)');
        break;
      }
      case 'hologram': {
        // Arma holográfica metamorfa (espada / lança / martelo) com núcleo branco
        const hCol = '#5ce1e6';
        if (swing % 3 === 0) {
          px(ctx, wx, wy - 7, 4, 13, 'rgba(92, 225, 230, 0.45)');
          px(ctx, wx + 1, wy - 6, 2, 11, hCol);
          px(ctx, wx + 1, wy - 5, 1, 8, '#ffffff');
        } else if (swing % 3 === 1) {
          px(ctx, wx, wy - 9, 3, 16, hCol);
          px(ctx, wx + 1, wy - 8, 1, 13, '#ffffff');
        } else {
          px(ctx, wx - 2, wy - 8, 8, 6, hCol);
          px(ctx, wx - 1, wy - 7, 6, 3, '#ffffff');
          px(ctx, wx + 1, wy - 2, 2, 8, '#269e5a');
        }
        break;
      }
      case 'electric_whip': {
        // Chicote elétrico em zigue-zague ciano + branco
        px(ctx, wx, wy, 6, 2, '#66f0ff');
        px(ctx, wx + 4, wy - 3, 4, 3, '#66f0ff');
        px(ctx, wx + 6, wy - 5 + swing, 4, 2, '#ffffff');
        px(ctx, wx + 2, wy, 2, 1, '#ffffff');
        break;
      }
      case 'templar_light': {
        // Escudo da Cruz Dourada na esquerda + Espada da Luz Templária na direita
        px(ctx, bx + 4, by + 13, 6, 8, OUTLINE);
        px(ctx, bx + 5, by + 14, 4, 6, '#f2f5fa');
        px(ctx, bx + 6, by + 15, 2, 4, '#ffe14d');
        px(ctx, bx + 5, by + 16, 4, 1, '#ffe14d');

        px(ctx, wx - 1, wy + 2, 6, 2, '#d49a1a');
        px(ctx, wx, wy - 8, 4, 11, 'rgba(255, 225, 77, 0.45)');
        px(ctx, wx + 1, wy - 7, 2, 10, '#fff9c4');
        px(ctx, wx + 1, wy - 6, 1, 7, '#ffffff');
        break;
      }
      case 'book_pistol': {
        // Grimório aberto na esquerda + Pistola de Fogo + clarão na direita
        px(ctx, bx + 4, by + 13, 6, 6, OUTLINE);
        px(ctx, bx + 5, by + 14, 4, 4, '#8b4513');
        px(ctx, bx + 6, by + 15, 2, 2, '#ffe14d');

        px(ctx, wx, wy, 6, 4, OUTLINE);
        px(ctx, wx + 1, wy + 1, 4, 2, '#5e6b82');
        px(ctx, wx + 5, wy, 4, 3, '#ff6b35');
        px(ctx, wx + 6, wy + 1, 2, 1, '#fff3a6');
        break;
      }
      case 'laser_grimoire': {
        // Grimório roxo + Pistola Laser + feixe neon
        px(ctx, bx + 4, by + 14, 5, 5, '#4a1d75');
        px(ctx, bx + 5, by + 15, 3, 3, '#d080ff');
        px(ctx, wx, wy, 5, 4, OUTLINE);
        px(ctx, wx + 1, wy + 1, 3, 2, '#625287');
        px(ctx, wx + 5, wy + 1, 5, 2, '#ff3864');
        px(ctx, wx + 5, wy + 1, 4, 1, '#ffffff');
        break;
      }
      case 'elastic_rubber': {
        // Soco elástico esticado verde-lima
        const reach = 5 + swing * 2;
        px(ctx, wx, wy, reach, 4, OUTLINE);
        px(ctx, wx, wy + 1, reach - 1, 2, '#e8b58a');
        px(ctx, wx + reach - 2, wy - 1, 4, 6, OUTLINE);
        px(ctx, wx + reach - 1, wy, 3, 4, '#98ff66');
        break;
      }
      case 'cosmic_threads': {
        // Fios Prateados das Linhas do Tempo
        px(ctx, bx + 2, wy - 1, 28, 2, 'rgba(180, 230, 255, 0.85)');
        px(ctx, bx + 15, by + 1, 2, 28, 'rgba(232, 244, 255, 0.85)');
        px(ctx, bx + 6, by + 6 + swing, 20, 1, '#ffffff');
        break;
      }
      default: {
        // Espada de Grafite & Luz Ciano (Dz)
        px(ctx, wx - 1, wy + 2, 5, 2, '#24345c');
        px(ctx, wx, wy - 8, 4, 11, 'rgba(92, 225, 230, 0.45)');
        px(ctx, wx + 1, wy - 7, 2, 10, '#5ce1e6');
        px(ctx, wx + 1, wy - 6, 1, 7, '#ffffff');
        if (pose === 'ultimate') {
          px(ctx, bx + 5, by + 13, 5, 7, '#5ce1e6');
          px(ctx, bx + 6, by + 14, 3, 5, '#ffffff');
        }
        break;
      }
    }
  },

  ensureHeroAnimations(scene, sheetKey, force = false) {
    const anims = scene.anims;
    const create = (key, start, end, frameRate, repeat) => {
      if (force && anims.exists(key)) {
        anims.remove(key);
      }
      if (!anims.exists(key)) {
        anims.create({
          key,
          frames: anims.generateFrameNumbers(sheetKey, { start, end }),
          frameRate,
          repeat,
        });
      }
    };

    create(`${sheetKey}_down_idle`, 0, 3, 6, -1);
    create(`${sheetKey}_down_walk`, 8, 13, 10, -1);
    create(`${sheetKey}_up_idle`, 16, 19, 6, -1);
    create(`${sheetKey}_up_walk`, 24, 29, 10, -1);
    create(`${sheetKey}_side_idle`, 32, 35, 6, -1);
    create(`${sheetKey}_side_walk`, 40, 45, 10, -1);

    create(`${sheetKey}_down_attack`, 48, 51, 16, 0);
    create(`${sheetKey}_up_attack`, 52, 55, 16, 0);
    create(`${sheetKey}_side_attack`, 56, 59, 16, 0);
    create(`${sheetKey}_dodge_down`, 60, 61, 14, 0);
    create(`${sheetKey}_dodge_side`, 62, 63, 14, 0);
    create(`${sheetKey}_ultimate`, 64, 67, 12, 0);
    create(`${sheetKey}_hurt`, 68, 69, 10, 0);
    create(`${sheetKey}_dead`, 70, 71, 4, 0);

    create(`${sheetKey}_idle`, 0, 3, 6, -1);
    create(`${sheetKey}_walk`, 8, 13, 10, -1);
    create(`${sheetKey}_attack`, 48, 51, 16, 0);
    create(`${sheetKey}_dodge`, 60, 61, 14, 0);
  },

  /**
   * Gera spritesheet 'portraits_ep1' (16 retratos 32x32 = 512x32) em pixel art 16-bit SNES/GBA.
   * Frames 0..11 preservados integralmente para compatibilidade com Ep. 2 e Ep. 3;
   * Frames 12..15 adicionam Lipe (o Mago), Boleto (zelador), Dona Clarice e Medeiros.
   */
  ensurePortraits(scene) {
    const key = 'portraits_ep1';
    if (scene.textures.exists(key) && scene.registry?.get?.('portraits32_done')) return;
    Portrait32BitRenderer.generate(scene, key);
    scene.registry?.set?.('portraits32_done', true);
  },

  _legacyEnsurePortraits(scene) {
    const key = 'portraits_ep1';
    if (scene.textures.exists(key)) return;

    const count = 16;
    const canvasTex = scene.textures.createCanvas(key, count * 32, 32);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;

    const drawBust = (idx, bgTop, bgBot, accentRim, opts) => {
      const ox = idx * 32;
      const grad = ctx.createLinearGradient(ox, 0, ox, 32);
      grad.addColorStop(0, bgTop);
      grad.addColorStop(1, bgBot);
      ctx.fillStyle = grad;
      ctx.fillRect(ox, 0, 32, 32);

      // Brilho de fundo diagonal sutil + moldura interna
      px(ctx, ox + 2, 2, 28, 1, 'rgba(255,255,255,0.12)');
      px(ctx, ox + 1, 1, 30, 30, 'rgba(0,0,0,0)');

      if (opts.kind === 'lima_cat') {
        // Retrato oficial do Dz (Gato Cinza Estilizado + Suéter Magenta Listrado)
        // Ombros / suéter magenta com listras
        px(ctx, ox + 5, 22, 22, 10, OUTLINE);
        px(ctx, ox + 6, 23, 20, 9, '#d946ef');
        px(ctx, ox + 6, 25, 20, 2, '#9333ea');
        px(ctx, ox + 6, 29, 20, 2, '#9333ea');
        px(ctx, ox + 12, 23, 8, 2, '#f5d0fe');
        // Orelhas de gato pontudas
        px(ctx, ox + 7, 3, 6, 7, OUTLINE);
        px(ctx, ox + 19, 3, 6, 7, OUTLINE);
        px(ctx, ox + 8, 4, 4, 6, '#7a8296');
        px(ctx, ox + 20, 4, 4, 6, '#7a8296');
        px(ctx, ox + 9, 5, 2, 4, '#f4a2b8');
        px(ctx, ox + 21, 5, 2, 4, '#f4a2b8');
        // Cabeça felina arredondada com sombreamento
        px(ctx, ox + 8, 7, 16, 15, OUTLINE);
        px(ctx, ox + 9, 8, 14, 13, '#8c94a8');
        px(ctx, ox + 10, 8, 12, 3, '#aeb6c9');
        px(ctx, ox + 9, 19, 14, 2, '#626a7d');
        // Focinho claro
        px(ctx, ox + 11, 15, 10, 5, '#cfd6e6');
        // Olhos expressivos com brilho ciano
        px(ctx, ox + 11, 12, 3, 3, '#151226');
        px(ctx, ox + 18, 12, 3, 3, '#151226');
        px(ctx, ox + 12, 13, 2, 2, '#5ce1e6');
        px(ctx, ox + 19, 13, 2, 2, '#5ce1e6');
        px(ctx, ox + 11, 12, 1, 1, '#ffffff');
        px(ctx, ox + 18, 12, 1, 1, '#ffffff');
        // Narizinho & boca sorridente + bigodes
        px(ctx, ox + 15, 16, 2, 1, '#f472b6');
        px(ctx, ox + 14, 18, 4, 1, '#3b3e54');
        px(ctx, ox + 5, 15, 4, 1, '#151226');
        px(ctx, ox + 5, 17, 4, 1, '#151226');
        px(ctx, ox + 23, 15, 4, 1, '#151226');
        px(ctx, ox + 23, 17, 4, 1, '#151226');
        return;
      }

      if (opts.kind === 'vigia') {
        ctx.strokeStyle = 'rgba(180, 230, 255, 0.45)';
        ctx.beginPath();
        ctx.moveTo(ox + 2, 5); ctx.lineTo(ox + 30, 25);
        ctx.moveTo(ox + 30, 5); ctx.lineTo(ox + 2, 26);
        ctx.stroke();

        px(ctx, ox + 5, 4, 22, 28, OUTLINE);
        px(ctx, ox + 6, 5, 20, 27, '#1b2b59');
        px(ctx, ox + 8, 4, 16, 22, '#2b4487');
        px(ctx, ox + 9, 5, 14, 2, '#a8d5ff');
        px(ctx, ox + 10, 9, 12, 11, '#070a17');
        // Olho cósmico radiante
        px(ctx, ox + 11, 13, 10, 3, '#5ce1e6');
        px(ctx, ox + 13, 12, 6, 5, '#bce6ff');
        px(ctx, ox + 14, 13, 4, 3, '#ffffff');
        px(ctx, ox + 15, 14, 2, 1, '#1e3a8a');
        return;
      }

      if (opts.kind === 'arquiteto') {
        px(ctx, ox + 4, 3, 24, 29, '#12071f');
        px(ctx, ox + 6, 5, 20, 22, '#220c3b');
        ctx.strokeStyle = '#d080ff';
        ctx.strokeRect(ox + 6.5, 5.5, 19, 21);
        px(ctx, ox + 9, 9, 14, 12, '#05020a');
        px(ctx, ox + 11, 13, 3, 2, '#ff4d6d');
        px(ctx, ox + 18, 13, 3, 2, '#ff4d6d');
        px(ctx, ox + 12, 13, 1, 1, '#ffffff');
        px(ctx, ox + 19, 13, 1, 1, '#ffffff');
        px(ctx, ox + 14, 4, 4, 3, '#ffe14d');
        return;
      }

      if (opts.kind === 'fragmento') {
        px(ctx, ox + 4, 5, 24, 25, '#120b1c');
        px(ctx, ox + 6, 7, 20, 20, '#5a2287');
        px(ctx, ox + 8, 9, 16, 16, '#140c24');
        px(ctx, ox + 10, 12, 4, 4, '#5ce1e6');
        px(ctx, ox + 18, 12, 4, 4, '#5ce1e6');
        px(ctx, ox + 11, 13, 2, 2, '#ffffff');
        px(ctx, ox + 19, 13, 2, 2, '#ffffff');
        px(ctx, ox + 11, 19, 10, 3, '#ff4d5a');
        return;
      }

      if (opts.kind === 'sistema') {
        px(ctx, ox + 8, 6, 16, 20, OUTLINE);
        px(ctx, ox + 9, 7, 14, 18, '#ffe14d');
        px(ctx, ox + 11, 9, 10, 14, '#181a33');
        px(ctx, ox + 13, 12, 6, 2, '#5ce1e6');
        px(ctx, ox + 13, 16, 6, 2, '#5ce1e6');
        px(ctx, ox + 13, 20, 4, 1, '#ffffff');
        return;
      }

      // Retrato humano 16-bit SNES/GBA detalhado
      // Ombros & Roupa com gola e sombreamento
      px(ctx, ox + 4, 22, 24, 10, OUTLINE);
      px(ctx, ox + 5, 23, 22, 9, opts.shirt);
      px(ctx, ox + 5, 23, 4, 9, opts.shirtShade || opts.shirt);
      px(ctx, ox + 23, 23, 4, 9, opts.shirtShade || opts.shirt);
      if (opts.collar) px(ctx, ox + 11, 23, 10, 3, opts.collar);
      if (opts.tie) px(ctx, ox + 15, 25, 2, 7, opts.tie);

      // Pescoço
      px(ctx, ox + 13, 20, 6, 4, opts.skinShade);

      // Cabeça arredondada (outline + 3 tons)
      px(ctx, ox + 9, 5, 14, 16, OUTLINE);
      px(ctx, ox + 8, 7, 16, 12, OUTLINE);
      px(ctx, ox + 9, 8, 14, 11, opts.skin);
      px(ctx, ox + 10, 19, 12, 2, opts.skinShade);
      px(ctx, ox + 10, 8, 12, 3, opts.skinHi || opts.skin);
      // Queixo afunilado
      px(ctx, ox + 11, 20, 10, 1, opts.skinShade);

      // Cabelo traseiro (para cabelo longo)
      if (opts.longHair) {
        px(ctx, ox + 6, 7, 4, 19, OUTLINE);
        px(ctx, ox + 22, 7, 4, 19, OUTLINE);
        px(ctx, ox + 7, 8, 3, 17, opts.hair);
        px(ctx, ox + 22, 8, 3, 17, opts.hair);
      }

      // Cabelo topo + franja + brilho
      px(ctx, ox + 8, 4, 16, 6, OUTLINE);
      px(ctx, ox + 9, 4, 14, 5, opts.hair);
      px(ctx, ox + 10, 5, 11, 2, opts.hairHi || opts.hair);
      px(ctx, ox + 9, 9, 3, 2, opts.hair);
      px(ctx, ox + 20, 9, 3, 2, opts.hair);
      px(ctx, ox + 14, 9, 3, 1, opts.hair);

      if (opts.spiky) {
        px(ctx, ox + 9, 2, 3, 3, opts.hair);
        px(ctx, ox + 15, 1, 4, 4, opts.hair);
        px(ctx, ox + 16, 2, 2, 2, opts.hairHi || opts.hair);
        px(ctx, ox + 21, 2, 3, 3, opts.hair);
      }
      if (opts.headband) {
        px(ctx, ox + 8, 7, 16, 2, opts.headband);
        px(ctx, ox + 10, 7, 12, 1, '#fff3a6');
      }

      // Sobrancelhas
      px(ctx, ox + 11, 11, 3, 1, opts.hair);
      px(ctx, ox + 18, 11, 3, 1, opts.hair);

      // Olhos expressivos 3x3 (esclera, íris, pupila, brilho)
      px(ctx, ox + 11, 13, 3, 3, '#ffffff');
      px(ctx, ox + 18, 13, 3, 3, '#ffffff');
      px(ctx, ox + 12, 13, 2, 3, '#151226');
      px(ctx, ox + 18, 13, 2, 3, '#151226');
      px(ctx, ox + 12, 14, 1, 2, opts.eyeColor || '#3b82f6');
      px(ctx, ox + 19, 14, 1, 2, opts.eyeColor || '#3b82f6');
      px(ctx, ox + 11, 13, 1, 1, '#ffffff');
      px(ctx, ox + 18, 13, 1, 1, '#ffffff');

      // Nariz sutil + boca
      px(ctx, ox + 15, 16, 2, 1, opts.skinShade);
      if (opts.smile) {
        px(ctx, ox + 13, 18, 6, 1, '#8c4a3c');
        px(ctx, ox + 14, 18, 4, 1, '#ffffff');
      } else {
        px(ctx, ox + 14, 18, 4, 1, '#8c4a3c');
      }

      if (opts.glasses) {
        px(ctx, ox + 10, 12, 5, 1, '#8be9fd');
        px(ctx, ox + 17, 12, 5, 1, '#8be9fd');
        px(ctx, ox + 10, 16, 5, 1, '#8be9fd');
        px(ctx, ox + 17, 16, 5, 1, '#8be9fd');
        px(ctx, ox + 15, 13, 2, 1, '#8be9fd');
      }
      if (opts.headphones) {
        px(ctx, ox + 6, 11, 3, 6, OUTLINE);
        px(ctx, ox + 7, 12, 2, 4, '#5ce1e6');
        px(ctx, ox + 23, 11, 3, 6, OUTLINE);
        px(ctx, ox + 23, 12, 2, 4, '#5ce1e6');
        px(ctx, ox + 8, 2, 16, 2, '#5ce1e6');
      }
      if (opts.cross) {
        px(ctx, ox + 15, 24, 2, 6, '#ffe14d');
        px(ctx, ox + 13, 25, 6, 2, '#ffe14d');
      }
      if (opts.beard) {
        px(ctx, ox + 10, 17, 12, 4, opts.beard);
        px(ctx, ox + 12, 20, 8, 2, opts.beard);
      }
      if (opts.neonCrown) {
        // Coroa de Neon flutuante de Medeiros (6 pontas acesas + vão vazio na direita)
        px(ctx, ox + 9, 2, 11, 2, '#5ce1e6');
        px(ctx, ox + 9, 0, 2, 2, '#d080ff');
        px(ctx, ox + 13, 0, 2, 2, '#5ce1e6');
        px(ctx, ox + 17, 0, 2, 2, '#d080ff');
      }
      if (opts.raincoatHood) {
        px(ctx, ox + 6, 3, 20, 4, '#eab308');
        px(ctx, ox + 6, 6, 3, 18, '#ca8a04');
        px(ctx, ox + 23, 6, 3, 18, '#ca8a04');
      }

      // Rim light sutil na borda
      if (accentRim) {
        px(ctx, ox + 1, 30, 30, 1, accentRim);
      }
    };

    drawBust(EP1_PORTRAITS.LIMA, '#2a1c4d', '#110b24', '#5ce1e6', { kind: 'lima_cat' });
    drawBust(EP1_PORTRAITS.ACEROLA, '#7a2812', '#2e0d05', '#f5a623', {
      skin: '#e6ae84', skinHi: '#f7c9a6', skinShade: '#bd7f55', hair: '#211714', hairHi: '#4a352e',
      shirt: '#e05626', shirtShade: '#9c3211', collar: '#2b2422', eyeColor: '#b83b14', spiky: true, headband: '#ffbe3b', glasses: true, smile: true,
    });
    drawBust(EP1_PORTRAITS.JASON, '#145935', '#0b2919', '#4fd688', {
      skin: '#f2c199', skinHi: '#ffdcbe', skinShade: '#cc936a', hair: '#4f311d', hairHi: '#7d5235',
      shirt: '#25a85e', shirtShade: '#156e3b', collar: '#f0f7ff', eyeColor: '#1d9e58', spiky: true, smile: true,
    });
    drawBust(EP1_PORTRAITS.MARYA, '#2a1d52', '#110b24', '#66f0ff', {
      skin: '#f7ceb4', skinHi: '#ffe5d4', skinShade: '#d49d7d', hair: '#1f1730', hairHi: '#48386e',
      shirt: '#483070', shirtShade: '#281842', collar: '#66f0ff', eyeColor: '#4be8ff', longHair: true, headphones: true,
    });
    drawBust(EP1_PORTRAITS.ALVES, '#694d14', '#2b1e06', '#ffe14d', {
      skin: '#edb991', skinHi: '#ffd4b3', skinShade: '#c48b62', hair: '#261b14', hairHi: '#4d392b',
      shirt: '#f2f5fa', shirtShade: '#c4ccde', collar: '#ffe14d', eyeColor: '#c98a1c', smile: true, cross: true,
    });
    drawBust(EP1_PORTRAITS.ANDREY, '#1d3d78', '#0d1b36', '#75c4f0', {
      skin: '#f5ccb0', skinHi: '#ffe3cf', skinShade: '#cf9b7a', hair: '#3d281b', hairHi: '#694732',
      shirt: '#3258a8', shirtShade: '#1d366e', collar: '#e8f1ff', tie: '#ff7847', eyeColor: '#2d6cdf', glasses: true,
    });
    drawBust(EP1_PORTRAITS.MV, '#3e175c', '#160724', '#d080ff', {
      skin: '#f2c8ae', skinHi: '#ffe0cc', skinShade: '#c99779', hair: '#1a1324', hairHi: '#45335e',
      shirt: '#321b4a', shirtShade: '#190c29', collar: '#d080ff', tie: '#ff3864', eyeColor: '#c76bff',
    });
    drawBust(EP1_PORTRAITS.VIGIA, '#16244f', '#070b1c', '#e8f4ff', { kind: 'vigia' });
    drawBust(EP1_PORTRAITS.ARQUITETO, '#280a3d', '#090212', '#d080ff', { kind: 'arquiteto' });
    drawBust(EP1_PORTRAITS.FRAGMENTO, '#301042', '#0c0414', '#5ce1e6', { kind: 'fragmento' });
    drawBust(EP1_PORTRAITS.SISTEMA, '#1e2c6b', '#10163b', '#ffe14d', { kind: 'sistema' });
    drawBust(EP1_PORTRAITS.ALUNO, '#145c32', '#0a2b17', '#98ff66', {
      skin: '#e8b58a', skinHi: '#ffd3ad', skinShade: '#c28d63', hair: '#241b16', hairHi: '#4f3c31',
      shirt: '#2db84d', shirtShade: '#1c7a32', collar: '#98ff66', eyeColor: '#2db84d', spiky: true, smile: true,
    });
    drawBust(EP1_PORTRAITS.LIPE, '#3b1557', '#140821', '#c76bff', {
      skin: '#e0b08b', skinHi: '#f2c8a5', skinShade: '#b58460', hair: '#3d3942', hairHi: '#8a8594',
      shirt: '#2b2024', shirtShade: '#140e12', collar: '#c76bff', eyeColor: '#c76bff', beard: '#5e5a66',
    });
    drawBust(EP1_PORTRAITS.BOLETO, '#3d3414', '#171408', '#eab308', {
      skin: '#d9a47c', skinHi: '#edb891', skinShade: '#ab7854', hair: '#6e737d', hairHi: '#a3a8b3',
      shirt: '#3b577a', shirtShade: '#253952', collar: '#eab308', eyeColor: '#3b4a5e', beard: '#7b808c',
    });
    drawBust(EP1_PORTRAITS.CLARICE, '#4f1e31', '#1f0b13', '#f5a623', {
      skin: '#ebc0a4', skinHi: '#fae0ce', skinShade: '#c29274', hair: '#b8bec9', hairHi: '#e4e8f0',
      shirt: '#6e324a', shirtShade: '#4a1e30', collar: '#f2e8dc', eyeColor: '#2c3d59', longHair: true, glasses: true,
    });
    drawBust(EP1_PORTRAITS.MEDEIROS, '#1d324d', '#0c1524', '#5ce1e6', {
      skin: '#f0c7ab', skinHi: '#ffe0cc', skinShade: '#c49678', hair: '#1f232e', hairHi: '#4a5266',
      shirt: '#f2f5fa', shirtShade: '#cad3e3', collar: '#5ce1e6', tie: '#1e3a8a', eyeColor: '#5ce1e6', neonCrown: true,
    });

    canvasTex.refresh();
    const texture = scene.textures.get(key);
    for (let i = 0; i < count; i++) {
      texture.add(i, 0, i * 32, 0, 32, 32);
    }
  },

  /**
   * Gera texturas de nuvens alaranjadas/roxas e horizonte de árvores para o
   * Parallax Scrolling em 4 camadas.
   */
  ensureParallaxTextures(scene) {
    if (!scene.textures.exists('ep1_clouds_sunset')) {
      const t = scene.textures.createCanvas('ep1_clouds_sunset', 256, 64);
      const ctx = t.getContext();
      ctx.imageSmoothingEnabled = false;
      const clouds = [
        { x: 18, y: 12, w: 54, h: 12, c1: '#ff9e5e', c2: '#8a3ab8' },
        { x: 96, y: 22, w: 68, h: 14, c1: '#ffb86c', c2: '#70299e' },
        { x: 184, y: 10, w: 58, h: 11, c1: '#ff884d', c2: '#5d2285' },
      ];
      clouds.forEach((cl) => {
        ctx.fillStyle = cl.c2;
        ctx.fillRect(cl.x, cl.y + 4, cl.w, cl.h);
        ctx.fillStyle = cl.c1;
        ctx.fillRect(cl.x + 4, cl.y, cl.w - 8, cl.h - 3);
      });
      t.refresh();
    }

    if (!scene.textures.exists('ep1_horizon_trees')) {
      const t = scene.textures.createCanvas('ep1_horizon_trees', 256, 48);
      const ctx = t.getContext();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#1b2838';
      ctx.fillRect(0, 28, 256, 20);
      for (let x = 0; x < 256; x += 22) {
        const h = 12 + ((x * 7) % 10);
        ctx.fillStyle = (x / 22) % 3 === 0 ? '#2b3a26' : '#192b24';
        ctx.fillRect(x, 30 - h, 18, h + 6);
      }
      t.refresh();
    }
  },
};
