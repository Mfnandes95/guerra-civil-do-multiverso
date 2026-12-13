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

function drawHumanoidBase(ctx, cfg) {
  // Contorno / corpo estilo SNES 32x32
  // Pernas
  ctx.fillStyle = cfg.pants || '#1b1d2e';
  ctx.fillRect(11, 21, 4, 8);
  ctx.fillRect(17, 21, 4, 8);
  // Botas
  ctx.fillStyle = cfg.boots || '#111320';
  ctx.fillRect(10, 27, 5, 3);
  ctx.fillRect(17, 27, 5, 3);
  // Torso
  ctx.fillStyle = cfg.suit || '#2a2255';
  ctx.fillRect(9, 12, 14, 10);
  // Detalhe peitoral / emblema aranha ou energia
  ctx.fillStyle = cfg.emblem || '#ff3355';
  ctx.fillRect(13, 14, 6, 4);
  ctx.fillRect(11, 15, 2, 2);
  ctx.fillRect(19, 15, 2, 2);
  // Braços
  ctx.fillStyle = cfg.arms || cfg.suit || '#2a2255';
  ctx.fillRect(6, 13, 3, 8);
  ctx.fillRect(23, 13, 3, 8);
  // Cabeça / máscara
  ctx.fillStyle = cfg.head || cfg.suit || '#2a2255';
  ctx.fillRect(10, 4, 12, 9);
  // Olhos / visor estilo aranha
  ctx.fillStyle = cfg.eyes || '#ffffff';
  ctx.fillRect(11, 7, 4, 3);
  ctx.fillRect(17, 7, 4, 3);
  ctx.fillStyle = '#0f0e17';
  ctx.fillRect(12, 8, 1, 1);
  ctx.fillRect(19, 8, 1, 1);

  if (cfg.extra) cfg.extra(ctx);
}

export const AranhaversoRenderer = {
  ensureEp3Sprites(scene) {
    // 1. Patrulha de Aranhas (guardas stealth)
    createPixelSprite(scene, 'ep3_patrulha', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#2a183b',
        pants: '#1a1026',
        emblem: '#ff3b5c',
        head: '#231333',
        eyes: '#ff4d5a',
      });
    });

    // 2. Aranha-2099
    createPixelSprite(scene, 'ep3_aranha_2099', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#182b6e',
        pants: '#101d4a',
        emblem: '#ff2b4a',
        head: '#182b6e',
        eyes: '#ff4055',
        extra: (c) => {
          // Capa de teia translúcida vermelha nas costas
          c.fillStyle = 'rgba(255, 50, 80, 0.72)';
          c.fillRect(4, 12, 3, 12);
          c.fillRect(25, 12, 3, 12);
        },
      });
    });

    // 3. Aranha-Punk
    createPixelSprite(scene, 'ep3_aranha_punk', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#252638',
        pants: '#1b1d2e',
        emblem: '#ff4da6',
        head: '#cc1f3b',
        eyes: '#ffffff',
        extra: (c) => {
          // Moicano punk metálico
          c.fillStyle = '#ffe14d';
          c.fillRect(14, 0, 4, 4);
          c.fillRect(11, 2, 2, 3);
          c.fillRect(19, 2, 2, 3);
          // Guitarra elétrica cruzada
          c.fillStyle = '#ff3b5c';
          c.fillRect(22, 16, 8, 5);
          c.fillStyle = '#e0e6f5';
          c.fillRect(26, 10, 2, 7);
        },
      });
    });

    // 4. [Duelo 1] LIMA-ARANHA
    createPixelSprite(scene, 'ep3_boss_lima_aranha', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#c9243c',
        pants: '#1c3a8a',
        emblem: '#5ce1e6',
        head: '#d92942',
        eyes: '#e6ffff',
        extra: (c) => {
          // Teias ciano nos pulsos
          c.fillStyle = '#5ce1e6';
          c.fillRect(5, 19, 4, 2);
          c.fillRect(23, 19, 4, 2);
        },
      });
    });

    // 5. [Duelo 2] MV-ARMADURA
    createPixelSprite(scene, 'ep3_boss_mv_armadura', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#4b2a6e',
        pants: '#2c1942',
        arms: '#7f8ca8',
        emblem: '#d080ff',
        head: '#616882',
        eyes: '#ff4d5a',
        extra: (c) => {
          // Ombreiras metálicas pesadas + núcleo brilhante
          c.fillStyle = '#9ca7c2';
          c.fillRect(5, 11, 5, 4);
          c.fillRect(22, 11, 5, 4);
          c.fillStyle = '#5ce1e6';
          c.fillRect(14, 15, 4, 3);
        },
      });
    });

    // 6. [Duelo 3] MARYA-ENERGIA
    createPixelSprite(scene, 'ep3_boss_marya_energia', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#103e5c',
        pants: '#0b273b',
        emblem: '#66f0ff',
        head: '#1c5d87',
        eyes: '#ffffff',
        extra: (c) => {
          // Aura elétrica pulsante
          c.fillStyle = 'rgba(102, 240, 255, 0.78)';
          c.fillRect(4, 6, 2, 16);
          c.fillRect(26, 6, 2, 16);
          c.fillRect(10, 2, 12, 2);
        },
      });
    });

    // 7. [Duelo 4] ALVES-ESPADA
    createPixelSprite(scene, 'ep3_boss_alves_espada', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#a35b1c',
        pants: '#4a2b13',
        emblem: '#ffe14d',
        head: '#eb9f26',
        eyes: '#fffce0',
        extra: (c) => {
          // Grande Espada Sagrada
          c.fillStyle = '#ffe14d';
          c.fillRect(26, 4, 3, 18);
          c.fillRect(24, 17, 7, 2);
        },
      });
    });

    // 8. [Duelo 5] ACEROLA-MANOPLA
    createPixelSprite(scene, 'ep3_boss_acerola_manopla', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#b84214',
        pants: '#3a2218',
        emblem: '#ffe14d',
        head: '#d95b26',
        eyes: '#ffe14d',
        extra: (c) => {
          // Manoplas gigantes de metal/pedra
          c.fillStyle = '#eb9f26';
          c.fillRect(2, 16, 6, 7);
          c.fillRect(24, 16, 6, 7);
          c.fillStyle = '#ff4d5a';
          c.fillRect(3, 18, 4, 3);
          c.fillRect(25, 18, 4, 3);
        },
      });
    });

    // 9. [Duelo 6] JASON-HOLOGRAMA
    createPixelSprite(scene, 'ep3_boss_jason_holograma', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#1d7544',
        pants: '#12472a',
        emblem: '#9ee663',
        head: '#299c59',
        eyes: '#5ce1e6',
        extra: (c) => {
          // Linhas de scan holográfico
          c.fillStyle = 'rgba(92, 225, 230, 0.5)';
          c.fillRect(8, 10, 16, 1);
          c.fillRect(8, 16, 16, 1);
          c.fillRect(8, 22, 16, 1);
        },
      });
    });

    // 10. [Duelo 7] ANDREY-LIVRO
    createPixelSprite(scene, 'ep3_boss_andrey_livro', (ctx) => {
      drawHumanoidBase(ctx, {
        suit: '#243a7a',
        pants: '#17224d',
        emblem: '#75c4f0',
        head: '#2e4c9c',
        eyes: '#ffe14d',
        extra: (c) => {
          // Grimório flutuante ao lado
          c.fillStyle = '#9b4dcc';
          c.fillRect(24, 8, 7, 9);
          c.fillStyle = '#ffe14d';
          c.fillRect(25, 10, 5, 5);
        },
      });
    });

    // 11. Transmissor da Torre (Missão Secundária 5)
    createPixelSprite(scene, 'ep3_transmissor', (ctx) => {
      ctx.fillStyle = '#242854';
      ctx.fillRect(10, 14, 12, 14);
      ctx.fillStyle = '#9b4dcc';
      ctx.fillRect(12, 10, 8, 10);
      ctx.fillStyle = '#ff4d5a';
      ctx.fillRect(14, 4, 4, 8);
      ctx.fillStyle = '#5ce1e6';
      ctx.fillRect(13, 18, 6, 4);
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
