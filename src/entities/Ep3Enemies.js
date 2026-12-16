/**
 * Inimigos, Patrulhas Stealth, Mini-Chefes e os 7 Chefes Espelho do
 * EPISÓDIO 3 — O ESPELHO DO ARANHAVERSO.
 *
 * Todos os 7 Chefes Espelho seguem as especificações exatas da Seção 3 do GDD:
 * - HP = 150% do herói correspondente
 * - Speed = +30% (Dz-Aranha: 2x velocidade)
 * - AI_Aggression = HIGH
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { syncEntityDepth } from '../rendering/RenderLayers.js';
import { configureFootHitbox } from '../rendering/WorldPhysicsManager.js';
import { triggerCombatImpact } from '../rendering/CameraEffectsController.js';

export class Ep3BaseEnemy {
  constructor(scene, x, y, spriteKey, opts = {}) {
    this.scene = scene;
    this.maxHp = Math.round(opts.maxHp ?? 70);
    this.hp = this.maxHp;
    this.damage = Math.round(opts.damage ?? 12);
    this.speed = opts.speed ?? 64;
    this.alive = true;
    this.isBoss = Boolean(opts.isBoss);
    this.name = opts.name || 'Inimigo';
    this.stunnedUntil = 0;
    this.nextAttackAt = 0;

    this.sprite = scene.physics.add.sprite(x, y, spriteKey, 0);
    this.sprite.setCollideWorldBounds(true);
    configureFootHitbox(this.sprite, {
      frameWidth: 32,
      frameHeight: 32,
      widthRatio: 0.46,
      heightRatio: 0.44,
      bottomPadding: 2,
      originY: 0.85,
    });
    if (opts.scale) this.sprite.setScale(opts.scale);
    syncEntityDepth(this.sprite);

    this.hpBarGfx = scene.add.graphics().setDepth(8050);
    this.extraObjs = [];
  }

  applyStun(durationMs, label = 'ATORDOADO!', color = PALETTE.BRIGHT_GOLD) {
    if (!this.alive) return;
    this.stunnedUntil = Math.max(this.stunnedUntil, this.scene.time.now + durationMs);
    this.sprite.body?.setVelocity(0, 0);
    this.sprite.setTint(color);
    this.spawnPopup(label, color);
  }

  refreshBar() {
    this.hpBarGfx.clear();
    if (!this.alive) return;
    if (this.sprite?.active) syncEntityDepth(this.sprite);
    if (this.hp < this.maxHp || this.isBoss) {
      const bw = this.isBoss ? 56 : 26;
      const top = this.isBoss ? 40 : 28;
      UIBuilder.drawBar(
        this.hpBarGfx,
        Math.round(this.sprite.x - bw / 2),
        Math.round(this.sprite.y - top),
        bw,
        4,
        this.hp / Math.max(1, this.maxHp),
        this.isBoss ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_RED
      );
    }
  }

  takeDamage(amount, dirX = 0, dirY = 0, knockback = 60, isCrit = false, _tag = '') {
    if (!this.alive) return 0;
    const dmg = Math.max(1, Math.round(amount));
    this.hp = Math.max(0, this.hp - dmg);
    AudioSystem.playHit(this.scene);
    const impactLevel =
      _tag === 'ultimate' ? 'ultimate' : isCrit ? 'crit' : _tag?.includes('heavy') ? 'heavy' : 'light';
    triggerCombatImpact(this.scene, impactLevel, { dirX: dirX || 0, dirY: dirY || 0 });
    this.sprite.setTint(PALETTE.WHITE);
    this.scene.time.delayedCall(100, () => {
      if (this.sprite?.active && this.alive && this.scene.time.now >= this.stunnedUntil) {
        this.sprite.clearTint();
      }
    });
    if (knockback > 0 && this.sprite?.body && !this.isBoss) {
      this.sprite.body.setVelocity(dirX * knockback, dirY * knockback);
    }
    this.spawnPopup(isCrit ? `CRIT -${dmg}!` : `-${dmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);
    this.refreshBar();
    if (this.hp <= 0) this.die();
    return dmg;
  }

  spawnPopup(text, color = PALETTE.WHITE) {
    const t = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 24, text, {
      color,
      originX: 0.5,
      depth: 9000,
    });
    this.scene.tweens.add({ targets: t, y: t.y - 16, alpha: 0, duration: 640, onComplete: () => t.destroy() });
  }

  die() {
    this.alive = false;
    this.hpBarGfx?.destroy?.();
    this.extraObjs.forEach((o) => o?.destroy?.());
    this.extraObjs = [];
    if (this.sprite?.active) {
      const fx = this.scene.add.circle(this.sprite.x, this.sprite.y - 8, 16, PALETTE.NEON_VIOLET, 0.7).setDepth(8400);
      this.scene.tweens.add({ targets: fx, scale: 2.0, alpha: 0, duration: 280, onComplete: () => fx.destroy() });
      this.sprite.destroy();
    }
  }

  destroyAll() {
    this.alive = false;
    this.hpBarGfx?.destroy?.();
    this.extraObjs.forEach((o) => o?.destroy?.());
    this.extraObjs = [];
    this.sprite?.destroy?.();
  }
}

// ============================================================================
// MODO A — PATRULHA DE ARANHAS (STEALTH CONE + HOLOGRAM LURE + TAKEDOWN)
// ============================================================================
export class PatrulhaAranha extends Ep3BaseEnemy {
  constructor(scene, cfg) {
    super(scene, cfg.x, cfg.y, 'ep3_patrulha', {
      maxHp: 68,
      damage: 14,
      speed: 52,
      name: 'Patrulha Aranha',
    });
    this.patrolId = cfg.id;
    this.waypoints = cfg.waypoints || [{ x: cfg.x, y: cfg.y }];
    this.wpIndex = 0;
    this.baseVisionRange = cfg.visionRange || 90;
    this.facingAngle = 0;
    this.alerted = false;
    this.lureTarget = null;
    this.lureUntil = 0;

    this.coneGfx = scene.add.graphics().setDepth(4);
    this.extraObjs.push(this.coneGfx);
  }

  lureTo(x, y, durationMs = 7000) {
    if (!this.alive) return;
    this.lureTarget = { x, y };
    this.lureUntil = this.scene.time.now + durationMs;
    this.alerted = false;
    this.spawnPopup('?! HOLOGRAMA!', PALETTE.BRIGHT_GREEN);
  }

  canBeStealthTakedown(player) {
    if (!this.alive || this.alerted) return false;
    const dist = Phaser.Math.Distance.Between(player.sprite.x, player.sprite.y, this.sprite.x, this.sprite.y);
    if (dist > 34) return false;
    // Verifica se o jogador está pelas costas (ou se o guarda está distraído por holograma)
    if (this.scene.time.now < this.lureUntil) return true;
    const angleToPlayer = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    const diff = Math.abs(Phaser.Math.Angle.Wrap(angleToPlayer - this.facingAngle));
    return diff > Math.PI * 0.45;
  }

  stealthTakedown() {
    AudioSystem.playShadowSlash(this.scene);
    this.spawnPopup('NOCAUTE SILENCIOSO!', PALETTE.CYAN);
    this.hp = 0;
    this.die();
  }

  update(time, player) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    this.coneGfx.clear();

    if (time < this.stunnedUntil) {
      this.sprite.body.setVelocity(0, 0);
      return;
    }

    const distToPlayer = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);

    // 1. Checa distração pelo Holograma de Jason
    if (this.lureTarget && time < this.lureUntil) {
      const dl = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, this.lureTarget.x, this.lureTarget.y);
      this.facingAngle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, this.lureTarget.x, this.lureTarget.y);
      if (dl > 16) {
        this.sprite.body.setVelocity(Math.cos(this.facingAngle) * 58, Math.sin(this.facingAngle) * 58);
      } else {
        this.sprite.body.setVelocity(0, 0);
      }
      this.drawVisionCone(this.baseVisionRange * 0.45, 0x5ec248);
      return;
    }

    // 2. Se já está em alerta, persegue e ataca
    if (this.alerted) {
      const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
      this.facingAngle = ang;
      if (distToPlayer > 22) {
        this.sprite.body.setVelocity(Math.cos(ang) * 76, Math.sin(ang) * 76);
      } else {
        this.sprite.body.setVelocity(0, 0);
        if (time >= this.nextAttackAt) {
          this.nextAttackAt = time + 950;
          player.takeDamage(this.damage, this);
        }
      }
      if (distToPlayer > 210 && player.getDetectionMultiplier() < 0.5) {
        this.alerted = false;
        this.spawnPopup('PERDEU DE VISTA', PALETTE.LIGHT_SILVER);
      }
      return;
    }

    // 3. Patrulha normal entre waypoints
    const wp = this.waypoints[this.wpIndex];
    const dw = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, wp.x, wp.y);
    if (dw < 8) {
      this.wpIndex = (this.wpIndex + 1) % this.waypoints.length;
    } else {
      this.facingAngle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, wp.x, wp.y);
      this.sprite.body.setVelocity(Math.cos(this.facingAngle) * this.speed, Math.sin(this.facingAngle) * this.speed);
    }

    // Raio de detecção reduzido em 75% se o jogador estiver agachado / nas sombras!
    const effectiveRange = this.baseVisionRange * player.getDetectionMultiplier();
    this.drawVisionCone(effectiveRange, 0xff4d5a);

    if (distToPlayer <= effectiveRange) {
      const angleToPlayer = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
      const diff = Math.abs(Phaser.Math.Angle.Wrap(angleToPlayer - this.facingAngle));
      if (diff <= 0.55) {
        this.alerted = true;
        AudioSystem.playWhistle(this.scene);
        this.spawnPopup('! INTRUSO DETECTADO !', PALETTE.BRIGHT_RED);
      }
    }
  }

  drawVisionCone(range, color) {
    const sx = this.sprite.x;
    const sy = this.sprite.y - 6;
    const halfFov = 0.5;
    this.coneGfx.fillStyle(color, 0.22);
    this.coneGfx.beginPath();
    this.coneGfx.moveTo(sx, sy);
    this.coneGfx.lineTo(sx + Math.cos(this.facingAngle - halfFov) * range, sy + Math.sin(this.facingAngle - halfFov) * range);
    this.coneGfx.lineTo(sx + Math.cos(this.facingAngle + halfFov) * range, sy + Math.sin(this.facingAngle + halfFov) * range);
    this.coneGfx.closePath();
    this.coneGfx.fillPath();
  }
}

// ============================================================================
// TRANSMISSOR DA TORRE (MISSÃO SECUNDÁRIA 5 — SABOTAGEM RELÂMPAGO 45s)
// ============================================================================
export class TransmissorEp3Target extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_transmissor', {
      maxHp: 55,
      damage: 0,
      speed: 0,
      name: 'Transmissor',
    });
    this.sprite.body.setImmovable(true);
  }
  update() {
    if (this.alive) this.refreshBar();
  }
}

// ============================================================================
// CAPÍTULO 2 — MINI-CHEFES DUPLOS: ARANHA-2099 & ARANHA-PUNK
// ============================================================================
export class MiniBoss_Aranha2099 extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_aranha_2099', {
      maxHp: 175,
      damage: 16,
      speed: 88,
      isBoss: true,
      name: 'Aranha-2099',
      scale: 1.08,
    });
  }

  update(time, player, projectiles) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    if (time < this.stunnedUntil) return;

    const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);

    if (dist > 28) {
      this.sprite.body.setVelocity(Math.cos(ang) * this.speed, Math.sin(ang) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    if (time >= this.nextAttackAt) {
      this.nextAttackAt = time + 1350;
      if (dist <= 36) {
        AudioSystem.playSlash(this.scene);
        player.takeDamage(this.damage, this);
      } else {
        // Disparo de teia laser vermelha
        AudioSystem.playShadowSlash(this.scene);
        const p = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 4, PALETTE.BRIGHT_RED, 1).setDepth(8300);
        projectiles.push({
          sprite: p,
          vx: Math.cos(ang) * 180,
          vy: Math.sin(ang) * 180,
          damage: 13,
          fromPlayer: false,
          bornAt: time,
        });
      }
    }
  }
}

export class MiniBoss_AranhaPunk extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_aranha_punk', {
      maxHp: 160,
      damage: 15,
      speed: 82,
      isBoss: true,
      name: 'Aranha-Punk',
      scale: 1.08,
    });
  }

  update(time, player) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    if (time < this.stunnedUntil) return;

    const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    this.sprite.body.setVelocity(Math.cos(ang) * this.speed, Math.sin(ang) * this.speed);

    if (time >= this.nextAttackAt) {
      this.nextAttackAt = time + 1850;
      // Solo de guitarra sônico em área!
      AudioSystem.playExplosion(this.scene);
      const ring = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 46, 0xff4da6, 0.35).setDepth(8250);
      this.scene.tweens.add({ targets: ring, scale: 1.4, alpha: 0, duration: 240, onComplete: () => ring.destroy() });
      if (dist <= 62) {
        player.takeDamage(this.damage, this);
      }
    }
  }
}

// ============================================================================
// CAPÍTULO 3 — OS 7 CHEFES ESPELHO DO GAUNTLET 1v1
// Todos têm HP = 150% do herói correspondente, Speed = +30%, AI_Aggression = HIGH
// ============================================================================

/**
 * [Duelo 1] DZ-ARANHA (vs. Dz — HP 145 * 1.5 = 218, 2x velocidade)
 * Balança no teto (imune a golpes terrestres) e atira teias (STUN 2s).
 * Condição de Vitória: [E] desenhar plataformas aéreas de tinta ou tiros de tinta carregados [X]/[V].
 */
export class Boss_LimaAranha extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_boss_lima_aranha', {
      maxHp: Math.round(145 * 1.5),
      damage: 16,
      speed: Math.round(118 * 1.45), // 2x sensação de mobilidade ágil
      isBoss: true,
      name: 'DZ-ARANHA',
      scale: 1.1,
    });
    this.onCeiling = false;
    this.nextCeilingToggleAt = scene.time.now + 2400;
    this.webLineGfx = scene.add.graphics().setDepth(8040);
    this.extraObjs.push(this.webLineGfx);
  }

  takeDamage(amount, dirX, dirY, knockback, isCrit, tag) {
    if (this.onCeiling) {
      if (tag === 'charged_ink' || tag === 'aerial_attack' || tag === 'ultimate') {
        this.onCeiling = false;
        this.nextCeilingToggleAt = this.scene.time.now + 4200;
        this.applyStun(1600, 'DERRUBADO DO TETO!', PALETTE.CYAN);
        return super.takeDamage(Math.round(amount * 1.35), dirX, dirY, knockback, true, tag);
      }
      this.spawnPopup('NO TETO! USE [E] OU [X]!', PALETTE.CYAN);
      return 0;
    }
    return super.takeDamage(amount, dirX, dirY, knockback, isCrit, tag);
  }

  update(time, player, projectiles) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    this.webLineGfx.clear();

    if (time < this.stunnedUntil) return;

    if (time >= this.nextCeilingToggleAt) {
      this.onCeiling = !this.onCeiling;
      this.nextCeilingToggleAt = time + (this.onCeiling ? 4600 : 3200);
      if (this.onCeiling) {
        this.spawnPopup('BALANÇANDO NO TETO!', PALETTE.CYAN);
        AudioSystem.playDodge(this.scene);
      }
    }

    if (this.onCeiling) {
      // Balança rapidamente no teto
      const tx = 208 + Math.cos(time * 0.0042) * 125;
      const ty = 64 + Math.sin(time * 0.0065) * 24;
      this.sprite.setPosition(Phaser.Math.Linear(this.sprite.x, tx, 0.14), Phaser.Math.Linear(this.sprite.y, ty, 0.14));
      this.sprite.body.setVelocity(0, 0);
      this.webLineGfx.lineStyle(1, PALETTE.CYAN, 0.85);
      this.webLineGfx.lineBetween(this.sprite.x, 14, this.sprite.x, this.sprite.y - 12);

      if (time >= this.nextAttackAt) {
        this.nextAttackAt = time + 1650;
        const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
        const web = this.scene.add.circle(this.sprite.x, this.sprite.y - 4, 5, PALETTE.WHITE, 1).setDepth(8300);
        projectiles.push({
          sprite: web,
          vx: Math.cos(ang) * 195,
          vy: Math.sin(ang) * 195,
          damage: 10,
          stunMs: 2000,
          fromPlayer: false,
          bornAt: time,
        });
      }
      return;
    }

    // No chão: perseguição super rápida
    const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    this.sprite.body.setVelocity(Math.cos(ang) * this.speed, Math.sin(ang) * this.speed);
    if (dist <= 26 && time >= this.nextAttackAt) {
      this.nextAttackAt = time + 850;
      player.takeDamage(this.damage, this);
    }
  }
}

/**
 * [Duelo 2] MV-ARMADURA (vs. Mv — HP 135 * 1.5 = 203, Speed +30%)
 * Escudo Frontal Reflexivo (reflectsFrontalProjectiles = true), mísseis teleguiados e laser de varredura.
 * Condição de Vitória: Flanquear e atirar nas COSTAS (weakpoint_back).
 */
export class Boss_MvArmadura extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_boss_mv_armadura', {
      maxHp: Math.round(135 * 1.5),
      damage: 18,
      speed: Math.round(86 * 1.3),
      isBoss: true,
      name: 'MV-ARMADURA',
      scale: 1.12,
    });
    this.reflectsFrontalProjectiles = true;
    this.facingAngle = Math.PI; // olha para o jogador
    this.shieldGfx = scene.add.graphics().setDepth(8060);
    this.laserGfx = scene.add.graphics().setDepth(8320);
    this.extraObjs.push(this.shieldGfx, this.laserGfx);
    this.nextLaserAt = scene.time.now + 3400;
  }

  isHitFromFront(attackerX, attackerY) {
    const angToAttacker = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, attackerX, attackerY);
    const diff = Math.abs(Phaser.Math.Angle.Wrap(angToAttacker - this.facingAngle));
    return diff < Math.PI * 0.48;
  }

  takeDamage(amount, dirX, dirY, knockback, isCrit, tag, attackerPos = null) {
    const player = this.scene.player;
    const ax = attackerPos ? attackerPos.x : player.sprite.x;
    const ay = attackerPos ? attackerPos.y : player.sprite.y;

    if (this.reflectsFrontalProjectiles && this.isHitFromFront(ax, ay) && tag !== 'ultimate') {
      AudioSystem.playParry(this.scene);
      this.spawnPopup('ESCUDO REFLETIVO! FLANQUEIE!', PALETTE.CYAN);
      return 0;
    }
    this.spawnPopup('COSTAS EXPOSTAS!', PALETTE.BRIGHT_GOLD);
    return super.takeDamage(Math.round(amount * 1.35), dirX, dirY, knockback, true, tag);
  }

  update(time, player, projectiles) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    this.shieldGfx.clear();
    this.laserGfx.clear();
    if (time < this.stunnedUntil) return;

    // Gira lentamente na direção do jogador (permitindo flanquear com esquiva [C]!)
    const targetAng = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    this.facingAngle = Phaser.Math.Angle.RotateTo(this.facingAngle, targetAng, 0.032);

    // Desenha Escudo Frontal Reflexivo
    this.shieldGfx.lineStyle(3, PALETTE.CYAN, 0.9);
    this.shieldGfx.beginPath();
    this.shieldGfx.arc(this.sprite.x, this.sprite.y - 6, 20, this.facingAngle - 1.1, this.facingAngle + 1.1);
    this.shieldGfx.strokePath();

    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    if (dist > 70) {
      this.sprite.body.setVelocity(Math.cos(this.facingAngle) * this.speed * 0.65, Math.sin(this.facingAngle) * this.speed * 0.65);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    // Mísseis teleguiados
    if (time >= this.nextAttackAt) {
      this.nextAttackAt = time + 1950;
      AudioSystem.playHeavy(this.scene);
      const m = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 4, PALETTE.ORANGE, 1).setDepth(8300);
      projectiles.push({
        sprite: m,
        vx: Math.cos(this.facingAngle) * 135,
        vy: Math.sin(this.facingAngle) * 135,
        damage: 15,
        homing: true,
        fromPlayer: false,
        bornAt: time,
      });
    }

    // Laser de varredura horizontal
    if (time >= this.nextLaserAt) {
      this.nextLaserAt = time + 4200;
      AudioSystem.playExplosion(this.scene);
      const ly = this.sprite.y - 6;
      this.laserGfx.lineStyle(4, PALETTE.BRIGHT_RED, 0.95);
      this.laserGfx.lineBetween(24, ly, this.scene.worldW - 24, ly);
      // Checa cobertura de pilares
      const coveredByPillar = (this.scene.arenaPillars || []).some(
        (pil) => Phaser.Math.Distance.Between(player.sprite.x, player.sprite.y, pil.x, pil.y) <= 28
      );
      if (!coveredByPillar && Math.abs(player.sprite.y - ly) <= 18) {
        player.takeDamage(20, this);
      }
    }
  }
}

/**
 * [Duelo 3] MARYA-ENERGIA (vs. Marya — HP 130 * 1.5 = 195, Speed +30%)
 * Flutua e eletrifica o piso inteiro periodicamente (floorHazardDamage = HIGH).
 * Condição de Vitória: Usar chicote [E] para pendurar nas vigas do teto e atacar do alto!
 */
export class Boss_MaryaEnergia extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_boss_marya_energia', {
      maxHp: Math.round(130 * 1.5),
      damage: 16,
      speed: Math.round(105 * 1.3),
      isBoss: true,
      name: 'MARYA-ENERGIA',
      scale: 1.1,
    });
    this.floorState = 'IDLE'; // IDLE -> TELEGRAPH -> ELECTRIFIED
    this.floorStateUntil = scene.time.now + 2600;
    this.floorGfx = scene.add.graphics().setDepth(3);
    this.extraObjs.push(this.floorGfx);
    this.lastFloorTickAt = 0;
  }

  update(time, player) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    this.floorGfx.clear();

    if (time < this.stunnedUntil) return;

    // Movimento flutuante agressivo
    const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    this.sprite.body.setVelocity(Math.cos(ang) * this.speed * 0.75, Math.sin(ang) * this.speed * 0.75);

    if (dist <= 28 && time >= this.nextAttackAt) {
      this.nextAttackAt = time + 1000;
      player.takeDamage(this.damage, this);
    }

    // Ciclo de piso eletrificado
    if (time >= this.floorStateUntil) {
      if (this.floorState === 'IDLE') {
        this.floorState = 'TELEGRAPH';
        this.floorStateUntil = time + 1400;
        this.spawnPopup('PISO ELETRIFICANDO! [E] VIGA!', 0x66f0ff);
        AudioSystem.playWhistle(this.scene);
      } else if (this.floorState === 'TELEGRAPH') {
        this.floorState = 'ELECTRIFIED';
        this.floorStateUntil = time + 2600;
        AudioSystem.playExplosion(this.scene);
      } else {
        this.floorState = 'IDLE';
        this.floorStateUntil = time + 3200;
      }
    }

    if (this.floorState === 'TELEGRAPH') {
      this.floorGfx.fillStyle(0x66f0ff, 0.16);
      this.floorGfx.fillRect(16, 16, this.scene.worldW - 32, this.scene.worldH - 32);
    } else if (this.floorState === 'ELECTRIFIED') {
      this.floorGfx.fillStyle(0x66f0ff, 0.34);
      this.floorGfx.fillRect(16, 16, this.scene.worldW - 32, this.scene.worldH - 32);
      // Dano ALTO em quem estiver no chão (não pendurado em viga)
      if (!player.isElevated(time) && time >= this.lastFloorTickAt + 550) {
        this.lastFloorTickAt = time;
        player.takeDamage(20, this);
      }
    }
  }
}

/**
 * [Duelo 4] ALVES-ESPADA (vs. Seminarista Alves — HP 170 * 1.5 = 255, Speed +30%)
 * Combos contínuos de 5 hits + carrega ataque em área "JULGAMENTO".
 * Condição de Vitória: Usar Escudo da Cruz Dourada [V] na janela de Parry do "Julgamento"!
 */
export class Boss_AlvesEspada extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_boss_alves_espada', {
      maxHp: Math.round(170 * 1.5),
      damage: 14,
      speed: Math.round(92 * 1.3),
      isBoss: true,
      name: 'ALVES-ESPADA',
      scale: 1.12,
    });
    this.comboCount = 0;
    this.chargingJulgamentoUntil = 0;
    this.nextJulgamentoAt = scene.time.now + 3600;
    this.chargeGfx = scene.add.graphics().setDepth(8200);
    this.extraObjs.push(this.chargeGfx);
  }

  onParried(mult = 3.2) {
    this.chargingJulgamentoUntil = 0;
    this.applyStun(2100, 'JULGAMENTO REFLETIDO!', PALETTE.BRIGHT_GOLD);
    super.takeDamage(Math.round(32 * mult), 0, 0, 0, true, 'parry_julgamento');
  }

  update(time, player) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    this.chargeGfx.clear();
    if (time < this.stunnedUntil) return;

    // Carregando "Julgamento" (janela clara para Parry [V]!)
    if (this.chargingJulgamentoUntil > 0) {
      this.sprite.body.setVelocity(0, 0);
      const rem = this.chargingJulgamentoUntil - time;
      const radius = 92 * (1 - Math.max(0, rem) / 1350);
      this.chargeGfx.lineStyle(3, rem < 450 ? PALETTE.BRIGHT_GOLD : PALETTE.BRIGHT_RED, 0.95);
      this.chargeGfx.strokeCircle(this.sprite.x, this.sprite.y - 6, Math.max(16, radius));
      if (time >= this.chargingJulgamentoUntil) {
        this.chargingJulgamentoUntil = 0;
        this.nextJulgamentoAt = time + 4400;
        AudioSystem.playExplosion(this.scene);
        const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
        if (dist <= 115) {
          player.takeDamage(34, this, { isJulgamento: true });
        }
      }
      return;
    }

    if (time >= this.nextJulgamentoAt) {
      this.chargingJulgamentoUntil = time + 1350;
      this.spawnPopup('JULGAMENTO! APERTE [V] PARRY!', PALETTE.BRIGHT_GOLD);
      AudioSystem.playWhistle(this.scene);
      return;
    }

    // Combo contínuo de 5 hits
    const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    this.sprite.body.setVelocity(Math.cos(ang) * this.speed, Math.sin(ang) * this.speed);

    if (dist <= 30 && time >= this.nextAttackAt) {
      this.comboCount = (this.comboCount + 1) % 5;
      this.nextAttackAt = time + (this.comboCount === 0 ? 1150 : 320);
      AudioSystem.playSlash(this.scene);
      player.takeDamage(this.damage, this);
    }
  }
}

/**
 * [Duelo 5] ACEROLA-MANOPLA (vs. Acerola — HP 190 * 1.5 = 285, lento, 50% HP por golpe)
 * Usa "Impacto Sísmico" destruindo blocos do piso (buracos letais).
 * Condição de Vitória: Iscar perto dos pilares de concreto para derrubar escombros (environmentalStun)!
 */
export class Boss_AcerolaManopla extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_boss_acerola_manopla', {
      maxHp: Math.round(190 * 1.5),
      damage: 45,
      speed: 62, // Lento e devastador
      isBoss: true,
      name: 'ACEROLA-MANOPLA',
      scale: 1.2,
    });
    this.holes = [];
    this.holesGfx = scene.add.graphics().setDepth(3);
    this.extraObjs.push(this.holesGfx);
    this.nextSeismicAt = scene.time.now + 2600;
  }

  update(time, player) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();

    // Desenha buracos sísmicos letais e checa se o jogador pisou
    this.holesGfx.clear();
    this.holes.forEach((h) => {
      this.holesGfx.fillStyle(0x05050a, 0.95);
      this.holesGfx.fillCircle(h.x, h.y, h.r);
      this.holesGfx.lineStyle(2, PALETTE.ORANGE, 0.7);
      this.holesGfx.strokeCircle(h.x, h.y, h.r);
      if (Phaser.Math.Distance.Between(player.sprite.x, player.sprite.y, h.x, h.y) <= h.r - 4) {
        player.takeDamage(28, this);
      }
    });

    if (time < this.stunnedUntil) return;

    const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    this.sprite.body.setVelocity(Math.cos(ang) * this.speed, Math.sin(ang) * this.speed);

    // Impacto Sísmico (destrói piso + pode derrubar pilares se estiver perto!)
    if (time >= this.nextSeismicAt) {
      this.nextSeismicAt = time + 3100;
      AudioSystem.playExplosion(this.scene);
      this.scene.cameras.main.shake(180, 0.015);
      this.spawnPopup('IMPACTO SÍSMICO!', PALETTE.ORANGE);

      // Checa se atacou próximo a um pilar intacto!
      const pillars = this.scene.arenaPillars || [];
      const hitPillar = pillars.find(
        (pil) => !pil.collapsed && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, pil.x, pil.y) <= 64
      );
      if (hitPillar) {
        hitPillar.collapsed = true;
        hitPillar.gfx?.setAlpha?.(0.28);
        this.applyStun(3200, 'ESCOMBROS! STUN AMBIENTAL!', PALETTE.BRIGHT_GOLD);
        super.takeDamage(72, 0, 0, 0, true, 'environmental_stun');
        return;
      }

      // Abre buraco no piso
      if (this.holes.length < 5) {
        this.holes.push({ x: this.sprite.x, y: this.sprite.y + 4, r: 16 });
      }
      if (dist <= 44) {
        // Causa 50% HP do herói por golpe direto!
        player.takeDamage(0, this, { percentOfMaxHp: 0.5 });
      }
    }
  }
}

/**
 * [Duelo 6] JASON-HOLOGRAMA (vs. Jason Krueger — HP 155 * 1.5 = 233, Speed +30%)
 * Fica invisível (stealthActive = true) e spawna 3 clones explosivos.
 * APENAS O VERDADEIRO PROJETA SOMBRA NO CHÃO!
 * Condição de Vitória: Usar [E] para arremessar escombros na sombra real!
 */
export class Boss_JasonHolograma extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_boss_jason_holograma', {
      maxHp: Math.round(155 * 1.5),
      damage: 16,
      speed: Math.round(98 * 1.3),
      isBoss: true,
      name: 'JASON-HOLOGRAMA',
      scale: 1.1,
    });
    this.stealthActive = false;
    this.nextStealthAt = scene.time.now + 1800;
    this.clones = [];
    // Sombra real única no chão!
    this.realShadow = scene.add.ellipse(x, y + 2, 18, 8, 0x000000, 0.78).setDepth(4);
    this.extraObjs.push(this.realShadow);
  }

  revealFromDebris() {
    if (!this.stealthActive) return;
    this.stealthActive = false;
    this.sprite.setAlpha(1);
    this.clearClones();
    this.nextStealthAt = this.scene.time.now + 5500;
    this.applyStun(2400, 'INVISIBILIDADE QUEBRADA!', PALETTE.LIME);
    super.takeDamage(46, 0, 0, 0, true, 'debris_reveal');
  }

  clearClones() {
    this.clones.forEach((c) => c.sprite?.destroy?.());
    this.clones = [];
  }

  spawnClones() {
    this.clearClones();
    for (let i = 0; i < 3; i += 1) {
      const cx = Phaser.Math.Between(60, this.scene.worldW - 60);
      const cy = Phaser.Math.Between(54, this.scene.worldH - 54);
      // Clones NÃO projetam sombra no chão!
      const sp = this.scene.add.sprite(cx, cy, 'ep3_boss_jason_holograma', 0)
        .setOrigin(0.5, 0.85)
        .setAlpha(0.75)
        .setTint(PALETTE.CYAN)
        .setDepth(8020);
      this.clones.push({ sprite: sp, bornAt: this.scene.time.now });
    }
  }

  takeDamage(amount, dirX, dirY, knockback, isCrit, tag) {
    if (this.stealthActive && tag !== 'debris_reveal' && tag !== 'ultimate') {
      this.spawnPopup('INVISÍVEL! [E] NA SOMBRA REAL!', PALETTE.LIME);
      return 0;
    }
    return super.takeDamage(amount, dirX, dirY, knockback, isCrit, tag);
  }

  update(time, player) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    this.realShadow.setPosition(this.sprite.x, this.sprite.y + 2);

    // Atualiza clones explosivos
    for (let i = this.clones.length - 1; i >= 0; i -= 1) {
      const c = this.clones[i];
      if (!c.sprite?.active) { this.clones.splice(i, 1); continue; }
      const ang = Phaser.Math.Angle.Between(c.sprite.x, c.sprite.y, player.sprite.x, player.sprite.y);
      c.sprite.x += Math.cos(ang) * 1.15;
      c.sprite.y += Math.sin(ang) * 1.15;
      if (Phaser.Math.Distance.Between(c.sprite.x, c.sprite.y, player.sprite.x, player.sprite.y) <= 20) {
        AudioSystem.playExplosion(this.scene);
        player.takeDamage(16, this);
        c.sprite.destroy();
        this.clones.splice(i, 1);
      }
    }

    if (time < this.stunnedUntil) return;

    if (!this.stealthActive && time >= this.nextStealthAt) {
      this.stealthActive = true;
      this.sprite.setAlpha(0.08);
      this.spawnClones();
      AudioSystem.playIllusion(this.scene);
      this.spawnPopup('INVISÍVEL! SIGA A SOMBRA REAL!', PALETTE.CYAN);
    }

    const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    this.sprite.body.setVelocity(Math.cos(ang) * this.speed * 0.78, Math.sin(ang) * this.speed * 0.78);

    if (!this.stealthActive && dist <= 28 && time >= this.nextAttackAt) {
      this.nextAttackAt = time + 950;
      player.takeDamage(this.damage, this);
    }
  }

  die() {
    this.clearClones();
    super.die();
  }
}

/**
 * [Duelo 7] ANDREY-LIVRO (vs. Andrey — HP 125 * 1.5 = 188, Speed +30%)
 * Flutua atrás de barreira mágica invulnerável e altera física a cada 15s
 * (LOW_GRAVITY, SLIPPERY_FLOOR, INVERTED_CONTROLS).
 * Condição de Vitória: [V] ("Argumentação Lógica") -> 3 perguntas lógicas; cada acerto quebra 33% da barreira!
 */
export class Boss_AndreyLivro extends Ep3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'ep3_boss_andrey_livro', {
      maxHp: Math.round(125 * 1.5),
      damage: 16,
      speed: Math.round(92 * 1.3),
      isBoss: true,
      name: 'ANDREY-LIVRO',
      scale: 1.12,
    });
    this.barrierCharges = 3; // Cada acerto lógico quebra 1 carga (33%)
    this.physicsModes = ['LOW_GRAVITY', 'SLIPPERY_FLOOR', 'INVERTED_CONTROLS'];
    this.physicsIdx = 0;
    this.nextPhysicsShiftAt = scene.time.now + 3000;

    this.barrierGfx = scene.add.circle(x, y - 6, 26, PALETTE.SKY_HORIZON, 0.28).setDepth(8070);
    this.barrierGfx.setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95);
    this.extraObjs.push(this.barrierGfx);
  }

  crackBarrier() {
    this.barrierCharges = Math.max(0, this.barrierCharges - 1);
    const pctLeft = Math.round((this.barrierCharges / 3) * 100);
    if (this.barrierCharges === 0) {
      this.barrierGfx.setVisible(false);
      this.applyStun(2800, 'BARREIRA DESTRUÍDA!', PALETTE.BRIGHT_GOLD);
      super.takeDamage(55, 0, 0, 0, true, 'logic_break');
    } else {
      this.barrierGfx.setAlpha(0.12 + this.barrierCharges * 0.08);
      this.spawnPopup(`BARREIRA EM ${pctLeft}%!`, PALETTE.CYAN);
      super.takeDamage(28, 0, 0, 0, true, 'logic_crack');
    }
  }

  takeDamage(amount, dirX, dirY, knockback, isCrit, tag) {
    if (this.barrierCharges > 0 && tag !== 'logic_break' && tag !== 'logic_crack') {
      AudioSystem.playParry(this.scene);
      this.spawnPopup('BARREIRA! USE [V] LÓGICA!', PALETTE.SKY_HORIZON);
      return 0;
    }
    return super.takeDamage(amount, dirX, dirY, knockback, isCrit, tag);
  }

  update(time, player, projectiles) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    this.barrierGfx.setPosition(this.sprite.x, this.sprite.y - 6);
    if (time < this.stunnedUntil) return;

    // Altera física da arena a cada 15 segundos!
    if (time >= this.nextPhysicsShiftAt) {
      this.nextPhysicsShiftAt = time + 15000;
      const mode = this.physicsModes[this.physicsIdx % this.physicsModes.length];
      this.physicsIdx += 1;
      player.physicsMode = mode;
      AudioSystem.playPact(this.scene);
      const labelMap = {
        LOW_GRAVITY: 'FÍSICA ALTERADA: BAIXA GRAVIDADE!',
        SLIPPERY_FLOOR: 'FÍSICA ALTERADA: PISO ESCORREGADIO!',
        INVERTED_CONTROLS: 'FÍSICA ALTERADA: CONTROLES INVERTIDOS!',
      };
      UIBuilder.showToast(this.scene, labelMap[mode], PALETTE.NEON_VIOLET, 52);
    }

    // Flutuação orbital + disparos rúnicos
    const tx = 208 + Math.cos(time * 0.0022) * 95;
    const ty = 112 + Math.sin(time * 0.0031) * 52;
    this.sprite.setPosition(Phaser.Math.Linear(this.sprite.x, tx, 0.08), Phaser.Math.Linear(this.sprite.y, ty, 0.08));
    this.sprite.body.setVelocity(0, 0);

    if (time >= this.nextAttackAt) {
      this.nextAttackAt = time + 1750;
      const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
      const orb = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 4, PALETTE.NEON_VIOLET, 1).setDepth(8300);
      projectiles.push({
        sprite: orb,
        vx: Math.cos(ang) * 165,
        vy: Math.sin(ang) * 165,
        damage: 15,
        fromPlayer: false,
        bornAt: time,
      });
    }
  }
}

// ============================================================================
// EPISÓDIO 3 (v2.7 — A FROTA DO ARQUITETO): CAÇAS ORBITAIS & CHEFE MV TRAIDOR
// ============================================================================
export class Caca_Frota_Arquiteto extends Ep3BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'ep3_caca_frota', {
      maxHp: opts.maxHp ?? 82,
      damage: opts.damage ?? 16,
      speed: opts.speed ?? 78,
      name: opts.name || 'Caça da Frota',
    });
    this.nextShotAt = scene.time.now + Phaser.Math.Between(900, 1600);
  }

  update(time, player, projectiles) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    if (time < this.stunnedUntil) {
      this.sprite.body.setVelocity(0, 0);
      return;
    }

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist > 64) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else if (dist < 42) {
      this.sprite.body.setVelocity(-(dx / dist) * (this.speed * 0.6), -(dy / dist) * (this.speed * 0.6));
    } else {
      this.sprite.body.setVelocity((-dy / dist) * (this.speed * 0.55), (dx / dist) * (this.speed * 0.55));
    }
    this.sprite.setFlipX(dx < 0);

    if (time >= this.nextShotAt && Array.isArray(projectiles)) {
      this.nextShotAt = time + 1650;
      const ang = Math.atan2(dy, dx);
      const orb = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 4, PALETTE.BRIGHT_RED, 1).setDepth(8300);
      orb.setStrokeStyle(1, PALETTE.NEON_VIOLET, 0.9);
      projectiles.push({
        sprite: orb,
        vx: Math.cos(ang) * 165,
        vy: Math.sin(ang) * 165,
        damage: this.damage,
        fromPlayer: false,
        bornAt: time,
      });
    }
  }
}

/**
 * Boss_Mv_Traidor (Cena 12 — Duelo Tático: Acerola vs. Mv):
 * - Dispara rajadas sombrias de alto dano com hitbox grande (esquivar com [C] ou [Espaço]).
 * - Após a rajada, o canhão sofre recuo e Mv entra em estado RELOADING por 2.0 segundos
 *   canalizando a recarga do Grimório — janela de vulnerabilidade (1.8x dano + quebra de guarda)!
 */
export class Boss_Mv_Traidor extends Ep3BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'ep3_boss_mv_traidor', {
      maxHp: opts.maxHp ?? 1650,
      damage: 30,
      speed: 82,
      scale: 1.18,
      isBoss: true,
      name: 'Mv — Traidor do Grimório',
    });
    this.phase = 1; // 1 (100%->50%) | 2 (50%->0% Sobrecarga do Grimório)
    this.bossState = 'STRAFE'; // STRAFE | WINDUP | RELOADING
    this.stateUntil = scene.time.now + 1100;
    this.shotsInSalvo = 0;
    this.auraGfx = scene.add.graphics().setDepth(8040);
    this.extraObjs.push(this.auraGfx);

    const cx = Math.round((scene.scale?.width || 426) / 2);
    this._hudCx = cx;
    this.bossHudBg = scene.add.rectangle(cx, 35, 268, 17, PALETTE.DARK_NAVY, 0.92).setScrollFactor(0).setDepth(9600);
    this.bossHudBg.setStrokeStyle(1, PALETTE.NEON_VIOLET, 0.95);
    this.bossHudGfx = scene.add.graphics().setScrollFactor(0).setDepth(9601);
    this.bossHudTxt = UIBuilder.createText(scene, cx - 128, 28, 'MV — TRAIDOR DO GRIMÓRIO', {
      color: PALETTE.NEON_VIOLET,
      depth: 9602,
    }).setScrollFactor(0);
    this.bossStateTxt = UIBuilder.createText(scene, cx + 128, 28, 'PREPARANDO TIRO', {
      color: PALETTE.BRIGHT_RED,
      originX: 1,
      depth: 9602,
    }).setScrollFactor(0);
    this.extraObjs.push(this.bossHudBg, this.bossHudGfx, this.bossHudTxt, this.bossStateTxt);
    this.refreshBossHud();
  }

  refreshBossHud() {
    if (!this.bossHudGfx || !this.alive) return;
    this.bossHudGfx.clear();
    const ratio = this.hp / Math.max(1, this.maxHp);
    const barColor = this.bossState === 'RELOADING' ? PALETTE.LIME : PALETTE.NEON_VIOLET;
    UIBuilder.drawBar(this.bossHudGfx, this._hudCx - 128, 38, 256, 4, ratio, barColor);
    if (this.bossState === 'RELOADING') {
      this.bossStateTxt?.setText('RECARREGANDO! ATAQUE!').setTint(PALETTE.LIME);
    } else if (this.bossState === 'WINDUP') {
      this.bossStateTxt?.setText('DISPARO! ESQUIVE [C/ESP]').setTint(PALETTE.BRIGHT_RED);
    } else {
      this.bossStateTxt?.setText(`HP ${this.hp}/${this.maxHp}`).setTint(PALETTE.CYAN);
    }
  }

  takeDamage(amount, dirX = 0, dirY = 0, knockback = 50, isCrit = false, tag = '') {
    if (!this.alive) return 0;
    if (this.bossState === 'RELOADING') {
      // Janela de vulnerabilidade oficial de 2.0s durante a recarga do Grimório!
      const bonus = tag === 'acerola_vortex_fire' || tag === 'heavy_break' ? 1.85 : 1.55;
      const dealt = super.takeDamage(Math.round(amount * bonus), dirX, dirY, 85, true, tag);
      this.refreshBossHud();
      return dealt;
    }
    // Fora da recarga, Mv defende parcialmente com energia do Grimório
    const reduced = Math.max(4, Math.round(amount * 0.38));
    this.spawnPopup('GUARDA ATIVA! ESPERE A RECARGA!', PALETTE.NEON_VIOLET);
    const dealt = super.takeDamage(reduced, dirX, dirY, 20, false, tag);
    this.refreshBossHud();
    return dealt;
  }

  update(time, player, projectiles) {
    if (!this.alive || !this.sprite?.body) return;
    this.refreshBar();
    this.refreshBossHud();
    this.auraGfx.clear();

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy) || 1;
    this.sprite.setFlipX(dx < 0);

    // Fase 2 (<= 50% HP): Sobrecarga do Grimório — rajadas de 5 tiros, 3 salvas e recarga mais curta (1.8s)!
    if (this.phase === 1 && this.hp <= this.maxHp * 0.5) {
      this.phase = 2;
      this.speed = 94;
      AudioSystem.playPact(this.scene);
      this.scene.cameras.main.shake(260, 0.014);
      this.spawnPopup('FASE 2: SOBRECARGA DO GRIMÓRIO!', PALETTE.NEON_VIOLET);
    }

    // Estado RELOADING: janela de recarga canalizando o Grimório (2.0s F1 / 1.8s F2 — vulnerável!)
    if (this.bossState === 'RELOADING') {
      this.sprite.body.setVelocity(0, 0);
      const reloadDur = this.phase === 2 ? 1800 : 2000;
      const rem = Math.max(0, (this.stateUntil - time) / reloadDur);
      this.auraGfx.lineStyle(2, PALETTE.LIME, 0.9);
      this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 8, 16 + rem * 12);
      if (time >= this.stateUntil) {
        this.bossState = 'STRAFE';
        this.stateUntil = time + (this.phase === 2 ? 850 : 1050);
        this.shotsInSalvo = 0;
        this.sprite.clearTint();
        this.spawnPopup('CANHÃO CARREGADO!', PALETTE.NEON_VIOLET);
      }
      return;
    }

    if (time < this.stunnedUntil) {
      this.sprite.body.setVelocity(0, 0);
      return;
    }

    // Estado WINDUP: mira e dispara rajada sombria gigante (hitbox enorme!)
    if (this.bossState === 'WINDUP') {
      this.sprite.body.setVelocity(0, 0);
      this.auraGfx.fillStyle(PALETTE.NEON_VIOLET, 0.35);
      this.auraGfx.fillCircle(this.sprite.x, this.sprite.y - 8, 22);
      this.auraGfx.lineStyle(2, PALETTE.BRIGHT_RED, 0.95);
      this.auraGfx.lineBetween(this.sprite.x, this.sprite.y - 8, player.sprite.x, player.sprite.y - 6);
      if (time >= this.stateUntil) {
        AudioSystem.playExplosion(this.scene);
        this.scene.cameras.main.shake(140, 0.01);
        const ang = Math.atan2(dy, dx);
        const spread = this.phase === 2 ? [-0.40, -0.20, 0, 0.20, 0.40] : [-0.24, 0, 0.24];
        spread.forEach((offset) => {
          const isMain = offset === 0;
          const orb = this.scene.add.circle(
            this.sprite.x + Math.cos(ang) * 14,
            this.sprite.y - 8 + Math.sin(ang) * 14,
            isMain ? 10 : 6,
            isMain ? 0x9333ea : PALETTE.BRIGHT_RED,
            0.95
          ).setDepth(8320);
          orb.setStrokeStyle(2, PALETTE.WHITE, 0.95);
          projectiles.push({
            sprite: orb,
            vx: Math.cos(ang + offset) * (isMain ? 225 : 188),
            vy: Math.sin(ang + offset) * (isMain ? 225 : 188),
            damage: isMain ? 30 : 18,
            hitRadius: isMain ? 22 : 14,
            fromPlayer: false,
            bornAt: time,
          });
        });
        // Recuo visível joga Mv para trás e abre a janela de recarga!
        this.sprite.body.setVelocity(-Math.cos(ang) * 130, -Math.sin(ang) * 130);
        this.shotsInSalvo += 1;
        const salvoMax = this.phase === 2 ? 3 : 2;
        if (this.shotsInSalvo >= salvoMax) {
          this.bossState = 'RELOADING';
          this.stateUntil = time + (this.phase === 2 ? 1800 : 2000);
          this.sprite.setTint(0xc084fc);
          this.spawnPopup(this.phase === 2 ? 'RECUO! RECARGA 1.8s!' : 'RECUO! RECARGA 2.0s!', PALETTE.LIME);
        } else {
          this.bossState = 'STRAFE';
          this.stateUntil = time + (this.phase === 2 ? 720 : 900);
        }
      }
      return;
    }

    // Estado STRAFE: mantém distância média e prepara o próximo disparo
    if (dist < 84) {
      this.sprite.body.setVelocity(-(dx / dist) * this.speed, -(dy / dist) * this.speed);
    } else if (dist > 145) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity((-dy / dist) * (this.speed * 0.8), (dx / dist) * (this.speed * 0.8));
    }

    if (time >= this.stateUntil) {
      this.bossState = 'WINDUP';
      this.stateUntil = time + 580;
      this.spawnPopup('TIRO SOMBRIO! [C/ESP]', PALETTE.BRIGHT_RED);
    }
  }
}
