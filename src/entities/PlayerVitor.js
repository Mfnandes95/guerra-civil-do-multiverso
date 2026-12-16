/**
 * PlayerVitor: Controlador Top-Down Action RPG para Marcelo Vitor (Capítulo 2 — O Grimório).
 * Mecânicas exclusivas fiéis ao roteiro:
 * - Z (Xbox X): Corte Sombrio (combo 3 golpes ágeis com garras negras/roxas)
 * - X (Xbox Y): Pacto Demoníaco (consome 10% do HP atual para golpe massivo de longo alcance)
 * - C (Xbox B): Passo Etéreo (teleporte curto atravessando inimigos/barreiras/fendas + bomba de sombra)
 * - V (Xbox RB): Ilusões Sombrias (clone imóvel que atrai agro dos inimigos por 4 segundos)
 * - F (Xbox LT): Drenar Vida (raio sombrio que suga HP continuamente — desbloqueada após Reflexo)
 * - 1 (Xbox Back): Elixir Carmesim (+65% HP)
 * - R / Espaço (Xbox RT/LB+RB): Pacto Supremo — Soberania das Sombras
 * Passivas: Frenesi Carmesim (menor HP -> +crítico/+velocidade), Sede de Sangue (+15% HP por abate),
 * e Bônus do Sacrifício (Vermelho +15% Dano | Azul -20% Recarga | Negro +25% Roubo de Vida).
 */

import { PALETTE } from '../data/palette.js';
import { C2_SOLID_TILES } from '../data/maps/cap2Maps.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { BaseCharacter } from './BaseCharacter.js';
import { syncEntityDepth } from '../rendering/RenderLayers.js';
import { triggerCombatImpact } from '../rendering/CameraEffectsController.js';

export class PlayerVitor extends BaseCharacter {
  constructor(scene, x, y, characterData, initialState = {}) {
    const startSheet = initialState.sacrificedMemory ? 'marcelo_vitor_pacto' : 'marcelo_vitor';
    super(scene, x, y, { ...characterData, spriteKey: startSheet });

    this.maxHp = (initialState.maxHp ?? characterData.stats.hp) + (initialState.maxHpBonus || 0);
    this.hp = Math.min(this.maxHp, initialState.hp ?? this.maxHp);
    this.ultimate = initialState.ultimate ?? 0;
    this.elixirs = initialState.elixirs ?? 2;
    this.tonicos = initialState.tonicos ?? 1;

    this.combatUnlocked = Boolean(initialState.combatUnlocked);
    this.bloodThirst = Boolean(initialState.bloodThirst);
    this.drainUnlocked = Boolean(initialState.drainUnlocked);
    this.etherealUnlocked = Boolean(initialState.etherealUnlocked);
    this.sacrificedMemory = initialState.sacrificedMemory || null; // 'memoria_1' | 'memoria_2' | 'memoria_3'
    this.atkBonusPct = initialState.atkBonusPct || 0;

    this.invulnerableUntil = 0;
    this.attackCooldownUntil = 0;
    this.comboStep = 0;
    this.comboResetAt = 0;

    this.blinkCooldownUntil = 0;
    this.illusionCooldownUntil = 0;
    this.drainCooldownUntil = 0;
    this.isDrainingUntil = 0;

    // Clone de Ilusões Sombrias ativo (V / RB)
    this.illusionClone = null;

    if (initialState.facing) {
      this.setDirection(initialState.facing);
      this.playAction('idle', true);
    }
  }

  transformToPacto(memoryId) {
    this.sacrificedMemory = memoryId;
    if (memoryId === 'memoria_1') {
      // Consequência: perde âncora familiar (-15% HP Máx em troca de +20% Dano)
      this.maxHp = Math.max(60, Math.round(this.maxHp * 0.85));
      this.hp = Math.min(this.hp, this.maxHp);
    }
    this.spriteKey = 'marcelo_vitor_pacto';
    this.sprite.setTexture('marcelo_vitor_pacto', 0);
    this.playAction('idle', true);
  }

  getFrenesiInfo() {
    const hpRatio = Math.max(0.05, Math.min(1, this.hp / Math.max(1, this.maxHp)));
    const missing = 1 - hpRatio;
    return {
      critBonus: missing * 0.45,
      cdScale: Math.max(0.68, 1 - missing * 0.30) * (this.sacrificedMemory === 'memoria_2' ? 0.80 : 1.0),
      frenesiPct: Math.round(missing * 100),
    };
  }

  getDamageMultiplier() {
    let mult = 1 + (this.atkBonusPct || 0);
    if (this.sacrificedMemory === 'memoria_1') mult += 0.20;
    return mult;
  }

  getFacingVector() {
    switch (this.facing) {
      case 'up': return { x: 0, y: -1, angle: -Math.PI / 2 };
      case 'down': return { x: 0, y: 1, angle: Math.PI / 2 };
      case 'left': return { x: -1, y: 0, angle: Math.PI };
      case 'right':
      default: return { x: 1, y: 0, angle: 0 };
    }
  }

  getCooldownStatus(now = this.scene.time.now) {
    return {
      blinkReady: now >= this.blinkCooldownUntil,
      illusionReady: now >= this.illusionCooldownUntil,
      drainReady: this.drainUnlocked && now >= this.drainCooldownUntil,
      cloneActive: Boolean(this.illusionClone?.active && now < this.illusionClone.until),
    };
  }

  onKillEnemy() {
    if (!this.bloodThirst) return;
    const heal = Math.max(6, Math.round(this.maxHp * 0.15));
    this.hp = Math.min(this.maxHp, this.hp + heal);
    this.showFloatingTag(`SEDE +${heal}`, PALETTE.BRIGHT_RED);
  }

  applyLifesteal(dealtDamage) {
    if (this.sacrificedMemory !== 'memoria_3' || dealtDamage <= 0) return;
    const steal = Math.max(2, Math.round(dealtDamage * 0.25));
    this.hp = Math.min(this.maxHp, this.hp + steal);
  }

  update(time, keys, enemies = [], projectiles = [], mapData = null, onCombatAction = null) {
    if (!this.sprite.active) return;
    syncEntityDepth(this.sprite);

    // Atualiza expiração do clone de Ilusões Sombrias
    if (this.illusionClone?.active && time >= this.illusionClone.until) {
      this.destroyIllusionClone();
    }

    if (this.isPerformingAction || time < this.isDrainingUntil) {
      this.sprite.body.setVelocity(0, 0);
      if (Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel')) {
        this.isPerformingAction = false;
        this.performEtherealStep(0, 0, mapData, enemies, onCombatAction);
      }
      return;
    }

    // Movimento 8 direções + Shift / LB correr
    let vx = 0;
    let vy = 0;
    if (keys.left.isDown || keys.a.isDown) vx -= 1;
    if (keys.right.isDown || keys.d.isDown) vx += 1;
    if (keys.up.isDown || keys.w.isDown) vy -= 1;
    if (keys.down.isDown || keys.s.isDown) vy += 1;

    if (vx === 0 && vy === 0) {
      const padVec = GamepadSystem.getMoveVector();
      vx = padVec.x;
      vy = padVec.y;
    }

    const isRunning = keys.shift?.isDown || GamepadSystem.isDown('sword');
    const baseSpeed = isRunning ? 148 : 106;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const spd = baseSpeed * Math.min(1, len);
      this.sprite.body.setVelocity((vx / len) * spd, (vy / len) * spd);
      if (Math.abs(vx) > Math.abs(vy)) {
        this.setDirection(vx < 0 ? 'left' : 'right');
      } else {
        this.setDirection(vy < 0 ? 'up' : 'down');
      }
      this.playAction('walk');
    } else {
      this.sprite.body.setVelocity(0, 0);
      this.playAction('idle');
    }

    // Passo Etéreo [C / B] — sempre permitido mesmo durante puzzles na Sala 04 / Lab!
    if (Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel')) {
      this.performEtherealStep(vx, vy, mapData, enemies, onCombatAction);
      return;
    }

    if (!this.combatUnlocked) return;

    if (time > this.comboResetAt) {
      this.comboStep = 0;
    }

    if (Phaser.Input.Keyboard.JustDown(keys.z) || GamepadSystem.justPressed('light')) {
      this.performShadowSlash(enemies, onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.x) || GamepadSystem.justPressed('heavy')) {
      this.performDemonPact(enemies, onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.v) || GamepadSystem.justPressed('shield')) {
      this.performShadowIllusion(onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.f) || GamepadSystem.justPressed('potion')) {
      this.performDrainLife(enemies, onCombatAction);
    } else if (
      Phaser.Input.Keyboard.JustDown(keys.r) ||
      Phaser.Input.Keyboard.JustDown(keys.space) ||
      GamepadSystem.justPressed('ultimate')
    ) {
      this.performSupremePact(enemies, onCombatAction);
    }
  }

  performShadowSlash(enemies, onCombatAction) {
    const now = this.scene.time.now;
    if (now < this.attackCooldownUntil) return;

    const fren = this.getFrenesiInfo();
    this.comboStep = (this.comboStep % 3) + 1;
    this.comboResetAt = now + 620;
    this.attackCooldownUntil = now + Math.round((this.comboStep === 3 ? 310 : 195) * fren.cdScale);

    this.playAction('attack');
    AudioSystem.playShadowSlash(this.scene);

    const dir = this.getFacingVector();
    const reach = this.comboStep === 3 ? 40 : 34;
    const fx = this.scene.add
      .sprite(this.sprite.x + dir.x * 16, this.sprite.y - 6 + dir.y * 16, 'cap2_fx', 0)
      .setRotation(dir.angle)
      .setScale(this.comboStep === 3 ? 1.35 : 1.05)
      .setDepth(this.sprite.y + 8);
    fx.play('c2_slash');
    fx.once('animationcomplete', () => fx.destroy());

    const isCrit = Math.random() < (0.14 + fren.critBonus);
    const baseDmg = this.data.stats.atk * (this.comboStep === 3 ? 1.4 : 1.0) * (isCrit ? 1.5 : 1.0) * this.getDamageMultiplier();
    const dmg = Math.round(baseDmg);

    let hitAny = false;
    enemies.forEach((enemy) => {
      if (!enemy || !enemy.alive) return;
      const dx = enemy.sprite.x - this.sprite.x;
      const dy = enemy.sprite.y - this.sprite.y;
      const dist = Math.hypot(dx, dy);
      const dot = dist > 0.1 ? (dx * dir.x + dy * dir.y) / dist : 1;
      if (dist <= reach && (dot >= -0.15 || dist < 18)) {
        const dealt = enemy.takeDamage(dmg, dx, dy, this.comboStep === 3 ? 130 : 85, isCrit, false, this.sprite);
        this.applyLifesteal(dealt || dmg);
        this.gainUltimate(13);
        hitAny = true;
      }
    });

    if (hitAny) {
      this.scene.cameras.main.shake(50, 0.003);
      GamepadSystem.rumble(0.25, 45);
    }
    onCombatAction?.('light', hitAny);
  }

  performDemonPact(enemies, onCombatAction) {
    const now = this.scene.time.now;
    if (now < this.attackCooldownUntil) return;

    const fren = this.getFrenesiInfo();
    const hpCost = this.hp > 12 ? Math.max(2, Math.floor(this.hp * 0.10)) : 0;
    if (hpCost > 0) {
      this.hp = Math.max(1, this.hp - hpCost);
      this.showFloatingTag(`-${hpCost} PACTO`, PALETTE.BRIGHT_RED);
    }

    this.attackCooldownUntil = now + Math.round(440 * fren.cdScale);
    this.comboStep = 0;
    this.playAction('attack');
    AudioSystem.playPact(this.scene);
    this.scene.cameras.main.shake(110, 0.006);

    const dir = this.getFacingVector();
    const beamEndX = this.sprite.x + dir.x * 92;
    const beamEndY = this.sprite.y - 6 + dir.y * 92;

    const beamGfx = this.scene.add.graphics().setDepth(this.sprite.y + 12);
    beamGfx.lineStyle(8, PALETTE.DARK_PURPLE, 0.9);
    beamGfx.lineBetween(this.sprite.x, this.sprite.y - 6, beamEndX, beamEndY);
    beamGfx.lineStyle(3, PALETTE.BRIGHT_RED, 1);
    beamGfx.lineBetween(this.sprite.x, this.sprite.y - 6, beamEndX, beamEndY);
    this.scene.tweens.add({ targets: beamGfx, alpha: 0, duration: 240, onComplete: () => beamGfx.destroy() });

    const isCrit = Math.random() < (0.20 + fren.critBonus);
    const dmg = Math.round(this.data.stats.atk * 2.45 * (isCrit ? 1.5 : 1.0) * this.getDamageMultiplier());

    let hitAny = false;
    enemies.forEach((enemy) => {
      if (!enemy || !enemy.alive) return;
      const dx = enemy.sprite.x - this.sprite.x;
      const dy = enemy.sprite.y - (this.sprite.y - 6);
      const proj = dx * dir.x + dy * dir.y;
      const perp = Math.abs(dx * dir.y - dy * dir.x);
      if (proj >= -10 && proj <= 98 && perp <= 26) {
        const dealt = enemy.takeDamage(dmg, dir.x, dir.y, 200, true, true, this.sprite);
        this.applyLifesteal(dealt || dmg);
        this.gainUltimate(18);
        hitAny = true;
      }
    });

    if (hitAny) GamepadSystem.rumble(0.6, 120);
    onCombatAction?.('heavy', hitAny);
  }

  performEtherealStep(vx, vy, mapData, enemies, onCombatAction) {
    const now = this.scene.time.now;
    if (now < this.blinkCooldownUntil) return;

    const cdMult = this.sacrificedMemory === 'memoria_2' ? 0.80 : 1.0;
    this.blinkCooldownUntil = now + Math.round(820 * cdMult);
    this.invulnerableUntil = now + 340;

    let dx = vx;
    let dy = vy;
    if (dx === 0 && dy === 0) {
      const f = this.getFacingVector();
      dx = f.x;
      dy = f.y;
    } else {
      const l = Math.hypot(dx, dy);
      dx /= l;
      dy /= l;
    }

    const originX = this.sprite.x;
    const originY = this.sprite.y;

    // Calcula destino seguro: salta sobre barreiras de tinta (12) & abismos (20), evitando parar dentro de paredes sólidas!
    let destX = originX;
    let destY = originY;
    for (let dist = 56; dist >= 16; dist -= 8) {
      const cx = Phaser.Math.Clamp(originX + dx * dist, 18, (mapData?.grid?.[0]?.length || 24) * 16 - 18);
      const cy = Phaser.Math.Clamp(originY + dy * dist, 22, (mapData?.grid?.length || 16) * 16 - 18);
      if (!this.isTileBlockedForBlink(cx, cy, mapData)) {
        destX = cx;
        destY = cy;
        break;
      }
    }

    AudioSystem.playBlink(this.scene);
    this.playAction('dodge');

    // Rastro violeta
    for (let i = 0; i < 3; i += 1) {
      const ghost = this.scene.add
        .sprite(
          Phaser.Math.Linear(originX, destX, i / 3),
          Phaser.Math.Linear(originY, destY, i / 3),
          this.spriteKey,
          this.sprite.frame.name
        )
        .setOrigin(0.5, 0.85)
        .setTint(PALETTE.NEON_VIOLET)
        .setAlpha(0.5)
        .setDepth(originY - 1);
      this.scene.tweens.add({ targets: ghost, alpha: 0, duration: 240, onComplete: () => ghost.destroy() });
    }

    this.sprite.setPosition(destX, destY);

    // Bomba de Sombra deixada para trás na origem!
    if (this.combatUnlocked) {
      const bomb = this.scene.add.sprite(originX, originY - 6, 'cap2_fx', 4).setDepth(originY);
      this.scene.tweens.add({
        targets: bomb,
        scale: 1.4,
        duration: 420,
        onComplete: () => {
          if (!this.scene?.sys?.isActive()) {
            bomb.destroy();
            return;
          }
          AudioSystem.playExplosion(this.scene);
          bomb.setFrame(5).setScale(1.8);
          this.scene.tweens.add({ targets: bomb, alpha: 0, duration: 180, onComplete: () => bomb.destroy() });
          const dmg = Math.round(24 * this.getDamageMultiplier());
          (enemies || []).forEach((enemy) => {
            if (!enemy?.alive) return;
            const d = Phaser.Math.Distance.Between(originX, originY, enemy.sprite.x, enemy.sprite.y);
            if (d <= 46) {
              enemy.takeDamage(dmg, enemy.sprite.x - originX, enemy.sprite.y - originY, 130, true, false, this.sprite);
            }
          });
        },
      });
    }

    onCombatAction?.('blink', true);
  }

  isTileBlockedForBlink(wx, wy, mapData) {
    if (!mapData?.grid) return false;
    const col = Math.floor(wx / 16);
    const row = Math.floor((wy - 4) / 16);
    const tile = mapData.grid[row]?.[col];
    if (tile === undefined) return true;
    // Permite aterrissar apenas fora de paredes sólidas físicas (12 e 20 são gaps atravessáveis no meio, nunca destino final se == 20)
    return C2_SOLID_TILES.has(tile) || tile === 12 || tile === 20;
  }

  performShadowIllusion(onCombatAction) {
    const now = this.scene.time.now;
    if (now < this.illusionCooldownUntil) {
      AudioSystem.playCancel(this.scene);
      return false;
    }

    const cdMult = this.sacrificedMemory === 'memoria_2' ? 0.80 : 1.0;
    this.illusionCooldownUntil = now + Math.round(7000 * cdMult);
    this.destroyIllusionClone();

    AudioSystem.playIllusion(this.scene);
    const cloneSprite = this.scene.add
      .sprite(this.sprite.x, this.sprite.y, this.spriteKey, 0)
      .setOrigin(0.5, 0.85)
      .setTint(PALETTE.NEON_VIOLET)
      .setAlpha(0.75)
      .setDepth(this.sprite.y);

    const ring = this.scene.add
      .circle(this.sprite.x, this.sprite.y - 6, 16, PALETTE.NEON_VIOLET, 0.22)
      .setDepth(this.sprite.y - 1);
    ring.setStrokeStyle(1, PALETTE.CYAN, 0.85);

    this.scene.tweens.add({ targets: cloneSprite, alpha: 0.45, duration: 350, yoyo: true, repeat: -1 });
    this.showFloatingTag('ILUSÃO SOMBRIA!', PALETTE.NEON_VIOLET);

    this.illusionClone = {
      active: true,
      x: this.sprite.x,
      y: this.sprite.y,
      until: now + 4000,
      sprite: cloneSprite,
      ring,
    };

    onCombatAction?.('illusion', true);
    return true;
  }

  destroyIllusionClone() {
    if (!this.illusionClone) return;
    this.illusionClone.active = false;
    this.illusionClone.sprite?.destroy();
    this.illusionClone.ring?.destroy();
    this.illusionClone = null;
  }

  performDrainLife(enemies, onCombatAction) {
    if (!this.drainUnlocked) {
      this.showFloatingTag('DRENAR BLOQUEADO', PALETTE.MID_SLATE);
      return false;
    }
    const now = this.scene.time.now;
    if (now < this.drainCooldownUntil) {
      AudioSystem.playCancel(this.scene);
      return false;
    }

    const target = enemies
      .filter((e) => e.alive && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= 135)
      .sort((a, b) =>
        Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, a.sprite.x, a.sprite.y) -
        Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, b.sprite.x, b.sprite.y)
      )[0];

    if (!target) {
      AudioSystem.playCancel(this.scene);
      this.showFloatingTag('SEM ALVO PERTO!', PALETTE.ORANGE);
      return false;
    }

    const cdMult = this.sacrificedMemory === 'memoria_2' ? 0.80 : 1.0;
    this.drainCooldownUntil = now + Math.round(5500 * cdMult);
    this.isDrainingUntil = now + 900;
    AudioSystem.playDrain(this.scene);
    this.showFloatingTag('DRENAR VIDA!', PALETTE.BRIGHT_RED);

    const beam = this.scene.add.graphics().setDepth(8200);
    let ticks = 0;
    const ev = this.scene.time.addEvent({
      delay: 220,
      repeat: 3,
      callback: () => {
        ticks += 1;
        beam.clear();
        if (!this.sprite.active || !target.alive) {
          beam.destroy();
          return;
        }
        beam.lineStyle(5, PALETTE.DARK_RED, 0.9);
        beam.lineBetween(this.sprite.x, this.sprite.y - 10, target.sprite.x, target.sprite.y - 10);
        beam.lineStyle(2, PALETTE.BRIGHT_RED, 1);
        beam.lineBetween(this.sprite.x, this.sprite.y - 10, target.sprite.x, target.sprite.y - 10);
        const dmg = Math.round(10 * this.getDamageMultiplier());
        target.takeDamage(dmg, target.sprite.x - this.sprite.x, target.sprite.y - this.sprite.y, 20, false, true, this.sprite);
        this.hp = Math.min(this.maxHp, this.hp + 9);
        this.gainUltimate(6);
        onCombatAction?.('drain', true);
        if (ticks >= 4) {
          this.scene.time.delayedCall(120, () => beam.destroy());
        }
      },
    });
    return Boolean(ev);
  }

  useElixir(onCombatAction) {
    if (this.elixirs <= 0 || this.hp >= this.maxHp) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.elixirs -= 1;
    const heal = Math.min(this.maxHp - this.hp, Math.round(this.maxHp * 0.65));
    this.hp += heal;
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag(`ELIXIR +${heal}`, PALETTE.BRIGHT_RED);
    onCombatAction?.('elixir', true);
    return true;
  }

  useTonico(onCombatAction) {
    if (this.tonicos <= 0 || (this.hp >= this.maxHp && this.ultimate >= 100)) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.tonicos -= 1;
    const heal = Math.min(this.maxHp - this.hp, 45);
    this.hp += heal;
    this.gainUltimate(35);
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag(`TÔNICO +${heal}HP +AB`, PALETTE.NEON_VIOLET);
    onCombatAction?.('tonico', true);
    return true;
  }

  performSupremePact(enemies, onCombatAction) {
    const bossReady = enemies.some((e) => e.alive && e.isGuardiaoBoss && e.hp <= e.maxHp * 0.16);
    if (this.ultimate < 100 && !bossReady) {
      if (enemies.some((e) => e.alive)) {
        AudioSystem.playCancel(this.scene);
        this.showFloatingTag('ABISMO < 100%', PALETTE.LIGHT_SILVER);
      }
      return false;
    }

    this.ultimate = 0;
    this.invulnerableUntil = this.scene.time.now + 1400;
    this.playAction('ultimate');
    AudioSystem.playChains(this.scene);
    this.scene.cameras.main.flash(320, 201, 36, 60);
    this.scene.cameras.main.shake(360, 0.016);
    GamepadSystem.rumble(0.95, 280);
    this.showFloatingTag('PACTO SUPREMO!!', PALETTE.BRIGHT_RED);

    // 12 correntes negras convergem e lâmina colossal de sombra corta a arena!
    const chains = [];
    for (let i = 0; i < 12; i += 1) {
      const ang = (i / 12) * Math.PI * 2;
      const sx = this.sprite.x + Math.cos(ang) * 95;
      const sy = this.sprite.y + Math.sin(ang) * 75;
      const ch = this.scene.add.sprite(sx, sy, 'cap2_fx', 6).setRotation(ang).setDepth(8500);
      ch.play('c2_chains');
      this.scene.tweens.add({ targets: ch, x: this.sprite.x, y: this.sprite.y - 8, duration: 550, ease: 'Cubic.easeIn' });
      chains.push(ch);
    }

    const slashGfx = this.scene.add.graphics().setDepth(8510);
    this.scene.time.delayedCall(520, () => {
      if (!this.scene?.sys?.isActive()) return;
      chains.forEach((c) => c.destroy());
      slashGfx.lineStyle(18, PALETTE.BLACK, 1);
      slashGfx.lineBetween(this.sprite.x - 160, this.sprite.y + 80, this.sprite.x + 160, this.sprite.y - 90);
      slashGfx.lineStyle(6, PALETTE.NEON_VIOLET, 1);
      slashGfx.lineBetween(this.sprite.x - 160, this.sprite.y + 80, this.sprite.x + 160, this.sprite.y - 90);
      this.scene.tweens.add({ targets: slashGfx, alpha: 0, duration: 360, onComplete: () => slashGfx.destroy() });

      const finalDmg = Math.round(145 * this.getDamageMultiplier());
      enemies.forEach((enemy) => {
        if (!enemy?.alive) return;
        const dx = enemy.sprite.x - this.sprite.x;
        const dy = enemy.sprite.y - this.sprite.y;
        enemy.takeDamage(enemy.isGuardiaoBoss ? Math.max(finalDmg, enemy.hp + 10) : finalDmg, dx, dy, 220, true, true, this.sprite);
      });
    });

    onCombatAction?.('ultimate', true);
    return true;
  }

  gainUltimate(amount) {
    this.ultimate = Math.min(100, this.ultimate + amount);
  }

  takeDamage(amount) {
    const now = this.scene.time.now;
    if (now < this.invulnerableUntil) return false;

    this.invulnerableUntil = now + 520;
    const recklessMult = this.sacrificedMemory === 'memoria_2' ? 1.15 : 1.0;
    const finalDmg = Math.max(1, Math.round(amount * recklessMult));
    this.hp = Math.max(0, this.hp - finalDmg);
    this.gainUltimate(14);
    AudioSystem.playHit(this.scene);
    this.showFloatingTag(`-${finalDmg}`, PALETTE.BRIGHT_RED);
    triggerCombatImpact(this.scene, 'hurt');
    GamepadSystem.rumble(0.65, 130);

    this.sprite.setTint(PALETTE.BRIGHT_RED);
    this.scene.time.delayedCall(140, () => {
      if (this.sprite?.active) this.sprite.clearTint();
    });
    return true;
  }

  showFloatingTag(text, color) {
    const label = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 30, text, {
      color,
      originX: 0.5,
      depth: 8200,
      scrollFactor: 1,
    });
    this.scene.tweens.add({
      targets: [label.main, label.shadow].filter(Boolean),
      y: '-=16',
      alpha: 0,
      duration: 750,
      onComplete: () => label.destroy(),
    });
  }

  destroy() {
    this.destroyIllusionClone();
    this.sprite?.destroy();
  }
}
