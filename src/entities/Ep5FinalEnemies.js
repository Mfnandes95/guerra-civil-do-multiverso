/**
 * Ep5FinalEnemies.js — Inimigos Ômega & Chefes Finais da Saga (EPISÓDIO 5: O ÚLTIMO DIA DO MULTIVERSO).
 * - Sentinela_Omega, Espectro_Reset
 * - Boss_Arquiteto_Supremo (Chefe Penúltimo — 4800 HP, 2 Fases)
 * - Boss_Mv_Admin_Central (CHEFE FINAL SUPREMO DA SAGA — 7200 HP, 6 FASES CONTÍNUAS -> Decapitado por Dz na Fase 6!)
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { syncEntityDepth } from '../rendering/RenderLayers.js';

class Ep5BaseEnemy {
  constructor(scene, x, y, textureKey, opts = {}) {
    this.scene = scene;
    this.name = opts.name || 'Sentinela Ômega';
    this.maxHp = opts.maxHp ?? 180;
    this.hp = this.maxHp;
    this.damage = opts.damage ?? 24;
    this.speed = opts.speed ?? 92;
    this.alive = true;
    this.isBoss = Boolean(opts.isBoss);
    this.stunnedUntil = 0;
    this.nextAttackAt = 0;
    this.nextShotAt = scene.time.now + 1000;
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
    const w = this.isBoss ? 52 : 26;
    const bx = Math.round(this.sprite.x - w / 2);
    const by = Math.round(this.sprite.y - 34);
    UIBuilder.drawBar(this.hpBarGfx, bx, by, w, 4, this.hp / Math.max(1, this.maxHp), this.isBoss ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET);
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

  shootOrb(player, speed = 175, damage = 22, color = PALETTE.WHITE, angleOffset = 0) {
    if (!this.alive || !this.sprite?.active || !player?.sprite?.active) return;
    const ang = Math.atan2(player.sprite.y - this.sprite.y, player.sprite.x - this.sprite.x) + angleOffset;
    const proj = this.scene.add.circle(this.sprite.x, this.sprite.y - 8, 4.5, color, 1).setDepth(8260);
    proj.setStrokeStyle(1, PALETTE.WHITE, 0.9);
    this.scene.projectiles.push({
      sprite: proj, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      damage, fromPlayer: false, reflected: false, bornAt: this.scene.time.now,
    });
  }

  takeDamage(amount, dirX = 0, dirY = 0, kb = 36, isCrit = false) {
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
      this.nextAttackAt = time + 820;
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
      const fx = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 18, PALETTE.WHITE, 0.78).setDepth(8400);
      this.scene.tweens.add({ targets: fx, scale: 1.8, alpha: 0, duration: 240, onComplete: () => fx.destroy() });
      this.sprite.destroy();
    }
  }
}

export class Sentinela_Omega extends Ep5BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_sentinela', {
      name: 'Sentinela Ômega', maxHp: 175, damage: 24, speed: 102, tint: 0xe2e8f0,
    });
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1400;
      [-0.2, 0.2].forEach((a) => this.shootOrb(player, 175, 20, PALETTE.WHITE, a));
    }
  }
}

export class Espectro_Reset extends Ep5BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_espectro', {
      name: 'Espectro do Reset', maxHp: 165, damage: 24, speed: 108, tint: 0xc084fc,
    });
  }
}

// =============================================================================
// CHEFE PENÚLTIMO (CENA 07): O ARQUITETO SUPREMO (4800 HP, 2 FASES)
// =============================================================================
export class Boss_Arquiteto_Supremo extends Ep5BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'arquiteto_vision', {
      name: 'O Arquiteto Supremo', maxHp: 2600, damage: 20, speed: 64, scale: 1.6, isBoss: true,
    });
    this.phase = 1;
    this.spiralAngle = 0;
    this.auraGfx = scene.add.graphics().setDepth(8040);

    const cx = Math.round((scene.scale?.width || 426) / 2);
    this._hudCx = cx;
    this.bossHudBg = scene.add.rectangle(cx, 35, 286, 17, PALETTE.DARK_NAVY, 0.92).setScrollFactor(0).setDepth(9600);
    this.bossHudBg.setStrokeStyle(1, PALETTE.WHITE, 0.95);
    this.bossHudGfx = scene.add.graphics().setScrollFactor(0).setDepth(9601);
    this.bossHudTxt = UIBuilder.createText(scene, cx - 138, 28, 'O ARQUITETO SUPREMO', { color: PALETTE.WHITE, depth: 9602 }).setScrollFactor(0);
    this.bossPhaseTxt = UIBuilder.createText(scene, cx + 138, 28, `F1/2 • ${this.hp}/${this.maxHp}`, { color: PALETTE.CYAN, originX: 1, depth: 9602 }).setScrollFactor(0);
    this.refreshBossHud();
  }

  refreshBossHud() {
    if (!this.bossHudGfx) return;
    this.bossHudGfx.clear();
    if (!this.alive) return;
    UIBuilder.drawBar(this.bossHudGfx, this._hudCx - 138, 38, 276, 4, this.hp / this.maxHp, this.phase === 2 ? PALETTE.BRIGHT_RED : PALETTE.WHITE);
    this.bossPhaseTxt?.setText(`F${this.phase}/2 • ${this.hp}/${this.maxHp}`);
  }

  update(time, player) {
    if (!this.alive || !this.sprite?.active || !player?.sprite?.active) return;
    this.refreshBossHud();
    this.auraGfx.clear();
    this.auraGfx.lineStyle(2, PALETTE.WHITE, 0.9);
    this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 12, 30 + Math.sin(time / 90) * 5);

    if (this.phase === 1 && this.hp <= this.maxHp * 0.5) {
      this.phase = 2;
      this.speed = 76;
      this.spawnPopup('FASE 2: RESET ABSOLUTO!', PALETTE.BRIGHT_RED);
    }

    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + (this.phase === 2 ? 1380 : 1750);
      this.spiralAngle += 0.28;
      const n = this.phase === 2 ? 6 : 5;
      for (let i = 0; i < n; i += 1) {
        const ang = (Math.PI * 2 * i) / n + this.spiralAngle;
        this.shootOrb(player, 135, 14, i % 2 === 0 ? PALETTE.WHITE : PALETTE.CYAN, ang);
      }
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
// CHEFE FINAL SUPREMO DA SAGA (CENA 10–11):
// MV — ADMINISTRADOR CENTRAL DO MULTIVERSO (7200 HP — 6 FASES CONTÍNUAS!)
// =============================================================================
const ADMIN_PHASE_NAMES = [
  '',
  'F1/6: CANHÃO DA FORJA',
  'F2/6: GRIMÓRIO ABSOLUTO',
  'F3/6: GEOMETRIA DO ARQUITETO',
  'F4/6: COLAPSO DAS VARIANTES',
  'F5/6: EXCLUSÃO DO SISTEMA',
  'F6/6: GUARDIÃO VS. ADMIN',
];

export class Boss_Mv_Admin_Central extends Ep5BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, scene.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv', {
      name: 'Mv — Administrador Central',
      maxHp: 4600,
      damage: 24,
      speed: 78,
      tint: 0xf0abfc,
      scale: 1.5,
      isBoss: true,
    });
    this.phase = 1;
    this.finisherReady = false;
    this.spiralAngle = 0;
    this.nextMeteorAt = scene.time.now + 1700;
    this.auraGfx = scene.add.graphics().setDepth(8040);

    const cx = Math.round((scene.scale?.width || 426) / 2);
    this._hudCx = cx;
    this.bossHudBg = scene.add.rectangle(cx, 35, 310, 17, PALETTE.DARK_NAVY, 0.94).setScrollFactor(0).setDepth(9600);
    this.bossHudBg.setStrokeStyle(1, PALETTE.BRIGHT_GOLD, 0.95);
    this.bossHudGfx = scene.add.graphics().setScrollFactor(0).setDepth(9601);
    this.bossHudTxt = UIBuilder.createText(scene, cx - 150, 28, 'MV — ADMIN. CENTRAL', { color: PALETTE.BRIGHT_GOLD, depth: 9602 }).setScrollFactor(0);
    this.bossPhaseTxt = UIBuilder.createText(scene, cx + 150, 28, `${ADMIN_PHASE_NAMES[1]}`, { color: PALETTE.NEON_VIOLET, originX: 1, depth: 9602 }).setScrollFactor(0);
    this.refreshBossHud();
  }

  refreshBossHud() {
    if (!this.bossHudGfx) return;
    this.bossHudGfx.clear();
    if (!this.alive) return;
    const col = this.finisherReady ? PALETTE.CYAN : this.phase >= 5 ? PALETTE.BRIGHT_RED : this.phase >= 3 ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET;
    UIBuilder.drawBar(this.bossHudGfx, this._hudCx - 150, 38, 300, 4, this.hp / this.maxHp, col);
    this.bossPhaseTxt?.setText(this.finisherReady ? 'FINALIZE COM [R]!' : `${ADMIN_PHASE_NAMES[this.phase]} (${this.hp})`).setTint(col);
  }

  spawnAdminStrike(player) {
    if (!this.alive || this.finisherReady || !player?.sprite?.active) return;
    const tx = Phaser.Math.Clamp(player.sprite.x + Phaser.Math.Between(-24, 24), 32, 352);
    const ty = Phaser.Math.Clamp(player.sprite.y + Phaser.Math.Between(-18, 18), 32, 184);
    const col = this.phase === 3 ? PALETTE.WHITE : this.phase === 1 ? PALETTE.ORANGE : PALETTE.NEON_VIOLET;
    const ring = this.scene.add.circle(tx, ty, 28, col, 0.25).setDepth(7880);
    ring.setStrokeStyle(2, PALETTE.BRIGHT_RED, 0.95);
    this.scene.tweens.add({
      targets: ring, scale: 1.08, alpha: 0.72, duration: 640,
      onComplete: () => {
        ring.destroy();
        if (!this.alive || this.finisherReady || !this.scene?.player?.sprite?.active) return;
        AudioSystem.playExplosion(this.scene);
        const boom = this.scene.add.circle(tx, ty, 30, col, 0.8).setDepth(8310);
        this.scene.tweens.add({ targets: boom, scale: 1.35, alpha: 0, duration: 220, onComplete: () => boom.destroy() });
        if (Phaser.Math.Distance.Between(this.scene.player.sprite.x, this.scene.player.sprite.y, tx, ty) <= 32) {
          this.scene.player.takeDamage(30, { attacker: this });
        }
      },
    });
  }

  takeDamage(amount, dirX = 0, dirY = 0, kb = 16, isCrit = false, tag = '') {
    if (!this.alive) return 0;
    if (this.finisherReady) {
      if (tag === 'ultimate') {
        this.scene.onMvAdminDecapitationFinish?.(this);
        return amount;
      }
      this.spawnPopup('FINALIZE COM [R] (COROA 7 PONTAS)!', PALETTE.CYAN);
      return 0;
    }

    const dmg = Math.max(2, Math.round(amount));
    this.hp = Math.max(1, this.hp - dmg);
    AudioSystem.playHit(this.scene);
    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(90, () => { if (this.alive && this.sprite?.active) this.sprite.setTint(this.baseTint); });
    this.spawnPopup(isCrit ? `-${dmg}!` : `-${dmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);
    this.refreshBar();
    this.refreshBossHud();

    // Na Fase 6, ao chegar a <= 3% HP (ou 1 HP), trava para a Finalização Interativa [R] da Decapitação!
    if (this.phase === 6 && this.hp <= Math.max(10, Math.round(this.maxHp * 0.03))) {
      this.hp = 1;
      this.finisherReady = true;
      this.sprite.body?.setVelocity(0, 0);
      this.refreshBossHud();
      this.scene.onMvAdminReadyForFinisher?.(this);
    }
    return dmg;
  }

  update(time, player) {
    if (!this.alive || !this.sprite?.active || !player?.sprite?.active) return;
    this.refreshBossHud();

    this.auraGfx.clear();
    const r = 28 + Math.sin(time / 85) * 5;
    this.auraGfx.lineStyle(2.5, this.finisherReady ? PALETTE.CYAN : PALETTE.BRIGHT_GOLD, 0.9);
    this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 12, r);
    this.auraGfx.lineStyle(1.5, PALETTE.NEON_VIOLET, 0.85);
    this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 12, r + 7);

    if (this.finisherReady) {
      this.sprite.body?.setVelocity(0, 0);
      this.sprite.setTint(Math.floor(time / 120) % 2 === 0 ? PALETTE.CYAN : 0xffffff);
      return;
    }

    // Transições das 6 Fases Contínuas (84%, 68%, 52%, 36%, 18%)
    const ratio = this.hp / this.maxHp;
    const targetPhase =
      ratio <= 0.18 ? 6 :
      ratio <= 0.36 ? 5 :
      ratio <= 0.52 ? 4 :
      ratio <= 0.68 ? 3 :
      ratio <= 0.84 ? 2 : 1;

    if (targetPhase > this.phase) {
      this.phase = targetPhase;
      this.speed = 92 + this.phase * 5;
      this.scene.onMvAdminPhaseChanged?.(this, this.phase);
      return;
    }

    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;

    if (time >= this.nextShotAt) {
      this.nextShotAt = time + Math.max(820, 1240 - this.phase * 70);
      this.spiralAngle += 0.30;
      const count = this.phase >= 5 ? 8 : this.phase >= 3 ? 6 : 5;
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + this.spiralAngle;
        const orbCol = this.phase === 3 ? PALETTE.WHITE : this.phase === 6 ? PALETTE.BRIGHT_GOLD : (i % 2 === 0 ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_RED);
        this.shootOrb(player, 172 + this.phase * 5, 22 + this.phase * 2, orbCol, ang);
      }
    }

    if (time >= this.nextMeteorAt) {
      this.nextMeteorAt = time + Math.max(1350, 2100 - this.phase * 120);
      this.spawnAdminStrike(player);
      if (this.phase >= 4) this.spawnAdminStrike(player);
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
