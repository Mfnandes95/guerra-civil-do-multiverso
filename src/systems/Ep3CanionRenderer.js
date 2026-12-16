/**
 * Ep3CanionRenderer: Renderizador Pixel-Art 16-bit SNES dedicado aos 7 cenários
 * exclusivos do EPISÓDIO 3 — CÂNION DAS TEIAS (v2.0):
 *  1. ep3c_mirante_teias     — Mirante das Teias (terraço no abismo + treino holográfico)
 *  2. ep3c_viaduto_suspenso  — Viaduto Suspenso (rodovia pendurada + stealth + carros)
 *  3. ep3c_fenda_refugio     — Fenda do Refúgio (hub acolhedor + fogueira + faróis dos 3 pilares)
 *  4. ep3c_pilar_norte       — Pilar Norte: Torre de Sinal (grade metálica + antenas + arcos)
 *  5. ep3c_pilar_oeste       — Pilar Oeste: Ponte Quebrada (ponte partida + placas holográficas)
 *  6. ep3c_pilar_leste       — Pilar Leste: Tribunal Suspenso (mármore + colunas + páginas)
 *  7. ep3c_pinaculo_teias    — Pináculo das Teias (arena circular + 7 fios da coroa + Nave-Mãe)
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';

function createTrackers(scene) {
  const addGfx = (depth = 2) => {
    const g = scene.add.graphics().setDepth(depth);
    scene.mapGroup.add(g);
    return g;
  };
  const addObj = (obj, depth = 3) => {
    if (typeof depth === 'number' && obj.setDepth) obj.setDepth(depth);
    scene.mapGroup.add(obj);
    return obj;
  };
  return { addGfx, addObj };
}

function drawAbyssBackdrop(scene, addGfx, addObj, w, h, cfg = {}) {
  const g = addGfx(1);
  g.fillStyle(cfg.sky || 0x090d1f, 1);
  g.fillRect(0, 0, w, h);

  // Arranha-céus profundos ao fundo do abismo
  const bldgCol = cfg.bldg || 0x111733;
  const bldgHi = cfg.bldgHi || 0x1a2248;
  [
    [4, 8, 30, h - 16],
    [44, 24, 24, h - 32],
    [w - 36, 10, 32, h - 20],
    [w - 74, 28, 26, h - 36],
  ].forEach(([bx, by, bw, bh], i) => {
    g.fillStyle(i % 2 === 0 ? bldgCol : bldgHi, 1);
    g.fillRect(bx, by, bw, bh);
    // Janelinhas neon distantes
    const winCol = i % 2 === 0 ? (cfg.winA || 0x38bdf8) : (cfg.winB || 0xa855f7);
    for (let wy = by + 10; wy < by + bh - 12; wy += 16) {
      g.fillStyle(winCol, 0.35);
      g.fillRect(bx + 5, wy, 6, 3);
      g.fillRect(bx + bw - 11, wy + 4, 6, 3);
    }
  });

  // Neblina suave subindo do fundo do cânion
  const mist = addObj(
    scene.add.rectangle(w / 2, h - 14, w, 34, cfg.mist || 0x1d2d50, 0.22),
    1.5
  );
  scene.tweens.add({ targets: mist, alpha: 0.1, duration: 2200, yoyo: true, repeat: -1 });
}

function drawMiranteTeias(scene, addGfx, addObj, w, h) {
  drawAbyssBackdrop(scene, addGfx, addObj, w, h, {
    sky: 0x080d1e,
    mist: 0x2563eb,
  });

  const g = addGfx(2);
  // Terraço de observação em ruínas (laje com azulejos rachados)
  g.fillStyle(0x1f2740, 1);
  g.fillRoundedRect(16, 16, w - 32, h - 32, 6);
  g.lineStyle(2, 0x38bdf8, 0.65);
  g.strokeRoundedRect(16, 16, w - 32, h - 32, 6);

  // Grade sutil de ladrilhos do mirante
  g.lineStyle(1, 0x2b3657, 0.55);
  for (let x = 32; x < w - 16; x += 24) g.lineBetween(x, 18, x, h - 18);
  for (let y = 32; y < h - 16; y += 24) g.lineBetween(18, y, w - 18, y);

  // Mureta quebrada nas bordas (deixando a passagem norte livre)
  g.fillStyle(0x334155, 1);
  g.fillRect(16, 16, 140, 8);
  g.fillRect(228, 16, 140, 8);
  g.fillRect(16, h - 24, w - 32, 8);
  // Entalhe de concreto quebrado
  g.fillStyle(0x080d1e, 1);
  g.fillTriangle(110, h - 24, 134, h - 24, 122, h - 14);
  g.fillTriangle(266, 16, 286, 16, 276, 26);

  // Rachaduras no piso do terraço
  g.lineStyle(1.5, 0x0f1526, 0.9);
  g.lineBetween(48, 42, 92, 74);
  g.lineBetween(92, 74, 126, 66);
  g.lineBetween(240, 148, 294, 178);

  // Canto de suprimentos (próximo ao interactable do gato em 64, 74)
  g.fillStyle(0x3f2e21, 1);
  g.fillRect(36, 56, 18, 14);
  g.fillRect(42, 72, 14, 12);
  g.lineStyle(1, 0x78593e, 0.9);
  g.strokeRect(36, 56, 18, 14);
  g.strokeRect(42, 72, 14, 12);
  // Lona azul dobrada
  g.fillStyle(0x1d4ed8, 0.75);
  g.fillRect(32, 86, 24, 10);

  // Círculo holográfico de treino de Convicção (em 324, 86 — Jason & Lipe)
  g.lineStyle(1.5, 0x38bdf8, 0.85);
  g.strokeCircle(324, 86, 24);
  g.lineStyle(1, 0xffffff, 0.5);
  g.strokeCircle(324, 86, 14);
  const holoPad = addObj(scene.add.circle(324, 86, 20, 0x38bdf8, 0.16), 2.5);
  scene.tweens.add({ targets: holoPad, scale: 1.18, alpha: 0.06, duration: 900, yoyo: true, repeat: -1 });

  // Fios grossos de teia luminosa ancorados nos cantos cruzando o abismo
  const web = addGfx(4);
  web.lineStyle(1.5, 0x5ce1e6, 0.55);
  web.lineBetween(16, 24, 142, 16);
  web.lineBetween(w - 16, 28, 244, 16);
  web.lineBetween(16, h - 32, 118, h - 16);
  web.lineBetween(w - 16, h - 32, w - 118, h - 16);
  web.lineStyle(1, 0xd080ff, 0.35);
  web.lineBetween(16, 130, 192, 130);
  web.lineBetween(w - 16, 130, 192, 130);
}

function drawViadutoSuspenso(scene, addGfx, addObj, w, h) {
  drawAbyssBackdrop(scene, addGfx, addObj, w, h, {
    sky: 0x0b0e1d,
    winA: 0xff3b5c,
    winB: 0x38bdf8,
  });

  const g = addGfx(2);
  // Pista de asfalto molhado suspensa sobre o cânion
  g.fillStyle(0x262b3d, 1);
  g.fillRect(20, 16, w - 40, h - 32);
  g.fillStyle(0x1c2030, 1);
  g.fillRect(20, 16, 14, h - 32);
  g.fillRect(w - 34, 16, 14, h - 32);

  // Faixas amarelas centrais gastas
  g.fillStyle(0xd4a93b, 0.55);
  for (let y = 26; y < h - 26; y += 22) {
    g.fillRect(w / 2 - 2, y, 4, 12);
  }

  // Zonas de sombra densa (stealth visual)
  g.fillStyle(0x0b0e1a, 0.55);
  g.fillRoundedRect(38, 36, 72, 42, 6);
  g.fillRoundedRect(272, 86, 76, 46, 6);
  g.fillRoundedRect(42, 132, 68, 42, 6);

  // Carros abandonados / barreiras New Jersey nas laterais
  [
    [40, 44, 28, 13, 0x3b2836],
    [314, 152, 30, 14, 0x243347],
  ].forEach(([cx, cy, cw, ch, col]) => {
    g.fillStyle(col, 1);
    g.fillRoundedRect(cx, cy, cw, ch, 3);
    g.fillStyle(0x111524, 1);
    g.fillRect(cx + 6, cy + 2, cw - 12, ch - 4);
    g.lineStyle(1, 0x64748b, 0.7);
    g.strokeRoundedRect(cx, cy, cw, ch, 3);
  });

  // Barreiras de concreto quebradas
  g.fillStyle(0x475569, 1);
  g.fillRect(116, 56, 28, 6);
  g.fillRect(236, 142, 32, 6);

  // Poças refletindo neon
  g.fillStyle(0x38bdf8, 0.16);
  g.fillEllipse(152, 96, 36, 12);
  g.fillStyle(0xa855f7, 0.16);
  g.fillEllipse(248, 68, 28, 10);

  // Cabos de aço + teias tensionadas segurando o viaduto
  const cables = addGfx(4);
  cables.lineStyle(1.5, 0x94a3b8, 0.55);
  cables.lineBetween(0, 48, 26, 64);
  cables.lineBetween(0, 160, 26, 144);
  cables.lineBetween(w, 52, w - 26, 70);
  cables.lineBetween(w, 168, w - 26, 150);

  // Faíscas elétricas em cabos rompidos nas bordas
  [[24, 64], [w - 24, 150]].forEach(([sx, sy], i) => {
    const sp = addObj(scene.add.circle(sx, sy, 4, 0x38bdf8, 0.9), 5);
    scene.tweens.add({ targets: sp, alpha: 0.08, scale: 1.7, duration: 200, yoyo: true, repeat: -1, repeatDelay: 550 + i * 320 });
  });
}

function drawFendaRefugio(scene, addGfx, addObj, w, h) {
  drawAbyssBackdrop(scene, addGfx, addObj, w, h, {
    sky: 0x0b1120,
    mist: 0x1e293b,
  });

  const g = addGfx(2);
  // Gruta urbana / piso acolhedor entre dois prédios colapsados
  g.fillStyle(0x1f2433, 1);
  g.fillRoundedRect(16, 16, w - 32, h - 32, 10);
  g.lineStyle(2, 0x475569, 0.75);
  g.strokeRoundedRect(16, 16, w - 32, h - 32, 10);

  // Passarelas direcionais para os 4 acessos
  g.fillStyle(0x2a3147, 1);
  g.fillRect(164, 16, 56, h - 32); // corredor N-S
  g.fillRect(16, 84, w - 32, 56);  // corredor O-L

  // Lona/toldo improvisado no canto superior esquerdo (área de descanso)
  g.fillStyle(0x7c2d12, 0.55);
  g.fillRect(28, 28, 76, 42);
  g.lineStyle(1, 0xf97316, 0.65);
  g.strokeRect(28, 28, 76, 42);
  // Colchonetes e caixotes de mantimentos
  g.fillStyle(0x334155, 1);
  g.fillRect(36, 36, 22, 12);
  g.fillStyle(0x1e3a8a, 0.85);
  g.fillRect(64, 38, 28, 14);

  // Cantinho do Boleto & Gato Siamês (próximo a 146, 112)
  g.fillStyle(0x78350f, 0.75);
  g.fillRoundedRect(118, 102, 26, 18, 3);
  g.fillStyle(0x38bdf8, 0.85);
  g.fillCircle(124, 116, 3); // tigelinha de água do gato

  // Fogueira acolhedora no centro (192, 122)
  g.fillStyle(0x475569, 1);
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    g.fillCircle(192 + Math.cos(ang) * 11, 122 + Math.sin(ang) * 8, 3);
  }
  const warmGlow = addObj(scene.add.circle(192, 122, 42, PALETTE.ORANGE, 0.2), 2.5);
  const fireOuter = addObj(scene.add.circle(192, 122, 11, 0xf97316, 0.78), 3);
  const fireCore = addObj(scene.add.circle(192, 121, 5, PALETTE.BRIGHT_GOLD, 0.95), 3.2);
  scene.tweens.add({ targets: [warmGlow, fireOuter], scale: 1.18, alpha: 0.34, duration: 360, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: fireCore, scale: 0.82, y: 119, duration: 240, yoyo: true, repeat: -1 });

  // Portal de subida ao Pináculo (246, 66) — reage ao progresso dos 3 Pilares!
  const ep3c = scene.ep3c || {};
  const pillarsDone = (ep3c.pilarNorteDone ? 1 : 0) + (ep3c.pilarOesteDone ? 1 : 0) + (ep3c.pilarLesteDone ? 1 : 0);
  const portalReady = pillarsDone >= 3;
  const pRing = addObj(
    scene.add.ellipse(246, 66, 28, 36, portalReady ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET, portalReady ? 0.3 : 0.14)
      .setStrokeStyle(2, portalReady ? PALETTE.BRIGHT_GOLD : 0xa855f7, 0.9),
    3
  );
  scene.tweens.add({ targets: pRing, scale: 1.12, alpha: 0.45, duration: 640, yoyo: true, repeat: -1 });

  // Faróis dos 3 Pilares nas 3 saídas (brilham forte se pendentes, ficam verde-lima quando concluídos!)
  [
    { x: 192, y: 18, done: ep3c.pilarNorteDone, col: 0x38bdf8 },
    { x: 18, y: 112, done: ep3c.pilarOesteDone, col: PALETTE.NEON_VIOLET },
    { x: w - 18, y: 112, done: ep3c.pilarLesteDone, col: PALETTE.BRIGHT_GOLD },
  ].forEach((b) => {
    const col = b.done ? PALETTE.LIME : b.col;
    const beacon = addObj(scene.add.circle(b.x, b.y, 7, col, 0.35).setStrokeStyle(1.5, col, 0.95), 4);
    scene.tweens.add({ targets: beacon, scale: 1.3, alpha: 0.15, duration: 760, yoyo: true, repeat: -1 });
  });
}

function drawPilarNorte(scene, addGfx, addObj, w, h) {
  drawAbyssBackdrop(scene, addGfx, addObj, w, h, {
    sky: 0x061021,
    winA: 0x38bdf8,
    winB: 0x0ea5e9,
  });

  const g = addGfx(2);
  // Plataforma metálica gradeada no topo da Torre de Sinal
  g.fillStyle(0x1b2438, 1);
  g.fillRect(16, 16, w - 32, h - 32);
  g.lineStyle(1, 0x2c3c5c, 0.65);
  for (let x = 24; x < w - 16; x += 16) g.lineBetween(x, 16, x, h - 16);
  for (let y = 24; y < h - 16; y += 16) g.lineBetween(16, y, w - 16, y);
  g.lineStyle(2, 0x38bdf8, 0.7);
  g.strokeRect(16, 16, w - 32, h - 32);

  // Racks de servidores e antenas parabólicas tortas nos cantos
  [
    [28, 28, 24, 34],
    [28, 152, 24, 34],
    [w - 52, 152, 24, 34],
  ].forEach(([rx, ry, rw, rh]) => {
    g.fillStyle(0x111827, 1);
    g.fillRect(rx, ry, rw, rh);
    g.lineStyle(1, 0x475569, 0.9);
    g.strokeRect(rx, ry, rw, rh);
    for (let ly = ry + 6; ly < ry + rh - 4; ly += 8) {
      g.fillStyle(ly % 16 === 0 ? 0x38bdf8 : 0xff3355, 0.85);
      g.fillRect(rx + 4, ly, 4, 2);
      g.fillStyle(0x334155, 1);
      g.fillRect(rx + 10, ly, 10, 2);
    }
  });

  // Base do Transmissor Pirata BR-364 em (320, 62)
  g.lineStyle(1.5, 0x38bdf8, 0.75);
  g.strokeCircle(320, 62, 16);

  // Cabos de alta tensão convergindo ao Pilar do Medo (192, 78)
  g.lineStyle(2, 0x0ea5e9, 0.55);
  g.lineBetween(40, 44, 192, 78);
  g.lineBetween(40, 168, 192, 78);
  g.lineBetween(w - 40, 168, 192, 78);
  g.lineBetween(320, 62, 192, 78);

  // Pilar do Medo Ciano pulsando com ondas de sinal
  const pulse = addObj(scene.add.circle(192, 78, 24, 0x38bdf8, 0.2).setStrokeStyle(2, 0x38bdf8, 0.95), 3);
  const wave = addObj(scene.add.circle(192, 78, 14, 0x38bdf8, 0).setStrokeStyle(1.5, 0x7dd3fc, 0.85), 3.2);
  scene.tweens.add({ targets: pulse, scale: 1.2, alpha: 0.35, duration: 720, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: wave, scale: 3.2, alpha: 0, duration: 1200, repeat: -1 });
}

function drawPilarOeste(scene, addGfx, addObj, w, h) {
  drawAbyssBackdrop(scene, addGfx, addObj, w, h, {
    sky: 0x0c081c,
    winA: 0xa855f7,
    winB: 0x38bdf8,
  });

  const g = addGfx(2);
  // Duas metades da ponte pênsil partida (esquerda e direita) expondo o abismo no meio!
  g.fillStyle(0x27253b, 1);
  g.fillRect(16, 20, 126, h - 40);
  g.fillRect(w - 142, 20, 126, h - 40);
  // Bordas quebradas expondo vergalhões
  g.lineStyle(2, 0x64748b, 0.85);
  g.strokeRect(16, 20, 126, h - 40);
  g.strokeRect(w - 142, 20, 126, h - 40);

  // Placas de luz holográfica sólida remendando o vão central (142..242)
  g.fillStyle(0x164e63, 0.48);
  g.fillRect(142, 26, w - 284, h - 52);
  g.lineStyle(1.5, 0x38bdf8, 0.85);
  g.strokeRect(142, 26, w - 284, h - 52);
  // Scanlines holográficas
  g.lineStyle(1, 0x7dd3fc, 0.32);
  for (let y = 32; y < h - 28; y += 8) g.lineBetween(144, y, w - 144, y);

  const holoBridgeGlow = addObj(scene.add.rectangle(w / 2, h / 2, w - 286, h - 54, 0x38bdf8, 0.12), 2.5);
  scene.tweens.add({ targets: holoBridgeGlow, alpha: 0.24, duration: 680, yoyo: true, repeat: -1 });

  // Vigas enferrujadas nas bordas N/S da ponte
  g.fillStyle(0x451a03, 0.9);
  g.fillRect(16, 16, w - 32, 6);
  g.fillRect(16, h - 22, w - 32, 6);

  // Pilar do Medo Violeta em (192, 78)
  const pGlow = addObj(scene.add.circle(192, 78, 28, PALETTE.NEON_VIOLET, 0.24).setStrokeStyle(2, 0xe879f9, 0.95), 3);
  scene.tweens.add({ targets: pGlow, scale: 1.24, alpha: 0.12, duration: 760, yoyo: true, repeat: -1 });
}

function drawPilarLeste(scene, addGfx, addObj, w, h) {
  drawAbyssBackdrop(scene, addGfx, addObj, w, h, {
    sky: 0x0f0e1f,
    winA: 0xfbbf24,
    winB: 0x38bdf8,
  });

  const g = addGfx(2);
  // Salão de Tribunal / Capela suspenso — piso de mármore quadriculado
  g.fillStyle(0x24263a, 1);
  g.fillRect(16, 16, w - 32, h - 32);
  for (let gx = 16; gx < w - 16; gx += 24) {
    for (let gy = 16; gy < h - 16; gy += 24) {
      if (((gx + gy) / 24) % 2 === 0) {
        g.fillStyle(0x2f324d, 0.72);
        g.fillRect(gx, gy, 24, 24);
      }
    }
  }
  g.lineStyle(2, PALETTE.BRIGHT_GOLD, 0.65);
  g.strokeRect(16, 16, w - 32, h - 32);

  // Tapete solene central rumo ao estrado do juiz
  g.fillStyle(0x7f1d1d, 0.65);
  g.fillRect(168, 44, 48, h - 68);
  g.lineStyle(1, PALETTE.BRIGHT_GOLD, 0.8);
  g.strokeRect(168, 44, 48, h - 68);

  // Estrado do Juiz ao norte
  g.fillStyle(0x451a03, 1);
  g.fillRect(136, 22, 112, 22);
  g.lineStyle(1.5, PALETTE.BRIGHT_GOLD, 0.85);
  g.strokeRect(136, 22, 112, 22);

  // 4 colunas clássicas rachadas + bancos de madeira tombados
  [
    [56, 44], [328, 44], [56, 176], [328, 176],
  ].forEach(([cx, cy]) => {
    g.fillStyle(0xcbd5e1, 0.85);
    g.fillCircle(cx, cy, 9);
    g.lineStyle(1.5, 0x475569, 0.9);
    g.strokeCircle(cx, cy, 9);
  });
  g.fillStyle(0x5c361a, 1);
  g.fillRect(92, 140, 42, 9);
  g.fillRect(250, 148, 42, 9);

  // Páginas soltas de processos flutuando devagar no ar
  for (let p = 0; p < 8; p += 1) {
    const page = addObj(scene.add.rectangle(74 + p * 34, 62 + (p % 3) * 38, 5, 6, 0xf8fafc, 0.65), 4);
    scene.tweens.add({ targets: page, y: page.y - 12, angle: 18, alpha: 0.25, duration: 1500 + p * 140, yoyo: true, repeat: -1 });
  }

  // Pilar Dourado da Verdade em (192, 78)
  const goldHalo = addObj(scene.add.circle(192, 78, 28, PALETTE.BRIGHT_GOLD, 0.22).setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95), 3);
  scene.tweens.add({ targets: goldHalo, scale: 1.2, alpha: 0.1, duration: 840, yoyo: true, repeat: -1 });
}

function drawPinaculoTeias(scene, addGfx, addObj, w, h) {
  const g = addGfx(1);
  // Céu roxo-obsidiana de clímax + silhueta da Nave-Mãe do Arquiteto no topo
  g.fillStyle(0x10051c, 1);
  g.fillRect(0, 0, w, h);
  g.fillStyle(0x280c3d, 0.65);
  g.fillRect(0, 0, w, 72);
  // Silhueta da Nave-Mãe rasgando o fundo
  g.fillStyle(0x160a24, 1);
  g.fillTriangle(w / 2, 2, w / 2 - 96, 54, w / 2 + 96, 54);
  g.lineStyle(1.5, 0xff3355, 0.65);
  g.strokeTriangle(w / 2, 2, w / 2 - 96, 54, w / 2 + 96, 54);

  // Arena circular de pedra antiga suspensa no ponto mais alto do Cânion
  const floor = addGfx(2);
  floor.fillStyle(0x261938, 1);
  floor.fillEllipse(w / 2, h / 2 + 4, w - 40, h - 34);
  floor.lineStyle(2.5, 0xa855f7, 0.85);
  floor.strokeEllipse(w / 2, h / 2 + 4, w - 40, h - 34);
  // Passarela de entrada ao sul
  floor.fillStyle(0x261938, 1);
  floor.fillRect(160, h - 30, 64, 30);

  // 7 fios gigantescos convergindo em forma de COROA até o Farol da Purga (192, 58)
  const webs = addGfx(3);
  const crownAnchors = [
    [12, 34], [12, 114], [48, h - 12],
    [w - 48, h - 12], [w - 12, 114], [w - 12, 34],
    [w / 2, h - 4], // 7ª linha — neon roxo pulsante!
  ];
  crownAnchors.forEach(([ax, ay], idx) => {
    const isSeventh = idx === 6;
    webs.lineStyle(isSeventh ? 2.5 : 1.5, isSeventh ? 0xe879f9 : 0x5ce1e6, isSeventh ? 0.9 : 0.45);
    webs.lineBetween(ax, ay, 192, 58);
  });

  // Pedras antigas orbitando/flutuando nas bordas do abismo
  [[28, 64], [w - 28, 64], [34, 174], [w - 34, 174]].forEach(([rx, ry], i) => {
    const rock = addObj(scene.add.rectangle(rx, ry, 10, 8, 0x3b2a54, 0.95).setStrokeStyle(1, 0xa855f7, 0.8), 3);
    scene.tweens.add({ targets: rock, y: ry - 10, angle: i % 2 ? 12 : -12, duration: 1400 + i * 240, yoyo: true, repeat: -1 });
  });

  // Farol da Purga em (192, 58) com anéis de energia vermelha e ouro corrompido
  const outer = addObj(scene.add.circle(192, 58, 38, PALETTE.NEON_VIOLET, 0.24).setStrokeStyle(2.5, PALETTE.BRIGHT_RED, 0.95), 3.5);
  const mid = addObj(scene.add.circle(192, 58, 22, PALETTE.BRIGHT_RED, 0.22).setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95), 3.6);
  const core = addObj(scene.add.circle(192, 58, 8, 0xffffff, 0.9), 3.7);
  scene.tweens.add({ targets: outer, scale: 1.18, alpha: 0.14, duration: 640, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: mid, scale: 0.84, duration: 480, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: core, alpha: 0.45, duration: 300, yoyo: true, repeat: -1 });
}

export const Ep3CanionRenderer = {
  renderCanionMap(scene, mapId, w, h) {
    const { addGfx, addObj } = createTrackers(scene);

    switch (mapId) {
      case 'ep3c_mirante_teias':
        drawMiranteTeias(scene, addGfx, addObj, w, h);
        break;
      case 'ep3c_viaduto_suspenso':
        drawViadutoSuspenso(scene, addGfx, addObj, w, h);
        break;
      case 'ep3c_fenda_refugio':
        drawFendaRefugio(scene, addGfx, addObj, w, h);
        break;
      case 'ep3c_pilar_norte':
        drawPilarNorte(scene, addGfx, addObj, w, h);
        break;
      case 'ep3c_pilar_oeste':
        drawPilarOeste(scene, addGfx, addObj, w, h);
        break;
      case 'ep3c_pilar_leste':
        drawPilarLeste(scene, addGfx, addObj, w, h);
        break;
      case 'ep3c_pinaculo_teias':
        drawPinaculoTeias(scene, addGfx, addObj, w, h);
        break;
      default:
        drawMiranteTeias(scene, addGfx, addObj, w, h);
        break;
    }

    // Vinheta cinematográfica 16-bit unificada
    const vig = addGfx(4150);
    vig.fillStyle(0x05040c, 0.18);
    vig.fillRect(0, 0, w, 10);
    vig.fillRect(0, h - 10, w, 10);
    vig.fillRect(0, 10, 8, h - 20);
    vig.fillRect(w - 8, 10, 8, h - 20);

    // Partículas luminosas subindo do abismo das teias
    const pColA = mapId === 'ep3c_fenda_refugio' ? PALETTE.ORANGE : mapId === 'ep3c_pilar_leste' ? PALETTE.BRIGHT_GOLD : 0x38bdf8;
    const pColB = mapId === 'ep3c_pinaculo_teias' ? PALETTE.BRIGHT_RED : PALETTE.NEON_VIOLET;
    for (let i = 0; i < 16; i += 1) {
      const dot = scene.add.rectangle(
        Phaser.Math.Between(8, GAME_WIDTH - 8),
        Phaser.Math.Between(26, GAME_HEIGHT - 8),
        2, 2,
        i % 2 === 0 ? pColA : pColB,
        0.55
      ).setScrollFactor(0).setDepth(9200);
      dot._vx = Phaser.Math.FloatBetween(-6, 6);
      dot._vy = Phaser.Math.FloatBetween(-22, -8);
      scene.particles.push(dot);
    }
  },
};
