/**
 * SescArtKit: Biblioteca compartilhada de renderização procedural 2x supersampled
 * para todos os cenários do Episódio 1 (Universo Sesc), incluindo:
 *  - Materiais de piso (grama, paralelepípedo, lajota, madeira, mármore, azulejo, quadra, piscina, tapete)
 *  - Arquitetura e mobiliário (prédios, paredes, janelas, vitrais, estantes, carteiras, bancos, mesas,
 *    armários, balcão da cantina, mesa de ping-pong, mesa de RPG, altar, palco, arquibancada, fonte)
 *  - Copas animadas (árvores verdes, Ipês amarelos, Figueira gigante com raízes aéreas)
 *  - Sistema de destruição do cenário (rachaduras dimensionais, crateras, escombros, vergalhões,
 *    estilhaços de vidro, papéis/livros espalhados, poças eletrificadas, faíscas e folhas subindo).
 */

import { TILE_SIZE } from '../data/maps/sescMaps.js';
import { DEPTH_LAYERS } from '../rendering/RenderLayers.js';

export const SUPERSAMPLE = 2;
export const T = TILE_SIZE;

// IDs numéricos do grid (espelhando CHAR_TO_TILE em sescMaps.js)
export const TILE_ID = Object.freeze({
  GRASS: 0,
  FLOWER: 1,
  PATH: 2,
  SLAB: 3,
  BUSH: 4,
  FENCE: 5,
  WALL: 6,
  WIN_WALL: 7,
  ROOF: 8,
  ROOF_EAVE: 9,
  DOOR: 10,
  MAT: 11,
  TRUNK: 12,
  BENCH: 14,
  RIFT: 15,
  WOOD: 16,
  IN_WALL: 17,
  BOARD: 18,
  DESK: 19,
  MARBLE: 20,
  RED_CARPET: 21,
  ALTAR: 22,
  SHELF: 23,
  BLUE_WATER: 24,
  EXIT: 25,
  VOID: 26,
  PASS: 27,
  STAINED: 28,
  TABLE: 29,
  FOUNTAIN: 30,
  RPG_TABLE: 31,
  COURT: 32,
  COURT_LINE: 33,
  CORRIDOR: 34,
  LOCKER: 35,
  CHASM: 36,
  BRIDGE: 37,
  COUNTER: 38,
  IPE_MARKER: -39,
  BARRIER: 40,
  GOAL: 41,
  STAIRS: 42,
  CANTINA: 43,
});

// ---------------------------------------------------------------------------
// Utilitários básicos
// ---------------------------------------------------------------------------
export function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + amt)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function roundBox(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
  ctx.fill();
}

export function makeCanvas(scene, key, w, h) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, Math.round(w * SUPERSAMPLE), Math.round(h * SUPERSAMPLE));
  const ctx = tex.getContext();
  ctx.scale(SUPERSAMPLE, SUPERSAMPLE);
  ctx.imageSmoothingEnabled = true;
  return { tex, ctx };
}

export function finishCanvas(tex, linear = true) {
  tex.refresh();
  if (linear && typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
    tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }
}

// ---------------------------------------------------------------------------
// Pisos e Terrenos
// ---------------------------------------------------------------------------
export function drawGrass(ctx, x, y, c, r, invaded = false) {
  const v = hash(c, r, 1);
  const baseA = invaded ? '#496e3c' : '#63a342';
  const baseB = invaded ? '#426336' : '#5c9c3d';
  rect(ctx, x, y, T, T, v > 0.5 ? baseA : baseB);
  for (let i = 0; i < 8; i += 1) {
    const px = x + hash(c, r, 10 + i) * T;
    const py = y + hash(c, r, 30 + i) * T;
    ctx.strokeStyle = invaded
      ? (hash(c, r, 50 + i) > 0.5 ? '#5d834a' : '#354f2c')
      : (hash(c, r, 50 + i) > 0.5 ? '#79b852' : '#4a8a30');
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + (hash(c, r, 70 + i) - 0.5) * 2, py - 2.3);
    ctx.stroke();
  }
}

export function drawFlowers(ctx, x, y, c, r, invaded = false) {
  const colors = invaded ? ['#9f7aea', '#d6bcfa', '#cbb87b'] : ['#f6e05e', '#ffffff', '#f08fb0', '#b89cf0'];
  for (let i = 0; i < 3; i += 1) {
    if (hash(c, r, 90 + i) < 0.55) {
      circle(
        ctx,
        x + 2 + hash(c, r, 100 + i) * 12,
        y + 2 + hash(c, r, 110 + i) * 12,
        0.9,
        colors[Math.floor(hash(c, r, 120 + i) * colors.length)]
      );
    }
  }
}

export function drawCobble(ctx, x, y, c, r, invaded = false) {
  rect(ctx, x, y, T, T, invaded ? '#6c625a' : '#8f8268');
  for (let j = 0; j < 2; j += 1) {
    for (let i = 0; i < 2; i += 1) {
      const k = j * 2 + i;
      const off = j === 1 ? 3 : 0;
      const sx = x + i * 8 - off + 0.6;
      const sy = y + j * 8 + 0.6;
      const tone = (hash(c, r, k) - 0.5) * 26;
      roundBox(ctx, sx, sy, 6.9, 6.9, 2, shade(invaded ? '#9d9082' : '#c0b08f', tone));
      rect(ctx, sx + 0.6, sy + 0.5, 4.6, 1, 'rgba(255,248,224,0.32)');
    }
  }
  if (hash(c, r, 200) > 0.82) {
    ellipse(ctx, x + 3 + hash(c, r, 201) * 10, y + 3 + hash(c, r, 202) * 10, 2.3, 1.3, invaded ? 'rgba(98,64,132,0.55)' : 'rgba(84,140,56,0.72)');
  }
}

export function drawSlab(ctx, x, y, c, r, invaded = false) {
  rect(ctx, x, y, T, T, invaded ? '#84786e' : '#a79a7c');
  rect(ctx, x + 0.5, y + 0.5, T - 1, T - 1, shade(invaded ? '#b4a89c' : '#d6caa9', (hash(c, r, 3) - 0.5) * 16));
  rect(ctx, x + 0.5, y + 0.5, T - 1, 1, 'rgba(255,255,240,0.4)');
  if (hash(c, r, 4) > (invaded ? 0.35 : 0.72)) {
    ctx.strokeStyle = invaded ? 'rgba(54,34,68,0.55)' : 'rgba(110,98,74,0.22)';
    ctx.lineWidth = invaded ? 0.7 : 0.5;
    ctx.beginPath();
    const sx = x + 3 + hash(c, r, 5) * 8;
    ctx.moveTo(sx, y + 2);
    ctx.lineTo(sx + 2, y + 7);
    ctx.lineTo(sx - 1, y + 13);
    ctx.stroke();
  }
}

export function drawWoodFloor(ctx, x, y, c, r, warm = true) {
  const base = warm ? '#b8834d' : '#9c734b';
  rect(ctx, x, y, T, T, shade(base, (hash(c, r, 11) - 0.5) * 14));
  // 4 tábuas horizontais por tile
  for (let p = 0; p < 4; p += 1) {
    const py = y + p * 4;
    rect(ctx, x, py, T, 3.4, shade(base, (hash(c, r * 4 + p, 12) - 0.5) * 18));
    rect(ctx, x, py + 3.4, T, 0.6, 'rgba(56,34,16,0.42)');
    if (hash(c, r, 20 + p) > 0.55) {
      const jx = x + 3 + hash(c, r, 30 + p) * 10;
      rect(ctx, jx, py, 0.7, 3.5, 'rgba(56,34,16,0.35)');
    }
  }
}

export function drawCeramicTile(ctx, x, y, c, r, colorA = '#e3dac6', colorB = '#d4c9b2') {
  const checker = (c + r) % 2 === 0;
  rect(ctx, x, y, T, T, '#9b917d');
  rect(ctx, x + 0.5, y + 0.5, T - 1, T - 1, shade(checker ? colorA : colorB, (hash(c, r, 7) - 0.5) * 8));
  rect(ctx, x + 0.5, y + 0.5, T - 1, 1, 'rgba(255,255,255,0.42)');
}

export function drawMarbleTile(ctx, x, y, c, r) {
  rect(ctx, x, y, T, T, '#c5bfb5');
  rect(ctx, x + 0.4, y + 0.4, T - 0.8, T - 0.8, shade('#ece8df', (hash(c, r, 19) - 0.5) * 10));
  // Veios sutis de mármore
  ctx.strokeStyle = 'rgba(150,145,138,0.32)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(x + hash(c, r, 21) * 5, y + 2);
  ctx.quadraticCurveTo(x + 8, y + 8 + (hash(c, r, 22) - 0.5) * 4, x + 12 + hash(c, r, 23) * 3, y + 14);
  ctx.stroke();
}

export function drawRedCarpet(ctx, x, y, c, r) {
  rect(ctx, x, y, T, T, shade('#9d2b32', (hash(c, r, 4) - 0.5) * 10));
  rect(ctx, x, y, T, 1.2, 'rgba(255,212,130,0.22)');
  rect(ctx, x, y + T - 1.2, T, 1.2, 'rgba(60,12,16,0.25)');
  // Detalhe dourado sutil
  if ((c + r) % 2 === 0) {
    rect(ctx, x + 5, y + 5, 6, 6, 'rgba(232,188,92,0.12)');
  }
}

export function drawPoolWater(ctx, x, y, c, r, invaded = false) {
  const base = invaded ? '#5e479c' : '#2ea9d8';
  const hi = invaded ? '#a985ff' : '#7ae2ff';
  rect(ctx, x, y, T, T, shade(base, (hash(c, r, 2) - 0.5) * 14));
  // Caústicas
  ctx.strokeStyle = hi;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 4 + hash(c, r, 5) * 4);
  ctx.quadraticCurveTo(x + 8, y + 2 + hash(c, r, 6) * 6, x + 14, y + 6 + hash(c, r, 7) * 4);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------
// Paredes e Estruturas
// ---------------------------------------------------------------------------
export function drawIndoorWallBand(ctx, x, y, w, h, opts = {}) {
  const {
    topColor = '#322b26',
    wallColor = '#e3d7be',
    shadeColor = '#cabca0',
    trimColor = '#7d5a3c',
    brickBottom = false,
  } = opts;
  rect(ctx, x, y, w, Math.min(10, h * 0.22), topColor);
  const wy = y + Math.min(10, h * 0.22);
  const wh = h - Math.min(10, h * 0.22);
  rect(ctx, x, wy, w, wh, wallColor);
  rect(ctx, x, wy + wh * 0.55, w, wh * 0.45, shadeColor);
  if (brickBottom) {
    const by = wy + wh * 0.5;
    const bh = wh * 0.5 - 4;
    rect(ctx, x, by, w, bh, '#8c4835');
    for (let row = 0; row * 3 < bh; row += 1) {
      const off = row % 2 ? 3 : 0;
      for (let bx = -off; bx < w; bx += 6) {
        rect(ctx, x + Math.max(0, bx) + 0.3, by + row * 3 + 0.3, Math.min(5.4, w - Math.max(0, bx)), 2.3, shade('#ad5e46', (hash(bx, row, 41) - 0.5) * 26));
      }
    }
  }
  // Rodapé
  rect(ctx, x, y + h - 4, w, 4, trimColor);
  rect(ctx, x, y + h - 4, w, 1, 'rgba(255,255,255,0.22)');
  // Sombra da parede no chão
  const sg = ctx.createLinearGradient(0, y + h, 0, y + h + 8);
  sg.addColorStop(0, 'rgba(24,18,12,0.28)');
  sg.addColorStop(1, 'rgba(24,18,12,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(x, y + h, w, 8);
}

export function drawWindow(ctx, x, y, w = 22, h = 16, invaded = false) {
  rect(ctx, x - 1.5, y - 1.5, w + 3, h + 3, '#ded9cb');
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (invaded) {
    g.addColorStop(0, '#6a3fa8');
    g.addColorStop(1, '#26133d');
  } else {
    g.addColorStop(0, '#9ad0f5');
    g.addColorStop(1, '#4c80b4');
  }
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  rect(ctx, x + w / 2 - 0.5, y, 1, h, '#ded9cb');
  rect(ctx, x, y + h * 0.45, w, 1, '#ded9cb');
  // Brilho no vidro
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h - 1);
  ctx.lineTo(x + 8, y + 1);
  ctx.lineTo(x + 11, y + 1);
  ctx.lineTo(x + 5, y + h - 1);
  ctx.fill();
  rect(ctx, x - 2, y + h + 1.5, w + 4, 2.2, '#b9b3a3');
}

export function drawDoorway(ctx, x, y, w = 32, h = 24, label = '') {
  rect(ctx, x - 2, y - 2, w + 4, h + 2, '#5c4129');
  rect(ctx, x, y, w, h, '#281f1b');
  rect(ctx, x + 2, y + 2, w / 2 - 3, h - 2, '#8b5c36');
  rect(ctx, x + w / 2 + 1, y + 2, w / 2 - 3, h - 2, '#8b5c36');
  // Vidrinho nas portas
  rect(ctx, x + 4, y + 4, w / 2 - 7, 7, '#6ea2c8');
  rect(ctx, x + w / 2 + 3, y + 4, w / 2 - 7, 7, '#6ea2c8');
  // Maçanetas
  rect(ctx, x + w / 2 - 3, y + 13, 1.4, 3.2, '#e8d08a');
  rect(ctx, x + w / 2 + 1.6, y + 13, 1.4, 3.2, '#e8d08a');
  if (label) {
    rect(ctx, x + 2, y - 9, w - 4, 6, '#e8e2d0');
    ctx.fillStyle = '#3a2d22';
    ctx.font = 'bold 4.8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y - 6);
    ctx.textAlign = 'left';
  }
}

export function drawHedge(ctx, x, y, c, r, invaded = false) {
  rect(ctx, x, y, T, T, invaded ? '#233f2b' : '#2c6a33');
  for (let i = 0; i < 6; i += 1) {
    const px = x + hash(c, r, 300 + i) * T;
    const py = y + hash(c, r, 320 + i) * T;
    circle(ctx, px, py, 4.4 + hash(c, r, 340 + i) * 2, shade(invaded ? '#2e593a' : '#3a8a3e', (hash(c, r, 360 + i) - 0.5) * 30));
  }
  for (let i = 0; i < 4; i += 1) {
    circle(ctx, x + hash(c, r, 380 + i) * T, y + hash(c, r, 400 + i) * T * 0.7, 1.5, invaded ? '#6c965c' : '#6cbd4f');
  }
  if (hash(c, r, 420) > 0.8) {
    circle(ctx, x + 3 + hash(c, r, 421) * 10, y + 3 + hash(c, r, 422) * 10, 1, invaded ? '#b794f4' : '#f08fb0');
  }
}

// ---------------------------------------------------------------------------
// Mobiliário & Props
// ---------------------------------------------------------------------------
export function drawBench(ctx, x, y, w, color = '#c58a4e') {
  ellipse(ctx, x + w / 2 + 1, y + 13, w / 2 + 1, 2.4, 'rgba(0,0,0,0.22)');
  rect(ctx, x + 1.5, y + 7, 2, 6, '#3a2a1c');
  rect(ctx, x + w - 3.5, y + 7, 2, 6, '#3a2a1c');
  rect(ctx, x, y + 1, w, 4, shade(color, -36));
  rect(ctx, x, y + 1, w, 1, shade(color, -10));
  rect(ctx, x, y + 5, w, 5, color);
  ctx.strokeStyle = 'rgba(60,36,18,0.5)';
  ctx.lineWidth = 0.5;
  [7, 8.8].forEach((o) => {
    ctx.beginPath();
    ctx.moveTo(x, y + o);
    ctx.lineTo(x + w, y + o);
    ctx.stroke();
  });
  rect(ctx, x, y + 10, w, 1, shade(color, -60));
}

export function drawTable(ctx, x, y, w, h, topColor = '#b9814a') {
  ellipse(ctx, x + w / 2 + 1, y + h - 2, w / 2, 3.8, 'rgba(0,0,0,0.22)');
  if (w > h) {
    rect(ctx, x + 3, y + 2, w - 6, 4, shade(topColor, -28));
    rect(ctx, x + 1, y + 7, w - 2, h - 14, topColor);
    rect(ctx, x + 1, y + 7, w - 2, 1.3, shade(topColor, 22));
    rect(ctx, x + 3, y + h - 7, w - 6, 4.5, shade(topColor, -28));
  } else {
    rect(ctx, x + 2, y + 4, 4.5, h - 8, shade(topColor, -28));
    rect(ctx, x + w - 6.5, y + 4, 4.5, h - 8, shade(topColor, -28));
    rect(ctx, x + 7, y + 2, w - 14, h - 4, topColor);
    rect(ctx, x + 7, y + 2, w - 14, 1.3, shade(topColor, 22));
    rect(ctx, x + 7, y + h - 3.5, w - 14, 1.2, shade(topColor, -48));
  }
}

export function drawRpgTable(ctx, x, y, w, h) {
  ellipse(ctx, x + w / 2, y + h - 1, w / 2 + 1, 3.5, 'rgba(0,0,0,0.24)');
  roundBox(ctx, x + 1, y + 1, w - 2, h - 2, 2, '#5e3c24');
  roundBox(ctx, x + 2.5, y + 2.5, w - 5, h - 5, 1.5, '#2b6a4e'); // feltro verde RPG
  // Mapa quadriculado no centro
  rect(ctx, x + 8, y + 4, w - 16, h - 8, '#e9dfc4');
  ctx.strokeStyle = 'rgba(80,68,52,0.35)';
  ctx.lineWidth = 0.4;
  for (let gx = x + 11; gx < x + w - 8; gx += 3.5) {
    ctx.beginPath(); ctx.moveTo(gx, y + 4); ctx.lineTo(gx, y + h - 4); ctx.stroke();
  }
  for (let gy = y + 7; gy < y + h - 4; gy += 3.5) {
    ctx.beginPath(); ctx.moveTo(x + 8, gy); ctx.lineTo(x + w - 8, gy); ctx.stroke();
  }
  // Dados D20 & fichas
  circle(ctx, x + 6, y + 6, 1.3, '#e53e3e');
  circle(ctx, x + w - 6, y + h - 6, 1.3, '#63b3ed');
  rect(ctx, x + w - 11, y + 4.5, 4, 5, '#ffffff');
}

export function drawSchoolDesk(ctx, x, y, w = 30, h = 15, tilted = false) {
  ctx.save();
  if (tilted) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(0.24);
    ctx.translate(-(x + w / 2), -(y + h / 2));
  }
  rect(ctx, x + 1, y + h - 2, w - 2, 3, 'rgba(0,0,0,0.2)');
  // Cadeira
  rect(ctx, x + 4, y + h - 5, w - 8, 5, '#6e4a2b');
  // Tampo
  rect(ctx, x + 1, y + 1, w - 2, h - 6, '#c79358');
  rect(ctx, x + 1, y + 1, w - 2, 1.2, '#e2b57c');
  rect(ctx, x + 1, y + h - 6, w - 2, 1.2, '#7d542d');
  // Caderno aberto
  rect(ctx, x + 5, y + 3, 7, 5, '#f5f2e6');
  rect(ctx, x + 8.3, y + 3, 0.5, 5, '#b8b09c');
  ctx.restore();
}

export function drawBookshelf(ctx, x, y, w, h, seed = 1, damaged = false) {
  rect(ctx, x + 1, y + h - 1, w, 3, 'rgba(0,0,0,0.28)');
  rect(ctx, x, y, w, h, '#5c3b22');
  rect(ctx, x + 1, y + 1, w - 2, 2, '#8a5d3b');
  const rows = Math.max(2, Math.floor((h - 4) / 6));
  const palette = ['#c53030', '#2b6cb0', '#2f855a', '#d69e2e', '#6b46c1', '#dd6b20', '#97266d', '#319795'];
  for (let row = 0; row < rows; row += 1) {
    const sy = y + 3 + row * 6;
    rect(ctx, x + 1.5, sy, w - 3, 4.8, '#362112');
    for (let bx = x + 2; bx < x + w - 4; bx += 3) {
      if (damaged && hash(bx, row, seed) > 0.62) continue; // livros faltando/caídos
      const bh = 3.2 + hash(bx, row, seed + 5) * 1.4;
      rect(ctx, bx, sy + 4.8 - bh, 2.3, bh, palette[Math.floor(hash(bx, row, seed + 9) * palette.length)]);
    }
    rect(ctx, x + 1, sy + 4.8, w - 2, 1.1, '#7a5132');
  }
}

export function drawLockerRow(ctx, x, y, w, h, damaged = false) {
  rect(ctx, x, y + h - 1, w, 3, 'rgba(0,0,0,0.25)');
  rect(ctx, x, y, w, h, '#4f6272');
  rect(ctx, x, y, w, 2, '#7b92a6');
  const count = Math.max(1, Math.floor(w / 10));
  const cw = w / count;
  for (let i = 0; i < count; i += 1) {
    const lx = x + i * cw;
    const isOpen = damaged && hash(lx, y, 33) > 0.65;
    rect(ctx, lx + 0.8, y + 2.2, cw - 1.6, h - 3.5, isOpen ? '#242e38' : '#657c90');
    rect(ctx, lx + 2.2, y + 4.2, cw - 4.4, 1, '#394856');
    rect(ctx, lx + 2.2, y + 6, cw - 4.4, 1, '#394856');
    rect(ctx, lx + cw - 3, y + h * 0.55, 1.2, 2.8, '#cfd8e0');
  }
}

export function drawFountain(ctx, x, y, w, h, invaded = false) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = w / 2 - 1;
  const ry = h / 2 - 1;
  ellipse(ctx, cx + 1, cy + 3, rx + 2, ry + 1, 'rgba(0,0,0,0.24)');
  ellipse(ctx, cx, cy, rx, ry, '#a59e90');
  ellipse(ctx, cx, cy, rx - 3, ry - 3, invaded ? '#5e479c' : '#35b4e2');
  ellipse(ctx, cx, cy - 1, rx - 6, ry - 5, invaded ? '#8b68e0' : '#6be0ff');
  // Pedestal central
  circle(ctx, cx, cy - 2, 5.5, '#b8b1a2');
  circle(ctx, cx, cy - 3, 3.2, '#d9d3c5');
  if (!invaded) {
    circle(ctx, cx, cy - 3, 1.8, '#c4f5ff');
  } else {
    // Rachadura na fonte
    ctx.strokeStyle = '#2d1b4e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - rx + 4, cy);
    ctx.lineTo(cx, cy - 2);
    ctx.lineTo(cx + rx - 5, cy + 5);
    ctx.stroke();
  }
}

export function drawTrunk(ctx, cx, base, big = false) {
  const s = big ? 1.55 : 1;
  ellipse(ctx, cx + 6 * s, base - 1, 24 * s, 8 * s, 'rgba(10,30,12,0.32)');
  rect(ctx, cx - 4 * s, base - 13 * s, 8 * s, 13 * s, '#6b4527');
  rect(ctx, cx - 4 * s, base - 13 * s, 2.5 * s, 13 * s, '#8d6139');
  rect(ctx, cx + 2 * s, base - 13 * s, 2 * s, 13 * s, '#4d311b');
  // Raízes
  ctx.fillStyle = '#6b4527';
  ctx.beginPath();
  ctx.moveTo(cx - 7 * s, base + 1);
  ctx.lineTo(cx - 3 * s, base - 5 * s);
  ctx.lineTo(cx + 3 * s, base - 5 * s);
  ctx.lineTo(cx + 7 * s, base + 1);
  ctx.fill();
  if (big) {
    // Raízes aéreas da Figueira (Cena 04)
    ctx.strokeStyle = '#5a3a20';
    ctx.lineWidth = 1.1;
    [-12, -7, 8, 13].forEach((dx) => {
      ctx.beginPath();
      ctx.moveTo(cx + dx, base - 18);
      ctx.quadraticCurveTo(cx + dx * 0.85, base - 8, cx + dx * 1.1, base);
      ctx.stroke();
    });
  }
}

// ---------------------------------------------------------------------------
// Copas de Árvores (sprites separados acima das entidades)
// ---------------------------------------------------------------------------
export function drawCanopySprite(ctx, seed, variant = 'green') {
  const W = variant === 'figueira' ? 104 : 72;
  const H = variant === 'figueira' ? 84 : 60;
  const pal = variant === 'ipe'
    ? { out: '#7a520c', dark: '#b7791f', mid: '#ecc94b', hi: '#fef08a', dot: '#fffbeb', sh: '#8c5a10' }
    : variant === 'figueira'
      ? { out: '#153a1e', dark: '#21592b', mid: '#327c37', hi: '#55a646', dot: '#98dc6b', sh: '#17421f' }
      : { out: '#1c4a24', dark: '#2c6c32', mid: '#3f9040', hi: '#66b84d', dot: '#a6e472', sh: '#1f5427' };

  const count = variant === 'figueira' ? 20 : 14;
  const radScale = variant === 'figueira' ? 1.45 : 1;
  const blobs = [];
  for (let i = 0; i < count; i += 1) {
    const a = hash(seed, i, 1) * Math.PI * 2;
    const d = hash(seed, i, 2) * 17 * radScale;
    blobs.push([
      W / 2 + Math.cos(a) * d * 1.25,
      H * 0.47 + Math.sin(a) * d * 0.82,
      (11 + hash(seed, i, 3) * 6) * (variant === 'figueira' ? 1.2 : 1),
    ]);
  }
  blobs.forEach(([x, y, r]) => circle(ctx, x, y + 2, r + 1.4, pal.out));
  blobs.forEach(([x, y, r]) => circle(ctx, x, y + 1.5, r, pal.dark));
  blobs.forEach(([x, y, r]) => circle(ctx, x - 1.2, y - 1.4, r * 0.82, pal.mid));
  blobs.forEach(([x, y, r]) => circle(ctx, x - 3, y - 4, r * 0.5, pal.hi));
  for (let i = 0; i < 28; i += 1) {
    const a = hash(seed, i, 7) * Math.PI * 2;
    const d = hash(seed, i, 8) * 20 * radScale;
    circle(ctx, W / 2 + Math.cos(a) * d * 1.25 - 3, H * 0.4 + Math.sin(a) * d * 0.65, 1.3, pal.dot);
  }
  for (let i = 0; i < 16; i += 1) {
    const a = hash(seed, i, 9) * Math.PI * 2;
    const d = hash(seed, i, 10) * 20 * radScale;
    circle(ctx, W / 2 + Math.cos(a) * d * 1.25 + 3, H * 0.57 + Math.sin(a) * d * 0.58, 1.3, pal.sh);
  }
}

// ---------------------------------------------------------------------------
// Primitivas de Destruição (Invasão / Ação / Colapso)
// ---------------------------------------------------------------------------
export function drawVoidCrack(ctx, x, y, len, angle, seed = 1, glow = true) {
  ctx.save();
  const pts = [{ x, y }];
  let cx = x;
  let cy = y;
  let ang = angle;
  const steps = Math.max(4, Math.floor(len / 9));
  for (let i = 0; i < steps; i += 1) {
    ang += (hash(seed, i, 1) - 0.5) * 0.85;
    cx += Math.cos(ang) * (len / steps);
    cy += Math.sin(ang) * (len / steps);
    pts.push({ x: cx, y: cy });
  }
  if (glow) {
    ctx.strokeStyle = 'rgba(139, 44, 245, 0.42)';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  }
  ctx.strokeStyle = '#180a26';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();

  if (glow) {
    ctx.strokeStyle = '#e8a8ff';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCrater(ctx, x, y, radius, seed = 1) {
  // Marca de queimadura externa
  const g = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius * 1.35);
  g.addColorStop(0, 'rgba(20, 12, 26, 0.72)');
  g.addColorStop(0.55, 'rgba(38, 22, 48, 0.42)');
  g.addColorStop(1, 'rgba(38, 22, 48, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.35, 0, Math.PI * 2);
  ctx.fill();

  // Miolo da cratera
  ellipse(ctx, x, y, radius * 0.85, radius * 0.62, '#2a222b');
  ellipse(ctx, x, y + 1, radius * 0.62, radius * 0.42, '#17111a');

  // Rachaduras radiais
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + hash(seed, i, 2) * 0.7;
    drawVoidCrack(ctx, x + Math.cos(a) * radius * 0.4, y + Math.sin(a) * radius * 0.3, radius * (0.9 + hash(seed, i, 3) * 0.7), a, seed * 13 + i, hash(seed, i, 4) > 0.5);
  }
  // Pedras/entulho ao redor
  for (let i = 0; i < 8; i += 1) {
    const a = hash(seed, i, 10) * Math.PI * 2;
    const d = radius * (0.65 + hash(seed, i, 11) * 0.65);
    const rx = x + Math.cos(a) * d;
    const ry = y + Math.sin(a) * d * 0.75;
    const rw = 2 + hash(seed, i, 12) * 3.5;
    const rh = 1.6 + hash(seed, i, 13) * 2.5;
    rect(ctx, rx, ry + 1, rw, rh, 'rgba(0,0,0,0.3)');
    rect(ctx, rx, ry, rw, rh, shade('#9c9489', (hash(seed, i, 14) - 0.5) * 34));
  }
}

export function drawRubblePile(ctx, x, y, seed = 1, withRebar = true) {
  ellipse(ctx, x + 2, y + 4, 11, 5, 'rgba(0,0,0,0.28)');
  for (let i = 0; i < 6; i += 1) {
    const ox = (hash(seed, i, 1) - 0.5) * 14;
    const oy = (hash(seed, i, 2) - 0.5) * 7;
    const w = 3.5 + hash(seed, i, 3) * 5;
    const h = 2.5 + hash(seed, i, 4) * 3.5;
    rect(ctx, x + ox, y + oy, w, h, shade('#9f988d', (hash(seed, i, 5) - 0.5) * 36));
    rect(ctx, x + ox, y + oy, w, 0.9, 'rgba(255,255,255,0.25)');
  }
  if (withRebar) {
    // Vergalhão torto (Cena 10: "concreto armado, vergalhão torto")
    ctx.strokeStyle = '#5c3c2e';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 1);
    ctx.lineTo(x + 7, y - 6);
    ctx.lineTo(x + 11, y - 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x - 8, y - 5);
    ctx.stroke();
  }
}

export function drawScatteredPapers(ctx, x, y, count = 6, seed = 1) {
  for (let i = 0; i < count; i += 1) {
    const px = x + (hash(seed, i, 1) - 0.5) * 38;
    const py = y + (hash(seed, i, 2) - 0.5) * 26;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((hash(seed, i, 3) - 0.5) * 2.4);
    rect(ctx, -2.5, -1.8, 5, 3.6, '#f4efe0');
    rect(ctx, -1.8, -0.8, 3.4, 0.5, '#8c8476');
    rect(ctx, -1.8, 0.3, 2.6, 0.5, '#8c8476');
    ctx.restore();
  }
}

export function drawGlassShards(ctx, x, y, count = 8, seed = 1, colored = false) {
  const colors = ['#63b3ed', '#f6ad55', '#fc8181', '#b794f4', '#68d391'];
  for (let i = 0; i < count; i += 1) {
    const sx = x + (hash(seed, i, 1) - 0.5) * 28;
    const sy = y + (hash(seed, i, 2) - 0.5) * 18;
    ctx.fillStyle = colored ? colors[i % colors.length] : 'rgba(180, 232, 255, 0.78)';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 2.4, sy - 1.2);
    ctx.lineTo(sx + 1.2, sy + 2.2);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawDestructionPass(ctx, W, H, opts = {}) {
  const {
    seed = 7,
    craters = 2,
    cracks = 5,
    rubble = 4,
    papers = 0,
    glass = 0,
    coloredGlass = false,
    safeMargin = 28,
  } = opts;

  for (let i = 0; i < cracks; i += 1) {
    const cx = safeMargin + hash(seed, i, 10) * (W - safeMargin * 2);
    const cy = safeMargin + hash(seed, i, 11) * (H - safeMargin * 2);
    const len = 26 + hash(seed, i, 12) * 58;
    const ang = hash(seed, i, 13) * Math.PI * 2;
    drawVoidCrack(ctx, cx, cy, len, ang, seed * 19 + i, true);
  }
  for (let i = 0; i < craters; i += 1) {
    const cx = safeMargin + 20 + hash(seed, i, 20) * (W - safeMargin * 2 - 40);
    const cy = safeMargin + 20 + hash(seed, i, 21) * (H - safeMargin * 2 - 40);
    drawCrater(ctx, cx, cy, 13 + hash(seed, i, 22) * 10, seed * 29 + i);
  }
  for (let i = 0; i < rubble; i += 1) {
    const rx = safeMargin + hash(seed, i, 30) * (W - safeMargin * 2);
    const ry = safeMargin + hash(seed, i, 31) * (H - safeMargin * 2);
    drawRubblePile(ctx, rx, ry, seed * 37 + i, i % 2 === 0);
  }
  if (papers > 0) {
    for (let i = 0; i < papers; i += 1) {
      drawScatteredPapers(ctx, safeMargin + hash(seed, i, 40) * (W - safeMargin * 2), safeMargin + hash(seed, i, 41) * (H - safeMargin * 2), 5, seed * 41 + i);
    }
  }
  if (glass > 0) {
    for (let i = 0; i < glass; i += 1) {
      drawGlassShards(ctx, safeMargin + hash(seed, i, 50) * (W - safeMargin * 2), safeMargin + hash(seed, i, 51) * (H - safeMargin * 2), 7, seed * 43 + i, coloredGlass);
    }
  }
  // Vinheta sombria de invasão nas bordas
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.68);
  vg.addColorStop(0, 'rgba(120, 40, 200, 0.04)');
  vg.addColorStop(1, 'rgba(20, 8, 36, 0.34)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------------------
// Texturas auxiliares compartilhadas (partículas & copas)
// ---------------------------------------------------------------------------
export const AUX_KEYS = Object.freeze({
  CANOPY_GREEN_A: 'ep1_canopy_green_a',
  CANOPY_GREEN_B: 'ep1_canopy_green_b',
  CANOPY_IPE: 'ep1_canopy_ipe',
  CANOPY_FIGUEIRA: 'ep1_canopy_figueira',
  LEAF: 'ep1_part_leaf',
  PETAL: 'ep1_part_petal',
  MOTE: 'ep1_part_mote',
  SPARK: 'ep1_part_spark',
});

export function ensureSharedAuxTextures(scene) {
  const ensureCanopy = (key, seed, variant, w = 72, h = 60) => {
    if (scene.textures.exists(key)) return;
    const { tex, ctx } = makeCanvas(scene, key, w, h);
    drawCanopySprite(ctx, seed, variant);
    finishCanvas(tex);
  };
  ensureCanopy(AUX_KEYS.CANOPY_GREEN_A, 11, 'green');
  ensureCanopy(AUX_KEYS.CANOPY_GREEN_B, 28, 'green');
  ensureCanopy(AUX_KEYS.CANOPY_IPE, 43, 'ipe');
  ensureCanopy(AUX_KEYS.CANOPY_FIGUEIRA, 77, 'figueira', 104, 84);

  if (!scene.textures.exists(AUX_KEYS.LEAF)) {
    const { tex, ctx } = makeCanvas(scene, AUX_KEYS.LEAF, 5, 4);
    ctx.fillStyle = '#7ab94a';
    ctx.beginPath();
    ctx.ellipse(2.5, 2, 2.2, 1.2, 0.5, 0, Math.PI * 2);
    ctx.fill();
    finishCanvas(tex);
  }
  if (!scene.textures.exists(AUX_KEYS.PETAL)) {
    const { tex, ctx } = makeCanvas(scene, AUX_KEYS.PETAL, 5, 4);
    ctx.fillStyle = '#f6e05e';
    ctx.beginPath();
    ctx.ellipse(2.5, 2, 2.1, 1.3, 0.3, 0, Math.PI * 2);
    ctx.fill();
    finishCanvas(tex);
  }
  if (!scene.textures.exists(AUX_KEYS.MOTE)) {
    const { tex, ctx } = makeCanvas(scene, AUX_KEYS.MOTE, 4, 4);
    const g = ctx.createRadialGradient(2, 2, 0, 2, 2, 2);
    g.addColorStop(0, 'rgba(255,244,200,1)');
    g.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 4);
    finishCanvas(tex);
  }
  if (!scene.textures.exists(AUX_KEYS.SPARK)) {
    const { tex, ctx } = makeCanvas(scene, AUX_KEYS.SPARK, 4, 4);
    const g = ctx.createRadialGradient(2, 2, 0, 2, 2, 2);
    g.addColorStop(0, 'rgba(220,248,255,1)');
    g.addColorStop(0.5, 'rgba(130,210,255,0.8)');
    g.addColorStop(1, 'rgba(130,210,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 4);
    finishCanvas(tex);
  }
}

/**
 * Adiciona atmosfera viva ao mapa (feixes de sol, folhas/pétalas caindo no prólogo ou
 * SUBINDO na invasão conforme Cena 10, faíscas elétricas e poeira/brasas do Vazio).
 */
export function attachAtmosphereFX(scene, group, W, H, opts = {}) {
  const {
    isExterior = true,
    isInvaded = false,
    hasYellowPetals = false,
    hasWaterShimmer = false,
    hasStainedGlass = false,
    shaftPositions = null,
  } = opts;

  ensureSharedAuxTextures(scene);

  const shaftColor = isInvaded ? 0xb48cff : 0xfff1c0;
  if (isExterior || hasStainedGlass) {
    const shafts = scene.add.graphics().setDepth(DEPTH_LAYERS.ATMOSPHERE - 50);
    shafts.setBlendMode(Phaser.BlendModes.ADD);
    const pos = shaftPositions || [[W * 0.2, 28], [W * 0.5, 24], [W * 0.78, 30]];
    pos.forEach(([sx, sy], idx) => {
      const col = hasStainedGlass
        ? [0x63b3ed, 0xf6e05e, 0xf687b3][idx % 3]
        : shaftColor;
      shafts.fillStyle(col, hasStainedGlass ? (isInvaded ? 0.05 : 0.09) : 0.05);
      shafts.fillPoints([
        { x: sx, y: sy },
        { x: sx + 30, y: sy },
        { x: sx + 120, y: H - 14 },
        { x: sx + 74, y: H - 14 },
      ], true);
    });
    group.add(shafts);
    scene.tweens.add({
      targets: shafts,
      alpha: { from: 0.55, to: 1 },
      duration: 4000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  // Folhas / pétalas: no prólogo caem suavemente; na invasão SOBEM (Cena 10: "Olha pras folhas... elas tão subindo!")
  if (isExterior) {
    const leafKey = hasYellowPetals ? AUX_KEYS.PETAL : AUX_KEYS.LEAF;
    const leaves = scene.add.particles(0, 0, leafKey, {
      x: { min: 0, max: W },
      y: isInvaded ? { min: H * 0.35, max: H + 8 } : { min: -10, max: H * 0.5 },
      lifespan: isInvaded ? 6500 : 9000,
      speedX: isInvaded ? { min: -10, max: 10 } : { min: -14, max: -4 },
      speedY: isInvaded ? { min: -28, max: -12 } : { min: 7, max: 16 },
      rotate: { min: 0, max: 360 },
      scale: { min: 0.7, max: 1.25 },
      alpha: { values: [0, 0.95, 0] },
      frequency: isInvaded ? 520 : 1050,
      maxAliveParticles: isInvaded ? 18 : 12,
      tint: isInvaded ? (hasYellowPetals ? 0xe9d8fd : 0xc9a0ff) : 0xffffff,
    });
    leaves.setDepth(DEPTH_LAYERS.OVERHEAD_CANOPY + 2);
    group.add(leaves);
  }

  // Poeira de luz (prólogo) ou brasas/cinzas dimensionais (invasão)
  const motes = scene.add.particles(0, 0, AUX_KEYS.MOTE, {
    x: { min: 0, max: W },
    y: { min: 16, max: H },
    lifespan: isInvaded ? 4200 : 6000,
    speedX: { min: -5, max: 5 },
    speedY: isInvaded ? { min: -18, max: -6 } : { min: -6, max: -1 },
    scale: { start: 0.75, end: 1.55 },
    alpha: { values: [0, 0.8, 0] },
    frequency: isInvaded ? 280 : 480,
    maxAliveParticles: isInvaded ? 26 : 18,
    blendMode: 'ADD',
    tint: isInvaded ? [0xb794f4, 0xf6ad55, 0x63b3ed] : shaftColor,
  });
  motes.setDepth(DEPTH_LAYERS.ATMOSPHERE - 40);
  group.add(motes);

  // Na invasão: faíscas elétricas de fios partidos ("fio de alta tensão vivo" - Cena 10)
  if (isInvaded) {
    const sparkSpots = [
      [W * 0.22, H * 0.34],
      [W * 0.76, H * 0.62],
    ];
    sparkSpots.forEach(([sx, sy]) => {
      const sp = scene.add.particles(sx, sy, AUX_KEYS.SPARK, {
        lifespan: { min: 220, max: 480 },
        speed: { min: 18, max: 52 },
        angle: { min: 200, max: 340 },
        gravityY: 90,
        scale: { start: 1.1, end: 0 },
        alpha: { start: 1, end: 0 },
        frequency: 1400,
        quantity: 4,
        blendMode: 'ADD',
      });
      sp.setDepth(DEPTH_LAYERS.COMBAT_FX - 10);
      group.add(sp);
    });
  }

  if (hasWaterShimmer) {
    const shimmer = scene.add.particles(0, 0, AUX_KEYS.SPARK, {
      x: { min: W * 0.28, max: W * 0.72 },
      y: { min: H * 0.42, max: H * 0.76 },
      lifespan: 1200,
      scale: { values: [0, 1.1, 0] },
      alpha: { values: [0, 0.7, 0] },
      frequency: 360,
      maxAliveParticles: 10,
      blendMode: 'ADD',
      tint: isInvaded ? 0xd6bcfa : 0xffffff,
    });
    shimmer.setDepth(DEPTH_LAYERS.GROUND_DETAIL + 2);
    group.add(shimmer);
  }
}

/**
 * Estampa dano de batalha AO VIVO no chão da cena (crateras, rachaduras, poça eletrificada,
 * escombros voando) durante cenas de ação, chefes (O Fragmento, Medeiros) e transições de fase!
 */
export function stampLiveBattleDamage(scene, group, x, y, type = 'crater') {
  ensureSharedAuxTextures(scene);
  const g = scene.add.graphics().setDepth(DEPTH_LAYERS.GROUND_DETAIL + 3);
  if (type === 'crater' || type === 'slam') {
    const r = type === 'slam' ? 24 : 18;
    g.fillStyle(0x160a22, 0.62);
    g.fillEllipse(x, y, r * 1.9, r * 1.25);
    g.fillStyle(0x0c0612, 0.78);
    g.fillEllipse(x, y, r * 1.2, r * 0.78);
    g.lineStyle(1.4, 0xb794f4, 0.85);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + (x + y) * 0.01;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.3);
      g.lineTo(x + Math.cos(a + 0.15) * r * 0.95, y + Math.sin(a + 0.15) * r * 0.65);
      g.lineTo(x + Math.cos(a - 0.1) * r * 1.45, y + Math.sin(a - 0.1) * r * 0.95);
      g.strokePath();
    }
  } else if (type === 'electric') {
    // Poça eletrocutada (Cena 17 Sinergia 1: "Piso molhado eletrocutado!")
    g.fillStyle(0x2b6cb0, 0.42);
    g.fillEllipse(x, y, 56, 30);
    g.lineStyle(1.5, 0x90cdf4, 0.92);
    for (let i = 0; i < 4; i += 1) {
      const ox = x - 20 + i * 12;
      g.beginPath();
      g.moveTo(ox, y - 8);
      g.lineTo(ox + 4, y);
      g.lineTo(ox - 3, y + 6);
      g.lineTo(ox + 5, y + 10);
      g.strokePath();
    }
  } else if (type === 'rift') {
    g.lineStyle(4, 0x8b2cf5, 0.5);
    g.lineBetween(x - 28, y - 6, x + 28, y + 8);
    g.lineStyle(1.5, 0xf0d6ff, 0.95);
    g.lineBetween(x - 26, y - 5, x + 26, y + 7);
  }
  if (group) group.add(g);

  // Explosão de partículas de entulho / faíscas
  const burst = scene.add.particles(x, y, AUX_KEYS.SPARK, {
    lifespan: { min: 260, max: 520 },
    speed: { min: 28, max: 92 },
    angle: { min: 0, max: 360 },
    scale: { start: 1.3, end: 0 },
    alpha: { start: 1, end: 0 },
    blendMode: 'ADD',
    tint: type === 'electric' ? [0x63b3ed, 0xffffff] : [0xd6bcfa, 0xf6ad55, 0xffffff],
    emitting: false,
  });
  burst.setDepth(DEPTH_LAYERS.COMBAT_FX);
  burst.explode(14);
  scene.time.delayedCall(600, () => burst.destroy());
}
