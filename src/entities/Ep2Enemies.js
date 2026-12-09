/**
 * Inimigos e Chefes do EPISÓDIO 2 — ACRELÂNDIA:
 * - Bots de Medeiros: Batedor, Atirador (plasma), Blindado
 * - Rastejador de Estática / Criatura das Fendas
 * - Mini-Chefes: Arconte de Ferro (Estação), Prefeito Corrompido (Prefeitura)
 * - Alvos: TransmissorFugaTarget (Fase 2 Cap. 3)
 * - Chefe Final: General Vex (3 Etapas)
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';

class Ep2BaseEnemy {
  constructor(scene, x, y, sheetKey, opts = {}) {
    this.scene = scene;
    const diff = SaveSystem.getDifficultyMultipliers();
    this.maxHp = Math.max(12, Math.round((opts.maxHp ?? 55) * diff.enemyHp));
    this.hp = this.maxHp;
    this.damage = Math.max(2, Math.round((opts.damage ?? 12) * diff.enemyDmg));
    this.speed = opts.speed ?? 54;
    this.alive = true;
    this.isBoss = Boolean(opts.isBoss);
    this.armored = Boolean(opts.armored);
    this.name = opts.name || 'Bot de Medeiros';
    this.state = 'chase';
    this.stateUntil = 0;
    this.nextAttackAt = 0;

    const size = opts.size || 32;
    this.sprite = scene.physics.add.sprite(x, y, sheetKey, 0);
    this.sprite.setOrigin(0.5, 0.85);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.setSize(Math.round(size * 0.52), Math.round(size * 0.4));
    this.sprite.body.setOffset(Math.round(size * 0.24), Math.round(size * 0.5));
    if (opts.tint) this.sprite.setTint(opts.tint);
    if (opts.scale) this.sprite.setScale(opts.scale);

    this.hpBarGfx = scene.add.graphics().setDepth(8000);
  }

  refreshBar() {
    this.hpBarGfx.clear();
    if (!this.alive) return;
    if (this.hp < this.maxHp || this.isBoss) {
      const bw = this.isBoss ? 48 : 24;
      const top = this.isBoss ? 50 : 30;
      UIBuilder.drawBar(
        this.hpBarGfx,
        Math.round(this.sprite.x - bw / 2),
        Math.round(this.sprite.y - top),
        bw,
        4,
        this.hp / Math.max(1, this.maxHp),
        this.armored ? PALETTE.CYAN : PALETTE.BRIGHT_RED
      );
    }
  }

  takeDamage(amount, dirX, dirY, knockback = 80, isCrit = false, specialTag = '') {
    if (!this.alive) return 0;

    let finalDmg = amount;
    if (this.armored && specialTag !== 'heavy_break' && specialTag !== 'ultimate') {
      finalDmg = Math.max(3, Math.round(amount * 0.4));
      this.spawnPopup('BLINDADO! USE [X]', PALETTE.CYAN);
    } else if (this.armored && (specialTag === 'heavy_break' || specialTag === 'ultimate')) {
      this.armored = false;
      this.spawnPopup('BLINDAGEM QUEBRADA!', PALETTE.BRIGHT_GOLD);
    }

    finalDmg = Math.max(1, Math.round(finalDmg));
    this.hp = Math.max(0, this.hp - finalDmg);
    AudioSystem.playHit(this.scene);
    this.spawnPopup(isCrit ? `${finalDmg}!` : `${finalDmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);

    if (this.hp <= 0) {
      this.die();
      return finalDmg;
    }

    const len = Math.max(1, Math.hypot(dirX || 0, dirY || 0));
    if (knockback !== 0 && this.sprite.body) {
      this.sprite.body.setVelocity(((dirX || 0) / len) * knockback, ((dirY || 0) / len) * knockback);
    }
    this.state = 'hurt';
    this.stateUntil = this.scene.time.now + 170;
    return finalDmg;
  }

  spawnPopup(text, color) {
    const t = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 26, text, {
      color,
      originX: 0.5,
      depth: 9100,
    });
    this.scene.tweens.add({ targets: t, y: t.y - 14, alpha: 0, duration: 520, onComplete: () => t.destroy() });
  }

  shootPlasma(player, speed = 130, dmg = this.damage, color = PALETTE.BRIGHT_RED) {
    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const orb = this.scene.add.circle(this.sprite.x, this.sprite.y - 8, 4, color, 1).setDepth(8200);
    this.scene.projectiles.push({
      sprite: orb,
      vx: (dx / len) * speed,
      vy: (dy / len) * speed,
      damage: dmg,
      reflected: false,
      bornAt: this.scene.time.now,
    });
  }

  update(time, player) {
    if (!this.alive || !this.sprite.active) return;
    this.sprite.setDepth(this.sprite.y);
    this.refreshBar();

    if (this.state === 'hurt' && time < this.stateUntil) return;
    this.state = 'chase';

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 14 && this.speed > 0) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
      this.sprite.setFlipX(dx < 0);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    if (dist <= 20 && time >= this.nextAttackAt) {
      this.nextAttackAt = time + 900;
      player.takeDamage(this.damage);
    }
  }

  die() {
    this.alive = false;
    this.hpBarGfx.clear();
    this.hpBarGfx.destroy();
    AudioSystem.playExplosion(this.scene);
    const fx = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 18, PALETTE.ORANGE, 0.7).setDepth(8400);
    this.scene.tweens.add({ targets: fx, alpha: 0, scale: 1.8, duration: 240, onComplete: () => fx.destroy() });
    this.sprite.destroy();
  }
}

export class BotBatedorEnemy extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_sentinela', { maxHp: 48, damage: 11, speed: 68, tint: 0xff7070, name: 'Bot Batedor' });
  }
}

export class BotAtiradorEnemy extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_fragmento', { maxHp: 44, damage: 12, speed: 44, tint: 0xffaa44, name: 'Bot Atirador' });
    this.nextShotAt = 0;
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1900;
      this.shootPlasma(player, 135, this.damage, PALETTE.BRIGHT_RED);
    }
  }
}

export class BotBlindadoEnemy extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_rascunho', {
      maxHp: 85, damage: 15, speed: 40, tint: 0x88aadd, scale: 1.15, armored: true, name: 'Bot Blindado',
    });
  }
}

export class RastejadorEstaticaEnemy extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_espectro', { maxHp: 42, damage: 10, speed: 74, tint: 0x88ccff, name: 'Rastejador' });
  }
}

export class ArconteFerroBoss extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_guardiao', {
      maxHp: 210, damage: 18, speed: 48, size: 48, tint: 0xd08844, isBoss: true, armored: true, name: 'Arconte de Ferro',
    });
    this.nextSlamAt = 0;
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive) return;
    if (time >= this.nextSlamAt) {
      this.nextSlamAt = time + 2600;
      this.shootPlasma(player, 125, 14, PALETTE.ORANGE);
    }
  }
}

export class PrefeitoCorrompidoBoss extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_fragmento', {
      maxHp: 220, damage: 16, speed: 52, size: 48, tint: 0xc066ff, isBoss: true, name: 'Prefeito Corrompido',
    });
    this.nextWaveAt = 0;
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive) return;
    if (time >= this.nextWaveAt) {
      this.nextWaveAt = time + 2100;
      this.shootPlasma(player, 145, 14, PALETTE.BRIGHT_PURPLE);
    }
  }
}

export class TransmissorFugaTarget extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'props_objects', {
      maxHp: 55, damage: 0, speed: 0, tint: 0xff3355, scale: 1.4, name: 'Transmissor',
    });
  }
}

export class GeneralVexBoss extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_guardiao', {
      maxHp: 320, damage: 20, speed: 72, size: 48, tint: 0xffd044, isBoss: true, name: 'General Vex',
    });
    this.phase = 1;
    this.nextSpecialAt = 0;
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive) return;

    const ratio = this.hp / this.maxHp;
    if (ratio <= 0.65 && this.phase === 1) {
      this.phase = 2;
      this.spawnPopup('FASE 2: CRIATURAS DAS FENDAS!', PALETTE.BRIGHT_PURPLE);
      this.scene.spawnVexMinions?.();
    } else if (ratio <= 0.30 && this.phase === 2) {
      this.phase = 3;
      this.speed = 88;
      this.spawnPopup('FASE 3: TORNADO DE PLASMA!', PALETTE.BRIGHT_RED);
    }

    if (time >= this.nextSpecialAt) {
      this.nextSpecialAt = time + (this.phase === 3 ? 1300 : 1900);
      this.shootPlasma(player, 160, 16, PALETTE.CYAN);
      if (this.phase === 3) {
        this.shootPlasma(player, 120, 14, PALETTE.BRIGHT_RED);
      }
    }
  }
}
