/**
 * Ep4SantinaEnemies.js — Inimigos Imperiais e Chefes do EPISÓDIO 4: A GUERRA CIVIL EM SANTINA (v2.0).
 * - Guarda_Imperial_Santina, Torre_Laser_Santina, Tanque_Vazio_Santina (Mini-chefe 920 HP)
 * - Boss_Mv_Usurpador (Chefe Cap. 2 — 3200 HP, 2 Fases; foge ao Trono em 25% HP!)
 * - Boss_Arquiteto_Santina (Chefe Final Ep. 4 — 5600 HP, 2 Fases; Golpe Cruzado de Mv em 15% HP -> Protocolo Ômega!)
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { syncEntityDepth } from '../rendering/RenderLayers.js';
import {
  Caca_Frota_Arquiteto,
  Bot_Vanguarda_Assalto,
  Bot_Vanguarda_Atirador,
  Bot_Vanguarda_Pesado,
} from './Ep3CanionEnemies.js';

export {
  Caca_Frota_Arquiteto,
  Bot_Vanguarda_Assalto,
  Bot_Vanguarda_Atirador,
  Bot_Vanguarda_Pesado,
};

class SantinaBaseEnemy {
  constructor(scene, x, y, textureKey, opts = {}) {
    this.scene = scene;
    this.name = opts.name || 'Guarda de Santina';
    this.maxHp = opts.maxHp ?? 150;
    this.hp = this.maxHp;
    this.damage = opts.damage ?? 22;
    this.speed = opts.speed ?? 88;
    this.alive = true;
    this.isBoss = Boolean(opts.isBoss);
    this.stunnedUntil = 0;
    this.nextAttackAt = 0;
    this.nextShotAt = scene.time.now + 1100;
    this.baseTint = opts.tint ?? 0xffffff;

    const tex = scene.textures.exists(textureKey) ? textureKey : 'enemy_sentinela';
    this.sprite = scene.physics.add.sprite(x, y, tex, 0);
    this.sprite.setOrigin(0.5, 0.85);
    this.sprite.setScale(opts.scale ?? 1.08);
    if (opts.tint && opts.tint !== 0xffffff) this.sprite.setTint(opts.tint);
    this.sprite.setCollideWorldBounds(true);
    syncEntityDepth(this.sprite);

    this.hpBarGfx = scene.add.graphics().setDepth(8600);
    this.refreshBar();
  }

  refreshBar() {
    if (!this.hpBarGfx) return;
    this.hpBarGfx.clear();
    if (!this.alive || !this.sprite?.active) return;
    const w = this.isBoss ? 48 : 26;
    const bx = Math.round(this.sprite.x - w / 2);
    const by = Math.round(this.sprite.y - 34);
    UIBuilder.drawBar(this.hpBarGfx, bx, by, w, 4, this.hp / Math.max(1, this.maxHp), this.isBoss ? PALETTE.BRIGHT_RED : PALETTE.ORANGE);
  }

  spawnPopup(text, color = PALETTE.WHITE) {
    if (!this.sprite?.active) return;
    const t = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 32, text, {
      color, originX: 0.5, depth: 9200, scrollFactor: 1,
    });
    this.scene.tweens.add({ targets: t, y: t.y - 14, alpha: 0, duration: 540, onComplete: () => t.destroy() });
  }

  applyStun(ms, label = 'ATORDOADO!', color = PALETTE.CYAN) {
    this.stunnedUntil = Math.max(this.stunnedUntil, this.scene.time.now + ms);
    this.spawnPopup(label, color);
  }

  shootOrb(player, speed = 165, damage = 20, color = PALETTE.BRIGHT_RED, angleOffset = 0) {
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

  takeDamage(amount, dirX = 0, dirY = 0, kb = 40, isCrit = false) {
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
    if (dist <= 22 && this.damage > 0 && time >= this.nextAttackAt) {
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
      const fx = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 18, PALETTE.BRIGHT_RED, 0.72).setDepth(8400);
      this.scene.tweens.add({ targets: fx, scale: 1.8, alpha: 0, duration: 240, onComplete: () => fx.destroy() });
      this.sprite.destroy();
    }
  }
}

export class Guarda_Imperial_Santina extends SantinaBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_sentinela', {
      name: 'Guarda Imperial',
      maxHp: 145,
      damage: 22,
      speed: 98,
      tint: 0xe2e8f0,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1500;
      this.shootOrb(player, 170, 20, PALETTE.BRIGHT_RED, 0);
    }
  }
}

export class Torre_Laser_Santina extends SantinaBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'props_objects', {
      name: 'Torre de Laser',
      maxHp: 170,
      damage: 0,
      speed: 0,
      tint: 0xff3355,
      scale: 1.45,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1600;
      [-0.25, 0, 0.25].forEach((a) => this.shootOrb(player, 165, 19, PALETTE.BRIGHT_RED, a));
    }
  }
}

export class Tanque_Vazio_Santina extends SantinaBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_guardiao', {
      name: 'Tanque do Vazio',
      maxHp: 920,
      damage: 28,
      speed: 62,
      tint: 0xa855f7,
      scale: 1.25,
      isBoss: true,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1350;
      [-0.4, -0.2, 0, 0.2, 0.4].forEach((a) => this.shootOrb(player, 160, 22, PALETTE.NEON_VIOLET, a));
    }
  }
}

// =============================================================================
// CHEFE DO CAP. 2 (CENA 10): MV, O USURPADOR (3200 HP, 2 FASES)
// Poder do Grimório Domado + Núcleo da Forja de Medeiros!
// Ao cair para 25% HP, detona o chão das catacumbas e sobe direto ao Trono!
// =============================================================================
export class Boss_Mv_Usurpador extends SantinaBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, scene.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv', {
      name: 'Mv, o Usurpador',
      maxHp: 3200,
      damage: 34,
      speed: 98,
      tint: 0xf43f5e,
      scale: 1.35,
      isBoss: true,
    });
    this.phase = 1;
    this.phase2Triggered = false;
    this.escaped = false;
    this.spiralAngle = 0;
    this.nextMeteorAt = scene.time.now + 2000;
    this.auraGfx = scene.add.graphics().setDepth(8040);

    const cx = Math.round((scene.scale?.width || 426) / 2);
    this._hudCx = cx;
    this.bossHudBg = scene.add.rectangle(cx, 35, 280, 17, PALETTE.DARK_NAVY, 0.90).setScrollFactor(0).setDepth(9600);
    this.bossHudBg.setStrokeStyle(1, PALETTE.BRIGHT_RED, 0.95);
    this.bossHudGfx = scene.add.graphics().setScrollFactor(0).setDepth(9601);
    this.bossHudTxt = UIBuilder.createText(scene, cx - 134, 28, 'MV, O USURPADOR (FORJA + GRIMÓRIO)', {
      color: PALETTE.BRIGHT_GOLD, depth: 9602,
    }).setScrollFactor(0);
    this.bossPhaseTxt = UIBuilder.createText(scene, cx + 134, 28, `F1/2 • ${this.hp}/${this.maxHp}`, {
      color: PALETTE.BRIGHT_RED, originX: 1, depth: 9602,
    }).setScrollFactor(0);
    this.refreshBossHud();
  }

  refreshBossHud() {
    if (!this.bossHudGfx) return;
    this.bossHudGfx.clear();
    if (!this.alive) return;
    const ratio = this.hp / Math.max(1, this.maxHp);
    UIBuilder.drawBar(this.bossHudGfx, this._hudCx - 134, 38, 268, 4, ratio, this.phase === 2 ? PALETTE.BRIGHT_RED : PALETTE.NEON_VIOLET);
    this.bossPhaseTxt?.setText(`F${this.phase}/2 • ${this.hp}/${this.maxHp}`);
  }

  takeDamage(amount, dirX = 0, dirY = 0, kb = 25, isCrit = false) {
    if (!this.alive || this.escaped) return 0;
    const minHp = Math.round(this.maxHp * 0.25); // 25% HP -> detona o chão e sobe pro Trono!
    const dmg = Math.max(2, Math.round(amount));
    this.hp = Math.max(minHp, this.hp - dmg);
    AudioSystem.playHit(this.scene);
    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(90, () => { if (this.alive && this.sprite?.active) this.sprite.setTint(this.baseTint); });
    this.spawnPopup(isCrit ? `-${dmg}!` : `-${dmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);
    this.refreshBar();
    this.refreshBossHud();

    if (this.hp <= minHp && !this.escaped) {
      this.escaped = true;
      this.sprite.body?.setVelocity(0, 0);
      this.scene.onMvUsurpadorEscape?.(this);
    }
    return dmg;
  }

  update(time, player) {
    if (!this.alive || this.escaped || !this.sprite?.active || !player?.sprite?.active) return;
    this.refreshBossHud();
    this.auraGfx.clear();
    this.auraGfx.lineStyle(2.5, PALETTE.BRIGHT_RED, 0.85);
    this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 10, 26 + Math.sin(time / 95) * 4);

    if (this.phase === 1 && !this.phase2Triggered && this.hp <= this.maxHp * 0.60) {
      this.phase = 2;
      this.phase2Triggered = true;
      this.speed = 110;
      this.spawnPopup('FASE 2: FOGO NEGRO DA FORJA!', PALETTE.BRIGHT_RED);
    }

    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;

    if (time >= this.nextShotAt) {
      this.nextShotAt = time + (this.phase === 2 ? 980 : 1200);
      this.spiralAngle += 0.26;
      const spread = this.phase === 2 ? [-0.54, -0.27, 0, 0.27, 0.54] : [-0.32, 0, 0.32];
      spread.forEach((off, idx) => {
        this.shootOrb(player, 180, 24, idx % 2 === 0 ? PALETTE.BRIGHT_RED : PALETTE.NEON_VIOLET, off + Math.sin(this.spiralAngle) * 0.1);
      });
    }
  }

  cleanupVisuals() {
    super.cleanupVisuals();
    this.auraGfx?.destroy?.();
    this.bossHudBg?.destroy?.();
    this.bossHudGfx?.destroy?.();
    this.bossHudTxt?.destroy?.();
    this.bossPhaseTxt?.destroy?.();
  }
}

// =============================================================================
// CHEFE FINAL DO EPISÓDIO 4 (CENA 14): O ARQUITETO — AVATAR DE SANTINA (5600 HP, 2 FASES)
// - Fase 1 (100% -> 50%): Geometria da Purga (feixes geométricos em 5 direções + meteoros brancos)
// - Fase 2 (50% -> 15%): Golpe Cruzado -> ao atingir 15% HP, a Coroa racha o visor e Mv acerta pelas costas!
// =============================================================================
export class Boss_Arquiteto_Santina extends SantinaBaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'arquiteto_vision', {
      name: 'O Arquiteto — Avatar de Santina',
      maxHp: 5600,
      damage: 38,
      speed: 82,
      tint: 0xffffff,
      scale: 1.55,
      isBoss: true,
    });
    this.phase = 1;
    this.phase2Triggered = false;
    this.climaxTriggered = false;
    this.spiralAngle = 0;
    this.nextMeteorAt = scene.time.now + 1900;
    this.auraGfx = scene.add.graphics().setDepth(8040);

    const cx = Math.round((scene.scale?.width || 426) / 2);
    this._hudCx = cx;
    this.bossHudBg = scene.add.rectangle(cx, 35, 286, 17, PALETTE.DARK_NAVY, 0.92).setScrollFactor(0).setDepth(9600);
    this.bossHudBg.setStrokeStyle(1, PALETTE.WHITE, 0.95);
    this.bossHudGfx = scene.add.graphics().setScrollFactor(0).setDepth(9601);
    this.bossHudTxt = UIBuilder.createText(scene, cx - 138, 28, 'O ARQUITETO — AVATAR DE SANTINA', {
      color: PALETTE.WHITE, depth: 9602,
    }).setScrollFactor(0);
    this.bossPhaseTxt = UIBuilder.createText(scene, cx + 138, 28, `F1/2 • ${this.hp}/${this.maxHp}`, {
      color: PALETTE.CYAN, originX: 1, depth: 9602,
    }).setScrollFactor(0);
    this.refreshBossHud();
  }

  refreshBossHud() {
    if (!this.bossHudGfx) return;
    this.bossHudGfx.clear();
    if (!this.alive) return;
    const ratio = this.hp / Math.max(1, this.maxHp);
    UIBuilder.drawBar(this.bossHudGfx, this._hudCx - 138, 38, 276, 4, ratio, this.phase === 2 ? PALETTE.BRIGHT_RED : PALETTE.WHITE);
    this.bossPhaseTxt?.setText(`F${this.phase}/2 • ${this.hp}/${this.maxHp}`);
  }

  spawnPurgeBeam(player) {
    if (!this.alive || this.climaxTriggered || !player?.sprite?.active) return;
    const tx = Phaser.Math.Clamp(player.sprite.x + Phaser.Math.Between(-20, 20), 32, 352);
    const ty = Phaser.Math.Clamp(player.sprite.y + Phaser.Math.Between(-16, 16), 32, 184);
    const sq = this.scene.add.rectangle(tx, ty, 44, 44, PALETTE.WHITE, 0.22).setDepth(7880);
    sq.setStrokeStyle(2, PALETTE.NEON_VIOLET, 0.95);
    this.scene.tweens.add({
      targets: sq,
      angle: 45,
      alpha: 0.65,
      duration: 680,
      onComplete: () => {
        sq.destroy();
        if (!this.alive || this.climaxTriggered || !this.scene?.player?.sprite?.active) return;
        AudioSystem.playExplosion(this.scene);
        const boom = this.scene.add.rectangle(tx, ty, 48, 48, PALETTE.WHITE, 0.85).setDepth(8310);
        this.scene.tweens.add({ targets: boom, scale: 1.35, alpha: 0, duration: 220, onComplete: () => boom.destroy() });
        if (Phaser.Math.Distance.Between(this.scene.player.sprite.x, this.scene.player.sprite.y, tx, ty) <= 32) {
          this.scene.player.takeDamage(30, { attacker: this });
        }
      },
    });
  }

  takeDamage(amount, dirX = 0, dirY = 0, kb = 18, isCrit = false) {
    if (!this.alive || this.climaxTriggered) return 0;
    const minHp = Math.round(this.maxHp * 0.15); // 15% HP -> Visor rachado + Golpe Cruzado de Mv + Protocolo Ômega!
    const dmg = Math.max(2, Math.round(amount));
    this.hp = Math.max(minHp, this.hp - dmg);
    AudioSystem.playHit(this.scene);
    this.sprite.setTint(PALETTE.CYAN);
    this.scene.time.delayedCall(90, () => { if (this.alive && this.sprite?.active) this.sprite.clearTint(); });
    this.spawnPopup(isCrit ? `-${dmg}!` : `-${dmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);
    this.refreshBar();
    this.refreshBossHud();

    if (this.hp <= minHp && !this.climaxTriggered) {
      this.climaxTriggered = true;
      this.sprite.body?.setVelocity(0, 0);
      this.scene.onArchitectClimaxTrigger?.(this);
    }
    return dmg;
  }

  update(time, player) {
    if (!this.alive || this.climaxTriggered || !this.sprite?.active || !player?.sprite?.active) return;
    this.refreshBossHud();
    this.auraGfx.clear();
    this.auraGfx.lineStyle(2, PALETTE.WHITE, 0.85);
    this.auraGfx.strokeRect(this.sprite.x - 24, this.sprite.y - 34, 48, 48);

    if (this.phase === 1 && !this.phase2Triggered && this.hp <= this.maxHp * 0.50) {
      this.phase = 2;
      this.phase2Triggered = true;
      this.speed = 96;
      this.spawnPopup('FASE 2: GOLPE CRUZADO — MV INTERFERE!', PALETTE.NEON_VIOLET);
      this.scene.onArchitectPhase2Trigger?.(this);
    }

    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;

    if (time >= this.nextShotAt) {
      this.nextShotAt = time + (this.phase === 2 ? 980 : 1220);
      this.spiralAngle += 0.30;
      const count = this.phase === 2 ? 8 : 5;
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + this.spiralAngle;
        this.shootOrb(player, this.phase === 2 ? 182 : 165, 24, i % 2 === 0 ? PALETTE.WHITE : PALETTE.NEON_VIOLET, ang);
      }
    }

    if (time >= this.nextMeteorAt) {
      this.nextMeteorAt = time + (this.phase === 2 ? 1550 : 2100);
      this.spawnPurgeBeam(player);
      if (this.phase === 2) this.spawnPurgeBeam(player);
    }
  }

  cleanupVisuals() {
    super.cleanupVisuals();
    this.auraGfx?.destroy?.();
    this.bossHudBg?.destroy?.();
    this.bossHudGfx?.destroy?.();
    this.bossHudTxt?.destroy?.();
    this.bossPhaseTxt?.destroy?.();
  }
}
