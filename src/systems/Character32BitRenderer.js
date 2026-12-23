/**
 * Character32BitRenderer: Motor de pixel art 32 bits em escala nativa 1:1 (32x40 px por frame,
 * scale = 1.0 — ZERO distorção de pixels!) inspirado em Suikoden II e Breath of Fire IV:
 *
 *  - Silhuetas orgânicas (cabeça arredondada com queixo afinado, ombros curvados, tronco
 *    proporcional, braços e pernas naturais — zero blocos retangulares).
 *  - Sombreamento volumétrico em 3+ tons com luz vinda de cima/esquerda e sombras projetadas.
 *  - Sel-Out verdadeiro (contorno colorido seletivo derivado da cor de cada material).
 *  - Marcelo Lima (Dz): Dragão antropomórfico 32 bits com chifres curvos cor de osso, focinho
 *    esculpido, olhos ciano brilhantes, asas dracônicas recortadas e cauda sinuosa em S.
 */

export const CHAR32_W = 32;
export const CHAR32_H = 40;
export const CHAR32_DISPLAY_SCALE = 1; // 1:1 nativo = pixels 100% nítidos sem distorção!

// ---------------------------------------------------------------------------
// Utilitários de cor & Sel-Out (contorno colorido seletivo)
// ---------------------------------------------------------------------------
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

function selOutColor(hex, factor = 0.36, deep = false) {
  const [r, g, b] = hexToRgb(hex);
  const f = deep ? factor * 0.62 : factor;
  return rgbToHex(r * f * 0.92, g * f * 0.88, Math.min(255, b * f * 1.08 + (deep ? 6 : 4)));
}

// ---------------------------------------------------------------------------
// Buffer de Pixel 32x40 com formas orgânicas e Sel-Out automático
// ---------------------------------------------------------------------------
class PixelCanvas32 {
  constructor(w = CHAR32_W, h = CHAR32_H) {
    this.w = w;
    this.h = h;
    this.grid = new Array(w * h).fill(null);
  }

  px(x, y, col) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h || !col) return;
    this.grid[iy * this.w + ix] = col;
  }

  rect(x, y, w, h, col) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = Math.round(x + w);
    const y1 = Math.round(y + h);
    for (let iy = y0; iy < y1; iy += 1) {
      for (let ix = x0; ix < x1; ix += 1) this.px(ix, iy, col);
    }
  }

  hline(x, y, len, col) {
    this.rect(x, y, len, 1, col);
  }

  vline(x, y, len, col) {
    this.rect(x, y, 1, len, col);
  }

  /** Bloco volumétrico com cantos chanfrados (silhueta arredondada orgânica, não quadradona). */
  softRect(x, y, w, h, hi, base, shade, cutTop = true, cutBot = true) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const iw = Math.round(w);
    const ih = Math.round(h);
    for (let dy = 0; dy < ih; dy += 1) {
      for (let dx = 0; dx < iw; dx += 1) {
        if (cutTop && dy === 0 && (dx === 0 || dx === iw - 1)) continue;
        if (cutBot && dy === ih - 1 && (dx === 0 || dx === iw - 1)) continue;
        let col = base;
        if (dx === 0 || dy === 0) col = hi || base;
        if (dx === iw - 1 || dy === ih - 1) col = shade || base;
        this.px(x0 + dx, y0 + dy, col);
      }
    }
  }

  /** Desenha uma asa de dragão recortada em formato orgânico (arco superior + membrana). */
  dragonWing(anchorX, anchorY, dirSign, hi, bone, mem, lift = 0) {
    // dirSign: -1 = esquerda, +1 = direita
    const s = dirSign;
    const ay = anchorY + lift;
    // Osso superior curvado da asa
    this.px(anchorX + s * 1, ay, bone);
    this.px(anchorX + s * 2, ay - 1, hi);
    this.px(anchorX + s * 3, ay - 2, hi);
    this.px(anchorX + s * 4, ay - 3, hi);
    this.px(anchorX + s * 5, ay - 2, bone);
    this.px(anchorX + s * 6, ay - 1, bone);
    // Membrana interna recortada em arco
    this.px(anchorX + s * 1, ay + 1, mem);
    this.px(anchorX + s * 2, ay, mem);
    this.px(anchorX + s * 2, ay + 1, mem);
    this.px(anchorX + s * 2, ay + 2, mem);
    this.px(anchorX + s * 3, ay - 1, mem);
    this.px(anchorX + s * 3, ay, mem);
    this.px(anchorX + s * 3, ay + 1, mem);
    this.px(anchorX + s * 4, ay - 2, mem);
    this.px(anchorX + s * 4, ay - 1, mem);
    this.px(anchorX + s * 4, ay, mem);
    this.px(anchorX + s * 4, ay + 1, bone);
    this.px(anchorX + s * 5, ay - 1, mem);
    this.px(anchorX + s * 5, ay, mem);
    this.px(anchorX + s * 5, ay + 1, mem);
    this.px(anchorX + s * 6, ay, mem);
  }

  flushTo(ctx, ox, oy) {
    const { w, h, grid } = this;
    const out = grid.slice();

    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (grid[y * w + x]) continue;
        const down = y + 1 < h ? grid[(y + 1) * w + x] : null;
        const right = x + 1 < w ? grid[y * w + (x + 1)] : null;
        const up = y - 1 >= 0 ? grid[(y - 1) * w + x] : null;
        const left = x - 1 >= 0 ? grid[y * w + (x - 1)] : null;

        if (up || left) {
          out[y * w + x] = selOutColor(up || left, 0.34, true);
        } else if (down || right) {
          out[y * w + x] = selOutColor(down || right, 0.46, false);
        }
      }
    }

    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const col = out[y * w + x];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Desenho anatômico 32-bit orgânico em 32x40 (1:1 nativo)
// ---------------------------------------------------------------------------
function drawCharacter32Frame(ctx, ox, oy, cfg, dir, mode, step) {
  const g = new PixelCanvas32(CHAR32_W, CHAR32_H);

  const isWalk = mode === 'walk';
  const isIdle = mode === 'idle';
  const isAtk = mode === 'attack';
  const isDodge = mode === 'dodge';
  const isUlt = mode === 'ultimate';
  const isHurt = mode === 'hurt';
  const isDead = mode === 'dead';

  const breathe = isIdle && (step === 1 || step === 2) ? -1 : 0;
  const walkPhases = [
    { bob: 0, lLeg: 2, rLeg: -2, lArm: -2, rArm: 2 },
    { bob: -1, lLeg: 1, rLeg: -1, lArm: -1, rArm: 1 },
    { bob: 0, lLeg: 0, rLeg: 0, lArm: 0, rArm: 0 },
    { bob: 0, lLeg: -2, rLeg: 2, lArm: 2, rArm: -2 },
    { bob: -1, lLeg: -1, rLeg: 1, lArm: 1, rArm: -1 },
    { bob: 0, lLeg: 0, rLeg: 0, lArm: 0, rArm: 0 },
  ];
  const wp = isWalk ? walkPhases[step % walkPhases.length] : { bob: 0, lLeg: 0, rLeg: 0, lArm: 0, rArm: 0 };

  const cx = 16 + (isHurt ? (step % 2 ? 1 : -1) : 0);
  const torsoBob = breathe + wp.bob + (isAtk && step >= 1 && step <= 2 ? -1 : 0);

  if (isDead) {
    g.softRect(6, 30, 16, 6, cfg.shirtHi, cfg.shirt, cfg.shirtShade);
    g.softRect(20, 29, 7, 7, cfg.skinHi, cfg.skin, cfg.skinShade);
    g.flushTo(ctx, ox, oy);
    return;
  }

  const hairShade = selOutColor(cfg.hair, 0.62);
  const pantsHi = cfg.pantsHi || cfg.pants;
  const shoeHi = cfg.shoeTrim || cfg.shoes;
  const shoeShade = selOutColor(cfg.shoes, 0.58);

  // ---------------- ASAS & CAUDA DO DRAGÃO (ATRÁS EM DOWN E SIDE) ----------------
  if (cfg.isDragon) {
    const tailSway = isWalk ? (step % 2 ? 1 : -1) : (breathe ? 1 : 0);
    const wingBone = cfg.wingColor || '#5e6b85';
    const wingMem = cfg.wingMembrane || '#6b21a8';
    const wingHi = cfg.skinHi || '#b8c5dc';
    const lift = isUlt ? -2 : 0;

    if (dir === 'down') {
      g.dragonWing(cx - 4, 21 + torsoBob, -1, wingHi, wingBone, wingMem, lift);
      g.dragonWing(cx + 3, 21 + torsoBob, 1, wingHi, wingBone, wingMem, lift);
      // Cauda sinuosa saindo atrás à direita
      const ty = 29 + torsoBob;
      g.px(cx + 4, ty, cfg.skinShade);
      g.px(cx + 5, ty + 1, cfg.skin);
      g.px(cx + 6, ty + 1 + tailSway, cfg.skinHi);
      g.px(cx + 7, ty + tailSway, cfg.skin);
      g.px(cx + 8, ty - 1 + tailSway, cfg.accent || '#5ce1e6');
    } else if (dir === 'side') {
      g.dragonWing(cx - 3, 21 + torsoBob, -1, wingHi, wingBone, wingMem, lift);
      // Cauda curva em S atrás das costas
      const ty = 28 + torsoBob;
      g.hline(cx - 6, ty, 3, cfg.skin);
      g.hline(cx - 9, ty + 1, 4, cfg.skinShade);
      g.hline(cx - 10, ty + tailSway, 3, cfg.skinHi);
      g.px(cx - 11, ty - 1 + tailSway, cfg.skin);
      g.px(cx - 12, ty - 2 + tailSway, cfg.accent || '#5ce1e6');
    }
  }

  // ---------------- CAPA / SOBRETUDO ATRÁS ----------------
  if ((cfg.cape || cfg.coat) && dir !== 'up') {
    const capeCol = cfg.cape || cfg.coat;
    const capeShade = selOutColor(capeCol, 0.66);
    const sway = isWalk ? (step % 2 ? 1 : 0) : 0;
    if (dir === 'down') {
      g.softRect(cx - 6, 19 + torsoBob, 12, 13, capeCol, capeCol, capeShade, false, true);
    } else {
      g.softRect(cx - 5 - sway, 19 + torsoBob, 5, 13, capeCol, capeCol, capeShade, false, true);
    }
  }

  // ---------------- PERNAS SEPARADAS & TÊNIS (y: 28..37) ----------------
  const legY = 28 + torsoBob;
  if (dir === 'side') {
    const backX = cx - 2 + wp.rLeg;
    g.softRect(backX, legY, 3, 6, cfg.pants, cfg.pantsShade, selOutColor(cfg.pantsShade, 0.65), false, false);
    g.softRect(backX, legY + 5, 4, 3, cfg.shoes, shoeShade, shoeShade, false, true);
    const frontX = cx - 2 + wp.lLeg;
    g.softRect(frontX, legY, 4, 6, pantsHi, cfg.pants, cfg.pantsShade, false, false);
    g.softRect(frontX, legY + 5, 5, 3, shoeHi, cfg.shoes, shoeShade, false, true);
    if (cfg.shoeTrim) g.hline(frontX + 1, legY + 7, 3, cfg.shoeTrim);
  } else {
    const lyL = legY + (wp.lLeg > 0 ? -1 : 0);
    const lyR = legY + (wp.rLeg > 0 ? -1 : 0);
    g.softRect(cx - 4, lyL, 3, 6, pantsHi, cfg.pants, cfg.pantsShade, false, false);
    g.softRect(cx + 1, lyR, 3, 6, cfg.pants, cfg.pants, cfg.pantsShade, false, false);
    g.softRect(cx - 4, lyL + 5, 3, 3, shoeHi, cfg.shoes, shoeShade, false, true);
    g.softRect(cx + 1, lyR + 5, 3, 3, cfg.shoes, cfg.shoes, shoeShade, false, true);
    if (cfg.shoeTrim) {
      g.hline(cx - 4, lyL + 7, 3, cfg.shoeTrim);
      g.hline(cx + 1, lyR + 7, 3, cfg.shoeTrim);
    }
  }

  // ---------------- TRONCO ORGÂNICO COM OMBROS CURVADOS (y: 18..28) ----------------
  const tY = 18 + torsoBob;
  if (dir === 'side') {
    g.softRect(cx - 3, tY, 7, 10, cfg.shirtHi, cfg.shirt, cfg.shirtShade, true, false);
    if (cfg.shirtStripes) {
      g.hline(cx - 2, tY + 3, 5, cfg.shirtHi);
      g.hline(cx - 2, tY + 6, 5, cfg.shirtShade);
    }
    g.hline(cx - 3, tY + 9, 7, cfg.belt || cfg.pantsShade);
    if (cfg.collar) g.hline(cx - 1, tY, 4, cfg.collar);
  } else {
    // Ombros arredondados (10px) afinando suavemente na cintura (8px)
    g.softRect(cx - 5, tY, 10, 5, cfg.shirtHi, cfg.shirt, cfg.shirtShade, true, false);
    g.softRect(cx - 4, tY + 4, 8, 6, cfg.shirtHi, cfg.shirt, cfg.shirtShade, false, false);
    if (cfg.collar) {
      g.hline(cx - 2, tY, 4, cfg.collar);
      g.px(cx, tY + 1, cfg.collar);
    }
    if (cfg.shirtStripes) {
      g.hline(cx - 4, tY + 3, 8, cfg.shirtHi);
      g.hline(cx - 4, tY + 6, 8, cfg.shirtShade);
    } else {
      g.vline(cx - 2, tY + 3, 5, cfg.shirtShade);
      g.vline(cx + 1, tY + 4, 4, cfg.shirtShade);
    }
    if (cfg.badgeGold) g.rect(cx + 2, tY + 2, 2, 2, '#f6e05e');
    g.hline(cx - 4, tY + 9, 8, cfg.belt || cfg.pantsShade);
    g.px(cx, tY + 9, cfg.accent || '#f6e05e');
  }

  // Sobretudo na frente
  if (cfg.coat && dir !== 'side') {
    const coatShade = selOutColor(cfg.coat, 0.65);
    g.softRect(cx - 5, tY + 9, 3, 5, cfg.coat, cfg.coat, coatShade, false, true);
    g.softRect(cx + 2, tY + 9, 3, 5, cfg.coat, cfg.coat, coatShade, false, true);
  }

  // ---------------- BRAÇOS ARTICULADOS ----------------
  const atkReach = isAtk ? (step === 1 ? 3 : step === 2 ? 5 : 1) : 0;
  if (dir === 'side') {
    const armX = cx + Math.round(wp.lArm * 0.5) + atkReach;
    g.softRect(armX - 1, tY + 2, 3, 6, cfg.shirtHi, cfg.shirt, cfg.shirtShade, true, false);
    g.rect(armX - 1, tY + 7, 3, 2, cfg.skin);
  } else {
    const lArmY = tY + 1 + Math.round(wp.lArm * 0.5);
    const rArmY = tY + 1 + Math.round(wp.rArm * 0.5) - (isUlt ? 3 : 0);
    g.softRect(cx - 7, lArmY, 3, 6, cfg.shirtHi, cfg.shirt, cfg.shirtShade, true, false);
    g.rect(cx - 7, lArmY + 6, 2, 2, cfg.gauntletLeft ? '#c9935b' : cfg.skinHi);
    g.softRect(cx + 4, rArmY, 3, 6, cfg.shirt, cfg.shirt, cfg.shirtShade, true, false);
    g.rect(cx + 5, rArmY + 6, 2, 2, cfg.skin);
  }

  // ---------------- PESCOÇO & CABEÇA ORGÂNICA (y: 6..18) ----------------
  const hY = 7 + torsoBob;
  g.hline(cx - 1, hY + 10, 2, cfg.skinShade);

  if (cfg.isDragon) {
    // DRAGÃO 32-BIT (Marcelo Lima / Dz): rosto em formato de escudo/V (mandíbula afilada,
    // sobrancelhas dracônicas marcadas, espinhos laterais, chifres curvos imponentes — ZERO focinho de porco!)
    const hornHi = '#fff7e6';
    const hornBase = '#e2c9a0';
    const hornShade = '#8c7252';
    const jawCol = '#cbd5e1'; // queixo/papo mais claro de dragão

    // Chifres dracônicos maiores e imponentes curvando para cima e para trás
    if (dir === 'side') {
      g.px(cx - 2, hY, hornBase);
      g.px(cx - 3, hY - 1, hornHi);
      g.px(cx - 4, hY - 2, hornHi);
      g.px(cx - 5, hY - 3, hornHi);
      g.px(cx - 6, hY - 3, hornBase);
      g.px(cx - 7, hY - 2, hornShade);
      // Segundo chifre ao fundo
      g.px(cx, hY - 1, hornBase);
      g.px(cx - 1, hY - 2, hornShade);
    } else {
      // Chifre esquerdo curvando para cima-fora
      g.px(cx - 4, hY, hornBase);
      g.px(cx - 5, hY - 1, hornHi);
      g.px(cx - 6, hY - 2, hornHi);
      g.px(cx - 7, hY - 3, hornHi);
      g.px(cx - 8, hY - 3, hornBase);
      g.px(cx - 8, hY - 2, hornShade);
      // Chifre direito curvando para cima-fora
      g.px(cx + 3, hY, hornBase);
      g.px(cx + 4, hY - 1, hornHi);
      g.px(cx + 5, hY - 2, hornHi);
      g.px(cx + 6, hY - 3, hornHi);
      g.px(cx + 7, hY - 3, hornBase);
      g.px(cx + 7, hY - 2, hornShade);
    }

    if (dir === 'up') {
      g.softRect(cx - 5, hY, 10, 10, cfg.skinHi, cfg.skin, cfg.skinShade, true, true);
      g.px(cx, hY - 1, cfg.accent || '#5ce1e6');
      g.px(cx, hY + 2, cfg.accent || '#5ce1e6');
      g.px(cx, hY + 5, cfg.accent || '#5ce1e6');
      g.px(cx, hY + 8, cfg.skinShade);
    } else if (dir === 'side') {
      // Crânio + mandíbula longa/afilada de dragão em perfil
      g.softRect(cx - 4, hY, 8, 9, cfg.skinHi, cfg.skin, cfg.skinShade, true, true);
      // Focinho pontudo de dragão (triangular, não redondo)
      g.hline(cx + 3, hY + 4, 4, cfg.skinHi);
      g.hline(cx + 3, hY + 5, 5, cfg.skin);
      g.hline(cx + 3, hY + 6, 4, cfg.skin);
      g.hline(cx + 2, hY + 7, 4, jawCol); // mandíbula inferior clara
      // Crista/espinho na nuca
      g.px(cx - 5, hY + 3, cfg.skinHi);
      g.px(cx - 5, hY + 6, cfg.skinShade);
      // Olho ciano feroz sob sobrancelha dracônica
      g.hline(cx, hY + 2, 3, cfg.skinShade);
      g.rect(cx + 1, hY + 3, 2, 2, cfg.eyeColor || '#38bdf8');
      g.px(cx + 1, hY + 3, '#ffffff');
    } else {
      // Vista frontal: crânio largo em cima afinando em V no queixo (escudo dracônico!)
      g.softRect(cx - 5, hY, 10, 7, cfg.skinHi, cfg.skin, cfg.skinShade, true, false);
      // Mandíbula afinada em V (8px -> 6px -> 4px)
      g.hline(cx - 4, hY + 7, 8, cfg.skin);
      g.hline(cx - 3, hY + 8, 6, jawCol);
      g.hline(cx - 2, hY + 9, 4, cfg.skinShade);
      // Pequenos espinhos/barbatanas laterais nas bochechas (clássico de dragão!)
      g.px(cx - 6, hY + 4, cfg.skinHi);
      g.px(cx - 6, hY + 5, cfg.skinShade);
      g.px(cx + 5, hY + 4, cfg.skin);
      g.px(cx + 5, hY + 5, cfg.skinShade);
      // Crista central ciano no topo da testa
      g.px(cx, hY - 1, cfg.accent || '#5ce1e6');
      g.px(cx, hY, cfg.skinHi);
      g.px(cx, hY + 1, cfg.accent || '#5ce1e6');
      // Sobrancelhas marcadas em V + olhos ciano brilhantes (expressão heroica de dragão!)
      g.hline(cx - 4, hY + 3, 3, cfg.skinShade);
      g.hline(cx + 1, hY + 3, 3, cfg.skinShade);
      g.rect(cx - 4, hY + 4, 2, 2, cfg.eyeColor || '#38bdf8');
      g.rect(cx + 2, hY + 4, 2, 2, cfg.eyeColor || '#38bdf8');
      g.px(cx - 4, hY + 4, '#ffffff');
      g.px(cx + 2, hY + 4, '#ffffff');
      // Sorriso/presinha sutil (zero focinho de porco!)
      g.hline(cx - 2, hY + 7, 4, cfg.skinShade);
      g.px(cx - 2, hY + 8, '#ffffff');
      g.px(cx + 1, hY + 8, '#ffffff');
    }
  } else if (cfg.hooded) {
    g.softRect(cx - 5, hY - 1, 10, 11, cfg.shirtHi, cfg.shirt, cfg.shirtShade, true, true);
    g.softRect(cx - 3, hY + 2, 6, 7, '#0f1024', '#0f1024', '#0f1024', true, true);
    if (dir !== 'up') {
      g.rect(cx - 2, hY + 4, 2, 2, '#dbeeff');
      g.rect(cx + 1, hY + 4, 2, 2, '#dbeeff');
      g.px(cx - 2, hY + 4, '#ffffff');
      g.px(cx + 1, hY + 4, '#ffffff');
    }
  } else {
    // Cabeça humana arredondada (queixo afinado, sem cara de cubo!)
    const hw = dir === 'side' ? 8 : 9;
    const hx = dir === 'side' ? cx - 4 : cx - 4;
    g.softRect(hx, hY + 1, hw, 9, cfg.skinHi, cfg.skin, cfg.skinShade, true, true);

    if (dir === 'down') {
      g.rect(cx - 3, hY + 5, 2, 2, cfg.eyeColor || '#1e293b');
      g.rect(cx + 1, hY + 5, 2, 2, cfg.eyeColor || '#1e293b');
      g.px(cx - 3, hY + 5, '#ffffff');
      g.px(cx + 1, hY + 5, '#ffffff');
    } else if (dir === 'side') {
      g.rect(cx + 2, hY + 5, 2, 2, cfg.eyeColor || '#1e293b');
      g.px(cx + 2, hY + 5, '#ffffff');
    }

    if (cfg.glasses && dir !== 'up') {
      const gx = dir === 'side' ? cx + 1 : cx - 3;
      const gw = dir === 'side' ? 3 : 7;
      g.hline(gx, hY + 5, gw, '#e2e8f0');
    }

    // Cabelo orgânico em mechas arredondadas
    if (dir === 'up') {
      g.softRect(cx - 5, hY, 10, 10, cfg.hairHi, cfg.hair, hairShade, true, true);
      g.vline(cx - 2, hY + 2, 6, cfg.hairHi);
      if (cfg.hairStyle === 'long') g.softRect(cx - 5, hY + 8, 10, 6, cfg.hairHi, cfg.hair, hairShade, false, true);
    } else {
      g.softRect(hx - 1, hY - 1, hw + 2, 5, cfg.hairHi, cfg.hair, hairShade, true, false);
      g.px(hx + 1, hY + 4, cfg.hair);
      g.px(hx + hw - 2, hY + 4, hairShade);
      if (cfg.hairStyle === 'spiky') {
        g.px(cx - 2, hY - 2, cfg.hairHi);
        g.px(cx + 1, hY - 2, cfg.hair);
      } else if (cfg.hairStyle === 'long') {
        g.vline(hx - 1, hY + 4, 8, cfg.hair);
        if (dir === 'down') g.vline(hx + hw, hY + 4, 8, hairShade);
      }
    }

    if (cfg.headband) g.hline(hx, hY + 2, hw, cfg.headband);
    if (cfg.headphones) {
      g.rect(hx - 1, hY + 4, 2, 3, cfg.accent || '#5ce1e6');
      if (dir !== 'side') g.rect(hx + hw - 1, hY + 4, 2, 3, cfg.accent || '#5ce1e6');
    }
    if (cfg.guardCap) {
      g.softRect(hx - 1, hY - 2, hw + 2, 4, '#3b5284', '#1e3a5f', '#13243d', true, false);
      g.hline(hx - 1, hY + 1, hw + 3, '#0f172a');
      g.px(cx, hY - 1, '#f6e05e');
    }
    if (cfg.neonCrown) {
      // Coroa neon de 6 pontas flutuando acima da cabeça de Medeiros
      g.hline(cx - 4, hY - 3, 8, '#5ce1e6');
      g.px(cx - 4, hY - 4, '#c084fc');
      g.px(cx - 2, hY - 5, '#5ce1e6');
      g.px(cx, hY - 5, '#ffffff');
      g.px(cx + 2, hY - 5, '#5ce1e6');
      g.px(cx + 4, hY - 4, '#c084fc');
    }
  }

  // ---------------- ASAS & CAUDA NAS COSTAS (dir === 'up') ----------------
  if (cfg.isDragon && dir === 'up') {
    const tailSway = isWalk ? (step % 2 ? 1 : -1) : (breathe ? 1 : 0);
    const wingBone = cfg.wingColor || '#5e6b85';
    const wingMem = cfg.wingMembrane || '#6b21a8';
    const wingHi = cfg.skinHi || '#b8c5dc';
    const lift = isUlt ? -2 : 0;
    // Asas recortadas nas costas (formato real de dragão!)
    g.dragonWing(cx - 2, tY + 4, -1, wingHi, wingBone, wingMem, lift);
    g.dragonWing(cx + 1, tY + 4, 1, wingHi, wingBone, wingMem, lift);
    // Cauda sinuosa em S descendo pelo centro
    g.px(cx, tY + 9, cfg.skinHi);
    g.px(cx, tY + 10, cfg.skin);
    g.px(cx + tailSway, tY + 11, cfg.skin);
    g.px(cx + tailSway, tY + 12, cfg.skinShade);
    g.px(cx + tailSway * 2, tY + 13, cfg.skinHi);
    g.px(cx + tailSway * 2, tY + 14, cfg.accent || '#5ce1e6');
  }

  // Capa atrás na vista de costas
  if ((cfg.cape || cfg.coat) && dir === 'up') {
    const capeCol = cfg.cape || cfg.coat;
    const capeShade = selOutColor(capeCol, 0.65);
    g.softRect(cx - 5, tY + 1, 10, 14, capeCol, capeCol, capeShade, true, true);
  }

  // Modo Renascimento Holográfico (Jason após renascer / variantes holográficas)
  if (cfg.isHolo) {
    // Ombreiras de luz sólida
    g.hline(cx - 6, tY, 3, '#e0f2fe');
    g.hline(cx - 6, tY + 1, 3, '#38bdf8');
    g.hline(cx + 3, tY, 3, '#e0f2fe');
    g.hline(cx + 3, tY + 1, 3, '#38bdf8');
    // Núcleo de convicção no peito + linhas de circuito
    if (dir !== 'up') {
      g.px(cx - 1, tY + 3, '#ffffff');
      g.px(cx, tY + 3, '#7dd3fc');
      g.px(cx - 1, tY + 4, '#38bdf8');
      g.px(cx, tY + 4, '#ffffff');
      // Escudo holográfico de luz sólida no antebraço esquerdo
      g.vline(cx - 8, tY + 2, 8, '#38bdf8');
      g.vline(cx - 7, tY + 3, 6, '#e0f2fe');
      g.px(cx - 8, tY + 5, '#ffffff');
    }
    // Partículas de energia holográfica flutuando
    g.px(cx + 7, tY + ((step + 1) % 4) * 2, '#7dd3fc');
    g.px(cx - 7, hY + (step % 3) * 2, '#e0f2fe');
  }

  // Efeitos de combate
  if (isAtk && (step === 1 || step === 2)) {
    const slashCol = cfg.accent || '#5ce1e6';
    if (dir === 'side') {
      g.hline(cx + 5, tY + 3, 5, '#ffffff');
      g.hline(cx + 4, tY + 4, 6, slashCol);
    } else if (dir === 'down') {
      g.hline(cx - 5, tY + 11, 10, slashCol);
      g.hline(cx - 3, tY + 10, 6, '#ffffff');
    } else {
      g.hline(cx - 5, hY - 3, 10, slashCol);
    }
  }
  if (isUlt) {
    const aura = cfg.accent || '#f6e05e';
    g.px(cx - 9, tY + (step % 3) * 3, aura);
    g.px(cx + 9, tY + ((step + 1) % 3) * 3, aura);
    g.px(cx, hY - 4, '#ffffff');
  }
  if (isDodge) {
    g.vline(cx - 7, tY + 2, 8, cfg.accent || '#5ce1e6');
  }

  g.flushTo(ctx, ox, oy);
}

// ---------------------------------------------------------------------------
// API Pública do Módulo
// ---------------------------------------------------------------------------
export const RANDOM_NPC_32_VARIANTS = [
  {
    skin: '#f2c199', skinHi: '#ffdcbe', skinShade: '#c98f65',
    hair: '#3b2417', hairHi: '#6b442d', hairStyle: 'messy', eyeColor: '#1e3a5f',
    shirt: '#4a88d4', shirtHi: '#7cb0f0', shirtShade: '#2c5894', collar: '#ffffff',
    pants: '#334155', pantsShade: '#1e293b', shoes: '#262b38', shoeTrim: '#cbd5e1',
  },
  {
    skin: '#d99e73', skinHi: '#f0bb93', skinShade: '#a86e46',
    hair: '#1c1917', hairHi: '#44403c', hairStyle: 'short', eyeColor: '#1e293b',
    guardCap: true, badgeGold: true,
    shirt: '#264270', shirtHi: '#3d639e', shirtShade: '#162847', collar: '#e2e8f0', belt: '#111827',
    pants: '#1e293b', pantsShade: '#0f172a', shoes: '#11131a', shoeTrim: '#475569', accent: '#f6e05e',
  },
  {
    skin: '#e8b38a', skinHi: '#fad0ae', skinShade: '#bc8157',
    hair: '#4a2130', hairHi: '#7a3c52', hairStyle: 'long', eyeColor: '#4c1d95',
    shirt: '#d96459', shirtHi: '#f28c82', shirtShade: '#9c3b32', collar: '#fef3c7',
    pants: '#3b4252', pantsShade: '#242933', shoes: '#362926', shoeTrim: '#fde68a',
  },
  {
    skin: '#f5cbb0', skinHi: '#ffe5d4', skinShade: '#cc9c7e',
    hair: '#5c4b43', hairHi: '#8a746a', hairStyle: 'long', eyeColor: '#2d3748',
    glasses: true,
    shirt: '#4f7a58', shirtHi: '#73a37d', shirtShade: '#315238', collar: '#f7f3e4',
    pants: '#44403c', pantsShade: '#292524', shoes: '#2e241f', shoeTrim: '#d6d3d1',
  },
];

export const Character32BitRenderer = {
  generateHeroSheet(scene, texKey, cfg) {
    const cols = 8;
    const rows = 9;
    if (scene.textures.exists(texKey)) scene.textures.remove(texKey);
    const canvasTex = scene.textures.createCanvas(texKey, cols * CHAR32_W, rows * CHAR32_H);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cols * CHAR32_W, rows * CHAR32_H);

    for (let i = 0; i < 4; i += 1) drawCharacter32Frame(ctx, i * CHAR32_W, 0 * CHAR32_H, cfg, 'down', 'idle', i);
    for (let i = 0; i < 6; i += 1) drawCharacter32Frame(ctx, i * CHAR32_W, 1 * CHAR32_H, cfg, 'down', 'walk', i);
    for (let i = 0; i < 4; i += 1) drawCharacter32Frame(ctx, i * CHAR32_W, 2 * CHAR32_H, cfg, 'up', 'idle', i);
    for (let i = 0; i < 6; i += 1) drawCharacter32Frame(ctx, i * CHAR32_W, 3 * CHAR32_H, cfg, 'up', 'walk', i);
    for (let i = 0; i < 4; i += 1) drawCharacter32Frame(ctx, i * CHAR32_W, 4 * CHAR32_H, cfg, 'side', 'idle', i);
    for (let i = 0; i < 6; i += 1) drawCharacter32Frame(ctx, i * CHAR32_W, 5 * CHAR32_H, cfg, 'side', 'walk', i);
    for (let i = 0; i < 4; i += 1) drawCharacter32Frame(ctx, i * CHAR32_W, 6 * CHAR32_H, cfg, 'down', 'attack', i);
    for (let i = 0; i < 4; i += 1) drawCharacter32Frame(ctx, (4 + i) * CHAR32_W, 6 * CHAR32_H, cfg, 'up', 'attack', i);
    for (let i = 0; i < 4; i += 1) drawCharacter32Frame(ctx, i * CHAR32_W, 7 * CHAR32_H, cfg, 'side', 'attack', i);
    for (let i = 0; i < 2; i += 1) drawCharacter32Frame(ctx, (4 + i) * CHAR32_W, 7 * CHAR32_H, cfg, 'down', 'dodge', i);
    for (let i = 0; i < 2; i += 1) drawCharacter32Frame(ctx, (6 + i) * CHAR32_W, 7 * CHAR32_H, cfg, 'side', 'dodge', i);
    for (let i = 0; i < 4; i += 1) drawCharacter32Frame(ctx, i * CHAR32_W, 8 * CHAR32_H, cfg, 'down', 'ultimate', i);
    for (let i = 0; i < 2; i += 1) drawCharacter32Frame(ctx, (4 + i) * CHAR32_W, 8 * CHAR32_H, cfg, 'down', 'hurt', i);
    for (let i = 0; i < 2; i += 1) drawCharacter32Frame(ctx, (6 + i) * CHAR32_W, 8 * CHAR32_H, cfg, 'down', 'dead', i);

    canvasTex.refresh();
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        canvasTex.add(r * cols + c, 0, c * CHAR32_W, r * CHAR32_H, CHAR32_W, CHAR32_H);
      }
    }
    if (typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
      canvasTex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  },

  generateRandomNpcSheet(scene, texKey = 'npc_random') {
    const cols = 4;
    const rows = RANDOM_NPC_32_VARIANTS.length;
    if (scene.textures.exists(texKey)) scene.textures.remove(texKey);
    const canvasTex = scene.textures.createCanvas(texKey, cols * CHAR32_W, rows * CHAR32_H);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cols * CHAR32_W, rows * CHAR32_H);

    RANDOM_NPC_32_VARIANTS.forEach((cfg, r) => {
      drawCharacter32Frame(ctx, 0 * CHAR32_W, r * CHAR32_H, cfg, 'down', 'idle', 0);
      drawCharacter32Frame(ctx, 1 * CHAR32_W, r * CHAR32_H, cfg, 'down', 'walk', 3);
      drawCharacter32Frame(ctx, 2 * CHAR32_W, r * CHAR32_H, cfg, 'side', 'walk', 0);
      drawCharacter32Frame(ctx, 3 * CHAR32_W, r * CHAR32_H, cfg, 'side', 'walk', 3);
    });

    canvasTex.refresh();
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        canvasTex.add(r * cols + c, 0, c * CHAR32_W, r * CHAR32_H, CHAR32_W, CHAR32_H);
      }
    }
    if (typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
      canvasTex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  },

  /**
   * Gera um sprite individual 32-bit (32x40, Sel-Out volumétrico) para variantes,
   * chefes espelho e personagens do epílogo, com suporte opcional a acessórios extras.
   */
  generateSingle32BitSprite(scene, texKey, cfg, overlayFn = null) {
    if (scene.textures.exists(texKey)) return;
    const canvasTex = scene.textures.createCanvas(texKey, CHAR32_W, CHAR32_H);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, CHAR32_W, CHAR32_H);
    drawCharacter32Frame(ctx, 0, 0, cfg, 'down', 'idle', 0);
    if (typeof overlayFn === 'function') {
      overlayFn(ctx, CHAR32_W, CHAR32_H);
    }
    canvasTex.refresh();
    if (typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
      canvasTex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  },
};
