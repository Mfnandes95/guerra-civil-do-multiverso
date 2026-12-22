/**
 * SescPatioRenderer: Renderiza proceduralmente o Pátio Central do Sesc (cenário principal
 * do Episódio 1) em 2x supersampling, com DOIS estados visuais:
 *  - Intacto (Prólogo): tarde ensolarada, folhas caindo, campus vivo.
 *  - Invadido / Destruído (Ato II–IV — O Fragmento, Medeiros & Colapso):
 *    lajes rachadas, crateras, escombros com vergalhão torto, vidro quebrado,
 *    fendas roxas do Vazio, faíscas de alta tensão e folhas SUBINDO (Cena 10).
 */

import { SESC_MAPS } from '../data/maps/sescMaps.js';
import { DEPTH_LAYERS } from '../rendering/RenderLayers.js';
import {
  T,
  TILE_ID as ID,
  AUX_KEYS,
  hash,
  shade,
  rect,
  circle,
  ellipse,
  makeCanvas,
  finishCanvas,
  drawGrass,
  drawFlowers,
  drawCobble,
  drawSlab,
  drawHedge,
  drawBench,
  drawTable,
  drawTrunk,
  drawDestructionPass,
  drawVoidCrack,
  drawCrater,
  drawRubblePile,
  drawGlassShards,
  ensureSharedAuxTextures,
  attachAtmosphereFX,
} from './SescArtKit.js';

const MAP_ID = 'sesc_patio_central';
const KEY_GROUND_INTACT = 'patio_proc_ground_intact';
const KEY_GROUND_INVADED = 'patio_proc_ground_invaded';

const isGroundId = (id) =>
  id === ID.GRASS || id === ID.FLOWER || id === ID.TRUNK || id === ID.BUSH || id === ID.FENCE;

// ---------------------------------------------------------------------------
// Estruturas específicas do Pátio Central
// ---------------------------------------------------------------------------
function drawAC(ctx, x, y, damaged = false) {
  rect(ctx, x, y, 14, 11, damaged ? '#4c4f54' : '#6b6e72');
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

function drawRoof(ctx, x, y, w, h, seed, invaded = false) {
  rect(ctx, x, y, w, h, invaded ? '#4d484d' : '#6e6c66');
  rect(ctx, x + 1, y + 1, w - 2, h - 2, invaded ? '#868086' : '#b0ada3');
  rect(ctx, x + 4, y + 4, w - 8, h - 8, invaded ? '#746e76' : '#9b9890');
  rect(ctx, x + 4, y + 4, w - 8, 1.5, 'rgba(255,255,255,0.16)');
  for (let i = 0; i < Math.floor((w * h) / 260); i += 1) {
    const px = x + 6 + hash(seed, i, 1) * (w - 20);
    const py = y + 6 + hash(seed, i, 2) * (h - 20);
    ellipse(ctx, px, py, 3 + hash(seed, i, 3) * 9, 2 + hash(seed, i, 4) * 6, `rgba(60,55,58,${0.06 + hash(seed, i, 5) * 0.09})`);
  }
  ctx.strokeStyle = 'rgba(60,58,52,0.35)';
  ctx.lineWidth = 0.6;
  for (let gx = x + 20; gx < x + w - 8; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, y + 5);
    ctx.lineTo(gx, y + h - 5);
    ctx.stroke();
  }
  rect(ctx, x + 4, y + h - 8, w - 8, 3, 'rgba(0,0,0,0.14)');
  if (invaded) {
    drawVoidCrack(ctx, x + w * 0.3, y + h * 0.45, Math.min(w, 42), 0.4, seed * 7, false);
  }
}

function drawFacade(ctx, b, opts = {}) {
  const { x, w, fy, fh = 48 } = b;
  const invaded = Boolean(opts.invaded);
  const bandH = 12;
  rect(ctx, x, fy, w, bandH, invaded ? '#847e7e' : '#aba699');
  rect(ctx, x, fy, w, 1.5, invaded ? '#a69fa2' : '#cfcabc');
  rect(ctx, x, fy + bandH - 2, w, 2, 'rgba(0,0,0,0.22)');

  const by = fy + bandH;
  const bh = fh - bandH;
  rect(ctx, x, by, w, bh, invaded ? '#5e2e28' : '#7d3f2e');
  for (let row = 0; row * 3 < bh; row += 1) {
    const off = row % 2 ? 3 : 0;
    for (let bx = -off; bx < w; bx += 6) {
      const tone = (hash(Math.floor(x) + bx, row, b.seed || 1) - 0.5) * 34;
      ctx.fillStyle = shade(invaded ? '#834538' : '#a65a42', tone);
      ctx.fillRect(x + Math.max(0, bx) + 0.3, by + row * 3 + 0.3, Math.min(5.4, w - Math.max(0, bx)), 2.4);
    }
  }
  rect(ctx, x, fy + fh - 4, w, 4, invaded ? '#6c6668' : '#8a867b');
  rect(ctx, x, fy + fh - 4, w, 1, '#b3afa2');

  const doorX0 = opts.doorX0 ?? -999;
  const doorX1 = opts.doorX1 ?? -999;
  for (let wx = x + 8; wx + 18 <= x + w - 4; wx += 24) {
    if (wx + 18 > doorX0 - 2 && wx < doorX1 + 2) continue;
    const wy = by + 5;
    const broken = invaded && hash(wx, wy, 19) > 0.45;
    rect(ctx, wx - 1.5, wy - 1.5, 21, 18, '#d9d4c5');
    const g = ctx.createLinearGradient(0, wy, 0, wy + 15);
    if (broken) {
      g.addColorStop(0, '#1e102b');
      g.addColorStop(1, '#3b1c54');
    } else if (invaded) {
      g.addColorStop(0, '#6a4b9e');
      g.addColorStop(1, '#2d1c4a');
    } else {
      g.addColorStop(0, '#8cc3ea');
      g.addColorStop(1, '#3d6c9c');
    }
    ctx.fillStyle = g;
    ctx.fillRect(wx, wy, 18, 15);
    rect(ctx, wx + 8.5, wy, 1, 15, '#d9d4c5');
    rect(ctx, wx, wy + 6.5, 18, 1, '#d9d4c5');
    if (broken) {
      // Vidro quebrado na janela
      ctx.strokeStyle = 'rgba(220,240,255,0.65)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(wx + 2, wy + 2);
      ctx.lineTo(wx + 8, wy + 7);
      ctx.lineTo(wx + 15, wy + 3);
      ctx.moveTo(wx + 8, wy + 7);
      ctx.lineTo(wx + 13, wy + 13);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.moveTo(wx + 2, wy + 14);
      ctx.lineTo(wx + 8, wy + 1);
      ctx.lineTo(wx + 11, wy + 1);
      ctx.lineTo(wx + 5, wy + 14);
      ctx.fill();
    }
    rect(ctx, wx - 2, wy + 16.5, 22, 2.5, '#bdb8a9');
    rect(ctx, wx - 2, wy + 19, 22, 1, 'rgba(0,0,0,0.25)');
  }

  const sg = ctx.createLinearGradient(0, fy + fh, 0, fy + fh + 9);
  sg.addColorStop(0, 'rgba(30,24,16,0.32)');
  sg.addColorStop(1, 'rgba(30,24,16,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(x, fy + fh, w, 9);
}

function drawBuilding(ctx, b, opts) {
  drawRoof(ctx, b.x, b.y, b.w, b.h - b.fh, b.seed || 3, opts.invaded);
  (b.acs || []).forEach(([ax, ay]) => drawAC(ctx, b.x + ax, b.y + ay, opts.invaded));
  drawFacade(ctx, { ...b, fy: b.y + b.h - b.fh }, opts);
}

function drawEntrance(ctx, invaded = false) {
  const x = 224;
  const y = 150;
  rect(ctx, x - 1.5, y + 2, 35, 24, '#3a362e');
  const g = ctx.createLinearGradient(0, y + 3, 0, y + 26);
  g.addColorStop(0, invaded ? '#462666' : '#5f87ad');
  g.addColorStop(1, invaded ? '#160924' : '#22364a');
  ctx.fillStyle = g;
  ctx.fillRect(x, y + 4, 15, 22);
  ctx.fillRect(x + 17, y + 4, 15, 22);
  rect(ctx, x + 15, y + 2, 2, 24, '#cfcabc');
  rect(ctx, x + 13, y + 14, 1, 5, '#e8e4d6');
  rect(ctx, x + 18, y + 14, 1, 5, '#e8e4d6');
  if (!invaded) {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(x + 2, y + 5, 3, 20);
  }
  rect(ctx, x - 8, y - 3, 48, 7, invaded ? '#9e9798' : '#cfcabc');
  rect(ctx, x - 8, y - 3, 48, 1.5, '#ece8da');
  rect(ctx, x - 8, y + 4, 48, 2, 'rgba(0,0,0,0.3)');
  rect(ctx, x - 6, y + 26, 44, 2, '#bdb8a9');
}

function drawSign(ctx, invaded = false) {
  ctx.save();
  if (invaded) {
    ctx.translate(313, 134);
    ctx.rotate(0.08);
    ctx.translate(-313, -134);
  }
  rect(ctx, 296, 130, 34, 9, invaded ? '#9e9798' : '#cfcabc');
  ctx.fillStyle = invaded ? '#3d284a' : '#6c685d';
  ctx.font = 'bold 8px monospace';
  ctx.textBaseline = 'top';
  ctx.fillText('SESC', 298.5, 130.6);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillText('SESC', 298, 130.2);
  ctx.restore();
}

function drawCourt(ctx, invaded = false) {
  const cx0 = 352;
  const cy0 = 52;
  const cw = 192;
  const ch = 108;
  rect(ctx, 336, 48, 208, 128, invaded ? '#566838' : '#7b9a45');
  for (let i = 0; i < Math.ceil(cw / 12); i += 1) {
    rect(ctx, cx0 + i * 12, cy0, 12, ch, invaded ? (i % 2 ? '#3b6634' : '#42703a') : (i % 2 ? '#4f9a3a' : '#58a542'));
  }
  ellipse(ctx, cx0 + 8, cy0 + ch / 2, 14, 22, 'rgba(150,110,60,0.35)');
  ellipse(ctx, cx0 + cw - 8, cy0 + ch / 2, 14, 22, 'rgba(150,110,60,0.35)');
  ctx.strokeStyle = invaded ? 'rgba(220,210,240,0.55)' : 'rgba(255,255,255,0.88)';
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
  [[cx0 - 1], [cx0 + cw - 9]].forEach(([gx]) => {
    rect(ctx, gx, cy0 + 34, 10, 40, 'rgba(235,235,235,0.18)');
    ctx.strokeStyle = '#f0f0f0';
    ctx.strokeRect(gx + 0.5, cy0 + 34.5, 9, 39);
  });
  if (invaded) {
    drawCrater(ctx, cx0 + cw * 0.52, cy0 + ch * 0.48, 16, 91);
  }
}

function drawFences(ctx, invaded = false) {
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
  rect(ctx, 401, fy + 2, 1.5, 15, '#c8cdd2');
  mesh(336, 50, 7, 108);
  rect(ctx, 336, 48, 1.6, 112, '#8c949a');
  rect(ctx, 342, 48, 1.2, 112, '#8c949a');
  for (let py = 48; py < 160; py += 32) post(339, py, 14);
  if (invaded) {
    // Portão da quadra arrombado
    rect(ctx, 403, fy + 10, 26, 2, '#9ca3af');
  }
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

function paintPatio(ctx, grid, invaded) {
  const rows = grid.length;
  const cols = grid[0].length;
  const W = cols * T;
  const H = rows * T;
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
      if (base === ID.SLAB) drawSlab(ctx, x, y, c, r, invaded);
      else if (base === ID.PATH || base === ID.PASS || base === ID.MAT || base === ID.DOOR) drawCobble(ctx, x, y, c, r, invaded);
      else if (base === ID.WALL) rect(ctx, x, y, T, T, invaded ? '#6c686e' : '#8c8a82');
      else {
        drawGrass(ctx, x, y, c, r, invaded);
        if (base === ID.FLOWER || (isGroundId(base) && base === ID.GRASS && hash(c, r, 99) > 0.78)) {
          drawFlowers(ctx, x, y, c, r, invaded);
        }
      }
    }
  }

  // 2) Bordas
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

  // Quadra & cercas
  drawCourt(ctx, invaded);
  drawFences(ctx, invaded);

  // Prédios
  const buildings = [
    { x: 0, y: 32, w: 96, h: 160, fh: 48, seed: 3, acs: [[70, 8], [70, 30]] },
    { x: 160, y: 32, w: 176, h: 144, fh: 48, seed: 5, acs: [[18, 10], [128, 10], [146, 10]] },
    { x: 0, y: 192, w: 64, h: 128, fh: 48, seed: 7, acs: [[30, 24]] },
    { x: 480, y: 176, w: 64, h: 144, fh: 48, seed: 9, acs: [[24, 20]] },
  ];
  buildings.forEach((b) => rect(ctx, b.x + b.w, b.y + 12, 6, b.h - 8, 'rgba(30,24,16,0.18)'));
  buildings.forEach((b, i) => drawBuilding(ctx, b, { ...(i === 1 ? { doorX0: 224, doorX1: 256 } : {}), invaded }));
  drawEntrance(ctx, invaded);
  drawSign(ctx, invaded);

  // Arbustos
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (at(c, r) === ID.BUSH) drawHedge(ctx, c * T, r * T, c, r, invaded);
    }
  }

  // Bancos (incluindo o Banco Curvo da Marya - Cena 08)
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (at(c, r) === ID.BENCH && at(c - 1, r) !== ID.BENCH) {
        let n = 1;
        while (at(c + n, r) === ID.BENCH) n += 1;
        drawBench(ctx, c * T, r * T, n * T);
      }
    }
  }

  // Mesas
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

  // Camada de destruição durante a Invasão / Ação (Ato II–IV)
  if (invaded) {
    // Cratera central da queda do Fragmento / batalha contra Medeiros
    drawCrater(ctx, 272, 232, 22, 101);
    drawRubblePile(ctx, 212, 200, 102, true);
    drawRubblePile(ctx, 366, 258, 103, true);
    drawGlassShards(ctx, 240, 182, 12, 104, false);
    drawVoidCrack(ctx, 132, 210, 68, 0.35, 105, true);
    drawVoidCrack(ctx, 310, 194, 74, 2.5, 106, true);
    drawDestructionPass(ctx, W, H, { seed: 109, craters: 1, cracks: 4, rubble: 3, papers: 2, safeMargin: 44 });
  } else {
    const lg = ctx.createLinearGradient(0, 0, W, H);
    lg.addColorStop(0, 'rgba(255,236,170,0.10)');
    lg.addColorStop(1, 'rgba(60,40,90,0.10)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);
  }
}

// ---------------------------------------------------------------------------
// API Pública
// ---------------------------------------------------------------------------
export const SescPatioRenderer = {
  handles(mapId) {
    return mapId === MAP_ID;
  },

  ensureGroundTexture(scene, invaded = false) {
    const key = invaded ? KEY_GROUND_INVADED : KEY_GROUND_INTACT;
    if (scene.textures.exists(key)) return key;
    const grid = SESC_MAPS[MAP_ID].grid;
    const W = grid[0].length * T;
    const H = grid.length * T;
    const { tex, ctx } = makeCanvas(scene, key, W, H);
    paintPatio(ctx, grid, invaded);
    finishCanvas(tex);
    return key;
  },

  build(scene, group, { isInvaded = false } = {}) {
    const grid = SESC_MAPS[MAP_ID].grid;
    const W = grid[0].length * T;
    const H = grid.length * T;
    const key = this.ensureGroundTexture(scene, isInvaded);
    ensureSharedAuxTextures(scene);

    const ground = scene.add.image(0, 0, key).setOrigin(0, 0).setDisplaySize(W, H).setDepth(DEPTH_LAYERS.GROUND);
    group.add(ground);

    // Copas das árvores (acima das entidades)
    const canopyKeys = [AUX_KEYS.CANOPY_GREEN_A, AUX_KEYS.CANOPY_GREEN_B];
    getTrees(grid).forEach((t, i) => {
      const canopy = scene.add
        .image(t.x, t.base - 6, canopyKeys[i % canopyKeys.length])
        .setOrigin(0.5, 1)
        .setDisplaySize(72, 60)
        .setDepth(DEPTH_LAYERS.OVERHEAD_CANOPY);
      if (isInvaded) canopy.setTint(0xc8b2e8);
      group.add(canopy);
      scene.tweens.add({
        targets: canopy,
        angle: { from: isInvaded ? -2.2 : -0.8, to: isInvaded ? 2.2 : 0.8 },
        duration: isInvaded ? 1400 + i * 250 : 2600 + i * 450,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
    });

    attachAtmosphereFX(scene, group, W, H, {
      isExterior: true,
      isInvaded,
      shaftPositions: [[110, 40], [250, 36], [400, 44]],
    });

    return { ground };
  },
};
