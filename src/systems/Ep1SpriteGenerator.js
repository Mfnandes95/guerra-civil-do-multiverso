/**
 * Ep1SpriteGenerator: Gerador procedural de spritesheets e retratos 16-bit (SNES)
 * para todos os personagens, entidades cósmicas e camadas de parallax do Episódio 1:
 *   1. Marcelo Lima (Caderno & Espada/Escudo de Grafite)
 *   2. Acerola (Manopla de Papelão Reforçado & Pedaço de Pau)
 *   3. Jason Krueger (Projetor de Hologramas Sólidos)
 *   4. Marya (Fones de Ouvido & Chicote com Lâminas Energizado)
 *   5. Seminarista Alves (Espada da Luz Templária & Escudo da Cruz Dourada)
 *   6. Andrey (Óculos, Livro de Magias & Pistola de Fogo)
 *   7. Mv (Grimório Oculto & Pistola de Raios Laser)
 *   8. O Vigia (Entidade Cósmica — 8º Personagem Secreto NG+)
 */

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
};

const CHAR_VISUAL_PALETTES = {
  hero_lima: {
    skin: '#f2c29b',
    skinShade: '#d49b72',
    hair: '#2a1d17',
    hairSpiky: false,
    shirt: '#2c64c7',
    shirtShade: '#1c4187',
    pants: '#28324a',
    shoes: '#1a1c26',
    accent: '#5ce1e6',
    weaponType: 'graphite_sword',
    personalityType: 'artist',
  },
  hero_acerola: {
    skin: '#e6ad82',
    skinShade: '#c4885c',
    hair: '#1f1612',
    hairSpiky: true,
    shirt: '#d95326',
    shirtShade: '#993414',
    pants: '#2f3640',
    shoes: '#1c1917',
    accent: '#f5a623',
    weaponType: 'cardboard_club',
    personalityType: 'artist',
  },
  hero_jason: {
    skin: '#f0be95',
    skinShade: '#cf976d',
    hair: '#4a2e1b',
    hairSpiky: true,
    shirt: '#269e5a',
    shirtShade: '#176b3b',
    pants: '#222f47',
    shoes: '#e8edf5',
    accent: '#5ce1e6',
    weaponType: 'hologram',
    personalityType: 'artist',
  },
  hero_marya: {
    skin: '#f5cbb0',
    skinShade: '#d6a283',
    hair: '#1b1626',
    longHair: true,
    headphones: '#5ce1e6',
    shirt: '#3c2a5c',
    shirtShade: '#24183b',
    pants: '#1c2030',
    shoes: '#14151f',
    accent: '#66f0ff',
    weaponType: 'electric_whip',
    personalityType: 'reader',
  },
  hero_alves: {
    skin: '#ebba92',
    skinShade: '#c9936a',
    hair: '#291d14',
    shirt: '#f0f2f7',
    shirtShade: '#c3cad9',
    crossGold: '#ffe14d',
    pants: '#252a38',
    shoes: '#1a1715',
    accent: '#ffe14d',
    weaponType: 'templar_light',
    personalityType: 'athlete',
  },
  hero_andrey: {
    skin: '#f5ccb0',
    skinShade: '#d4a383',
    hair: '#3b271a',
    glasses: '#8be9fd',
    shirt: '#32549c',
    shirtShade: '#1f3669',
    pants: '#2e3342',
    shoes: '#211c19',
    accent: '#ff7847',
    weaponType: 'book_pistol',
    personalityType: 'ner',
  },
  hero_mv: {
    skin: '#f3cab0',
    skinShade: '#cfa082',
    hair: '#18131f',
    slickHair: true,
    shirt: '#2a183b',
    shirtShade: '#170c24',
    pants: '#171624',
    shoes: '#0f0e17',
    accent: '#d080ff',
    weaponType: 'laser_grimoire',
    personalityType: 'ner',
  },
  hero_vigia: {
    skin: '#cad8f0',
    skinShade: '#8fa4c9',
    hair: '#e8f0ff',
    hooded: true,
    shirt: '#1d284d',
    shirtShade: '#10162e',
    pants: '#131a33',
    shoes: '#e0ecff',
    accent: '#e8f4ff',
    weaponType: 'cosmic_threads',
    personalityType: 'reader',
  },
};

export const Ep1SpriteGenerator = {
  ensureAll(scene) {
    this.ensurePortraits(scene);
    this.ensureParallaxTextures(scene);
    Object.entries(CHAR_VISUAL_PALETTES).forEach(([key, cfg]) => {
      this.ensureHeroSheet(scene, key, cfg);
      this.ensureHeroAnimations(scene, key);
    });
  },

  /**
   * Gera spritesheet 256x288 (8 colunas x 9 linhas de 32x32) compatível com BaseCharacter:
   * Row 0 (0..3): down_idle | Row 1 (8..13): down_walk
   * Row 2 (16..19): up_idle | Row 3 (24..29): up_walk
   * Row 4 (32..35): side_idle | Row 5 (40..45): side_walk
   * Row 6 (48..51): down_attack, (52..55): up_attack
   * Row 7 (56..59): side_attack, (60..61): dodge_down, (62..63): dodge_side
   * Row 8 (64..71): ultimate / hurt / dead
   */
  ensureHeroSheet(scene, texKey, cfg) {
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

    // Row 0: down_idle (0..3)
    for (let i = 0; i < 4; i++) drawFrame(i, 0, 'down', 'idle', i);
    // Row 1: down_walk (0..5 -> frames 8..13)
    for (let i = 0; i < 6; i++) drawFrame(i, 1, 'down', 'walk', i);
    // Row 2: up_idle (16..19)
    for (let i = 0; i < 4; i++) drawFrame(i, 2, 'up', 'idle', i);
    // Row 3: up_walk (24..29)
    for (let i = 0; i < 6; i++) drawFrame(i, 3, 'up', 'walk', i);
    // Row 4: side_idle (32..35)
    for (let i = 0; i < 4; i++) drawFrame(i, 4, 'side', 'idle', i);
    // Row 5: side_walk (40..45)
    for (let i = 0; i < 6; i++) drawFrame(i, 5, 'side', 'walk', i);
    // Row 6: down_attack (48..51) & up_attack (52..55)
    for (let i = 0; i < 4; i++) drawFrame(i, 6, 'down', 'attack', i);
    for (let i = 0; i < 4; i++) drawFrame(4 + i, 6, 'up', 'attack', i);
    // Row 7: side_attack (56..59), dodge_down (60..61), dodge_side (62..63)
    for (let i = 0; i < 4; i++) drawFrame(i, 7, 'side', 'attack', i);
    for (let i = 0; i < 2; i++) drawFrame(4 + i, 7, 'down', 'dodge', i);
    for (let i = 0; i < 2; i++) drawFrame(6 + i, 7, 'side', 'dodge', i);
    // Row 8: ultimate (64..67), hurt (68..69), dead (70..71)
    for (let i = 0; i < 4; i++) drawFrame(i, 8, 'down', 'ultimate', i);
    for (let i = 0; i < 2; i++) drawFrame(4 + i, 8, 'down', 'hurt', i);
    for (let i = 0; i < 2; i++) drawFrame(6 + i, 8, 'down', 'dead', i);

    canvasTex.refresh();

    // Registra frames 32x32 na textura canvas para Phaser.Animations
    const texture = scene.textures.get(texKey);
    let idx = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 8; c++) {
        texture.add(idx, 0, c * 32, r * 32, 32, 32);
        idx += 1;
      }
    }
  },

  drawCharacterSprite32(ctx, ox, oy, cfg, dir, pose, step) {
    const bob = pose === 'idle' ? (step % 2 === 1 ? 1 : 0) : pose === 'walk' ? (step % 2 === 0 ? -1 : 0) : 0;
    const legSwing = pose === 'walk' ? ((step % 4 === 0 || step % 4 === 2) ? 0 : (step % 4 === 1 ? 2 : -2)) : 0;

    ctx.save();
    if (pose === 'dead') {
      // Caído no chão
      ctx.fillStyle = '#0f0e17';
      ctx.fillRect(ox + 6, oy + 21, 20, 8);
      ctx.fillStyle = cfg.shirt;
      ctx.fillRect(ox + 7, oy + 22, 12, 6);
      ctx.fillStyle = cfg.skin;
      ctx.fillRect(ox + 19, oy + 22, 6, 6);
      ctx.restore();
      return;
    }

    if (pose === 'hurt') {
      ctx.globalAlpha = step === 0 ? 0.85 : 1;
    }

    const by = oy + bob;

    // Aura sutil para O Vigia ou Ultimate
    if (cfg.hooded || pose === 'ultimate') {
      ctx.fillStyle = cfg.hooded ? 'rgba(180, 225, 255, 0.25)' : 'rgba(92, 225, 230, 0.28)';
      ctx.fillRect(ox + 6, by + 5, 20, 23);
    }

    // Contorno / Pernas
    ctx.fillStyle = '#11101a';
    if (dir === 'side') {
      ctx.fillRect(ox + 12 + legSwing, by + 22, 4, 7);
      ctx.fillRect(ox + 15 - legSwing, by + 22, 4, 7);
      ctx.fillStyle = cfg.pants;
      ctx.fillRect(ox + 13 + legSwing, by + 22, 3, 5);
      ctx.fillRect(ox + 15 - legSwing, by + 22, 3, 5);
      ctx.fillStyle = cfg.shoes;
      ctx.fillRect(ox + 13 + legSwing, by + 27, 4, 2);
      ctx.fillRect(ox + 15 - legSwing, by + 27, 4, 2);
    } else {
      const lOff = legSwing > 0 ? 1 : 0;
      const rOff = legSwing < 0 ? 1 : 0;
      ctx.fillRect(ox + 10, by + 22 - lOff, 5, 7);
      ctx.fillRect(ox + 17, by + 22 - rOff, 5, 7);
      ctx.fillStyle = cfg.pants;
      ctx.fillRect(ox + 11, by + 22 - lOff, 3, 5);
      ctx.fillRect(ox + 18, by + 22 - rOff, 3, 5);
      ctx.fillStyle = cfg.shoes;
      ctx.fillRect(ox + 11, by + 27 - lOff, 3, 2);
      ctx.fillRect(ox + 18, by + 27 - rOff, 3, 2);
    }

    // Tronco / Roupa
    ctx.fillStyle = '#11101a';
    ctx.fillRect(ox + 9, by + 13, 14, 10);
    ctx.fillStyle = cfg.shirt;
    ctx.fillRect(ox + 10, by + 14, 12, 8);
    ctx.fillStyle = cfg.shirtShade;
    ctx.fillRect(ox + 10, by + 19, 12, 3);

    // Detalhe de roupa por personagem
    if (cfg.crossGold && dir !== 'up') {
      // Cruz dourada no peito do Seminarista Alves
      ctx.fillStyle = cfg.crossGold;
      ctx.fillRect(ox + 15, by + 15, 2, 5);
      ctx.fillRect(ox + 14, by + 16, 4, 2);
    }
    if (cfg.hooded) {
      // Manto cósmico de O Vigia
      ctx.fillStyle = '#dbe9ff';
      ctx.fillRect(ox + 10, by + 14, 12, 1);
      ctx.fillRect(ox + 15, by + 15, 2, 7);
    }

    // Braços
    const armY = pose === 'attack' ? by + 13 : by + 14;
    ctx.fillStyle = cfg.weaponType === 'cardboard_club' ? '#c98f4b' : cfg.skin;
    if (dir === 'side') {
      ctx.fillRect(ox + 18, armY, 4, 5);
    } else {
      ctx.fillRect(ox + 7, armY, 3, 6);
      ctx.fillStyle = cfg.skin;
      ctx.fillRect(ox + 22, armY, 3, 6);
    }

    // Cabeça
    ctx.fillStyle = '#11101a';
    ctx.fillRect(ox + 9, by + 3, 14, 11);

    if (cfg.hooded) {
      // Capuz cósmico de O Vigia
      ctx.fillStyle = cfg.shirt;
      ctx.fillRect(ox + 10, by + 4, 12, 9);
      if (dir !== 'up') {
        ctx.fillStyle = '#0a0d1c';
        ctx.fillRect(ox + 12, by + 6, 8, 6);
        // Olho cósmico prateado brilhante
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 14, by + 8, 4, 2);
        ctx.fillStyle = '#75c4f0';
        ctx.fillRect(ox + 15, by + 8, 2, 2);
      }
    } else {
      // Rosto e Cabelo
      ctx.fillStyle = cfg.skin;
      ctx.fillRect(ox + 10, by + 5, 12, 8);
      ctx.fillStyle = cfg.skinShade;
      ctx.fillRect(ox + 10, by + 12, 12, 1);

      // Cabelo topo
      ctx.fillStyle = cfg.hair;
      ctx.fillRect(ox + 9, by + 3, 14, 4);
      if (cfg.hairSpiky) {
        ctx.fillRect(ox + 10, by + 1, 3, 2);
        ctx.fillRect(ox + 15, by + 1, 3, 2);
        ctx.fillRect(ox + 20, by + 2, 2, 2);
      }
      if (cfg.slickHair) {
        ctx.fillRect(ox + 9, by + 3, 15, 3);
        ctx.fillRect(ox + 21, by + 5, 2, 3);
      }

      if (dir === 'up') {
        ctx.fillStyle = cfg.hair;
        ctx.fillRect(ox + 10, by + 5, 12, cfg.longHair ? 11 : 7);
      } else if (dir === 'side') {
        ctx.fillStyle = cfg.hair;
        ctx.fillRect(ox + 9, by + 5, 5, cfg.longHair ? 10 : 6);
        // Olho lateral
        ctx.fillStyle = '#14121d';
        ctx.fillRect(ox + 19, by + 8, 2, 2);
        if (cfg.glasses) {
          ctx.fillStyle = cfg.glasses;
          ctx.fillRect(ox + 18, by + 8, 4, 2);
        }
      } else {
        // Frente (down)
        if (cfg.longHair) {
          ctx.fillStyle = cfg.hair;
          ctx.fillRect(ox + 9, by + 6, 2, 9);
          ctx.fillRect(ox + 21, by + 6, 2, 9);
        }
        // Olhos
        ctx.fillStyle = '#14121d';
        ctx.fillRect(ox + 12, by + 8, 2, 2);
        ctx.fillRect(ox + 18, by + 8, 2, 2);

        if (cfg.glasses) {
          ctx.strokeStyle = cfg.glasses;
          ctx.lineWidth = 1;
          ctx.strokeRect(ox + 11.5, by + 7.5, 3, 3);
          ctx.strokeRect(ox + 17.5, by + 7.5, 3, 3);
          ctx.fillStyle = cfg.glasses;
          ctx.fillRect(ox + 15, by + 8, 2, 1);
        }
      }

      // Fones de ouvido de Marya
      if (cfg.headphones) {
        ctx.fillStyle = cfg.headphones;
        if (dir === 'side') {
          ctx.fillRect(ox + 14, by + 3, 3, 7);
          ctx.fillRect(ox + 13, by + 7, 4, 4);
        } else {
          ctx.fillRect(ox + 8, by + 7, 2, 4);
          ctx.fillRect(ox + 22, by + 7, 2, 4);
          ctx.fillRect(ox + 9, by + 2, 14, 2);
        }
      }
    }

    // Arma visível durante pose de ataque ou ultimate
    if (pose === 'attack' || pose === 'ultimate') {
      this.drawWeaponOverlay(ctx, ox, by, cfg, dir, step);
    }

    ctx.restore();
  },

  drawWeaponOverlay(ctx, ox, by, cfg, dir, step) {
    const wx = dir === 'side' ? ox + 22 : ox + 21;
    const wy = dir === 'up' ? by + 4 : by + 13;

    switch (cfg.weaponType) {
      case 'cardboard_club':
        // Manopla de papelão no braço esq + Pedaço de pau na direita
        ctx.fillStyle = '#d49b57';
        ctx.fillRect(ox + 5, by + 13, 5, 6);
        ctx.fillStyle = '#75481e';
        ctx.fillRect(wx, wy - 4, 4, 12);
        break;
      case 'hologram':
        // Arma holográfica metamorfa ciano
        ctx.fillStyle = '#5ce1e6';
        if (step % 3 === 0) ctx.fillRect(wx, wy - 6, 3, 12);
        else if (step % 3 === 1) ctx.fillRect(wx, wy - 8, 2, 15);
        else ctx.fillRect(wx - 2, wy - 7, 7, 6);
        break;
      case 'electric_whip':
        // Chicote elétrico com lâminas
        ctx.fillStyle = '#66f0ff';
        ctx.fillRect(wx, wy, 7, 2);
        ctx.fillRect(wx + 5, wy - 3, 3, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(wx + 2, wy, 2, 2);
        break;
      case 'templar_light':
        // Espada da Luz Templária & Escudo da Cruz Dourada
        ctx.fillStyle = '#ffe14d';
        ctx.fillRect(ox + 5, by + 13, 5, 7);
        ctx.fillStyle = '#fff9c4';
        ctx.fillRect(wx, wy - 7, 3, 12);
        break;
      case 'book_pistol':
        // Livro de Magias + Pistola de Fogo
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(ox + 5, by + 14, 4, 5);
        ctx.fillStyle = '#ff6b35';
        ctx.fillRect(wx, wy, 6, 3);
        break;
      case 'laser_grimoire':
        // Pistola de Raios Laser + feixe
        ctx.fillStyle = '#4a3d66';
        ctx.fillRect(wx, wy, 5, 3);
        ctx.fillStyle = '#ff3864';
        ctx.fillRect(wx + 5, wy + 1, 4, 1);
        break;
      case 'cosmic_threads':
        // Fios de luz prateados de O Vigia
        ctx.fillStyle = '#e8f4ff';
        ctx.fillRect(ox + 3, wy - 2, 26, 2);
        ctx.fillRect(ox + 15, by + 1, 2, 26);
        break;
      default:
        ctx.fillStyle = '#5ce1e6';
        ctx.fillRect(wx, wy - 6, 3, 11);
        break;
    }
  },

  ensureHeroAnimations(scene, sheetKey) {
    const anims = scene.anims;
    const create = (key, start, end, frameRate, repeat) => {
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
   * Gera spritesheet 'portraits_ep1' (12 retratos 32x32 = 384x32) em pixel art 16-bit.
   */
  ensurePortraits(scene) {
    const key = 'portraits_ep1';
    if (scene.textures.exists(key)) return;

    const count = 12;
    const canvasTex = scene.textures.createCanvas(key, count * 32, 32);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;

    const drawBust = (idx, bgTop, bgBot, opts) => {
      const ox = idx * 32;
      const grad = ctx.createLinearGradient(ox, 0, ox, 32);
      grad.addColorStop(0, bgTop);
      grad.addColorStop(1, bgBot);
      ctx.fillStyle = grad;
      ctx.fillRect(ox, 0, 32, 32);

      if (opts.kind === 'vigia') {
        // O Vigia: capuz prateado-cósmico + olho cósmico brilhante e fios de luz
        ctx.strokeStyle = 'rgba(200, 235, 255, 0.45)';
        ctx.beginPath();
        ctx.moveTo(ox + 2, 6); ctx.lineTo(ox + 30, 24);
        ctx.moveTo(ox + 30, 5); ctx.lineTo(ox + 2, 26);
        ctx.stroke();

        ctx.fillStyle = '#141d3b';
        ctx.fillRect(ox + 6, 5, 20, 27);
        ctx.fillStyle = '#25366b';
        ctx.fillRect(ox + 8, 4, 16, 20);
        ctx.fillStyle = '#080b17';
        ctx.fillRect(ox + 10, 9, 12, 10);
        // Olho cósmico prateado no centro
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 12, 13, 8, 3);
        ctx.fillStyle = '#75c4f0';
        ctx.fillRect(ox + 14, 12, 4, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 15, 13, 2, 3);
        return;
      }

      if (opts.kind === 'arquiteto') {
        // O Arquiteto: geometria sombria e olhos como estrelas mortas
        ctx.fillStyle = '#12081f';
        ctx.fillRect(ox + 5, 4, 22, 28);
        ctx.strokeStyle = '#d080ff';
        ctx.strokeRect(ox + 6.5, 5.5, 19, 21);
        ctx.fillStyle = '#05020a';
        ctx.fillRect(ox + 9, 9, 14, 12);
        ctx.fillStyle = '#ff4d6d';
        ctx.fillRect(ox + 11, 13, 3, 2);
        ctx.fillRect(ox + 18, 13, 3, 2);
        return;
      }

      if (opts.kind === 'fragmento') {
        // O Fragmento: massa pulsante de tinta negra e estática
        ctx.fillStyle = '#120b1c';
        ctx.fillRect(ox + 4, 5, 24, 25);
        ctx.fillStyle = '#9b4dcc';
        ctx.fillRect(ox + 7, 8, 18, 18);
        ctx.fillStyle = '#0f0e17';
        ctx.fillRect(ox + 9, 10, 14, 14);
        ctx.fillStyle = '#5ce1e6';
        ctx.fillRect(ox + 10, 13, 4, 3);
        ctx.fillRect(ox + 18, 12, 4, 4);
        ctx.fillStyle = '#ff4d5a';
        ctx.fillRect(ox + 12, 20, 8, 2);
        return;
      }

      if (opts.kind === 'sistema') {
        ctx.fillStyle = '#ffe14d';
        ctx.fillRect(ox + 9, 7, 14, 18);
        ctx.fillStyle = '#181a33';
        ctx.fillRect(ox + 11, 9, 10, 14);
        ctx.fillStyle = '#5ce1e6';
        ctx.fillRect(ox + 13, 12, 6, 2);
        ctx.fillRect(ox + 13, 16, 6, 2);
        return;
      }

      // Retrato humano 16-bit detalhado
      // Ombros
      ctx.fillStyle = opts.shirt;
      ctx.fillRect(ox + 5, 22, 22, 10);
      // Pescoço e rosto
      ctx.fillStyle = opts.skin;
      ctx.fillRect(ox + 9, 8, 14, 14);
      ctx.fillStyle = opts.skinShade;
      ctx.fillRect(ox + 9, 20, 14, 2);

      // Cabelo
      ctx.fillStyle = opts.hair;
      ctx.fillRect(ox + 8, 4, 16, 6);
      if (opts.spiky) {
        ctx.fillRect(ox + 9, 2, 3, 2);
        ctx.fillRect(ox + 15, 1, 4, 3);
        ctx.fillRect(ox + 21, 2, 3, 2);
      }
      if (opts.longHair) {
        ctx.fillRect(ox + 7, 8, 3, 16);
        ctx.fillRect(ox + 22, 8, 3, 16);
      }

      // Olhos e expressão
      ctx.fillStyle = '#181424';
      ctx.fillRect(ox + 11, 13, 3, 3);
      ctx.fillRect(ox + 18, 13, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + 11, 13, 1, 1);
      ctx.fillRect(ox + 18, 13, 1, 1);

      // Sobrancelhas / boca
      ctx.fillStyle = opts.hair;
      ctx.fillRect(ox + 11, 11, 3, 1);
      ctx.fillRect(ox + 18, 11, 3, 1);
      ctx.fillStyle = opts.smile ? '#ffffff' : '#8c4a3c';
      ctx.fillRect(ox + 14, 18, 4, 1);

      if (opts.glasses) {
        ctx.strokeStyle = '#8be9fd';
        ctx.strokeRect(ox + 10.5, 12.5, 4, 4);
        ctx.strokeRect(ox + 17.5, 12.5, 4, 4);
      }
      if (opts.headphones) {
        ctx.fillStyle = '#5ce1e6';
        ctx.fillRect(ox + 6, 11, 2, 6);
        ctx.fillRect(ox + 24, 11, 2, 6);
        ctx.fillRect(ox + 8, 3, 16, 2);
      }
      if (opts.cross) {
        ctx.fillStyle = '#ffe14d';
        ctx.fillRect(ox + 15, 24, 2, 6);
        ctx.fillRect(ox + 13, 25, 6, 2);
      }
    };

    drawBust(EP1_PORTRAITS.LIMA, '#1b3b75', '#0f1d3d', { skin: '#f2c29b', skinShade: '#d49b72', hair: '#2a1d17', shirt: '#2c64c7', smile: true });
    drawBust(EP1_PORTRAITS.ACEROLA, '#6e2310', '#2e0d05', { skin: '#e6ad82', skinShade: '#c4885c', hair: '#1f1612', shirt: '#d95326', spiky: true, smile: true });
    drawBust(EP1_PORTRAITS.JASON, '#145232', '#0b2919', { skin: '#f0be95', skinShade: '#cf976d', hair: '#4a2e1b', shirt: '#269e5a', smile: true });
    drawBust(EP1_PORTRAITS.MARYA, '#241a45', '#110b24', { skin: '#f5cbb0', skinShade: '#d6a283', hair: '#1b1626', shirt: '#3c2a5c', longHair: true, headphones: true });
    drawBust(EP1_PORTRAITS.ALVES, '#5e4512', '#2b1e06', { skin: '#ebba92', skinShade: '#c9936a', hair: '#291d14', shirt: '#f0f2f7', smile: true, cross: true });
    drawBust(EP1_PORTRAITS.ANDREY, '#1a3668', '#0d1b36', { skin: '#f5ccb0', skinShade: '#d4a383', hair: '#3b271a', shirt: '#32549c', glasses: true });
    drawBust(EP1_PORTRAITS.MV, '#36144f', '#160724', { skin: '#f3cab0', skinShade: '#cfa082', hair: '#18131f', shirt: '#2a183b' });
    drawBust(EP1_PORTRAITS.VIGIA, '#16244f', '#070b1c', { kind: 'vigia' });
    drawBust(EP1_PORTRAITS.ARQUITETO, '#280a3d', '#090212', { kind: 'arquiteto' });
    drawBust(EP1_PORTRAITS.FRAGMENTO, '#301042', '#0c0414', { kind: 'fragmento' });
    drawBust(EP1_PORTRAITS.SISTEMA, '#1e2c6b', '#10163b', { kind: 'sistema' });
    drawBust(EP1_PORTRAITS.ALUNO, '#27496d', '#142850', { skin: '#ecc19c', skinShade: '#c99770', hair: '#3d2817', shirt: '#4682b4', smile: true });

    canvasTex.refresh();
    const texture = scene.textures.get(key);
    for (let i = 0; i < count; i++) {
      texture.add(i, 0, i * 32, 0, 32, 32);
    }
  },

  /**
   * Gera texturas de nuvens alaranjadas/roxas e horizonte de árvores para o
   * Parallax Scrolling em 4 camadas (Céu/Nuvens/Fendas, Horizonte/Árvores, Arquitetura, Chão).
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
