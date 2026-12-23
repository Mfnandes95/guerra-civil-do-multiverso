/**
 * AtmosphereSystem: Sistema modular de atmosfera 32-bit (inspirado em Suikoden II e
 * Breath of Fire IV) via Canvas leve para jogos RPG 2D Top-Down em Phaser 3:
 *
 *  1. Camada de Iluminação Atmosférica (acima do cenário/personagens e abaixo da HUD):
 *     - Raios de sol diagonais translúcidos com `globalCompositeOperation = 'screen'`
 *     - Vinheta sutil nas bordas com `radialGradient`
 *     - Presets de clima/horário ('manha_ensolarada', 'entardecer', 'noite', 'invasao',
 *       'cinzas', 'interior_quente', 'capela_vitral') + pontos de luz locais (fonte, postes, altar)
 *  2. Sistema de Partículas Ambientais (limite rígido de 60 partículas ativas = 60 FPS):
 *     - Folhas amarelas/verdes caindo com balanço senoidal próximo às áreas com árvores/ipês
 *     - Brilhos/respingos suaves na região de fontes/piscinas
 *     - Poeira luminosa flutuando no ar
 *  3. Sombra de Nuvens em Movimento (3 massas suaves com alpha ~0.07 cruzando em diagonal)
 */

import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { DEPTH_LAYERS } from '../rendering/RenderLayers.js';

export const MAX_PARTICLES = 60;

export const ATMOSPHERE_PRESETS = Object.freeze({
  manha_ensolarada: {
    tint: 'rgba(255, 244, 210, 0.06)',
    rayColor: [255, 238, 178],
    rayAlpha: 0.14,
    rayCount: 4,
    vignetteColor: '24, 28, 18',
    vignetteAlpha: 0.24,
    cloudShadows: true,
    cloudAlpha: 0.07,
    dustColor: '255, 248, 214',
    leafColors: ['#f6e05e', '#ecc94b', '#86efac'],
    upwardLeaves: false,
  },
  entardecer: {
    tint: 'rgba(245, 148, 66, 0.11)',
    rayColor: [255, 198, 112],
    rayAlpha: 0.17,
    rayCount: 4,
    vignetteColor: '42, 18, 28',
    vignetteAlpha: 0.32,
    cloudShadows: true,
    cloudAlpha: 0.075,
    dustColor: '255, 224, 162',
    leafColors: ['#f6ad55', '#f6e05e', '#68d391'],
    upwardLeaves: false,
  },
  noite: {
    tint: 'rgba(18, 28, 68, 0.34)',
    rayColor: [164, 206, 255],
    rayAlpha: 0.09,
    rayCount: 3,
    vignetteColor: '6, 10, 24',
    vignetteAlpha: 0.46,
    cloudShadows: false,
    cloudAlpha: 0,
    dustColor: '190, 226, 255',
    leafColors: ['#93c5fd', '#cbd5e1'],
    upwardLeaves: false,
  },
  invasao: {
    tint: 'rgba(92, 34, 152, 0.16)',
    rayColor: [192, 132, 252],
    rayAlpha: 0.13,
    rayCount: 3,
    vignetteColor: '22, 8, 38',
    vignetteAlpha: 0.42,
    cloudShadows: true,
    cloudAlpha: 0.08,
    dustColor: '224, 180, 255',
    leafColors: ['#d6bcfa', '#f6e05e', '#c084fc'],
    upwardLeaves: true, // Cena 10: folhas subindo contra a gravidade
  },
  cinzas: {
    tint: 'rgba(120, 74, 48, 0.13)',
    rayColor: [255, 174, 96],
    rayAlpha: 0.11,
    rayCount: 3,
    vignetteColor: '18, 12, 16',
    vignetteAlpha: 0.38,
    cloudShadows: true,
    cloudAlpha: 0.07,
    dustColor: '255, 194, 128',
    leafColors: ['#cbd5e1', '#fb923c', '#94a3b8'],
    upwardLeaves: false,
  },
  interior_quente: {
    tint: 'rgba(255, 226, 178, 0.05)',
    rayColor: [255, 232, 168],
    rayAlpha: 0.10,
    rayCount: 2,
    vignetteColor: '18, 14, 12',
    vignetteAlpha: 0.32,
    cloudShadows: false,
    cloudAlpha: 0,
    dustColor: '255, 242, 200',
    leafColors: [],
    upwardLeaves: false,
  },
  capela_vitral: {
    tint: 'rgba(235, 215, 255, 0.06)',
    rayColor: [255, 228, 148],
    rayPalette: [
      [110, 190, 255],
      [255, 224, 118],
      [246, 142, 188],
    ],
    rayAlpha: 0.14,
    rayCount: 3,
    vignetteColor: '16, 12, 26',
    vignetteAlpha: 0.36,
    cloudShadows: false,
    cloudAlpha: 0,
    dustColor: '255, 244, 198',
    leafColors: [],
    upwardLeaves: false,
  },
});

let instanceCounter = 0;

export class AtmosphereSystem {
  constructor(scene) {
    this.scene = scene;
    instanceCounter += 1;
    this.texKey = `atmosphere_overlay_${instanceCounter}`;
    this.enabled = true;

    this.presetName = 'manha_ensolarada';
    this.preset = ATMOSPHERE_PRESETS.manha_ensolarada;

    this.worldW = GAME_WIDTH;
    this.worldH = GAME_HEIGHT;
    this.localLights = [];
    this.treeZones = [];
    this.waterZones = [];
    this.particles = [];

    // 3 sombras de nuvens suaves em movimento diagonal
    this.clouds = [
      { x: 40, y: 20, rx: 96, ry: 44, vx: 7.5, vy: 3.2 },
      { x: 240, y: 120, rx: 118, ry: 52, vx: 6.2, vy: 2.7 },
      { x: 390, y: 210, rx: 84, ry: 38, vx: 8.4, vy: 3.6 },
    ];

    this.elapsed = 0;
    this.frameAcc = 0;

    if (scene.textures.exists(this.texKey)) {
      scene.textures.remove(this.texKey);
    }
    this.canvasTex = scene.textures.createCanvas(this.texKey, GAME_WIDTH, GAME_HEIGHT);
    this.ctx = this.canvasTex.getContext();

    this.image = scene.add
      .image(0, 0, this.texKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH_LAYERS.ATMOSPHERE);
  }

  /**
   * Configura o preset e zonas do mapa atual (chamado em loadMap de cada cena).
   */
  configure({
    preset = 'manha_ensolarada',
    worldW = GAME_WIDTH,
    worldH = GAME_HEIGHT,
    localLights = [],
    treeZones = [],
    waterZones = [],
    cloudShadows = null,
  } = {}) {
    this.presetName = preset;
    const base = ATMOSPHERE_PRESETS[preset] || ATMOSPHERE_PRESETS.manha_ensolarada;
    this.preset = {
      ...base,
      cloudShadows: cloudShadows !== null ? cloudShadows : base.cloudShadows,
    };
    this.worldW = worldW;
    this.worldH = worldH;
    this.localLights = localLights;
    this.treeZones = treeZones;
    this.waterZones = waterZones;
    this.particles = [];
    this.seedInitialParticles();
    this.renderFrame();
  }

  setVisible(visible) {
    this.enabled = visible;
    this.image?.setVisible(visible);
  }

  seedInitialParticles() {
    // Poeira luminosa inicial
    const dustCount = 18;
    for (let i = 0; i < dustCount && this.particles.length < MAX_PARTICLES; i += 1) {
      this.spawnDust(true);
    }
    // Folhas próximas às árvores/ipês
    const leafCount = this.treeZones.length > 0 && this.preset.leafColors.length > 0 ? 18 : 0;
    for (let i = 0; i < leafCount && this.particles.length < MAX_PARTICLES; i += 1) {
      this.spawnLeaf(true);
    }
    // Brilhos/respingos nas fontes/piscinas
    const waterCount = this.waterZones.length > 0 ? 14 : 0;
    for (let i = 0; i < waterCount && this.particles.length < MAX_PARTICLES; i += 1) {
      this.spawnWaterSparkle(true);
    }
  }

  spawnDust(randomAge = false) {
    if (this.particles.length >= MAX_PARTICLES) return;
    const maxLife = 4.5 + Math.random() * 3.5;
    this.particles.push({
      type: 'dust',
      x: Math.random() * this.worldW,
      y: Math.random() * this.worldH,
      vx: (Math.random() - 0.5) * 6,
      vy: -3 - Math.random() * 5,
      size: 1 + Math.random() * 1.4,
      age: randomAge ? Math.random() * maxLife : 0,
      maxLife,
      phase: Math.random() * Math.PI * 2,
    });
  }

  spawnLeaf(randomAge = false) {
    if (this.particles.length >= MAX_PARTICLES || !this.treeZones.length || !this.preset.leafColors.length) return;
    const zone = this.treeZones[Math.floor(Math.random() * this.treeZones.length)];
    const maxLife = 5.0 + Math.random() * 4.0;
    const up = this.preset.upwardLeaves;
    const colors = zone.yellowOnly ? ['#f6e05e', '#ecc94b', '#fef08a'] : this.preset.leafColors;
    this.particles.push({
      type: 'leaf',
      x: zone.x + (Math.random() - 0.5) * (zone.radius || 64) * 2,
      y: up
        ? zone.y + (Math.random() * 42)
        : zone.y - 24 + (Math.random() - 0.5) * 28,
      vx: up ? (Math.random() - 0.5) * 8 : -5 - Math.random() * 6,
      vy: up ? -16 - Math.random() * 14 : 9 + Math.random() * 9,
      swayAmp: 10 + Math.random() * 12,
      swayFreq: 1.6 + Math.random() * 1.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.4,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 2.1 + Math.random() * 1.1,
      age: randomAge ? Math.random() * maxLife : 0,
      maxLife,
      phase: Math.random() * Math.PI * 2,
    });
  }

  spawnWaterSparkle(randomAge = false) {
    if (this.particles.length >= MAX_PARTICLES || !this.waterZones.length) return;
    const wz = this.waterZones[Math.floor(Math.random() * this.waterZones.length)];
    const maxLife = 0.9 + Math.random() * 0.9;
    this.particles.push({
      type: 'water',
      x: wz.x + (Math.random() - 0.5) * (wz.w || 40),
      y: wz.y + (Math.random() - 0.5) * (wz.h || 28),
      vx: (Math.random() - 0.5) * 10,
      vy: -6 - Math.random() * 10,
      size: 1.1 + Math.random() * 1.2,
      age: randomAge ? Math.random() * maxLife : 0,
      maxLife,
      phase: Math.random() * Math.PI * 2,
    });
  }

  update(_time, delta) {
    if (!this.enabled || !this.image?.active) return;
    const dt = Math.min(0.05, (delta || 16) / 1000);
    this.elapsed += dt;

    // Atualiza nuvens em movimento diagonal suave
    if (this.preset.cloudShadows) {
      const spanW = GAME_WIDTH + 240;
      const spanH = GAME_HEIGHT + 160;
      for (let i = 0; i < this.clouds.length; i += 1) {
        const cl = this.clouds[i];
        cl.x += cl.vx * dt;
        cl.y += cl.vy * dt;
        if (cl.x - cl.rx > GAME_WIDTH + 40) cl.x -= spanW;
        if (cl.y - cl.ry > GAME_HEIGHT + 40) cl.y -= spanH;
      }
    }

    // Atualiza partículas ambientais (cap rígido de 60)
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.maxLife) {
        const prevType = p.type;
        this.particles.splice(i, 1);
        if (prevType === 'leaf') this.spawnLeaf(false);
        else if (prevType === 'water') this.spawnWaterSparkle(false);
        else this.spawnDust(false);
        continue;
      }
      if (p.type === 'leaf') {
        p.x += (p.vx + Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
      } else if (p.type === 'water') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 18 * dt; // pequena gravidade de respingo
      } else {
        p.x += (p.vx + Math.sin(p.age * 1.2 + p.phase) * 3) * dt;
        p.y += p.vy * dt;
      }
    }

    // Re-renderiza o canvas de atmosfera a ~30 FPS (super leve, mantém 60 FPS no jogo)
    this.frameAcc += dt;
    if (this.frameAcc >= 0.032) {
      this.frameAcc = 0;
      this.renderFrame();
    }
  }

  renderFrame() {
    const ctx = this.ctx;
    const W = GAME_WIDTH;
    const H = GAME_HEIGHT;
    const cam = this.scene.cameras?.main;
    const camX = cam ? cam.scrollX : 0;
    const camY = cam ? cam.scrollY : 0;
    const pr = this.preset;

    ctx.clearRect(0, 0, W, H);

    // 1) Sombras de nuvens em movimento diagonal (alpha ~0.07)
    if (pr.cloudShadows && pr.cloudAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(10, 14, 28, ${pr.cloudAlpha})`;
      for (let i = 0; i < this.clouds.length; i += 1) {
        const cl = this.clouds[i];
        ctx.beginPath();
        ctx.ellipse(cl.x, cl.y, cl.rx, cl.ry, -0.22, 0, Math.PI * 2);
        ctx.ellipse(cl.x - cl.rx * 0.45, cl.y + 8, cl.rx * 0.62, cl.ry * 0.68, -0.15, 0, Math.PI * 2);
        ctx.ellipse(cl.x + cl.rx * 0.42, cl.y - 6, cl.rx * 0.58, cl.ry * 0.62, -0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2) Tonalidade geral do horário/clima (tint)
    if (pr.tint) {
      ctx.fillStyle = pr.tint;
      ctx.fillRect(0, 0, W, H);
    }

    // 3) Raios de sol diagonais suaves com globalCompositeOperation = 'screen'
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rayCount = pr.rayCount || 3;
    for (let i = 0; i < rayCount; i += 1) {
      const rgb = pr.rayPalette ? pr.rayPalette[i % pr.rayPalette.length] : pr.rayColor;
      const sway = Math.sin(this.elapsed * 0.45 + i * 1.7) * 14;
      const baseX = (W * (0.14 + i * (0.76 / Math.max(1, rayCount)))) + sway - (camX * 0.12) % 60;
      const topW = 24 + (i % 2) * 14;
      const botW = topW * 1.9;
      const pulse = 0.78 + Math.sin(this.elapsed * 0.7 + i * 2.1) * 0.22;
      const alpha = pr.rayAlpha * pulse;

      const grad = ctx.createLinearGradient(baseX, 0, baseX + 95, H);
      grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`);
      grad.addColorStop(0.65, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha * 0.35})`);
      grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(baseX, 0);
      ctx.lineTo(baseX + topW, 0);
      ctx.lineTo(baseX + 110 + botW, H);
      ctx.lineTo(baseX + 110, H);
      ctx.closePath();
      ctx.fill();
    }

    // 4) Pontos de luz locais (fonte, postes, altar, fogueiras) convertidos para tela
    for (let i = 0; i < this.localLights.length; i += 1) {
      const lt = this.localLights[i];
      const sx = lt.x - camX;
      const sy = lt.y - camY;
      const r = lt.radius || 42;
      if (sx + r < 0 || sx - r > W || sy + r < 0 || sy - r > H) continue;
      const pulse = 0.85 + Math.sin(this.elapsed * (lt.speed || 2.2) + i) * 0.15;
      const a = (lt.alpha ?? 0.24) * pulse;
      const rgb = lt.color || [255, 224, 150];
      const lg = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
      lg.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`);
      lg.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5) Partículas ambientais (folhas amarelas, brilhos da fonte, poeira flutuante)
    for (let i = 0; i < this.particles.length; i += 1) {
      const p = this.particles[i];
      const sx = p.x - camX;
      const sy = p.y - camY;
      if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) continue;
      const lifeRatio = p.age / p.maxLife;
      const fade = lifeRatio < 0.15 ? lifeRatio / 0.15 : lifeRatio > 0.8 ? (1 - lifeRatio) / 0.2 : 1;

      if (p.type === 'leaf') {
        ctx.save();
        ctx.globalAlpha = 0.88 * fade;
        ctx.translate(sx, sy);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.type === 'water') {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = `rgba(186, 242, 255, ${0.82 * fade})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = `rgba(${pr.dustColor}, ${0.58 * fade})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 6) Vinheta sutil nas bordas com radialGradient
    if (pr.vignetteAlpha > 0) {
      const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34, W / 2, H / 2, Math.max(W, H) * 0.7);
      vg.addColorStop(0, `rgba(${pr.vignetteColor}, 0)`);
      vg.addColorStop(1, `rgba(${pr.vignetteColor}, ${pr.vignetteAlpha})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    this.canvasTex.refresh();
  }

  destroy() {
    this.image?.destroy?.();
    if (this.scene?.textures?.exists(this.texKey)) {
      this.scene.textures.remove(this.texKey);
    }
  }
}
