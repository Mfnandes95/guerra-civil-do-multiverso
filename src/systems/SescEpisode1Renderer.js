/**
 * SescEpisode1Renderer: Renderizador procedural 2x supersampled para TODOS os cenários
 * do Episódio 1 (Universo Sesc), seguindo o roteiro (Prólogo pacífico + Invasão/Ação
 * destruída + Ponte de Rascunho dinâmica no Bloco A + dano ao vivo em combate).
 *
 * Elimina os 10 JPGs pesados (~7.2 MB) de cenários do Episódio 1 sem perder qualidade,
 * alinhando 100% da arte ao grid de colisões e adicionando profundidade (copas animadas,
 * luz volumétrica, partículas e destruição progressiva).
 */

import { DEPTH_LAYERS, computeEntityDepth } from '../rendering/RenderLayers.js';
import { SescPatioRenderer } from './SescPatioRenderer.js';
import {
  T,
  TILE_ID as ID,
  AUX_KEYS,
  hash,
  shade,
  rect,
  circle,
  ellipse,
  roundBox,
  makeCanvas,
  finishCanvas,
  drawGrass,
  drawFlowers,
  drawCobble,
  drawSlab,
  drawWoodFloor,
  drawCeramicTile,
  drawMarbleTile,
  drawRedCarpet,
  drawPoolWater,
  drawIndoorWallBand,
  drawWindow,
  drawDoorway,
  drawHedge,
  drawBench,
  drawTable,
  drawRpgTable,
  drawSchoolDesk,
  drawBookshelf,
  drawLockerRow,
  drawFountain,
  drawTrunk,
  drawVoidCrack,
  drawCrater,
  drawRubblePile,
  drawScatteredPapers,
  drawGlassShards,
  drawDestructionPass,
  ensureSharedAuxTextures,
  attachAtmosphereFX,
  stampLiveBattleDamage,
} from './SescArtKit.js';

const CLASSROOM_IDS = new Set([
  'sala_aula_1',
  'sala_aula_2',
  'sala_aula_103',
  'sala_aula_104',
  'sala_aula_105',
]);

const HANDLED_MAPS = new Set([
  'sesc_patio_central',
  'sesc_norte_jardim',
  'area_coberta',
  'cantina',
  'quadra_sesc',
  'vestiario',
  'corredores_bloco_a',
  'biblioteca',
  'piscina_sesc',
  'atelie_artes',
  'horta_sesc',
  'teatro_sesc',
  'capela_patio',
  'terraco_sesc',
  ...CLASSROOM_IDS,
]);

// ---------------------------------------------------------------------------
// Helpers de extração de grupos do grid (bancos, mesas, árvores, blocos)
// ---------------------------------------------------------------------------
function findHorizontalRuns(grid, targetId) {
  const runs = [];
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[0].length; c += 1) {
      if (grid[r][c] === targetId && grid[r][c - 1] !== targetId) {
        let len = 1;
        while (grid[r][c + len] === targetId) len += 1;
        runs.push({ c, r, len, x: c * T, y: r * T, w: len * T, h: T });
      }
    }
  }
  return runs;
}

function findRectangles(grid, targetId) {
  const seen = new Set();
  const rects = [];
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[0].length; c += 1) {
      if (grid[r][c] !== targetId || seen.has(`${c},${r}`)) continue;
      let w = 0;
      while (grid[r][c + w] === targetId) w += 1;
      let h = 0;
      while (grid[r + h]?.[c] === targetId) h += 1;
      for (let j = 0; j < h; j += 1) {
        for (let i = 0; i < w; i += 1) seen.add(`${c + i},${r + j}`);
      }
      rects.push({ c, r, cw: w, ch: h, x: c * T, y: r * T, w: w * T, h: h * T });
    }
  }
  return rects;
}

function extractTreesFromGrid(grid, mapId) {
  const trees = [];
  if (mapId === 'sesc_norte_jardim') {
    findRectangles(grid, ID.IPE_MARKER).forEach((blk) => {
      trees.push({ x: blk.x + blk.w / 2, base: blk.y + blk.h - 2, variant: 'figueira' });
    });
    findRectangles(grid, ID.TRUNK).forEach((blk) => {
      trees.push({ x: blk.x + blk.w / 2, base: blk.y + blk.h - 1, variant: blk.c > 16 ? 'ipe' : 'green' });
    });
  } else if (mapId === 'sesc_patio_central') {
    findRectangles(grid, ID.TRUNK).forEach((blk) => {
      trees.push({ x: blk.x + blk.w / 2, base: blk.y + blk.h - 1, variant: 'green' });
    });
  } else if (mapId === 'piscina_sesc' || mapId === 'horta_sesc') {
    findRectangles(grid, ID.TRUNK).forEach((blk) => {
      trees.push({ x: blk.x + blk.w / 2, base: blk.y + blk.h - 1, variant: 'green' });
    });
    findRectangles(grid, ID.IPE_MARKER).forEach((blk) => {
      trees.push({ x: blk.x + blk.w / 2, base: blk.y + blk.h - 1, variant: 'ipe' });
    });
  }
  return trees;
}

function spawnCanopies(scene, group, trees, invaded = false) {
  ensureSharedAuxTextures(scene);
  trees.forEach((t, i) => {
    const key = t.variant === 'figueira'
      ? AUX_KEYS.CANOPY_FIGUEIRA
      : t.variant === 'ipe'
        ? AUX_KEYS.CANOPY_IPE
        : (i % 2 === 0 ? AUX_KEYS.CANOPY_GREEN_A : AUX_KEYS.CANOPY_GREEN_B);
    const dw = t.variant === 'figueira' ? 104 : 72;
    const dh = t.variant === 'figueira' ? 84 : 60;
    // Y-Sorting real pela base do tronco: personagem atrás (y < base) passa por baixo da copa;
    // personagem na frente (y > base) é desenhado por cima!
    const canopy = scene.add
      .image(t.x, t.base - (t.variant === 'figueira' ? 10 : 6), key)
      .setOrigin(0.5, 1)
      .setDisplaySize(dw, dh)
      .setDepth(computeEntityDepth(t.base));
    if (invaded) canopy.setTint(t.variant === 'ipe' ? 0xd4b6e8 : 0xc8b2e8);
    group.add(canopy);
    scene.tweens.add({
      targets: canopy,
      angle: { from: invaded ? -2.1 : -0.8, to: invaded ? 2.1 : 0.8 },
      duration: invaded ? 1500 + i * 240 : 2700 + i * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  });
}

// ===========================================================================
// 1. PÁTIO NORTE & JARDIM INTERNO (Figueira da Cena 04 + Ipês + Fonte)
// ===========================================================================
function renderNorteJardim(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const id = at(c, r);
      const x = c * T;
      const y = r * T;
      if (id === ID.PATH || id === ID.PASS || id === ID.FOUNTAIN || id === ID.BENCH) {
        drawCobble(ctx, x, y, c, r, invaded);
      } else {
        drawGrass(ctx, x, y, c, r, invaded);
        if (hash(c, r, 71) > 0.72) drawFlowers(ctx, x, y, c, r, invaded);
      }
    }
  }

  // Pétalas amarelas caídas sob a Figueira / Ipês
  for (let i = 0; i < 36; i += 1) {
    const px = 48 + hash(14, i, 1) * 140;
    const py = 72 + hash(14, i, 2) * 116;
    circle(ctx, px, py, 1.1, invaded ? '#b794f4' : '#f6e05e');
  }

  // Cercas vivas
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (at(c, r) === ID.BUSH) drawHedge(ctx, c * T, r * T, c, r, invaded);
    }
  }

  // Fonte do Jardim (F = 30)
  findRectangles(grid, ID.FOUNTAIN).forEach((f) => drawFountain(ctx, f.x, f.y, f.w, f.h, invaded));

  // Bancos
  findHorizontalRuns(grid, ID.BENCH).forEach((b) => drawBench(ctx, b.x, b.y, b.w));

  // Troncos (Figueira gigante no bloco I e árvores verdes nos T)
  const trees = [];
  findRectangles(grid, ID.IPE_MARKER).forEach((blk) => {
    const cx = blk.x + blk.w / 2;
    const base = blk.y + blk.h - 2;
    drawTrunk(ctx, cx, base, true);
    trees.push({ x: cx, base, variant: 'figueira' });
  });
  findRectangles(grid, ID.TRUNK).forEach((blk) => {
    const cx = blk.x + blk.w / 2;
    const base = blk.y + blk.h - 1;
    drawTrunk(ctx, cx, base, false);
    trees.push({ x: cx, base, variant: blk.c > 16 ? 'ipe' : 'green' });
  });

  if (invaded) {
    drawDestructionPass(ctx, W, H, { seed: 201, craters: 2, cracks: 5, rubble: 4, safeMargin: 32 });
  }
  return trees;
}

// ===========================================================================
// 2. ÁREA COBERTA — JOGOS (Mesas RPG + Acesso Cantina & Ateliê)
// ===========================================================================
function renderAreaCoberta(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const id = at(c, r);
      const x = c * T;
      const y = r * T;
      if (id === ID.BUSH) {
        drawGrass(ctx, x, y, c, r, invaded);
        drawHedge(ctx, x, y, c, r, invaded);
      } else if (id === ID.PASS) {
        drawCobble(ctx, x, y, c, r, invaded);
      } else {
        drawSlab(ctx, x, y, c, r, invaded);
      }
    }
  }

  // Cobertura / Telhado metálico com vigas (linhas 0..5)
  const roofH = 6 * T;
  rect(ctx, 0, 0, W, roofH, invaded ? '#3a3444' : '#4a5568');
  for (let sx = 0; sx < W; sx += 12) {
    rect(ctx, sx, 0, 5, roofH - 6, invaded ? '#4a4358' : '#5e6c82');
    rect(ctx, sx + 5, 0, 1, roofH - 6, 'rgba(0,0,0,0.22)');
  }
  // Beiral e vigas de aço
  rect(ctx, 0, roofH - 8, W, 8, invaded ? '#2d2638' : '#353e4d');
  rect(ctx, 0, roofH - 2, W, 2, '#9aa5b4');
  // Sombra da cobertura sobre o pátio coberto
  const sg = ctx.createLinearGradient(0, roofH, 0, roofH + 14);
  sg.addColorStop(0, 'rgba(18,16,24,0.34)');
  sg.addColorStop(1, 'rgba(18,16,24,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, roofH, W, 14);

  // Paredes laterais (tijolinho Sesc)
  const leftW = 5 * T;
  drawIndoorWallBand(ctx, 0, roofH, leftW, 5 * T, { wallColor: '#c9bba3', shadeColor: '#b5a68e', brickBottom: true });
  drawIndoorWallBand(ctx, W - leftW, roofH, leftW, 5 * T, { wallColor: '#c9bba3', shadeColor: '#b5a68e', brickBottom: true });
  // Portas Cantina (esq) e Ateliê (dir)
  drawDoorway(ctx, 4 * T - 12, 8 * T - 6, 26, 24, 'CANTINA');
  drawDoorway(ctx, 17 * T - 2, 8 * T - 6, 26, 24, 'ATELIÊ');

  // Mesas de RPG (G = 31)
  findRectangles(grid, ID.RPG_TABLE).forEach((m) => drawRpgTable(ctx, m.x, m.y, m.w, m.h));
  // Mesas madeira (M = 29)
  findRectangles(grid, ID.TABLE).forEach((m) => drawTable(ctx, m.x, m.y, m.w, m.h));
  // Bancos (B = 14)
  findHorizontalRuns(grid, ID.BENCH).forEach((b) => drawBench(ctx, b.x, b.y, b.w));

  if (invaded) {
    drawDestructionPass(ctx, W, H, { seed: 203, craters: 2, cracks: 5, rubble: 4, papers: 3, safeMargin: 28 });
  }
}

// ===========================================================================
// 3. CANTINA DO SESC
// ===========================================================================
function renderCantina(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  rect(ctx, 0, 0, W, H, '#1b1f26');

  // Piso quadriculado de lanchonete
  for (let r = 2; r < rows - 1; r += 1) {
    for (let c = 2; c < cols - 2; c += 1) {
      drawCeramicTile(ctx, c * T, r * T, c, r, invaded ? '#c8bfb5' : '#f2ead8', invaded ? '#b0a69e' : '#dfd2b8');
    }
  }
  // Parede superior + menu
  drawIndoorWallBand(ctx, T, T, W - 2 * T, T + 12, { wallColor: '#efe2c6', shadeColor: '#dccba8', trimColor: '#8b4528' });
  // Cardápio na parede
  rect(ctx, 76, 18, 66, 13, '#233b2d');
  rect(ctx, 77, 19, 64, 11, '#2c4a38');
  ctx.fillStyle = '#f6e05e';
  ctx.font = 'bold 5px monospace';
  ctx.fillText('SALGADO  R$5', 82, 24);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('SUCO/CAFÉ R$3', 82, 29);

  // Paredes laterais e inferior
  rect(ctx, T, T, T, H - 2 * T, '#5e432d');
  rect(ctx, W - 2 * T, T, T, H - 2 * T, '#5e432d');
  rect(ctx, T, H - 2 * T, W - 2 * T, T, '#473323');
  // Saída sul
  rect(ctx, 8 * T, H - 2 * T, 2 * T, T, '#a64a43');

  // Balcão com vitrine de salgados (K = 38)
  findRectangles(grid, ID.COUNTER).forEach((k) => {
    rect(ctx, k.x, k.y + k.h, k.w, 3, 'rgba(0,0,0,0.22)');
    rect(ctx, k.x, k.y, k.w, k.h, '#9c5c34');
    rect(ctx, k.x + 1, k.y + 1, k.w - 2, 5, '#d9cfc0');
    // Vitrine de vidro com salgados
    rect(ctx, k.x + 8, k.y + 2, 34, 9, invaded ? 'rgba(90,110,130,0.45)' : 'rgba(180,235,255,0.55)');
    for (let sx = k.x + 11; sx < k.x + 38; sx += 7) {
      ellipse(ctx, sx + 2, k.y + 7, 2.5, 1.5, '#d69e2e');
    }
    // Caixa registradora
    rect(ctx, k.x + k.w - 20, k.y + 2, 13, 8, '#3d4550');
    rect(ctx, k.x + k.w - 18, k.y + 3, 9, 3, '#68d391');
  });

  // Mesas
  findRectangles(grid, ID.TABLE).forEach((m) => drawTable(ctx, m.x, m.y, m.w, m.h, '#c4894d'));

  if (invaded) {
    drawGlassShards(ctx, 112, 68, 12, 204, false);
    drawDestructionPass(ctx, W, H, { seed: 204, craters: 1, cracks: 4, rubble: 3, safeMargin: 36 });
  }
}

// ===========================================================================
// 4. QUADRA POLIESPORTIVA (Cena 05 — Acerola & Jason, Pênaltis QTE)
// ===========================================================================
function renderQuadra(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;

  // Base lateral (piso cimento)
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      drawSlab(ctx, c * T, r * T, c, r, invaded);
    }
  }

  // Parede superior da quadra coberta + placar + janela + porta vestiário
  drawIndoorWallBand(ctx, 0, 0, W, 4 * T, { wallColor: '#d9ccb4', shadeColor: '#c2b399', brickBottom: true });
  // Placar eletrônico
  rect(ctx, W / 2 - 42, 10, 84, 22, '#1f242c');
  rect(ctx, W / 2 - 39, 13, 78, 16, '#11161d');
  ctx.fillStyle = invaded ? '#b794f4' : '#f6ad55';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(invaded ? 'ERR : 00' : 'SESC 3 x 2', W / 2, 24);
  ctx.textAlign = 'left';
  // Porta do Vestiário (cols 20..21, row 3)
  drawDoorway(ctx, 20 * T, 2 * T + 8, 32, 24, 'VEST.');
  // Janelas altas
  drawWindow(ctx, 36, 16, 28, 14, invaded);
  drawWindow(ctx, 90, 16, 28, 14, invaded);
  drawWindow(ctx, 284, 16, 28, 14, invaded);

  // Quadra central (cols 6..19, rows 4..14)
  const qx = 6 * T;
  const qy = 4 * T;
  const qw = 14 * T;
  const qh = 11 * T;
  // Piso esportivo azul/verde polido com listras sutis
  for (let i = 0; i < 14; i += 1) {
    rect(ctx, qx + i * T, qy, T, qh, invaded ? (i % 2 ? '#29505e' : '#2e5868') : (i % 2 ? '#2b7a94' : '#3186a2'));
  }
  // Área pintada vermelha/laranja nas extremidades
  rect(ctx, qx + 2, qy + 2, qw - 4, 26, invaded ? 'rgba(130,52,66,0.55)' : 'rgba(196,82,58,0.68)');
  rect(ctx, qx + 2, qy + qh - 28, qw - 4, 26, invaded ? 'rgba(130,52,66,0.55)' : 'rgba(196,82,58,0.68)');

  // Linhas da quadra
  ctx.strokeStyle = invaded ? 'rgba(220,215,240,0.65)' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(qx + 4, qy + 4, qw - 8, qh - 8);
  ctx.beginPath();
  ctx.moveTo(qx + 4, qy + qh / 2);
  ctx.lineTo(qx + qw - 4, qy + qh / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(qx + qw / 2, qy + qh / 2, 22, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, qx + qw / 2, qy + qh / 2, 2, '#ffffff');
  // Áreas de gol (norte e sul)
  ctx.beginPath();
  ctx.arc(qx + qw / 2, qy + 4, 34, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(qx + qw / 2, qy + qh - 4, 34, Math.PI, Math.PI * 2);
  ctx.stroke();
  // Traves
  rect(ctx, qx + qw / 2 - 22, qy - 2, 44, 7, 'rgba(255,255,255,0.28)');
  ctx.strokeRect(qx + qw / 2 - 22, qy - 2, 44, 7);
  rect(ctx, qx + qw / 2 - 22, qy + qh - 5, 44, 7, 'rgba(255,255,255,0.28)');
  ctx.strokeRect(qx + qw / 2 - 22, qy + qh - 5, 44, 7);

  // Arquibancadas laterais (cols 0..3 e cols 22..25, rows 4..15)
  const drawBleacher = (bx) => {
    for (let tier = 0; tier < 4; tier += 1) {
      const tx = bx + tier * 16;
      rect(ctx, tx, 4 * T, 15, 12 * T, shade(invaded ? '#6a6370' : '#a89d8b', tier * 8));
      rect(ctx, tx + 2, 4 * T + 2, 6, 12 * T - 4, shade(invaded ? '#7a4d3c' : '#c07a42', tier * 4));
      rect(ctx, tx + 14, 4 * T, 1.5, 12 * T, 'rgba(0,0,0,0.28)');
    }
  };
  drawBleacher(0);
  drawBleacher(22 * T);

  // Parede sul com passagem
  drawIndoorWallBand(ctx, 0, 16 * T, 11 * T, 2 * T, { wallColor: '#8d8376', shadeColor: '#766d62' });
  drawIndoorWallBand(ctx, 15 * T, 16 * T, 11 * T, 2 * T, { wallColor: '#8d8376', shadeColor: '#766d62' });

  if (invaded) {
    drawCrater(ctx, qx + qw / 2, qy + qh / 2, 22, 205);
    drawDestructionPass(ctx, W, H, { seed: 205, craters: 1, cracks: 5, rubble: 4, safeMargin: 32 });
  }
}

// ===========================================================================
// 5. VESTIÁRIO / SUBSOLO (Cena 13 — Armários + Mesa de Ping-Pong)
// ===========================================================================
function renderVestiario(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  rect(ctx, 0, 0, W, H, '#1b1f26');

  for (let r = 2; r < rows - 1; r += 1) {
    for (let c = 2; c < cols - 2; c += 1) {
      drawCeramicTile(ctx, c * T, r * T, c, r, invaded ? '#a5b0ba' : '#cfe2ea', invaded ? '#919da8' : '#bdd4df');
    }
  }
  drawIndoorWallBand(ctx, T, T, W - 2 * T, T + 8, { wallColor: '#c6dae3', shadeColor: '#aec7d4', trimColor: '#4c6575' });
  rect(ctx, T, T, T, H - 2 * T, '#4c6575');
  rect(ctx, W - 2 * T, T, T, H - 2 * T, '#4c6575');
  rect(ctx, T, H - 2 * T, W - 2 * T, T, '#3b4f5c');
  rect(ctx, 8 * T, H - 2 * T, 2 * T, T, '#5a8096');

  // Armários (L = 35)
  findRectangles(grid, ID.LOCKER).forEach((l) => drawLockerRow(ctx, l.x, l.y, l.w, l.h, invaded));
  // Bancos (B = 14)
  findHorizontalRuns(grid, ID.BENCH).forEach((b) => drawBench(ctx, b.x, b.y, b.w, '#b8844c'));

  // Mesa de Ping-Pong decorativa no vão central (Cena 13 — Subsolo / Vestiário)
  const px = W / 2 - 20;
  const py = 96;
  ellipse(ctx, px + 20, py + 24, 21, 5, 'rgba(0,0,0,0.2)');
  rect(ctx, px, py, 40, 22, '#1f6f54');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(px + 1, py + 1, 38, 20);
  rect(ctx, px + 19.5, py, 1, 22, '#e2e8f0'); // rede
  circle(ctx, px + 11, py + 9, 1.3, '#f6ad55'); // bolinha

  if (invaded) {
    drawDestructionPass(ctx, W, H, { seed: 206, craters: 1, cracks: 4, rubble: 3, safeMargin: 34 });
  }
}

// ===========================================================================
// 6. CORREDORES DO BLOCO A (Cena 15 + Fenda Dimensional & Ponte de Rascunho)
// ===========================================================================
function renderCorredoresBlocoA(ctx, grid, invaded, flags = {}) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  // Moldura externa escura + paredes superiores
  rect(ctx, 0, 0, W, H, '#1b1f26');
  drawIndoorWallBand(ctx, 2 * T, 0, W - 4 * T, 4 * T, { wallColor: '#e2d5bc', shadeColor: '#cabaa0', trimColor: '#7d5a3c', brickBottom: true });

  // Piso de corredor (granilite creme)
  for (let r = 4; r < rows - 1; r += 1) {
    for (let c = 3; c < cols - 2; c += 1) {
      drawCeramicTile(ctx, c * T, r * T, c, r, invaded ? '#bcb3a8' : '#e4dac5', invaded ? '#a89f96' : '#d8ccb4');
    }
  }
  // Passagem Mirante à direita (cols 26..27, rows 6..7)
  for (let r = 6; r <= 7; r += 1) {
    for (let c = cols - 2; c < cols; c += 1) {
      drawSlab(ctx, c * T, r * T, c, r, invaded);
    }
  }

  // Portas do Bloco A (Depósito col 11..12, Biblioteca col 18..19, Lab Info col 22..23)
  drawDoorway(ctx, 11 * T, 2 * T + 8, 32, 24, 'DEPÓSITO');
  drawDoorway(ctx, 18 * T, 2 * T + 8, 32, 24, 'BIBLIOT.');
  drawDoorway(ctx, 22 * T, 2 * T + 8, 32, 24, 'LAB INFO');

  // Mural escolar na parede (esq da porta do depósito)
  rect(ctx, 126, 20, 34, 22, '#6b4527');
  rect(ctx, 128, 22, 30, 18, '#b58450');
  rect(ctx, 131, 25, 8, 9, '#f7f4eb');
  rect(ctx, 141, 24, 10, 7, '#fed7d7');
  rect(ctx, 145, 32, 9, 6, '#bee3f8');

  // Armários escolares (L = 35)
  findRectangles(grid, ID.LOCKER).forEach((l) => drawLockerRow(ctx, l.x, l.y, l.w, l.h, invaded));
  // Bancos (B = 14)
  findHorizontalRuns(grid, ID.BENCH).forEach((b) => drawBench(ctx, b.x, b.y, b.w));

  // Pilares / blocos internos (# nas linhas 10..12)
  for (let r = 10; r <= 12; r += 1) {
    for (let c = 3; c < 15; c += 1) {
      if (at(c, r) === ID.IN_WALL) {
        rect(ctx, c * T, r * T, T, T, '#6e5c4c');
        rect(ctx, c * T + 1, r * T + 1, T - 2, 4, '#a89682');
      }
    }
  }

  // Saída sul (EEEE)
  rect(ctx, 8 * T, 13 * T, 4 * T, T, '#8e3a36');

  // FENDA DIMENSIONAL NA COLUNA 14 (H = 36) durante a invasão!
  const chasmOpen = invaded && !flags.lipeIntroDone;
  if (chasmOpen) {
    const cx = 14 * T;
    // Abismo roxo cortando o corredor inteiro (rows 4..12)
    rect(ctx, cx - 2, 4 * T, T + 4, 9 * T, '#140620');
    const cg = ctx.createLinearGradient(cx - 2, 0, cx + T + 2, 0);
    cg.addColorStop(0, 'rgba(139,44,245,0.65)');
    cg.addColorStop(0.5, 'rgba(20,6,32,0.95)');
    cg.addColorStop(1, 'rgba(139,44,245,0.65)');
    ctx.fillStyle = cg;
    ctx.fillRect(cx - 2, 4 * T, T + 4, 9 * T);
    // Bordas dentadas brilhantes
    ctx.strokeStyle = '#e8a8ff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let y = 4 * T; y <= 13 * T; y += 8) {
      const jitter = (hash(14, y, 3) - 0.5) * 4;
      if (y === 4 * T) ctx.moveTo(cx + jitter, y);
      else ctx.lineTo(cx + jitter, y);
    }
    ctx.stroke();

    // PONTE DE RASCUNHO desenhada pelo caderno do Marcelo Lima (rows 6..8)!
    if (flags.ponteDesenhada) {
      const by = 6 * T;
      const bh = 3 * T;
      rect(ctx, cx - 6, by, T + 12, bh, 'rgba(92,225,230,0.35)');
      rect(ctx, cx - 4, by + 2, T + 8, bh - 4, '#f4f8ff');
      // Linhas de caderno / hachura de lápis azul-ciano
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 0.8;
      for (let ly = by + 6; ly < by + bh - 4; ly += 6) {
        ctx.beginPath();
        ctx.moveTo(cx - 3, ly);
        ctx.lineTo(cx + T + 3, ly);
        ctx.stroke();
      }
      ctx.strokeStyle = '#0ea5e9';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cx - 4, by + 2, T + 8, bh - 4);
    }
  }

  if (invaded) {
    drawDestructionPass(ctx, W, H, { seed: 207, craters: 1, cracks: 5, rubble: 3, papers: 4, safeMargin: 42 });
  }
}

// ===========================================================================
// 7. BIBLIOTECA DO SESC (Cena 06 Debate + Cena 18 Trecho 2 Viga Caída)
// ===========================================================================
function renderBiblioteca(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;

  rect(ctx, 0, 0, W, H, '#1b1f26');
  // Parede superior rica em madeira & janelas
  drawIndoorWallBand(ctx, T, 0, W - 2 * T, 5 * T, { wallColor: '#e0d2b6', shadeColor: '#c9b796', trimColor: '#5c3b22' });
  // Estantes altas embutidas na parede norte
  drawBookshelf(ctx, 28, 22, 68, 42, 11, invaded);
  drawWindow(ctx, 116, 22, 34, 24, invaded);
  drawWindow(ctx, 234, 22, 34, 24, invaded);
  drawBookshelf(ctx, 288, 22, 68, 42, 22, invaded);
  // Placa BIBLIOTECA
  rect(ctx, W / 2 - 36, 18, 72, 12, '#5c3b22');
  ctx.fillStyle = '#f6e05e';
  ctx.font = 'bold 6.5px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('BIBLIOTECA', W / 2, 26);
  ctx.textAlign = 'left';

  // Piso de madeira parquet
  for (let r = 5; r < rows - 1; r += 1) {
    for (let c = 1; c < cols - 1; c += 1) {
      drawWoodFloor(ctx, c * T, r * T, c, r, true);
    }
  }
  // Tapete central
  for (let r = 12; r <= 15; r += 1) {
    drawRedCarpet(ctx, 11 * T, r * T, 11, r);
    drawRedCarpet(ctx, 12 * T, r * T, 12, r);
  }

  // Estantes (S = 23)
  findRectangles(grid, ID.SHELF).forEach((s, i) => drawBookshelf(ctx, s.x, s.y, s.w, s.h, 30 + i, invaded));
  // Mesas de estudo (M = 29)
  findRectangles(grid, ID.TABLE).forEach((m) => {
    drawTable(ctx, m.x, m.y, m.w, m.h, '#9c6838');
    // Livros abertos e abajur verde sobre a mesa
    rect(ctx, m.x + 8, m.y + 6, 9, 6, '#f7f3e4');
    circle(ctx, m.x + m.w - 10, m.y + 8, 3, '#2f855a');
    circle(ctx, m.x + m.w - 10, m.y + 8, 1.3, '#fef08a');
  });
  // Balcão central da Dona Clarice (A = 22)
  findRectangles(grid, ID.ALTAR).forEach((a) => {
    rect(ctx, a.x, a.y + a.h, a.w, 3, 'rgba(0,0,0,0.28)');
    rect(ctx, a.x, a.y, a.w, a.h, '#6b4527');
    rect(ctx, a.x + 2, a.y + 2, a.w - 4, a.h - 4, '#9c6838');
    rect(ctx, a.x + 6, a.y + 8, 10, 7, '#f7f3e4'); // livro jurídico
    rect(ctx, a.x + 18, a.y + 10, 8, 6, '#3b4554'); // monitor
  });

  if (invaded) {
    // Viga de concreto caída / rachada (Cena 18 Trecho 2: "eu seguro essa viga com o martelo!")
    ctx.save();
    ctx.translate(192, 186);
    ctx.rotate(-0.18);
    rect(ctx, -44, -6, 88, 12, 'rgba(0,0,0,0.32)');
    rect(ctx, -44, -8, 88, 11, '#8c867e');
    rect(ctx, -44, -8, 88, 2, '#b8b2a8');
    ctx.restore();
    drawScatteredPapers(ctx, 192, 160, 14, 208);
    drawScatteredPapers(ctx, 92, 128, 10, 209);
    drawScatteredPapers(ctx, 292, 128, 10, 210);
    drawDestructionPass(ctx, W, H, { seed: 208, craters: 1, cracks: 5, rubble: 3, papers: 4, safeMargin: 32 });
  }
}

// ===========================================================================
// 8. PISCINA & DECK DO SESC
// ===========================================================================
function renderPiscina(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const id = at(c, r);
      const x = c * T;
      const y = r * T;
      if (id === ID.BLUE_WATER) drawPoolWater(ctx, x, y, c, r, invaded);
      else if (id === ID.SLAB) drawSlab(ctx, x, y, c, r, invaded);
      else if (id === ID.PATH || id === ID.PASS) drawCobble(ctx, x, y, c, r, invaded);
      else {
        drawGrass(ctx, x, y, c, r, invaded);
        if (id === ID.FLOWER) drawFlowers(ctx, x, y, c, r, invaded);
      }
    }
  }

  // Borda de azulejo branco + raias da piscina
  const poolRects = findRectangles(grid, ID.BLUE_WATER);
  poolRects.forEach((p) => {
    ctx.strokeStyle = invaded ? '#8b7da6' : '#f1f5f9';
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x - 1, p.y - 1, p.w + 2, p.h + 2);
    // Raias flutuantes
    for (let lx = p.x + p.w / 3; lx < p.x + p.w - 8; lx += p.w / 3) {
      ctx.strokeStyle = invaded ? 'rgba(180,140,255,0.5)' : 'rgba(255,255,255,0.65)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lx, p.y + 3);
      ctx.lineTo(lx, p.y + p.h - 3);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Escadinha metálica
    rect(ctx, p.x + 6, p.y - 3, 2, 9, '#e2e8f0');
    rect(ctx, p.x + 14, p.y - 3, 2, 9, '#e2e8f0');
    rect(ctx, p.x + 6, p.y + 2, 10, 1.5, '#cbd5e1');
  });

  // Arbustos, bancos/espreguiçadeiras e árvores
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (at(c, r) === ID.BUSH) drawHedge(ctx, c * T, r * T, c, r, invaded);
    }
  }
  findHorizontalRuns(grid, ID.BENCH).forEach((b) => drawBench(ctx, b.x, b.y, b.w, '#52a3c4'));

  const trees = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const id = at(c, r);
      if (id === ID.TRUNK || id === ID.IPE_MARKER) {
        const cx = c * T + 8;
        const base = (r + 1) * T - 1;
        drawTrunk(ctx, cx, base, false);
        trees.push({ x: cx, base, variant: id === ID.IPE_MARKER ? 'ipe' : 'green' });
      }
    }
  }

  if (invaded) {
    drawDestructionPass(ctx, W, H, { seed: 209, craters: 2, cracks: 5, rubble: 3, safeMargin: 28 });
  }
  return trees;
}

// ===========================================================================
// 9. ATELIÊ DE ARTES
// ===========================================================================
function renderAtelie(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  rect(ctx, 0, 0, W, H, '#1b1f26');

  for (let r = 2; r < rows - 2; r += 1) {
    for (let c = 2; c < cols - 2; c += 1) {
      drawWoodFloor(ctx, c * T, r * T, c, r, true);
    }
  }
  // Respingos de tinta no chão do ateliê
  const paints = ['#e53e3e', '#3182ce', '#ecc94b', '#38a169', '#805ad5'];
  for (let i = 0; i < 22; i += 1) {
    circle(ctx, 44 + hash(51, i, 1) * (W - 88), 44 + hash(51, i, 2) * (H - 88), 1.4 + hash(51, i, 3) * 2.2, paints[i % paints.length]);
  }
  // Tapete azul central (~)
  findRectangles(grid, ID.BLUE_WATER).forEach((rg) => {
    roundBox(ctx, rg.x - 2, rg.y - 2, rg.w + 4, rg.h + 4, 3, '#2b6cb0');
    roundBox(ctx, rg.x + 1, rg.y + 1, rg.w - 2, rg.h - 2, 2, '#4299e1');
  });

  drawIndoorWallBand(ctx, T, T, W - 2 * T, T + 10, { wallColor: '#f0e7d5', shadeColor: '#dfd3bc', trimColor: '#6b4527' });
  rect(ctx, T, T, T, H - 3 * T, '#6b4527');
  rect(ctx, W - 2 * T, T, T, H - 3 * T, '#6b4527');
  rect(ctx, T, H - 3 * T, W - 2 * T, T, '#52341d');
  rect(ctx, 9 * T, H - 3 * T, 2 * T, T, '#a64a43');

  // Quadro de desenhos (Q) & prateleira de tintas (S)
  findRectangles(grid, ID.BOARD).forEach((q) => {
    rect(ctx, q.x, q.y, q.w, q.h, '#4a321f');
    rect(ctx, q.x + 2, q.y + 2, q.w - 4, q.h - 4, '#f7f4eb');
    circle(ctx, q.x + 14, q.y + 8, 4, '#f6ad55');
    rect(ctx, q.x + 24, q.y + 5, 14, 7, '#63b3ed');
  });
  findRectangles(grid, ID.SHELF).forEach((s) => drawBookshelf(ctx, s.x, s.y, s.w, s.h, 77, invaded));
  findRectangles(grid, ID.TABLE).forEach((m) => drawTable(ctx, m.x, m.y, m.w, m.h, '#c48f56'));
  findRectangles(grid, ID.DESK).forEach((d) => drawSchoolDesk(ctx, d.x, d.y, d.w, d.h, invaded));

  if (invaded) {
    drawDestructionPass(ctx, W, H, { seed: 210, craters: 1, cracks: 4, rubble: 3, papers: 4, safeMargin: 36 });
  }
}

// ===========================================================================
// 10. HORTA COMUNITÁRIA DO SESC
// ===========================================================================
function renderHorta(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const id = at(c, r);
      const x = c * T;
      const y = r * T;
      if (id === ID.PATH || id === ID.PASS || id === ID.FOUNTAIN) drawCobble(ctx, x, y, c, r, invaded);
      else {
        drawGrass(ctx, x, y, c, r, invaded);
        if (hash(c, r, 61) > 0.78) drawFlowers(ctx, x, y, c, r, invaded);
      }
    }
  }

  // Canteiros elevados de madeira (b internos) vs cerca viva (b na borda)
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (at(c, r) !== ID.BUSH) continue;
      const isBorder = r === 0 || r >= rows - 2 || c === 0 || c === cols - 1;
      if (isBorder) {
        drawHedge(ctx, c * T, r * T, c, r, invaded);
      } else {
        // Canteiro de terra adubada com hortaliças
        const x = c * T;
        const y = r * T;
        rect(ctx, x, y, T, T, '#6e472b');
        rect(ctx, x + 1, y + 1, T - 2, T - 2, invaded ? '#42322b' : '#593b24');
        // Mudinhas
        for (let i = 0; i < 4; i += 1) {
          const px = x + 3 + (i % 2) * 8;
          const py = y + 4 + Math.floor(i / 2) * 7;
          circle(ctx, px, py, 2.5, invaded ? '#5c6b42' : '#48bb78');
          if (!invaded && hash(c, r, i + 10) > 0.65) circle(ctx, px + 1, py - 1, 1.1, '#f56565'); // tomatinho
        }
      }
    }
  }

  findRectangles(grid, ID.FOUNTAIN).forEach((f) => drawFountain(ctx, f.x, f.y, f.w, f.h, invaded));
  findHorizontalRuns(grid, ID.BENCH).forEach((b) => drawBench(ctx, b.x, b.y, b.w));

  const trees = [];
  findRectangles(grid, ID.TRUNK).forEach((blk) => {
    const cx = blk.x + blk.w / 2;
    const base = blk.y + blk.h - 1;
    drawTrunk(ctx, cx, base, false);
    trees.push({ x: cx, base, variant: 'green' });
  });
  findRectangles(grid, ID.IPE_MARKER).forEach((blk) => {
    const cx = blk.x + blk.w / 2;
    const base = blk.y + blk.h - 1;
    drawTrunk(ctx, cx, base, false);
    trees.push({ x: cx, base, variant: 'ipe' });
  });

  if (invaded) {
    drawDestructionPass(ctx, W, H, { seed: 211, craters: 2, cracks: 4, rubble: 3, safeMargin: 30 });
  }
  return trees;
}

// ===========================================================================
// 11. SALAS DE AULA (101, 102, 103, 104, 105)
// ===========================================================================
function renderSalaAula(ctx, grid, invaded, mapId) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  const roomSeed = mapId.charCodeAt(mapId.length - 1);

  rect(ctx, 0, 0, W, H, '#1b1f26');
  // Parede superior com quadro negro & janelas
  drawIndoorWallBand(ctx, T, 0, W - 2 * T, 4 * T, { wallColor: '#e6dbc2', shadeColor: '#d0c2a4', trimColor: '#785334' });
  // Quadro verde escolar
  rect(ctx, 88, 16, 144, 34, '#6b4527');
  rect(ctx, 91, 19, 138, 28, '#234a36');
  // Anotações em giz (alusão ao roteiro: "COROA - 7ª PONTA?")
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(100, 26); ctx.lineTo(138, 26);
  ctx.moveTo(100, 32); ctx.lineTo(152, 32);
  ctx.moveTo(100, 38); ctx.lineTo(126, 38);
  ctx.stroke();
  if (invaded) {
    drawVoidCrack(ctx, 168, 24, 34, 0.7, roomSeed, true);
  }
  drawWindow(ctx, 32, 20, 36, 22, invaded);
  drawWindow(ctx, 252, 20, 36, 22, invaded);

  // Piso madeira
  for (let r = 4; r < rows - 1; r += 1) {
    for (let c = 1; c < cols - 1; c += 1) {
      drawWoodFloor(ctx, c * T, r * T, c, r, true);
    }
  }
  // Saída sul
  rect(ctx, 8 * T, (rows - 2) * T, 4 * T, T, '#8e3a36');

  // Mesa do professor (M = 29) & Carteiras dos alunos (C = 19)
  findRectangles(grid, ID.TABLE).forEach((m) => drawTable(ctx, m.x, m.y, m.w, m.h, '#9c6838'));
  findRectangles(grid, ID.DESK).forEach((d, idx) => {
    drawSchoolDesk(ctx, d.x, d.y, d.w, d.h, invaded && (idx + roomSeed) % 3 === 0);
  });
  findHorizontalRuns(grid, ID.BENCH).forEach((b) => drawBench(ctx, b.x, b.y, b.w));

  if (invaded) {
    drawScatteredPapers(ctx, W / 2, H / 2 + 12, 12, roomSeed + 5);
    drawGlassShards(ctx, 50, 74, 8, roomSeed + 9, false);
    drawDestructionPass(ctx, W, H, { seed: roomSeed + 212, craters: 1, cracks: 4, rubble: 2, papers: 2, safeMargin: 32 });
  }
}

// ===========================================================================
// 12. TEATRO DO SESC
// ===========================================================================
function renderTeatro(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  rect(ctx, 0, 0, W, H, '#120d14');
  for (let r = 2; r < rows - 2; r += 1) {
    for (let c = 2; c < cols - 2; c += 1) {
      const id = at(c, r);
      if (id === ID.RED_CARPET) drawRedCarpet(ctx, c * T, r * T, c, r);
      else drawWoodFloor(ctx, c * T, r * T, c, r, r >= 10);
    }
  }
  drawIndoorWallBand(ctx, T, T, W - 2 * T, T + 4, { wallColor: '#5c242c', shadeColor: '#42171e', trimColor: '#d69e2e' });
  drawDoorway(ctx, 11 * T, T, 32, 20, 'SAÍDA');

  // Fileiras de poltronas vermelhas (B = 14)
  findHorizontalRuns(grid, ID.BENCH).forEach((b) => {
    const seats = Math.max(1, Math.floor(b.w / 14));
    for (let i = 0; i < seats; i += 1) {
      const sx = b.x + i * (b.w / seats);
      roundBox(ctx, sx + 1, b.y + 2, b.w / seats - 2, 12, 2, invaded && i % 3 === 0 ? '#4a1820' : '#9b2c2c');
      rect(ctx, sx + 2, b.y + 2, b.w / seats - 4, 3, '#c53030');
    }
  });

  // Palco sul + cortinas laterais
  rect(ctx, 2 * T, 10 * T, 14, 4 * T, '#741b24');
  rect(ctx, W - 2 * T - 14, 10 * T, 14, 4 * T, '#741b24');
  // Refletores (Q = 18)
  findRectangles(grid, ID.BOARD).forEach((q) => {
    circle(ctx, q.x + q.w / 2, q.y + q.h / 2, 7, '#2d3748');
    circle(ctx, q.x + q.w / 2, q.y + q.h / 2, 4, invaded ? '#b794f4' : '#fef08a');
  });

  if (invaded) {
    drawDestructionPass(ctx, W, H, { seed: 214, craters: 1, cracks: 5, rubble: 3, safeMargin: 36 });
  }
}

// ===========================================================================
// 13. CAPELA DO SESC (Cena 07 — Seminarista Alves, Vitrais & Altar)
// ===========================================================================
function renderCapela(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  rect(ctx, 0, 0, W, H, '#17151f');
  // Parede superior de pedra com vitrais coloridos
  drawIndoorWallBand(ctx, T, 0, W - 2 * T, 4 * T, { wallColor: '#d9d4c7', shadeColor: '#c2bcb0', trimColor: '#7a6f5e' });
  // 3 Vitrais arqueados
  const drawStainedGlass = (vx, vy, w, h) => {
    rect(ctx, vx - 1, vy - 1, w + 2, h + 2, '#4a453f');
    const colsArr = invaded ? ['#553c9a', '#805ad5', '#3182ce'] : ['#63b3ed', '#f6e05e', '#f687b3'];
    colsArr.forEach((col, i) => rect(ctx, vx + (i * w) / 3, vy, w / 3, h, col));
    // Cruz central no vitral
    rect(ctx, vx + w / 2 - 1, vy, 2, h, '#2d2926');
    rect(ctx, vx, vy + h * 0.35, w, 2, '#2d2926');
  };
  drawStainedGlass(44, 14, 24, 34);
  drawStainedGlass(W / 2 - 16, 10, 32, 38);
  drawStainedGlass(W - 68, 14, 24, 34);

  // Piso mármore + tapete vermelho
  for (let r = 4; r < rows - 1; r += 1) {
    for (let c = 1; c < cols - 1; c += 1) {
      if (at(c, r) === ID.RED_CARPET || at(c, r) === ID.EXIT) drawRedCarpet(ctx, c * T, r * T, c, r);
      else drawMarbleTile(ctx, c * T, r * T, c, r);
    }
  }

  // Altar de pedra & cruz dourada (A = 22)
  findRectangles(grid, ID.ALTAR).forEach((a) => {
    rect(ctx, a.x - 4, a.y + a.h - 2, a.w + 8, 5, 'rgba(0,0,0,0.22)');
    rect(ctx, a.x, a.y + 4, a.w, a.h - 4, '#ded9ce');
    rect(ctx, a.x + 2, a.y + 6, a.w - 4, 6, '#b82e35'); // toalha vermelha
    rect(ctx, a.x + 4, a.y + 6, a.w - 8, 2, '#f6e05e'); // borda dourada
    // Cruz dourada + velas
    const cx = a.x + a.w / 2;
    rect(ctx, cx - 1.5, a.y - 4, 3, 14, '#ecc94b');
    rect(ctx, cx - 5, a.y, 10, 2.5, '#ecc94b');
    [-22, 22].forEach((dx) => {
      rect(ctx, cx + dx - 1.5, a.y + 2, 3, 7, '#fffaf0');
      circle(ctx, cx + dx, a.y + 1, 2.2, '#f6ad55');
    });
  });

  // Bancos da capela (B = 14)
  findHorizontalRuns(grid, ID.BENCH).forEach((b) => drawBench(ctx, b.x, b.y, b.w, '#8c5a32'));

  if (invaded) {
    // Cacos coloridos de vitral quebrado no mármore
    drawGlassShards(ctx, 64, 96, 12, 215, true);
    drawGlassShards(ctx, 256, 96, 12, 216, true);
    drawDestructionPass(ctx, W, H, { seed: 215, craters: 0, cracks: 5, rubble: 2, safeMargin: 30 });
  }
}

// ===========================================================================
// 14. TERRAÇO PANORÂMICO DO SESC (Mirante)
// ===========================================================================
function renderTerraco(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
  const at = (c, r) => (grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const id = at(c, r);
      const x = c * T;
      const y = r * T;
      if (id === ID.SLAB) drawSlab(ctx, x, y, c, r, invaded);
      else if (id === ID.PATH || id === ID.EXIT) drawCobble(ctx, x, y, c, r, invaded);
      else {
        drawGrass(ctx, x, y, c, r, invaded);
        if (id === ID.FLOWER) drawFlowers(ctx, x, y, c, r, invaded);
      }
    }
  }

  // Guarda-corpo panorâmico (f = 5)
  ctx.strokeStyle = invaded ? '#6c6878' : '#a0aec0';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(8, 8, W - 16, H - 32);
  for (let px = 8; px <= W - 8; px += 24) {
    rect(ctx, px - 1, 5, 2.5, 10, '#718096');
    rect(ctx, px - 1, H - 28, 2.5, 10, '#718096');
  }

  findHorizontalRuns(grid, ID.BENCH).forEach((b) => drawBench(ctx, b.x, b.y, b.w));

  const trees = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const id = at(c, r);
      if (id === ID.TRUNK || id === ID.IPE_MARKER) {
        const cx = c * T + 8;
        const base = (r + 1) * T - 1;
        drawTrunk(ctx, cx, base, false);
        trees.push({ x: cx, base, variant: id === ID.IPE_MARKER ? 'ipe' : 'green' });
      }
    }
  }

  if (invaded) {
    drawDestructionPass(ctx, W, H, { seed: 216, craters: 2, cracks: 5, rubble: 3, safeMargin: 32 });
  }
  return trees;
}

// Mapa de artes ilustradas 800px otimizadas (mesmo padrão 16-bit HD com contorno do Episódio 2)
const ILLUSTRATED_EP1_MAP = Object.freeze({
  sesc_patio_central: 'bg_sesc_patio',
  sesc_norte_jardim: 'bg_sesc_norte_jardim',
  area_coberta: 'bg_area_coberta',
  quadra_sesc: 'bg_quadra_sesc',
  corredores_bloco_a: 'bg_corredores_bloco_a',
  biblioteca: 'bg_biblioteca_sesc',
  piscina_sesc: 'bg_piscina_sesc',
  horta_sesc: 'bg_horta_sesc',
  capela_patio: 'bg_capela_patio',
  sala_aula_1: 'bg_sala_aula',
  sala_aula_2: 'bg_sala_aula',
  sala_aula_103: 'bg_sala_aula',
  sala_aula_104: 'bg_sala_aula',
  sala_aula_105: 'bg_sala_aula',
});

/**
 * Gera uma camada transparente 2x de destruição fiel ao roteiro para sobrepor às artes
 * ilustradas do Episódio 1 durante a Invasão (Ato II–IV) e Fenda/Ponte no Bloco A.
 */
function ensureIllustratedDestructionOverlay(scene, mapId, W, H, flags = {}) {
  const bridgeTag = mapId === 'corredores_bloco_a' && flags.ponteDesenhada ? '_bridge' : '';
  const key = `ep1_dest_ov_${mapId}${bridgeTag}`;
  if (scene.textures.exists(key)) return key;

  const { tex, ctx } = makeCanvas(scene, key, W, H);
  ctx.clearRect(0, 0, W, H);

  if (mapId === 'sesc_patio_central') {
    drawCrater(ctx, 272, 232, 24, 101);
    drawCrater(ctx, 444, 106, 17, 91);
    drawRubblePile(ctx, 212, 200, 102, true);
    drawRubblePile(ctx, 366, 258, 103, true);
    drawGlassShards(ctx, 240, 182, 14, 104, false);
    drawVoidCrack(ctx, 128, 210, 74, 0.35, 105, true);
    drawVoidCrack(ctx, 310, 194, 78, 2.5, 106, true);
    drawDestructionPass(ctx, W, H, { seed: 109, craters: 1, cracks: 4, rubble: 2, papers: 2, safeMargin: 44 });
  } else if (mapId === 'biblioteca') {
    // Viga de concreto caída no corredor central (Cena 18 Trecho 2!)
    ctx.save();
    ctx.translate(192, 186);
    ctx.rotate(-0.18);
    rect(ctx, -44, -6, 88, 12, 'rgba(0,0,0,0.38)');
    rect(ctx, -44, -8, 88, 11, '#8c867e');
    rect(ctx, -44, -8, 88, 2, '#b8b2a8');
    ctx.restore();
    drawScatteredPapers(ctx, 192, 160, 14, 208);
    drawScatteredPapers(ctx, 92, 128, 10, 209);
    drawDestructionPass(ctx, W, H, { seed: 208, craters: 1, cracks: 5, rubble: 3, papers: 3, safeMargin: 32 });
  } else if (mapId === 'corredores_bloco_a') {
    // Fenda dimensional na coluna 14 + Ponte de Rascunho desenhada pelo caderno do Lima
    const cx = 14 * T;
    if (!flags.lipeIntroDone) {
      rect(ctx, cx - 2, 4 * T, T + 4, 9 * T, 'rgba(20,6,32,0.92)');
      ctx.strokeStyle = '#e8a8ff';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(cx - 2, 4 * T, T + 4, 9 * T);
      if (flags.ponteDesenhada) {
        const by = 6 * T;
        const bh = 3 * T;
        rect(ctx, cx - 6, by, T + 12, bh, 'rgba(92,225,230,0.38)');
        rect(ctx, cx - 4, by + 2, T + 8, bh - 4, '#f4f8ff');
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 0.8;
        for (let ly = by + 6; ly < by + bh - 4; ly += 6) {
          ctx.beginPath(); ctx.moveTo(cx - 3, ly); ctx.lineTo(cx + T + 3, ly); ctx.stroke();
        }
        ctx.strokeStyle = '#0ea5e9';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(cx - 4, by + 2, T + 8, bh - 4);
      }
    }
    drawDestructionPass(ctx, W, H, { seed: 207, craters: 1, cracks: 4, rubble: 3, papers: 4, safeMargin: 42 });
  } else if (mapId === 'quadra_sesc') {
    drawCrater(ctx, W / 2, H / 2 + 8, 22, 205);
    drawDestructionPass(ctx, W, H, { seed: 205, craters: 1, cracks: 5, rubble: 3, safeMargin: 34 });
  } else if (mapId === 'capela_patio') {
    drawGlassShards(ctx, 64, 96, 14, 215, true);
    drawGlassShards(ctx, 256, 96, 14, 216, true);
    drawDestructionPass(ctx, W, H, { seed: 215, craters: 0, cracks: 5, rubble: 2, safeMargin: 30 });
  } else {
    const seed = mapId.split('').reduce((a, c) => a + c.charCodeAt(0), 31);
    drawDestructionPass(ctx, W, H, { seed, craters: 1, cracks: 4, rubble: 3, papers: CLASSROOM_IDS.has(mapId) ? 3 : 0, safeMargin: 32 });
  }

  finishCanvas(tex);
  return key;
}

// ===========================================================================
// API Pública Unificada (Padrão Híbrido Ilustrado 800px + Destruição & Atmosfera Vivas)
// ===========================================================================
export const SescEpisode1Renderer = {
  handles(mapId) {
    return HANDLED_MAPS.has(mapId);
  },

  build(scene, group, mapData, { isInvaded = false, flags = {} } = {}) {
    const grid = mapData.grid;
    const W = grid[0].length * T;
    const H = grid.length * T;

    // 1) Se o mapa possui arte ilustrada 800px otimizada (padrão visual idêntico ao Ep. 2):
    const illustratedKey = ILLUSTRATED_EP1_MAP[mapData.id];
    if (illustratedKey && scene.textures.exists(illustratedKey)) {
      const ground = scene.add
        .image(0, 0, illustratedKey)
        .setOrigin(0, 0)
        .setDisplaySize(W, H)
        .setDepth(DEPTH_LAYERS.GROUND);
      if (isInvaded) {
        ground.setTint(0xc8b2e6);
      }
      group.add(ground);

      // Camada de destruição dinâmica conforme o avanço do roteiro!
      if (isInvaded) {
        const destKey = ensureIllustratedDestructionOverlay(scene, mapData.id, W, H, flags);
        const destImg = scene.add
          .image(0, 0, destKey)
          .setOrigin(0, 0)
          .setDisplaySize(W, H)
          .setDepth(DEPTH_LAYERS.GROUND_DETAIL + 1);
        group.add(destImg);
      }

      attachAtmosphereFX(scene, group, W, H, {
        isExterior: Boolean(mapData.isExterior),
        isInvaded,
        hasYellowPetals: mapData.id === 'sesc_norte_jardim' || mapData.id === 'horta_sesc',
        hasWaterShimmer: mapData.id === 'piscina_sesc' || mapData.id === 'sesc_norte_jardim',
        hasStainedGlass: mapData.id === 'capela_patio',
      });

      return { ground };
    }

    // 2) Interiores extras sem JPG (Cantina, Vestiário, Ateliê, Teatro, Terraço): procedural 2x
    if (mapData.id === 'sesc_patio_central') {
      return SescPatioRenderer.build(scene, group, { isInvaded });
    }
    const bridgeTag = mapData.id === 'corredores_bloco_a' && flags.ponteDesenhada ? '_bridge' : '';
    const stateTag = isInvaded ? 'invaded' : 'intact';
    const texKey = `ep1_proc_${mapData.id}_${stateTag}${bridgeTag}`;

    let trees = [];
    if (!scene.textures.exists(texKey)) {
      const { tex, ctx } = makeCanvas(scene, texKey, W, H);
      switch (mapData.id) {
        case 'sesc_norte_jardim':
          trees = renderNorteJardim(ctx, grid, isInvaded);
          break;
        case 'area_coberta':
          renderAreaCoberta(ctx, grid, isInvaded);
          break;
        case 'cantina':
          renderCantina(ctx, grid, isInvaded);
          break;
        case 'quadra_sesc':
          renderQuadra(ctx, grid, isInvaded);
          break;
        case 'vestiario':
          renderVestiario(ctx, grid, isInvaded);
          break;
        case 'corredores_bloco_a':
          renderCorredoresBlocoA(ctx, grid, isInvaded, flags);
          break;
        case 'biblioteca':
          renderBiblioteca(ctx, grid, isInvaded);
          break;
        case 'piscina_sesc':
          trees = renderPiscina(ctx, grid, isInvaded);
          break;
        case 'atelie_artes':
          renderAtelie(ctx, grid, isInvaded);
          break;
        case 'horta_sesc':
          trees = renderHorta(ctx, grid, isInvaded);
          break;
        case 'teatro_sesc':
          renderTeatro(ctx, grid, isInvaded);
          break;
        case 'capela_patio':
          renderCapela(ctx, grid, isInvaded);
          break;
        case 'terraco_sesc':
          trees = renderTerraco(ctx, grid, isInvaded);
          break;
        default:
          if (CLASSROOM_IDS.has(mapData.id)) {
            renderSalaAula(ctx, grid, isInvaded, mapData.id);
          }
          break;
      }
      // Cache das árvores para spawn de copas mesmo se textura já existir
      scene.registry.set(`trees_${texKey}`, trees);
      finishCanvas(tex);
    } else {
      trees = scene.registry.get(`trees_${texKey}`) || [];
    }

    const ground = scene.add.image(0, 0, texKey).setOrigin(0, 0).setDisplaySize(W, H).setDepth(DEPTH_LAYERS.GROUND);
    group.add(ground);

    if (trees.length > 0) {
      spawnCanopies(scene, group, trees, isInvaded);
    }

    attachAtmosphereFX(scene, group, W, H, {
      isExterior: Boolean(mapData.isExterior),
      isInvaded,
      hasYellowPetals: mapData.id === 'sesc_norte_jardim' || mapData.id === 'horta_sesc',
      hasWaterShimmer: mapData.id === 'piscina_sesc' || mapData.id === 'sesc_norte_jardim',
      hasStainedGlass: mapData.id === 'capela_patio',
    });

    return { ground };
  },

  /**
   * Sobreposição de destruição para as 25 salas do Bloco C e Galeria Bloco C
   * (renderizadas pelo SescRoomRenderer) quando a invasão está ativa.
   */
  applyRoomDestructionOverlay(scene, group, W, H, { isInvaded = false, mapId = '' } = {}) {
    if (!isInvaded) return;
    const g = scene.add.graphics().setDepth(DEPTH_LAYERS.GROUND_DETAIL + 1);
    const seed = mapId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 17);
    // Rachaduras dimensionais no chão da sala
    for (let i = 0; i < 4; i += 1) {
      const sx = 36 + hash(seed, i, 1) * (W - 72);
      const sy = 56 + hash(seed, i, 2) * (H - 92);
      const ex = sx + (hash(seed, i, 3) - 0.5) * 64;
      const ey = sy + (hash(seed, i, 4) - 0.5) * 42;
      g.lineStyle(3.5, 0x8b2cf5, 0.36);
      g.lineBetween(sx, sy, ex, ey);
      g.lineStyle(1.2, 0xe8a8ff, 0.85);
      g.lineBetween(sx, sy, ex, ey);
    }
    // Escombros simples
    for (let i = 0; i < 5; i += 1) {
      const rx = 36 + hash(seed, i, 10) * (W - 72);
      const ry = 60 + hash(seed, i, 11) * (H - 96);
      g.fillStyle(0x4a4552, 0.85);
      g.fillRect(rx, ry, 5 + hash(seed, i, 12) * 5, 3 + hash(seed, i, 13) * 3);
    }
    group.add(g);
    attachAtmosphereFX(scene, group, W, H, { isExterior: false, isInvaded: true });
  },

  /**
   * Estampa dano ao vivo no cenário durante combates, chefes (O Fragmento, Medeiros)
   * e transições dramáticas do roteiro.
   */
  stampBattleDamage(scene, group, x, y, type = 'crater') {
    stampLiveBattleDamage(scene, group, x, y, type);
  },
};
