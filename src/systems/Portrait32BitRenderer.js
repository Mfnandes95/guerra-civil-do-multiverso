/**
 * Portrait32BitRenderer: Gerador procedural de retratos 32 bits (64x64 px cada — 16 retratos
 * = 1024x64) inspirado em Suikoden II e Breath of Fire IV:
 *
 *  - Fundo pictórico com gradiente, halo radial e luz de recorte (rim light).
 *  - Sombreamento volumétrico em 3+ tons (luz de cima/esquerda, sombra sob queixo e cabelo).
 *  - Contorno colorido seletivo (Sel-Out) por material (pele, escamas, cabelo, tecido).
 *  - Olhos expressivos 32-bit com íris, pupila e duplo brilho especular.
 *  - Frame 0 (Marcelo Lima / Dz): Dragão 32 bits com chifres curvos cor de osso, crista ciano,
 *    mandíbula em V, asas dobradas e moletom roxo listrado — 100% fiel ao sprite do mapa!
 */

export const PORTRAIT_SIZE = 64;

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

function selOut(hex, f = 0.38) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * f * 0.92, g * f * 0.88, Math.min(255, b * f * 1.08 + 5));
}

function fillRound(ctx, x, y, w, h, r, fill, stroke = null, lw = 1.5) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawPortraitBg(ctx, ox, bgTop, bgBot, accent) {
  const g = ctx.createLinearGradient(ox, 0, ox, 64);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(ox, 0, 64, 64);

  // Halo radial suave atrás da cabeça
  const rg = ctx.createRadialGradient(ox + 32, 26, 4, ox + 32, 28, 30);
  rg.addColorStop(0, `${accent}44`);
  rg.addColorStop(1, `${accent}00`);
  ctx.fillStyle = rg;
  ctx.fillRect(ox, 0, 64, 64);

  // Feixe diagonal sutil 32-bit
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.moveTo(ox + 6, 0); ctx.lineTo(ox + 26, 0); ctx.lineTo(ox + 56, 64); ctx.lineTo(ox + 36, 64);
  ctx.closePath();
  ctx.fill();
}

function drawDragonLimaPortrait(ctx, ox) {
  const scaleHi = '#c2cfe6';
  const scaleBase = '#8894ab';
  const scaleShade = '#5b667d';
  const scaleOut = selOut(scaleBase, 0.38);

  // Asas dracônicas dobradas atrás dos ombros
  const drawWing = (sign) => {
    ctx.beginPath();
    ctx.moveTo(ox + 32 + sign * 12, 46);
    ctx.lineTo(ox + 32 + sign * 26, 30);
    ctx.lineTo(ox + 32 + sign * 29, 44);
    ctx.lineTo(ox + 32 + sign * 22, 48);
    ctx.lineTo(ox + 32 + sign * 18, 56);
    ctx.closePath();
    ctx.fillStyle = '#581c87';
    ctx.fill();
    ctx.strokeStyle = '#66738c';
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  drawWing(-1);
  drawWing(1);

  // Ombros / Moletom roxo-magenta listrado
  fillRound(ctx, ox + 10, 44, 44, 22, 10, '#9333ea', selOut('#9333ea', 0.4), 1.8);
  ctx.fillStyle = '#d946ef';
  ctx.fillRect(ox + 13, 49, 38, 4);
  ctx.fillRect(ox + 12, 57, 40, 4);
  ctx.fillStyle = '#581c87';
  ctx.fillRect(ox + 12, 53, 40, 3);
  // Gola clara + brilho
  fillRound(ctx, ox + 22, 43, 20, 6, 3, '#e0f2fe', selOut('#9333ea', 0.45), 1.2);

  // Pescoço + sombra sob a mandíbula
  ctx.fillStyle = scaleShade;
  ctx.fillRect(ox + 26, 38, 12, 8);

  // Chifres dracônicos curvos cor de osso (imponentes e orgânicos!)
  const drawHorn = (sign) => {
    ctx.beginPath();
    ctx.moveTo(ox + 32 + sign * 8, 17);
    ctx.quadraticCurveTo(ox + 32 + sign * 18, 12, ox + 32 + sign * 21, 5);
    ctx.quadraticCurveTo(ox + 32 + sign * 22, 13, ox + 32 + sign * 12, 22);
    ctx.closePath();
    const hg = ctx.createLinearGradient(ox + 32, 5, ox + 32 + sign * 20, 20);
    hg.addColorStop(0, '#fff7e6');
    hg.addColorStop(0.55, '#e2c9a0');
    hg.addColorStop(1, '#8c7252');
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.strokeStyle = selOut('#8c7252', 0.45);
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };
  drawHorn(-1);
  drawHorn(1);

  // Barbatanas/espinhos laterais nas bochechas
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    ctx.moveTo(ox + 32 + s * 14, 26);
    ctx.lineTo(ox + 32 + s * 20, 29);
    ctx.lineTo(ox + 32 + s * 13, 34);
    ctx.closePath();
    ctx.fillStyle = s < 0 ? scaleHi : scaleShade;
    ctx.fill();
    ctx.strokeStyle = scaleOut;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  // Cabeça dracônica em formato de escudo/V (mandíbula afilada — zero cara de porco!)
  ctx.beginPath();
  ctx.moveTo(ox + 18, 16);
  ctx.quadraticCurveTo(ox + 32, 10, ox + 46, 16);
  ctx.lineTo(ox + 47, 29);
  ctx.quadraticCurveTo(ox + 44, 39, ox + 32, 43);
  ctx.quadraticCurveTo(ox + 20, 39, ox + 17, 29);
  ctx.closePath();
  const faceG = ctx.createLinearGradient(ox + 16, 12, ox + 48, 43);
  faceG.addColorStop(0, scaleHi);
  faceG.addColorStop(0.52, scaleBase);
  faceG.addColorStop(1, scaleShade);
  ctx.fillStyle = faceG;
  ctx.fill();
  ctx.strokeStyle = scaleOut;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Queixo/papo mais claro
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(ox + 24, 36);
  ctx.lineTo(ox + 40, 36);
  ctx.quadraticCurveTo(ox + 32, 42, ox + 24, 36);
  ctx.fill();

  // Crista ciano no centro da testa
  ctx.fillStyle = '#5ce1e6';
  ctx.beginPath();
  ctx.moveTo(ox + 32, 10); ctx.lineTo(ox + 35, 18); ctx.lineTo(ox + 32, 22); ctx.lineTo(ox + 29, 18);
  ctx.closePath();
  ctx.fill();

  // Sobrancelhas dracônicas marcadas + Olhos ciano luminosos 32-bit
  [-1, 1].forEach((s) => {
    const ex = ox + 32 + s * 7.5;
    // Sobrancelha inclinada heroica
    ctx.strokeStyle = scaleOut;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ex - s * 4, 24.5);
    ctx.lineTo(ex + s * 4.5, 22);
    ctx.stroke();
    // Olho
    fillRound(ctx, ex - 3.5, 25, 7, 5.5, 2, '#0f172a');
    fillRound(ctx, ex - 2.5, 25.8, 5, 4, 1.5, '#38bdf8');
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(ex - 1.5, 28, 3, 1.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ex - 2.2, 26, 2, 2);
  });

  // Sorriso confiante + presinhas brancas sutis
  ctx.strokeStyle = scaleOut;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(ox + 25, 35.5);
  ctx.quadraticCurveTo(ox + 32, 38, ox + 39, 35.5);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ox + 26.5, 36, 1.8, 2);
  ctx.fillRect(ox + 35.5, 36, 1.8, 2);
}

function drawVigiaPortrait(ctx, ox) {
  // Fios do tempo prateados
  ctx.strokeStyle = 'rgba(180,230,255,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ox + 4, 10); ctx.lineTo(ox + 60, 50);
  ctx.moveTo(ox + 60, 12); ctx.lineTo(ox + 4, 52);
  ctx.stroke();

  // Manto encapuzado
  fillRound(ctx, ox + 10, 10, 44, 54, 16, '#1e3266', '#0c1530', 2);
  fillRound(ctx, ox + 15, 14, 34, 42, 12, '#2b478f');
  fillRound(ctx, ox + 18, 19, 28, 24, 10, '#070a17');

  // Olho cósmico radiante
  const eg = ctx.createRadialGradient(ox + 32, 31, 2, ox + 32, 31, 14);
  eg.addColorStop(0, 'rgba(255,255,255,0.95)');
  eg.addColorStop(0.45, 'rgba(92,225,230,0.75)');
  eg.addColorStop(1, 'rgba(92,225,230,0)');
  ctx.fillStyle = eg;
  ctx.fillRect(ox + 16, 16, 32, 30);

  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(ox + 32, 31, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(ox + 32, 31, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ox + 31, 30, 1.8, 0, Math.PI * 2); ctx.fill();
}

function drawArquitetoPortrait(ctx, ox) {
  ctx.strokeStyle = 'rgba(34,197,94,0.28)';
  ctx.lineWidth = 0.8;
  for (let i = 8; i < 64; i += 10) {
    ctx.beginPath(); ctx.moveTo(ox + i, 0); ctx.lineTo(ox + i, 64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, i); ctx.lineTo(ox + 64, i); ctx.stroke();
  }
  fillRound(ctx, ox + 12, 10, 40, 54, 6, '#1f0a36', '#c084fc', 1.8);
  fillRound(ctx, ox + 18, 18, 28, 24, 4, '#07020d', '#7e22ce', 1.2);
  // Olhos carmesim
  ctx.fillStyle = '#ff4d6d';
  ctx.fillRect(ox + 22, 27, 6, 3.5);
  ctx.fillRect(ox + 36, 27, 6, 3.5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ox + 23, 27.5, 2, 1.5);
  ctx.fillRect(ox + 37, 27.5, 2, 1.5);
}

function drawFragmentoPortrait(ctx, ox) {
  fillRound(ctx, ox + 12, 14, 40, 44, 6, '#475569', '#1e293b', 2);
  ctx.fillStyle = '#334155';
  ctx.fillRect(ox + 16, 22, 32, 28);
  // Núcleo roxo rachado
  const fg = ctx.createRadialGradient(ox + 32, 34, 2, ox + 32, 34, 15);
  fg.addColorStop(0, '#ffffff');
  fg.addColorStop(0.45, '#c084fc');
  fg.addColorStop(1, 'rgba(139,44,245,0)');
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.arc(ox + 32, 34, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ff4d6d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ox + 16, 18); ctx.lineTo(ox + 32, 34); ctx.lineTo(ox + 48, 22);
  ctx.moveTo(ox + 32, 34); ctx.lineTo(ox + 26, 54);
  ctx.stroke();
}

function drawSistemaPortrait(ctx, ox) {
  ctx.save();
  ctx.translate(ox + 32, 32);
  ctx.rotate(Math.PI / 4);
  fillRound(ctx, -16, -16, 32, 32, 4, '#0ea5e9', '#e0f2fe', 2);
  fillRound(ctx, -9, -9, 18, 18, 2, '#f6e05e');
  ctx.restore();
}

function drawHumanPortrait(ctx, ox, opts) {
  const skinOut = selOut(opts.skin, 0.42);
  const hairOut = selOut(opts.hair, 0.35);
  const shirtOut = selOut(opts.shirt, 0.4);

  // Cabelo longo atrás dos ombros
  if (opts.longHair) {
    fillRound(ctx, ox + 12, 16, 40, 46, 14, opts.hair, hairOut, 1.8);
  }

  // Capa / capuz amarelo (Boleto)
  if (opts.raincoatHood) {
    fillRound(ctx, ox + 10, 8, 44, 56, 16, '#eab308', selOut('#ca8a04', 0.45), 1.8);
  }

  // Ombros / roupa volumétrica
  fillRound(ctx, ox + 10, 44, 44, 22, 10, opts.shirt, shirtOut, 1.8);
  if (opts.shirtShade) {
    ctx.fillStyle = opts.shirtShade;
    ctx.fillRect(ox + 34, 46, 18, 18);
  }
  if (opts.collar) {
    fillRound(ctx, ox + 22, 43, 20, 7, 3, opts.collar, shirtOut, 1.2);
  }
  if (opts.cross) {
    ctx.fillStyle = '#ffe14d';
    ctx.fillRect(ox + 30, 48, 4, 12);
    ctx.fillRect(ox + 26, 51, 12, 4);
  }

  // Pescoço + sombra projetada do queixo
  ctx.fillStyle = opts.skinShade;
  ctx.fillRect(ox + 26, 38, 12, 8);

  // Rosto arredondado com 3 tons (luz cima-esq -> base -> sombra)
  ctx.beginPath();
  ctx.moveTo(ox + 18, 17);
  ctx.quadraticCurveTo(ox + 32, 12, ox + 46, 17);
  ctx.lineTo(ox + 46, 30);
  ctx.quadraticCurveTo(ox + 44, 41, ox + 32, 43);
  ctx.quadraticCurveTo(ox + 20, 41, ox + 18, 30);
  ctx.closePath();
  const fg = ctx.createLinearGradient(ox + 18, 14, ox + 46, 42);
  fg.addColorStop(0, opts.skinHi || opts.skin);
  fg.addColorStop(0.55, opts.skin);
  fg.addColorStop(1, opts.skinShade);
  ctx.fillStyle = fg;
  ctx.fill();
  ctx.strokeStyle = skinOut;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Cabelo topo + mechas + brilho especular
  ctx.beginPath();
  ctx.moveTo(ox + 16, 24);
  ctx.quadraticCurveTo(ox + 15, 9, ox + 32, 9);
  ctx.quadraticCurveTo(ox + 49, 9, ox + 48, 24);
  ctx.lineTo(ox + 44, 21);
  ctx.lineTo(ox + 38, 24);
  ctx.lineTo(ox + 31, 19);
  ctx.lineTo(ox + 24, 23);
  ctx.closePath();
  ctx.fillStyle = opts.hair;
  ctx.fill();
  ctx.strokeStyle = hairOut;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Faixa de brilho no cabelo
  ctx.fillStyle = opts.hairHi || opts.hair;
  ctx.fillRect(ox + 21, 13, 18, 3.5);

  if (opts.spiky) {
    ctx.fillStyle = opts.hair;
    [[20, 6], [32, 4], [43, 6]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(ox + sx - 4, sy + 7); ctx.lineTo(ox + sx, sy); ctx.lineTo(ox + sx + 4, sy + 7);
      ctx.fill();
    });
  }
  if (opts.headband) {
    ctx.fillStyle = opts.headband;
    ctx.fillRect(ox + 17, 16, 30, 4);
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(ox + 20, 16.5, 18, 1.5);
  }
  if (opts.headphones) {
    ctx.strokeStyle = '#5ce1e6';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(ox + 32, 23, 17, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    fillRound(ctx, ox + 12, 24, 6, 11, 2, '#5ce1e6', '#0e7490', 1.4);
    fillRound(ctx, ox + 46, 24, 6, 11, 2, '#5ce1e6', '#0e7490', 1.4);
  }

  // Sobrancelhas & Olhos expressivos 32-bit
  [-1, 1].forEach((s) => {
    const ex = ox + 32 + s * 6.5;
    ctx.fillStyle = hairOut;
    ctx.fillRect(ex - 3.5, 23, 7, 1.8);
    // Esclera + íris + pupila + brilho
    fillRound(ctx, ex - 3.5, 25.5, 7, 5.5, 2, '#ffffff');
    fillRound(ctx, ex - 2, 26, 4.5, 4.5, 1.5, opts.eyeColor || '#2563eb');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ex - 1, 27, 2.5, 2.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ex - 2.2, 26.2, 1.8, 1.8);
  });

  // Óculos
  if (opts.glasses) {
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(ox + 21, 24.5, 9, 7);
    ctx.strokeRect(ox + 34, 24.5, 9, 7);
    ctx.beginPath(); ctx.moveTo(ox + 30, 27.5); ctx.lineTo(ox + 34, 27.5); ctx.stroke();
  }

  // Barba
  if (opts.beard) {
    ctx.fillStyle = opts.beard;
    ctx.beginPath();
    ctx.moveTo(ox + 20, 34); ctx.lineTo(ox + 44, 34);
    ctx.quadraticCurveTo(ox + 32, 45, ox + 20, 34);
    ctx.fill();
  }

  // Nariz sutil & boca
  ctx.fillStyle = opts.skinShade;
  ctx.fillRect(ox + 31, 32, 2, 2);
  ctx.strokeStyle = '#7c3f34';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (opts.smile) {
    ctx.moveTo(ox + 26, 36); ctx.quadraticCurveTo(ox + 32, 39.5, ox + 38, 36);
  } else {
    ctx.moveTo(ox + 28, 37); ctx.lineTo(ox + 36, 37);
  }
  ctx.stroke();

  // Coroa neon de 6 pontas flutuando sobre Medeiros
  if (opts.neonCrown) {
    ctx.strokeStyle = '#5ce1e6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox + 20, 9); ctx.lineTo(ox + 22, 3); ctx.lineTo(ox + 27, 7);
    ctx.lineTo(ox + 32, 2); ctx.lineTo(ox + 37, 7); ctx.lineTo(ox + 42, 3); ctx.lineTo(ox + 44, 9);
    ctx.closePath();
    ctx.stroke();
  }
}

export const Portrait32BitRenderer = {
  generate(scene, key = 'portraits_ep1') {
    const count = 16;
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const canvasTex = scene.textures.createCanvas(key, count * PORTRAIT_SIZE, PORTRAIT_SIZE);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = true;

    const specs = [
      [0, '#2b1b52', '#100a24', '#5ce1e6', { kind: 'lima_dragon' }],
      [1, '#7a2812', '#2e0d05', '#f5a623', { skin: '#e6ae84', skinHi: '#f7c9a6', skinShade: '#bd7f55', hair: '#211714', hairHi: '#4a352e', shirt: '#e05626', shirtShade: '#9c3211', collar: '#2b2422', eyeColor: '#b83b14', spiky: true, headband: '#ffbe3b', glasses: true, smile: true }],
      [2, '#145935', '#0b2919', '#4fd688', { skin: '#f2c199', skinHi: '#ffdcbe', skinShade: '#cc936a', hair: '#4f311d', hairHi: '#7d5235', shirt: '#25a85e', shirtShade: '#156e3b', collar: '#f0f7ff', eyeColor: '#1d9e58', smile: true }],
      [3, '#2d1c4d', '#140c26', '#67e8f9', { skin: '#f2c7a8', skinHi: '#ffe2cc', skinShade: '#c99674', hair: '#2e1a36', hairHi: '#5e3b70', shirt: '#4c2c69', shirtShade: '#2e1842', collar: '#5ce1e6', eyeColor: '#38bdf8', longHair: true, headphones: true }],
      [4, '#1d3c73', '#0e1d3b', '#ffe14d', { skin: '#e0ad86', skinHi: '#f5c9a4', skinShade: '#b58059', hair: '#2c1e16', hairHi: '#523a2c', shirt: '#eef2f7', shirtShade: '#cbd5e1', collar: '#ffe14d', eyeColor: '#2563eb', cross: true }],
      [5, '#19355c', '#0b192e', '#63b3ed', { skin: '#f2c4a0', skinHi: '#ffe0c4', skinShade: '#c9946d', hair: '#1d1c26', hairHi: '#424054', shirt: '#285296', shirtShade: '#173466', collar: '#e2e8f0', eyeColor: '#3b82f6', glasses: true }],
      [6, '#381954', '#160824', '#c084fc', { skin: '#ebd0bd', skinHi: '#fce6d7', skinShade: '#bd9d88', hair: '#1d102b', hairHi: '#4f2c73', shirt: '#4c1d73', shirtShade: '#2b0e45', collar: '#c084fc', eyeColor: '#a855f7', spiky: true }],
      [7, '#12224d', '#060c1f', '#dbeeff', { kind: 'vigia' }],
      [8, '#1b082e', '#080212', '#c084fc', { kind: 'arquiteto' }],
      [9, '#3b1524', '#16080f', '#ff4d6d', { kind: 'fragmento' }],
      [10, '#102a43', '#071421', '#5ce1e6', { kind: 'sistema' }],
      [11, '#1e3a5f', '#0d1b2e', '#93c5fd', { skin: '#f2c199', skinHi: '#ffdcbe', skinShade: '#c98f65', hair: '#3b2417', hairHi: '#6b442d', shirt: '#4a88d4', shirtShade: '#2c5894', collar: '#ffffff', eyeColor: '#1e3a5f', smile: true }],
      [12, '#3b1066', '#160529', '#e879f9', { skin: '#e0ad86', skinHi: '#f5c9a4', skinShade: '#b58059', hair: '#2a1a3d', hairHi: '#5b3a80', shirt: '#4c1d73', shirtShade: '#2e104d', collar: '#f6e05e', eyeColor: '#c084fc', beard: '#2a1a3d' }],
      [13, '#523c10', '#241a06', '#facc15', { skin: '#d99e73', skinHi: '#f0bb93', skinShade: '#a86e46', hair: '#3b2c22', hairHi: '#664e3d', shirt: '#ca8a04', shirtShade: '#854d0e', collar: '#fef08a', eyeColor: '#451a03', raincoatHood: true, beard: '#3b2c22', smile: true }],
      [14, '#243d32', '#101f18', '#86efac', { skin: '#f2c9b0', skinHi: '#ffe4d4', skinShade: '#c4967a', hair: '#6b6560', hairHi: '#9e9791', shirt: '#3f6b54', shirtShade: '#244232', collar: '#f7f3e4', eyeColor: '#2d3748', longHair: true, glasses: true }],
      [15, '#1d3047', '#0a1421', '#5ce1e6', { skin: '#edd0bc', skinHi: '#ffe8d6', skinShade: '#bf9b82', hair: '#1e2433', hairHi: '#434f6b', shirt: '#f1f5f9', shirtShade: '#cbd5e1', collar: '#38bdf8', eyeColor: '#0284c7', neonCrown: true }],
    ];

    specs.forEach(([idx, bgTop, bgBot, accent, opts]) => {
      const ox = idx * PORTRAIT_SIZE;
      drawPortraitBg(ctx, ox, bgTop, bgBot, accent);
      if (opts.kind === 'lima_dragon') drawDragonLimaPortrait(ctx, ox);
      else if (opts.kind === 'vigia') drawVigiaPortrait(ctx, ox);
      else if (opts.kind === 'arquiteto') drawArquitetoPortrait(ctx, ox);
      else if (opts.kind === 'fragmento') drawFragmentoPortrait(ctx, ox);
      else if (opts.kind === 'sistema') drawSistemaPortrait(ctx, ox);
      else drawHumanPortrait(ctx, ox, opts);
      // Borda inferior de rim-light
      ctx.fillStyle = accent;
      ctx.fillRect(ox + 2, 62, 60, 2);
    });

    canvasTex.refresh();
    for (let i = 0; i < count; i += 1) {
      canvasTex.add(i, 0, i * PORTRAIT_SIZE, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
    }
    if (typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
      canvasTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
  },
};
