/**
 * AranhaversoRenderer: Renderizador Pixel-Art 16-bit SNES para o Episódio 3
 * ("O Espelho do Aranhaverso — Nova Teia") e gerador procedural de sprites
 * para Patrulhas de Aranhas, Aranha-2099, Aranha-Punk e os 7 Chefes Espelho.
 */

import { PALETTE } from '../data/palette.js';

function createPixelSprite(scene, key, drawFn, size = 32) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, size, size);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, size, size);
  drawFn(ctx, size);
  tex.refresh();
}

const OUTLINE = '#131024';

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawSpiderHeroBase(ctx, cfg) {
  const suit = cfg.suit || '#2a2255';
  const suitHi = cfg.suitHi || suit;
  const suitShade = cfg.suitShade || '#171230';
  const pants = cfg.pants || '#1b1d2e';
  const pantsShade = cfg.pantsShade || '#101220';
  const boots = cfg.boots || '#111320';
  const bootTrim = cfg.bootTrim || cfg.emblem || '#ff3355';
  const arms = cfg.arms || suit;
  const head = cfg.head || suit;
  const headHi = cfg.headHi || suitHi;
  const emblem = cfg.emblem || '#ff3355';
  const eyes = cfg.eyes || '#ffffff';
  const eyeRim = cfg.eyeRim || OUTLINE;

  // Sombra elíptica no chão
  px(ctx, 8, 28, 16, 3, 'rgba(10, 8, 22, 0.42)');

  // Camada traseira (capas, asas, braços mecânicos, auras)
  if (cfg.backExtra) cfg.backExtra(ctx);

  // Pernas atléticas com sombreamento e botas estilizadas
  px(ctx, 10, 21, 5, 9, OUTLINE);
  px(ctx, 17, 21, 5, 9, OUTLINE);
  px(ctx, 11, 21, 3, 5, pants);
  px(ctx, 11, 21, 1, 5, pantsShade);
  px(ctx, 18, 21, 3, 5, pants);
  px(ctx, 20, 21, 1, 5, pantsShade);
  // Botas com cano e detalhe
  px(ctx, 9, 26, 6, 4, OUTLINE);
  px(ctx, 17, 26, 6, 4, OUTLINE);
  px(ctx, 10, 27, 4, 2, boots);
  px(ctx, 18, 27, 4, 2, boots);
  px(ctx, 11, 26, 3, 1, bootTrim);
  px(ctx, 18, 26, 3, 1, bootTrim);

  // Torso heroico (ombros mais largos, cintura afunilada)
  px(ctx, 8, 12, 16, 10, OUTLINE);
  px(ctx, 9, 13, 14, 8, suit);
  // Sombreamento lateral e destaque peitoral
  px(ctx, 9, 13, 2, 8, suitShade);
  px(ctx, 21, 13, 2, 8, suitShade);
  px(ctx, 11, 13, 10, 2, suitHi);
  // Cinto tático
  px(ctx, 9, 19, 14, 2, cfg.belt || suitShade);
  px(ctx, 14, 19, 4, 2, emblem);

  // Emblema Aranha estilizado no peito
  px(ctx, 14, 14, 4, 4, emblem);
  px(ctx, 12, 14, 2, 1, emblem);
  px(ctx, 18, 14, 2, 1, emblem);
  px(ctx, 11, 16, 3, 1, emblem);
  px(ctx, 18, 16, 3, 1, emblem);
  px(ctx, 12, 17, 2, 1, emblem);
  px(ctx, 18, 17, 2, 1, emblem);

  // Braços articulados com luvas/ombreiras
  px(ctx, 5, 13, 4, 9, OUTLINE);
  px(ctx, 23, 13, 4, 9, OUTLINE);
  px(ctx, 6, 14, 2, 4, arms);
  px(ctx, 24, 14, 2, 4, arms);
  px(ctx, 6, 18, 2, 3, cfg.gloves || bootTrim);
  px(ctx, 24, 18, 2, 3, cfg.gloves || bootTrim);

  // Cabeça / Máscara Aranha arredondada
  px(ctx, 10, 2, 12, 1, OUTLINE);
  px(ctx, 9, 3, 14, 9, OUTLINE);
  px(ctx, 10, 12, 12, 1, OUTLINE);
  px(ctx, 10, 3, 12, 9, head);
  px(ctx, 11, 3, 10, 2, headHi);
  px(ctx, 10, 10, 12, 2, suitShade);

  // Orelhinhas de gato opcionais (para Dz-Aranha)
  if (cfg.catEars) {
    px(ctx, 9, 0, 4, 4, OUTLINE);
    px(ctx, 19, 0, 4, 4, OUTLINE);
    px(ctx, 10, 1, 2, 3, headHi);
    px(ctx, 20, 1, 2, 3, headHi);
    px(ctx, 11, 2, 1, 1, emblem);
    px(ctx, 20, 2, 1, 1, emblem);
  }

  // Lentes angulares estilo Aranhaverso (contorno escuro + lente brilhante inclinada)
  px(ctx, 10, 6, 5, 4, eyeRim);
  px(ctx, 17, 6, 5, 4, eyeRim);
  // Lente esquerda inclinada
  px(ctx, 11, 7, 3, 2, eyes);
  px(ctx, 11, 6, 2, 1, eyes);
  // Lente direita inclinada
  px(ctx, 18, 7, 3, 2, eyes);
  px(ctx, 19, 6, 2, 1, eyes);
  // Reflexo branco nas lentes
  px(ctx, 11, 7, 1, 1, '#ffffff');
  px(ctx, 20, 7, 1, 1, '#ffffff');

  if (cfg.extra) cfg.extra(ctx);
}

export const AranhaversoRenderer = {
  ensureEp3Sprites(scene) {
    // 1. Patrulha de Aranhas (guardas stealth táticos)
    createPixelSprite(scene, 'ep3_patrulha', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#2e1a42',
        suitHi: '#4a2b69',
        suitShade: '#190d26',
        pants: '#1a1026',
        boots: '#110b1a',
        bootTrim: '#ff3b5c',
        emblem: '#ff3b5c',
        head: '#261438',
        headHi: '#3d2259',
        eyes: '#ff4d5a',
        extra: (c) => {
          // Ombreiras táticas e visor de patrulha
          px(c, 7, 12, 3, 2, '#5c3b7a');
          px(c, 22, 12, 3, 2, '#5c3b7a');
          px(c, 15, 5, 2, 1, '#ff3b5c');
        },
      });
    });

    // 2. Aranha-2099
    createPixelSprite(scene, 'ep3_aranha_2099', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#18307a',
        suitHi: '#2c52bd',
        suitShade: '#0d1b4a',
        pants: '#102054',
        boots: '#0c1538',
        bootTrim: '#ff2b4a',
        emblem: '#ff2b4a',
        head: '#18307a',
        headHi: '#2c52bd',
        eyes: '#ff4055',
        backExtra: (c) => {
          // Capa de teia laser translúcida vermelha nas costas
          px(c, 2, 11, 5, 14, 'rgba(255, 43, 74, 0.55)');
          px(c, 25, 11, 5, 14, 'rgba(255, 43, 74, 0.55)');
          px(c, 3, 12, 3, 12, 'rgba(255, 120, 140, 0.45)');
          px(c, 26, 12, 3, 12, 'rgba(255, 120, 140, 0.45)');
        },
        extra: (c) => {
          // Garras vermelhas nos antebraços
          px(c, 4, 17, 2, 4, '#ff2b4a');
          px(c, 26, 17, 2, 4, '#ff2b4a');
        },
      });
    });

    // 3. Aranha-Punk
    createPixelSprite(scene, 'ep3_aranha_punk', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#262b42',
        suitHi: '#3d4566',
        suitShade: '#151829',
        pants: '#1b1d2e',
        boots: '#1a1219',
        bootTrim: '#ff4da6',
        arms: '#c91e3a',
        emblem: '#ff4da6',
        head: '#d4203e',
        headHi: '#ff4d6a',
        eyes: '#ffffff',
        extra: (c) => {
          // Espinhos metálicos do moicano punk
          px(c, 14, 0, 4, 4, '#ffe14d');
          px(c, 15, 0, 2, 2, '#ffffff');
          px(c, 10, 1, 3, 3, '#ffe14d');
          px(c, 19, 1, 3, 3, '#ffe14d');
          // Tachas na jaqueta denim
          px(c, 10, 13, 1, 1, '#e0e6f5');
          px(c, 21, 13, 1, 1, '#e0e6f5');
          // Guitarra elétrica estilizada
          px(c, 22, 15, 9, 7, OUTLINE);
          px(c, 23, 16, 7, 5, '#ff3b5c');
          px(c, 24, 17, 3, 3, '#ffffff');
          px(c, 26, 8, 3, 8, OUTLINE);
          px(c, 27, 9, 1, 7, '#e0e6f5');
        },
      });
    });

    // 4. [Duelo 1] DZ-ARANHA (Variante Aranhaverso felina de Dz)
    createPixelSprite(scene, 'ep3_boss_lima_aranha', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#d12640',
        suitHi: '#ff4d67',
        suitShade: '#871426',
        pants: '#1d4099',
        pantsShade: '#112661',
        boots: '#c9243c',
        bootTrim: '#5ce1e6',
        emblem: '#5ce1e6',
        head: '#d92942',
        headHi: '#ff526b',
        eyes: '#5ce1e6',
        catEars: true,
        extra: (c) => {
          // Lançadores de teia de grafite ciano nos pulsos + brilho
          px(c, 4, 18, 5, 3, OUTLINE);
          px(c, 5, 19, 3, 1, '#5ce1e6');
          px(c, 23, 18, 5, 3, OUTLINE);
          px(c, 24, 19, 3, 1, '#5ce1e6');
          px(c, 3, 21, 2, 4, 'rgba(92, 225, 230, 0.7)');
          px(c, 27, 21, 2, 4, 'rgba(92, 225, 230, 0.7)');
        },
      });
    });

    // 5. [Duelo 2] MV-ARMADURA (Iron-Spider / Armadura Tecnológica Violeta)
    createPixelSprite(scene, 'ep3_boss_mv_armadura', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#522c7a',
        suitHi: '#7b48b0',
        suitShade: '#2c1545',
        pants: '#311a4d',
        boots: '#59637d',
        bootTrim: '#d080ff',
        arms: '#7f8ca8',
        gloves: '#d080ff',
        emblem: '#d080ff',
        head: '#636e8a',
        headHi: '#9ca7c2',
        eyes: '#ff4d5a',
        backExtra: (c) => {
          // Pernas mecânicas de Iron-Spider saindo das costas
          px(c, 2, 5, 3, 9, OUTLINE);
          px(c, 3, 6, 1, 7, '#d080ff');
          px(c, 5, 11, 4, 2, '#9ca7c2');
          px(c, 27, 5, 3, 9, OUTLINE);
          px(c, 28, 6, 1, 7, '#d080ff');
          px(c, 23, 11, 4, 2, '#9ca7c2');
        },
        extra: (c) => {
          // Ombreiras blindadas + reator arc-ciano no peito
          px(c, 5, 11, 6, 4, OUTLINE);
          px(c, 6, 12, 4, 2, '#9ca7c2');
          px(c, 21, 11, 6, 4, OUTLINE);
          px(c, 22, 12, 4, 2, '#9ca7c2');
          px(c, 14, 15, 4, 3, '#5ce1e6');
          px(c, 15, 16, 2, 1, '#ffffff');
        },
      });
    });

    // 6. [Duelo 3] MARYA-ENERGIA (Forma de Alta Tensão Voltaica)
    createPixelSprite(scene, 'ep3_boss_marya_energia', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#124669',
        suitHi: '#2475ab',
        suitShade: '#092438',
        pants: '#0b2940',
        boots: '#0d3654',
        bootTrim: '#66f0ff',
        emblem: '#66f0ff',
        head: '#1c6391',
        headHi: '#42a5db',
        eyes: '#ffffff',
        backExtra: (c) => {
          // Aura elétrica e raios flutuantes ao redor
          px(c, 3, 5, 3, 18, 'rgba(102, 240, 255, 0.35)');
          px(c, 26, 5, 3, 18, 'rgba(102, 240, 255, 0.35)');
          px(c, 9, 1, 14, 3, 'rgba(102, 240, 255, 0.5)');
        },
        extra: (c) => {
          // Raios zigue-zague ciano/branco
          px(c, 3, 8, 2, 5, '#66f0ff');
          px(c, 4, 12, 2, 4, '#ffffff');
          px(c, 27, 9, 2, 5, '#66f0ff');
          px(c, 26, 13, 2, 4, '#ffffff');
          px(c, 13, 1, 6, 1, '#ffffff');
        },
      });
    });

    // 7. [Duelo 4] ALVES-ESPADA (Paladino Dourado do Espelho)
    createPixelSprite(scene, 'ep3_boss_alves_espada', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#b5671f',
        suitHi: '#f0a83a',
        suitShade: '#69370c',
        pants: '#4a2b13',
        boots: '#8c4c14',
        bootTrim: '#ffe14d',
        emblem: '#ffe14d',
        head: '#e89d24',
        headHi: '#ffd95e',
        eyes: '#fffce0',
        backExtra: (c) => {
          // Capa sagrada branca/dourada
          px(c, 6, 13, 20, 13, OUTLINE);
          px(c, 7, 14, 18, 11, '#f2f5fa');
          px(c, 7, 23, 18, 2, '#ffe14d');
        },
        extra: (c) => {
          // Crista templária no elmo + Grande Espada Sagrada
          px(c, 15, 0, 2, 4, '#ffe14d');
          px(c, 25, 2, 5, 19, OUTLINE);
          px(c, 26, 3, 3, 16, '#ffe14d');
          px(c, 27, 4, 1, 13, '#ffffff');
          px(c, 23, 17, 8, 3, OUTLINE);
          px(c, 24, 18, 6, 1, '#fff3a6');
        },
      });
    });

    // 8. [Duelo 5] ACEROLA-MANOPLA (Juggernaut-Aranha das Manoplas)
    createPixelSprite(scene, 'ep3_boss_acerola_manopla', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#c94716',
        suitHi: '#ff7038',
        suitShade: '#752508',
        pants: '#3a2218',
        boots: '#592c17',
        bootTrim: '#ffe14d',
        emblem: '#ffe14d',
        head: '#e05d28',
        headHi: '#ff8a54',
        eyes: '#ffe14d',
        extra: (c) => {
          // Manoplas colossais blindadas com núcleo incandescente
          px(c, 1, 14, 8, 10, OUTLINE);
          px(c, 2, 15, 6, 8, '#eb9f26');
          px(c, 2, 15, 6, 2, '#ffe14d');
          px(c, 3, 18, 4, 3, '#ff3b5c');
          px(c, 4, 19, 2, 1, '#ffffff');

          px(c, 23, 14, 8, 10, OUTLINE);
          px(c, 24, 15, 6, 8, '#eb9f26');
          px(c, 24, 15, 6, 2, '#ffe14d');
          px(c, 25, 18, 4, 3, '#ff3b5c');
          px(c, 26, 19, 2, 1, '#ffffff');
        },
      });
    });

    // 9. [Duelo 6] JASON-HOLOGRAMA (Aranha de Luz Sólida)
    createPixelSprite(scene, 'ep3_boss_jason_holograma', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#1d7d48',
        suitHi: '#42cf7e',
        suitShade: '#0e4728',
        pants: '#124a2b',
        boots: '#0e3620',
        bootTrim: '#5ce1e6',
        emblem: '#9ee663',
        head: '#28a35d',
        headHi: '#5ce1e6',
        eyes: '#5ce1e6',
        extra: (c) => {
          // Linhas de scan holográfico + pixels flutuantes
          px(c, 7, 9, 18, 1, 'rgba(92, 225, 230, 0.65)');
          px(c, 6, 15, 20, 1, 'rgba(158, 230, 99, 0.55)');
          px(c, 8, 21, 16, 1, 'rgba(92, 225, 230, 0.65)');
          px(c, 4, 6, 2, 2, '#5ce1e6');
          px(c, 26, 11, 2, 2, '#9ee663');
        },
      });
    });

    // 10. [Duelo 7] ANDREY-LIVRO (Mago-Aranha Rúnico)
    createPixelSprite(scene, 'ep3_boss_andrey_livro', (ctx) => {
      drawSpiderHeroBase(ctx, {
        suit: '#243e85',
        suitHi: '#4369cc',
        suitShade: '#13214a',
        pants: '#162452',
        boots: '#111a3b',
        bootTrim: '#75c4f0',
        emblem: '#75c4f0',
        head: '#2d4fa6',
        headHi: '#5580e8',
        eyes: '#ffe14d',
        backExtra: (c) => {
          // Manto arcano azul-real com borda dourada
          px(c, 6, 13, 20, 13, OUTLINE);
          px(c, 7, 14, 18, 11, '#1c2f66');
          px(c, 7, 23, 18, 2, '#75c4f0');
        },
        extra: (c) => {
          // Grimório Rúnico flutuando aberto com aura violeta/dourada
          px(c, 22, 6, 9, 11, 'rgba(208, 128, 255, 0.35)');
          px(c, 23, 7, 8, 10, OUTLINE);
          px(c, 24, 8, 6, 8, '#7b2cbf');
          px(c, 25, 9, 4, 6, '#fff3c4');
          px(c, 26, 10, 2, 1, '#ff4d5a');
          px(c, 26, 12, 2, 1, '#5ce1e6');
        },
      });
    });

    // 11. Transmissor da Torre (Missão Secundária 5)
    createPixelSprite(scene, 'ep3_transmissor', (ctx) => {
      px(ctx, 8, 27, 16, 3, 'rgba(10, 8, 22, 0.45)');
      px(ctx, 8, 14, 16, 14, OUTLINE);
      px(ctx, 9, 15, 14, 12, '#242854');
      px(ctx, 10, 15, 12, 2, '#414a8a');
      px(ctx, 11, 9, 10, 10, OUTLINE);
      px(ctx, 12, 10, 8, 8, '#7b2cbf');
      px(ctx, 13, 11, 6, 2, '#d080ff');
      px(ctx, 14, 2, 4, 9, OUTLINE);
      px(ctx, 15, 3, 2, 7, '#ff4d5a');
      px(ctx, 14, 2, 4, 3, '#ff8090');
      px(ctx, 12, 19, 8, 5, '#121633');
      px(ctx, 13, 20, 6, 3, '#5ce1e6');
      px(ctx, 14, 21, 2, 1, '#ffffff');
    });
  },

  /**
   * Renderiza a arte ambiental 16-bit de cada mapa de Nova Teia / Aranhaverso.
   */
  decorateMap(scene, mapId, W, H, mapData) {
    const objs = [];
    const addGfx = (depth = 1) => {
      const g = scene.add.graphics().setDepth(depth);
      objs.push(g);
      return g;
    };

    if (mapId === 'ep3_beco_neon') {
      this.drawBecoNeon(scene, addGfx, objs, W, H, mapData);
    } else if (mapId === 'ep3_telhados_nova_teia') {
      this.drawTelhados(scene, addGfx, objs, W, H, mapData);
    } else if (mapId === 'ep3_torre_servidores') {
      this.drawTorreServidores(scene, addGfx, objs, W, H, mapData);
    } else if (mapId === 'ep3_torre_laboratorio') {
      this.drawTorreLaboratorio(scene, addGfx, objs, W, H, mapData);
    } else if (mapId === 'ep3_praca_espelhos') {
      this.drawPracaEspelhos(scene, addGfx, objs, W, H, mapData);
    }

    this.drawBuildings(scene, addGfx, mapData);

    // Desenha sombras furtivas (para clareza visual do jogador)
    if (mapData?.shadows?.length) {
      const sg = addGfx(2);
      mapData.shadows.forEach((sh) => {
        sg.fillStyle(0x060611, 0.56);
        sg.fillRect(sh.x, sh.y, sh.w, sh.h);
        sg.lineStyle(1, 0x5a2d7d, 0.45);
        sg.strokeRect(sh.x, sh.y, sh.w, sh.h);
      });
    }

    // Desenha Vigas Elevadas (pontos de gancho de Marya)
    if (mapData?.grappleBeams?.length) {
      const bg = addGfx(6);
      mapData.grappleBeams.forEach((b) => {
        bg.fillStyle(0x66f0ff, 0.9);
        bg.fillRect(b.x - 6, b.y - 6, 12, 12);
        bg.lineStyle(2, PALETTE.BRIGHT_GOLD, 0.95);
        bg.strokeRect(b.x - 8, b.y - 8, 16, 16);
        // Linha tracejada mostrando destino do gancho
        bg.lineStyle(1, 0x66f0ff, 0.45);
        bg.lineBetween(b.x, b.y, b.targetX, b.targetY);
      });
    }

    return objs;
  },

  /** Paredes internas viram prédios: fachada, janelas acesas e beiral néon. */
  drawBuildings(scene, addGfx, mapData) {
    const grid = mapData?.grid;
    if (!grid) return;
    const g = addGfx(3);
    const lights = addGfx(4);
    for (let r = 1; r < grid.length - 1; r += 1) {
      for (let c = 1; c < grid[r].length - 1; c += 1) {
        if (grid[r][c] !== 1) continue;
        const x = c * 16;
        const y = r * 16;
        g.fillStyle(0x2b2f55, 1).fillRect(x, y, 16, 16);
        g.fillStyle(0x1a1d38, 1).fillRect(x, y + 13, 16, 3);
        if (grid[r - 1][c] !== 1) g.fillStyle(0xd080ff, 0.9).fillRect(x, y, 16, 2);
        [3, 10].forEach((dx, i) => {
          const lit = (c * 7 + r * 3 + i) % 4 !== 0;
          const warm = (c + r + i) % 3 === 0;
          lights.fillStyle(lit ? (warm ? 0xffd24d : 0x5ce1e6) : 0x11142a, lit ? 0.85 : 1);
          lights.fillRect(x + dx, y + 5, 3, 5);
        });
      }
    }
    scene.tweens.add({ targets: lights, alpha: 0.6, duration: 900, yoyo: true, repeat: -1 });
  },

  drawBecoNeon(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Asfalto molhado azul-petróleo escuro
    g.fillStyle(0x131626, 1);
    g.fillRect(0, 0, W, H);
    // Poças refletindo néon roxo e ciano
    for (let x = 28; x < W - 24; x += 58) {
      g.fillStyle(x % 2 === 0 ? 0x5a2d7d : 0x1e4d6b, 0.45);
      g.fillEllipse(x, (x * 3) % (H - 40) + 24, 28, 10);
    }
    // Grades de esgoto e faixas urbanas
    g.lineStyle(1, 0x262c47, 0.7);
    for (let x = 16; x < W; x += 32) g.lineBetween(x, 16, x, H - 16);
    for (let y = 16; y < H; y += 32) g.lineBetween(16, y, W - 16, y);

    // Teias metálicas no alto conectando prédios
    const topG = addGfx(18);
    topG.lineStyle(1, 0x9ca7c2, 0.32);
    topG.lineBetween(24, 18, 220, 48);
    topG.lineBetween(150, 18, 420, 62);
    topG.lineBetween(310, 18, 460, 130);

    // Letreiros holográficos néon nas paredes
    const neon1 = scene.add.rectangle(160, 22, 48, 8, 0xd080ff, 0.75).setDepth(5);
    const neon2 = scene.add.rectangle(320, 22, 56, 8, 0x5ce1e6, 0.75).setDepth(5);
    objs.push(neon1, neon2);
    scene.tweens.add({ targets: [neon1, neon2], alpha: 0.25, duration: 140, yoyo: true, repeat: -1, repeatDelay: 1700 });
  },

  drawTelhados(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Concreto de telhado futurista
    g.fillStyle(0x1f2238, 1);
    g.fillRect(0, 0, W, H);
    // Placas metálicas de cobertura
    g.lineStyle(1, 0x33395e, 0.7);
    for (let x = 16; x < W - 16; x += 24) {
      g.lineBetween(x, 16, x, H - 16);
    }
    // Abismos entre prédios (colunas 16-17 e 27-28)
    g.fillStyle(0x090814, 1);
    g.fillRect(16 * 16, 16, 32, 12 * 16);
    g.fillRect(27 * 16, 16, 32, 7 * 16);
    // Luzes da cidade lá embaixo no abismo
    for (let i = 0; i < 18; i += 1) {
      g.fillStyle(i % 2 === 0 ? 0xd080ff : 0x5ce1e6, 0.55);
      g.fillRect(16 * 16 + 4 + (i * 7) % 24, 24 + i * 10, 4, 2);
    }

    // Telão Gigante de Notícias (Cena 3)
    const screen = addGfx(5);
    screen.fillStyle(0x0d1b36, 1);
    screen.fillRect(102, 26, 56, 26);
    screen.lineStyle(2, 0x5ce1e6, 0.95);
    screen.strokeRect(102, 26, 56, 26);
    screen.fillStyle(0xff4d5a, 0.9);
    screen.fillRect(108, 32, 44, 6);
    screen.fillStyle(0x5ce1e6, 0.8);
    screen.fillRect(108, 41, 32, 4);
  },

  drawTorreServidores(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Piso high-tech escuro + passarelas de vidro sobre fibra óptica
    g.fillStyle(0x141326, 1);
    g.fillRect(0, 0, W, H);
    // Cabos de fibra óptica brilhantes sob o piso de vidro
    g.lineStyle(2, 0x9b4dcc, 0.35);
    for (let y = 32; y < H - 16; y += 28) {
      g.lineBetween(16, y, W - 16, y);
    }
    g.lineStyle(1, 0xeb9f26, 0.28);
    for (let x = 40; x < W - 16; x += 48) {
      g.lineBetween(x, 16, x, H - 16);
    }
    // Luzes piscando nos servidores
    const ledG = addGfx(5);
    for (let r = 2; r <= 7; r += 1) {
      ledG.fillStyle(r % 2 === 0 ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET, 0.9);
      ledG.fillRect(10 * 16 + 4, r * 16 + 6, 4, 3);
      ledG.fillRect(11 * 16 + 6, r * 16 + 6, 4, 3);
    }
    for (let r = 3; r <= 12; r += 1) {
      ledG.fillStyle(r % 2 === 0 ? PALETTE.CYAN : PALETTE.BRIGHT_GOLD, 0.9);
      ledG.fillRect(21 * 16 + 5, r * 16 + 6, 4, 3);
    }
  },

  drawTorreLaboratorio(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    g.fillStyle(0x181b34, 1);
    g.fillRect(0, 0, W, H);
    // Grade holográfica do laboratório
    g.lineStyle(1, 0x3b4880, 0.6);
    for (let x = 16; x < W - 16; x += 24) g.lineBetween(x, 16, x, H - 16);
    for (let y = 16; y < H - 16; y += 24) g.lineBetween(16, y, W - 16, y);
    // Plataforma do Elevador Central à direita
    g.fillStyle(0x2b173d, 1);
    g.fillRect(360, 102, 52, 60);
    g.lineStyle(2, PALETTE.CYAN, 0.9);
    g.strokeRect(360, 102, 52, 60);
  },

  drawPracaEspelhos(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Piso da Praça Central em pedra escura futurista
    g.fillStyle(0x161729, 1);
    g.fillRect(0, 0, W, H);

    // Círculo central dos Espelhos Dimensionais
    const cx = W / 2;
    const cy = H / 2;
    g.lineStyle(2, 0x5ce1e6, 0.45);
    g.strokeCircle(cx, cy, 88);
    g.lineStyle(2, 0xd080ff, 0.45);
    g.strokeCircle(cx, cy, 56);
    g.lineStyle(1, PALETTE.BRIGHT_GOLD, 0.35);
    g.strokeCircle(cx, cy, 24);

    // Teias de energia intransponíveis cercando toda a praça
    const webG = addGfx(7);
    webG.lineStyle(2, 0xd080ff, 0.78);
    webG.strokeRect(14, 14, W - 28, H - 28);
    webG.lineStyle(1, 0x5ce1e6, 0.55);
    for (let x = 14; x < W - 14; x += 28) {
      webG.lineBetween(x, 14, x + 14, 24);
      webG.lineBetween(x, H - 14, x + 14, H - 24);
    }
  },
};
