/**
 * SescPatioRenderer: Renderiza proceduralmente o Pátio Central do Sesc (cenário principal
 * do Episódio 1) em tempo de execução, SEM depender de imagem pré-renderizada.
 *
 *  - Chão, prédios, quadra, mobiliário e sombras são pintados 1x num canvas em 2x de resolução
 *    (supersampling) a partir do próprio grid do mapa → arte sempre alinhada à colisão.
 *  - Copas das árvores ficam em sprites separados acima das entidades (jogador passa por trás)
 *    e balançam levemente.
 *  - Atmosfera viva: folhas caindo, partículas de poeira/luz e feixes de sol.
 *
 * Substitui o antigo `bg_sesc_patio.jpg` (~800 KB) por ~0 KB de assets.
 */

import { SESC_MAPS, TILE_SIZE } from '../data/maps/sescMaps.js';
import { DEPTH_LAYERS } from '../rendering/RenderLayers.js';

const MAP_ID = 'sesc_patio_central';
const S = 2; // fator de supersampling do canvas
const T = TILE_SIZE;

const KEY_GROUND = 'patio_proc_ground';
const KEY_CANOPY = ['patio_proc_canopy_a', 'patio_proc_canopy_b'];
const KEY_LEAF = 'patio_proc_leaf';
const KEY_MOTE = 'patio_proc_mote';

// IDs numéricos do grid (ver CHAR_TO_TILE em sescMaps.js)
const ID = { GRASS: 0, FLOWER: 1, PATH: 2, SLAB: 3, BUSH: 4, FENCE: 5, WALL: 6, DOOR: 10, MAT: 11, TRUNK: 12, BENCH: 14, PASS: 27, TABLE: 29 };

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------
function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c((n >> 16) & 255);
  const g = c((n >> 8) & 255);
  const b = c(n & 255);
  return `rgb(${r},${g},${b})`;
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

const isGroundId = (id) => id === ID.GRASS || id === ID.FLOWER || id === ID.TRUNK || id === ID.BUSH || id === ID.FENCE;

// ---------------------------------------------------------------------------
// Chão
// ---------------------------------------------------------------------------
function drawGrass(ctx, x, y, c, r) {
  const v = hash(c, r, 1);
  rect(ctx, x, y, T, T, v > 0.5 ? '#63a342' : '#5c9c3d');
  for (let i = 0; i < 9; i += 1) {
    const px = x + hash(c, r, 10 + i) * T;
    const py = y + hash(c, r, 30 + i) * T;
    ctx.strokeStyle = hash(c, r, 50 + i) > 0.5 ? '#79b852' : '#4a8a30';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + (hash(c, r, 70 + i) - 0.5) * 2, py - 2.4);
    ctx.stroke();
  }
}

function drawFlowers(ctx, x, y, c, r) {
  const colors = ['#f6e05e', '#ffffff', '#f08fb0', '#b89cf0'];
  for (let i = 0; i < 3; i += 1) {
    if (hash(c, r, 90 + i) < 0.55) {
      circle(ctx, x + 2 + hash(c, r, 100 + i) * 12, y + 2 + hash(c, r, 110 + i) * 12, 0.9, colors[Math.floor(hash(c, r, 120 + i) * 4)]);
    }
  }
}

function drawCobble(ctx, x, y, c, r) {
  rect(ctx, x, y, T, T, '#8f8268');
  for (let j = 0; j < 2; j += 1) {
    for (let i = 0; i < 2; i += 1) {
      const k = j * 2 + i;
      const off = j === 1 ? 3 : 0;
      const sx = x + i * 8 - off + 0.6;
      const sy = y + j * 8 + 0.6;
      const tone = (hash(c, r, k) - 0.5) * 26;
      ctx.fillStyle = shade('#c0b08f', tone);
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(sx, sy, 6.9, 6.9, 2) : ctx.rect(sx, sy, 6.9, 6.9);
      ctx.fill();
      rect(ctx, sx + 0.6, sy + 0.5, 4.6, 1, 'rgba(255,248,224,0.35)');
    }
  }
  // Musgo e ervas nas juntas
  if (hash(c, r, 200) > 0.82) {
    ellipse(ctx, x + 3 + hash(c, r, 201) * 10, y + 3 + hash(c, r, 202) * 10, 2.4, 1.4, 'rgba(84,140,56,0.75)');
  }
  if (hash(c, r, 210) > 0.9) {
    ctx.strokeStyle = '#6aa844';
    ctx.lineWidth = 0.7;
    const wx = x + 2 + hash(c, r, 211) * 12;
    const wy = y + 4 + hash(c, r, 212) * 10;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx - 1.5, wy - 3);
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 1.5, wy - 3);
    ctx.stroke();
  }
}

function drawSlab(ctx, x, y, c, r) {
  rect(ctx, x, y, T, T, '#a79a7c');
  rect(ctx, x + 0.5, y + 0.5, T - 1, T - 1, shade('#d6caa9', (hash(c, r, 3) - 0.5) * 16));
  rect(ctx, x + 0.5, y + 0.5, T - 1, 1, 'rgba(255,255,240,0.45)');
  if (hash(c, r, 4) > 0.7) {
    ctx.strokeStyle = 'rgba(110,98,74,0.22)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    const sx = x + 3 + hash(c, r, 5) * 8;
    ctx.moveTo(sx, y + 2);
    ctx.lineTo(sx + 2, y + 7);
    ctx.lineTo(sx - 1, y + 13);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------------------
// Estruturas
// ---------------------------------------------------------------------------
function drawAC(ctx, x, y) {
  rect(ctx, x, y, 14, 11, '#6b6e72');
  rect(ctx, x, y, 14, 1.5, '#a9adb2');
  circle(ctx, x + 7, y + 5.8, 4.2, '#3b3e42');
  circle(ctx, x + 7, y + 5.8, 3.2, '#8d9298');
  for (let a = 0; a < 6; a += 1) {
    ctx.strokeStyle = '#2f3236';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(x + 7, y + 5.8);
    ctx.lineTo(x + 7 + Math.cos((a * Math.PI) / 3) * 3.2, y + 5.8 + Math.sin((a * Math.PI) / 3) * 3.2);
    ctx.stroke();
  }
  rect(ctx, x, y + 11, 14, 2, 'rgba(0,0,0,0.25)');
}

function drawRoof(ctx, x, y, w, h, seed) {
  rect(ctx, x, y, w, h, '#6e6c66');
  rect(ctx, x + 1, y + 1, w - 2, h - 2, '#b0ada3');
  rect(ctx, x + 4, y + 4, w - 8, h - 8, '#9b9890');
  rect(ctx, x + 4, y + 4, w - 8, 1.5, 'rgba(255,255,255,0.18)');
  // manchas e remendos
  for (let i = 0; i < Math.floor((w * h) / 260); i += 1) {
    const px = x + 6 + hash(seed, i, 1) * (w - 20);
    const py = y + 6 + hash(seed, i, 2) * (h - 20);
    ellipse(ctx, px, py, 3 + hash(seed, i, 3) * 9, 2 + hash(seed, i, 4) * 6, `rgba(70,68,60,${0.05 + hash(seed, i, 5) * 0.08})`);
  }
  // juntas de impermeabilização
  ctx.strokeStyle = 'rgba(60,58,52,0.35)';
  ctx.lineWidth = 0.6;
  for (let gx = x + 20; gx < x + w - 8; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, y + 5);
    ctx.lineTo(gx, y + h - 5);
    ctx.stroke();
  }
  // sombra interna do parapeito
  rect(ctx, x + 4, y + h - 8, w - 8, 3, 'rgba(0,0,0,0.12)');
}

function drawFacade(ctx, b, opts = {}) {
  const { x, w, fy, fh = 48 } = b;
  const bandH = 12;
  // Faixa de concreto
  rect(ctx, x, fy, w, bandH, '#aba699');
  rect(ctx, x, fy, w, 1.5, '#cfcabc');
  rect(ctx, x, fy + bandH - 2, w, 2, 'rgba(0,0,0,0.22)');
  // Tijolos
  const by = fy + bandH;
  const bh = fh - bandH;
  rect(ctx, x, by, w, bh, '#7d3f2e');
  for (let row = 0; row * 3 < bh; row += 1) {
    const off = row % 2 ? 3 : 0;
    for (let bx = -off; bx < w; bx += 6) {
      const tone = (hash(Math.floor(x) + bx, row, b.seed || 1) - 0.5) * 34;
      ctx.fillStyle = shade('#a65a42', tone);
      ctx.fillRect(x + Math.max(0, bx) + 0.3, by + row * 3 + 0.3, Math.min(5.4, w - Math.max(0, bx)), 2.4);
    }
  }
  // Plinto
  rect(ctx, x, fy + fh - 4, w, 4, '#8a867b');
  rect(ctx, x, fy + fh - 4, w, 1, '#b3afa2');
  // Janelas
  const doorX0 = opts.doorX0 ?? -999;
  const doorX1 = opts.doorX1 ?? -999;
  for (let wx = x + 8; wx + 18 <= x + w - 4; wx += 24) {
    if (wx + 18 > doorX0 - 2 && wx < doorX1 + 2) continue;
    const wy = by + 5;
    rect(ctx, wx - 1.5, wy - 1.5, 21, 18, '#d9d4c5');
    const g = ctx.createLinearGradient(0, wy, 0, wy + 15);
    g.addColorStop(0, '#8cc3ea');
    g.addColorStop(1, '#3d6c9c');
    ctx.fillStyle = g;
    ctx.fillRect(wx, wy, 18, 15);
    rect(ctx, wx + 8.5, wy, 1, 15, '#d9d4c5');
    rect(ctx, wx, wy + 6.5, 18, 1, '#d9d4c5');
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(wx + 2, wy + 14);
    ctx.lineTo(wx + 8, wy + 1);
    ctx.lineTo(wx + 11, wy + 1);
    ctx.lineTo(wx + 5, wy + 14);
    ctx.fill();
    rect(ctx, wx - 2, wy + 16.5, 22, 2.5, '#bdb8a9');
    rect(ctx, wx - 2, wy + 19, 22, 1, 'rgba(0,0,0,0.25)');
  }
  // Sombra projetada no chão
  const sg = ctx.createLinearGradient(0, fy + fh, 0, fy + fh + 9);
  sg.addColorStop(0, 'rgba(30,24,16,0.32)');
  sg.addColorStop(1, 'rgba(30,24,16,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(x, fy + fh, w, 9);
}

function drawBuilding(ctx, b, opts) {
  drawRoof(ctx, b.x, b.y, b.w, b.h - b.fh, b.seed || 3);
  (b.acs || []).forEach(([ax, ay]) => drawAC(ctx, b.x + ax, b.y + ay));
  drawFacade(ctx, { ...b, fy: b.y + b.h - b.fh }, opts);
}

function drawEntrance(ctx) {
  const x = 224;
  const y = 150;
  // Porta dupla de vidro
  rect(ctx, x - 1.5, y + 2, 35, 24, '#3a362e');
  const g = ctx.createLinearGradient(0, y + 3, 0, y + 26);
  g.addColorStop(0, '#5f87ad');
  g.addColorStop(1, '#22364a');
  ctx.fillStyle = g;
  ctx.fillRect(x, y + 4, 15, 22);
  ctx.fillRect(x + 17, y + 4, 15, 22);
  rect(ctx, x + 15, y + 2, 2, 24, '#cfcabc');
  rect(ctx, x + 13, y + 14, 1, 5, '#e8e4d6');
  rect(ctx, x + 18, y + 14, 1, 5, '#e8e4d6');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x + 2, y + 5, 3, 20);
  // Marquise
  rect(ctx, x - 8, y - 3, 48, 7, '#cfcabc');
  rect(ctx, x - 8, y - 3, 48, 1.5, '#ece8da');
  rect(ctx, x - 8, y + 4, 48, 2, 'rgba(0,0,0,0.3)');
  // Degrau
  rect(ctx, x - 6, y + 26, 44, 2, '#bdb8a9');
}

function drawSign(ctx) {
  rect(ctx, 296, 130, 34, 9, '#cfcabc');
  ctx.fillStyle = '#6c685d';
  ctx.font = 'bold 8px monospace';
  ctx.textBaseline = 'top';
  ctx.fillText('SESC', 298.5, 130.6);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillText('SESC', 298, 130.2);
}

function drawCourt(ctx) {
  const cx0 = 352;
  const cy0 = 52;
  const cw = 192;
  const ch = 108;
  // Terra batida em volta
  rect(ctx, 336, 48, 208, 128, '#7b9a45');
  // Gramado listrado
  for (let i = 0; i < Math.ceil(cw / 12); i += 1) {
    rect(ctx, cx0 + i * 12, cy0, 12, ch, i % 2 ? '#4f9a3a' : '#58a542');
  }
  // Pontos gastos (áreas de gol)
  ellipse(ctx, cx0 + 8, cy0 + ch / 2, 14, 22, 'rgba(150,110,60,0.35)');
  ellipse(ctx, cx0 + cw - 8, cy0 + ch / 2, 14, 22, 'rgba(150,110,60,0.35)');
  // Linhas
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 1;
  const lx = cx0 + 4;
  const ly = cy0 + 4;
  const lw = cw - 8;
  const lh = ch - 8;
  ctx.strokeRect(lx, ly, lw, lh);
  ctx.beginPath();
  ctx.moveTo(lx + lw / 2, ly);
  ctx.lineTo(lx + lw / 2, ly + lh);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lx + lw / 2, ly + lh / 2, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(lx, ly + 22, 30, lh - 44);
  ctx.strokeRect(lx + lw - 30, ly + 22, 30, lh - 44);
  ctx.strokeRect(lx, ly + 34, 12, lh - 68);
  ctx.strokeRect(lx + lw - 12, ly + 34, 12, lh - 68);
  circle(ctx, lx + lw / 2, ly + lh / 2, 1.2, '#ffffff');
  circle(ctx, lx + 22, ly + lh / 2, 1, '#ffffff');
  circle(ctx, lx + lw - 22, ly + lh / 2, 1, '#ffffff');
  // Traves
  [[cx0 - 1, 1], [cx0 + cw - 9, -1]].forEach(([gx]) => {
    rect(ctx, gx, cy0 + 34, 10, 40, 'rgba(235,235,235,0.18)');
    ctx.strokeStyle = '#f0f0f0';
    ctx.strokeRect(gx + 0.5, cy0 + 34.5, 9, 39);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 0.4;
    for (let k = 0; k < 10; k += 2) {
      ctx.beginPath();
      ctx.moveTo(gx + k, cy0 + 34);
      ctx.lineTo(gx + k, cy0 + 74);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
  });
}

function drawFences(ctx) {
  const mesh = (x, y, w, h) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.strokeStyle = 'rgba(70,82,92,0.5)';
    ctx.lineWidth = 0.5;
    for (let k = -h; k < w + h; k += 3) {
      ctx.beginPath();
      ctx.moveTo(x + k, y);
      ctx.lineTo(x + k + h, y + h);
      ctx.moveTo(x + k + h, y);
      ctx.lineTo(x + k, y + h);
      ctx.stroke();
    }
    ctx.restore();
  };
  const post = (px, py, ph) => {
    rect(ctx, px - 1, py, 2.2, ph, '#6d747a');
    rect(ctx, px - 1, py, 0.8, ph, '#a7afb5');
    circle(ctx, px, py, 1.4, '#8c949a');
  };
  // Cerca sul (com portão entre x=400 e x=432)
  const fy = 158;
  const segs = [[336, 400], [432, 544]];
  segs.forEach(([a, b]) => {
    mesh(a, fy + 3, b - a, 11);
    rect(ctx, a, fy + 2, b - a, 1.6, '#8c949a');
    rect(ctx, a, fy + 14, b - a, 1.2, '#8c949a');
    for (let px = a; px <= b; px += 32) post(px, fy, 18);
  });
  post(401, fy - 1, 19);
  post(431, fy - 1, 19);
  // Portão aberto
  rect(ctx, 401, fy + 2, 1.5, 15, '#c8cdd2');
  mesh(398, fy + 3, 3, 11);
  // Cerca oeste
  mesh(336, 50, 7, 108);
  rect(ctx, 336, 48, 1.6, 112, '#8c949a');
  rect(ctx, 342, 48, 1.2, 112, '#8c949a');
  for (let py = 48; py < 160; py += 32) post(339, py, 14);
  // Sombra da cerca no chão
  rect(ctx, 336, fy + 17, 64, 2, 'rgba(0,0,0,0.18)');
  rect(ctx, 432, fy + 17, 112, 2, 'rgba(0,0,0,0.18)');
}

function drawHedge(ctx, x, y, c, r) {
  rect(ctx, x, y, T, T, '#2c6a33');
  for (let i = 0; i < 6; i += 1) {
    const px = x + hash(c, r, 300 + i) * T;
    const py = y + hash(c, r, 320 + i) * T;
    circle(ctx, px, py, 4.5 + hash(c, r, 340 + i) * 2, shade('#3a8a3e', (hash(c, r, 360 + i) - 0.5) * 30));
  }
  for (let i = 0; i < 5; i += 1) {
    const px = x + hash(c, r, 380 + i) * T;
    const py = y + hash(c, r, 400 + i) * T * 0.7;
    circle(ctx, px, py, 1.6, '#6cbd4f');
  }
  if (hash(c, r, 420) > 0.8) circle(ctx, x + 3 + hash(c, r, 421) * 10, y + 3 + hash(c, r, 422) * 10, 1, '#f08fb0');
}

function drawBench(ctx, x, y, w) {
  ellipse(ctx, x + w / 2 + 1, y + 13, w / 2 + 1, 2.4, 'rgba(0,0,0,0.22)');
  rect(ctx, x + 1.5, y + 7, 2, 6, '#3a2a1c');
  rect(ctx, x + w - 3.5, y + 7, 2, 6, '#3a2a1c');
  rect(ctx, x, y + 1, w, 4, '#8f5c33');
  rect(ctx, x, y + 1, w, 1, '#b07842');
  rect(ctx, x, y + 5, w, 5, '#c58a4e');
  ctx.strokeStyle = 'rgba(60,36,18,0.55)';
  ctx.lineWidth = 0.5;
  [7, 8.8].forEach((o) => {
    ctx.beginPath();
    ctx.moveTo(x, y + o);
    ctx.lineTo(x + w, y + o);
    ctx.stroke();
  });
  rect(ctx, x, y + 10, w, 1, '#6a4223');
}

function drawTable(ctx, x, y, w, h) {
  ellipse(ctx, x + w / 2 + 1, y + h - 2, w / 2, 4, 'rgba(0,0,0,0.2)');
  if (w > h) {
    // Mesa longa horizontal com bancos frente/trás
    rect(ctx, x + 4, y + 2, w - 8, 4, '#8f5c33');
    rect(ctx, x + 2, y + 8, w - 4, h - 16, '#b9814a');
    rect(ctx, x + 2, y + 8, w - 4, 1.2, '#d49c62');
    ctx.strokeStyle = 'rgba(60,36,18,0.45)';
    ctx.lineWidth = 0.5;
    for (let k = 4; k < h - 16; k += 4) {
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 8 + k);
      ctx.lineTo(x + w - 2, y + 8 + k);
      ctx.stroke();
    }
    rect(ctx, x + 4, y + h - 8, w - 8, 5, '#8f5c33');
    rect(ctx, x + 4, y + h - 8, w - 8, 1.2, '#b07842');
  } else {
    // Mesa de piquenique vertical com bancos nas laterais
    rect(ctx, x + 3, y + 5, 5, h - 10, '#8f5c33');
    rect(ctx, x + w - 8, y + 5, 5, h - 10, '#8f5c33');
    rect(ctx, x + 3, y + 5, 1.2, h - 10, '#b07842');
    rect(ctx, x + w - 8, y + 5, 1.2, h - 10, '#b07842');
    rect(ctx, x + 9, y + 3, w - 18, h - 6, '#b9814a');
    rect(ctx, x + 9, y + 3, w - 18, 1.2, '#d49c62');
    ctx.strokeStyle = 'rgba(60,36,18,0.45)';
    ctx.lineWidth = 0.5;
    for (let k = 5; k < h - 6; k += 5) {
      ctx.beginPath();
      ctx.moveTo(x + 9, y + 3 + k);
      ctx.lineTo(x + w - 9, y + 3 + k);
      ctx.stroke();
    }
    rect(ctx, x + 9, y + h - 4, w - 18, 1.2, '#6a4223');
  }
}

function drawTrunk(ctx, cx, base) {
  ellipse(ctx, cx + 8, base - 1, 26, 8, 'rgba(10,30,12,0.3)');
  rect(ctx, cx - 4, base - 12, 8, 12, '#6b4527');
  rect(ctx, cx - 4, base - 12, 2.5, 12, '#8d6139');
  rect(ctx, cx + 2, base - 12, 2, 12, '#4d311b');
  ctx.fillStyle = '#6b4527';
  ctx.beginPath();
  ctx.moveTo(cx - 6, base);
  ctx.lineTo(cx - 3, base - 5);
  ctx.lineTo(cx + 3, base - 5);
  ctx.lineTo(cx + 6, base);
  ctx.fill();
}

function drawCanopy(ctx, seed) {
  const W = 72;
  const H = 60;
  const blobs = [];
  for (let i = 0; i < 14; i += 1) {
    const a = hash(seed, i, 1) * Math.PI * 2;
    const d = hash(seed, i, 2) * 17;
    blobs.push([W / 2 + Math.cos(a) * d * 1.25, 28 + Math.sin(a) * d * 0.85, 11 + hash(seed, i, 3) * 6]);
  }
  blobs.forEach(([x, y, r]) => circle(ctx, x, y + 2, r + 1.4, '#1c4a24'));
  blobs.forEach(([x, y, r]) => circle(ctx, x, y + 1.5, r, '#2c6c32'));
  blobs.forEach(([x, y, r]) => circle(ctx, x - 1.2, y - 1.4, r * 0.82, '#3f9040'));
  blobs.forEach(([x, y, r]) => circle(ctx, x - 3, y - 4, r * 0.5, '#66b84d'));
  for (let i = 0; i < 26; i += 1) {
    const a = hash(seed, i, 7) * Math.PI * 2;
    const d = hash(seed, i, 8) * 20;
    circle(ctx, W / 2 + Math.cos(a) * d * 1.3 - 3, 24 + Math.sin(a) * d * 0.7, 1.2, '#a6e472');
  }
  for (let i = 0; i < 16; i += 1) {
    const a = hash(seed, i, 9) * Math.PI * 2;
    const d = hash(seed, i, 10) * 20;
    circle(ctx, W / 2 + Math.cos(a) * d * 1.3 + 3, 34 + Math.sin(a) * d * 0.6, 1.3, '#1f5427');
  }
}

// ---------------------------------------------------------------------------
// Construção das texturas
// ---------------------------------------------------------------------------
function makeCanvas(scene, key, w, h) {
  const tex = scene.textures.createCanvas(key, w * S, h * S);
  const ctx = tex.getContext();
  ctx.scale(S, S);
  return { tex, ctx };
}

function finish(tex, linear = true) {
  tex.refresh();
  if (linear && typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
    tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }
}

function drawGround(ctx, grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  const underlay = (c, r) => {
    let best = ID.GRASS;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => {
      const id = at(c + dc, r + dr);
      if (id === ID.SLAB) best = ID.SLAB;
      else if ((id === ID.PATH || id === ID.PASS) && best !== ID.SLAB) best = ID.PATH;
    });
    return best;
  };

  // 1) Chão base
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const id = Math.abs(at(c, r));
      const x = c * T;
      const y = r * T;
      let base = id;
      if (id === ID.BENCH || id === ID.TABLE) base = underlay(c, r);
      if (base === ID.SLAB) drawSlab(ctx, x, y, c, r);
      else if (base === ID.PATH || base === ID.PASS || base === ID.MAT || base === ID.DOOR) drawCobble(ctx, x, y, c, r);
      else if (base === ID.WALL) rect(ctx, x, y, T, T, '#8c8a82');
      else {
        drawGrass(ctx, x, y, c, r);
        if (base === ID.FLOWER || (isGroundId(base) && base === ID.GRASS && hash(c, r, 99) > 0.78)) drawFlowers(ctx, x, y, c, r);
      }
    }
  }

  // 2) Bordas (meio-fio de lajota e transição grama/pedra)
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const id = at(c, r);
      const x = c * T;
      const y = r * T;
      const sides = [[0, -1, x, y, T, 1], [0, 1, x, y + T - 1, T, 1], [-1, 0, x, y, 1, T], [1, 0, x + T - 1, y, 1, T]];
      sides.forEach(([dc, dr, sx, sy, sw, sh]) => {
        const n = at(c + dc, r + dr);
        if (id === ID.SLAB && n !== ID.SLAB && n !== -1 && n !== ID.TABLE && n !== ID.BENCH) rect(ctx, sx, sy, sw, sh, '#8d8064');
        if (id === ID.GRASS && (n === ID.PATH || n === ID.SLAB || n === ID.PASS)) rect(ctx, sx, sy, sw, sh, 'rgba(36,80,28,0.55)');
      });
    }
  }

  // Tapete da entrada
  rect(ctx, 224, 176, 32, 14, '#6e2b2b');
  rect(ctx, 225, 177, 30, 12, '#8e3a36');
  rect(ctx, 226.5, 178.5, 27, 9, '#a64a43');
  ctx.strokeStyle = 'rgba(255,224,170,0.55)';
  ctx.lineWidth = 0.6;
  ctx.strokeRect(227, 179, 26, 8);

  // 3) Quadra e cercas
  drawCourt(ctx);
  drawFences(ctx);
}

function drawObjects(ctx, grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  // Sombras dos prédios no pátio (lado sul já tratado em drawFacade) + lateral
  const buildings = [
    { x: 0, y: 32, w: 96, h: 160, fh: 48, seed: 3, acs: [[70, 8], [70, 30]] },
    { x: 160, y: 32, w: 176, h: 144, fh: 48, seed: 5, acs: [[18, 10], [128, 10], [146, 10]] },
    { x: 0, y: 192, w: 64, h: 128, fh: 48, seed: 7, acs: [[30, 24]] },
    { x: 480, y: 176, w: 64, h: 144, fh: 48, seed: 9, acs: [[24, 20]] },
  ];
  // Sombras laterais (leste) sobre o chão antes dos prédios
  buildings.forEach((b) => {
    rect(ctx, b.x + b.w, b.y + 12, 6, b.h - 8, 'rgba(30,24,16,0.18)');
  });
  buildings.forEach((b, i) => drawBuilding(ctx, b, i === 1 ? { doorX0: 224, doorX1: 256 } : {}));
  drawEntrance(ctx);
  drawSign(ctx);

  // Arbustos / cercas vivas
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (at(c, r) === ID.BUSH) drawHedge(ctx, c * T, r * T, c, r);
    }
  }

  // Bancos (sequências horizontais)
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (at(c, r) === ID.BENCH && at(c - 1, r) !== ID.BENCH) {
        let n = 1;
        while (at(c + n, r) === ID.BENCH) n += 1;
        drawBench(ctx, c * T, r * T, n * T);
      }
    }
  }

  // Mesas (retângulos de ID.TABLE)
  const seen = new Set();
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (at(c, r) !== ID.TABLE || seen.has(`${c},${r}`)) continue;
      let w = 0;
      while (at(c + w, r) === ID.TABLE) w += 1;
      let h = 0;
      while (at(c, r + h) === ID.TABLE) h += 1;
      for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) seen.add(`${c + i},${r + j}`);
      drawTable(ctx, c * T, r * T, w * T, h * T);
    }
  }

  // Troncos
  getTrees(grid).forEach((t) => drawTrunk(ctx, t.x, t.base));
}

function getTrees(grid) {
  const trees = [];
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[0].length; c += 1) {
      if (grid[r][c] === ID.TRUNK && grid[r][c - 1] !== ID.TRUNK && (grid[r - 1]?.[c] ?? -1) !== ID.TRUNK) {
        trees.push({ x: (c + 1) * T, base: (r + 2) * T - 1, seed: c * 31 + r });
      }
    }
  }
  return trees;
}

// ---------------------------------------------------------------------------
// API pública
// ---------------------------------------------------------------------------
export const SescPatioRenderer = {
  handles(mapId) {
    return mapId === MAP_ID;
  },

  /** Gera (uma única vez) a textura do chão/estruturas e devolve a chave. */
  ensureGroundTexture(scene) {
    if (scene.textures.exists(KEY_GROUND)) return KEY_GROUND;
    const grid = SESC_MAPS[MAP_ID].grid;
    const W = grid[0].length * T;
    const H = grid.length * T;
    const { tex, ctx } = makeCanvas(scene, KEY_GROUND, W, H);
    ctx.imageSmoothingEnabled = true;
    drawGround(ctx, grid);
    drawObjects(ctx, grid);
    // Pós: leve vinheta de luz de fim de tarde (quente no topo/esquerda)
    const lg = ctx.createLinearGradient(0, 0, W, H);
    lg.addColorStop(0, 'rgba(255,236,170,0.10)');
    lg.addColorStop(1, 'rgba(60,40,90,0.10)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);
    finish(tex);
    return KEY_GROUND;
  },

  ensureAuxTextures(scene) {
    KEY_CANOPY.forEach((key, i) => {
      if (scene.textures.exists(key)) return;
      const { tex, ctx } = makeCanvas(scene, key, 72, 60);
      drawCanopy(ctx, 11 + i * 17);
      finish(tex);
    });
    if (!scene.textures.exists(KEY_LEAF)) {
      const { tex, ctx } = makeCanvas(scene, KEY_LEAF, 5, 4);
      ctx.fillStyle = '#7ab94a';
      ctx.beginPath();
      ctx.ellipse(2.5, 2, 2.2, 1.2, 0.5, 0, Math.PI * 2);
      ctx.fill();
      finish(tex);
    }
    if (!scene.textures.exists(KEY_MOTE)) {
      const { tex, ctx } = makeCanvas(scene, KEY_MOTE, 4, 4);
      const g = ctx.createRadialGradient(2, 2, 0, 2, 2, 2);
      g.addColorStop(0, 'rgba(255,244,200,1)');
      g.addColorStop(1, 'rgba(255,244,200,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 4, 4);
      finish(tex);
    }
  },

  /**
   * Monta o cenário na cena: chão, copas (acima das entidades) e atmosfera.
   * Todos os objetos são adicionados ao `group` para serem destruídos na troca de mapa.
   */
  build(scene, group, { isInvaded = false } = {}) {
    const grid = SESC_MAPS[MAP_ID].grid;
    const W = grid[0].length * T;
    const H = grid.length * T;
    const key = this.ensureGroundTexture(scene);
    this.ensureAuxTextures(scene);

    const ground = scene.add.image(0, 0, key).setOrigin(0, 0).setDisplaySize(W, H).setDepth(DEPTH_LAYERS.GROUND);
    group.add(ground);

    // Copas com leve balanço
    getTrees(grid).forEach((t, i) => {
      const canopy = scene.add
        .image(t.x, t.base - 6, KEY_CANOPY[i % KEY_CANOPY.length])
        .setOrigin(0.5, 1)
        .setDisplaySize(72, 60)
        .setDepth(DEPTH_LAYERS.OVERHEAD_CANOPY);
      group.add(canopy);
      scene.tweens.add({
        targets: canopy,
        angle: { from: -0.8, to: 0.8 },
        duration: 2600 + i * 450,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    });

    // Feixes de luz (sol de fim de tarde / brilho da fenda na invasão)
    const shaftColor = isInvaded ? 0xb48cff : 0xfff1c0;
    const shafts = scene.add.graphics().setDepth(DEPTH_LAYERS.ATMOSPHERE - 50);
    shafts.setBlendMode(Phaser.BlendModes.ADD);
    [[110, 40], [250, 36], [400, 44]].forEach(([sx, sy]) => {
      shafts.fillStyle(shaftColor, 0.05);
      shafts.fillPoints([
        { x: sx, y: sy }, { x: sx + 34, y: sy }, { x: sx + 150, y: H - 16 }, { x: sx + 96, y: H - 16 },
      ], true);
    });
    group.add(shafts);
    scene.tweens.add({ targets: shafts, alpha: { from: 0.55, to: 1 }, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // Folhas e partículas de luz/poeira
    const leaves = scene.add.particles(0, 0, KEY_LEAF, {
      x: { min: 0, max: W },
      y: { min: -10, max: H * 0.5 },
      lifespan: 9000,
      speedX: { min: -14, max: -4 },
      speedY: { min: 7, max: 16 },
      rotate: { min: 0, max: 360 },
      scale: { min: 0.7, max: 1.2 },
      alpha: { start: 0.95, end: 0 },
      frequency: 1100,
      maxAliveParticles: 12,
      tint: isInvaded ? 0xc9a0ff : 0xffffff,
    });
    leaves.setDepth(DEPTH_LAYERS.OVERHEAD_CANOPY + 1);
    group.add(leaves);

    const motes = scene.add.particles(0, 0, KEY_MOTE, {
      x: { min: 0, max: W },
      y: { min: 20, max: H },
      lifespan: 6000,
      speedX: { min: -3, max: 3 },
      speedY: { min: -6, max: -1 },
      scale: { start: 0.8, end: 1.6 },
      alpha: { values: [0, 0.8, 0] },
      frequency: 450,
      maxAliveParticles: 22,
      blendMode: 'ADD',
      tint: shaftColor,
    });
    motes.setDepth(DEPTH_LAYERS.ATMOSPHERE - 40);
    group.add(motes);

    return { ground };
  },
};
