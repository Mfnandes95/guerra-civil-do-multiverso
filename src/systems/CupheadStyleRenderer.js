/**
 * CupheadStyleRenderer.js — Motor Estético "Cuphead Anos 60" (Technicolor / Rubber Hose / 35mm).
 * Gera sprites caricatos com contorno marrom-escuro (#1c120c), olhos pie-cut e luvas brancas,
 * cenários pintados em paleta vintage 1960, película 35mm (grain + riscos + vinheta + flicker),
 * transições Iris Wipe, Title Cards Art Déco, Spinning Newspaper, diálogo vintage e Jazz em vinil.
 */

import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { GamepadSystem } from './GamepadSystem.js';

export const CUP_PALETTE = {
  INK: '#1c120c',
  INK_HEX: 0x1c120c,
  CREAM: '#f7ebd2',
  CREAM_HEX: 0xf7ebd2,
  PAPER: '#ead8b1',
  PAPER_HEX: 0xead8b1,
  GOLD: '#d99b26',
  GOLD_HEX: 0xd99b26,
  RED_VELVET: '#a62626',
  RED_VELVET_HEX: 0xa62626,
  PINK_PARRY: '#ff52a8',
  PINK_PARRY_HEX: 0xff52a8,
  TEAL: '#2a7b88',
  TEAL_HEX: 0x2a7b88,
  OLIVE: '#58783e',
  MUSTARD: '#e3a832',
  SEPIA: '#6b472a',
  MANOPLA_CYAN: '#5ce1e6',
};

// =============================================================================
// HELPERS DE DESENHO RUBBER HOSE (CANVAS 2D)
// =============================================================================
function drawPieEye(ctx, x, y, rx, ry, lookDir = 1) {
  ctx.save();
  ctx.fillStyle = '#fffdf5';
  ctx.strokeStyle = CUP_PALETTE.INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pupila pie-cut clássica (estilo anos 30–60)
  const px = x + lookDir * (rx * 0.25);
  ctx.fillStyle = CUP_PALETTE.INK;
  ctx.beginPath();
  ctx.moveTo(px, y);
  ctx.arc(px, y, Math.min(rx, ry) * 0.58, 0.35, Math.PI * 1.85);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGlove(ctx, x, y, r = 4.2) {
  ctx.save();
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = CUP_PALETTE.INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Três risquinhos clássicos da luva cartoon
  ctx.beginPath();
  ctx.moveTo(x - 1.5, y - 1);
  ctx.lineTo(x - 1.5, y + 1.5);
  ctx.moveTo(x + 0.5, y - 1.2);
  ctx.lineTo(x + 0.5, y + 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawShoe(ctx, x, y, w = 8, h = 4.5, color = '#4a2b18') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = CUP_PALETTE.INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.6, h * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Brilho cartoon no sapato
  ctx.fillStyle = 'rgba(255,250,235,0.45)';
  ctx.beginPath();
  ctx.ellipse(x + 1.5, y - 1, 2, 1, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function makeCanvasTexture(scene, key, w, h, drawFn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, w, h);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawFn(ctx, w, h);
  tex.refresh();
}

// =============================================================================
// GERADOR DE SPRITES DOS PERSONAGENS (ESTILO CUPHEAD ANOS 60)
// =============================================================================
export function ensureCupheadSprites(scene) {
  // 1. ACE CASUAL (Jaqueta 1960 + luvas brancas + sorriso confiante)
  makeCanvasTexture(scene, 'cup_ace_casual', 48, 56, (ctx) => {
    // Sombra no chão
    ctx.fillStyle = 'rgba(28,18,12,0.28)';
    ctx.beginPath();
    ctx.ellipse(24, 52, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pernas rubber hose
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 38);
    ctx.quadraticCurveTo(18, 44, 19, 49);
    ctx.moveTo(28, 38);
    ctx.quadraticCurveTo(30, 44, 29, 49);
    ctx.stroke();
    drawShoe(ctx, 18, 50, 9, 5, '#59321b');
    drawShoe(ctx, 30, 50, 9, 5, '#59321b');

    // Jaqueta anos 60 (azul petróleo + gola creme)
    ctx.fillStyle = '#2c5d73';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(14, 25, 20, 15, 5);
    ctx.fill();
    ctx.stroke();
    // Camisa creme por baixo
    ctx.fillStyle = '#f7ebd2';
    ctx.fillRect(21, 26, 6, 12);
    ctx.strokeRect(21, 26, 6, 12);

    // Braços rubber hose + luvas brancas
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(14, 28);
    ctx.quadraticCurveTo(8, 33, 10, 37);
    ctx.moveTo(34, 28);
    ctx.quadraticCurveTo(40, 33, 38, 37);
    ctx.stroke();
    drawGlove(ctx, 10, 37, 4);
    drawGlove(ctx, 38, 37, 4);

    // Cabeça expressiva
    ctx.fillStyle = '#f3cfa4';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(24, 17, 11, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Topete anos 60 estilo rockabilly
    ctx.fillStyle = '#2b1b12';
    ctx.beginPath();
    ctx.moveTo(13, 15);
    ctx.quadraticCurveTo(13, 4, 25, 5);
    ctx.quadraticCurveTo(36, 5, 36, 14);
    ctx.quadraticCurveTo(28, 9, 13, 15);
    ctx.fill();
    ctx.stroke();

    // Olhos pie-cut e sorriso maroto
    drawPieEye(ctx, 20.5, 16, 3.2, 4.2, 1);
    drawPieEye(ctx, 27.5, 16, 3.2, 4.2, 1);
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(24, 20.5, 4.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
  });

  // 2. ACE COM MANOPLA (Anomalia ciano-neon quebrando a estética vintage!)
  makeCanvasTexture(scene, 'cup_ace_manopla', 48, 56, (ctx) => {
    const base = scene.textures.get('cup_ace_casual').getSourceImage();
    ctx.drawImage(base, 0, 0);
    // Brilho ciano-neon multiversal na mão direita!
    ctx.save();
    ctx.fillStyle = 'rgba(92, 225, 230, 0.45)';
    ctx.beginPath();
    ctx.arc(38, 37, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5ce1e6';
    ctx.strokeStyle = '#0f2d38';
    ctx.lineWidth = 1.6;
    ctx.fillRect(34, 33, 8, 8);
    ctx.strokeRect(34, 33, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(36, 35, 3, 3);
    ctx.restore();
  });

  // 3. ACE VIGILANTE ANÔNIMO (Sobretudo escuro, chapéu fedora, cachecol vermelho-vinho)
  makeCanvasTexture(scene, 'cup_ace_vigilante', 48, 56, (ctx) => {
    ctx.fillStyle = 'rgba(28,18,12,0.34)';
    ctx.beginPath();
    ctx.ellipse(24, 52, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawShoe(ctx, 18, 50, 9, 5, '#1f1916');
    drawShoe(ctx, 30, 50, 9, 5, '#1f1916');

    // Sobretudo noir
    ctx.fillStyle = '#2d2a32';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(34, 24);
    ctx.lineTo(37, 46);
    ctx.lineTo(11, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Braços e luvas brancas
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(14, 28);
    ctx.quadraticCurveTo(7, 34, 9, 38);
    ctx.moveTo(34, 28);
    ctx.quadraticCurveTo(41, 34, 39, 38);
    ctx.stroke();
    drawGlove(ctx, 9, 38, 4);
    drawGlove(ctx, 39, 38, 4);

    // Cabeça sombreada + olhos intensos
    ctx.fillStyle = '#e5bd91';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(24, 17, 10.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawPieEye(ctx, 20.5, 16, 3, 3.5, 1);
    drawPieEye(ctx, 27.5, 16, 3, 3.5, 1);

    // Cachecol pesado cobrindo metade do rosto
    ctx.fillStyle = '#8f2424';
    ctx.beginPath();
    ctx.roundRect(13, 19, 22, 8, 4);
    ctx.fill();
    ctx.stroke();
    // Ponta do cachecol voando
    ctx.beginPath();
    ctx.moveTo(33, 22);
    ctx.quadraticCurveTo(42, 23, 44, 29);
    ctx.lineTo(37, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chapéu Fedora clássico
    ctx.fillStyle = '#242029';
    ctx.beginPath();
    ctx.ellipse(24, 11.5, 16, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(15, 11);
    ctx.lineTo(18, 3);
    ctx.lineTo(30, 3);
    ctx.lineTo(33, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Faixa dourada no fedora
    ctx.fillStyle = CUP_PALETTE.GOLD;
    ctx.fillRect(16, 9, 16, 2);
  });

  // 4. ASHE FAZENDA (Vestido anos 60 amarelo-mostarda + avental creme + sorriso caloroso)
  makeCanvasTexture(scene, 'cup_ashe_farm', 48, 56, (ctx) => {
    ctx.fillStyle = 'rgba(28,18,12,0.28)';
    ctx.beginPath();
    ctx.ellipse(24, 52, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawShoe(ctx, 19, 50, 8, 4.5, '#7a2e2e');
    drawShoe(ctx, 29, 50, 8, 4.5, '#7a2e2e');

    // Vestido rodado anos 60
    ctx.fillStyle = '#d98c2b';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(17, 25);
    ctx.lineTo(31, 25);
    ctx.lineTo(36, 46);
    ctx.lineTo(12, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Avental creme
    ctx.fillStyle = '#fff5df';
    ctx.beginPath();
    ctx.roundRect(18, 29, 12, 16, 3);
    ctx.fill();
    ctx.stroke();

    // Braços e luvas/mãos
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(17, 28);
    ctx.quadraticCurveTo(10, 33, 12, 37);
    ctx.moveTo(31, 28);
    ctx.quadraticCurveTo(38, 33, 36, 37);
    ctx.stroke();
    drawGlove(ctx, 12, 37, 3.6);
    drawGlove(ctx, 36, 37, 3.6);

    // Cabelo anos 60 volumoso castanho-avermelhado
    ctx.fillStyle = '#6b2c1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(24, 17, 13.5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosto
    ctx.fillStyle = '#f8d8b4';
    ctx.beginPath();
    ctx.ellipse(24, 18, 9.5, 8.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Faixa vermelha no cabelo
    ctx.fillStyle = '#c43131';
    ctx.beginPath();
    ctx.arc(24, 12, 10, Math.PI + 0.3, -0.3);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#c43131';
    ctx.stroke();

    drawPieEye(ctx, 20.5, 17, 2.8, 3.8, -1);
    drawPieEye(ctx, 27.5, 17, 2.8, 3.8, -1);
    // Cílios e sorriso
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(24, 21, 3.8, 0.2, Math.PI - 0.2);
    ctx.stroke();
  });

  // 5. ASHE AÇÃO (Cabelo preso + espingarda clássica firme nas mãos!)
  makeCanvasTexture(scene, 'cup_ashe_action', 52, 56, (ctx) => {
    const base = scene.textures.get('cup_ashe_farm').getSourceImage();
    ctx.drawImage(base, 0, 0);
    // Espingarda clássica de madeira e aço
    ctx.save();
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#6e3d1e';
    ctx.fillRect(10, 33, 14, 4.5);
    ctx.strokeRect(10, 33, 14, 4.5);
    ctx.fillStyle = '#4e5b66';
    ctx.fillRect(24, 32, 24, 3.5);
    ctx.strokeRect(24, 32, 24, 3.5);
    drawGlove(ctx, 22, 36, 3.5);
    drawGlove(ctx, 35, 35, 3.5);
    ctx.restore();
  });

  // 6. SEU ANTÔNIO (Idoso simpático, avental branco, bigode branco)
  makeCanvasTexture(scene, 'cup_seu_antonio', 48, 56, (ctx) => {
    ctx.fillStyle = 'rgba(28,18,12,0.26)';
    ctx.beginPath();
    ctx.ellipse(24, 52, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawShoe(ctx, 19, 50, 8, 4.5, '#3b2416');
    drawShoe(ctx, 29, 50, 8, 4.5, '#3b2416');

    ctx.fillStyle = '#d9534f';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(14, 25, 20, 20, 6);
    ctx.fill();
    ctx.stroke();
    // Avental listrado
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(16, 28, 16, 17);
    ctx.strokeRect(16, 28, 16, 17);

    // Cabeça
    ctx.fillStyle = '#f2c89d';
    ctx.beginPath();
    ctx.ellipse(24, 17, 10.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cabelo grisalho lateral + bigodão branco
    ctx.fillStyle = '#e6e2d8';
    ctx.beginPath();
    ctx.arc(15, 14, 4, 0, Math.PI * 2);
    ctx.arc(33, 14, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawPieEye(ctx, 20.5, 16, 2.7, 3.4, 1);
    drawPieEye(ctx, 27.5, 16, 2.7, 3.4, 1);
    // Bigode fofo
    ctx.fillStyle = '#f5f2eb';
    ctx.beginPath();
    ctx.ellipse(20, 21.5, 4.5, 2.2, -0.15, 0, Math.PI * 2);
    ctx.ellipse(28, 21.5, 4.5, 2.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 7. DONATO (Braço direito da máfia, terno risca-de-giz, óculos escuros, guarda-chuva metálico)
  makeCanvasTexture(scene, 'cup_donato', 54, 58, (ctx) => {
    ctx.fillStyle = 'rgba(28,18,12,0.32)';
    ctx.beginPath();
    ctx.ellipse(24, 53, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawShoe(ctx, 18, 51, 9, 4.5, '#17141a');
    drawShoe(ctx, 30, 51, 9, 4.5, '#17141a');

    // Terno risca-de-giz
    ctx.fillStyle = '#252636';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(13, 24, 22, 21, 4);
    ctx.fill();
    ctx.stroke();
    // Riscas finas
    ctx.strokeStyle = 'rgba(247,235,210,0.3)';
    ctx.lineWidth = 1;
    for (let x = 16; x <= 32; x += 4) {
      ctx.beginPath();
      ctx.moveTo(x, 25);
      ctx.lineTo(x, 44);
      ctx.stroke();
    }
    // Gravata vermelha
    ctx.fillStyle = '#a62626';
    ctx.fillRect(22.5, 26, 3, 11);

    // Cabeça séria + óculos escuros
    ctx.fillStyle = '#e5be96';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(24, 16, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Óculos escuros
    ctx.fillStyle = '#141117';
    ctx.fillRect(15, 13, 8, 4.5);
    ctx.fillRect(25, 13, 8, 4.5);
    ctx.fillRect(23, 14.5, 2, 1.5);
    // Chapéu fedora
    ctx.fillStyle = '#1f1f2b';
    ctx.beginPath();
    ctx.ellipse(24, 10, 15, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(16, 3, 16, 7);
    ctx.strokeRect(16, 3, 16, 7);

    // Guarda-chuva com ponta metálica (arma!)
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(38, 22);
    ctx.lineTo(48, 52);
    ctx.stroke();
    ctx.strokeStyle = '#ff52a8'; // Ponta metálica reluzente (parry!)
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, 46);
    ctx.lineTo(49, 54);
    ctx.stroke();
    drawGlove(ctx, 39, 34, 4);
  });

  // 8. MAFIOSO CAPANGA (Caricato Cuphead com olhos pie-cut bravos)
  makeCanvasTexture(scene, 'cup_mafioso', 46, 54, (ctx) => {
    ctx.fillStyle = 'rgba(28,18,12,0.3)';
    ctx.beginPath();
    ctx.ellipse(23, 50, 12, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    drawShoe(ctx, 18, 48, 8, 4, '#1a171c');
    drawShoe(ctx, 28, 48, 8, 4, '#1a171c');
    ctx.fillStyle = '#383642';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(13, 24, 20, 19, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e5be96';
    ctx.beginPath();
    ctx.ellipse(23, 16, 10, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawPieEye(ctx, 19.5, 16, 2.8, 3.5, -1);
    drawPieEye(ctx, 26.5, 16, 2.8, 3.5, -1);
    // Sobrancelhas bravas
    ctx.beginPath();
    ctx.moveTo(16, 12);
    ctx.lineTo(22, 14);
    ctx.moveTo(30, 12);
    ctx.lineTo(24, 14);
    ctx.stroke();
    // Chapéu baixo
    ctx.fillStyle = '#292630';
    ctx.beginPath();
    ctx.ellipse(23, 10, 14, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGlove(ctx, 10, 35, 3.8);
    drawGlove(ctx, 36, 35, 3.8);
  });

  // 9. CHEFE GIUSEPPE (Terno branco impecável, rosa vermelha na lapela, cajado de prata — BOSS CUPHEAD!)
  makeCanvasTexture(scene, 'cup_giuseppe', 68, 76, (ctx) => {
    ctx.fillStyle = 'rgba(28,18,12,0.38)';
    ctx.beginPath();
    ctx.ellipse(34, 71, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawShoe(ctx, 24, 68, 12, 6, '#1c120c');
    drawShoe(ctx, 44, 68, 12, 6, '#1c120c');

    // Corpão pomposo de chefe Cuphead (terno branco marfim)
    ctx.fillStyle = '#fcf6e8';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(34, 46, 21, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Colete vermelho veludo + gravata borboleta
    ctx.fillStyle = '#a62626';
    ctx.beginPath();
    ctx.moveTo(26, 30);
    ctx.lineTo(42, 30);
    ctx.lineTo(39, 56);
    ctx.lineTo(29, 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rosa vermelha na lapela!
    ctx.fillStyle = '#e62e3d';
    ctx.beginPath();
    ctx.arc(44, 37, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabeça teatral + sorriso largo de vilão cartoon
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath();
    ctx.ellipse(34, 21, 13.5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cabelo brilhantina penteado para trás
    ctx.fillStyle = '#1e1612';
    ctx.beginPath();
    ctx.arc(34, 17, 13, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    drawPieEye(ctx, 29, 20, 3.6, 4.4, -1);
    drawPieEye(ctx, 39, 20, 3.6, 4.4, -1);

    // Bigode fino italiano + sorriso cheio de dentes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(34, 25, 7, 0.1, Math.PI - 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 24.5);
    ctx.quadraticCurveTo(30, 22, 34, 24.5);
    ctx.quadraticCurveTo(38, 22, 44, 24.5);
    ctx.stroke();

    // Cajado pesado de prata com topo dourado
    ctx.strokeStyle = '#c8d2dc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(56, 26);
    ctx.lineTo(60, 70);
    ctx.stroke();
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(54, 24, 5, 46);
    ctx.fillStyle = CUP_PALETTE.GOLD;
    ctx.beginPath();
    ctx.arc(56, 23, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawGlove(ctx, 13, 45, 5.5);
    drawGlove(ctx, 56, 42, 5.5);
  });

  // 10. POLICIAL / FOTÓGRAFO
  makeCanvasTexture(scene, 'cup_policial', 46, 54, (ctx) => {
    drawShoe(ctx, 18, 49, 8, 4, '#1a171c');
    drawShoe(ctx, 28, 49, 8, 4, '#1a171c');
    ctx.fillStyle = '#2c4870';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(13, 24, 20, 20, 4);
    ctx.fill();
    ctx.stroke();
    // Distintivo dourado
    ctx.fillStyle = CUP_PALETTE.GOLD;
    ctx.beginPath();
    ctx.arc(28, 30, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c89d';
    ctx.beginPath();
    ctx.ellipse(23, 16, 9.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawPieEye(ctx, 19.5, 16, 2.6, 3.2, 1);
    drawPieEye(ctx, 26.5, 16, 2.6, 3.2, 1);
    // Quepe azul
    ctx.fillStyle = '#1f3454';
    ctx.beginPath();
    ctx.roundRect(13, 5, 20, 6, 2);
    ctx.fill();
    ctx.stroke();
  });

  makeCanvasTexture(scene, 'cup_fotografo', 46, 54, (ctx) => {
    drawShoe(ctx, 18, 49, 8, 4, '#4a311e');
    drawShoe(ctx, 28, 49, 8, 4, '#4a311e');
    ctx.fillStyle = '#8c6d46';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(13, 24, 20, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2c89d';
    ctx.beginPath();
    ctx.ellipse(23, 16, 9.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawPieEye(ctx, 19.5, 16, 2.6, 3.2, 1);
    drawPieEye(ctx, 26.5, 16, 2.6, 3.2, 1);
    // Câmera vintage anos 60 com bulbo de flash enorme!
    ctx.fillStyle = '#2e2b29';
    ctx.fillRect(24, 26, 15, 11);
    ctx.strokeRect(24, 26, 15, 11);
    ctx.fillStyle = '#fff5b8';
    ctx.beginPath();
    ctx.arc(38, 22, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 11. LIPE & O VIGIA (Estação de Controle — Cena 8)
  makeCanvasTexture(scene, 'cup_lipe', 46, 54, (ctx) => {
    ctx.fillStyle = '#3b2466';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(32, 24);
    ctx.lineTo(37, 49);
    ctx.lineTo(9, 49);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2c89d';
    ctx.beginPath();
    ctx.ellipse(23, 17, 9.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawPieEye(ctx, 19.5, 17, 2.6, 3.2, 1);
    drawPieEye(ctx, 26.5, 17, 2.6, 3.2, 1);
    // Chapéu pontudo de mago
    ctx.fillStyle = '#53308a';
    ctx.beginPath();
    ctx.moveTo(10, 12);
    ctx.lineTo(23, 1);
    ctx.lineTo(36, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  makeCanvasTexture(scene, 'cup_vigia', 56, 64, (ctx) => {
    // Manto prateado cósmico
    ctx.fillStyle = '#b9cde0';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(42, 24);
    ctx.lineTo(48, 60);
    ctx.lineTo(8, 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dce8f5';
    ctx.beginPath();
    ctx.ellipse(28, 17, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Olhos luminosos serenos
    ctx.fillStyle = '#5ce1e6';
    ctx.beginPath();
    ctx.ellipse(23, 17, 3.5, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(33, 17, 3.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 12. PROPS INTERATIVOS (Baú da Manopla, Caixa de Refrigerante, Adaga + Rosa)
  makeCanvasTexture(scene, 'cup_bau_manopla', 32, 24, (ctx) => {
    ctx.fillStyle = '#7d4a21';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(2, 6, 28, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a36531';
    ctx.fillRect(3, 6, 26, 6);
    ctx.strokeRect(3, 6, 26, 6);
    ctx.fillStyle = CUP_PALETTE.GOLD;
    ctx.fillRect(13, 10, 6, 6);
    ctx.strokeRect(13, 10, 6, 6);
  });

  makeCanvasTexture(scene, 'cup_crate', 22, 20, (ctx) => {
    ctx.fillStyle = '#c43b3b';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 1.8;
    ctx.fillRect(2, 2, 18, 16);
    ctx.strokeRect(2, 2, 18, 16);
    ctx.fillStyle = '#f7ebd2';
    ctx.fillRect(5, 6, 12, 4);
    ctx.fillStyle = '#58783e';
    ctx.fillRect(5, 11, 3, 5);
    ctx.fillRect(10, 11, 3, 5);
    ctx.fillRect(15, 11, 2, 5);
  });
}

// =============================================================================
// GERADOR DE CENÁRIOS PINTADOS (ESTILO AQUARELA / CARTAZ ANOS 60)
// =============================================================================
export function ensureCupheadBackgrounds(scene) {
  // 1. FAZENDA 1960 (FIM DE TARDE TECHNICOLOR)
  makeCanvasTexture(scene, 'bg_cup_fazenda_tarde', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    // Céu azul Technicolor com gradiente quente de fim de tarde
    const sky = ctx.createLinearGradient(0, 0, 0, 125);
    sky.addColorStop(0, '#4f9ec4');
    sky.addColorStop(0.65, '#9ed1d9');
    sky.addColorStop(1, '#f7d694');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 130);

    // Nuvens brancas de peças encaixadas (LegoVerso 1960!)
    const drawLegoCloud = (cx, cy, sc = 1) => {
      ctx.save();
      ctx.fillStyle = '#fff9eb';
      ctx.strokeStyle = CUP_PALETTE.INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx, cy, 44 * sc, 14 * sc, 4);
      ctx.fill();
      ctx.stroke();
      // Pinos de encaixe sutis no topo da nuvem
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(cx + (6 + i * 13) * sc, cy - 3 * sc, 8 * sc, 3 * sc);
        ctx.strokeRect(cx + (6 + i * 13) * sc, cy - 3 * sc, 8 * sc, 3 * sc);
      }
      ctx.restore();
    };
    drawLegoCloud(36, 22, 1.0);
    drawLegoCloud(178, 16, 0.85);
    drawLegoCloud(316, 26, 1.1);

    // Colinas ao fundo
    ctx.fillStyle = '#6c9c4f';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 125);
    ctx.quadraticCurveTo(95, 86, 210, 118);
    ctx.quadraticCurveTo(320, 88, w, 122);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gramado perfeitamente aparado
    const grass = ctx.createLinearGradient(0, 122, 0, h);
    grass.addColorStop(0, '#7eb553');
    grass.addColorStop(1, '#4c7d36');
    ctx.fillStyle = grass;
    ctx.fillRect(0, 122, w, h - 122);

    // Caminho de terra até a varanda
    ctx.fillStyle = '#d6b37c';
    ctx.beginPath();
    ctx.moveTo(155, h);
    ctx.quadraticCurveTo(210, 185, 290, 148);
    ctx.lineTo(325, 148);
    ctx.quadraticCurveTo(255, 195, 220, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Moinho de vento à esquerda
    ctx.fillStyle = '#c45b3b';
    ctx.beginPath();
    ctx.moveTo(52, 132);
    ctx.lineTo(62, 62);
    ctx.lineTo(78, 62);
    ctx.lineTo(88, 132);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5c341f';
    ctx.beginPath();
    ctx.arc(70, 62, 10, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Casa de madeira clara com varanda e chaminé à direita
    ctx.fillStyle = '#edd8b4';
    ctx.fillRect(256, 72, 136, 76);
    ctx.strokeRect(256, 72, 136, 76);
    // Chaminé com fumaça fina
    ctx.fillStyle = '#a84832';
    ctx.fillRect(352, 34, 16, 26);
    ctx.strokeRect(352, 34, 16, 26);
    // Telhado
    ctx.fillStyle = '#9e3828';
    ctx.beginPath();
    ctx.moveTo(244, 74);
    ctx.lineTo(324, 34);
    ctx.lineTo(404, 74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Varanda + porta da cozinha + janela quente
    ctx.fillStyle = '#8c5a32';
    ctx.fillRect(250, 138, 148, 12);
    ctx.strokeRect(250, 138, 148, 12);
    ctx.fillStyle = '#633a1c';
    ctx.fillRect(310, 96, 28, 42);
    ctx.strokeRect(310, 96, 28, 42);
    ctx.fillStyle = '#ffe58f';
    ctx.fillRect(350, 94, 26, 24);
    ctx.strokeRect(350, 94, 26, 24);

    // Cerca de madeira na frente
    ctx.fillStyle = '#f5ead4';
    for (let fx = 16; fx < 160; fx += 24) {
      ctx.fillRect(fx, 198, 6, 24);
      ctx.strokeRect(fx, 198, 6, 24);
    }
    ctx.fillRect(10, 204, 152, 4);
    ctx.strokeRect(10, 204, 152, 4);
    ctx.fillRect(10, 214, 152, 4);
    ctx.strokeRect(10, 214, 152, 4);
  });

  // 2. COZINHA DA FAZENDA (ACOLHEDORA COM RÁDIO VALVULADO)
  makeCanvasTexture(scene, 'bg_cup_cozinha', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    // Papel de parede listrado anos 60 (creme e amarelo suave)
    ctx.fillStyle = '#f5e4bc';
    ctx.fillRect(0, 0, w, 138);
    ctx.fillStyle = 'rgba(217, 155, 38, 0.16)';
    for (let x = 0; x < w; x += 22) ctx.fillRect(x, 0, 10, 138);

    // Piso quadriculado retrô
    for (let y = 138; y < h; y += 22) {
      for (let x = 0; x < w; x += 26) {
        const alt = ((Math.floor(x / 26) + Math.floor(y / 22)) % 2) === 0;
        ctx.fillStyle = alt ? '#d9bc8c' : '#a87d4b';
        ctx.fillRect(x, y, 26, 22);
      }
    }
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 138);
    ctx.lineTo(w, 138);
    ctx.stroke();

    // Janela ensolarada ao centro
    ctx.fillStyle = '#9ed1d9';
    ctx.fillRect(172, 24, 82, 54);
    ctx.strokeRect(172, 24, 82, 54);
    ctx.fillStyle = '#d9534f';
    ctx.fillRect(168, 22, 16, 58);
    ctx.fillRect(242, 22, 16, 58);
    ctx.strokeRect(168, 22, 16, 58);
    ctx.strokeRect(242, 22, 16, 58);

    // Balcão + Fogão + Panela de ferro à esquerda
    ctx.fillStyle = '#7aa899';
    ctx.fillRect(24, 96, 132, 46);
    ctx.strokeRect(24, 96, 132, 46);
    ctx.fillStyle = '#f7f1e3';
    ctx.fillRect(46, 92, 54, 48);
    ctx.strokeRect(46, 92, 54, 48);
    // Panela de ferro fumegante
    ctx.fillStyle = '#2d2926';
    ctx.fillRect(58, 80, 26, 12);
    ctx.strokeRect(58, 80, 26, 12);

    // Balcão direito + Rádio Valvulado dos anos 60!
    ctx.fillStyle = '#7aa899';
    ctx.fillRect(272, 96, 130, 46);
    ctx.strokeRect(272, 96, 130, 46);
    ctx.fillStyle = '#7d4522';
    ctx.beginPath();
    ctx.roundRect(310, 70, 36, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe58f';
    ctx.fillRect(316, 76, 18, 12);
    ctx.strokeRect(316, 76, 18, 12);
  });

  // 3. AVENIDA CENTRAL 1960 (ENSOLARADA — JUKEBOX, BANCA E LANCHONETE)
  makeCanvasTexture(scene, 'bg_cup_avenida_dia', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 108);
    sky.addColorStop(0, '#59a5c7');
    sky.addColorStop(1, '#f5dca4');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 112);

    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;

    // Prédios coloridos retrô anos 60
    const buildings = [
      { x: 10, w: 92, h: 82, c: '#e08e5a', label: 'JORNAL' },
      { x: 108, w: 96, h: 90, c: '#66999b', label: 'DISCOS 60' },
      { x: 212, w: 120, h: 94, c: '#d9534f', label: 'SEU ANTÔNIO' },
      { x: 340, w: 78, h: 86, c: '#c9a65b', label: 'TEATRO' },
    ];
    buildings.forEach((b) => {
      ctx.fillStyle = b.c;
      ctx.fillRect(b.x, 124 - b.h, b.w, b.h);
      ctx.strokeRect(b.x, 124 - b.h, b.w, b.h);
      // Toldo listrado
      ctx.fillStyle = '#fff5df';
      ctx.fillRect(b.x + 6, 86, b.w - 12, 12);
      ctx.strokeRect(b.x + 6, 86, b.w - 12, 12);
      // Letreiro
      ctx.fillStyle = '#1c120c';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, b.x + b.w / 2, 124 - b.h + 15);
    });

    // Calçada creme + asfalto
    ctx.fillStyle = '#e8d8b7';
    ctx.fillRect(0, 124, w, 58);
    ctx.strokeRect(0, 124, w, 58);
    ctx.fillStyle = '#4f4a45';
    ctx.fillRect(0, 182, w, h - 182);
    ctx.fillStyle = '#f2d06b';
    for (let sx = 12; sx < w; sx += 44) ctx.fillRect(sx, 210, 24, 4);

    // Jukebox na calçada
    ctx.fillStyle = '#b83232';
    ctx.beginPath();
    ctx.roundRect(148, 102, 22, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffdf78';
    ctx.fillRect(153, 108, 12, 10);
  });

  // 4. LANCHONETE DO SEU ANTÔNIO (INTERIOR RETRÔ)
  makeCanvasTexture(scene, 'bg_cup_lanchonete', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    ctx.fillStyle = '#f2dec0';
    ctx.fillRect(0, 0, w, 124);
    // Janelão para a rua
    ctx.fillStyle = '#9dd0db';
    ctx.fillRect(28, 22, 220, 68);
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 22, 220, 68);
    // Letreiro retrô
    ctx.fillStyle = '#a62626';
    ctx.fillRect(268, 24, 132, 32);
    ctx.strokeRect(268, 24, 132, 32);
    ctx.fillStyle = '#fff5df';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MILK-SHAKE 1960', 334, 44);

    // Piso xadrez preto e creme
    for (let y = 124; y < h; y += 20) {
      for (let x = 0; x < w; x += 22) {
        ctx.fillStyle = ((Math.floor(x / 22) + Math.floor(y / 20)) % 2) === 0 ? '#f5ebd6' : '#3d332c';
        ctx.fillRect(x, y, 22, 20);
      }
    }

    // Balcão vermelho clássico + bancos
    ctx.fillStyle = '#b52b2b';
    ctx.fillRect(20, 114, w - 40, 30);
    ctx.strokeRect(20, 114, w - 40, 30);
    ctx.fillStyle = '#fff8e7';
    ctx.fillRect(16, 108, w - 32, 8);
    ctx.strokeRect(16, 108, w - 32, 8);
  });

  // 5. TELHADOS NOIR / BECO NOTURNO (CHUVA + NEON VERMELHO E AZUL)
  makeCanvasTexture(scene, 'bg_cup_telhados_noite', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#121324');
    sky.addColorStop(0.55, '#251e38');
    sky.addColorStop(1, '#1a1521');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Lua cheia pálida
    ctx.fillStyle = '#f5e8c4';
    ctx.beginPath();
    ctx.arc(364, 38, 20, 0, Math.PI * 2);
    ctx.fill();

    // Silhuetas da cidade + letreiros neon vermelhos e azuis
    ctx.fillStyle = '#181526';
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    [
      [12, 48, 72, 110],
      [92, 34, 88, 124],
      [190, 56, 78, 102],
      [280, 40, 120, 118],
    ].forEach(([bx, by, bw, bh]) => {
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
    });

    // Neon "VELUDO" e "BAR"
    ctx.fillStyle = 'rgba(230, 57, 70, 0.85)';
    ctx.fillRect(108, 48, 56, 16);
    ctx.fillStyle = 'rgba(72, 191, 227, 0.8)';
    ctx.fillRect(298, 54, 48, 14);

    // Telhados e toldos planos (área jogável)
    ctx.fillStyle = '#332c3d';
    ctx.fillRect(0, 128, w, h - 128);
    ctx.strokeRect(0, 128, w, h - 128);
    // Reflexo de chuva molhada
    ctx.fillStyle = 'rgba(230, 57, 70, 0.14)';
    ctx.fillRect(80, 152, 90, 56);
    ctx.fillStyle = 'rgba(72, 191, 227, 0.14)';
    ctx.fillRect(250, 158, 110, 52);
  });

  // 6. COZINHA À LUZ DO ABAJUR (MADRUGADA)
  makeCanvasTexture(scene, 'bg_cup_cozinha_abajur', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    const base = scene.textures.get('bg_cup_cozinha').getSourceImage();
    ctx.drawImage(base, 0, 0);
    // Penumbra azulada da madrugada
    ctx.fillStyle = 'rgba(14, 16, 36, 0.72)';
    ctx.fillRect(0, 0, w, h);
    // Halo quente do abajur sobre a mesa central
    const lamp = ctx.createRadialGradient(213, 118, 10, 213, 130, 135);
    lamp.addColorStop(0, 'rgba(255, 212, 112, 0.45)');
    lamp.addColorStop(1, 'rgba(255, 212, 112, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, h);
  });

  // 7. QUARTO & VARANDA NOTURNA (CENA 5 — CLARÃO DE FOGO NO HORIZONTE)
  makeCanvasTexture(scene, 'bg_cup_quarto_varanda', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    // Metade esquerda: Quarto sob luz azulada da lua
    ctx.fillStyle = '#1b243b';
    ctx.fillRect(0, 0, 200, h);
    // Janela com clarão alaranjado distante (celeiro em chamas!)
    const fireGlow = ctx.createLinearGradient(55, 24, 55, 78);
    fireGlow.addColorStop(0, '#2e223d');
    fireGlow.addColorStop(1, '#e86a2c');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(46, 24, 72, 52);
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 24, 72, 52);

    // Cama onde Ashe dorme
    ctx.fillStyle = '#7d4a26';
    ctx.fillRect(24, 128, 92, 58);
    ctx.strokeRect(24, 128, 92, 58);
    ctx.fillStyle = '#4e6f99';
    ctx.fillRect(30, 134, 80, 46);
    ctx.strokeRect(30, 134, 80, 46);

    // Metade direita: Varanda e gramado escuro até a porteira
    const night = ctx.createLinearGradient(200, 0, w, h);
    night.addColorStop(0, '#192238');
    night.addColorStop(0.55, '#2b3b2c');
    night.addColorStop(1, '#1c2b1f');
    ctx.fillStyle = night;
    ctx.fillRect(200, 0, w - 200, h);
    // Clarão laranja no horizonte direito
    const hor = ctx.createRadialGradient(390, 56, 8, 390, 56, 85);
    hor.addColorStop(0, 'rgba(245, 110, 42, 0.55)');
    hor.addColorStop(1, 'rgba(245, 110, 42, 0)');
    ctx.fillStyle = hor;
    ctx.fillRect(200, 0, w - 200, 120);

    // Piso da varanda e porteira
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(200, 118, 66, 110);
    ctx.strokeRect(200, 118, 66, 110);
    ctx.fillStyle = '#754e2e';
    ctx.fillRect(378, 122, 16, 94);
    ctx.strokeRect(378, 122, 16, 94);
  });

  // 8. TEATRO VELUDO (PALCO GRANDIOSO ANOS 60 — CHEFE GIUSEPPE!)
  makeCanvasTexture(scene, 'bg_cup_teatro_veludo', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    // Fundo escuro de teatro + cortinas pesadas de veludo vermelho
    ctx.fillStyle = '#240b0e';
    ctx.fillRect(0, 0, w, h);

    // Cortinas laterais com dobras
    const drawCurtain = (x, width) => {
      ctx.fillStyle = '#8f1d24';
      ctx.fillRect(x, 0, width, 152);
      ctx.fillStyle = '#5e1015';
      for (let sx = x + 6; sx < x + width; sx += 12) {
        ctx.fillRect(sx, 0, 4, 152);
      }
      ctx.strokeStyle = CUP_PALETTE.INK;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, 0, width, 152);
    };
    drawCurtain(0, 52);
    drawCurtain(w - 52, 52);

    // Camarote central dourado (onde Ashe surge!)
    ctx.fillStyle = '#3b1015';
    ctx.fillRect(148, 18, 130, 50);
    ctx.strokeStyle = CUP_PALETTE.GOLD;
    ctx.lineWidth = 3;
    ctx.strokeRect(148, 18, 130, 50);
    ctx.fillStyle = CUP_PALETTE.GOLD;
    ctx.fillRect(142, 62, 142, 8);

    // Lustre dourado no topo
    ctx.fillStyle = '#ffe58f';
    ctx.beginPath();
    ctx.arc(w / 2, 14, 12, 0, Math.PI);
    ctx.fill();

    // Palco de madeira envernizada + tapete vermelho central
    const wood = ctx.createLinearGradient(0, 128, 0, h);
    wood.addColorStop(0, '#7a4424');
    wood.addColorStop(1, '#4d2713');
    ctx.fillStyle = wood;
    ctx.fillRect(0, 128, w, h - 128);
    ctx.strokeStyle = CUP_PALETTE.INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 128, w, h - 128);

    // Tapete vermelho real
    ctx.fillStyle = '#a62626';
    ctx.fillRect(162, 128, 102, h - 128);
    ctx.strokeStyle = CUP_PALETTE.GOLD;
    ctx.lineWidth = 2;
    ctx.strokeRect(166, 128, 94, h - 128);

    // Feixes de holofote cruzados no palco
    ctx.fillStyle = 'rgba(255, 236, 168, 0.14)';
    ctx.beginPath();
    ctx.moveTo(64, 0);
    ctx.lineTo(180, h);
    ctx.lineTo(246, h);
    ctx.lineTo(116, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w - 64, 0);
    ctx.lineTo(w - 180, h);
    ctx.lineTo(w - 246, h);
    ctx.lineTo(w - 116, 0);
    ctx.closePath();
    ctx.fill();
  });

  // 9. ESTAÇÃO DE CONTROLE (ESQUELETO DO ARQUITETO — ALERTA LARANJA)
  makeCanvasTexture(scene, 'bg_cup_estacao_controle', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    ctx.fillStyle = '#0d0f1a';
    ctx.fillRect(0, 0, w, h);

    // Costelas colossais do Esqueleto do Arquiteto ao fundo
    ctx.strokeStyle = 'rgba(210, 222, 235, 0.22)';
    ctx.lineWidth = 10;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(w / 2, 130, 80 + i * 38, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }

    // Monitor central em ALERTA LARANJA (LegoVerso 1960!)
    ctx.fillStyle = '#1b1410';
    ctx.strokeStyle = '#ff8c2b';
    ctx.lineWidth = 3;
    ctx.fillRect(116, 22, 194, 92);
    ctx.strokeRect(116, 22, 194, 92);

    ctx.fillStyle = '#ff8c2b';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ALERTA LARANJA — LEGOVERSO 1960', 213, 38);
    // Gráfico de instabilidade temporal subindo!
    ctx.strokeStyle = '#ff5722';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(132, 98);
    ctx.lineTo(168, 92);
    ctx.lineTo(205, 80);
    ctx.lineTo(246, 56);
    ctx.lineTo(294, 44);
    ctx.stroke();

    // Plataforma metálica
    ctx.fillStyle = '#23283b';
    ctx.fillRect(0, 146, w, h - 146);
    ctx.strokeStyle = '#5ce1e6';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 146);
    ctx.lineTo(w, 146);
    ctx.stroke();
  });
}

// =============================================================================
// EFEITOS CUPHEAD EM TEMPO REAL (PELÍCULA 35MM, IDLE BOUNCE, IRIS WIPE, ETC.)
// =============================================================================
export function attachFilmOverlay(scene) {
  const depth = 14000;
  // Vinheta quente
  makeCanvasTexture(scene, 'cup_vignette', GAME_WIDTH, GAME_HEIGHT, (ctx, w, h) => {
    const rad = ctx.createRadialGradient(w / 2, h / 2, h * 0.36, w / 2, h / 2, w * 0.62);
    rad.addColorStop(0, 'rgba(28,18,12,0)');
    rad.addColorStop(1, 'rgba(28,16,8,0.52)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);
  });

  // Textura de granulação de filme (grain)
  makeCanvasTexture(scene, 'cup_grain', 128, 128, (ctx) => {
    for (let i = 0; i < 640; i++) {
      const gx = Math.floor(Math.random() * 128);
      const gy = Math.floor(Math.random() * 128);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,220,0.22)' : 'rgba(28,18,12,0.28)';
      ctx.fillRect(gx, gy, 1, 1);
    }
  });

  const vignette = scene.add.image(0, 0, 'cup_vignette').setOrigin(0, 0).setScrollFactor(0).setDepth(depth);
  const grain = scene.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'cup_grain')
    .setOrigin(0, 0).setScrollFactor(0).setAlpha(0.18).setDepth(depth + 1);
  const scratch1 = scene.add.rectangle(100, GAME_HEIGHT / 2, 1, GAME_HEIGHT, 0xfff5dc, 0)
    .setScrollFactor(0).setDepth(depth + 2);
  const scratch2 = scene.add.rectangle(300, GAME_HEIGHT / 2, 1, GAME_HEIGHT, 0x1c120c, 0)
    .setScrollFactor(0).setDepth(depth + 2);
  const dust = scene.add.circle(200, 100, 1.5, 0xfff5dc, 0)
    .setScrollFactor(0).setDepth(depth + 2);
  const flicker = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xfff3d4, 0)
    .setOrigin(0, 0).setScrollFactor(0).setDepth(depth + 3);

  // Atualiza a 12 fps (autêntico "On Twos" de película 35mm!)
  const timer = scene.time.addEvent({
    delay: 83,
    loop: true,
    callback: () => {
      if (!grain.active) return;
      grain.tilePositionX = Phaser.Math.Between(0, 127);
      grain.tilePositionY = Phaser.Math.Between(0, 127);
      scratch1.x = Phaser.Math.Between(18, GAME_WIDTH - 18);
      scratch1.setAlpha(Math.random() < 0.22 ? Phaser.Math.FloatBetween(0.08, 0.22) : 0);
      scratch2.x = Phaser.Math.Between(18, GAME_WIDTH - 18);
      scratch2.setAlpha(Math.random() < 0.16 ? Phaser.Math.FloatBetween(0.1, 0.24) : 0);
      dust.setPosition(Phaser.Math.Between(20, GAME_WIDTH - 20), Phaser.Math.Between(20, GAME_HEIGHT - 20));
      dust.setAlpha(Math.random() < 0.28 ? 0.35 : 0);
      flicker.setAlpha(Math.random() < 0.35 ? Phaser.Math.FloatBetween(0.01, 0.035) : 0);
    },
  });

  return {
    destroy() {
      timer.remove(false);
      [vignette, grain, scratch1, scratch2, dust, flicker].forEach((o) => o?.destroy?.());
    },
  };
}

export function applyIdleBounce(scene, target, bpmMs = 310, intensity = 0.05) {
  if (!target?.active) return null;
  const baseX = target.scaleX || 1;
  const baseY = target.scaleY || 1;
  return scene.tweens.add({
    targets: target,
    scaleY: { from: baseY * (1 - intensity), to: baseY * (1 + intensity) },
    scaleX: { from: baseX * (1 + intensity * 0.8), to: baseX * (1 - intensity * 0.8) },
    duration: bpmMs,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });
}

export function irisWipe(scene, mode = 'close', duration = 420) {
  return new Promise((resolve) => {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const gfx = scene.add.graphics().setScrollFactor(0).setDepth(13900);
    const maxR = Math.hypot(cx, cy) + 20;
    const state = { r: mode === 'close' ? maxR : 0 };
    const targetR = mode === 'close' ? 0 : maxR;

    const redraw = () => {
      gfx.clear();
      // Anel escuro fechando em íris (sem precisar de mask invertida que falha em Canvas)
      gfx.lineStyle(maxR * 2, 0x140d09, 1);
      gfx.strokeCircle(cx, cy, state.r + maxR);
    };
    redraw();

    scene.tweens.add({
      targets: state,
      r: targetR,
      duration,
      ease: mode === 'close' ? 'Cubic.easeIn' : 'Cubic.easeOut',
      onUpdate: redraw,
      onComplete: () => {
        if (mode === 'open') gfx.destroy();
        else scene.time.delayedCall(90, () => gfx.destroy());
        resolve();
      },
    });
  });
}

export function showTitleCard(scene, topLabel, mainTitle, subLabel, holdMs = 1750) {
  return new Promise((resolve) => {
    const d = 13500;
    const bg = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x24160e, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const card = scene.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 376, 186, 0xf2e2bf, 1)
      .setStrokeStyle(4, 0x1c120c, 1).setScrollFactor(0).setDepth(d + 1);
    const inner = scene.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 362, 172, 0x000000, 0)
      .setStrokeStyle(2, 0xa62626, 0.9).setScrollFactor(0).setDepth(d + 2);

    const tTop = scene.add.text(GAME_WIDTH / 2, 62, topLabel, {
      fontFamily: 'Georgia, serif',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#a62626',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 3);

    const tMain = scene.add.text(GAME_WIDTH / 2, 114, mainTitle, {
      fontFamily: '"Arial Black", Georgia, serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#1c120c',
      align: 'center',
      wordWrap: { width: 340 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 3);

    const tSub = scene.add.text(GAME_WIDTH / 2, 168, subLabel, {
      fontFamily: 'Georgia, serif',
      fontSize: '10px',
      fontStyle: 'italic',
      color: '#5c3a1e',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 3);

    const objs = [bg, card, inner, tTop, tMain, tSub];
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      scene.input.keyboard?.off('keydown', onSkip);
      objs.forEach((o) => o?.destroy?.());
      resolve();
    };
    const onSkip = (ev) => {
      if (['Enter', 'Space', 'KeyE', 'KeyZ'].includes(ev.code)) finish();
    };
    scene.input.keyboard?.on('keydown', onSkip);
    scene.time.delayedCall(holdMs, finish);
  });
}

export function showSpinningNewspaper(scene, headline, subline) {
  return new Promise((resolve) => {
    const d = 13600;
    const backdrop = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x140d09, 0.85)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const cont = scene.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setScrollFactor(0).setDepth(d + 1);
    const paper = scene.add.rectangle(0, 0, 270, 178, 0xf2e6cc, 1).setStrokeStyle(3, 0x1c120c, 1);
    const mast = scene.add.text(0, -70, 'GAZETA DE 1960', {
      fontFamily: 'Georgia, serif', fontSize: '14px', fontStyle: 'bold', color: '#1c120c',
    }).setOrigin(0.5);
    const rule = scene.add.rectangle(0, -56, 240, 2, 0x1c120c, 1);
    const head = scene.add.text(0, -32, headline, {
      fontFamily: '"Arial Black", sans-serif', fontSize: '13px', color: '#a62626', align: 'center', wordWrap: { width: 244 },
    }).setOrigin(0.5);
    const photoBg = scene.add.rectangle(0, 18, 86, 62, 0x2b2420, 1).setStrokeStyle(2, 0x1c120c, 1);
    const acePic = scene.add.sprite(0, 20, 'cup_ace_casual').setScale(1.1).setTint(0xdcd6c8);
    const sub = scene.add.text(0, 68, subline, {
      fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'italic', color: '#3b2b1e', align: 'center', wordWrap: { width: 244 },
    }).setOrigin(0.5);
    cont.add([paper, mast, rule, head, photoBg, acePic, sub]);
    cont.setScale(0.1).setAngle(-720);

    scene.tweens.add({
      targets: cont,
      scale: 1,
      angle: 0,
      duration: 850,
      ease: 'Back.easeOut',
      onComplete: () => {
        scene.time.delayedCall(2600, () => {
          backdrop.destroy();
          cont.destroy();
          resolve();
        });
      },
    });
  });
}

// =============================================================================
// CAIXA DE DIÁLOGO VINTAGE ANOS 60 (CARTÃO CREME + RETRATO COM IDLE BOUNCE)
// =============================================================================
export function showVintageDialog(scene, lines) {
  if (!lines || !lines.length) return Promise.resolve();
  return new Promise((resolve) => {
    const d = 13000;
    const boxW = 394;
    const boxH = 66;
    const boxX = Math.round((GAME_WIDTH - boxW) / 2);
    const boxY = GAME_HEIGHT - boxH - 8;

    const panel = scene.add.rectangle(GAME_WIDTH / 2, boxY + boxH / 2, boxW, boxH, 0xf7ebd2, 0.97)
      .setStrokeStyle(3, 0x1c120c, 1).setScrollFactor(0).setDepth(d);
    const inner = scene.add.rectangle(GAME_WIDTH / 2, boxY + boxH / 2, boxW - 6, boxH - 6, 0x000000, 0)
      .setStrokeStyle(1, 0xa62626, 0.8).setScrollFactor(0).setDepth(d + 1);

    const portBg = scene.add.rectangle(boxX + 32, boxY + boxH / 2, 46, 48, 0xead8b1, 1)
      .setStrokeStyle(2, 0x1c120c, 1).setScrollFactor(0).setDepth(d + 1);
    const portSprite = scene.add.sprite(boxX + 32, boxY + boxH / 2 + 2, 'cup_ace_casual')
      .setScale(0.75).setScrollFactor(0).setDepth(d + 2);
    const portBounce = applyIdleBounce(scene, portSprite, 320, 0.04);

    const nameBg = scene.add.rectangle(boxX + 114, boxY - 2, 118, 16, 0xa62626, 1)
      .setStrokeStyle(2, 0x1c120c, 1).setScrollFactor(0).setDepth(d + 2);
    const nameTxt = scene.add.text(boxX + 114, boxY - 2, '', {
      fontFamily: 'Georgia, serif', fontSize: '9px', fontStyle: 'bold', color: '#fff7e6',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(d + 3);

    const bodyTxt = scene.add.text(boxX + 64, boxY + 12, '', {
      fontFamily: 'Georgia, serif',
      fontSize: '10px',
      color: '#1c120c',
      wordWrap: { width: boxW - 78 },
      lineSpacing: 2,
    }).setScrollFactor(0).setDepth(d + 3);

    const hintTxt = scene.add.text(boxX + boxW - 10, boxY + boxH - 11, '[E / ENTER] ▶', {
      fontFamily: 'Georgia, serif', fontSize: '8px', fontStyle: 'bold', color: '#a62626',
    }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(d + 3);

    let idx = 0;
    let charIdx = 0;
    let typing = true;
    let fullText = '';
    let typeEvent = null;

    const loadPage = () => {
      const entry = lines[idx];
      nameTxt.setText((entry.speaker || '').toUpperCase());
      if (entry.portrait && scene.textures.exists(entry.portrait)) {
        portSprite.setTexture(entry.portrait).setVisible(true);
      } else {
        portSprite.setVisible(false);
      }
      fullText = entry.text || '';
      charIdx = 0;
      typing = true;
      bodyTxt.setText('');
      hintTxt.setVisible(false);
      typeEvent?.remove(false);
      typeEvent = scene.time.addEvent({
        delay: 18,
        loop: true,
        callback: () => {
          charIdx += 1;
          bodyTxt.setText(fullText.slice(0, charIdx));
          if (charIdx >= fullText.length) {
            typing = false;
            hintTxt.setVisible(true);
            typeEvent.remove(false);
          }
        },
      });
    };

    const cleanup = () => {
      typeEvent?.remove(false);
      portBounce?.stop?.();
      scene.input.keyboard?.off('keydown', onKey);
      scene.events.off('update', onPad);
      scene.input.off('pointerdown', advance);
      [panel, inner, portBg, portSprite, nameBg, nameTxt, bodyTxt, hintTxt].forEach((o) => o?.destroy?.());
      resolve();
    };

    let cooldownUntil = (scene.time?.now || 0) + 120;
    const advance = () => {
      const now = scene.time?.now || 0;
      if (now < cooldownUntil) return;
      cooldownUntil = now + 130;
      if (typing) {
        typeEvent?.remove(false);
        bodyTxt.setText(fullText);
        typing = false;
        hintTxt.setVisible(true);
        return;
      }
      idx += 1;
      if (idx >= lines.length) {
        cleanup();
      } else {
        loadPage();
      }
    };

    const onKey = (ev) => {
      if (['KeyE', 'Enter', 'Space', 'KeyZ'].includes(ev.code)) advance();
    };
    const onPad = () => {
      if (GamepadSystem.justPressed('confirm')) advance();
    };

    scene.input.keyboard?.on('keydown', onKey);
    scene.events.on('update', onPad);
    scene.input.on('pointerdown', advance);
    loadPage();
  });
}

// =============================================================================
// ÁUDIO VINTAGE ANOS 60 (WEBAUDIO: JAZZ SWING / BALADA / BIG BAND COM VINIL)
// =============================================================================
class VintageAudioClass {
  constructor() {
    this.ctx = null;
    this.loopTimer = null;
    this.currentMood = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    return this.ctx;
  }

  playTone(freq, dur = 0.22, type = 'triangle', vol = 0.06, delay = 0) {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    // Filtro bandpass estilo rádio valvulado / vinil 1960!
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(1.1, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playMood(mood) {
    if (this.currentMood === mood) return;
    this.stop();
    this.currentMood = mood;
    const patterns = {
      ballad: { tempo: 460, notes: [261.6, 329.6, 392.0, 493.9, 440.0, 392.0, 329.6, 293.7], type: 'triangle', vol: 0.05 },
      sunny: { tempo: 320, notes: [293.7, 370.0, 440.0, 587.3, 493.9, 440.0, 370.0, 329.6], type: 'triangle', vol: 0.05 },
      noir: { tempo: 410, notes: [220.0, 261.6, 311.1, 329.6, 293.7, 261.6, 246.9, 207.7], type: 'sine', vol: 0.055 },
      bigband: { tempo: 210, notes: [261.6, 311.1, 349.2, 370.0, 392.0, 466.2, 523.3, 392.0], type: 'sawtooth', vol: 0.04 },
      alert: { tempo: 520, notes: [146.8, 155.6, 146.8, 138.6], type: 'sawtooth', vol: 0.045 },
    };
    const p = patterns[mood] || patterns.ballad;
    let step = 0;
    this.loopTimer = window.setInterval(() => {
      if (this.muted) return;
      const n = p.notes[step % p.notes.length];
      this.playTone(n, p.tempo / 1000 * 0.9, p.type, p.vol);
      if (step % 2 === 0) this.playTone(n / 2, p.tempo / 1000 * 0.8, 'sine', p.vol * 0.8);
      step += 1;
    }, p.tempo);
  }

  playParry() {
    this.playTone(660, 0.12, 'triangle', 0.09, 0);
    this.playTone(990, 0.18, 'triangle', 0.09, 0.06);
  }

  playHit() {
    this.playTone(140, 0.14, 'sawtooth', 0.08, 0);
  }

  playFlash() {
    this.playTone(1400, 0.08, 'sine', 0.05, 0);
  }

  stop() {
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    this.currentMood = null;
  }
}

export const VintageAudio = new VintageAudioClass();
