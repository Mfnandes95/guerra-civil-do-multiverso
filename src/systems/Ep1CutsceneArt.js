/**
 * Ep1CutsceneArt: Gerador procedural 2x supersampled de alta riqueza visual para todas as
 * ilustrações cinematográficas de tela cheia do Episódio 1 (Cenas 02, 19, 20, 21, 22 e 23).
 * Estética 16/32-bit pintada com iluminação volumétrica, profundidade atmosférica e zero JPGs.
 */

import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import {
  hash,
  shade,
  rect,
  circle,
  ellipse,
  roundBox,
  makeCanvas,
  finishCanvas,
  drawVoidCrack,
} from './SescArtKit.js';

export const CUTSCENE_ART_KEYS = Object.freeze({
  ESTACIONAMENTO: 'ep1_cut_estacionamento',
  PRACA_CAOS: 'ep1_cut_praca_caos',
  CADERNO_APAGADO: 'ep1_cut_caderno_apagado',
  ARQUITETO_WIRE: 'ep1_cut_arquiteto_wire',
  LIPE_VORTEX: 'ep1_cut_lipe_vortex',
  BECO_BOLETO: 'ep1_cut_beco_boleto',
  LAJE_VAZIO: 'ep1_cut_laje_vazio',
});

function addVignette(ctx, W, H, strength = 0.42, tint = '10,8,18') {
  const vg = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.68);
  vg.addColorStop(0, `rgba(${tint},0)`);
  vg.addColorStop(1, `rgba(${tint},${strength})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

// ===========================================================================
// CENA 02 — ESTACIONAMENTO DO SESC (ÔNIBUS AZUL + CADERNO COM COROA DE 6 PONTAS)
// ===========================================================================
function paintEstacionamento(ctx, W, H) {
  // 1) Céu alaranjado-púrpura de fim de tarde em Acrelândia
  const sky = ctx.createLinearGradient(0, 0, 0, 114);
  sky.addColorStop(0, '#1e2447');
  sky.addColorStop(0.32, '#693452');
  sky.addColorStop(0.65, '#d15a3a');
  sky.addColorStop(0.88, '#f29a42');
  sky.addColorStop(1, '#ffe094');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 116);

  // Sol baixo + raios volumétricos diagonais
  const sunX = 342;
  const sunY = 62;
  const sunG = ctx.createRadialGradient(sunX, sunY, 5, sunX, sunY, 76);
  sunG.addColorStop(0, 'rgba(255,252,224,0.98)');
  sunG.addColorStop(0.3, 'rgba(255,204,110,0.52)');
  sunG.addColorStop(1, 'rgba(255,130,60,0)');
  ctx.fillStyle = sunG;
  ctx.fillRect(250, 0, 176, 128);
  circle(ctx, sunX, sunY, 14, '#fff9d6');

  // Raios de sol cruzando o céu
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  [[290, 0, 48], [210, 0, 36]].forEach(([rx, ry, rw]) => {
    const rg = ctx.createLinearGradient(rx, ry, rx - 90, 140);
    rg.addColorStop(0, 'rgba(255,220,150,0.16)');
    rg.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(rx, ry); ctx.lineTo(rx + rw, ry); ctx.lineTo(rx - 70, 140); ctx.lineTo(rx - 70 - rw, 140);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();

  // Nuvens em camadas com borda iluminada pelo sol
  [[74, 30, 46, 9], [198, 22, 62, 10], [308, 38, 42, 8], [132, 46, 34, 6]].forEach(([nx, ny, rx, ry]) => {
    ellipse(ctx, nx, ny + 2, rx, ry, 'rgba(110,48,68,0.45)');
    ellipse(ctx, nx - 4, ny, rx * 0.9, ry * 0.85, 'rgba(248,166,104,0.55)');
    ellipse(ctx, nx + 6, ny - 1.5, rx * 0.65, ry * 0.55, 'rgba(255,234,184,0.68)');
  });

  // Postes e fios elétricos no horizonte
  ctx.strokeStyle = 'rgba(34,24,42,0.55)';
  ctx.lineWidth = 0.7;
  [124, 246, 378].forEach((px) => {
    rect(ctx, px, 50, 2.5, 58, '#281e34');
    rect(ctx, px - 6, 54, 14, 1.8, '#281e34');
  });
  ctx.beginPath();
  ctx.moveTo(0, 58); ctx.quadraticCurveTo(62, 66, 124, 55);
  ctx.quadraticCurveTo(185, 65, 246, 55);
  ctx.quadraticCurveTo(312, 65, 378, 55);
  ctx.lineTo(W, 59);
  ctx.stroke();

  // Silhueta arquitetônica do Sesc + Ipês ao fundo
  rect(ctx, 0, 82, W, 28, '#292036');
  rect(ctx, 14, 66, 94, 42, '#352942');
  rect(ctx, 166, 56, 144, 52, '#3c2e48');
  rect(ctx, 166, 56, 144, 3, '#6b4860'); // topo pegando luz quente
  // Letreiro SESC na fachada distante
  ctx.fillStyle = 'rgba(255,220,160,0.65)';
  ctx.font = 'bold 6px monospace';
  ctx.fillText('SESC', 274, 66);
  for (let wx = 178; wx < 296; wx += 18) {
    rect(ctx, wx, 70, 11, 9, 'rgba(255,212,126,0.48)');
    rect(ctx, wx, 84, 11, 9, 'rgba(255,196,100,0.32)');
  }
  for (let i = 0; i < 10; i += 1) {
    const tx = 116 + i * 34;
    const isIpe = i === 3 || i === 8;
    circle(ctx, tx, 92 + (i % 2) * 5, 15 + (i % 3) * 4, isIpe ? '#5a3d28' : '#221a2c');
    if (isIpe) circle(ctx, tx + 3, 89, 10, 'rgba(246,196,76,0.38)');
  }

  // 2) Calçada, meio-fio e asfalto do estacionamento
  rect(ctx, 0, 106, W, 13, '#9a8e7c');
  for (let gx = 0; gx < W; gx += 26) rect(ctx, gx, 106, 0.8, 13, 'rgba(50,42,34,0.35)');
  rect(ctx, 0, 118, W, 5, '#695f52'); // meio-fio
  rect(ctx, 0, 118, W, 1.3, '#cfc3ae');
  const asf = ctx.createLinearGradient(0, 123, 0, H);
  asf.addColorStop(0, '#2e2d3a');
  asf.addColorStop(1, '#1c1b24');
  ctx.fillStyle = asf;
  ctx.fillRect(0, 123, W, H - 123);
  // Reflexo quente suave do pôr do sol no asfalto (radial, sem borda dura)
  const roadGlow = ctx.createRadialGradient(340, 134, 8, 340, 146, 136);
  roadGlow.addColorStop(0, 'rgba(242,154,66,0.16)');
  roadGlow.addColorStop(1, 'rgba(242,154,66,0)');
  ctx.fillStyle = roadGlow;
  ctx.fillRect(190, 123, 236, 90);
  // Grão do asfalto
  for (let i = 0; i < 95; i += 1) {
    rect(ctx, hash(1, i, 1) * W, 124 + hash(1, i, 2) * (H - 125), 1.8, 1, 'rgba(255,255,255,0.06)');
  }
  // Faixas amarelas gastas
  ctx.fillStyle = 'rgba(246, 198, 72, 0.58)';
  ctx.beginPath(); ctx.moveTo(42, 174); ctx.lineTo(64, 124); ctx.lineTo(70, 124); ctx.lineTo(50, 174); ctx.fill();
  ctx.beginPath(); ctx.moveTo(154, 174); ctx.lineTo(170, 124); ctx.lineTo(176, 124); ctx.lineTo(162, 174); ctx.fill();

  // 3) Ônibus escolar azul desbotado saindo à esquerda (com detalhes 16/32-bit)
  const bx = 10;
  const by = 48;
  ellipse(ctx, bx + 86, by + 79, 92, 11, 'rgba(8,6,14,0.62)');
  // Fumaça do escapamento
  [[bx + 172, by + 66, 8, 0.3], [bx + 186, by + 62, 12, 0.24], [bx + 202, by + 56, 14, 0.16]].forEach(([fx, fy, fr, fa]) => {
    circle(ctx, fx, fy, fr, `rgba(215,208,225,${fa})`);
  });
  // Carroceria
  roundBox(ctx, bx, by, 168, 68, 6, '#325276');
  roundBox(ctx, bx + 2, by + 1.5, 164, 11, 4, '#5680ad'); // teto iluminado
  rect(ctx, bx + 24, by - 3, 28, 3.5, '#6b8eb5'); // alçapão do teto
  rect(ctx, bx, by + 39, 168, 7.5, '#e6ecf2'); // faixa branca
  rect(ctx, bx, by + 46.5, 168, 3, '#d97706'); // friso laranja
  rect(ctx, bx, by + 52, 168, 12, '#274261'); // saia inferior sombreada
  rect(ctx, bx - 2, by + 62, 172, 6, '#1a2433'); // para-choque
  rect(ctx, bx - 2, by + 62, 172, 1.2, '#475569');
  // Divisão da porta de embarque
  ctx.strokeStyle = 'rgba(15,23,42,0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 132, by + 13, 24, 48);
  // Janelas com reflexo alaranjado
  for (let i = 0; i < 4; i += 1) {
    const jx = bx + 10 + i * 31;
    roundBox(ctx, jx, by + 14, 27, 21, 2, '#162230');
    const jg = ctx.createLinearGradient(0, by + 15, 0, by + 34);
    jg.addColorStop(0, '#9bd6f2');
    jg.addColorStop(0.5, '#4f7ea6');
    jg.addColorStop(1, '#ed9d58');
    ctx.fillStyle = jg;
    ctx.fillRect(jx + 1.5, by + 15.5, 24, 18);
    // Divisória de vidro de correr
    rect(ctx, jx + 13, by + 15, 1.2, 19, '#1e2f42');
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(jx + 3, by + 33); ctx.lineTo(jx + 10, by + 16); ctx.lineTo(jx + 14, by + 16); ctx.lineTo(jx + 7, by + 33);
    ctx.fill();
  }
  // Lanterna de freio acesa + reflexo vermelho no asfalto
  rect(ctx, bx + 160, by + 48, 7, 10, '#ef4444');
  rect(ctx, bx + 161, by + 50, 4, 3, '#fecaca');
  circle(ctx, bx + 166, by + 53, 12, 'rgba(239,68,68,0.28)');
  ellipse(ctx, bx + 174, by + 76, 18, 5, 'rgba(239,68,68,0.16)');
  // Rodas + caixa de roda
  [bx + 36, bx + 128].forEach((wx) => {
    circle(ctx, wx, by + 66, 15.5, '#0f131a');
    circle(ctx, wx, by + 67, 13, '#181d26');
    circle(ctx, wx, by + 67, 7.8, '#708094');
    circle(ctx, wx, by + 67, 3.4, '#cbd5e1');
  });

  // 4) Close-in do Caderno Espiral Preto + Caneta do Lima no meio-fio (à direita)
  const cx = W * 0.72;
  const cy = 114;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.07);
  roundBox(ctx, -66, -38, 134, 86, 4, 'rgba(0,0,0,0.52)');
  roundBox(ctx, -68, -42, 134, 84, 4, '#141520');
  // Páginas com sombra na dobra central
  rect(ctx, -62, -37, 58, 74, '#eee6d1');
  rect(ctx, 2, -37, 58, 74, '#f8f2e2');
  const foldG = ctx.createLinearGradient(-12, 0, 12, 0);
  foldG.addColorStop(0, 'rgba(40,32,20,0)');
  foldG.addColorStop(0.5, 'rgba(40,32,20,0.22)');
  foldG.addColorStop(1, 'rgba(40,32,20,0)');
  ctx.fillStyle = foldG;
  ctx.fillRect(-12, -37, 24, 74);
  // Pautas azuis e margem vermelha
  ctx.strokeStyle = 'rgba(90,145,210,0.28)';
  ctx.lineWidth = 0.6;
  for (let ly = -28; ly < 34; ly += 6) {
    ctx.beginPath(); ctx.moveTo(-60, ly); ctx.lineTo(-5, ly); ctx.moveTo(4, ly); ctx.lineTo(58, ly); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220,90,90,0.28)';
  ctx.beginPath(); ctx.moveTo(-50, -37); ctx.lineTo(-50, 37); ctx.stroke();
  // Espiral metálico
  for (let sy = -33; sy <= 31; sy += 6.5) {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, sy, 3.2, Math.PI * 0.2, Math.PI * 1.8); ctx.stroke();
  }
  // Anotações a grafite à esquerda
  ctx.strokeStyle = 'rgba(40,42,58,0.52)';
  ctx.lineWidth = 0.9;
  [-24, -18, -12, -4, 8, 14, 20].forEach((ly, i) => {
    ctx.beginPath(); ctx.moveTo(-46, ly); ctx.lineTo(-14 - (i % 3) * 8, ly); ctx.stroke();
  });

  // COROA DE 6 PONTAS desenhada a grafite + hachura + brilho ciano no vão da 7ª ponta!
  ctx.strokeStyle = '#181a2b';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(8, 17);
  ctx.lineTo(12, -13);
  ctx.lineTo(18, 2);
  ctx.lineTo(24, -17);
  ctx.lineTo(30, 2);
  ctx.lineTo(36, -14);
  ctx.lineTo(41, 17);
  ctx.closePath();
  ctx.stroke();
  // Pedrinhas/detalhes na base da coroa
  [14, 24, 34].forEach((px) => circle(ctx, px, 12, 1.5, '#334155'));
  // Halo + arco elétrico ciano no vão da 7ª ponta!
  const gapG = ctx.createRadialGradient(49, 0, 1, 49, 0, 19);
  gapG.addColorStop(0, 'rgba(92,225,230,0.95)');
  gapG.addColorStop(0.5, 'rgba(56,189,248,0.42)');
  gapG.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = gapG;
  ctx.fillRect(32, -20, 34, 40);
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(45, 14); ctx.lineTo(49, 3); ctx.lineTo(46, -4); ctx.lineTo(52, -15);
  ctx.stroke();
  ctx.restore();

  // Caneta metálica ciano caída ao lado do caderno
  ctx.save();
  ctx.translate(cx - 76, cy + 36);
  ctx.rotate(0.32);
  roundBox(ctx, -18, -2, 36, 4.5, 2, '#94a3b8');
  rect(ctx, 8, -2, 10, 4.5, '#0ea5e9');
  rect(ctx, -20, -1, 3, 2.5, '#1e293b');
  ctx.restore();

  addVignette(ctx, W, H, 0.34, '24,14,30');
}

// ===========================================================================
// CENA 19 — PRAÇA DO CAOS EM ACRELÂNDIA (FUMAÇA VOLUMÉTRICA, RUÍNAS, SESC SUMIU)
// ===========================================================================
function paintPracaCaos(ctx, W, H) {
  const sky = ctx.createLinearGradient(0, 0, 0, 126);
  sky.addColorStop(0, '#0c0814');
  sky.addColorStop(0.42, '#2d1222');
  sky.addColorStop(0.78, '#8a2c1c');
  sky.addColorStop(1, '#f07834');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 128);

  // Clarão de incêndio no vazio central onde ficava o Sesc
  const fireG = ctx.createRadialGradient(W / 2, 124, 8, W / 2, 118, 140);
  fireG.addColorStop(0, 'rgba(255,180,84,0.68)');
  fireG.addColorStop(0.45, 'rgba(220,76,34,0.34)');
  fireG.addColorStop(1, 'rgba(220,76,34,0)');
  ctx.fillStyle = fireG;
  ctx.fillRect(40, 20, W - 80, 112);

  // Colunas de fumaça escura com borda iluminada por baixo
  [[136, 86, 48], [212, 66, 68], [288, 84, 52], [174, 96, 36], [250, 94, 38]].forEach(([sx, sy, sr]) => {
    const sg = ctx.createRadialGradient(sx, sy - 6, 4, sx, sy, sr);
    sg.addColorStop(0, 'rgba(16,12,20,0.88)');
    sg.addColorStop(0.75, 'rgba(34,20,28,0.52)');
    sg.addColorStop(1, 'rgba(34,20,28,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  });

  // Silhuetas de prédios destruídos nas laterais + poste torto quebrado
  rect(ctx, 4, 68, 38, 58, '#13101b');
  rect(ctx, 46, 84, 30, 42, '#1a1524');
  rect(ctx, W - 82, 76, 34, 50, '#1a1524');
  rect(ctx, W - 44, 62, 40, 64, '#13101b');
  // Vergalhões saindo das ruínas
  ctx.strokeStyle = '#2d2438';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(42, 70); ctx.lineTo(54, 62);
  ctx.moveTo(W - 44, 66); ctx.lineTo(W - 56, 56);
  ctx.stroke();

  // Poste inclinado à esquerda
  ctx.save();
  ctx.translate(88, 124);
  ctx.rotate(0.24);
  rect(ctx, -2, -52, 3.5, 52, '#242030');
  rect(ctx, -2, -52, 16, 2.5, '#242030');
  circle(ctx, 13, -49, 4, 'rgba(255,214,130,0.55)');
  ctx.restore();

  // Asfalto rachado da Praça do Caos
  const ground = ctx.createLinearGradient(0, 122, 0, H);
  ground.addColorStop(0, '#29222d');
  ground.addColorStop(1, '#14121a');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 122, W, H - 122);

  // Reflexo alaranjado no chão + placa "SESC" tombada nos escombros
  const fg = ctx.createLinearGradient(0, 122, 0, 152);
  fg.addColorStop(0, 'rgba(245,130,56,0.28)');
  fg.addColorStop(1, 'rgba(245,130,56,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 122, W, 30);

  // Placa tombada no primeiro plano direito
  ctx.save();
  ctx.translate(W - 64, 152);
  ctx.rotate(-0.22);
  rect(ctx, -20, -6, 40, 11, '#78716c');
  ctx.fillStyle = '#292524';
  ctx.font = 'bold 7px monospace';
  ctx.fillText('SESC', -12, 2);
  ctx.restore();

  drawVoidCrack(ctx, 36, 144, 116, 0.14, 301, false);
  drawVoidCrack(ctx, 240, 136, 134, 0.2, 302, false);
  drawVoidCrack(ctx, 134, 162, 98, -0.1, 303, true);
  addVignette(ctx, W, H, 0.44, '10,6,14');
}

// ===========================================================================
// CENA 19B — CLOSE NO CADERNO: 7 VULTOS NA ESTRADA VERMELHA (3º APAGADO!)
// ===========================================================================
function paintCadernoApagado(ctx, W, H) {
  rect(ctx, 0, 0, W, H, 'rgba(8,6,12,0.78)');
  const cx = W / 2;
  const pw = 248;
  const ph = 142;
  const px = cx - pw / 2;
  const py = 18;

  // Sombra + capa preta + folha creme com textura e espiral à esquerda
  roundBox(ctx, px - 6, py + 3, pw + 14, ph + 10, 4, 'rgba(0,0,0,0.62)');
  roundBox(ctx, px - 8, py - 4, pw + 14, ph + 8, 4, '#161520');
  rect(ctx, px, py, pw, ph, '#f0e7d0');
  // Espiral lateral esquerda
  for (let sy = py + 8; sy < py + ph - 6; sy += 9) {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(px - 2, sy, 3.6, Math.PI * 0.4, Math.PI * 1.6); ctx.stroke();
  }

  // Área da ilustração aquarelada/grafite
  const ix = px + 10;
  const iy = py + 8;
  const iw = pw - 20;
  const ih = ph - 16;

  // Céu em chamas
  const g = ctx.createLinearGradient(0, iy, 0, iy + 54);
  g.addColorStop(0, '#5c1212');
  g.addColorStop(0.5, '#cc4422');
  g.addColorStop(0.85, '#f2993a');
  g.addColorStop(1, '#fde68a');
  ctx.fillStyle = g;
  ctx.fillRect(ix, iy, iw, 56);

  // Sol no horizonte + nuvens de fumaça
  circle(ctx, cx, iy + 52, 18, '#fef3c7');
  ellipse(ctx, cx - 54, iy + 24, 36, 8, 'rgba(80,18,18,0.45)');
  ellipse(ctx, cx + 52, iy + 20, 42, 9, 'rgba(80,18,18,0.45)');

  // Margens da estrada de terra vermelha (BR-364)
  rect(ctx, ix, iy + 54, iw, ih - 54, '#523422');
  ctx.fillStyle = '#a83a22';
  ctx.beginPath();
  ctx.moveTo(cx - 12, iy + 54);
  ctx.lineTo(cx + 12, iy + 54);
  ctx.lineTo(ix + iw - 18, iy + ih);
  ctx.lineTo(ix + 18, iy + ih);
  ctx.closePath();
  ctx.fill();
  // Trilhos de poeira na estrada
  ctx.strokeStyle = 'rgba(245,190,130,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 4, iy + 56); ctx.lineTo(ix + 54, iy + ih);
  ctx.moveTo(cx + 4, iy + 56); ctx.lineTo(ix + iw - 54, iy + ih);
  ctx.stroke();

  // 7 silhuetas distintas andando — a 3ª da esquerda (índice 2) violentamente apagada!
  for (let i = 0; i < 7; i += 1) {
    const sx = cx - 82 + i * 27;
    const sy = iy + 94 + (i % 2) * 3;
    if (i === 2) {
      // Marca de borracha rasgando o papel + rasura furiosa em grafite e vermelho
      ellipse(ctx, sx, sy - 6, 15, 26, 'rgba(246,238,218,0.95)');
      ellipse(ctx, sx, sy - 4, 11, 20, 'rgba(220,210,190,0.85)');
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      for (let k = 0; k < 10; k += 1) {
        ctx.beginPath();
        ctx.moveTo(sx - 12 + (k % 3) * 3, sy - 25 + k * 4.4);
        ctx.lineTo(sx + 12 - (k % 2) * 3, sy - 19 + k * 4.1);
        ctx.stroke();
      }
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx - 12, sy - 27); ctx.lineTo(sx + 12, sy + 14);
      ctx.moveTo(sx + 12, sy - 27); ctx.lineTo(sx - 12, sy + 14);
      ctx.stroke();
    } else {
      ellipse(ctx, sx, sy + 13, 8, 2.6, 'rgba(0,0,0,0.38)');
      const w = i === 1 ? 12 : 9; // Jason (índice 1) mais largo!
      roundBox(ctx, sx - w / 2, sy - 10, w, 22, 3, '#171722');
      circle(ctx, sx, sy - 15, 4.6, '#171722');
      // Contorno quente de contraluz do pôr do sol
      ctx.strokeStyle = 'rgba(253,224,138,0.38)';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(sx, sy - 15, 4.8, -Math.PI * 0.9, -Math.PI * 0.1); ctx.stroke();
    }
  }

  ctx.strokeStyle = '#2a2634';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(ix, iy, iw, ih);
}

// ===========================================================================
// CENA 20 — ARQUITETO WIREFRAME 3D VERDE + TELEMETRIA & HOLOGRAMA DO SESC
// ===========================================================================
function paintArquitetoWire(ctx, W, H) {
  rect(ctx, 0, 0, W, H, '#020805');
  const cx = W / 2;
  const horizon = 94;

  // Brilho verde no horizonte
  const hg = ctx.createRadialGradient(cx, horizon, 8, cx, horizon, 140);
  hg.addColorStop(0, 'rgba(34,197,94,0.34)');
  hg.addColorStop(1, 'rgba(34,197,94,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, H);

  // Grade perspectiva 3D
  ctx.strokeStyle = 'rgba(34, 197, 94, 0.36)';
  ctx.lineWidth = 0.8;
  for (let x = -W; x <= W * 2; x += 34) {
    ctx.beginPath();
    ctx.moveTo(cx, horizon); ctx.lineTo(x, H);
    ctx.moveTo(cx, horizon); ctx.lineTo(x, 0);
    ctx.stroke();
  }
  for (let i = 1; i <= 7; i += 1) {
    const dy = i * i * 2.8;
    ctx.beginPath();
    ctx.moveTo(0, horizon + dy); ctx.lineTo(W, horizon + dy);
    ctx.moveTo(0, horizon - dy); ctx.lineTo(W, horizon - dy);
    ctx.stroke();
  }

  // Anéis de mira holográficos
  ctx.strokeStyle = 'rgba(74,222,128,0.45)';
  ctx.setLineDash([8, 5]);
  ctx.beginPath(); ctx.arc(cx, 82, 62, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);

  // Holograma 3D wireframe do campus Sesc
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 1.2;
  const drawWireBox = (x, y, w, h, d) => {
    ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(74,222,128,0.5)';
    ctx.strokeRect(x + d, y - d, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + d, y - d);
    ctx.moveTo(x + w, y); ctx.lineTo(x + w + d, y - d);
    ctx.moveTo(x + w, y + h); ctx.lineTo(x + w + d, y + h - d);
    ctx.stroke();
    ctx.strokeStyle = '#4ade80';
  };
  drawWireBox(cx - 70, 54, 42, 34, 8);
  drawWireBox(cx - 22, 46, 58, 42, 10);
  drawWireBox(cx + 42, 58, 32, 30, 8);

  // Telemetria lateral (HUD do Arquiteto)
  ctx.fillStyle = 'rgba(74,222,128,0.78)';
  ctx.font = 'bold 6px monospace';
  ctx.fillText('SETOR: ACRELANDIA-01', 16, 34);
  ctx.fillText('ANOMALIA: CODINOME DZ', 16, 44);
  ctx.fillText('STATUS: SESC PURGADO', 16, 54);
  ctx.fillText('7A PONTA: AUSENTE', W - 102, 34);
  ctx.fillText('SINCRONIA: 99.4%', W - 102, 44);

  // Scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  addVignette(ctx, W, H, 0.45, '0,16,8');
}

// ===========================================================================
// CENA 21 — LIPE, O MAGO (VÓRTICE ARCANO + FRASCO COM TERRA VERMELHA)
// ===========================================================================
function paintLipeVortex(ctx, W, H) {
  rect(ctx, 0, 0, W, H, '#090312');
  const cx = W / 2;
  const cy = 88;

  const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 134);
  g.addColorStop(0, 'rgba(216,180,254,0.62)');
  g.addColorStop(0.35, 'rgba(126,34,206,0.58)');
  g.addColorStop(0.7, 'rgba(59,7,100,0.42)');
  g.addColorStop(1, 'rgba(9,3,18,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Espirais arcanas + anéis rúnicos
  [34, 54, 76, 98].forEach((r, idx) => {
    ctx.strokeStyle = idx % 2 ? 'rgba(240,171,252,0.68)' : 'rgba(168,85,247,0.42)';
    ctx.lineWidth = idx === 1 ? 1.5 : 0.9;
    ctx.setLineDash(idx % 2 ? [7, 4] : [2, 6]);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  });
  // Poeira arcana
  for (let i = 0; i < 40; i += 1) {
    const a = hash(21, i, 1) * Math.PI * 2;
    const d = 22 + hash(21, i, 2) * 105;
    circle(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.72, 0.9 + hash(21, i, 3), i % 3 ? '#e9d5ff' : '#f472b6');
  }

  // Frasco detalhado com terra vermelha do Sesc
  const fx = cx + 44;
  const fy = 66;
  const fg = ctx.createRadialGradient(fx + 10, fy + 22, 2, fx + 10, fy + 22, 30);
  fg.addColorStop(0, 'rgba(239,68,68,0.58)');
  fg.addColorStop(1, 'rgba(239,68,68,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(fx - 20, fy - 8, 60, 60);

  roundBox(ctx, fx + 5, fy - 4, 10, 7, 1.5, '#a16207'); // rolha
  rect(ctx, fx + 4, fy + 2, 12, 3, '#d97706'); // cordão dourado
  roundBox(ctx, fx, fy + 5, 20, 30, 4, 'rgba(226,232,240,0.24)');
  roundBox(ctx, fx + 2, fy + 15, 16, 18, 3, '#b91c1c');
  rect(ctx, fx + 3, fy + 15, 14, 3, '#ef4444');
  // Grãos brilhantes na terra
  circle(ctx, fx + 7, fy + 22, 1.2, '#fca5a5');
  circle(ctx, fx + 13, fy + 26, 1, '#fef08a');
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(fx + 0.5, fy + 5.5, 19, 29);
  rect(ctx, fx + 3, fy + 8, 2.2, 20, 'rgba(255,255,255,0.42)');
  addVignette(ctx, W, H, 0.4, '8,2,16');
}

// ===========================================================================
// CENA 22 — BECO CHUVOSO: BOLETO COM A 7ª PONTA DA COROA (NEON ROXO)
// ===========================================================================
function paintBecoBoleto(ctx, W, H) {
  const sky = ctx.createLinearGradient(0, 0, 0, 124);
  sky.addColorStop(0, '#050812');
  sky.addColorStop(1, '#18213b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 126);

  // Clarão de poste distante na saída do beco
  const fogG = ctx.createRadialGradient(W / 2, 92, 4, W / 2, 92, 82);
  fogG.addColorStop(0, 'rgba(148,163,184,0.22)');
  fogG.addColorStop(1, 'rgba(148,163,184,0)');
  ctx.fillStyle = fogG;
  ctx.fillRect(W / 2 - 90, 20, 180, 110);

  // Paredes de tijolo molhado nas laterais
  const drawWall = (wx) => {
    rect(ctx, wx, 10, 98, 126, '#151a2b');
    for (let row = 0; row < 26; row += 1) {
      const y = 12 + row * 5;
      rect(ctx, wx, y, 98, 0.7, 'rgba(0,0,0,0.4)');
      for (let bx = (row % 2) * 8; bx < 98; bx += 16) {
        rect(ctx, wx + bx, y, 0.6, 5, 'rgba(0,0,0,0.28)');
      }
    }
    // Brilho úmido vertical
    rect(ctx, wx + (wx === 0 ? 92 : 2), 10, 4, 126, 'rgba(148,163,184,0.14)');
  };
  drawWall(0);
  drawWall(W - 98);

  // Caçamba metálica e caixotes nas sombras
  rect(ctx, 18, 94, 54, 34, '#1e293b');
  rect(ctx, 16, 91, 58, 5, '#334155');
  rect(ctx, W - 76, 102, 28, 24, '#29201b');

  // Asfalto molhado + reflexo espelhado do neon roxo da 7ª Ponta
  const asf = ctx.createLinearGradient(0, 124, 0, H);
  asf.addColorStop(0, '#121420');
  asf.addColorStop(1, '#08090f');
  ctx.fillStyle = asf;
  ctx.fillRect(0, 124, W, H - 124);

  const refl = ctx.createRadialGradient(W / 2 + 42, 142, 4, W / 2 + 42, 142, 84);
  refl.addColorStop(0, 'rgba(216,180,254,0.62)');
  refl.addColorStop(0.5, 'rgba(147,51,234,0.28)');
  refl.addColorStop(1, 'rgba(147,51,234,0)');
  ctx.fillStyle = refl;
  ctx.fillRect(W / 2 - 50, 124, 184, 54);
  // Ondulações da chuva na poça
  ctx.strokeStyle = 'rgba(232,121,249,0.45)';
  ctx.lineWidth = 0.8;
  ellipse(ctx, W / 2 + 42, 144, 54, 8, 'rgba(168,85,247,0.25)');
  ctx.beginPath(); ctx.ellipse(W / 2 + 42, 144, 34, 5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(W / 2 + 16, 148, 12, 2.5, 0, 0, Math.PI * 2); ctx.stroke();

  addVignette(ctx, W, H, 0.48, '4,6,14');
}

// ===========================================================================
// CENA 23 — 3º DEGRAU DA PRAÇA CENTRAL FLUTUANDO NO VAZIO CÓSMICO
// ===========================================================================
function paintLajeVazio(ctx, W, H) {
  rect(ctx, 0, 0, W, H, '#04040a');

  // Nebulosa cósmica azul-violeta distante
  const neb = ctx.createRadialGradient(W * 0.45, H * 0.42, 12, W * 0.5, H * 0.48, 175);
  neb.addColorStop(0, 'rgba(56,189,248,0.16)');
  neb.addColorStop(0.5, 'rgba(109,40,217,0.12)');
  neb.addColorStop(1, 'rgba(4,4,10,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, W, H);

  // Estrelas em camadas
  for (let i = 0; i < 85; i += 1) {
    const r = 0.5 + hash(23, i, 3) * 1.1;
    circle(ctx, hash(23, i, 1) * W, hash(23, i, 2) * H, r, `rgba(219,238,255,${0.25 + hash(23, i, 4) * 0.7})`);
  }

  // Fragmento de 3 degraus da Escadaria / Praça Central flutuando no vazio!
  const cx = W / 2;
  const ly = 86;
  // Base rochosa quebrada embaixo
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(cx - 76, ly + 14);
  ctx.lineTo(cx + 72, ly + 14);
  ctx.lineTo(cx + 58, ly + 36);
  ctx.lineTo(cx + 8, ly + 44);
  ctx.lineTo(cx - 42, ly + 38);
  ctx.lineTo(cx - 68, ly + 28);
  ctx.closePath();
  ctx.fill();
  // 3 Degraus escalonados (3º Degrau do roteiro!)
  rect(ctx, cx - 76, ly + 8, 148, 8, '#64748b');
  rect(ctx, cx - 76, ly + 8, 148, 2, '#94a3b8');
  rect(ctx, cx - 64, ly + 2, 124, 7, '#7c8ea3');
  rect(ctx, cx - 64, ly + 2, 124, 1.8, '#cbd5e1');
  rect(ctx, cx - 52, ly - 4, 100, 6.5, '#94a3b8');
  rect(ctx, cx - 52, ly - 4, 100, 1.6, '#e2e8f0');

  // Pedrinhas orbitando a laje + vergalhões tortos
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx + 70, ly + 16); ctx.lineTo(cx + 86, ly + 19);
  ctx.moveTo(cx - 72, ly + 18); ctx.lineTo(cx - 88, ly + 23);
  ctx.stroke();
  [[-92, 6, 4], [94, -2, 5], [-66, 46, 3.5], [58, 44, 4.5], [104, 24, 3]].forEach(([dx, dy, s]) => {
    rect(ctx, cx + dx, ly + dy, s, s * 0.7, '#64748b');
  });

  addVignette(ctx, W, H, 0.4, '2,2,8');
}

// ===========================================================================
// API Pública
// ===========================================================================
export const Ep1CutsceneArt = {
  ensure(scene, key) {
    if (scene.textures.exists(key)) return key;
    const { tex, ctx } = makeCanvas(scene, key, GAME_WIDTH, GAME_HEIGHT);
    switch (key) {
      case CUTSCENE_ART_KEYS.ESTACIONAMENTO:
        paintEstacionamento(ctx, GAME_WIDTH, GAME_HEIGHT);
        break;
      case CUTSCENE_ART_KEYS.PRACA_CAOS:
        paintPracaCaos(ctx, GAME_WIDTH, GAME_HEIGHT);
        break;
      case CUTSCENE_ART_KEYS.CADERNO_APAGADO:
        paintCadernoApagado(ctx, GAME_WIDTH, GAME_HEIGHT);
        break;
      case CUTSCENE_ART_KEYS.ARQUITETO_WIRE:
        paintArquitetoWire(ctx, GAME_WIDTH, GAME_HEIGHT);
        break;
      case CUTSCENE_ART_KEYS.LIPE_VORTEX:
        paintLipeVortex(ctx, GAME_WIDTH, GAME_HEIGHT);
        break;
      case CUTSCENE_ART_KEYS.BECO_BOLETO:
        paintBecoBoleto(ctx, GAME_WIDTH, GAME_HEIGHT);
        break;
      case CUTSCENE_ART_KEYS.LAJE_VAZIO:
        paintLajeVazio(ctx, GAME_WIDTH, GAME_HEIGHT);
        break;
      default:
        break;
    }
    finishCanvas(tex);
    return key;
  },
};
