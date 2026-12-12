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
    this.sprite.setOrigin(0.5, 0.85);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.setSize(Math.round(size * 0.52), Math.round(size * 0.4));
    this.sprite.body.setOffset(Math.round(size * 0.24), Math.round(size * 0.5));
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
    this.sprite.setDepth(this.sprite.y);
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
      maxHp: 46, damage: 11, speed: 68, tint: 0xff6b6b, name: 'Bot Batedor',
    });
  }
}

export class Bot_Medeiros_Atirador extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_fragmento', {
      maxHp: 42, damage: 12, speed: 44, tint: 0xffaa44, name: 'Bot Atirador',
    });
    this.nextShotAt = 0;
  }

  update(time, player) {
    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;
    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1900;
      this.shootPlasma(player, 138, this.damage, PALETTE.BRIGHT_RED);
    }
  }
}

export class Bot_Medeiros_Blindado extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_rascunho', {
      maxHp: 88, damage: 15, speed: 40, tint: 0x88aadd, scale: 1.15, armored: true, name: 'Bot Blindado',
    });
  }
}

export class Rastejador_Estatica extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_espectro', {
      maxHp: 42, damage: 10, speed: 74, tint: 0x88ccff, name: 'Rastejador de Estática',
    });
  }
}

export class Criaturas_Fendas extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'enemy_espectro', {
      maxHp: 56, damage: 13, speed: 78, tint: 0xd066ff, electricVulnerable: true, name: 'Criatura das Fendas',
    });
  }
}

export class TransmissorFugaTarget extends Ep2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'props_objects', {
      maxHp: 58, damage: 0, speed: 0, tint: 0xff3355, scale: 1.4, name: 'Transmissor',
    });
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
      maxHp: 165, damage: 13, speed: 46, size: 48, tint: 0xc066ff, isBoss: true, name: 'Prefeito Corrompido',
    });
    this.bossState = 'PUPPET_SHIELDED'; // PUPPET_SHIELDED -> EXPOSED -> PURIFIABLE -> PURIFIED
    this.nextWaveAt = 0;
    this.puppetGfx = scene.add.graphics().setDepth(7900);
    this.purifyHaloGfx = scene.add.graphics().setDepth(7920);
    this.purifyLabel = null;

    // 3 Cristais de Controle na parede norte da Sala do Prefeito com indicador visual [8]
    this.wallCrystals = [
      { id: 'pc1', x: 58, y: 34, intact: true },
      { id: 'pc2', x: 184, y: 28, intact: true },
      { id: 'pc3', x: 310, y: 34, intact: true },
    ].map((c) => {
      const aura = scene.add.circle(c.x, c.y, 15, PALETTE.BRIGHT_PURPLE, 0.24).setDepth(8140);
      const spr = scene.add.circle(c.x, c.y, 9, PALETTE.BRIGHT_PURPLE, 0.95).setDepth(8150);
      spr.setStrokeStyle(2, PALETTE.WHITE, 0.95);
      const tag = UIBuilder.createText(scene, c.x, c.y - 18, 'v [8]', {
        color: PALETTE.LIME,
        originX: 0.5,
        depth: 8160,
        scrollFactor: 1,
      });
      scene.tweens.add({
        targets: [aura],
        scale: { from: 0.9, to: 1.35 },
        alpha: { from: 0.18, to: 0.45 },
        duration: 650,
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
      return `PASSO 1/3: PUXE OS CRISTAIS (${broken}/3) — BOLETO [8]+[Z] OU [E]`;
    }
    if (this.bossState === 'EXPOSED') {
      return 'PASSO 2/3: FIOS ROMPIDOS! ENFRAQUEÇA O PREFEITO!';
    }
    return 'PASSO 3/3: PURIFIQUE! USE ALVES [5]+[V] (GOLPE DA GRAÇA) OU [E]!';
  }

  /**
   * Chamado quando Boleto [8] ataca ou interage perto de um cristal da parede.
   */
  pullCrystal(crystalOrPos, radius = 120) {
    if (!this.alive) return false;
    let pulled = false;
    // Puxa o cristal intacto mais próximo dentro do raio (um por puxão para feedback claro)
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
      const fx = this.scene.add.circle(best.x, best.y, 16, PALETTE.LIME, 0.78).setDepth(8350);
      this.scene.tweens.add({ targets: fx, alpha: 0, scale: 2.0, duration: 280, onComplete: () => fx.destroy() });
      best.sprite?.destroy?.();
      best.aura?.destroy?.();
      best.tag?.destroy?.();
      const broken = 3 - this.getIntactCrystalsCount();
      this.spawnPopup(`CRISTAL ${broken}/3 QUEBRADO!`, PALETTE.LIME);
      this.applyStun(900, 'FIO ROMPIDO!', PALETTE.LIME);
    }

    if (pulled && this.getIntactCrystalsCount() === 0) {
      this.bossState = 'EXPOSED';
      this.sprite.clearTint();
      this.sprite.setTint(0xe0b0ff);
      this.applyStun(2200, 'TODOS OS FIOS ROMPIDOS!', PALETTE.BRIGHT_GOLD);
      UIBuilder.showToast(this.scene, 'Passo 2/3: Fios rompidos! Enfraqueça o Prefeito agora!', PALETTE.BRIGHT_GOLD, 48);
    }
    return pulled;
  }

  takeDamage(amount, dirX, dirY, knockback = 60, isCrit = false, specialTag = '') {
    if (!this.alive) return 0;

    // Se Alves usar dano sagrado quando estiver EXPOSED (<=50% HP) ou PURIFIABLE -> purifica!
    if (specialTag === 'holy_purify') {
      if (this.getIntactCrystalsCount() === 0 && (this.bossState === 'PURIFIABLE' || this.hp <= this.maxHp * 0.5)) {
        this.purify();
        return amount;
      }
      if (this.getIntactCrystalsCount() > 0) {
        this.spawnPopup('PASSO 1: PUXE OS 3 CRISTAIS COM BOLETO [8]!', PALETTE.LIME);
      }
    }

    if (this.bossState === 'PURIFIABLE') {
      this.spawnPopup('USE ALVES [5]+[V] OU [E] P/ PURIFICAR!', PALETTE.BRIGHT_GOLD);
      return 0;
    }

    let mult = 1.0;
    if (this.getIntactCrystalsCount() > 0) {
      mult = 0.25;
      this.spawnPopup('ESCUDO DOS FIOS! USE BOLETO [8]!', PALETTE.BRIGHT_PURPLE);
    }

    const dmg = Math.max(1, Math.round(amount * mult));
    this.hp = Math.max(1, this.hp - dmg); // Nunca morre: precisa ser purificado!
    AudioSystem.playHit(this.scene);
    this.spawnPopup(`${dmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);

    if (this.getIntactCrystalsCount() === 0 && this.hp <= Math.round(this.maxHp * 0.38)) {
      if (this.bossState !== 'PURIFIABLE') {
        this.bossState = 'PURIFIABLE';
        this.speed = 0;
        this.sprite.body?.setVelocity(0, 0);
        this.sprite.setTint(PALETTE.BRIGHT_GOLD);
        this.purifyLabel = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 44, 'ALVES [5]+[V] PURIFICAR!', {
          color: PALETTE.BRIGHT_GOLD,
          originX: 0.5,
          depth: 9150,
          scrollFactor: 1,
        });
        UIBuilder.showToast(this.scene, 'Passo 3/3: Troque para Alves [5] e aperte [V] (ou [E]) para purificar!', PALETTE.BRIGHT_GOLD, 48);
      }
    }
    return dmg;
  }

  purify() {
    if (!this.alive) return;
    this.bossState = 'PURIFIED';
    this.alive = false;
    this.cleanupVisuals();
    AudioSystem.playUltimate(this.scene);
    this.scene.cameras.main.flash(360, 255, 235, 130);
    if (this.sprite?.active) {
      const halo = this.scene.add.circle(this.sprite.x, this.sprite.y - 8, 32, PALETTE.BRIGHT_GOLD, 0.8).setDepth(8500);
      this.scene.tweens.add({ targets: halo, alpha: 0, scale: 2.5, duration: 520, onComplete: () => halo.destroy() });
      this.sprite.destroy();
    }
  }

  cleanupVisuals() {
    this.puppetGfx?.clear?.();
    this.puppetGfx?.destroy?.();
    this.purifyHaloGfx?.clear?.();
    this.purifyHaloGfx?.destroy?.();
    this.purifyLabel?.destroy?.();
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

    // Desenha os fios roxos pulsantes ligando os cristais intactos ao Prefeito
    this.puppetGfx.clear();
    this.wallCrystals.forEach((c) => {
      if (!c.intact) return;
      this.puppetGfx.lineStyle(3, PALETTE.BRIGHT_PURPLE, 0.45);
      this.puppetGfx.lineBetween(c.x, c.y, this.sprite.x, this.sprite.y - 16);
      this.puppetGfx.lineStyle(1.5, 0xf0c0ff, 0.95);
      this.puppetGfx.lineBetween(c.x, c.y, this.sprite.x, this.sprite.y - 16);
    });

    // Se estiver pronto para purificação, para de atacar e exibe aura dourada pulsante!
    this.purifyHaloGfx.clear();
    if (this.bossState === 'PURIFIABLE') {
      this.sprite.body?.setVelocity(0, 0);
      this.refreshBar();
      const pulseR = 26 + Math.sin(time / 160) * 5;
      this.purifyHaloGfx.lineStyle(2.5, PALETTE.BRIGHT_GOLD, 0.95);
      this.purifyHaloGfx.strokeCircle(this.sprite.x, this.sprite.y - 8, pulseR);
      this.purifyHaloGfx.fillStyle(PALETTE.BRIGHT_GOLD, 0.18);
      this.purifyHaloGfx.fillCircle(this.sprite.x, this.sprite.y - 8, pulseR);
      if (this.purifyLabel) {
        this.purifyLabel.setPosition(this.sprite.x, this.sprite.y - 44 + Math.sin(time / 200) * 3);
      }
      return;
    }

    super.update(time, player);
    if (!this.alive || time < this.stunnedUntil) return;

    if (time >= this.nextWaveAt) {
      this.nextWaveAt = time + 2300;
      this.shootPlasma(player, 138, 12, PALETTE.BRIGHT_PURPLE);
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
    this.sprite.setDepth(this.sprite.y);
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

// Aliases de compatibilidade
export const BotBatedorEnemy = Bot_Medeiros_Batedor;
export const BotAtiradorEnemy = Bot_Medeiros_Atirador;
export const BotBlindadoEnemy = Bot_Medeiros_Blindado;
export const RastejadorEstaticaEnemy = Rastejador_Estatica;
export const PrefeitoCorrompidoBoss = MiniBoss_Prefeito;
export const GeneralVexBoss = BossAI_GeneralVex;
