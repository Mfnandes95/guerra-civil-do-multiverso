/**
 * Ep3CanionEnemies.js — Sentinelas Mascaradas da Vanguarda & Chefe Final Mv (Cânion das Teias v2.0).
 * - Sentinela_Teias (Dz raptado de Acrelândia, ainda mascarado no Viaduto)
 * - Sentinela_Alta_Tensao (Marya-Energia da BR-364, Pilar Norte)
 * - Sentinela_Holograma & Sentinela_Manopla (Pilar Oeste)
 * - Sentinela_Tribunal & Sentinela_Espada (Pilar Leste)
 * - Boss_Mv_Vanguarda (Chefe Final do Episódio 3 — 2800 HP, 3 Fases com Queda das Máscaras e Revolta das Peças!)
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { syncEntityDepth } from '../rendering/RenderLayers.js';
import { Caca_Frota_Arquiteto } from './Ep3Enemies.js';

export { Caca_Frota_Arquiteto };

class CanionBaseEnemy {
  constructor(scene, x, y, textureKey, opts = {}) {
    this.scene = scene;
    this.name = opts.name || 'Sentinela';
    this.maxHp = opts.maxHp ?? 180;
    this.hp = this.maxHp;
    this.damage = opts.damage ?? 18;
    this.speed = opts.speed ?? 82;
    this.alive = true;
    this.isBoss = Boolean(opts.isBoss);
    this.stunnedUntil = 0;
    this.nextAttackAt = 0;
    this.nextShotAt = scene.time.now + 1100;
    this.baseTint = opts.tint ?? 0xffffff;

    const tex = scene.textures.exists(textureKey) ? textureKey : 'enemy_sentinela';
    this.sprite = scene.physics.add.sprite(x, y, tex, 0);
    this.sprite.setOrigin(0.5, 0.85);
    this.sprite.setScale(opts.scale ?? 1.05);
    if (opts.tint) this.sprite.setTint(opts.tint);
    this.sprite.setCollideWorldBounds(true);
    syncEntityDepth(this.sprite);

    this.hpBarGfx = scene.add.graphics().setDepth(8600);
    this.refreshBar();
  }

  refreshBar() {
    if (!this.hpBarGfx) return;
    this.hpBarGfx.clear();
    if (!this.alive || !this.sprite?.active) return;
    const w = this.isBoss ? 44 : 26;
    const bx = Math.round(this.sprite.x - w / 2);
    const by = Math.round(this.sprite.y - 32);
    UIBuilder.drawBar(this.hpBarGfx, bx, by, w, 4, this.hp / Math.max(1, this.maxHp), this.isBoss ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_RED);
  }

  spawnPopup(text, color = PALETTE.WHITE) {
    if (!this.sprite?.active) return;
    const t = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 30, text, {
      color, originX: 0.5, depth: 9200, scrollFactor: 1,
    });
    this.scene.tweens.add({ targets: t, y: t.y - 14, alpha: 0, duration: 540, onComplete: () => t.destroy() });
  }

  applyStun(ms, label = 'ATORDOADO!', color = PALETTE.CYAN) {
    this.stunnedUntil = Math.max(this.stunnedUntil, this.scene.time.now + ms);
    this.spawnPopup(label, color);
  }

  shootOrb(player, speed = 155, damage = 16, color = PALETTE.CYAN, angleOffset = 0) {
    if (!this.alive || !this.sprite?.active || !player?.sprite?.active) return;
    const ang = Math.atan2(player.sprite.y - this.sprite.y, player.sprite.x - this.sprite.x) + angleOffset;
    const proj = this.scene.add.circle(this.sprite.x, this.sprite.y - 8, 4.5, color, 1).setDepth(8260);
    proj.setStrokeStyle(1, PALETTE.WHITE, 0.9);
    this.scene.projectiles.push({
      sprite: proj,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      damage,
      fromPlayer: false,
      reflected: false,
      bornAt: this.scene.time.now,
    });
  }

  takeDamage(amount, dirX = 0, dirY = 0, kb = 45, isCrit = false) {
    if (!this.alive) return 0;
    const dmg = Math.max(2, Math.round(amount));
    this.hp = Math.max(0, this.hp - dmg);
    AudioSystem.playHit(this.scene);
    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(90, () => {
      if (this.alive && this.sprite?.active) {
        if (this.baseTint && this.baseTint !== 0xffffff) this.sprite.setTint(this.baseTint);
        else this.sprite.clearTint();
      }
    });
    if (kb > 0 && this.sprite?.body && !this.isBoss) {
      this.sprite.body.setVelocity(dirX * kb, dirY * kb);
    }
    this.spawnPopup(isCrit ? `-${dmg}!` : `-${dmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);
    this.refreshBar();
    if (this.hp <= 0) this.die();
    return dmg;
  }

  update(time, player) {
    if (!this.alive || !this.sprite?.active || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();
    if (time < this.stunnedUntil) {
      this.sprite.body?.setVelocity(0, 0);
      return;
    }
    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 18 && this.speed > 0) {
      this.sprite.body?.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
      this.sprite.setFlipX(dx < 0);
    } else {
      this.sprite.body?.setVelocity(0, 0);
    }
    if (dist <= 22 && time >= this.nextAttackAt) {
      this.nextAttackAt = time + 850;
      player.takeDamage(this.damage, { attacker: this });
    }
  }

  cleanupVisuals() {
    this.hpBarGfx?.clear?.();
    this.hpBarGfx?.destroy?.();
  }

  die() {
    this.alive = false;
    this.cleanupVisuals();
    AudioSystem.playExplosion(this.scene);
    if (this.sprite?.active) {
      const fx = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 18, PALETTE.CYAN, 0.72).setDepth(8400);
      this.scene.tweens.add({ targets: fx, scale: 1.8, alpha: 0, duration: 240, onComplete: () => fx.destroy() });
      this.sprite.destroy();
    }
  }
}

// =============================================================================
// HORDAS DE BOTS DA VANGUARDA DO ARQUITETO (EPISÓDIO 3 EXPANDIDO)
// =============================================================================
export class Bot_Vanguarda_Assalto extends CanionBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_sentinela', {
      name: 'Bot de Assalto',
      maxHp: 118,
      damage: 20,
      speed: 108,
      tint: 0xf43f5e,
      scale: 1.02,
    });
  }
}

export class Bot_Vanguarda_Atirador extends CanionBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_fragmento', {
      name: 'Bot Atirador Orbital',
      maxHp: 105,
      damage: 19,
      speed: 64,
      tint: 0xc084fc,
      scale: 1.0,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1450;
      this.shootOrb(player, 168, 18, PALETTE.NEON_VIOLET, -0.14);
      this.shootOrb(player, 168, 18, PALETTE.BRIGHT_RED, 0.14);
    }
  }
}

export class Bot_Vanguarda_Pesado extends CanionBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_rascunho', {
      name: 'Bot Blindado Vanguarda',
      maxHp: 245,
      damage: 25,
      speed: 58,
      tint: 0x60a5fa,
      scale: 1.22,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1750;
      [-0.28, 0, 0.28].forEach((a) => this.shootOrb(player, 152, 20, PALETTE.ORANGE, a));
    }
  }
}

export class Sentinela_Teias extends CanionBaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'marcelo_lima', {
      name: opts.name || 'Sentinela de Teias',
      maxHp: opts.maxHp ?? 460,
      damage: 23,
      speed: 102,
      tint: 0x94a3b8,
      scale: 1.12,
      isBoss: true,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1450;
      this.shootOrb(player, 175, 16, PALETTE.CYAN, -0.2);
      this.shootOrb(player, 175, 16, PALETTE.CYAN, 0.2);
    }
  }
}

export class Sentinela_Alta_Tensao extends CanionBaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'hero_marya', {
      name: 'Sentinela de Alta Tensão',
      maxHp: opts.maxHp ?? 460,
      damage: 22,
      speed: 92,
      tint: 0x38bdf8,
      scale: 1.15,
      isBoss: true,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1350;
      [-0.32, 0, 0.32].forEach((a) => this.shootOrb(player, 170, 17, 0x66f0ff, a));
    }
  }
}

export class Sentinela_Holograma extends CanionBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'hero_jason_holo', {
      name: 'Sentinela Holograma',
      maxHp: 380,
      damage: 21,
      speed: 86,
      tint: 0x7dd3fc,
      scale: 1.12,
      isBoss: true,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1500;
      this.shootOrb(player, 165, 18, 0x38bdf8, 0);
    }
  }
}

export class Sentinela_Manopla extends CanionBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'hero_acerola', {
      name: 'Sentinela Manopla',
      maxHp: 400,
      damage: 24,
      speed: 78,
      tint: 0xf97316,
      scale: 1.15,
      isBoss: true,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1650;
      [-0.25, 0.25].forEach((a) => this.shootOrb(player, 160, 19, PALETTE.ORANGE, a));
    }
  }
}

export class Sentinela_Tribunal extends CanionBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'hero_andrey', {
      name: 'Sentinela Livro',
      maxHp: 360,
      damage: 20,
      speed: 82,
      tint: 0x93c5fd,
      scale: 1.12,
      isBoss: true,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1450;
      [-0.3, 0, 0.3].forEach((a) => this.shootOrb(player, 162, 17, PALETTE.SKY_HORIZON, a));
    }
  }
}

export class Sentinela_Espada extends CanionBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'hero_alves', {
      name: 'Sentinela Espada',
      maxHp: 360,
      damage: 21,
      speed: 88,
      tint: 0xfef08a,
      scale: 1.12,
      isBoss: true,
    });
  }
}

// =============================================================================
// CHEFE FINAL DO EPISÓDIO 3 (CENA 14): MV — COMANDANTE DA VANGUARDA (4600 HP, 3 FASES)
// - Fase 1 (100% -> 66%): Mv + Sentinelas + Hordas -> Marya arranca a máscara de Marya-Energia!
// - Fase 2 (66% -> 34%): Dz arranca a máscara de Dz-Aranha + QTE "ESSA BOLA NÃO PASSA!" (Jason)!
// - Fase 3 (34% -> 12%): A Revolta das Peças (Variantes lutam ao seu lado) + Meteoros do Grimório!
// - Ao atingir 12% HP (ANTES DE MORRER / ZERAR HP): Nave-Mãe ativa o FEIXE TRATOR e ABDUZ Mv!
// =============================================================================
export class Boss_Mv_Vanguarda extends CanionBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, scene.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv', {
      name: 'Mv — Comandante da Vanguarda',
      maxHp: 4600,
      damage: 36,
      speed: 90,
      tint: 0xe879f9,
      scale: 1.35,
      isBoss: true,
    });
    this.phase = 1;
    this.phase2Triggered = false;
    this.phase3Triggered = false;
    this.abductionTriggered = false;
    this.spiralAngle = 0;
    this.nextBarrageAt = scene.time.now + 1200;
    this.nextMeteorAt = scene.time.now + 2400;
    this.auraGfx = scene.add.graphics().setDepth(8040);

    const cx = Math.round((scene.scale?.width || 426) / 2);
    this._hudCx = cx;
    this.bossHudBg = scene.add.rectangle(cx, 35, 280, 17, PALETTE.DARK_NAVY, 0.90).setScrollFactor(0).setDepth(9600);
    this.bossHudBg.setStrokeStyle(1, PALETTE.NEON_VIOLET, 0.95);
    this.bossHudGfx = scene.add.graphics().setScrollFactor(0).setDepth(9601);
    this.bossHudTxt = UIBuilder.createText(scene, cx - 134, 28, 'MV — COMANDANTE DA VANGUARDA', {
      color: PALETTE.BRIGHT_GOLD, depth: 9602,
    }).setScrollFactor(0);
    this.bossPhaseTxt = UIBuilder.createText(scene, cx + 134, 28, `F1/3 • ${this.hp}/${this.maxHp}`, {
      color: PALETTE.NEON_VIOLET, originX: 1, depth: 9602,
    }).setScrollFactor(0);
    this.refreshBossHud();
  }

  refreshBossHud() {
    if (!this.bossHudGfx) return;
    this.bossHudGfx.clear();
    if (!this.alive) return;
    const ratio = this.hp / Math.max(1, this.maxHp);
    const col = this.phase === 3 ? PALETTE.BRIGHT_GOLD : this.phase === 2 ? PALETTE.BRIGHT_RED : PALETTE.NEON_VIOLET;
    UIBuilder.drawBar(this.bossHudGfx, this._hudCx - 134, 38, 268, 4, ratio, col);
    this.bossPhaseTxt?.setText(`F${this.phase}/3 • ${this.hp}/${this.maxHp}`).setTint(col);
  }

  spawnGrimoireMeteor(player) {
    if (!this.alive || !player?.sprite?.active || this.abductionTriggered) return;
    const tx = Phaser.Math.Clamp(player.sprite.x + Phaser.Math.Between(-24, 24), 32, 352);
    const ty = Phaser.Math.Clamp(player.sprite.y + Phaser.Math.Between(-18, 18), 32, 184);
    const ring = this.scene.add.circle(tx, ty, 28, PALETTE.NEON_VIOLET, 0.24).setDepth(7880);
    ring.setStrokeStyle(2, PALETTE.BRIGHT_RED, 0.95);
    this.scene.tweens.add({
      targets: ring,
      scale: { from: 0.45, to: 1.08 },
      alpha: { from: 0.25, to: 0.72 },
      duration: 680,
      onComplete: () => {
        ring.destroy();
        if (!this.alive || this.abductionTriggered || !this.scene?.player?.sprite?.active) return;
        AudioSystem.playExplosion(this.scene);
        const boom = this.scene.add.circle(tx, ty, 30, PALETTE.NEON_VIOLET, 0.78).setDepth(8310);
        boom.setStrokeStyle(2, PALETTE.WHITE, 1);
        this.scene.tweens.add({ targets: boom, alpha: 0, scale: 1.35, duration: 240, onComplete: () => boom.destroy() });
        if (Phaser.Math.Distance.Between(this.scene.player.sprite.x, this.scene.player.sprite.y, tx, ty) <= 32) {
          this.scene.player.takeDamage(28, { attacker: this });
        }
      },
    });
  }

  takeDamage(amount, dirX = 0, dirY = 0, kb = 28, isCrit = false) {
    if (!this.alive || this.abductionTriggered) return 0;
    const minSurviveHp = Math.round(this.maxHp * 0.12); // ~552 HP -> ABDUZIDO ANTES DE PERDER TODO O HP!
    const dmg = Math.max(2, Math.round(amount));
    this.hp = Math.max(minSurviveHp, this.hp - dmg);

    AudioSystem.playHit(this.scene);
    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(90, () => {
      if (this.alive && this.sprite?.active) this.sprite.setTint(this.baseTint);
    });
    this.spawnPopup(isCrit ? `-${dmg}!` : `-${dmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);

    if (this.phase === 1 && !this.phase2Triggered && this.hp < Math.round(this.maxHp * 0.64)) {
      this.hp = Math.round(this.maxHp * 0.65);
    } else if (this.phase === 2 && !this.phase3Triggered && this.hp < Math.round(this.maxHp * 0.32)) {
      this.hp = Math.round(this.maxHp * 0.33);
    }
    this.refreshBar();
    this.refreshBossHud();

    // Gatilho da ABDUÇÃO pela Nave-Mãe antes de perder todo o HP (na Fase 3 <= 12% HP)!
    if (this.phase === 3 && this.hp <= minSurviveHp && !this.abductionTriggered) {
      this.abductionTriggered = true;
      this.sprite.body?.setVelocity(0, 0);
      this.scene.onMvAbductionTrigger?.(this);
    }
    return dmg;
  }

  update(time, player) {
    if (!this.alive || this.abductionTriggered || !this.sprite?.active || !player?.sprite?.active) return;
    this.refreshBossHud();

    this.auraGfx.clear();
    const pulse = 26 + Math.sin(time / 100) * 5;
    this.auraGfx.lineStyle(2.5, this.phase === 3 ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET, 0.88);
    this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 10, pulse);

    if (this.phase === 1 && !this.phase2Triggered && this.hp <= this.maxHp * 0.66) {
      this.phase = 2;
      this.phase2Triggered = true;
      this.speed = 98;
      this.scene.onMvPhase2Trigger?.(this);
      return;
    }

    if (this.phase === 2 && !this.phase3Triggered && this.hp <= this.maxHp * 0.34) {
      this.phase = 3;
      this.phase3Triggered = true;
      this.speed = 110;
      this.nextMeteorAt = time + 950;
      this.scene.onMvPhase3Trigger?.(this);
      return;
    }

    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;

    if (time >= this.nextBarrageAt) {
      this.nextBarrageAt = time + (this.phase === 3 ? 950 : this.phase === 2 ? 1100 : 1280);
      this.spiralAngle += 0.28;
      const spread = this.phase === 3
        ? [-0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66]
        : this.phase === 2
          ? [-0.46, -0.23, 0, 0.23, 0.46]
          : [-0.34, 0, 0.34];
      spread.forEach((off, idx) => {
        this.shootOrb(
          player,
          this.phase === 3 ? 182 : 168,
          this.phase === 3 ? 25 : 21,
          idx % 2 === 0 ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_RED,
          off + Math.sin(this.spiralAngle) * 0.12
        );
      });
    }

    if (this.phase >= 2 && time >= this.nextMeteorAt) {
      this.nextMeteorAt = time + (this.phase === 3 ? 1650 : 2300);
      this.spawnGrimoireMeteor(player);
      if (this.phase === 3) this.spawnGrimoireMeteor(player);
    }
  }

  cleanupVisuals() {
    super.cleanupVisuals();
    this.auraGfx?.clear?.();
    this.auraGfx?.destroy?.();
    this.bossHudBg?.destroy?.();
    this.bossHudGfx?.clear?.();
    this.bossHudGfx?.destroy?.();
    this.bossHudTxt?.destroy?.();
    this.bossPhaseTxt?.destroy?.();
  }
}
