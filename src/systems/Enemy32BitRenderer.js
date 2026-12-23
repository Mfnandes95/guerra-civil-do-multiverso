/**
 * Enemy32BitRenderer: Motor de pixel art 32 bits (Sel-Out + sombreamento volumétrico em 3 tons)
 * para TODOS os inimigos e chefes do jogo:
 *
 *  Inimigos comuns (32x32, 4x3 = 12 frames: 0..3 idle, 4..7 attack, 8..11 hurt):
 *   - enemy_fragmento, enemy_eco_tinta, enemy_rascunho, enemy_sentinela,
 *     enemy_sussurro, enemy_espectro, enemy_papel_cortante
 *
 *  Chefes & Entidades Cósmicas (48x48, 4x3 = 12 frames / 4x1 = 4 frames):
 *   - boss_fragmento (Colosso de concreto armado, vergalhão torto e fios de alta tensão — Cena 11)
 *   - boss_guardiao  (Guardião do Grimório / Forja — Cap. 2 & Ep. 2)
 *   - arquiteto_vision (O Arquiteto — Cenas 10 & 20)
 */

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

function selOut(hex, f = 0.36, deep = false) {
  const [r, g, b] = hexToRgb(hex);
  const k = deep ? f * 0.62 : f;
  return rgbToHex(r * k * 0.92, g * k * 0.88, Math.min(255, b * k * 1.08 + (deep ? 6 : 4)));
}

class PixelBuf {
  constructor(w, h) {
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

  soft(x, y, w, h, hi, base, shade, cutTop = true, cutBot = true) {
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

  circle(cx, cy, r, hi, base, shade) {
    const r2 = r * r;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        if (dx * dx + dy * dy > r2) continue;
        let col = base;
        if (dx + dy < -r * 0.45) col = hi;
        else if (dx + dy > r * 0.55) col = shade;
        this.px(cx + dx, cy + dy, col);
      }
    }
  }

  flushTo(ctx, ox, oy, flashWhite = false) {
    const { w, h, grid } = this;
    const out = grid.slice();
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (grid[y * w + x]) continue;
        const down = y + 1 < h ? grid[(y + 1) * w + x] : null;
        const right = x + 1 < w ? grid[y * w + (x + 1)] : null;
        const up = y - 1 >= 0 ? grid[(y - 1) * w + x] : null;
        const left = x - 1 >= 0 ? grid[y * w + (x - 1)] : null;
        if (up || left) out[y * w + x] = selOut(up || left, 0.34, true);
        else if (down || right) out[y * w + x] = selOut(down || right, 0.46, false);
      }
    }
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const col = out[y * w + x];
        if (!col) continue;
        ctx.fillStyle = flashWhite ? '#ffffff' : col;
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Desenho dos Inimigos Comuns (32x32)
// ---------------------------------------------------------------------------
function drawEnemy32(ctx, ox, oy, kind, row, col) {
  const g = new PixelBuf(32, 32);
  const isAtk = row === 1;
  const isHurt = row === 2;
  const bob = Math.round(Math.sin((col / 4) * Math.PI * 2) * 1.5);
  const cx = 16 + (isHurt ? (col % 2 ? 2 : -2) : 0);
  const cy = 16 + bob;

  if (kind === 'enemy_fragmento') {
    // Golem de concreto/obsidiana rachado com núcleo roxo pulsante
    g.soft(cx - 7, cy - 8, 14, 15, '#94a3b8', '#64748b', '#334155');
    g.soft(cx - 5, cy - 5, 10, 9, '#475569', '#334155', '#1e293b');
    // Núcleo dimensional roxo
    g.circle(cx, cy - 1, isAtk ? 3.8 : 2.8, '#ffffff', '#c084fc', '#7e22ce');
    // Pedrinhas orbitando
    const a = (col / 4) * Math.PI * 2;
    g.soft(cx + Math.cos(a) * 10 - 1, cy + Math.sin(a) * 6 - 1, 3, 3, '#cbd5e1', '#64748b', '#334155', false, false);
    g.soft(cx - Math.cos(a) * 10 - 1, cy - Math.sin(a) * 6 - 1, 3, 3, '#cbd5e1', '#64748b', '#334155', false, false);
  } else if (kind === 'enemy_eco_tinta') {
    // Espectro de tinta viva do caderno com olhos ciano brilhantes
    g.circle(cx, cy - 3, 7, '#4c3b6e', '#261b3d', '#120b21');
    g.soft(cx - 6, cy + 1, 12, 8, '#342454', '#1d1333', '#0e081a', false, true);
    // Gotas de tinta na base
    g.rect(cx - 5, cy + 8 + (col % 2), 2, 3, '#1d1333');
    g.rect(cx + 3, cy + 8 + ((col + 1) % 2), 2, 3, '#1d1333');
    // Olhos ciano brilhantes
    g.rect(cx - 4, cy - 4, 3, 2, '#38bdf8');
    g.rect(cx + 1, cy - 4, 3, 2, '#38bdf8');
    g.px(cx - 4, cy - 4, '#ffffff');
    g.px(cx + 1, cy - 4, '#ffffff');
    if (isAtk) {
      g.rect(cx - 9, cy - 1, 3, 5, '#5ce1e6');
      g.rect(cx + 6, cy - 1, 3, 5, '#5ce1e6');
    }
  } else if (kind === 'enemy_rascunho') {
    // Criatura de papel rascunho amassado com garras de grafite
    g.soft(cx - 7, cy - 7, 14, 14, '#fef9eb', '#e8dfc5', '#b8ab8c');
    // Linhas azuis de caderno + olhos rabiscados
    g.rect(cx - 5, cy - 4, 10, 1, '#93c5fd');
    g.rect(cx - 5, cy + 2, 10, 1, '#93c5fd');
    g.rect(cx - 4, cy - 3, 2, 3, '#1e293b');
    g.rect(cx + 2, cy - 3, 2, 3, '#1e293b');
    g.px(cx - 4, cy - 3, '#5ce1e6');
    g.px(cx + 2, cy - 3, '#5ce1e6');
    // Garras de grafite
    const reach = isAtk ? 3 : 0;
    g.soft(cx - 10 - reach, cy - 1, 4, 5, '#94a3b8', '#475569', '#1e293b');
    g.soft(cx + 6 + reach, cy - 1, 4, 5, '#94a3b8', '#475569', '#1e293b');
  } else if (kind === 'enemy_sentinela') {
    // Drone Sentinela da Estática (olho mecânico com anel metálico e faíscas)
    g.circle(cx, cy, 8, '#cbd5e1', '#64748b', '#334155');
    g.circle(cx, cy, 5, '#1e293b', '#0f172a', '#090d16');
    g.circle(cx, cy, isAtk ? 3.2 : 2.3, '#fecaca', '#ef4444', '#991b1b');
    g.px(cx - 1, cy - 1, '#ffffff');
    // Aletas laterais
    g.soft(cx - 11, cy - 3, 3, 6, '#7dd3fc', '#0284c7', '#0c4a6e');
    g.soft(cx + 8, cy - 3, 3, 6, '#7dd3fc', '#0284c7', '#0c4a6e');
    if (isAtk || col % 2 === 0) {
      g.px(cx - 12, cy - 4, '#e0f2fe');
      g.px(cx + 11, cy + 3, '#e0f2fe');
    }
  } else if (kind === 'enemy_sussurro') {
    // Sussurro sombrio encapuzado com olhos dourados
    g.soft(cx - 6, cy - 9, 12, 11, '#6b21a8', '#4c1d95', '#2e1065');
    g.soft(cx - 4, cy - 6, 8, 6, '#140624', '#0b0314', '#0b0314');
    g.soft(cx - 7, cy + 1, 14, 9, '#581c87', '#3b0764', '#1e0538', false, true);
    g.rect(cx - 3, cy - 4, 2, 2, '#f6e05e');
    g.rect(cx + 1, cy - 4, 2, 2, '#f6e05e');
  } else if (kind === 'enemy_espectro') {
    // Espectro blindado do Vazio com elmo chifrudo e lâmina magenta
    g.soft(cx - 5, cy - 9, 10, 8, '#818cf8', '#4f46e5', '#312e81');
    g.px(cx - 6, cy - 10, '#c7d2fe');
    g.px(cx + 5, cy - 10, '#c7d2fe');
    g.soft(cx - 6, cy - 1, 12, 11, '#4338ca', '#312e81', '#1e1b4b');
    g.rect(cx - 3, cy - 6, 2, 2, '#f472b6');
    g.rect(cx + 1, cy - 6, 2, 2, '#f472b6');
    if (isAtk) {
      g.soft(cx + 6, cy - 5, 4, 12, '#fbcfe8', '#ec4899', '#9d174d');
    }
  } else {
    // enemy_papel_cortante: lâmina origami giratória com selo vermelho
    const spin = col % 2 === 0;
    g.soft(cx - (spin ? 9 : 6), cy - (spin ? 5 : 8), spin ? 18 : 12, spin ? 10 : 16, '#ffffff', '#f1e8d2', '#b8ab8c');
    g.circle(cx, cy, 2.5, '#fca5a5', '#ef4444', '#991b1b');
    g.px(cx - 8, cy, '#5ce1e6');
    g.px(cx + 7, cy, '#5ce1e6');
  }

  g.flushTo(ctx, ox, oy, isHurt && col % 2 === 1);
}

// ---------------------------------------------------------------------------
// Desenho dos Chefes & Entidades Cósmicas (48x48)
// ---------------------------------------------------------------------------
function drawBoss48(ctx, ox, oy, kind, row, col) {
  const g = new PixelBuf(48, 48);
  const isAtk = row === 1;
  const isP3 = row === 2;
  const bob = Math.round(Math.sin((col / 4) * Math.PI * 2) * 1.5);
  const cx = 24;
  const cy = 24 + bob;

  if (kind === 'boss_fragmento') {
    // O FRAGMENTO: 3m de concreto armado, vergalhão torto e fios de alta tensão vivos!
    // Vergalhões saindo dos ombros
    g.rect(cx - 18, cy - 16, 2, 9, '#9a5838');
    g.rect(cx + 16, cy - 17, 2, 10, '#9a5838');
    g.rect(cx - 19, cy - 17, 4, 2, '#c2744a');
    g.rect(cx + 15, cy - 18, 4, 2, '#c2744a');

    // Tronco colossal de concreto rachado
    g.soft(cx - 14, cy - 12, 28, 26, '#cbd5e1', '#788496', '#3f4959');
    // Cabeça angular de concreto
    g.soft(cx - 8, cy - 20, 16, 10, '#e2e8f0', '#94a3b8', '#475569');
    // Olhos ferozes vermelho-neon
    g.rect(cx - 5, cy - 16, 3, 2, '#ff4d6d');
    g.rect(cx + 2, cy - 16, 3, 2, '#ff4d6d');
    g.px(cx - 5, cy - 16, '#ffffff');
    g.px(cx + 2, cy - 16, '#ffffff');

    // Núcleo dimensional pulsante no peito
    const coreR = isAtk || isP3 ? 6 : 4.6;
    g.circle(cx, cy - 1, coreR, '#ffffff', isP3 ? '#ff4d6d' : '#c084fc', '#6b21a8');

    // Punhos gigantes de concreto
    const punch = isAtk ? 4 : 0;
    g.soft(cx - 21, cy - 4 + punch, 8, 12, '#cbd5e1', '#64748b', '#334155');
    g.soft(cx + 13, cy - 4 + punch, 8, 12, '#cbd5e1', '#64748b', '#334155');
    // Pernas pesadas
    g.soft(cx - 11, cy + 13, 8, 8, '#94a3b8', '#475569', '#1e293b');
    g.soft(cx + 3, cy + 13, 8, 8, '#94a3b8', '#475569', '#1e293b');

    // Fios de alta tensão faíscando em ciano!
    const sparkCol = col % 2 === 0 ? '#5ce1e6' : '#ffffff';
    g.px(cx - 17, cy - 14, sparkCol);
    g.px(cx + 17, cy - 13, sparkCol);
    if (isAtk || isP3) {
      g.px(cx - 13, cy + 2, '#e879f9');
      g.px(cx + 13, cy + 2, '#e879f9');
    }
  } else if (kind === 'boss_guardiao') {
    // GUARDIÃO DO GRIMÓRIO / FORJA: cavaleiro espectral blindado com correntes douradas e chama roxa
    const flameCol = isP3 ? '#ff4d6d' : '#c084fc';
    // Capa / aura espectral
    g.soft(cx - 15, cy - 12, 30, 30, '#4c1d95', '#2e1065', '#140624');
    // Ombreiras de ferro negro com detalhes dourados
    g.soft(cx - 19, cy - 10, 9, 10, '#64748b', '#334155', '#0f172a');
    g.soft(cx + 10, cy - 10, 9, 10, '#64748b', '#334155', '#0f172a');
    g.rect(cx - 18, cy - 9, 7, 2, '#f6e05e');
    g.rect(cx + 11, cy - 9, 7, 2, '#f6e05e');
    // Elmo com chifres + 3º olho
    g.soft(cx - 7, cy - 20, 14, 12, '#475569', '#1e293b', '#090d16');
    g.rect(cx - 10, cy - 22, 3, 5, '#f6e05e');
    g.rect(cx + 7, cy - 22, 3, 5, '#f6e05e');
    g.circle(cx, cy - 14, 2.6, '#ffffff', flameCol, '#6b21a8');
    // Peitoral com selo rúnico
    g.soft(cx - 10, cy - 8, 20, 18, '#475569', '#1e293b', '#0f172a');
    g.circle(cx, cy, isAtk ? 4.5 : 3.2, '#fef08a', flameCol, '#6b21a8');
    // Lâmina espectral no ataque
    if (isAtk || isP3) {
      g.soft(cx + 16, cy - 14, 4, 22, '#ffffff', flameCol, '#6b21a8');
    }
  } else {
    // arquiteto_vision: O Arquiteto (entidade geométrica obsidiana + halo verde wireframe)
    // Halo geométrico verde neon atrás da cabeça
    g.rect(cx - 16, cy - 20, 32, 1, '#4ade80');
    g.rect(cx - 16, cy - 4, 32, 1, '#4ade80');
    g.rect(cx - 16, cy - 20, 1, 16, '#4ade80');
    g.rect(cx + 15, cy - 20, 1, 16, '#4ade80');
    // Manto cósmico angular
    g.soft(cx - 12, cy - 10, 24, 28, '#3b0764', '#1f0a36', '#0b0314');
    // Elmo angular obsidiana + visor carmesim
    g.soft(cx - 8, cy - 20, 16, 13, '#581c87', '#220c3b', '#0b0314');
    g.rect(cx - 5, cy - 15, 10, 4, '#05020a');
    g.rect(cx - 4, cy - 14, 3, 2, '#ff4d6d');
    g.rect(cx + 1, cy - 14, 3, 2, '#ff4d6d');
    g.px(cx - 4, cy - 14, '#ffffff');
    g.px(cx + 1, cy - 14, '#ffffff');
    // Fluxo de dados verde no peito
    g.rect(cx - 1, cy - 5 + (col % 3) * 3, 2, 6, '#4ade80');
  }

  g.flushTo(ctx, ox, oy, row === 2 && kind !== 'boss_guardiao' && col % 2 === 1);
}

// ---------------------------------------------------------------------------
// API Pública
// ---------------------------------------------------------------------------
const ENEMY32_LIST = [
  ['enemy_fragmento', 'fragmento'],
  ['enemy_eco_tinta', 'eco'],
  ['enemy_rascunho', 'rascunho'],
  ['enemy_sentinela', 'sentinela'],
  ['enemy_sussurro', 'sussurro'],
  ['enemy_espectro', 'espectro'],
  ['enemy_papel_cortante', 'papel'],
];

const BOSS48_LIST = [
  ['boss_fragmento', 'boss_fragmento', 3],
  ['boss_guardiao', 'guardiao', 3],
  ['arquiteto_vision', 'arquiteto_vision', 1],
];

export const Enemy32BitRenderer = {
  ensureAll(scene) {
    if (scene.registry?.get?.('enemies32_done')) return;

    const recreateAnim = (key, sheet, start, end, frameRate, repeat) => {
      if (scene.anims.exists(key)) scene.anims.remove(key);
      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(sheet, { start, end }),
        frameRate,
        repeat,
      });
    };

    // 1) 7 Inimigos Comuns 32x32 (4x3 = 12 frames)
    ENEMY32_LIST.forEach(([key, prefix]) => {
      if (scene.textures.exists(key)) scene.textures.remove(key);
      const tex = scene.textures.createCanvas(key, 4 * 32, 3 * 32);
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      for (let r = 0; r < 3; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          drawEnemy32(ctx, c * 32, r * 32, key, r, c);
        }
      }
      tex.refresh();
      for (let r = 0; r < 3; r += 1) {
        for (let c = 0; c < 4; c += 1) tex.add(r * 4 + c, 0, c * 32, r * 32, 32, 32);
      }
      if (typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
        tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
      recreateAnim(`${prefix}_idle`, key, 0, 3, 7, -1);
      recreateAnim(`${prefix}_attack`, key, 4, 7, 10, -1);
      recreateAnim(`${prefix}_hurt`, key, 8, 11, 12, 0);
    });

    // 2) 3 Chefes / Entidades 48x48
    BOSS48_LIST.forEach(([key, prefix, rows]) => {
      if (scene.textures.exists(key)) scene.textures.remove(key);
      const tex = scene.textures.createCanvas(key, 4 * 48, rows * 48);
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          drawBoss48(ctx, c * 48, r * 48, key, r, c);
        }
      }
      tex.refresh();
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < 4; c += 1) tex.add(r * 4 + c, 0, c * 48, r * 48, 48, 48);
      }
      if (typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
        tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
      if (key === 'arquiteto_vision') {
        recreateAnim('arquiteto_vision_idle', key, 0, 3, 6, -1);
      } else {
        recreateAnim(`${prefix}_idle`, key, 0, 3, 7, -1);
        recreateAnim(`${prefix}_attack`, key, 4, 7, 10, -1);
        recreateAnim(`${prefix}_hurt`, key, 8, 11, 12, 0);
        if (key === 'boss_guardiao') {
          recreateAnim('guardiao_phase3', key, 8, 11, 8, -1);
        }
      }
    });

    scene.registry?.set?.('enemies32_done', true);
  },
};
