/**
 * Inimigos e Máquinas de Estado de Chefes do EPISÓDIO 2 — ACRELÂNDIA: CINZAS E ESTÁTICA:
 * - Bot_Medeiros_Batedor / Bot_Medeiros_Atirador / Bot_Medeiros_Blindado
 * - Rastejador_Estatica / Criaturas_Fendas (vulneráveis à eletricidade de Marya)
 * - MiniBoss_Prefeito (fios roxos + 3 cristais na parede puxados por Boleto + purificação por Alves)
 * - TransmissorFugaTarget (4 transmissores no cronômetro de 60s)
 * - BossAI_GeneralVex (3 Fases: Investidas/Parry -> Criaturas das Fendas -> Tornado + Ultimate [R])
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { syncEntityDepth } from '../rendering/RenderLayers.js';
import { configureFootHitbox } from '../rendering/WorldPhysicsManager.js';
import { triggerCombatImpact } from '../rendering/CameraEffectsController.js';

export class Ep2BaseEnemy {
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
    this.electricVulnerable = Boolean(opts.electricVulnerable);
    this.name = opts.name || 'Bot de Medeiros';

    this.state = 'chase';
    this.stateUntil = 0;
    this.stunnedUntil = 0;
    this.magicDebuffUntil = 0;
    this.nextAttackAt = 0;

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
    this.baseTint = opts.tint || null;
    if (this.baseTint) this.sprite.setTint(this.baseTint);
    if (opts.scale) this.sprite.setScale(opts.scale);

    this.hpBarGfx = scene.add.graphics().setDepth(8000);
  }

  applyStun(durationMs, label = 'PARALISADO!', color = 0x66f0ff) {
    if (!this.alive) return;
    const until = this.scene.time.now + durationMs;
    if (until > this.stunnedUntil) {
      this.stunnedUntil = until;
      this.state = 'stunned';
      if (this.sprite?.body) this.sprite.body.setVelocity(0, 0);
      this.sprite?.setTint(color);
      this.spawnPopup(label, color);
    }
  }

  applyMagicDebuff(durationMs = 8000) {
    if (!this.alive) return;
    this.magicDebuffUntil = this.scene.time.now + durationMs;
    this.spawnPopup('DEF MÁGICA -35%!', PALETTE.SKY_HORIZON);
  }

  refreshBar() {
    this.hpBarGfx.clear();
    if (!this.alive) return;
    if (this.hp < this.maxHp || this.isBoss) {
      const bw = this.isBoss ? 56 : 24;
      const top = this.isBoss ? 52 : 30;
      const barColor = this.armored
        ? PALETTE.CYAN
        : this.scene.time.now < this.stunnedUntil
          ? 0x66f0ff
          : PALETTE.BRIGHT_RED;
      UIBuilder.drawBar(
        this.hpBarGfx,
        Math.round(this.sprite.x - bw / 2),
        Math.round(this.sprite.y - top),
        bw,
        4,
        this.hp / Math.max(1, this.maxHp),
        barColor
      );
    }
  }

  takeDamage(amount, dirX, dirY, knockback = 80, isCrit = false, specialTag = '') {
    if (!this.alive) return 0;

    let finalDmg = amount;

    // Armadura: vulnerável a Ataque Pesado [X], Acerola, Sinergia e Ultimate
    if (this.armored) {
      if (specialTag === 'acerola_heavy' || specialTag === 'heavy_break' || specialTag === 'synergy' || specialTag === 'ultimate') {
        this.armored = false;
        if (specialTag === 'acerola_heavy') finalDmg = Math.round(finalDmg * 1.55);
        this.spawnPopup('GUARDA QUEBRADA!', PALETTE.BRIGHT_GOLD);
      } else {
        finalDmg = Math.max(3, Math.round(amount * 0.4));
        this.spawnPopup('BLINDADO! USE [X]', PALETTE.CYAN);
      }
    }

    // Vulnerabilidade elétrica (Criaturas das Fendas vs Marya)
    if (this.electricVulnerable && (specialTag === 'marya' || specialTag === 'electric')) {
      finalDmg = Math.round(finalDmg * 1.9);
      isCrit = true;
    }

    // Debuff de Argumentação Lógica (Andrey)
    if (this.scene.time.now < this.magicDebuffUntil) {
      finalDmg = Math.round(finalDmg * 1.35);
    }

    // Atordoado recebe bônus
    if (this.scene.time.now < this.stunnedUntil) {
      finalDmg = Math.round(finalDmg * 1.25);
    }

    finalDmg = Math.max(1, Math.round(finalDmg));
    this.hp = Math.max(0, this.hp - finalDmg);
    AudioSystem.playHit(this.scene);
    const impactLevel =
      specialTag === 'ultimate' ? 'ultimate' : isCrit ? 'crit' : specialTag?.includes('heavy') ? 'heavy' : 'light';
    triggerCombatImpact(this.scene, impactLevel, { dirX: dirX || 0, dirY: dirY || 0 });
    this.spawnPopup(isCrit ? `${finalDmg}!` : `${finalDmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);

    if (this.hp <= 0) {
      this.die();
      return finalDmg;
    }

    const len = Math.max(1, Math.hypot(dirX || 0, dirY || 0));
    if (knockback !== 0 && this.sprite.body && this.speed > 0) {
      this.sprite.body.setVelocity(((dirX || 0) / len) * knockback, ((dirY || 0) / len) * knockback);
    }
    if (this.scene.time.now >= this.stunnedUntil) {
      this.state = 'hurt';
      this.stateUntil = this.scene.time.now + 160;
    }
    return finalDmg;
  }

  spawnPopup(text, color) {
    if (!this.sprite?.active) return;
    const t = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 26, text, {
      color,
      originX: 0.5,
      depth: 9100,
    });
    this.scene.tweens.add({ targets: t, y: t.y - 14, alpha: 0, duration: 540, onComplete: () => t.destroy() });
  }

  shootPlasma(player, speed = 135, dmg = this.damage, color = PALETTE.BRIGHT_RED, angleOffset = 0) {
    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const baseAngle = Math.atan2(dy, dx) + angleOffset;
    const orb = this.scene.add.circle(this.sprite.x, this.sprite.y - 8, 4, color, 1).setDepth(8200);
    orb.setStrokeStyle(1, PALETTE.WHITE, 0.8);
    this.scene.projectiles.push({
      sprite: orb,
      vx: Math.cos(baseAngle) * speed,
      vy: Math.sin(baseAngle) * speed,
      damage: dmg,
      fromPlayer: false,
      reflected: false,
      bornAt: this.scene.time.now,
    });
  }

  update(time, player) {
    if (!this.alive || !this.sprite.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();

    if (time < this.stunnedUntil) {
      if (this.sprite.body) this.sprite.body.setVelocity(0, 0);
      return;
    } else if (this.state === 'stunned') {
      this.state = 'chase';
      if (this.baseTint) this.sprite.setTint(this.baseTint);
      else this.sprite.clearTint();
    }

    if (this.state === 'hurt' && time < this.stateUntil) return;
    this.state = 'chase';

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 14 && this.speed > 0) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
      this.sprite.setFlipX(dx < 0);
    } else if (this.sprite.body) {
      this.sprite.body.setVelocity(0, 0);
    }

    if (dist <= 20 && this.damage > 0 && time >= this.nextAttackAt) {
      this.nextAttackAt = time + 900;
      player.takeDamage(this.damage, { attacker: this, isMelee: true });
    }
  }

  die() {
    this.alive = false;
    this.hpBarGfx?.clear?.();
    this.hpBarGfx?.destroy?.();
    AudioSystem.playExplosion(this.scene);
    if (this.sprite?.active) {
      const fx = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 18, PALETTE.ORANGE, 0.7).setDepth(8400);
      this.scene.tweens.add({ targets: fx, alpha: 0, scale: 1.8, duration: 240, onComplete: () => fx.destroy() });
      this.sprite.destroy();
    }
  }
}

export class Bot_Medeiros_Batedor extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_sentinela', {
      maxHp: 64, damage: 14, speed: 76, tint: 0xff6b6b, name: 'Bot Batedor',
    });
  }
}

export class Bot_Medeiros_Atirador extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_fragmento', {
      maxHp: 58, damage: 15, speed: 48, tint: 0xffaa44, name: 'Bot Atirador',
    });
    this.nextShotAt = 0;
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1550;
      this.shootPlasma(player, 155, this.damage, PALETTE.BRIGHT_RED);
    }
  }
}

export class Bot_Medeiros_Blindado extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_rascunho', {
      maxHp: 122, damage: 19, speed: 45, tint: 0x88aadd, scale: 1.15, armored: true, name: 'Bot Blindado',
    });
  }
}

export class Rastejador_Estatica extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_espectro', {
      maxHp: 58, damage: 14, speed: 84, tint: 0x88ccff, name: 'Rastejador de Estática',
    });
  }
}

export class Criaturas_Fendas extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_espectro', {
      maxHp: 78, damage: 17, speed: 86, tint: 0xd066ff, electricVulnerable: true, name: 'Criatura das Fendas',
    });
  }
}

export class TransmissorFugaTarget extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'props_objects', {
      maxHp: 75, damage: 0, speed: 0, tint: 0xff3355, scale: 1.4, name: 'Transmissor',
    });
  }
}

/**
 * MiniBoss_Sentinela_Forja: Guarda pesado da Forja de Medeiros (Gerador Oeste & Poço Alfa).
 * Blindado no início, dispara plasma em leque de 3 tiros e executa investida telegrafada (Parryável).
 */
export class MiniBoss_Sentinela_Forja extends Ep2BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'boss_guardiao', {
      maxHp: opts.maxHp ?? 540,
      damage: opts.damage ?? 24,
      speed: opts.speed ?? 66,
      size: 48,
      tint: opts.tint ?? 0xff6b35,
      scale: opts.scale ?? 1.15,
      armored: true,
      isBoss: true,
      name: opts.name || 'Sentinela da Forja',
    });
    this.aiState = 'CHASE'; // CHASE | WINDUP | DASH
    this.aiUntil = 0;
    this.dashVx = 0;
    this.dashVy = 0;
    this.nextShotAt = scene.time.now + 1400;
    this.nextChargeAt = scene.time.now + 3400;
  }

  onParried() {
    if (!this.alive) return;
    this.aiState = 'CHASE';
    this.armored = false;
    this.applyStun(2200, 'PARRY! GUARDA ABERTA!', PALETTE.CYAN);
    this.scene.cameras.main.shake(120, 0.01);
  }

  update(time, player) {
    if (!this.alive || !this.sprite.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();

    if (time < this.stunnedUntil) {
      this.sprite.body?.setVelocity(0, 0);
      return;
    }

    if (this.aiState === 'WINDUP') {
      this.sprite.body?.setVelocity(0, 0);
      this.sprite.setTint(Math.floor(time / 70) % 2 === 0 ? 0xffffff : PALETTE.BRIGHT_RED);
      if (time >= this.aiUntil) {
        this.aiState = 'DASH';
        this.aiUntil = time + 420;
        const dx = player.sprite.x - this.sprite.x;
        const dy = player.sprite.y - this.sprite.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        this.dashVx = (dx / len) * 215;
        this.dashVy = (dy / len) * 215;
        AudioSystem.playHeavy(this.scene);
      }
      return;
    }

    if (this.aiState === 'DASH') {
      this.sprite.body?.setVelocity(this.dashVx, this.dashVy);
      const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
      if (dist <= 26 && time >= this.nextAttackAt) {
        this.nextAttackAt = time + 700;
        const res = player.takeDamage(this.damage + 4, { attacker: this, isMelee: true, parryable: true });
        if (res === 'parried') {
          this.onParried();
          return;
        }
      }
      if (time >= this.aiUntil) {
        this.aiState = 'CHASE';
        if (this.baseTint) this.sprite.setTint(this.baseTint);
        this.nextChargeAt = time + 3600;
      }
      return;
    }

    super.update(time, player);
    if (!this.alive) return;

    if (time >= this.nextChargeAt) {
      this.aiState = 'WINDUP';
      this.aiUntil = time + 520;
      this.spawnPopup('INVESTIDA! [V] PARRY', PALETTE.ORANGE);
      return;
    }

    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1750;
      this.shootPlasma(player, 150, 15, PALETTE.ORANGE, 0);
      this.shootPlasma(player, 142, 14, PALETTE.BRIGHT_RED, 0.30);
      this.shootPlasma(player, 142, 14, PALETTE.BRIGHT_RED, -0.30);
    }
  }
}

/**
 * MiniBoss_Prefeito (Prefeito_Corrompido):
 * - Marionete controlada por fios roxos ligados a 3 Cristais na parede.
 * - Enquanto houver cristais, recebe dano reduzido e pede Boleto [8] para puxá-los.
 * - Não pode ser morto: ao perder os cristais e chegar a HP baixo (<=25% ou 1 HP),
 *   entra no estado PURIFIABLE e deve ser purificado pelo Golpe da Graça [5]+[V] de Alves!
 */
export class MiniBoss_Prefeito extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_fragmento', {
      maxHp: 280, damage: 14, speed: 44, size: 48, tint: 0xc066ff, isBoss: true, name: 'Prefeito Corrompido',
    });
    this.bossState = 'PUPPET_SHIELDED'; // PUPPET_SHIELDED -> EXPOSED -> PURIFIABLE -> PURIFIED
    this.attackState = 'IDLE'; // IDLE | CHARGE_ORBS | CHARGE_SLAM
    this.attackUntil = 0;
    this.nextPatternAt = scene.time.now + 1500;
    this.slamPos = { x, y };

    this.puppetGfx = scene.add.graphics().setDepth(7900);
    this.shieldGfx = scene.add.graphics().setDepth(8050);
    this.telegraphGfx = scene.add.graphics().setDepth(7850);
    this.guideLineGfx = scene.add.graphics().setDepth(8120);
    this.purifyHaloGfx = scene.add.graphics().setDepth(7920);
    this.purifyLabel = null;

    // Barra de Chefe 16-bit SNES no topo da tela (HP + 3 Cristais de Escudo)
    this.bossHudBg = scene.add.rectangle(192, 34, 244, 15, PALETTE.DARK_NAVY, 0.88).setScrollFactor(0).setDepth(9600);
    this.bossHudBg.setStrokeStyle(1, PALETTE.BRIGHT_PURPLE, 0.9);
    this.bossHudGfx = scene.add.graphics().setScrollFactor(0).setDepth(9601);
    this.bossHudTxt = UIBuilder.createText(scene, 76, 29, 'PREFEITO CORROMPIDO', {
      color: PALETTE.BRIGHT_GOLD,
      depth: 9602,
    }).setScrollFactor(0);
    this.bossCrystalTxt = UIBuilder.createText(scene, 308, 29, 'CRISTAIS: 3/3', {
      color: PALETTE.BRIGHT_PURPLE,
      originX: 1,
      depth: 9602,
    }).setScrollFactor(0);

    // 3 Cristais de Controle na parede norte da Sala do Prefeito
    this.wallCrystals = [
      { id: 'pc1', x: 58, y: 34, intact: true },
      { id: 'pc2', x: 184, y: 28, intact: true },
      { id: 'pc3', x: 310, y: 34, intact: true },
    ].map((c) => {
      const aura = scene.add.circle(c.x, c.y, 16, PALETTE.BRIGHT_PURPLE, 0.28).setDepth(8140);
      const spr = scene.add.circle(c.x, c.y, 9, PALETTE.BRIGHT_PURPLE, 0.96).setDepth(8150);
      spr.setStrokeStyle(2, PALETTE.WHITE, 0.95);
      const tag = UIBuilder.createText(scene, c.x, c.y - 18, 'v [8]/[E]', {
        color: PALETTE.LIME,
        originX: 0.5,
        depth: 8160,
        scrollFactor: 1,
      });
      scene.tweens.add({
        targets: [aura],
        scale: { from: 0.88, to: 1.4 },
        alpha: { from: 0.2, to: 0.52 },
        duration: 620,
        yoyo: true,
        repeat: -1,
      });
      return { ...c, sprite: spr, aura, tag };
    });
  }

  getIntactCrystalsCount() {
    return this.wallCrystals.filter((c) => c.intact).length;
  }

  getGuideText() {
    const broken = 3 - this.getIntactCrystalsCount();
    if (this.bossState === 'PUPPET_SHIELDED') {
      return `PASSO 1/3: QUEBRE OS 3 CRISTAIS (${broken}/3) — APERTE [E] OU BOLETO [8]+[Z]`;
    }
    if (this.bossState === 'EXPOSED') {
      return 'PASSO 2/3: BARREIRA QUEBRADA! ATAQUE O PREFEITO E DESVIE DOS CÍRCULOS!';
    }
    return 'PASSO 3/3: PREFEITO DE JOELHOS! APERTE [E] OU ALVES [5]+[V] PARA PURIFICAR!';
  }

  refreshBossHud() {
    if (!this.bossHudGfx) return;
    this.bossHudGfx.clear();
    if (!this.alive) return;
    const ratio = this.hp / Math.max(1, this.maxHp);
    const barColor = this.bossState === 'PUPPET_SHIELDED'
      ? PALETTE.BRIGHT_PURPLE
      : this.bossState === 'PURIFIABLE'
        ? PALETTE.BRIGHT_GOLD
        : PALETTE.BRIGHT_RED;
    UIBuilder.drawBar(this.bossHudGfx, 76, 37, 232, 4, ratio, barColor);
    const intact = this.getIntactCrystalsCount();
    if (this.bossState === 'PURIFIABLE') {
      this.bossCrystalTxt.setText('PURIFICAR [E]').setTint(PALETTE.BRIGHT_GOLD);
    } else if (intact > 0) {
      this.bossCrystalTxt.setText(`ESCUDO: ${intact}/3`).setTint(PALETTE.BRIGHT_PURPLE);
    } else {
      this.bossCrystalTxt.setText('EXPOSTO!').setTint(PALETTE.LIME);
    }
  }

  pullCrystal(crystalOrPos, radius = 145) {
    if (!this.alive) return false;
    let pulled = false;
    let best = null;
    let bestDist = radius;
    this.wallCrystals.forEach((c) => {
      if (!c.intact) return;
      const dist = Phaser.Math.Distance.Between(crystalOrPos.x, crystalOrPos.y, c.x, c.y);
      if (dist <= bestDist) {
        bestDist = dist;
        best = c;
      }
    });

    if (best) {
      best.intact = false;
      pulled = true;
      AudioSystem.playExplosion(this.scene);
      const fx = this.scene.add.circle(best.x, best.y, 18, PALETTE.LIME, 0.8).setDepth(8350);
      this.scene.tweens.add({ targets: fx, alpha: 0, scale: 2.1, duration: 280, onComplete: () => fx.destroy() });
      best.sprite?.destroy?.();
      best.aura?.destroy?.();
      best.tag?.destroy?.();
      const broken = 3 - this.getIntactCrystalsCount();
      this.spawnPopup(`CRISTAL ${broken}/3 QUEBRADO!`, PALETTE.LIME);
      this.applyStun(1100, 'FIO ROMPIDO!', PALETTE.LIME);
    }

    if (pulled && this.getIntactCrystalsCount() === 0) {
      this.bossState = 'EXPOSED';
      this.attackState = 'IDLE';
      this.sprite.clearTint();
      this.sprite.setTint(0xe8c4ff);
      this.scene.cameras.main.shake(200, 0.01);
      const burst = this.scene.add.circle(this.sprite.x, this.sprite.y - 10, 30, PALETTE.BRIGHT_PURPLE, 0.65).setDepth(8400);
      this.scene.tweens.add({ targets: burst, scale: 2.2, alpha: 0, duration: 360, onComplete: () => burst.destroy() });
      this.applyStun(2200, 'BARREIRA QUEBRADA!', PALETTE.BRIGHT_GOLD);
      UIBuilder.showToast(this.scene, 'Passo 2/3: Barreira quebrada! Ataque o Prefeito até a aura dourada!', PALETTE.BRIGHT_GOLD, 52);
    }
    this.refreshBossHud();
    return pulled;
  }

  takeDamage(amount, dirX, dirY, knockback = 60, isCrit = false, specialTag = '') {
    if (!this.alive) return 0;

    if (specialTag === 'holy_purify') {
      if (this.getIntactCrystalsCount() === 0 && (this.bossState === 'PURIFIABLE' || this.hp <= this.maxHp * 0.35)) {
        this.purify();
        return amount;
      }
      if (this.getIntactCrystalsCount() > 0) {
        this.spawnPopup('QUEBRE OS 3 CRISTAIS NA PAREDE!', PALETTE.LIME);
      }
    }

    if (this.bossState === 'PURIFIABLE') {
      this.spawnPopup('APERTE [E] OU ALVES [5]+[V]!', PALETTE.BRIGHT_GOLD);
      return 0;
    }

    let mult = 1.0;
    if (this.getIntactCrystalsCount() > 0) {
      mult = 0.20;
      this.spawnPopup('BARREIRA ATIVA! PUXE OS CRISTAIS [E]', PALETTE.BRIGHT_PURPLE);
    }

    const dmg = Math.max(1, Math.round(amount * mult));
    this.hp = Math.max(1, this.hp - dmg);
    AudioSystem.playHit(this.scene);
    this.spawnPopup(isCrit ? `${dmg}!` : `${dmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);
    this.refreshBossHud();

    if (this.getIntactCrystalsCount() === 0 && this.hp <= Math.round(this.maxHp * 0.25)) {
      if (this.bossState !== 'PURIFIABLE') {
        this.bossState = 'PURIFIABLE';
        this.attackState = 'IDLE';
        this.telegraphGfx.clear();
        this.speed = 0;
        this.sprite.body?.setVelocity(0, 0);
        this.sprite.setTint(PALETTE.BRIGHT_GOLD);
        this.scene.cameras.main.flash(220, 255, 230, 120);
        this.purifyLabel = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 46, 'ALVES [5]+[V] OU [E]!', {
          color: PALETTE.BRIGHT_GOLD,
          originX: 0.5,
          depth: 9150,
          scrollFactor: 1,
        });
        UIBuilder.showToast(this.scene, 'Passo 3/3: Prefeito de joelhos! Aperte [E] ou Alves [5]+[V] para purificar!', PALETTE.BRIGHT_GOLD, 52);
        this.refreshBossHud();
      }
    }
    return dmg;
  }

  purify() {
    if (!this.alive) return;
    this.bossState = 'PURIFIED';
    this.alive = false;
    const px = this.sprite?.x ?? 184;
    const py = this.sprite?.y ?? 72;
    this.cleanupVisuals();
    AudioSystem.playUltimate(this.scene);
    this.scene.cameras.main.flash(400, 255, 240, 150);

    // Pilar de luz dourada descendo do teto para purificar o Prefeito
    const beam = this.scene.add.rectangle(px, py - 50, 36, 130, PALETTE.BRIGHT_GOLD, 0.72).setDepth(8510);
    const halo = this.scene.add.circle(px, py - 8, 34, PALETTE.BRIGHT_GOLD, 0.85).setDepth(8500);
    this.scene.tweens.add({ targets: [beam, halo], alpha: 0, scaleX: 2.2, duration: 580, onComplete: () => { beam.destroy(); halo.destroy(); } });
    if (this.sprite?.active) this.sprite.destroy();
  }

  cleanupVisuals() {
    this.puppetGfx?.clear?.();
    this.puppetGfx?.destroy?.();
    this.shieldGfx?.clear?.();
    this.shieldGfx?.destroy?.();
    this.telegraphGfx?.clear?.();
    this.telegraphGfx?.destroy?.();
    this.guideLineGfx?.clear?.();
    this.guideLineGfx?.destroy?.();
    this.purifyHaloGfx?.clear?.();
    this.purifyHaloGfx?.destroy?.();
    this.purifyLabel?.destroy?.();
    this.bossHudBg?.destroy?.();
    this.bossHudGfx?.destroy?.();
    this.bossHudTxt?.destroy?.();
    this.bossCrystalTxt?.destroy?.();
    this.hpBarGfx?.clear?.();
    this.hpBarGfx?.destroy?.();
    this.wallCrystals.forEach((c) => {
      c.sprite?.destroy?.();
      c.aura?.destroy?.();
      c.tag?.destroy?.();
    });
  }

  die() {
    this.purify();
  }

  update(time, player) {
    if (!this.alive || !this.sprite.active) return;
    this.refreshBossHud();

    // 1. Fios roxos com pulsos de energia fluindo dos cristais -> barreira do Prefeito
    this.puppetGfx.clear();
    this.shieldGfx.clear();
    this.guideLineGfx.clear();
    const intactList = this.wallCrystals.filter((c) => c.intact);
    const pulseT = (time % 900) / 900;

    intactList.forEach((c) => {
      this.puppetGfx.lineStyle(3, PALETTE.BRIGHT_PURPLE, 0.45);
      this.puppetGfx.lineBetween(c.x, c.y, this.sprite.x, this.sprite.y - 14);
      this.puppetGfx.lineStyle(1.5, 0xf2c6ff, 0.92);
      this.puppetGfx.lineBetween(c.x, c.y, this.sprite.x, this.sprite.y - 14);
      // Esfera de energia viajando do cristal até o escudo do chefe (feedback diegético!)
      const ex = Phaser.Math.Linear(c.x, this.sprite.x, pulseT);
      const ey = Phaser.Math.Linear(c.y, this.sprite.y - 14, pulseT);
      this.puppetGfx.fillStyle(0xffffff, 0.95);
      this.puppetGfx.fillCircle(ex, ey, 3);
    });

    if (intactList.length > 0) {
      // Barreira roxa visível ao redor do Prefeito enquanto os cristais estão intactos
      const sr = 24 + Math.sin(time / 180) * 2;
      this.shieldGfx.fillStyle(PALETTE.BRIGHT_PURPLE, 0.22);
      this.shieldGfx.fillCircle(this.sprite.x, this.sprite.y - 10, sr);
      this.shieldGfx.lineStyle(2, 0xe0aaff, 0.9);
      this.shieldGfx.strokeCircle(this.sprite.x, this.sprite.y - 10, sr);

      // Linha-guia verde-limão apontando o cristal mais próximo ao alcance de puxão!
      const nearest = intactList.sort(
        (a, b) => Phaser.Math.Distance.Between(player.sprite.x, player.sprite.y, a.x, a.y) - Phaser.Math.Distance.Between(player.sprite.x, player.sprite.y, b.x, b.y)
      )[0];
      const dNear = Phaser.Math.Distance.Between(player.sprite.x, player.sprite.y, nearest.x, nearest.y);
      if (dNear <= 145) {
        this.guideLineGfx.lineStyle(1.5, PALETTE.LIME, 0.75);
        this.guideLineGfx.lineBetween(player.sprite.x, player.sprite.y - 10, nearest.x, nearest.y);
        this.guideLineGfx.strokeCircle(nearest.x, nearest.y, 14 + Math.sin(time / 120) * 2);
      }
    }

    // 2. Estado PURIFIABLE: de joelhos, feixe de luz dourada descendo, zero ataques!
    this.purifyHaloGfx.clear();
    if (this.bossState === 'PURIFIABLE') {
      this.telegraphGfx.clear();
      this.sprite.body?.setVelocity(0, 0);
      this.refreshBar();
      const pulseR = 28 + Math.sin(time / 150) * 5;
      // Feixe suave vindo de cima
      this.purifyHaloGfx.fillStyle(PALETTE.BRIGHT_GOLD, 0.14);
      this.purifyHaloGfx.fillRect(this.sprite.x - 16, 0, 32, this.sprite.y);
      this.purifyHaloGfx.lineStyle(2.5, PALETTE.BRIGHT_GOLD, 0.95);
      this.purifyHaloGfx.strokeCircle(this.sprite.x, this.sprite.y - 8, pulseR);
      this.purifyHaloGfx.fillStyle(PALETTE.BRIGHT_GOLD, 0.22);
      this.purifyHaloGfx.fillCircle(this.sprite.x, this.sprite.y - 8, pulseR);
      if (this.purifyLabel) {
        this.purifyLabel.setPosition(this.sprite.x, this.sprite.y - 46 + Math.sin(time / 180) * 3);
      }
      return;
    }

    if (time < this.stunnedUntil) {
      this.telegraphGfx.clear();
      this.attackState = 'IDLE';
      this.sprite.body?.setVelocity(0, 0);
      this.refreshBar();
      return;
    }

    // 3. Padrões de ataque telegrafados (claros para esquivar ou dar Parry!)
    this.telegraphGfx.clear();
    if (this.attackState === 'CHARGE_ORBS') {
      this.sprite.body?.setVelocity(0, 0);
      const prog = 1 - Math.max(0, (this.attackUntil - time) / 550);
      this.telegraphGfx.lineStyle(2, PALETTE.BRIGHT_PURPLE, 0.9);
      this.telegraphGfx.strokeCircle(this.sprite.x, this.sprite.y - 8, 12 + prog * 18);
      if (time >= this.attackUntil) {
        this.attackState = 'IDLE';
        this.nextPatternAt = time + 2300;
        // Dispara 3 orbes lentos (fáceis de refletir com Boleto [8]+[V] ou Dz [1]+[V]!)
        this.shootPlasma(player, 128, 12, PALETTE.BRIGHT_PURPLE, 0);
        this.shootPlasma(player, 122, 11, PALETTE.BRIGHT_PURPLE, 0.36);
        this.shootPlasma(player, 122, 11, PALETTE.BRIGHT_PURPLE, -0.36);
      }
      this.refreshBar();
      return;
    }

    if (this.attackState === 'CHARGE_SLAM') {
      this.sprite.body?.setVelocity(0, 0);
      const prog = 1 - Math.max(0, (this.attackUntil - time) / 750);
      this.telegraphGfx.fillStyle(PALETTE.BRIGHT_RED, 0.16 + prog * 0.22);
      this.telegraphGfx.fillCircle(this.slamPos.x, this.slamPos.y, 38 * prog);
      this.telegraphGfx.lineStyle(2, PALETTE.BRIGHT_RED, 0.95);
      this.telegraphGfx.strokeCircle(this.slamPos.x, this.slamPos.y, 38);
      if (time >= this.attackUntil) {
        this.attackState = 'IDLE';
        this.nextPatternAt = time + 2500;
        AudioSystem.playExplosion(this.scene);
        const boom = this.scene.add.circle(this.slamPos.x, this.slamPos.y, 38, PALETTE.BRIGHT_PURPLE, 0.6).setDepth(8300);
        this.scene.tweens.add({ targets: boom, alpha: 0, scale: 1.25, duration: 260, onComplete: () => boom.destroy() });
        if (Phaser.Math.Distance.Between(player.sprite.x, player.sprite.y, this.slamPos.x, this.slamPos.y) <= 40) {
          player.takeDamage(16);
        }
      }
      this.refreshBar();
      return;
    }

    super.update(time, player);
    if (!this.alive) return;

    if (time >= this.nextPatternAt) {
      if (this.bossState === 'EXPOSED' && Math.random() < 0.5) {
        this.attackState = 'CHARGE_SLAM';
        this.attackUntil = time + 750;
        this.slamPos = { x: player.sprite.x, y: player.sprite.y };
        this.spawnPopup('DESVIE! [C]', PALETTE.BRIGHT_RED);
      } else {
        this.attackState = 'CHARGE_ORBS';
        this.attackUntil = time + 550;
        this.spawnPopup('ORBES! [V] PARRY', PALETTE.CYAN);
      }
    }
  }
}

/**
 * BossAI_GeneralVex: Máquina de Estados de 3 Fases do Chefe Final do Episódio 2.
 * - Fase 1 (100%–65% HP): Investidas rápidas com duas espadas de plasma (vulnerável a Parry [V]).
 * - Fase 2 (65%–30% HP): Invoca Criaturas_Fendas (vulneráveis ao chicote elétrico de Marya [4]).
 * - Fase 3 (30%–0% HP): Tornado de plasma central; finalizado com a Ultimate Coletiva [R].
 */
export class BossAI_GeneralVex extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_guardiao', {
      maxHp: 340, damage: 20, speed: 74, size: 48, tint: 0xffd044, isBoss: true, name: 'General Vex',
    });
    this.phase = 1;
    this.aiState = 'CHASE'; // CHASE | WINDUP | DASH | TORNADO | FINISHER_READY
    this.aiUntil = 0;
    this.dashVx = 0;
    this.dashVy = 0;
    this.nextActionAt = 0;
    this.tornadoAngle = 0;
    this.tornadoGfx = scene.add.graphics().setDepth(7950);
    this.finisherPrompted = false;
  }

  onParried() {
    if (!this.alive) return;
    this.aiState = 'CHASE';
    this.applyStun(2400, 'PARRY! ATORDOADO!', PALETTE.CYAN);
    this.scene.cameras.main.shake(120, 0.01);
  }

  takeDamage(amount, dirX, dirY, knockback = 50, isCrit = false, specialTag = '') {
    if (!this.alive) return 0;

    // Finalização cinematográfica com a Ultimate Coletiva [R]
    if (this.aiState === 'FINISHER_READY') {
      if (specialTag === 'ultimate') {
        this.hp = 0;
        this.die();
        return amount;
      }
      this.spawnPopup('FINALIZE COM ULTIMATE [R]!', PALETTE.BRIGHT_GOLD);
      return 0;
    }

    const dealt = super.takeDamage(amount, dirX, dirY, knockback, isCrit, specialTag);
    if (!this.alive) return dealt;

    // Garante transição limpa entre as 3 fases sem pular etapas
    if (this.phase === 1 && this.hp < Math.round(this.maxHp * 0.60)) {
      this.hp = Math.round(this.maxHp * 0.62);
    } else if (this.phase === 2 && this.hp < Math.round(this.maxHp * 0.26)) {
      this.hp = Math.round(this.maxHp * 0.28);
    }

    // Na Fase 3, ao chegar perto de 12% HP, trava em estado de finalização por Ultimate [R]
    if (this.phase === 3 && this.hp <= Math.max(18, Math.round(this.maxHp * 0.12)) && specialTag !== 'ultimate') {
      this.hp = Math.max(10, this.hp);
      this.aiState = 'FINISHER_READY';
      this.sprite.body?.setVelocity(0, 0);
      this.tornadoGfx.clear();
      if (!this.finisherPrompted) {
        this.finisherPrompted = true;
        this.scene.onVexReadyForUltimate?.();
      }
    }
    return dealt;
  }

  update(time, player) {
    if (!this.alive || !this.sprite.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();

    const ratio = this.hp / Math.max(1, this.maxHp);
    if (ratio <= 0.65 && this.phase === 1) {
      this.phase = 2;
      this.aiState = 'CHASE';
      this.spawnPopup('FASE 2: CRIATURAS DAS FENDAS!', PALETTE.BRIGHT_PURPLE);
      this.scene.spawnVexMinions?.();
    } else if (ratio <= 0.30 && this.phase === 2) {
      this.phase = 3;
      this.aiState = 'TORNADO';
      this.speed = 86;
      this.spawnPopup('FASE 3: TORNADO DE PLASMA!', PALETTE.BRIGHT_RED);
    }

    if (this.aiState === 'FINISHER_READY') {
      this.sprite.body?.setVelocity(0, 0);
      this.sprite.setTint(Math.floor(time / 140) % 2 === 0 ? PALETTE.BRIGHT_GOLD : 0xffffff);
      return;
    }

    if (time < this.stunnedUntil) {
      this.sprite.body?.setVelocity(0, 0);
      this.tornadoGfx.clear();
      return;
    } else if (this.state === 'stunned') {
      this.state = 'chase';
      this.sprite.setTint(this.baseTint);
    }

    // Fase 1 & 2: Investidas rápidas com duas espadas de plasma (vulneráveis a Parry!)
    if (this.aiState === 'WINDUP') {
      this.sprite.body?.setVelocity(0, 0);
      this.sprite.setTint(Math.floor(time / 70) % 2 === 0 ? 0xffffff : PALETTE.BRIGHT_RED);
      if (time >= this.aiUntil) {
        this.aiState = 'DASH';
        this.aiUntil = time + 420;
        const dx = player.sprite.x - this.sprite.x;
        const dy = player.sprite.y - this.sprite.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        this.dashVx = (dx / len) * 230;
        this.dashVy = (dy / len) * 230;
        AudioSystem.playSlash(this.scene);
      }
      return;
    }

    if (this.aiState === 'DASH') {
      this.sprite.body?.setVelocity(this.dashVx, this.dashVy);
      const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
      if (dist <= 24 && time >= this.nextAttackAt) {
        this.nextAttackAt = time + 650;
        const parried = player.takeDamage(this.damage + 4, { attacker: this, isMelee: true, parryable: true });
        if (parried === 'parried') {
          this.onParried();
          return;
        }
      }
      if (time >= this.aiUntil) {
        this.aiState = 'CHASE';
        this.sprite.setTint(this.baseTint);
        this.nextActionAt = time + 1900;
      }
      return;
    }

    // Fase 3: Tornado de Plasma central
    if (this.phase === 3) {
      const cx = 184;
      const cy = 104;
      const dCenter = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, cx, cy);
      if (dCenter > 14) {
        const ang = Math.atan2(cy - this.sprite.y, cx - this.sprite.x);
        this.sprite.body?.setVelocity(Math.cos(ang) * 95, Math.sin(ang) * 95);
      } else {
        this.sprite.body?.setVelocity(0, 0);
      }
      this.tornadoAngle += 0.22;
      this.tornadoGfx.clear();
      this.tornadoGfx.lineStyle(2, PALETTE.CYAN, 0.75);
      this.tornadoGfx.strokeCircle(this.sprite.x, this.sprite.y - 6, 26 + Math.sin(this.tornadoAngle) * 6);
      this.tornadoGfx.lineStyle(2, PALETTE.BRIGHT_RED, 0.55);
      this.tornadoGfx.strokeCircle(this.sprite.x, this.sprite.y - 6, 38 + Math.cos(this.tornadoAngle) * 6);

      if (time >= this.nextActionAt) {
        this.nextActionAt = time + 1050;
        this.shootPlasma(player, 145, 14, PALETTE.CYAN, 0);
        this.shootPlasma(player, 130, 12, PALETTE.BRIGHT_RED, 0.45);
        this.shootPlasma(player, 130, 12, PALETTE.BRIGHT_RED, -0.45);
      }
      return;
    }

    // Movimento padrão + gatilho de investida
    super.update(time, player);
    if (!this.alive) return;

    if (time >= this.nextActionAt) {
      if (this.phase === 1 || Math.random() < 0.65) {
        this.aiState = 'WINDUP';
        this.aiUntil = time + 480;
        this.spawnPopup('INVESTIDA! [V] PARRY', PALETTE.CYAN);
      } else {
        this.nextActionAt = time + 1800;
        this.shootPlasma(player, 155, 15, PALETTE.BRIGHT_PURPLE);
      }
    }
  }

  die() {
    this.tornadoGfx?.clear?.();
    this.tornadoGfx?.destroy?.();
    super.die();
  }
}

// =============================================================================
// CHEFE FINAL DO EPISÓDIO 2 (CENA 10): MEDEIROS — TIRANO DA FORJA (3 FASES)
// - Fase 1 (100% -> 65%): Invoca Bots de Elite e dispara ondas refletíveis pela
//   Barreira Jurídica de Andrey [6]+[V].
// - Fase 2 (65% -> 30%): Sobrecarga da Forja (armadura energética) -> exige
//   Pacto Demoníaco + Canhão de Sucata de Mv (STATE_MV_AMMO: 2 -> 1) via [R] ou [7]+[V]!
// - Fase 3 (30% -> 0%): Fúria da Forja — espirais de 5 tiros + meteoros de plasma!
// =============================================================================
export class Boss_Medeiros_Forja extends Ep2BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'boss_medeiros', {
      name: 'Medeiros — Tirano da Forja',
      maxHp: opts.maxHp ?? 2400,
      damage: 29,
      speed: 78,
      size: 48,
      tint: 0xffffff,
      scale: 1.28,
      isBoss: true,
    });
    this.phase = opts.startPhase === 3 ? 3 : opts.startPhase === 2 ? 2 : 1;
    if (this.phase === 2) {
      this.hp = Math.round(this.maxHp * 0.65);
    } else if (this.phase === 3) {
      this.hp = Math.round(this.maxHp * 0.30);
      this.speed = 88;
    }
    this.isMedeirosForja = true;
    this.phase2Triggered = this.phase >= 2;
    this.phase3Triggered = this.phase >= 3;
    this.armorShielded = this.phase === 2;
    this.nextActionAt = scene.time.now + 1200;
    this.nextMeteorAt = scene.time.now + 2400;
    this.spiralAngle = 0;
    this.auraGfx = scene.add.graphics().setDepth(8040);

    // Barra de Chefe Final 16-bit no topo da tela (HP + Fase atual)
    const cx = Math.round((scene.scale?.width || 426) / 2);
    this.bossHudBg = scene.add.rectangle(cx, 35, 268, 17, PALETTE.DARK_NAVY, 0.90).setScrollFactor(0).setDepth(9600);
    this.bossHudBg.setStrokeStyle(1, PALETTE.NEON_VIOLET, 0.95);
    this.bossHudGfx = scene.add.graphics().setScrollFactor(0).setDepth(9601);
    this.bossHudTxt = UIBuilder.createText(scene, cx - 128, 28, 'MEDEIROS — TIRANO DA FORJA', {
      color: PALETTE.BRIGHT_GOLD,
      depth: 9602,
    }).setScrollFactor(0);
    this.bossPhaseTxt = UIBuilder.createText(scene, cx + 128, 28, `${this.hp}/${this.maxHp}`, {
      color: PALETTE.CYAN,
      originX: 1,
      depth: 9602,
    }).setScrollFactor(0);
    this._bossHudCx = cx;
    this.refreshBossHud();
  }

  refreshBossHud() {
    if (!this.bossHudGfx) return;
    this.bossHudGfx.clear();
    if (!this.alive) return;
    const ratio = this.hp / Math.max(1, this.maxHp);
    const barColor = this.armorShielded
      ? PALETTE.NEON_VIOLET
      : this.phase === 3
        ? PALETTE.BRIGHT_RED
        : PALETTE.ORANGE;
    UIBuilder.drawBar(this.bossHudGfx, this._bossHudCx - 128, 38, 256, 4, ratio, barColor);
    const phaseLabel = this.armorShielded
      ? `SOBRECARGA • ${this.hp}`
      : `F${this.phase}/3 • ${this.hp}/${this.maxHp}`;
    this.bossPhaseTxt?.setText(phaseLabel).setTint(
      this.armorShielded ? PALETTE.NEON_VIOLET : this.phase === 3 ? PALETTE.BRIGHT_RED : PALETTE.CYAN
    );
  }

  breakForgeArmor() {
    if (!this.armorShielded) return;
    this.armorShielded = false;
    this.applyStun(2400, 'ARMADURA ROMPIDA!', PALETTE.NEON_VIOLET);
    this.hp = Math.max(Math.round(this.maxHp * 0.34), this.hp - Math.round(this.maxHp * 0.14));
    this.refreshBar();
    this.refreshBossHud();
  }

  spawnForgeMeteor(player) {
    if (!this.alive || !player?.sprite?.active) return;
    const tx = Phaser.Math.Clamp(player.sprite.x + Phaser.Math.Between(-18, 18), 32, 348);
    const ty = Phaser.Math.Clamp(player.sprite.y + Phaser.Math.Between(-14, 14), 32, 136);
    const ring = this.scene.add.circle(tx, ty, 28, PALETTE.BRIGHT_RED, 0.22).setDepth(7880);
    ring.setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95);
    this.scene.tweens.add({
      targets: ring,
      scale: { from: 0.45, to: 1.05 },
      alpha: { from: 0.25, to: 0.65 },
      duration: 720,
      onComplete: () => {
        ring.destroy();
        if (!this.alive || !this.scene?.player?.sprite?.active) return;
        AudioSystem.playExplosion(this.scene);
        const boom = this.scene.add.circle(tx, ty, 30, PALETTE.ORANGE, 0.78).setDepth(8310);
        boom.setStrokeStyle(2, PALETTE.WHITE, 1);
        this.scene.tweens.add({
          targets: boom,
          alpha: 0,
          scale: 1.35,
          duration: 240,
          onComplete: () => boom.destroy(),
        });
        const dist = Phaser.Math.Distance.Between(this.scene.player.sprite.x, this.scene.player.sprite.y, tx, ty);
        if (dist <= 32) {
          this.scene.player.takeDamage(26, { attacker: this });
        }
      },
    });
  }

  takeDamage(amount, dirX = 0, dirY = 0, kb = 45, isHeavy = false, tag = 'normal') {
    if (!this.alive) return 0;
    // Na Fase 2 com armadura de sobrecarga ativa, dano comum é reduzido até Mv romper com Pacto + Canhão!
    if (this.armorShielded && tag !== 'mv_pact' && tag !== 'ultimate') {
      const chip = Math.max(2, Math.round(amount * 0.2));
      this.hp = Math.max(Math.round(this.maxHp * 0.35), this.hp - chip);
      AudioSystem.playParry(this.scene);
      this.spawnPopup('ARMADURA! USE [R] MV', PALETTE.NEON_VIOLET);
      this.refreshBar();
      this.refreshBossHud();
      return chip;
    }
    if (this.armorShielded && (tag === 'mv_pact' || tag === 'ultimate')) {
      this.scene.onMedeirosArmorBreakAttempt?.(this);
      return 0;
    }
    const dealt = super.takeDamage(amount, dirX, dirY, kb, isHeavy, tag);
    if (!this.alive) return dealt;
    // Evita pular transições de fase em um único golpe massivo
    if (this.phase === 1 && !this.phase2Triggered && this.hp < Math.round(this.maxHp * 0.62)) {
      this.hp = Math.round(this.maxHp * 0.64);
      this.refreshBar();
    } else if (this.phase === 2 && !this.phase3Triggered && !this.armorShielded && this.hp < Math.round(this.maxHp * 0.27)) {
      this.hp = Math.round(this.maxHp * 0.29);
      this.refreshBar();
    }
    this.refreshBossHud();
    return dealt;
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    this.refreshBossHud();

    // Aura da Forja (Fase 2 blindada / Fase 3 Fúria)
    this.auraGfx.clear();
    if (this.armorShielded) {
      // Regenera energia da equipe gradualmente durante a sobrecarga para evitar qualquer softlock no [R]
      if (this.scene?.party && this.scene.party.teamEnergy < 100) {
        this.scene.party.addEnergy(0.18);
      }
      const pulse = 24 + Math.sin(time / 140) * 4;
      this.auraGfx.lineStyle(2, PALETTE.CYAN, 0.9);
      this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 8, pulse);
      this.auraGfx.lineStyle(1.5, PALETTE.NEON_VIOLET, 0.7);
      this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 8, pulse + 6);
    } else if (this.phase === 3) {
      const pulse = 26 + Math.sin(time / 95) * 5;
      this.auraGfx.lineStyle(2.5, PALETTE.BRIGHT_RED, 0.85);
      this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 8, pulse);
      this.auraGfx.lineStyle(1.5, PALETTE.ORANGE, 0.75);
      this.auraGfx.strokeCircle(this.sprite.x, this.sprite.y - 8, pulse + 7);
    }

    // Transição Fase 1 (100% -> 65%) para Fase 2 (65% -> 30%): Sobrecarga da Forja!
    if (this.phase === 1 && !this.phase2Triggered && this.hp <= this.maxHp * 0.65) {
      this.phase = 2;
      this.phase2Triggered = true;
      this.armorShielded = true;
      this.speed = 78;
      this.scene.onMedeirosPhase2Overload?.(this);
      return;
    }

    // Transição Fase 2 -> Fase 3 (30% -> 0%): Fúria da Forja!
    if (this.phase === 2 && !this.armorShielded && !this.phase3Triggered && this.hp <= this.maxHp * 0.30) {
      this.phase = 3;
      this.phase3Triggered = true;
      this.speed = 88;
      this.nextMeteorAt = time + 1100;
      this.scene.onMedeirosPhase3Enrage?.(this);
      return;
    }

    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;

    if (this.phase === 3) {
      if (time >= this.nextActionAt) {
        this.nextActionAt = time + 1150;
        this.spiralAngle += 0.22;
        [-0.56, -0.28, 0, 0.28, 0.56].forEach((offset, idx) => {
          this.shootPlasma(
            player,
            152,
            16,
            idx % 2 === 0 ? PALETTE.BRIGHT_RED : PALETTE.NEON_VIOLET,
            offset + Math.sin(this.spiralAngle) * 0.12
          );
        });
      }
      if (time >= this.nextMeteorAt) {
        this.nextMeteorAt = time + 1850;
        this.spawnForgeMeteor(player);
        this.spawnForgeMeteor(player);
      }
    } else if (time >= this.nextActionAt) {
      this.nextActionAt = time + (this.phase === 2 ? 1050 : 1300);
      this.shootPlasma(player, 162, 19, PALETTE.CYAN, 0);
      this.shootPlasma(player, 152, 18, PALETTE.NEON_VIOLET, 0.30);
      this.shootPlasma(player, 152, 18, PALETTE.NEON_VIOLET, -0.30);
    }
  }

  cleanupVisuals() {
    this.auraGfx?.clear?.();
    this.auraGfx?.destroy?.();
    this.bossHudBg?.destroy?.();
    this.bossHudGfx?.clear?.();
    this.bossHudGfx?.destroy?.();
    this.bossHudTxt?.destroy?.();
    this.bossPhaseTxt?.destroy?.();
  }

  die() {
    this.cleanupVisuals();
    super.die();
  }
}

// Aliases de compatibilidade
export const BotBatedorEnemy = Bot_Medeiros_Batedor;
export const BotAtiradorEnemy = Bot_Medeiros_Atirador;
export const BotBlindadoEnemy = Bot_Medeiros_Blindado;
export const RastejadorEstaticaEnemy = Rastejador_Estatica;
export const PrefeitoCorrompidoBoss = MiniBoss_Prefeito;
export const GeneralVexBoss = BossAI_GeneralVex;
