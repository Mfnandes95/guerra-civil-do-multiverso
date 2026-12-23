/**
 * AranhaversoRenderer: Renderizador Pixel-Art 16-bit SNES para o Episódio 3
 * ("O Espelho do Aranhaverso — Nova Teia") e gerador procedural de sprites
 * para Patrulhas de Aranhas, Aranha-2099, Aranha-Punk e os 7 Chefes Espelho.
 */

import { PALETTE } from '../data/palette.js';
import { Character32BitRenderer } from './Character32BitRenderer.js';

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
    // =========================================================================
    // TODAS AS 11 VARIANTES & CHEFES ESPELHO EM PIXEL ART 32-BIT (32x40 SEL-OUT)
    // =========================================================================
    const mk32 = (key, cfg, overlayFn = null) =>
      Character32BitRenderer.generateSingle32BitSprite(scene, key, cfg, overlayFn);

    // 1. Patrulha de Aranhas (guardas stealth táticos)
    mk32('ep3_patrulha', {
      skin: '#2e1a42', skinHi: '#4a2b69', skinShade: '#190d26',
      hair: '#1f1030', hairHi: '#3d2259', hairStyle: 'short', eyeColor: '#ff4d5a',
      shirt: '#2e1a42', shirtHi: '#4a2b69', shirtShade: '#190d26', collar: '#ff3b5c',
      pants: '#1a1026', pantsShade: '#0d0714', shoes: '#110b1a', shoeTrim: '#ff3b5c',
    }, (c) => {
      // Ombreiras táticas + emblema aranha carmesim
      px(c, 8, 16, 3, 2, '#5c3b7a');
      px(c, 21, 16, 3, 2, '#5c3b7a');
      px(c, 14, 19, 4, 3, '#ff3b5c');
      px(c, 15, 20, 2, 1, '#ffc2cc');
    });

    // 2. Aranha-2099 (Miguel — traje azul futurista + capa de teia vermelha)
    mk32('ep3_aranha_2099', {
      skin: '#16285c', skinHi: '#274494', skinShade: '#0d193b',
      hair: '#0f1c42', hairHi: '#1e3a8a', hairStyle: 'short', eyeColor: '#ff3355',
      cape: '#7f1d1d',
      shirt: '#16285c', shirtHi: '#274494', shirtShade: '#0d193b', collar: '#ff3355',
      pants: '#101d45', pantsShade: '#09112b', shoes: '#0c1533', shoeTrim: '#ff3355',
    }, (c) => {
      // Símbolo caveira-aranha vermelho no peito + lâminas nos antebraços
      px(c, 13, 18, 6, 4, '#dc2626');
      px(c, 14, 19, 4, 2, '#ff8fa3');
      px(c, 15, 22, 2, 2, '#dc2626');
      px(c, 6, 22, 3, 3, '#ff3355');
      px(c, 23, 22, 3, 3, '#ff3355');
    });

    // 3. Aranha-Punk (Hobie — moicano + colete jeans/tachas + guitarra elétrica)
    mk32('ep3_aranha_punk', {
      skin: '#1d2238', skinHi: '#30395c', skinShade: '#111424',
      hair: '#18181b', hairHi: '#ff3b5c', hairStyle: 'spiky', eyeColor: '#ffffff',
      shirt: '#1f3a6b', shirtHi: '#345ba3', shirtShade: '#132445', collar: '#facc15',
      pants: '#1c1917', pantsShade: '#0c0a09', shoes: '#7f1d1d', shoeTrim: '#facc15',
    }, (c) => {
      // Moicano punk espinhoso + tachas douradas + guitarra elétrica nas costas
      px(c, 14, 0, 4, 5, '#dc2626');
      px(c, 15, 1, 2, 3, '#facc15');
      px(c, 10, 17, 1, 1, '#facc15');
      px(c, 21, 17, 1, 1, '#facc15');
      px(c, 24, 11, 2, 12, '#78350f');
      px(c, 22, 22, 7, 6, '#991b1b');
      px(c, 23, 23, 5, 4, '#dc2626');
      px(c, 24, 24, 2, 2, '#f8fafc');
    });

    // 4. Dz-Aranha (Variante do Marcelo Lima — DRAGÃO 32-BIT com uniforme Aranha!)
    mk32('ep3_boss_lima_aranha', {
      isDragon: true,
      skin: '#8fa3b8', skinHi: '#b8cbe0', skinShade: '#5d6e82',
      hair: '#3a4a5e', hairHi: '#627894', eyeColor: '#ff3b5c',
      wingMembrane: '#7f1d1d',
      shirt: '#991b1b', shirtHi: '#dc2626', shirtShade: '#5c0f0f', collar: '#1e3a8a',
      pants: '#1e3a8a', pantsShade: '#122459', shoes: '#7f1d1d', shoeTrim: '#38bdf8',
      accent: '#38bdf8',
    }, (c) => {
      // Linhas de teia no peito + emblema da aranha preto/ciano
      px(c, 13, 18, 6, 4, '#0f172a');
      px(c, 14, 19, 4, 2, '#1e293b');
      px(c, 15, 19, 2, 2, '#38bdf8');
      px(c, 12, 19, 1, 1, '#0f172a');
      px(c, 19, 19, 1, 1, '#0f172a');
    });

    // 5. Mv-Armadura / Comandante da Vanguarda (armadura imperial 32-bit + coroa + canhão)
    mk32('ep3_boss_mv_armadura', {
      skin: '#30234d', skinHi: '#4c3878', skinShade: '#1a122e',
      hair: '#1e1633', hairHi: '#4c1d95', hairStyle: 'spiky', eyeColor: '#e879f9',
      crown: true, cape: '#3b0764',
      shirt: '#2e1c4d', shirtHi: '#58378f', shirtShade: '#190e2b', collar: '#fbbf24',
      pants: '#1b142e', pantsShade: '#0f0a1c', shoes: '#140f24', shoeTrim: '#fbbf24',
    }, (c) => {
      // Ombreiras imperiais douradas + núcleo do Grimório no peito + canhão blindado
      px(c, 7, 15, 4, 3, '#b45309');
      px(c, 8, 15, 3, 2, '#fbbf24');
      px(c, 21, 15, 4, 3, '#b45309');
      px(c, 21, 15, 3, 2, '#fbbf24');
      px(c, 14, 18, 4, 4, '#7c3aed');
      px(c, 15, 19, 2, 2, '#f0abfc');
      // Canhão blindado acoplado ao braço direito
      px(c, 22, 19, 8, 6, '#1e1b4b');
      px(c, 23, 20, 6, 4, '#4c1d95');
      px(c, 25, 20, 1, 4, '#fbbf24');
      px(c, 29, 20, 2, 4, '#e879f9');
      px(c, 30, 21, 1, 2, '#ffffff');
    });

    // 6. Marya-Energia (traje ciano/violeta + arcos energéticos nos braços)
    mk32('ep3_boss_marya_energia', {
      skin: '#e8b38a', skinHi: '#fad0ae', skinShade: '#bc8157',
      hair: '#2b1b47', hairHi: '#6d28d9', hairStyle: 'long', eyeColor: '#38bdf8',
      shirt: '#1e3a8a', shirtHi: '#38bdf8', shirtShade: '#112254', collar: '#e0f2fe',
      pants: '#172554', pantsShade: '#0d1636', shoes: '#0f172a', shoeTrim: '#38bdf8',
    }, (c) => {
      // Chicote e arcos de energia ciano-violeta nas duas mãos
      px(c, 5, 19, 3, 8, '#0284c7');
      px(c, 6, 20, 2, 6, '#38bdf8');
      px(c, 6, 21, 1, 4, '#ffffff');
      px(c, 24, 19, 3, 8, '#7c3aed');
      px(c, 24, 20, 2, 6, '#e879f9');
      px(c, 25, 21, 1, 3, '#ffffff');
    });

    // 7. Alves-Espada (manto sagrado dourado/branco + espada longa de luz 32-bit)
    mk32('ep3_boss_alves_espada', {
      skin: '#d99e73', skinHi: '#f0bb93', skinShade: '#a86e46',
      hair: '#29201b', hairHi: '#4a3b32', hairStyle: 'short', eyeColor: '#fbbf24',
      cape: '#cbd5e1',
      shirt: '#e2e8f0', shirtHi: '#ffffff', shirtShade: '#94a3b8', collar: '#fbbf24',
      pants: '#334155', pantsShade: '#1e293b', shoes: '#451a03', shoeTrim: '#fbbf24',
    }, (c) => {
      // Espada de luz dourada com guarda cruzada e brilho no fio
      px(c, 25, 6, 3, 17, '#b45309');
      px(c, 25, 7, 2, 15, '#fbbf24');
      px(c, 26, 8, 1, 13, '#fef9c3');
      px(c, 23, 22, 7, 2, '#92400e');
      px(c, 24, 22, 5, 1, '#fbbf24');
      px(c, 25, 24, 2, 3, '#451a03');
    });

    // 8. Acerola-Manopla (jaqueta flamejante + manopla mecânica elétrica 32-bit)
    mk32('ep3_boss_acerola_manopla', {
      skin: '#e0a980', skinHi: '#f5c7a3', skinShade: '#b07a52',
      hair: '#261812', hairHi: '#4f3224', hairStyle: 'messy', eyeColor: '#facc15',
      glasses: true,
      shirt: '#b91c1c', shirtHi: '#ef4444', shirtShade: '#7f1d1d', collar: '#facc15',
      pants: '#1f2937', pantsShade: '#111827', shoes: '#111827', shoeTrim: '#f97316',
    }, (c) => {
      // Manopla mecânica elétrica volumétrica em 3 tons + faíscas
      px(c, 22, 19, 7, 7, '#7c2d12');
      px(c, 23, 20, 5, 5, '#ea580c');
      px(c, 24, 20, 3, 3, '#facc15');
      px(c, 25, 21, 2, 2, '#ffffff');
      px(c, 22, 18, 2, 1, '#fde047');
      px(c, 28, 25, 2, 1, '#38bdf8');
    });

    // 9. Jason-Holograma (Renascimento Holográfico 32-bit + escudo de luz sólida!)
    mk32('ep3_boss_jason_holograma', {
      isHolo: true,
      skin: '#7dd3fc', skinHi: '#e0f2fe', skinShade: '#0284c7',
      hair: '#0369a1', hairHi: '#38bdf8', hairStyle: 'spiky', eyeColor: '#ffffff',
      shirt: '#0284c7', shirtHi: '#38bdf8', shirtShade: '#0c4a6e', collar: '#e0f2fe',
      pants: '#075985', pantsShade: '#0c4a6e', shoes: '#0c4a6e', shoeTrim: '#7dd3fc',
    });

    // 10. Andrey-Livro (sobretudo erudito + grimório flutuante dourado 32-bit)
    mk32('ep3_boss_andrey_livro', {
      skin: '#f2c199', skinHi: '#ffdcbe', skinShade: '#c98f65',
      hair: '#2c1e16', hairHi: '#52382a', hairStyle: 'messy', eyeColor: '#f59e0b',
      glasses: true, cape: '#3b0764',
      shirt: '#4c1d95', shirtHi: '#7c3aed', shirtShade: '#2e1065', collar: '#fbbf24',
      pants: '#1e1b4b', pantsShade: '#0f0d29', shoes: '#1c1917', shoeTrim: '#fbbf24',
    }, (c) => {
      // Livro aberto flutuando com páginas sombreadas e aura rúnica
      px(c, 22, 14, 9, 6, '#451a03');
      px(c, 23, 15, 3, 4, '#fef3c7');
      px(c, 27, 15, 3, 4, '#fde68a');
      px(c, 26, 15, 1, 4, '#78350f');
      px(c, 25, 12, 3, 1, '#fbbf24');
      px(c, 26, 11, 1, 1, '#ffffff');
    });

    // 11. MV VILÃO — COMANDANTE DA VANGUARDA / USURPADOR / ADMIN (32-bit + Canhão de Mão Sombrio!)
    mk32('ep3_boss_mv_traidor', {
      skin: '#e2b188', skinHi: '#f7cca6', skinShade: '#b5845d',
      hair: '#1a1229', hairHi: '#581c87', hairStyle: 'spiky', eyeColor: '#e879f9',
      crown: true, cape: '#2e1065',
      shirt: '#2b1647', shirtHi: '#5b21b6', shirtShade: '#140826', collar: '#fbbf24',
      pants: '#191c30', pantsShade: '#0d0f1c', shoes: '#11131f', shoeTrim: '#d946ef',
    }, (c) => {
      // Ombreiras blindadas com friso dourado + núcleo sombrio no peito
      px(c, 8, 16, 3, 2, '#fbbf24');
      px(c, 20, 16, 3, 2, '#fbbf24');
      px(c, 14, 19, 4, 3, '#9333ea');
      px(c, 15, 20, 2, 1, '#f5d0fe');
      // CANHÃO DE MÃO SOMBRIO DO GRIMÓRIO (32-bit: 3 tons metálicos + anéis dourados + núcleo de plasma!)
      px(c, 19, 18, 12, 8, '#160d29');     // contorno escuro Sel-Out
      px(c, 20, 19, 10, 6, '#3b2b59');     // corpo metálico base
      px(c, 20, 19, 10, 2, '#6d5799');     // brilho superior 3D
      px(c, 20, 24, 10, 1, '#221638');     // sombra inferior 3D
      // 2 Anéis de contenção dourados no cano
      px(c, 22, 19, 1, 6, '#fbbf24');
      px(c, 26, 19, 1, 6, '#fbbf24');
      // Ranhura de energia roxa/magenta ao longo do canhão
      px(c, 21, 21, 7, 2, '#a855f7');
      px(c, 23, 21, 3, 1, '#f0abfc');
      // Boca alargada do canhão com núcleo de plasma pronto para disparar
      px(c, 29, 18, 3, 8, '#2e1065');
      px(c, 29, 19, 3, 6, '#d946ef');
      px(c, 30, 20, 2, 4, '#f5d0fe');
      px(c, 31, 21, 1, 2, '#ffffff');
    });

    // 1. Patrulha de Aranhas (legacy fallback já ignorado se textura existir)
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

    // Caça Negro Geométrico da Frota do Arquiteto (Episódio 3 v2.7)
    createPixelSprite(scene, 'ep3_caca_frota', (ctx) => {
      px(ctx, 8, 26, 16, 3, 'rgba(10, 6, 20, 0.45)');
      // Asas angulares negras
      px(ctx, 3, 12, 26, 8, OUTLINE);
      px(ctx, 4, 13, 24, 6, '#1a162b');
      px(ctx, 8, 8, 16, 14, OUTLINE);
      px(ctx, 9, 9, 14, 12, '#282242');
      // Bico piramidal e núcleo vermelho/violeta
      px(ctx, 13, 4, 6, 6, '#1a162b');
      px(ctx, 14, 5, 4, 4, '#a855f7');
      px(ctx, 12, 12, 8, 6, '#0d0917');
      px(ctx, 13, 13, 6, 4, '#ff3355');
      px(ctx, 15, 14, 2, 2, '#ffffff');
      // Propulsores laterais
      px(ctx, 5, 15, 3, 2, '#d080ff');
      px(ctx, 24, 15, 3, 2, '#d080ff');
    });

    // Chefe Mv Traidor com Canhão de Mão Sombrio do Grimório (Cena 10–12)
    createPixelSprite(scene, 'ep3_boss_mv_traidor', (ctx) => {
      px(ctx, 7, 28, 18, 3, 'rgba(10, 6, 20, 0.5)');
      // Aura sombria do Grimório atrás
      px(ctx, 5, 6, 22, 20, 'rgba(147, 51, 234, 0.25)');
      // Pernas e botas
      px(ctx, 9, 21, 5, 8, OUTLINE);
      px(ctx, 16, 21, 5, 8, OUTLINE);
      px(ctx, 10, 22, 3, 6, '#1f2338');
      px(ctx, 17, 22, 3, 6, '#1f2338');
      // Jaqueta escura com brilho roxo do Pacto
      px(ctx, 8, 12, 14, 10, OUTLINE);
      px(ctx, 9, 13, 12, 8, '#2b1b47');
      px(ctx, 12, 13, 6, 8, '#4c1d95');
      px(ctx, 14, 14, 2, 6, '#d946ef');
      // Cabeça + olhos brilhando em roxo sombrio
      px(ctx, 10, 3, 10, 9, OUTLINE);
      px(ctx, 11, 4, 8, 7, '#e2b188');
      px(ctx, 10, 3, 10, 3, '#1e162b');
      px(ctx, 12, 7, 2, 2, '#d946ef');
      px(ctx, 16, 7, 2, 2, '#d946ef');
      // Canhão de Mão Sombrio gigante no braço direito (apontado à direita)
      px(ctx, 19, 13, 12, 8, OUTLINE);
      px(ctx, 20, 14, 10, 6, '#3b2b59');
      px(ctx, 21, 15, 8, 2, '#6b21a8');
      px(ctx, 28, 14, 4, 6, '#a855f7');
      px(ctx, 29, 15, 3, 4, '#f0abfc');
      px(ctx, 30, 16, 2, 2, '#ffffff');
    });
  },

  /**
   * Renderiza a arte ambiental 16-bit de cada mapa do Episódio 3.
   */
  decorateMap(scene, mapId, W, H, mapData) {
    const objs = [];
    const addGfx = (depth = 1) => {
      const g = scene.add.graphics().setDepth(depth);
      objs.push(g);
      return g;
    };

    let skipNeonBuildings = false;
    const artKey = `bg_${mapId}`;
    if (scene.textures.exists(artKey)) {
      const bgImg = scene.add.image(0, 0, artKey)
        .setOrigin(0, 0)
        .setDisplaySize(W, H)
        .setDepth(1);
      objs.push(bgImg);
      skipNeonBuildings = true;
    } else if (mapId === 'ep3_fronteira_estrada') {
      this.drawFronteiraEstrada(scene, addGfx, objs, W, H);
      skipNeonBuildings = true;
    } else if (mapId === 'ep3_perimetro_bombardeio') {
      this.drawPerimetroBombardeio(scene, addGfx, objs, W, H);
      skipNeonBuildings = true;
    } else if (mapId === 'ep3_porto_dimensional') {
      this.drawPortoDimensional(scene, addGfx, objs, W, H);
      skipNeonBuildings = true;
    } else if (mapId === 'ep3_canion_teias') {
      this.drawCanionTeias(scene, addGfx, objs, W, H);
      skipNeonBuildings = true;
    } else if (mapId === 'ep3_beco_neon') {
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

    if (!skipNeonBuildings) {
      this.drawBuildings(scene, addGfx, mapData);
    }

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

    this.drawEp3AtmosphereGrading(scene, addGfx, objs, mapId, W, H);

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

  // =========================================================================
  // EPISÓDIO 3 (v2.7 — A FROTA DO ARQUITETO) — 4 CENÁRIOS CANÔNICOS DEVASTADOS
  // =========================================================================
  drawFronteiraEstrada(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Céu apocalíptico em camadas (roxo queimado -> horizonte em brasa)
    g.fillStyle(0x1b1024, 1);
    g.fillRect(0, 0, W, 38);
    g.fillStyle(0x3a1828, 1);
    g.fillRect(0, 38, W, 26);
    g.fillStyle(0x6e2a24, 0.55);
    g.fillRect(0, 48, W, 16);

    // Sol pálido encoberto por fumaça
    g.fillStyle(0xe8c49a, 0.45);
    g.fillCircle(W - 76, 30, 18);
    g.fillStyle(0xf5dfc0, 0.65);
    g.fillCircle(W - 76, 30, 11);

    // Rachaduras dimensionais rasgando o céu como vidro estilhaçado
    const skyCracks = [
      [[154, 2], [176, 18], [168, 32], [192, 46]],
      [[176, 18], [208, 22], [228, 12]],
      [[276, 4], [260, 22], [278, 36]],
    ];
    skyCracks.forEach((pts) => {
      g.lineStyle(3, 0x9333ea, 0.55);
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i += 1) g.lineTo(pts[i][0], pts[i][1]);
      g.strokePath();
      g.lineStyle(1, 0xf8c8ff, 0.9);
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i += 1) g.lineTo(pts[i][0], pts[i][1]);
      g.strokePath();
    });

    // Silhuetas distantes de caças da Frota no horizonte
    [[218, 28], [244, 20], [312, 24]].forEach(([fx, fy]) => {
      g.fillStyle(0x0b0814, 0.92);
      g.fillTriangle(fx - 7, fy + 3, fx, fy - 2, fx + 7, fy + 3);
      g.fillStyle(0xff3355, 0.9);
      g.fillRect(fx - 1, fy, 2, 2);
    });

    // Silhueta devastada de Acrelândia em chamas ao fundo + colunas de fumaça preta
    g.fillStyle(0x120d1a, 1);
    g.fillRect(14, 36, 22, 28);
    g.fillRect(40, 28, 18, 36);
    g.fillRect(62, 42, 16, 22);
    g.fillRect(82, 32, 26, 32);
    g.fillRect(114, 44, 22, 20);
    // Dentes/quebras nos telhados destruídos
    g.fillStyle(0x3a1828, 1);
    g.fillTriangle(44, 28, 52, 28, 48, 36);
    g.fillTriangle(86, 32, 98, 32, 92, 42);
    // Clarões de incêndio na base da cidade
    [[28, 58], [52, 56], [96, 58]].forEach(([bx, by]) => {
      const cityFire = scene.add.circle(bx, by, 10, 0xff6b24, 0.36).setDepth(1.5);
      scene.tweens.add({ targets: cityFire, alpha: 0.16, scale: 1.25, duration: 500 + bx * 3, yoyo: true, repeat: -1 });
      objs.push(cityFire);
    });
    // Colunas espessas de fumaça negra subindo
    g.fillStyle(0x09070f, 0.78);
    [[48, 16, 26, 18], [62, 6, 30, 16], [94, 18, 32, 16], [108, 8, 28, 14]].forEach(([sx, sy, sw, sh]) => {
      g.fillEllipse(sx, sy, sw, sh);
    });

    // Barrancos calcinados e vegetação seca/queimada nas laterais
    g.fillStyle(0x2a1f1c, 1);
    g.fillRect(0, 56, W, H - 56);
    // Estrada de terra vermelha e asfalto arruinado
    g.fillStyle(0x633022, 1);
    g.fillRect(0, 68, W, 108);
    g.fillStyle(0x4c2820, 0.8);
    g.fillRect(0, 74, W, 96);
    g.fillStyle(0x7d3d29, 0.65);
    g.fillRect(0, 96, W, 48);

    // Rachaduras profundas no solo e marcas de derrapagem
    g.lineStyle(1.5, 0x1e1114, 0.85);
    g.lineBetween(42, 76, 78, 96);
    g.lineBetween(78, 96, 104, 88);
    g.lineBetween(186, 144, 224, 162);
    g.lineBetween(282, 82, 326, 104);
    g.fillStyle(0x3a1c16, 0.7);
    for (let x = 20; x < W - 20; x += 44) {
      g.fillRect(x, 86, 26, 3);
      g.fillRect(x + 12, 148, 22, 3);
    }

    // Crateras fumegantes na estrada
    [[118, 134, 24, 12], [298, 104, 20, 10]].forEach(([cx, cy, rx, ry]) => {
      g.fillStyle(0x160d12, 1);
      g.fillEllipse(cx, cy, rx, ry);
      g.fillStyle(0xff5524, 0.45);
      g.fillEllipse(cx, cy, rx * 0.45, ry * 0.45);
    });

    // Destroços na beira da estrada: carro carbonizado + guarda-corpo retorcido + placa caída
    g.fillStyle(0x1b1518, 1);
    g.fillRoundedRect(142, 62, 30, 14, 3);
    g.fillStyle(0x3b2a26, 1);
    g.fillRect(148, 64, 14, 10);
    g.fillStyle(0xff6b24, 0.85);
    const carFire = scene.add.circle(146, 68, 5, 0xff7a24, 0.82).setDepth(3);
    const carHalo = scene.add.circle(146, 68, 16, 0xff5524, 0.22).setDepth(2.5);
    scene.tweens.add({ targets: [carFire, carHalo], scale: 1.35, alpha: 0.42, duration: 340, yoyo: true, repeat: -1 });
    objs.push(carFire, carHalo);

    // Guarda-corpo metálico partido ao sul
    g.fillStyle(0x64748b, 0.9);
    g.fillRect(28, 174, 82, 4);
    g.fillRect(144, 178, 48, 4);
    g.fillRect(236, 174, 96, 4);
    // Pedras e escombros espalhados
    g.fillStyle(0x3f353b, 1);
    [[74, 72, 8, 5], [210, 74, 10, 6], [264, 166, 9, 6], [340, 152, 12, 6]].forEach(([rx, ry, rw, rh]) => {
      g.fillRect(rx, ry, rw, rh);
    });

    // Sombra piramidal colossal da Nave-Mãe engolindo o vale
    const shadow = scene.add.triangle(W / 2 + 24, 120, 0, 86, 126, 0, 252, 86, 0x05030a, 0.44).setDepth(2);
    scene.tweens.add({ targets: shadow, alpha: 0.34, duration: 1800, yoyo: true, repeat: -1 });
    objs.push(shadow);
  },

  drawPerimetroBombardeio(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Entroncamento devastado por bombardeio orbital
    g.fillStyle(0x1f1c28, 1);
    g.fillRect(0, 0, W, H);
    g.fillStyle(0x2e2b3a, 1);
    g.fillRect(16, 42, W - 32, H - 84);

    // Manchas extensas de fuligem e asfalto arrancado expondo terra/concreto
    g.fillStyle(0x14101a, 0.72);
    [[78, 88, 52, 26], [198, 134, 66, 30], [326, 92, 58, 28], [268, 186, 48, 22]].forEach(([sx, sy, sw, sh]) => {
      g.fillEllipse(sx, sy, sw, sh);
    });

    // Faixas amarelas interrompidas e queimadas pela explosão
    g.fillStyle(0xc8a444, 0.45);
    for (let x = 28; x < W - 28; x += 34) {
      if (x > 100 && x < 145) continue;
      if (x > 295 && x < 345) continue;
      g.fillRect(x, Math.round(H / 2) - 2, 16, 4);
    }

    // Fissuras profundas rasgando o asfalto
    g.lineStyle(2, 0x100c16, 0.9);
    g.lineBetween(44, 62, 118, 92);
    g.lineBetween(118, 92, 166, 124);
    g.lineBetween(246, 168, 294, 146);
    g.lineBetween(322, 104, 378, 132);
    g.lineBetween(214, 54, 248, 86);

    // Passarela metálica elevada ao norte (Cena 04 — Mv & Grimório) chamuscada e rachada
    g.fillStyle(0x1a2030, 1);
    g.fillRect(48, 18, W - 96, 18);
    g.lineStyle(1.5, 0x64748b, 0.85);
    g.strokeRect(48, 18, W - 96, 18);
    // Parte danificada da passarela + brilho roxo do Grimório
    g.fillStyle(0x0b0814, 1);
    g.fillRect(198, 18, 16, 6);
    g.lineStyle(1, 0xa855f7, 0.55);
    g.lineBetween(52, 35, W - 52, 35);

    // Crateras incandescentes de bombardeio orbital com magma/plasma pulsante
    [[118, 92, 30, 16], [246, 168, 32, 18], [322, 104, 28, 15], [82, 178, 22, 12]].forEach(([cx, cy, rx, ry]) => {
      g.fillStyle(0x120b16, 1);
      g.fillEllipse(cx, cy, rx, ry);
      g.lineStyle(1.5, 0xff4d5a, 0.72);
      g.strokeEllipse(cx, cy, rx, ry);
      g.fillStyle(0xf97316, 0.55);
      g.fillEllipse(cx, cy, rx * 0.45, ry * 0.45);
      const ember = scene.add.circle(cx, cy, rx * 0.35, 0xff5524, 0.24).setDepth(2);
      scene.tweens.add({ targets: ember, scale: 1.35, alpha: 0.1, duration: 480 + cx, yoyo: true, repeat: -1 });
      objs.push(ember);
    });

    // Destroços urbanos: carcaça queimada + poste tombado soltando faíscas + barricadas quebradas
    g.fillStyle(0x241a1e, 1);
    g.fillRoundedRect(354, 172, 32, 14, 3);
    g.fillStyle(0x120e12, 1);
    g.fillRect(360, 174, 16, 10);
    // Poste tombado com faísca elétrica ciano
    g.lineStyle(3, 0x475569, 0.95);
    g.lineBetween(46, 198, 86, 186);
    const spark = scene.add.circle(86, 186, 5, 0x38bdf8, 0.85).setDepth(4);
    scene.tweens.add({ targets: spark, alpha: 0.1, scale: 1.5, duration: 180, yoyo: true, repeat: -1, repeatDelay: 420 });
    objs.push(spark);

    // Focos de fogo vivo nos destroços
    [[132, 86], [362, 176], [234, 162]].forEach(([fx, fy]) => {
      const halo = scene.add.circle(fx, fy, 15, 0xff6b24, 0.2).setDepth(2.5);
      const flame = scene.add.circle(fx, fy, 4, 0xff9a36, 0.9).setDepth(3);
      scene.tweens.add({ targets: [halo, flame], scale: 1.35, alpha: 0.4, duration: 300 + fx, yoyo: true, repeat: -1 });
      objs.push(halo, flame);
    });

    // Pilares de concreto estilhaçados com vergalhões e entulho ao redor
    [[9, 4], [18, 4], [9, 11], [18, 11]].forEach(([c, r]) => {
      const px0 = c * 16;
      const py0 = r * 16;
      // Entulho ao pé do pilar
      g.fillStyle(0x333845, 0.9);
      g.fillRect(px0 - 4, py0 + 12, 6, 4);
      g.fillRect(px0 + 14, py0 + 2, 5, 5);
      // Corpo do pilar rachado
      g.fillStyle(0x4b5563, 1);
      g.fillRect(px0, py0, 16, 16);
      g.fillStyle(0x1f2430, 1);
      g.fillTriangle(px0 + 10, py0, px0 + 16, py0, px0 + 16, py0 + 6);
      g.lineStyle(1, 0x94a3b8, 0.85);
      g.strokeRect(px0, py0, 16, 16);
      g.lineStyle(1, 0x11131a, 0.95);
      g.lineBetween(px0 + 3, py0 + 2, px0 + 12, py0 + 14);
      // Vergalhões retorcidos
      g.lineStyle(1, 0x9ca3af, 0.9);
      g.lineBetween(px0 + 14, py0 + 2, px0 + 19, py0 - 2);
    });
  },

  drawPortoDimensional(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Abismo dimensional em colapso ao redor da plataforma antiga
    g.fillStyle(0x090614, 1);
    g.fillRect(0, 0, W, H);
    // Névoa de colapso no abismo (vermelho orbital + violeta)
    g.fillStyle(0x3b0a24, 0.35);
    g.fillEllipse(84, 34, 130, 44);
    g.fillStyle(0x2e1065, 0.38);
    g.fillEllipse(W - 84, H - 30, 140, 48);

    // Fragmentos de pedra da plataforma se soltando e flutuando no abismo
    [
      [14, 52, 10, 8], [18, 198, 12, 8], [176, 12, 14, 8], [292, 14, 12, 7], [244, H - 14, 14, 8],
    ].forEach(([dx, dy, dw, dh], i) => {
      const slab = scene.add.rectangle(dx, dy, dw, dh, 0x3f3b56, 0.92).setDepth(2);
      slab.setStrokeStyle(1, i % 2 === 0 ? 0xa855f7 : 0x38bdf8, 0.75);
      scene.tweens.add({
        targets: slab,
        y: dy - 8 - (i % 3) * 3,
        angle: i % 2 === 0 ? 10 : -10,
        duration: 1400 + i * 240,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      objs.push(slab);
    });

    // Plataforma antiga de pedra com bordas mordidas/rachadas
    g.fillStyle(0x343147, 1);
    g.fillRoundedRect(24, 24, W - 48, H - 48, 18);
    g.lineStyle(2, 0x6b658c, 0.85);
    g.strokeRoundedRect(24, 24, W - 48, H - 48, 18);
    // Entalhes de borda destruída (abismo avançando na pedra)
    g.fillStyle(0x090614, 1);
    g.fillTriangle(140, 24, 162, 24, 150, 36);
    g.fillTriangle(260, H - 24, 286, H - 24, 272, H - 38);
    g.fillTriangle(24, 164, 24, 186, 38, 174);

    // Grandes rachaduras estruturais cruzando a plataforma
    g.lineStyle(2, 0x161224, 0.9);
    g.lineBetween(42, 46, 118, 86);
    g.lineBetween(118, 86, 164, 118);
    g.lineBetween(244, 142, 316, 198);
    g.lineBetween(72, 198, 142, 162);
    // Energia escapando de uma rachadura próxima ao nó de vortex
    g.lineStyle(1, 0x38bdf8, 0.65);
    g.lineBetween(118, 86, 164, 118);

    // Marcas de impacto de plasma e entulho caído
    [[86, 148, 22, 12], [286, 74, 20, 11]].forEach(([cx, cy, rx, ry]) => {
      g.fillStyle(0x160f21, 0.95);
      g.fillEllipse(cx, cy, rx, ry);
      g.lineStyle(1, 0xf97316, 0.55);
      g.strokeEllipse(cx, cy, rx, ry);
    });

    // Círculo rúnico do nó de vortex no centro da plataforma (palco da Forja e Renascimento)
    g.lineStyle(2, 0xa855f7, 0.65);
    g.strokeCircle(208, 128, 54);
    g.lineStyle(1.5, 0x38bdf8, 0.65);
    g.strokeCircle(208, 128, 34);
    const vortexNode = scene.add.circle(208, 128, 26, 0x38bdf8, 0.14).setDepth(2);
    scene.tweens.add({ targets: vortexNode, scale: 1.24, alpha: 0.28, duration: 960, yoyo: true, repeat: -1 });
    objs.push(vortexNode);

    // Pilares monumentais em ruínas com escombros
    [[7, 3], [20, 3], [7, 12], [20, 12]].forEach(([c, r]) => {
      const px0 = c * 16;
      const py0 = r * 16;
      g.fillStyle(0x282538, 0.95);
      g.fillRect(px0 - 5, py0 + 13, 7, 5);
      g.fillRect(px0 + 14, py0 + 11, 6, 6);
      g.fillStyle(0x4c4c66, 1);
      g.fillRect(px0, py0, 16, 16);
      g.fillStyle(0x1b1829, 1);
      g.fillTriangle(px0, py0, px0 + 6, py0, px0, py0 + 6);
      g.lineStyle(1, 0x94a3b8, 0.85);
      g.strokeRect(px0, py0, 16, 16);
      g.lineStyle(1, 0x12101c, 0.9);
      g.lineBetween(px0 + 4, py0 + 1, px0 + 13, py0 + 15);
    });

    // Moldura rachada + Arco do Portal Dimensional instável à direita
    g.fillStyle(0x262238, 1);
    g.fillRect(364, 80, 24, 10);
    g.fillRect(364, 150, 24, 10);
    const portalOuter = scene.add.ellipse(376, 120, 36, 66, 0x38bdf8, 0.28).setDepth(3);
    portalOuter.setStrokeStyle(3, 0xa855f7, 0.95);
    const portalCore = scene.add.ellipse(376, 120, 18, 44, 0x5ce1e6, 0.56).setDepth(4);
    scene.tweens.add({ targets: [portalOuter, portalCore], scaleY: 1.09, alpha: 0.85, duration: 480, yoyo: true, repeat: -1 });
    objs.push(portalOuter, portalCore);
  },

  drawCanionTeias(scene, addGfx, objs, W, H) {
    const g = addGfx(1);
    // Céu vertiginoso roxo-azul do Cânion das Teias
    g.fillStyle(0x0b0e24, 1);
    g.fillRect(0, 0, W, H);
    // Arranha-céus profundos ao fundo no abismo
    g.fillStyle(0x141938, 1);
    g.fillRect(88, 16, 46, H - 32);
    g.fillRect(W - 142, 28, 54, H - 44);

    // Paredões de arranha-céus laterais com marcas de danos/incursões
    g.fillStyle(0x1d234a, 1);
    g.fillRect(0, 0, 76, H);
    g.fillRect(W - 76, 0, 76, H);
    g.fillStyle(0x0d1024, 0.85);
    g.fillTriangle(52, 46, 76, 38, 76, 64);
    g.fillTriangle(W - 54, 164, W - 76, 152, W - 76, 184);

    // Ponte suspensa castigada atravessando o cânion
    g.fillStyle(0x282e52, 1);
    g.fillRect(68, 86, W - 136, 72);
    g.lineStyle(2, 0x5ce1e6, 0.85);
    g.strokeRect(68, 86, W - 136, 72);
    // Rachaduras e manchas de fuligem na ponte
    g.lineStyle(1.5, 0x101326, 0.85);
    g.lineBetween(112, 92, 152, 128);
    g.lineBetween(248, 146, 292, 114);
    g.fillStyle(0x14172b, 0.65);
    g.fillEllipse(184, 118, 34, 14);

    // Teias luminosas densas cruzando o desfiladeiro em múltiplas profundidades
    const web = addGfx(5);
    web.lineStyle(1.5, 0x5ce1e6, 0.58);
    web.lineBetween(40, 20, W - 40, 62);
    web.lineBetween(40, 64, W - 40, 22);
    web.lineBetween(56, H - 30, W - 56, H - 18);
    web.lineStyle(1, 0xd080ff, 0.45);
    web.lineBetween(72, 86, 32, 34);
    web.lineBetween(W - 72, 86, W - 32, 34);
    web.lineBetween(72, 158, 32, H - 20);
    web.lineBetween(W - 72, 158, W - 32, H - 20);

    // Luzes néon nos prédios (algumas piscando com defeito)
    for (let y = 18; y < H - 18; y += 22) {
      const lampL = scene.add.rectangle(26, y, 16, 4, y % 44 === 0 ? 0x5ce1e6 : 0xd080ff, 0.72).setDepth(3);
      const lampR = scene.add.rectangle(W - 26, y, 16, 4, y % 44 === 0 ? 0xd080ff : 0x5ce1e6, 0.72).setDepth(3);
      if (y % 66 === 0) {
        scene.tweens.add({ targets: [lampL, lampR], alpha: 0.15, duration: 160, yoyo: true, repeat: -1, repeatDelay: 1200 });
      }
      objs.push(lampL, lampR);
    }
  },

  // =========================================================================
  // DIREÇÃO DE IMAGEM UNIFICADA — VINHETA & GRADEAMENTO DO EPISÓDIO 3
  // =========================================================================
  drawEp3AtmosphereGrading(_scene, addGfx, _objs, mapId, W, H) {
    const g = addGfx(4200);
    if (mapId === 'ep3_fronteira_estrada' || mapId === 'ep3_perimetro_bombardeio') {
      // Véu de fuligem quente + alerta orbital
      g.fillStyle(0x3a1018, 0.12);
      g.fillRect(0, 0, W, H);
    } else if (mapId === 'ep3_porto_dimensional') {
      // Contraste cósmico violeta/abismo
      g.fillStyle(0x1b0b32, 0.12);
      g.fillRect(0, 0, W, H);
    } else if (mapId === 'ep3_canion_teias') {
      // Néon noturno profundo
      g.fillStyle(0x0b1230, 0.14);
      g.fillRect(0, 0, W, H);
    }
    // Vinheta cinematográfica 16-bit
    g.fillStyle(0x06050c, 0.18);
    g.fillRect(0, 0, W, 12);
    g.fillRect(0, H - 12, W, 12);
    g.fillRect(0, 12, 10, H - 24);
    g.fillRect(W - 10, 12, 10, H - 24);
  },
};
