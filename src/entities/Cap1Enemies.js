/**
 * Inimigos, Chefe (O Fragmento em 3 fases), Jaula de Estática e Aliados IA do Capítulo 1:
 * - EcoTintaEnemy (comum rápido + variantes Espadachim / Escudeira)
 * - RascunhoInstavelEnemy (explosivo; empurrar com Golpe Pesado X)
 * - SentinelaEstaticaEnemy (longo alcance; projétil rebatível com Escudo V)
 * - FragmentoBoss (Escaramuça Ato I + Chefe 3 Fases Ato IV)
 * - AlliedFighter (Vitor, Marcos e Felipe lutando ao lado de Lima)
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';

export class BaseEnemy {
  constructor(scene, x, y, sheetKey, animPrefix, opts = {}) {
    this.scene = scene;
    this.animPrefix = animPrefix;
    const diff = SaveSystem.getDifficultyMultipliers();
    this.maxHp = Math.max(10, Math.round((opts.maxHp ?? 45) * diff.enemyHp));
    this.hp = this.maxHp;
    this.damage = opts.damage === 0 ? 0 : Math.max(1, Math.round((opts.damage ?? 12) * diff.enemyDmg));
    this.speed = opts.speed ?? 52;
    this.alive = true;
    this.guarded = Boolean(opts.guarded);
    this.protectedBy = opts.protectedBy || null;
    this.weaknessHint = opts.weaknessHint || '';
    this.isFinalBoss = Boolean(opts.isFinalBoss);

    this.state = 'chase';
    this.stateUntil = 0;

    const frameSize = opts.size || 32;
    this.sprite = scene.physics.add.sprite(x, y, sheetKey, 0);
    this.sprite.setOrigin(0.5, 0.85);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.setSize(Math.round(frameSize * 0.52), Math.round(frameSize * 0.4));
    this.sprite.body.setOffset(Math.round(frameSize * 0.24), Math.round(frameSize * 0.5));
    if (opts.tint) this.sprite.setTint(opts.tint);
    if (opts.scale) this.sprite.setScale(opts.scale);
    if (scene.anims.exists(`${animPrefix}_idle`)) {
      this.sprite.play(`${animPrefix}_idle`);
    }

    this.telegraphGfx = scene.add.graphics().setDepth(2).setVisible(false);
    this.hpBarGfx = scene.add.graphics().setDepth(8000);
    this.weakLabel = null;
    if (this.weaknessHint) {
      this.weakLabel = UIBuilder.createText(scene, x, y - 38, this.weaknessHint, {
        color: PALETTE.BRIGHT_GOLD,
        originX: 0.5,
        depth: 8005,
        scrollFactor: 1,
      });
      this.weakLabel.setVisible(false);
    }
  }

  refreshHudOverlay(player) {
    this.hpBarGfx.clear();
    if (!this.alive) return;

    const hasMasterEye = Boolean(player?.equipment?.olhoMestre);
    const showBar = hasMasterEye || this.hp < this.maxHp || this.isFinalBoss;
    if (showBar) {
      const bw = this.isFinalBoss ? 42 : 24;
      const offsetTop = this.isFinalBoss ? 46 : 30;
      const bx = Math.round(this.sprite.x - bw / 2);
      const by = Math.round(this.sprite.y - offsetTop);
      UIBuilder.drawBar(
        this.hpBarGfx,
        bx,
        by,
        bw,
        4,
        this.hp / this.maxHp,
        this.guarded ? PALETTE.CYAN : PALETTE.BRIGHT_RED
      );
    }

    if (this.weakLabel) {
      this.weakLabel.setVisible(hasMasterEye && this.alive);
      this.weakLabel.setPosition(this.sprite.x, this.sprite.y - (this.isFinalBoss ? 56 : 40));
    }
  }

  takeDamage(amount, dirX, dirY, knockback = 110, isCrit = false, isHeavy = false) {
    if (!this.alive || this.state === 'hidden_in_triad') return;

    if (typeof this.protectedBy === 'function' && this.protectedBy()) {
      AudioSystem.playParry(this.scene);
      this.spawnPopup('PROTEGIDO! Quebre Escudeira!', PALETTE.CYAN);
      return;
    }

    // Guarda ativa (ex: Cópia Escudeira ou Jaula): só ataque pesado/lança quebra!
    if (this.guarded && !isHeavy) {
      AudioSystem.playParry(this.scene);
      this.spawnPopup('ESCUDO! Use [X]', PALETTE.CYAN);
      return;
    }

    if (this.guarded && isHeavy) {
      this.guarded = false;
      this.spawnPopup('GUARDA QUEBRADA!', PALETTE.BRIGHT_GOLD);
    }

    this.hp = Math.max(0, this.hp - amount);
    AudioSystem.playHit(this.scene);
    this.telegraphGfx.setVisible(false);
    this.spawnPopup(isCrit ? `${amount}!` : `${amount}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);

    if (this.hp <= 0) {
      this.die();
      return;
    }

    const len = Math.max(1, Math.hypot(dirX, dySafe(dirY)));
    if (knockback > 0 && this.sprite.body && !this.sprite.body.immovable) {
      this.sprite.body.setVelocity((dirX / len) * knockback, (dirY / len) * knockback);
    }
    this.state = 'hurt';
    this.stateUntil = this.scene.time.now + 210;
    if (this.scene.anims.exists(`${this.animPrefix}_hurt`)) {
      this.sprite.play(`${this.animPrefix}_hurt`, true);
    }

    this.sprite.setTint(PALETTE.WHITE);
    this.scene.time.delayedCall(100, () => {
      if (this.sprite?.active) this.sprite.clearTint();
    });
  }

  spawnPopup(text, color) {
    const lbl = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 32, text, {
      color,
      originX: 0.5,
      depth: 8050,
      scrollFactor: 1,
    });
    this.scene.tweens.add({
      targets: [lbl.main, lbl.shadow].filter(Boolean),
      y: '-=14',
      alpha: 0,
      duration: 550,
      onComplete: () => lbl.destroy(),
    });
  }

  die() {
    this.alive = false;
    this.telegraphGfx.destroy();
    this.hpBarGfx.destroy();
    this.weakLabel?.destroy();
    if (this.sprite.body) this.sprite.body.enable = false;
    this.sprite.setVelocity?.(0, 0);

    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2;
      const sh = this.scene.add
        .rectangle(this.sprite.x, this.sprite.y - 8, 3, 3, i % 2 === 0 ? PALETTE.NEON_VIOLET : PALETTE.CYAN)
        .setDepth(8000);
      this.scene.tweens.add({
        targets: sh,
        x: sh.x + Math.cos(ang) * 20,
        y: sh.y + Math.sin(ang) * 20,
        alpha: 0,
        duration: 340,
        onComplete: () => sh.destroy(),
      });
    }

    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      scaleX: 1.3,
      scaleY: 0.4,
      duration: 220,
      onComplete: () => this.sprite.destroy(),
    });

    this.scene.onEnemyDefeated?.(this);
  }

  destroy() {
    this.alive = false;
    this.telegraphGfx?.destroy();
    this.hpBarGfx?.destroy();
    this.weakLabel?.destroy();
    this.sprite?.destroy();
  }
}

function dySafe(val) {
  return Number.isFinite(val) ? val : 0;
}

// =============================================================================
// 1. ECO DE TINTA (RÁPIDO)
// =============================================================================
export class EcoTintaEnemy extends BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_eco_tinta', 'eco', {
      maxHp: opts.maxHp ?? 38,
      damage: opts.damage ?? 11,
      speed: opts.speed ?? 66,
      guarded: opts.guarded,
      protectedBy: opts.protectedBy,
      weaknessHint: opts.weaknessHint || (opts.guarded ? 'Quebre c/ [X]' : ''),
      tint: opts.tint,
    });
    this.lungeDir = { x: 0, y: 0 };
    this.didHit = false;
  }

  update(time, player, enemies) {
    if (!this.alive || !player?.sprite?.active) return;
    this.sprite.setDepth(this.sprite.y);
    this.refreshHudOverlay(player);

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) {
        this.state = 'chase';
        this.sprite.play('eco_idle', true);
      }
      return;
    }

    if (this.state === 'windup') {
      this.sprite.body.setVelocity(0, 0);
      this.telegraphGfx.clear().setVisible(true);
      this.telegraphGfx.lineStyle(1, PALETTE.BRIGHT_RED, 0.8);
      this.telegraphGfx.strokeCircle(this.sprite.x, this.sprite.y - 4, 14);
      if (time >= this.stateUntil) {
        this.telegraphGfx.setVisible(false);
        this.state = 'lunge';
        this.stateUntil = time + 210;
        this.didHit = false;
        this.sprite.body.setVelocity(this.lungeDir.x * 195, this.lungeDir.y * 195);
      }
      return;
    }

    if (this.state === 'lunge') {
      if (!this.didHit && dist < 21) {
        this.didHit = true;
        player.takeDamage(this.damage, false, this, enemies);
      }
      if (time >= this.stateUntil) {
        this.state = 'recover';
        this.stateUntil = time + 420;
        this.sprite.body.setVelocity(0, 0);
        this.sprite.play('eco_idle', true);
      }
      return;
    }

    if (this.state === 'recover') {
      this.sprite.body.setVelocity(0, 0);
      if (time >= this.stateUntil) this.state = 'chase';
      return;
    }

    if (dist <= 38) {
      const len = Math.max(1, dist);
      this.lungeDir = { x: dx / len, y: dy / len };
      this.state = 'windup';
      this.stateUntil = time + 420;
      this.sprite.play('eco_attack', true);
      return;
    }

    if (dist > 1) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    }
  }
}

// =============================================================================
// 2. RASCUNHO INSTÁVEL (EXPLOSIVO; EMPURRAR COM X)
// =============================================================================
export class RascunhoInstavelEnemy extends BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_rascunho', 'rascunho', {
      maxHp: opts.maxHp ?? 34,
      damage: opts.damage ?? 22,
      speed: opts.speed ?? 50,
      weaknessHint: 'Empurre c/ [X]',
    });
  }

  update(time, player, enemies) {
    if (!this.alive || !player?.sprite?.active) return;
    this.sprite.setDepth(this.sprite.y);
    this.refreshHudOverlay(player);

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) {
        this.state = 'chase';
        this.sprite.play('rascunho_idle', true);
      }
      return;
    }

    if (this.state === 'primed') {
      this.sprite.body.setVelocity(0, 0);
      this.telegraphGfx.clear().setVisible(true);
      this.telegraphGfx.lineStyle(1, PALETTE.BRIGHT_RED, 0.85);
      this.telegraphGfx.strokeCircle(this.sprite.x, this.sprite.y - 4, 34);
      if (time >= this.stateUntil) {
        this.explode(player, enemies);
      }
      return;
    }

    if (dist <= 36) {
      this.state = 'primed';
      this.stateUntil = time + 950;
      this.sprite.play('rascunho_attack', true);
      return;
    }

    if (dist > 1) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    }
  }

  explode(player, enemies) {
    AudioSystem.playExplosion(this.scene);
    this.scene.cameras.main.shake(180, 0.009);

    const blast = this.scene.add.circle(this.sprite.x, this.sprite.y, 14, PALETTE.BRIGHT_RED, 0.55).setDepth(8000);
    this.scene.tweens.add({ targets: blast, scale: 2.8, alpha: 0, duration: 240, onComplete: () => blast.destroy() });

    const pd = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    if (pd <= 44) {
      player.takeDamage(this.damage, false, null, enemies);
    }

    // Dano amigo em outros inimigos caso o jogador tenha empurrado com X!
    (enemies || []).forEach((other) => {
      if (!other || other === this || !other.alive) return;
      const ed = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, other.sprite.x, other.sprite.y);
      if (ed <= 48) {
        other.takeDamage(20, other.sprite.x - this.sprite.x, other.sprite.y - this.sprite.y, 130, true, true);
      }
    });

    this.die();
  }
}

// =============================================================================
// 3. SENTINELA DE ESTÁTICA (LONGO ALCANCE — REBATER COM V/PARRY!)
// =============================================================================
export class SentinelaEstaticaEnemy extends BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_sentinela', 'sentinela', {
      maxHp: opts.maxHp ?? 42,
      damage: opts.damage ?? 13,
      speed: opts.speed ?? 32,
      protectedBy: opts.protectedBy,
      weaknessHint: opts.weaknessHint || 'Rebata c/ [V]',
      tint: opts.tint,
    });
    this.nextShotAt = scene.time.now + 1200;
  }

  update(time, player, _enemies, projectiles) {
    if (!this.alive || !player?.sprite?.active) return;
    this.sprite.setDepth(this.sprite.y);
    this.refreshHudOverlay(player);

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) {
        this.state = 'chase';
        this.sprite.play('sentinela_idle', true);
      }
      return;
    }

    // Mantém distância média e atira raios
    if (dist > 125) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else if (dist < 62) {
      this.sprite.body.setVelocity(-(dx / dist) * this.speed, -(dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 2100;
      this.sprite.play('sentinela_attack', true);
      this.scene.time.delayedCall(260, () => {
        if (!this.alive || !player?.sprite?.active) return;
        const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y - 8, player.sprite.x, player.sprite.y - 6);
        this.scene.spawnEnemyProjectile(
          this.sprite.x,
          this.sprite.y - 8,
          Math.cos(ang) * 138,
          Math.sin(ang) * 138,
          this.damage,
          this
        );
        this.sprite.play('sentinela_idle', true);
      });
    }
  }
}

// =============================================================================
// 4. JAULA GEOMÉTRICA DO ANDREY (QUEBRA COM ATAQUE PESADO X)
// =============================================================================
export class StaticCageTarget extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'props_objects', 6, {
      maxHp: 55,
      damage: 0,
      speed: 0,
      guarded: true,
      weaknessHint: 'Ataque Pesado [X]!',
      size: 32,
    });
    this.sprite.setScale(2.0).setTint(PALETTE.NEON_VIOLET);
    this.sprite.body.setImmovable(true);
  }

  update(_time, player) {
    if (!this.alive) return;
    this.sprite.setDepth(this.sprite.y + 4);
    this.refreshHudOverlay(player);
  }
}

// =============================================================================
// 5. CHEFE PRINCIPAL: O FRAGMENTO (ESCARAMUÇA ATO I + 3 FASES ATO IV)
// =============================================================================
export class FragmentoBoss extends BaseEnemy {
  constructor(scene, x, y, mode = 'skirmish') {
    const isFinal = mode === 'final';
    super(scene, x, y, 'boss_fragmento', 'boss_fragmento', {
      maxHp: isFinal ? 560 : 180,
      damage: isFinal ? 20 : 14,
      speed: isFinal ? 64 : 48,
      isFinalBoss: true,
      weaknessHint: isFinal ? 'Chefe: O Fragmento' : 'Fragmento',
      size: 48,
    });
    this.mode = mode;
    this.phase = 1; // 1: Colosso | 2: Tríade (spawn externos) | 3: Devorador
    this.skirmishTriggered = false;
    this.nextActionAt = scene.time.now + 1300;
    this.nextMeteorAt = scene.time.now + 1600;
  }

  update(time, player, enemies) {
    if (!this.alive || !player?.sprite?.active) return;
    if (this.state === 'hidden_in_triad') {
      if (this.sprite.body) this.sprite.body.setVelocity(0, 0);
      return;
    }

    this.sprite.setDepth(this.sprite.y);
    this.refreshHudOverlay(player);

    // Ato I (Escaramuça): ao perder 25% HP, dispara evento!
    if (this.mode === 'skirmish' && !this.skirmishTriggered && this.hp <= this.maxHp * 0.75) {
      this.skirmishTriggered = true;
      this.scene.onSkirmishThresholdReached?.(this);
      return;
    }

    // Ato IV (Chefe Final): Transição da Fase 1 para Fase 2 (Tríade)
    if (this.mode === 'final' && this.phase === 1 && this.hp <= this.maxHp * 0.65) {
      this.phase = 2;
      this.hp = Math.max(this.hp, Math.ceil(this.maxHp * 0.35));
      this.scene.triggerBossPhase2?.(this);
      return;
    }

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) {
        this.state = 'chase';
        this.sprite.play('boss_fragmento_idle', true);
      }
      return;
    }

    const dx = player.sprite.x - this.sprite.x;
    const dy = player.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    // Fase 3: Devorador de Futuros (vórtice + meteoros de estática!)
    if (this.mode === 'final' && this.phase === 3) {
      this.sprite.body.setVelocity(0, 0);
      // Puxa suavemente para o vórtice central
      if (dist > 28 && time > player.dodgeActiveUntil) {
        player.sprite.x -= (dx / dist) * 0.42;
        player.sprite.y -= (dy / dist) * 0.42;
      }
      if (time >= this.nextMeteorAt) {
        this.nextMeteorAt = time + 1050;
        this.spawnMeteorAt(player.sprite.x, player.sprite.y, player, enemies);
      }
      if (time >= this.nextActionAt) {
        this.nextActionAt = time + 1300;
        this.fireRadialShards(player);
      }
      return;
    }

    // Ataques Fase 1 / Escaramuça
    if (time >= this.nextActionAt) {
      this.nextActionAt = time + (this.mode === 'final' ? 1350 : 1900);
      this.sprite.play('boss_fragmento_attack', true);

      if (dist < 68) {
        // Onda de choque no chão (com chance de golpe crítico!)
        const isCrit = this.mode === 'final' && Math.random() < 0.28;
        const dmg = isCrit ? Math.round(this.damage * 1.5) : this.damage;
        const ring = this.scene.add.circle(
          this.sprite.x,
          this.sprite.y - 8,
          12,
          isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.NEON_VIOLET,
          0.42
        ).setDepth(3);
        this.scene.tweens.add({
          targets: ring,
          scale: isCrit ? 4.6 : 4.2,
          alpha: 0,
          duration: 360,
          onComplete: () => {
            ring.destroy();
            if (!this.alive || !player?.sprite?.active) return;
            const dNow = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
            if (dNow <= 62) {
              if (isCrit) {
                AudioSystem.playHeavy(this.scene);
                this.scene.cameras.main.shake(180, 0.01);
              }
              player.takeDamage(dmg, false, this, enemies);
            }
          },
        });
      } else {
        this.fireRadialShards(player);
      }
      this.scene.time.delayedCall(380, () => {
        if (this.alive) this.sprite.play('boss_fragmento_idle', true);
      });
    }

    if (dist > 24) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }
  }

  fireRadialShards(player) {
    const baseAng = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y - 12, player.sprite.x, player.sprite.y - 6);
    [-0.25, 0, 0.25].forEach((offset) => {
      const ang = baseAng + offset;
      this.scene.spawnEnemyProjectile(
        this.sprite.x,
        this.sprite.y - 12,
        Math.cos(ang) * 145,
        Math.sin(ang) * 145,
        13,
        this
      );
    });
  }

  spawnMeteorAt(tx, ty, player, enemies) {
    const warn = this.scene.add.circle(tx, ty, 18, PALETTE.BRIGHT_RED, 0.28).setDepth(3);
    warn.setStrokeStyle(1, PALETTE.BRIGHT_RED, 0.9);
    this.scene.tweens.add({
      targets: warn,
      scale: 0.7,
      duration: 820,
      onComplete: () => {
        warn.destroy();
        if (!this.alive) return;
        AudioSystem.playExplosion(this.scene);
        const hit = this.scene.add.circle(tx, ty, 22, PALETTE.NEON_VIOLET, 0.65).setDepth(8000);
        this.scene.tweens.add({ targets: hit, alpha: 0, duration: 220, onComplete: () => hit.destroy() });
        if (player?.sprite?.active && Phaser.Math.Distance.Between(tx, ty, player.sprite.x, player.sprite.y) <= 26) {
          player.takeDamage(16, false, null, enemies);
        }
      },
    });
  }
}

// =============================================================================
// 6. ALIADOS IA (VITOR, MARCOS, FELIPE NA QUADRA E CHEFE FASE 1)
// =============================================================================
export class AlliedFighter {
  constructor(scene, x, y, role) {
    this.scene = scene;
    this.role = role; // 'vitor' | 'marcos' | 'felipe'
    const spriteMap = { vitor: 'npc_vitor', marcos: 'npc_marcos', felipe: 'npc_felipe' };
    this.spriteKey = spriteMap[role] || 'npc_vitor';
    this.sprite = scene.add.sprite(x, y, this.spriteKey, 0).setOrigin(0.5, 0.85);
    this.nextActionAt = scene.time.now + 800;
  }

  update(time, delta, enemies) {
    if (!this.sprite.active) return;
    this.sprite.setDepth(this.sprite.y);
    const target = enemies.find((e) => e.alive && e.state !== 'hidden_in_triad');
    if (!target) return;

    const dx = target.sprite.x - this.sprite.x;
    const dy = target.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);
    const desired = this.role === 'marcos' ? 88 : 26;
    const dt = delta / 1000;

    if (dist > desired) {
      this.sprite.x += (dx / dist) * 68 * dt;
      this.sprite.y += (dy / dist) * 68 * dt;
      this.sprite.setFlipX(dx < 0);
      this.sprite.play(`${this.spriteKey}_side_walk`, true);
    } else {
      this.sprite.play(`${this.spriteKey}_down_idle`, true);
    }

    if (time >= this.nextActionAt) {
      this.nextActionAt = time + (this.role === 'felipe' ? 1700 : 1400);
      if (this.role === 'marcos') {
        // Chuta bola de energia no inimigo!
        const ball = this.scene.add.sprite(this.sprite.x, this.sprite.y - 8, 'props_objects', 12).setTint(PALETTE.LIME).setDepth(8000);
        this.scene.tweens.add({
          targets: ball,
          x: target.sprite.x,
          y: target.sprite.y - 8,
          duration: 240,
          onComplete: () => {
            ball.destroy();
            if (target.alive) target.takeDamage(10, dx, dy, 90, false, false);
          },
        });
      } else if (dist <= 40) {
        const dmg = this.role === 'vitor' ? 14 : 9;
        target.takeDamage(dmg, dx, dy, 120, false, this.role === 'vitor');
      }
    }
  }

  destroy() {
    this.sprite?.destroy();
  }
}
