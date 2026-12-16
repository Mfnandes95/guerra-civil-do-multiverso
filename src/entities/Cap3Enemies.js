/**
 * Inimigos e Chefes do Capítulo 3:
 * - Parte 1: DemonioDuvidaBoss (3 Fases) + IlusaoAmigoEnemy (Coro dos Corrompidos)
 * - Parte 2: SoldadoSantinaEnemy + GeneralAurisdeteBoss (3 Fases)
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { syncEntityDepth } from '../rendering/RenderLayers.js';
import { configureFootHitbox } from '../rendering/WorldPhysicsManager.js';
import { triggerCombatImpact } from '../rendering/CameraEffectsController.js';

class Cap3BaseEnemy {
  constructor(scene, x, y, sheetKey, animPrefix, opts = {}) {
    this.scene = scene;
    this.animPrefix = animPrefix;
    const diff = SaveSystem.getDifficultyMultipliers();
    this.maxHp = Math.max(10, Math.round((opts.maxHp ?? 50) * diff.enemyHp));
    this.hp = this.maxHp;
    this.damage = Math.max(1, Math.round((opts.damage ?? 12) * diff.enemyDmg));
    this.speed = opts.speed ?? 52;
    this.alive = true;
    this.isBoss = Boolean(opts.isBoss);
    this.shieldedByAurisdete = false;
    this.state = 'chase';
    this.stateUntil = 0;

    const size = opts.size || 32;
    this.sprite = scene.physics.add.sprite(x, y, sheetKey, 0);
    this.sprite.setCollideWorldBounds(true);
    configureFootHitbox(this.sprite, {
      frameWidth: size,
      frameHeight: size,
      widthRatio: 0.48,
      heightRatio: 0.44,
      bottomPadding: 2,
      originY: 0.85,
    });
    syncEntityDepth(this.sprite);
    if (opts.tint) this.sprite.setTint(opts.tint);
    if (opts.scale) this.sprite.setScale(opts.scale);
    if (scene.anims.exists(`${animPrefix}_idle`)) {
      this.sprite.play(`${animPrefix}_idle`);
    }

    this.hpBarGfx = scene.add.graphics().setDepth(8000);
  }

  refreshBar() {
    this.hpBarGfx.clear();
    if (!this.alive) return;
    if (this.hp < this.maxHp || this.isBoss) {
      const bw = this.isBoss ? 44 : 24;
      const top = this.isBoss ? 48 : 30;
      UIBuilder.drawBar(
        this.hpBarGfx,
        Math.round(this.sprite.x - bw / 2),
        Math.round(this.sprite.y - top),
        bw,
        4,
        this.hp / Math.max(1, this.maxHp),
        this.shieldedByAurisdete ? PALETTE.BRIGHT_RED : PALETTE.BRIGHT_GOLD
      );
    }
  }

  takeDamage(amount, dirX, dirY, knockback = 90, isCrit = false, specialTag = '') {
    if (!this.alive) return 0;

    if (this.shieldedByAurisdete && specialTag !== 'andrey_break') {
      AudioSystem.playParry(this.scene);
      this.spawnPopup('ESCUDO! USE ANDREY [3]+[X]', PALETTE.BRIGHT_RED);
      return 0;
    }

    if (this.shieldedByAurisdete && specialTag === 'andrey_break') {
      this.shieldedByAurisdete = false;
      this.sprite.setTint(PALETTE.ORANGE);
      this.spawnPopup('BARREIRA QUEBRADA!', PALETTE.CYAN);
    }

    const dmg = Math.max(1, Math.round(amount));
    this.hp = Math.max(0, this.hp - dmg);
    AudioSystem.playHit(this.scene);
    triggerCombatImpact(this.scene, isCrit ? 'crit' : 'light', { dirX: dirX || 0, dirY: dirY || 0 });
    this.spawnPopup(isCrit ? `${dmg}!` : `${dmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);

    if (this.hp <= 0) {
      this.die();
      return dmg;
    }

    const len = Math.max(1, Math.hypot(dirX || 0, dirY || 0));
    const effectiveKb = this.isBoss ? knockback * 0.25 : knockback;
    if (effectiveKb > 0 && this.sprite.body) {
      this.sprite.body.setVelocity(((dirX || 0) / len) * effectiveKb, ((dirY || 0) / len) * effectiveKb);
    }
    if (!this.isBoss) {
      this.state = 'hurt';
      this.stateUntil = this.scene.time.now + 180;
    }
    return dmg;
  }

  spawnPopup(text, color) {
    const lbl = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 34, text, {
      color,
      originX: 0.5,
      depth: 8050,
      scrollFactor: 1,
    });
    this.scene.tweens.add({
      targets: [lbl.main, lbl.shadow].filter(Boolean),
      y: '-=14',
      alpha: 0,
      duration: 580,
      onComplete: () => lbl.destroy(),
    });
  }

  die() {
    this.alive = false;
    this.hpBarGfx.destroy();
    if (this.sprite.body) this.sprite.body.enable = false;
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      scaleY: 0.4,
      duration: 240,
      onComplete: () => this.sprite.destroy(),
    });
    this.scene.onCap3EnemyDefeated?.(this);
  }

  destroy() {
    this.alive = false;
    this.hpBarGfx?.destroy();
    this.sprite?.destroy();
  }
}

// =============================================================================
// PARTE 1 — ILUSÕES DOS AMIGOS (FASE 2 DO DEMÔNIO)
// =============================================================================
export class IlusaoAmigoEnemy extends Cap3BaseEnemy {
  constructor(scene, x, y, spriteKey, bossRef) {
    super(scene, x, y, spriteKey, `${spriteKey}_down`, {
      maxHp: 38,
      damage: 10,
      speed: 62,
      tint: PALETTE.NEON_VIOLET,
    });
    this.isIllusion = true;
    this.bossRef = bossRef;
    this.nextAttackAt = scene.time.now + 1000;
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();
    if (this.state === 'hurt') {
      if (time >= this.stateUntil) this.state = 'chase';
      return;
    }
    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 22) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
      if (time >= this.nextAttackAt) {
        this.nextAttackAt = time + 1150;
        player.takeDamage(this.damage, this);
      }
    }
  }
}

// =============================================================================
// PARTE 1 — CHEFE: DEMÔNIO DA DÚVIDA (3 FASES)
// =============================================================================
export class DemonioDuvidaBoss extends Cap3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_guardiao', 'guardiao', {
      maxHp: 280,
      damage: 14,
      speed: 48,
      isBoss: true,
      tint: PALETTE.DARK_RED,
      size: 48,
      scale: 1.15,
    });
    this.isDemonioBoss = true;
    this.phase = 1;
    this.nextActionAt = scene.time.now + 1400;
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();

    if (this.phase === 1 && this.hp <= this.maxHp * 0.66) {
      this.phase = 2;
      this.scene.triggerDemonioPhase2?.(this);
      return;
    }
    if (this.phase === 2 && this.hp <= this.maxHp * 0.30) {
      this.phase = 3;
      this.sprite.setScale(1.42);
      this.scene.triggerDemonioPhase3?.(this);
      return;
    }

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) this.state = 'chase';
      return;
    }

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (time >= this.nextActionAt) {
      this.nextActionAt = time + (this.phase === 3 ? 1350 : 1750);
      const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y - 10, player.sprite.x, player.sprite.y - 6);
      const spread = this.phase === 3 ? [-0.35, 0, 0.35] : [-0.2, 0.2];
      spread.forEach((off) => {
        this.scene.spawnCap3Projectile(
          this.sprite.x,
          this.sprite.y - 10,
          Math.cos(ang + off) * 125,
          Math.sin(ang + off) * 125,
          this.damage,
          PALETTE.BRIGHT_RED
        );
      });
    }

    if (dist > 34) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }
  }
}

// =============================================================================
// PARTE 2 — SOLDADO DE SANTINA
// =============================================================================
export class SoldadoSantinaEnemy extends Cap3BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, opts.ranged ? 'enemy_sentinela' : 'enemy_eco_tinta', opts.ranged ? 'sentinela' : 'eco', {
      maxHp: opts.maxHp ?? 46,
      damage: opts.damage ?? 12,
      speed: opts.speed ?? (opts.ranged ? 34 : 62),
      tint: opts.tint ?? PALETTE.BRIGHT_RED,
    });
    this.ranged = Boolean(opts.ranged);
    this.nextAttackAt = scene.time.now + 1100;
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();
    if (this.state === 'hurt') {
      if (time >= this.stateUntil) this.state = 'chase';
      return;
    }

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (this.ranged) {
      if (dist > 115) this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
      else this.sprite.body.setVelocity(0, 0);
      if (time >= this.nextAttackAt) {
        this.nextAttackAt = time + 2100;
        const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y - 8, player.sprite.x, player.sprite.y - 6);
        this.scene.spawnCap3Projectile(
          this.sprite.x,
          this.sprite.y - 8,
          Math.cos(ang) * 130,
          Math.sin(ang) * 130,
          this.damage,
          PALETTE.ORANGE
        );
      }
      return;
    }

    if (dist > 22) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
      if (time >= this.nextAttackAt) {
        this.nextAttackAt = time + 1100;
        player.takeDamage(this.damage, this);
      }
    }
  }
}

// =============================================================================
// PARTE 2 — CHEFE FINAL: GENERAL AURISDETE (3 FASES)
// =============================================================================
export class GeneralAurisdeteBoss extends Cap3BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_fragmento', 'boss_fragmento', {
      maxHp: 950,
      damage: 24,
      speed: 68,
      isBoss: true,
      tint: PALETTE.ORANGE,
      size: 48,
      scale: 1.32,
    });
    this.isAurisdeteBoss = true;
    this.phase = 1;
    this.nextActionAt = scene.time.now + 1150;
  }

  rollBossDamage(baseDmg) {
    const critChance = this.phase === 3 ? 0.42 : this.phase === 2 ? 0.33 : 0.25;
    const isCrit = Math.random() < critChance;
    return {
      dmg: isCrit ? Math.round(baseDmg * 1.5) : baseDmg,
      isCrit,
    };
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();

    if (this.phase === 1 && this.hp <= this.maxHp * 0.65) {
      this.phase = 2;
      this.shieldedByAurisdete = true;
      this.speed = 64;
      this.sprite.setTint(PALETTE.BRIGHT_RED);
      this.scene.triggerAurisdetePhase2?.(this);
      return;
    }
    if (this.phase === 2 && this.hp <= this.maxHp * 0.30) {
      this.phase = 3;
      this.shieldedByAurisdete = false;
      this.speed = 70;
      this.sprite.setScale(1.45).setTint(PALETTE.BRIGHT_GOLD);
      this.scene.triggerAurisdetePhase3?.(this);
      return;
    }

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) this.state = 'chase';
      return;
    }

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (time >= this.nextActionAt) {
      this.nextActionAt = time + (this.phase === 3 ? 950 : this.phase === 2 ? 1150 : 1300);
      if (dist < 68) {
        // Martelo de Guerra em área (com chance de golpe crítico!)
        const { dmg, isCrit } = this.rollBossDamage(this.damage);
        const ringColor = isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.ORANGE;
        const ring = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 12, ringColor, 0.4).setDepth(4);
        if (isCrit) {
          this.spawnPopup('GOLPE CRÍTICO!', PALETTE.BRIGHT_GOLD);
        }
        this.scene.tweens.add({
          targets: ring,
          scale: isCrit ? 4.4 : 4.0,
          alpha: 0,
          duration: 380,
          onComplete: () => {
            ring.destroy();
            if (!this.alive || !player?.sprite?.active) return;
            if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y) <= 60) {
              if (isCrit) {
                AudioSystem.playHeavy(this.scene);
                this.scene.cameras.main.shake(180, 0.01);
              }
              player.takeDamage(dmg, this);
            }
          },
        });
      } else {
        const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y - 10, player.sprite.x, player.sprite.y - 6);
        const { dmg, isCrit } = this.rollBossDamage(16);
        const spread = this.phase === 3 ? [-0.42, -0.21, 0, 0.21, 0.42] : [-0.25, 0, 0.25];
        const projSpeed = this.phase === 3 ? 158 : 145;
        if (isCrit) {
          this.spawnPopup('DISPARO CRÍTICO!', PALETTE.BRIGHT_GOLD);
        }
        spread.forEach((off) => {
          this.scene.spawnCap3Projectile(
            this.sprite.x,
            this.sprite.y - 10,
            Math.cos(ang + off) * projSpeed,
            Math.sin(ang + off) * projSpeed,
            dmg,
            isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.BRIGHT_RED
          );
        });
      }
    }

    if (dist > 28) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }
  }
}
