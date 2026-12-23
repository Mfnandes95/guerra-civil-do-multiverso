/**
 * Ep3CanionRenderer: Renderizador 2x HD (estética RPG 32-bit) dedicado a TODOS os 9 cenários
 * do EPISÓDIO 3 — CÂNION DAS TEIAS:
 *  1. ep3c_mirante_teias     — Mirante das Teias (terraço no abismo + treino holográfico)
 *  2. ep3c_viaduto_suspenso  — Viaduto Suspenso (rodovia pendurada + stealth + carros)
 *  3. ep3c_fenda_refugio     — Fenda do Refúgio (hub acolhedor + fogueira + faróis dos 3 pilares)
 *  4. ep3c_pilar_norte       — Pilar Norte: Torre de Sinal (reativo quando purificado)
 *  5. ep3c_pilar_oeste       — Pilar Oeste: Ponte Quebrada (ponte partida + placas holográficas)
 *  6. ep3c_pilar_leste       — Pilar Leste: Tribunal Suspenso (mármore + colunas + páginas)
 *  7. ep3c_praca_vanguarda   — Praça do Fio Central (cerco de hordas + crateras + barricadas)
 *  8. ep3c_rampa_pinaculo    — Rampa Vertical do Pináculo (escadaria ascendente + pilares + Nave-Mãe)
 *  9. ep3c_pinaculo_teias    — Pináculo das Teias (arena circular + 7 fios da coroa + Nave-Mãe)
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';

const SCALE = 2; // Renderização interna 2x HD (768x448 -> 384x224)

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addCanvasNoise(ctx, x, y, w, h, seed, alpha = 0.06, step = 2) {
  const rng = mulberry32(seed);
  for (let py = y; py < y + h; py += step) {
    for (let px = x; px < x + w; px += step) {
      const v = rng();
      if (v > 0.72) {
        ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.75).toFixed(3)})`;
        ctx.fillRect(px, py, step, step);
      } else if (v < 0.28) {
        ctx.fillStyle = `rgba(0,0,0,${alpha.toFixed(3)})`;
        ctx.fillRect(px, py, step, step);
      }
    }
  }
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawAbyssBackdrop2x(ctx, w, h, cfg = {}) {
  const skyTop = cfg.skyTop || '#070b1a';
  const skyBot = cfg.skyBot || '#131d3b';
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, skyTop);
  grad.addColorStop(0.65, cfg.skyMid || '#0c1329');
  grad.addColorStop(1, skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Estrelas / poeira luminosa distante no topo do cânion
  const rng = mulberry32(cfg.seed || 303);
  for (let i = 0; i < 28; i += 1) {
    const sx = rng() * w;
    const sy = rng() * (h * 0.55);
    const a = 0.25 + rng() * 0.45;
    ctx.fillStyle = i % 3 === 0 ? `rgba(92,225,230,${a.toFixed(2)})` : `rgba(226,232,240,${a.toFixed(2)})`;
    ctx.fillRect(Math.round(sx), Math.round(sy), 1.5, 1.5);
  }

  // Plano distante de arranha-céus do cânion (paralaxe arquitetônica)
  const farBldgs = [
    [2, 18, 28, h - 18],
    [36, 42, 22, h - 42],
    [w - 30, 14, 28, h - 14],
    [w - 64, 38, 26, h - 38],
  ];
  farBldgs.forEach(([bx, by, bw, bh], i) => {
    const bg = ctx.createLinearGradient(bx, by, bx + bw, by);
    bg.addColorStop(0, cfg.bldgDark || '#0d1326');
    bg.addColorStop(1, cfg.bldgLight || '#192344');
    ctx.fillStyle = bg;
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(bx, by, 2, bh);

    // Janelinhas neon com brilho suave
    const winCol = i % 2 === 0 ? (cfg.winA || '#38bdf8') : (cfg.winB || '#a855f7');
    for (let wy = by + 10; wy < by + bh - 10; wy += 12) {
      if (rng() > 0.25) {
        ctx.fillStyle = winCol;
        ctx.globalAlpha = 0.35 + rng() * 0.3;
        ctx.fillRect(bx + 4, wy, 6, 2.5);
      }
      if (rng() > 0.35) {
        ctx.fillStyle = winCol;
        ctx.globalAlpha = 0.3 + rng() * 0.3;
        ctx.fillRect(bx + bw - 10, wy + 3, 6, 2.5);
      }
    }
    ctx.globalAlpha = 1;
  });

  // Névoa luminosa subindo do fundo do abismo
  const mist = ctx.createLinearGradient(0, h - 48, 0, h);
  mist.addColorStop(0, 'rgba(0,0,0,0)');
  mist.addColorStop(1, cfg.mistRgba || 'rgba(37,99,235,0.28)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, h - 48, w, 48);
}

function drawPlatformShadow(ctx, x, y, w, h, r = 6) {
  ctx.save();
  ctx.fillStyle = 'rgba(2,4,12,0.55)';
  roundRectPath(ctx, x + 3, y + 6, w, h, r);
  ctx.fill();
  ctx.restore();
}

function drawCrate2x(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x + 2, y + 3, w, h);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#785337');
  g.addColorStop(1, '#47301e');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#291a0f';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  // Tábuas e pregos
  ctx.strokeStyle = 'rgba(255,220,180,0.22)';
  ctx.beginPath();
  ctx.moveTo(x + 1, y + h * 0.5);
  ctx.lineTo(x + w - 1, y + h * 0.5);
  ctx.moveTo(x + 2, y + 2);
  ctx.lineTo(x + w - 2, y + h - 2);
  ctx.stroke();
}

function drawCrater2x(ctx, cx, cy, rx, ry) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,18,0.75)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + 1.5, ry + 1, 0, 0.2, Math.PI * 1.1);
  ctx.stroke();
  // Rachaduras radiais
  ctx.strokeStyle = 'rgba(5,7,14,0.85)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    const ang = (i / 5) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * rx * 0.6, cy + Math.sin(ang) * ry * 0.6);
    ctx.lineTo(cx + Math.cos(ang) * (rx + 8), cy + Math.sin(ang) * (ry + 6));
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// 1. MIRANTE DAS TEIAS
// ============================================================================
function paintMiranteTeias(ctx, w, h) {
  drawAbyssBackdrop2x(ctx, w, h, { skyTop: '#060a18', skyBot: '#15254d', mistRgba: 'rgba(56,189,248,0.25)', seed: 101 });
  drawPlatformShadow(ctx, 16, 16, w - 32, h - 32, 6);

  // Laje principal de concreto com gradiente e textura
  const floorG = ctx.createLinearGradient(16, 16, 16, h - 16);
  floorG.addColorStop(0, '#2a3554');
  floorG.addColorStop(0.5, '#1f2740');
  floorG.addColorStop(1, '#171d32');
  ctx.fillStyle = floorG;
  roundRectPath(ctx, 16, 16, w - 32, h - 32, 6);
  ctx.fill();
  addCanvasNoise(ctx, 18, 18, w - 36, h - 36, 111, 0.055, 2);

  // Ladrilhos do terraço com chanfro 3D
  ctx.lineWidth = 1;
  for (let x = 32; x < w - 16; x += 24) {
    ctx.strokeStyle = 'rgba(10,14,28,0.45)';
    ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x, h - 18); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.beginPath(); ctx.moveTo(x + 1, 18); ctx.lineTo(x + 1, h - 18); ctx.stroke();
  }
  for (let y = 32; y < h - 16; y += 24) {
    ctx.strokeStyle = 'rgba(10,14,28,0.45)';
    ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(w - 18, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.beginPath(); ctx.moveTo(18, y + 1); ctx.lineTo(w - 18, y + 1); ctx.stroke();
  }

  // Borda luminosa sutil do terraço
  ctx.strokeStyle = 'rgba(56,189,248,0.55)';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, 16, 16, w - 32, h - 32, 6);
  ctx.stroke();

  // Muretas de concreto quebradas (deixando passagem norte 160..224 livre)
  const drawWall = (x, y, ww, wh) => {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(x, y + wh, ww, 3);
    const wg = ctx.createLinearGradient(x, y, x, y + wh);
    wg.addColorStop(0, '#546580');
    wg.addColorStop(1, '#2c374c');
    ctx.fillStyle = wg;
    ctx.fillRect(x, y, ww, wh);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(x, y, ww, 1.5);
  };
  drawWall(16, 15, 142, 8);
  drawWall(226, 15, 142, 8);
  drawWall(16, h - 24, w - 32, 8);

  // Entalhes quebrados + vergalhões de ferro expostos
  ctx.fillStyle = '#080d1e';
  ctx.beginPath(); ctx.moveTo(110, h - 24); ctx.lineTo(136, h - 24); ctx.lineTo(123, h - 13); ctx.fill();
  ctx.beginPath(); ctx.moveTo(266, 15); ctx.lineTo(288, 15); ctx.lineTo(277, 25); ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(114, h - 22); ctx.lineTo(126, h - 18); ctx.moveTo(270, 17); ctx.lineTo(281, 21); ctx.stroke();

  // Rachaduras orgânicas no concreto
  ctx.strokeStyle = 'rgba(8,12,24,0.85)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(48, 42); ctx.lineTo(78, 60); ctx.lineTo(94, 74); ctx.lineTo(126, 66);
  ctx.moveTo(238, 148); ctx.lineTo(270, 160); ctx.lineTo(296, 178);
  ctx.stroke();

  // Canto de suprimentos do Gato (alinhado com obstacle 34,54,20,38)
  drawCrate2x(ctx, 35, 55, 18, 14);
  drawCrate2x(ctx, 38, 70, 15, 12);
  // Lona azul dobrada
  ctx.fillStyle = '#1e40af';
  roundRectPath(ctx, 32, 83, 22, 9, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(96,165,250,0.45)';
  ctx.fillRect(34, 84, 18, 2);

  // Círculo holográfico de treino de Convicção (324, 86)
  ctx.strokeStyle = 'rgba(56,189,248,0.85)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(324, 86, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(224,242,254,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(324, 86, 15, 0, Math.PI * 2); ctx.stroke();
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(324 + Math.cos(ang) * 15, 86 + Math.sin(ang) * 15);
    ctx.lineTo(324 + Math.cos(ang) * 24, 86 + Math.sin(ang) * 24);
    ctx.stroke();
  }

  // Fios de teia luminosa ancorados nos cantos
  ctx.strokeStyle = 'rgba(92,225,230,0.6)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(16, 24); ctx.quadraticCurveTo(75, 28, 142, 16);
  ctx.moveTo(w - 16, 28); ctx.quadraticCurveTo(w - 75, 30, 244, 16);
  ctx.moveTo(16, h - 32); ctx.quadraticCurveTo(68, h - 30, 118, h - 16);
  ctx.moveTo(w - 16, h - 32); ctx.quadraticCurveTo(w - 68, h - 30, w - 118, h - 16);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(208,128,255,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(16, 130); ctx.lineTo(w - 16, 130);
  ctx.stroke();
}

// ============================================================================
// 2. VIADUTO SUSPENSO
// ============================================================================
function paintViadutoSuspenso(ctx, w, h) {
  drawAbyssBackdrop2x(ctx, w, h, { skyTop: '#090b18', skyBot: '#1b1636', winA: '#ff3b5c', winB: '#38bdf8', mistRgba: 'rgba(168,85,247,0.22)', seed: 202 });
  drawPlatformShadow(ctx, 20, 16, w - 40, h - 32, 3);

  // Asfalto molhado com granulação e acostamentos
  const roadG = ctx.createLinearGradient(20, 0, w - 20, 0);
  roadG.addColorStop(0, '#191d2c');
  roadG.addColorStop(0.12, '#272d40');
  roadG.addColorStop(0.5, '#2e344a');
  roadG.addColorStop(0.88, '#272d40');
  roadG.addColorStop(1, '#191d2c');
  ctx.fillStyle = roadG;
  ctx.fillRect(20, 16, w - 40, h - 32);
  addCanvasNoise(ctx, 22, 18, w - 44, h - 36, 222, 0.065, 2);

  // Calçadas / muretas laterais do viaduto
  ctx.fillStyle = '#3c455e';
  ctx.fillRect(20, 16, 12, h - 32);
  ctx.fillRect(w - 32, 16, 12, h - 32);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(31, 16, 1, h - 32);
  ctx.fillRect(w - 32, 16, 1, h - 32);

  // Faixas amarelas centrais gastas
  for (let y = 24; y < h - 24; y += 22) {
    ctx.fillStyle = 'rgba(234,179,8,0.62)';
    ctx.fillRect(w / 2 - 2, y, 4, 12);
    ctx.fillStyle = 'rgba(30,36,52,0.45)';
    ctx.fillRect(w / 2 - 2, y + 4, 4, 2);
  }

  // Zonas de sombra densa (stealth) com borda suave
  [[38, 36, 72, 42], [272, 86, 76, 46], [42, 132, 68, 42]].forEach(([sx, sy, sw, sh]) => {
    ctx.fillStyle = 'rgba(6,9,18,0.52)';
    roundRectPath(ctx, sx, sy, sw, sh, 8);
    ctx.fill();
  });

  // Poças refletindo neon
  const drawPuddle = (px, py, rx, ry, col) => {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.ellipse(px - rx * 0.25, py - ry * 0.2, rx * 0.4, ry * 0.25, 0, 0, Math.PI * 2); ctx.fill();
  };
  drawPuddle(152, 96, 19, 6, 'rgba(56,189,248,0.24)');
  drawPuddle(248, 68, 15, 5, 'rgba(192,132,252,0.24)');

  // Carros abandonados detalhados (alinhados com obstacles)
  const drawCar = (cx, cy, cw, ch, bodyTop, bodyBot) => {
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    roundRectPath(ctx, cx + 2, cy + 3, cw, ch, 3); ctx.fill();
    const cg = ctx.createLinearGradient(cx, cy, cx, cy + ch);
    cg.addColorStop(0, bodyTop);
    cg.addColorStop(1, bodyBot);
    ctx.fillStyle = cg;
    roundRectPath(ctx, cx, cy, cw, ch, 3); ctx.fill();
    // Para-brisa e teto
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx + 6, cy + 2, cw - 12, ch - 4);
    ctx.fillStyle = 'rgba(148,163,184,0.35)';
    ctx.fillRect(cx + 8, cy + 3, cw - 16, ch - 6);
    // Faróis apagados/quebrados
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx + cw - 2, cy + 2, 2, 3);
    ctx.fillRect(cx + cw - 2, cy + ch - 5, 2, 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, cx, cy, cw, ch, 3); ctx.stroke();
  };
  drawCar(38, 42, 28, 14, '#6b3352', '#351828');
  drawCar(314, 152, 30, 14, '#335375', '#1b2d42');

  // Barreiras New Jersey com listras amarelo/preto
  [[116, 56, 28, 7], [236, 142, 32, 7]].forEach(([bx, by, bw, bh]) => {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(bx + 1, by + 2, bw, bh);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#facc15';
    for (let sx = bx + 3; sx < bx + bw - 4; sx += 8) ctx.fillRect(sx, by + 1, 4, 2);
  });

  // Cabos de aço tensionados segurando o viaduto
  ctx.strokeStyle = 'rgba(148,163,184,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 48); ctx.lineTo(26, 64);
  ctx.moveTo(0, 160); ctx.lineTo(26, 144);
  ctx.moveTo(w, 52); ctx.lineTo(w - 26, 70);
  ctx.moveTo(w, 168); ctx.lineTo(w - 26, 150);
  ctx.stroke();
}

// ============================================================================
// 3. FENDA DO REFÚGIO (HUB)
// ============================================================================
function paintFendaRefugio(ctx, w, h) {
  drawAbyssBackdrop2x(ctx, w, h, { skyTop: '#0b1020', skyBot: '#1e2438', winA: '#fb923c', winB: '#38bdf8', mistRgba: 'rgba(249,115,22,0.16)', seed: 303 });
  drawPlatformShadow(ctx, 16, 16, w - 32, h - 32, 10);

  // Gruta urbana / piso de laje de pedra acolhedora
  const floorG = ctx.createRadialGradient(192, 122, 12, 192, 122, 190);
  floorG.addColorStop(0, '#362d38');
  floorG.addColorStop(0.45, '#25293a');
  floorG.addColorStop(1, '#181d2c');
  ctx.fillStyle = floorG;
  roundRectPath(ctx, 16, 16, w - 32, h - 32, 10);
  ctx.fill();
  addCanvasNoise(ctx, 18, 18, w - 36, h - 36, 333, 0.055, 2);

  // Passarelas metálicas para os 4 acessos
  ctx.fillStyle = '#2f374f';
  ctx.fillRect(164, 16, 56, h - 32);
  ctx.fillRect(16, 84, w - 32, 56);
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(164, 16, 56, h - 32);
  ctx.strokeRect(16, 84, w - 32, 56);

  // Borda de pedra da gruta
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  roundRectPath(ctx, 16, 16, w - 32, h - 32, 10);
  ctx.stroke();

  // Tenda / lona improvisada (alinhada com obstacle 28,28,74,38)
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(30, 32, 74, 38);
  const tentG = ctx.createLinearGradient(28, 28, 28, 66);
  tentG.addColorStop(0, '#c2410c');
  tentG.addColorStop(1, '#7c2d12');
  ctx.fillStyle = tentG;
  roundRectPath(ctx, 28, 28, 74, 38, 4);
  ctx.fill();
  ctx.strokeStyle = '#fdba74';
  ctx.lineWidth = 1;
  roundRectPath(ctx, 28, 28, 74, 38, 4);
  ctx.stroke();
  // Dobras da lona e colchonetes
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.moveTo(28, 46); ctx.lineTo(102, 46); ctx.stroke();
  ctx.fillStyle = '#334155'; ctx.fillRect(36, 50, 22, 11);
  ctx.fillStyle = '#1e3a8a'; ctx.fillRect(64, 50, 28, 11);

  // Cantinho acolhedor do Boleto & Gato Siamês (118..144, 102..120)
  ctx.fillStyle = '#92400e';
  roundRectPath(ctx, 116, 102, 28, 18, 4); ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1;
  roundRectPath(ctx, 116, 102, 28, 18, 4); ctx.stroke();
  // Tigelinha de água do gato
  ctx.fillStyle = '#475569';
  ctx.beginPath(); ctx.arc(122, 116, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(122, 116, 2.5, 0, Math.PI * 2); ctx.fill();

  // Círculo de pedras da fogueira (192, 122)
  ctx.fillStyle = 'rgba(10,6,4,0.65)';
  ctx.beginPath(); ctx.ellipse(192, 123, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
  for (let a = 0; a < 9; a += 1) {
    const ang = (a / 9) * Math.PI * 2;
    const rx = 192 + Math.cos(ang) * 11;
    const ry = 122 + Math.sin(ang) * 7.5;
    ctx.fillStyle = a % 2 === 0 ? '#64748b' : '#475569';
    ctx.beginPath(); ctx.arc(rx, ry, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.arc(rx - 1, ry - 1, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  // Lenha cruzada
  ctx.strokeStyle = '#5c3317';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(186, 120); ctx.lineTo(198, 125);
  ctx.moveTo(198, 120); ctx.lineTo(186, 125);
  ctx.stroke();
}

// ============================================================================
// 4. PILAR NORTE — TORRE DE SINAL
// ============================================================================
function paintPilarNorte(ctx, w, h, cleared) {
  drawAbyssBackdrop2x(ctx, w, h, {
    skyTop: '#050d1d',
    skyBot: cleared ? '#0c2e2c' : '#0f274a',
    winA: cleared ? '#34d399' : '#38bdf8',
    winB: '#0ea5e9',
    mistRgba: cleared ? 'rgba(52,211,153,0.22)' : 'rgba(56,189,248,0.26)',
    seed: 404,
  });
  drawPlatformShadow(ctx, 16, 16, w - 32, h - 32, 4);

  // Plataforma metálica gradeada
  ctx.fillStyle = '#1b2538';
  ctx.fillRect(16, 16, w - 32, h - 32);
  addCanvasNoise(ctx, 16, 16, w - 32, h - 32, 444, 0.05, 2);

  // Grade antiderrapante + rebites
  ctx.strokeStyle = 'rgba(56,189,248,0.16)';
  ctx.lineWidth = 1;
  for (let x = 24; x < w - 16; x += 16) {
    ctx.beginPath(); ctx.moveTo(x, 16); ctx.lineTo(x, h - 16); ctx.stroke();
  }
  for (let y = 24; y < h - 16; y += 16) {
    ctx.beginPath(); ctx.moveTo(16, y); ctx.lineTo(w - 16, y); ctx.stroke();
  }
  ctx.strokeStyle = cleared ? 'rgba(52,211,153,0.75)' : 'rgba(56,189,248,0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  // Cabos de alta tensão convergindo ao Pilar (192, 78)
  ctx.strokeStyle = cleared ? 'rgba(52,211,153,0.55)' : 'rgba(14,165,233,0.65)';
  ctx.lineWidth = 2.2;
  [[40, 44], [40, 168], [w - 40, 168], [320, 62]].forEach(([cx, cy]) => {
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(192, 78); ctx.stroke();
  });

  // 3 Racks de servidores com profundidade 3D (alinhados com obstacles)
  [[28, 28, 24, 34], [28, 152, 24, 34], [w - 52, 152, 24, 34]].forEach(([rx, ry, rw, rh]) => {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(rx + 2, ry + 3, rw, rh);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.fillStyle = '#334155';
    ctx.fillRect(rx, ry, rw, 4);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
    for (let ly = ry + 7; ly < ry + rh - 4; ly += 7) {
      ctx.fillStyle = cleared ? '#34d399' : (ly % 14 === 0 ? '#38bdf8' : '#ff3355');
      ctx.fillRect(rx + 4, ly, 4, 2);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(rx + 10, ly, 10, 2);
    }
  });

  // Base do Transmissor BR-364 em (320, 62)
  ctx.strokeStyle = 'rgba(56,189,248,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(320, 62, 15, 0, Math.PI * 2); ctx.stroke();

  // Pedestal do Pilar em (192, 78)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(192, 78, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = cleared ? '#34d399' : '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(192, 78, 18, 0, Math.PI * 2); ctx.stroke();
}

// ============================================================================
// 5. PILAR OESTE — PONTE QUEBRADA
// ============================================================================
function paintPilarOeste(ctx, w, h, cleared) {
  drawAbyssBackdrop2x(ctx, w, h, {
    skyTop: '#0a0618',
    skyBot: cleared ? '#102c2b' : '#241242',
    winA: cleared ? '#34d399' : '#c084fc',
    winB: '#38bdf8',
    mistRgba: cleared ? 'rgba(52,211,153,0.2)' : 'rgba(168,85,247,0.28)',
    seed: 505,
  });

  // Duas metades da ponte pênsil partida
  const drawHalf = (x, ww) => {
    drawPlatformShadow(ctx, x, 20, ww, h - 40, 2);
    const g = ctx.createLinearGradient(x, 20, x, h - 20);
    g.addColorStop(0, '#33304d');
    g.addColorStop(1, '#1f1d33');
    ctx.fillStyle = g;
    ctx.fillRect(x, 20, ww, h - 40);
    addCanvasNoise(ctx, x, 20, ww, h - 40, 555 + x, 0.06, 2);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x, 20, ww, h - 40);
  };
  drawHalf(16, 126);
  drawHalf(w - 142, 126);

  // Vergalhões retorcidos saindo da ruptura
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.2;
  for (let y = 34; y < h - 30; y += 22) {
    ctx.beginPath(); ctx.moveTo(140, y); ctx.lineTo(150, y + (y % 44 === 0 ? 4 : -4)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w - 140, y + 6); ctx.lineTo(w - 150, y + 2); ctx.stroke();
  }

  // Ponte holográfica sólida no vão central (142..242)
  const holoG = ctx.createLinearGradient(142, 26, w - 142, 26);
  holoG.addColorStop(0, 'rgba(56,189,248,0.42)');
  holoG.addColorStop(0.5, 'rgba(14,165,233,0.26)');
  holoG.addColorStop(1, 'rgba(56,189,248,0.42)');
  ctx.fillStyle = holoG;
  ctx.fillRect(142, 26, w - 284, h - 52);
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(142, 26, w - 284, h - 52);
  ctx.strokeStyle = 'rgba(186,230,253,0.32)';
  ctx.lineWidth = 1;
  for (let y = 32; y < h - 28; y += 7) {
    ctx.beginPath(); ctx.moveTo(144, y); ctx.lineTo(w - 144, y); ctx.stroke();
  }

  // Vigas enferrujadas nas bordas N/S
  ctx.fillStyle = '#5c2810';
  ctx.fillRect(16, 15, w - 32, 6);
  ctx.fillRect(16, h - 21, w - 32, 6);
  ctx.fillStyle = 'rgba(251,146,60,0.3)';
  ctx.fillRect(16, 15, w - 32, 1.5);

  // Obstáculos de destroços (alinhados com obstacles)
  ctx.fillStyle = '#475569';
  ctx.fillRect(24, 168, 46, 12);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(26, 170, 42, 4);
  ctx.fillStyle = '#475569';
  ctx.fillRect(302, 34, 42, 12);
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(302, 34, 42, 12);
}

// ============================================================================
// 6. PILAR LESTE — TRIBUNAL SUSPENSO
// ============================================================================
function paintPilarLeste(ctx, w, h, cleared) {
  drawAbyssBackdrop2x(ctx, w, h, {
    skyTop: '#0d0c1d',
    skyBot: cleared ? '#162f2d' : '#261e38',
    winA: '#fbbf24',
    winB: '#38bdf8',
    mistRgba: cleared ? 'rgba(52,211,153,0.2)' : 'rgba(251,191,36,0.2)',
    seed: 606,
  });
  drawPlatformShadow(ctx, 16, 16, w - 32, h - 32, 4);

  // Piso de mármore quadriculado polido
  ctx.fillStyle = '#24273c';
  ctx.fillRect(16, 16, w - 32, h - 32);
  for (let gx = 16; gx < w - 16; gx += 24) {
    for (let gy = 16; gy < h - 16; gy += 24) {
      if (((gx + gy) / 24) % 2 === 0) {
        ctx.fillStyle = 'rgba(203,213,225,0.12)';
        ctx.fillRect(gx, gy, 24, 24);
      }
    }
  }
  addCanvasNoise(ctx, 16, 16, w - 32, h - 32, 666, 0.04, 2);
  ctx.strokeStyle = 'rgba(251,191,36,0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  // Tapete solene carmesim com borda dourada
  const rugG = ctx.createLinearGradient(168, 44, 216, 44);
  rugG.addColorStop(0, '#6b1212');
  rugG.addColorStop(0.5, '#991b1b');
  rugG.addColorStop(1, '#6b1212');
  ctx.fillStyle = rugG;
  ctx.fillRect(168, 44, 48, h - 66);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(170, 46, 44, h - 70);

  // Estrado do Juiz ao norte (alinhado com obstacle 136,22,112,22)
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(138, 25, 112, 22);
  const benchG = ctx.createLinearGradient(136, 22, 136, 44);
  benchG.addColorStop(0, '#78350f');
  benchG.addColorStop(1, '#451a03');
  ctx.fillStyle = benchG;
  ctx.fillRect(136, 22, 112, 22);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(136, 22, 112, 22);

  // 4 colunas jônicas com sombra projetada (alinhadas com obstacles)
  [[56, 44], [328, 44], [56, 176], [328, 176]].forEach(([cx, cy]) => {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(cx + 3, cy + 4, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
    const cg = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 9);
    cg.addColorStop(0, '#f8fafc');
    cg.addColorStop(0.65, '#cbd5e1');
    cg.addColorStop(1, '#64748b');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Bancos de madeira (alinhados com obstacles)
  [[92, 140, 42, 9], [250, 148, 42, 9]].forEach(([bx, by, bw, bh]) => {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(bx + 1, by + 2, bw, bh);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(bx + 1, by + 1, bw - 2, 2);
  });
}

// ============================================================================
// 7. PRAÇA DO FIO CENTRAL — HORDAS (NOVO!)
// ============================================================================
function paintPracaVanguarda(ctx, w, h) {
  drawAbyssBackdrop2x(ctx, w, h, {
    skyTop: '#12081c',
    skyBot: '#2d1130',
    winA: '#ff3355',
    winB: '#a855f7',
    mistRgba: 'rgba(255,51,85,0.24)',
    seed: 707,
  });
  drawPlatformShadow(ctx, 16, 16, w - 32, h - 32, 6);

  // Plataforma de combate reforçada sob cerco da Vanguarda
  const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 200);
  g.addColorStop(0, '#2c263b');
  g.addColorStop(0.7, '#1f1c2e');
  g.addColorStop(1, '#141221');
  ctx.fillStyle = g;
  roundRectPath(ctx, 16, 16, w - 32, h - 32, 6);
  ctx.fill();
  addCanvasNoise(ctx, 16, 16, w - 32, h - 32, 777, 0.065, 2);

  // Marcação tática central da praça + fios de energia cruzando por baixo
  ctx.strokeStyle = 'rgba(255,51,85,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(w / 2, h / 2, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(168,85,247,0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(16, h / 2); ctx.lineTo(w - 16, h / 2);
  ctx.moveTo(w / 2, 16); ctx.lineTo(w / 2, h - 16);
  ctx.stroke();

  // Crateras de bombardeio da Vanguarda
  drawCrater2x(ctx, 134, 88, 14, 9);
  drawCrater2x(ctx, 256, 136, 16, 10);

  // 4 Barricadas metálicas da Vanguarda (alinhadas com obstacles)
  [[52, 56, 36, 12], [296, 56, 36, 12], [52, 152, 36, 12], [296, 152, 36, 12]].forEach(([bx, by, bw, bh]) => {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(bx + 2, by + 3, bw, bh);
    ctx.fillStyle = '#334155';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#ff3355';
    ctx.fillRect(bx + 2, by + 2, bw - 4, 2.5);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
  });

  // Borda metálica da praça
  ctx.strokeStyle = 'rgba(255,51,85,0.65)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, 16, 16, w - 32, h - 32, 6);
  ctx.stroke();
}

// ============================================================================
// 8. RAMPA VERTICAL DO PINÁCULO (NOVO!)
// ============================================================================
function paintRampaPinaculo(ctx, w, h) {
  drawAbyssBackdrop2x(ctx, w, h, {
    skyTop: '#130522',
    skyBot: '#290d3f',
    winA: '#e879f9',
    winB: '#ff3355',
    mistRgba: 'rgba(168,85,247,0.3)',
    seed: 808,
  });

  // Silhueta distante da Nave-Mãe crescendo no topo do horizonte
  ctx.fillStyle = '#1b092c';
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2 - 80, 34);
  ctx.lineTo(w / 2 + 80, 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,51,85,0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  drawPlatformShadow(ctx, 20, 16, w - 40, h - 32, 4);

  // Rampa / Escadaria ascendente metálica
  const rampG = ctx.createLinearGradient(0, h - 16, 0, 16);
  rampG.addColorStop(0, '#1e1b34');
  rampG.addColorStop(0.5, '#2b2247');
  rampG.addColorStop(1, '#3a2257');
  ctx.fillStyle = rampG;
  ctx.fillRect(20, 16, w - 40, h - 32);
  addCanvasNoise(ctx, 20, 16, w - 40, h - 32, 888, 0.055, 2);

  // Degraus horizontais dando forte sensação de subida vertical
  for (let y = 26; y < h - 20; y += 14) {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(24, y, w - 48, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(24, y + 2, w - 48, 2);
  }

  // Corredor central iluminado (setas de ascensão)
  ctx.strokeStyle = 'rgba(232,121,249,0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(150, 16, 84, h - 32);
  ctx.strokeStyle = 'rgba(92,225,230,0.45)';
  for (let cy = 48; cy <= 176; cy += 32) {
    ctx.beginPath();
    ctx.moveTo(176, cy + 8);
    ctx.lineTo(192, cy - 4);
    ctx.lineTo(208, cy + 8);
    ctx.stroke();
  }

  // 4 Pilares de energia laterais (alinhados com obstacles)
  [[46, 62, 18, 18], [320, 62, 18, 18], [46, 140, 18, 18], [320, 140, 18, 18]].forEach(([px, py, pw, ph]) => {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(px + 2, py + 3, pw, ph);
    ctx.fillStyle = '#2e1d47';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 5, py + 5, pw - 10, ph - 10);
  });

  // Borda lateral da rampa
  ctx.strokeStyle = 'rgba(168,85,247,0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 16, w - 40, h - 32);
}

// ============================================================================
// 9. PINÁCULO DAS TEIAS — FAROL DA PURGA
// ============================================================================
function paintPinaculoTeias(ctx, w, h, saved) {
  const skyG = ctx.createLinearGradient(0, 0, 0, h);
  skyG.addColorStop(0, saved ? '#0b1830' : '#12041f');
  skyG.addColorStop(0.5, saved ? '#172e4d' : '#260b3d');
  skyG.addColorStop(1, '#090614');
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, w, h);

  // Silhueta colossal da Nave-Mãe rasgando o topo (some se o universo foi salvo)
  if (!saved) {
    ctx.fillStyle = '#140822';
    ctx.beginPath();
    ctx.moveTo(w / 2, 1);
    ctx.lineTo(w / 2 - 102, 54);
    ctx.lineTo(w / 2 + 102, 54);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,51,85,0.72)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Núcleo vermelho da Nave-Mãe
    ctx.fillStyle = 'rgba(255,51,85,0.45)';
    ctx.beginPath(); ctx.ellipse(w / 2, 34, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Sombra da arena circular
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.beginPath(); ctx.ellipse(w / 2, h / 2 + 9, (w - 40) / 2, (h - 34) / 2, 0, 0, Math.PI * 2); ctx.fill();

  // Arena circular de pedra antiga gravada
  const arenaG = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, 170);
  arenaG.addColorStop(0, saved ? '#293754' : '#35224f');
  arenaG.addColorStop(0.65, saved ? '#1d273f' : '#241736');
  arenaG.addColorStop(1, '#140e21');
  ctx.fillStyle = arenaG;
  ctx.beginPath(); ctx.ellipse(w / 2, h / 2 + 4, (w - 40) / 2, (h - 34) / 2, 0, 0, Math.PI * 2); ctx.fill();

  // Passarela de entrada ao sul
  ctx.fillStyle = saved ? '#1d273f' : '#241736';
  ctx.fillRect(160, h - 30, 64, 30);

  // Círculos rúnicos concêntricos na pedra
  ctx.strokeStyle = saved ? 'rgba(251,191,36,0.45)' : 'rgba(168,85,247,0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(w / 2, h / 2 + 4, 118, 62, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(w / 2, h / 2 + 4, 72, 38, 0, 0, Math.PI * 2); ctx.stroke();

  // Borda da arena circular
  ctx.strokeStyle = saved ? '#fbbf24' : '#a855f7';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(w / 2, h / 2 + 4, (w - 40) / 2, (h - 34) / 2, 0, 0, Math.PI * 2); ctx.stroke();

  // 7 Fios gigantescos formando a COROA até o Farol da Purga (192, 58)
  const crownAnchors = [
    [12, 34], [12, 114], [48, h - 12],
    [w - 48, h - 12], [w - 12, 114], [w - 12, 34],
    [w / 2, h - 4],
  ];
  crownAnchors.forEach(([ax, ay], idx) => {
    const isSeventh = idx === 6;
    ctx.strokeStyle = isSeventh ? 'rgba(232,121,249,0.92)' : (saved ? 'rgba(251,191,36,0.58)' : 'rgba(92,225,230,0.48)');
    ctx.lineWidth = isSeventh ? 2.4 : 1.4;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(192, 58);
    ctx.stroke();
  });
}

// ============================================================================
// GATO SIAMÊS EM PIXEL ART 32-BIT (SUBSTITUI O RETÂNGULO DE 8x5)
// ============================================================================
function ensureSiameseCatTexture(scene) {
  const key = 'ep3c_siamese_cat';
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, 16, 16);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  const p = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // Sombra oval suave no chão
  p(3, 13, 10, 2, 'rgba(0,0,0,0.32)');
  // Cauda marrom-chocolate curvada
  p(12, 8, 2, 1, '#3b2416');
  p(13, 9, 2, 2, '#4e3120');
  p(12, 11, 2, 1, '#3b2416');
  // Corpo creme com sombreamento e contorno Sel-Out
  p(4, 8, 8, 5, '#594233');
  p(5, 9, 6, 3, '#efe2ca');
  p(5, 9, 4, 1, '#fbf3e4');
  p(8, 11, 3, 1, '#d9c5a3');
  // Patinhas marrom-chocolate
  p(5, 12, 2, 2, '#3b2416');
  p(9, 12, 2, 2, '#3b2416');
  // Cabeça creme + orelhas pontudas marrom-chocolate
  p(3, 3, 2, 2, '#3b2416');
  p(8, 3, 2, 2, '#3b2416');
  p(3, 4, 7, 5, '#594233');
  p(4, 5, 5, 3, '#efe2ca');
  p(4, 5, 3, 1, '#fbf3e4');
  // Máscara facial siamesa + olhinhos azul-celeste
  p(5, 6, 3, 2, '#4e3120');
  p(4, 6, 1, 1, '#38bdf8');
  p(7, 6, 1, 1, '#38bdf8');
  // Focinho rosado mínimo
  p(6, 7, 1, 1, '#f4a29e');

  tex.refresh();
  return key;
}

function addDynamicOverlays(scene, mapId, w, h) {
  const ep3c = scene.ep3c || {};
  const addObj = (obj, depth = 3) => {
    if (typeof depth === 'number' && obj.setDepth) obj.setDepth(depth);
    scene.mapGroup.add(obj);
    return obj;
  };

  if (mapId === 'ep3c_mirante_teias') {
    const holoPad = addObj(scene.add.circle(324, 86, 20, 0x38bdf8, 0.16), 2.5);
    scene.tweens.add({ targets: holoPad, scale: 1.18, alpha: 0.06, duration: 900, yoyo: true, repeat: -1 });
  } else if (mapId === 'ep3c_viaduto_suspenso') {
    [[24, 64], [w - 24, 150]].forEach(([sx, sy], i) => {
      const sp = addObj(scene.add.circle(sx, sy, 4, 0x38bdf8, 0.9), 5);
      scene.tweens.add({ targets: sp, alpha: 0.08, scale: 1.7, duration: 200, yoyo: true, repeat: -1, repeatDelay: 550 + i * 320 });
    });
  } else if (mapId === 'ep3c_fenda_refugio') {
    const warmGlow = addObj(scene.add.circle(192, 122, 42, PALETTE.ORANGE, 0.2), 2.5);
    const fireOuter = addObj(scene.add.circle(192, 122, 10, 0xf97316, 0.8), 3);
    const fireCore = addObj(scene.add.circle(192, 121, 5, PALETTE.BRIGHT_GOLD, 0.95), 3.2);
    scene.tweens.add({ targets: [warmGlow, fireOuter], scale: 1.16, alpha: 0.34, duration: 360, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: fireCore, scale: 0.82, y: 119, duration: 240, yoyo: true, repeat: -1 });

    const pillarsDone = (ep3c.pilarNorteDone ? 1 : 0) + (ep3c.pilarOesteDone ? 1 : 0) + (ep3c.pilarLesteDone ? 1 : 0);
    const portalReady = pillarsDone >= 3;
    const pRing = addObj(
      scene.add.ellipse(246, 66, 28, 36, portalReady ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET, portalReady ? 0.3 : 0.14)
        .setStrokeStyle(2, portalReady ? PALETTE.BRIGHT_GOLD : 0xa855f7, 0.9),
      3
    );
    scene.tweens.add({ targets: pRing, scale: 1.12, alpha: 0.45, duration: 640, yoyo: true, repeat: -1 });

    [
      { x: 192, y: 18, done: ep3c.pilarNorteDone, col: 0x38bdf8 },
      { x: 18, y: 112, done: ep3c.pilarOesteDone, col: PALETTE.NEON_VIOLET },
      { x: w - 18, y: 112, done: ep3c.pilarLesteDone, col: PALETTE.BRIGHT_GOLD },
    ].forEach((b) => {
      const col = b.done ? PALETTE.LIME : b.col;
      const beacon = addObj(scene.add.circle(b.x, b.y, 7, col, 0.35).setStrokeStyle(1.5, col, 0.95), 4);
      scene.tweens.add({ targets: beacon, scale: 1.3, alpha: 0.15, duration: 760, yoyo: true, repeat: -1 });
    });
  } else if (mapId === 'ep3c_pilar_norte') {
    const col = ep3c.pilarNorteDone ? PALETTE.LIME : 0x38bdf8;
    const pulse = addObj(scene.add.circle(192, 78, 22, col, 0.22).setStrokeStyle(2, col, 0.95), 3);
    const wave = addObj(scene.add.circle(192, 78, 12, col, 0).setStrokeStyle(1.5, col, 0.8), 3.2);
    scene.tweens.add({ targets: pulse, scale: 1.18, alpha: 0.35, duration: 760, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: wave, scale: 3.0, alpha: 0, duration: 1300, repeat: -1 });
  } else if (mapId === 'ep3c_pilar_oeste') {
    const holoBridgeGlow = addObj(scene.add.rectangle(w / 2, h / 2, w - 286, h - 54, 0x38bdf8, 0.12), 2.5);
    scene.tweens.add({ targets: holoBridgeGlow, alpha: 0.24, duration: 680, yoyo: true, repeat: -1 });
    const col = ep3c.pilarOesteDone ? PALETTE.LIME : PALETTE.NEON_VIOLET;
    const pGlow = addObj(scene.add.circle(192, 78, 26, col, 0.24).setStrokeStyle(2, col, 0.95), 3);
    scene.tweens.add({ targets: pGlow, scale: 1.22, alpha: 0.12, duration: 760, yoyo: true, repeat: -1 });
  } else if (mapId === 'ep3c_pilar_leste') {
    for (let p = 0; p < 8; p += 1) {
      const page = addObj(scene.add.rectangle(74 + p * 34, 62 + (p % 3) * 38, 5, 6, 0xf8fafc, 0.65), 4);
      scene.tweens.add({ targets: page, y: page.y - 12, angle: 18, alpha: 0.25, duration: 1500 + p * 140, yoyo: true, repeat: -1 });
    }
    const col = ep3c.pilarLesteDone ? PALETTE.LIME : PALETTE.BRIGHT_GOLD;
    const goldHalo = addObj(scene.add.circle(192, 78, 26, col, 0.22).setStrokeStyle(2, col, 0.95), 3);
    scene.tweens.add({ targets: goldHalo, scale: 1.2, alpha: 0.1, duration: 840, yoyo: true, repeat: -1 });
  } else if (mapId === 'ep3c_praca_vanguarda') {
    const sweep = addObj(scene.add.circle(w / 2, h / 2, 42, PALETTE.BRIGHT_RED, 0.08).setStrokeStyle(1.5, PALETTE.BRIGHT_RED, 0.5), 2.8);
    scene.tweens.add({ targets: sweep, scale: 1.35, alpha: 0.02, duration: 1100, repeat: -1 });
  } else if (mapId === 'ep3c_rampa_pinaculo') {
    [[55, 71], [329, 71], [55, 149], [329, 149]].forEach(([px, py], i) => {
      const orb = addObj(scene.add.circle(px, py, 6, 0x38bdf8, 0.45), 3.2);
      scene.tweens.add({ targets: orb, scale: 1.4, alpha: 0.15, duration: 600 + i * 90, yoyo: true, repeat: -1 });
    });
  } else if (mapId === 'ep3c_pinaculo_teias') {
    [[28, 64], [w - 28, 64], [34, 174], [w - 34, 174]].forEach(([rx, ry], i) => {
      const rock = addObj(scene.add.rectangle(rx, ry, 10, 8, 0x3b2a54, 0.95).setStrokeStyle(1, 0xa855f7, 0.8), 3);
      scene.tweens.add({ targets: rock, y: ry - 10, angle: i % 2 ? 12 : -12, duration: 1400 + i * 240, yoyo: true, repeat: -1 });
    });
    const saved = Boolean(ep3c.cena14_21FinalDone);
    const outer = addObj(
      scene.add.circle(192, 58, 36, saved ? PALETTE.LIME : PALETTE.NEON_VIOLET, 0.24)
        .setStrokeStyle(2.5, saved ? PALETTE.BRIGHT_GOLD : PALETTE.BRIGHT_RED, 0.95),
      3.5
    );
    const mid = addObj(
      scene.add.circle(192, 58, 20, saved ? 0x38bdf8 : PALETTE.BRIGHT_RED, 0.22)
        .setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95),
      3.6
    );
    const core = addObj(scene.add.circle(192, 58, 8, 0xffffff, 0.9), 3.7);
    scene.tweens.add({ targets: outer, scale: 1.18, alpha: 0.14, duration: 640, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: mid, scale: 0.84, duration: 480, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: core, alpha: 0.45, duration: 300, yoyo: true, repeat: -1 });
  }
}

export const Ep3CanionRenderer = {
  ensureSiameseCatTexture,

  renderCanionMap(scene, mapId, w, h) {
    const ep3c = scene.ep3c || {};
    const artKey = `bg_${mapId}`;
    let finalTexKey = artKey;

    if (!scene.textures.exists(artKey)) {
      const stateTag =
        mapId === 'ep3c_pilar_norte' ? (ep3c.pilarNorteDone ? 'ok' : 'dark')
        : mapId === 'ep3c_pilar_oeste' ? (ep3c.pilarOesteDone ? 'ok' : 'dark')
        : mapId === 'ep3c_pilar_leste' ? (ep3c.pilarLesteDone ? 'ok' : 'dark')
        : mapId === 'ep3c_pinaculo_teias' ? (ep3c.cena14_21FinalDone ? 'saved' : 'boss')
        : 'base';

      finalTexKey = `ep3c_hd_${mapId}_${stateTag}`;
      if (!scene.textures.exists(finalTexKey)) {
        const tex = scene.textures.createCanvas(finalTexKey, w * SCALE, h * SCALE);
        const ctx = tex.getContext();
        ctx.save();
        ctx.scale(SCALE, SCALE);

        switch (mapId) {
          case 'ep3c_mirante_teias':
            paintMiranteTeias(ctx, w, h);
            break;
          case 'ep3c_viaduto_suspenso':
            paintViadutoSuspenso(ctx, w, h);
            break;
          case 'ep3c_fenda_refugio':
            paintFendaRefugio(ctx, w, h);
            break;
          case 'ep3c_pilar_norte':
            paintPilarNorte(ctx, w, h, Boolean(ep3c.pilarNorteDone));
            break;
          case 'ep3c_pilar_oeste':
            paintPilarOeste(ctx, w, h, Boolean(ep3c.pilarOesteDone));
            break;
          case 'ep3c_pilar_leste':
            paintPilarLeste(ctx, w, h, Boolean(ep3c.pilarLesteDone));
            break;
          case 'ep3c_praca_vanguarda':
            paintPracaVanguarda(ctx, w, h);
            break;
          case 'ep3c_rampa_pinaculo':
            paintRampaPinaculo(ctx, w, h);
            break;
          case 'ep3c_pinaculo_teias':
            paintPinaculoTeias(ctx, w, h, Boolean(ep3c.cena14_21FinalDone));
            break;
          default:
            paintMiranteTeias(ctx, w, h);
            break;
        }

        ctx.restore();
        tex.refresh();
        tex.setFilter?.(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    const bg = scene.add.image(0, 0, finalTexKey)
      .setOrigin(0, 0)
      .setDisplaySize(w, h)
      .setDepth(1);
    scene.mapGroup.add(bg);

    addDynamicOverlays(scene, mapId, w, h);

    // Partículas luminosas sutis subindo do abismo das teias
    const pColA = mapId === 'ep3c_fenda_refugio' ? PALETTE.ORANGE : mapId === 'ep3c_pilar_leste' ? PALETTE.BRIGHT_GOLD : 0x38bdf8;
    const pColB = mapId === 'ep3c_pinaculo_teias' || mapId === 'ep3c_praca_vanguarda' ? PALETTE.BRIGHT_RED : PALETTE.NEON_VIOLET;
    for (let i = 0; i < 14; i += 1) {
      const dot = scene.add.rectangle(
        Phaser.Math.Between(8, GAME_WIDTH - 8),
        Phaser.Math.Between(26, GAME_HEIGHT - 8),
        2, 2,
        i % 2 === 0 ? pColA : pColB,
        0.5
      ).setScrollFactor(0).setDepth(9200);
      dot._vx = Phaser.Math.FloatBetween(-6, 6);
      dot._vy = Phaser.Math.FloatBetween(-22, -8);
      scene.particles.push(dot);
    }
  },
};
