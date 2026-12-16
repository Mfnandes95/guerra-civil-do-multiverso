/**
 * Inteligência Artificial dos Inimigos, Chefe (O Fragmento em 3 Fases) e Aliados IA — Episódio 1:
 * - Ecos de Tinta: perseguem em linha reta e atacam corpo a corpo.
 * - Rascunhos Instáveis: correm até o alvo, piscam em vermelho por 1.5s e explodem em área (empurráveis com [X]).
 * - Sentinelas de Estática: disparam projéteis lentos ideais para Parry [V] do Dz.
 * - Chefe "O Fragmento":
 *   * Ato I (Cena 6): recua ao perder 20% de HP (80% restante) e invoca Ecos de Tinta.
 *   * Ato IV (Cena 12): Fase 1 (100%-65% garras/ondas), Fase 2 (65%-30% 3 Cópias Ágeis),
 *     Fase 3 (30%-0% Forma Gigante com vórtice + meteoros de estática, finalizado pela Ultimate [R] Dragaozinho).
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { syncEntityDepth } from '../rendering/RenderLayers.js';
import { configureFootHitbox } from '../rendering/WorldPhysicsManager.js';
import { triggerCombatImpact } from '../rendering/CameraEffectsController.js';

export const ENEMY_STATES = {
  IDLE: 'IDLE',
  WALK: 'WALK',
  RUN: 'RUN',
  ATTACK_LIGHT: 'ATTACK_LIGHT',
  ATTACK_HEAVY: 'ATTACK_HEAVY',
  HURT: 'HURT',
  DEAD: 'DEAD',
  CUTSCENE_LOCK: 'CUTSCENE_LOCK',
};

function safeNum(v) {
  return Number.isFinite(v) ? v : 0;
}

export class BaseEnemy {
  constructor(scene, x, y, sheetKey, animPrefix, opts = {}) {
    this.scene = scene;
    this.animPrefix = animPrefix;
    const diff = SaveSystem.getDifficultyMultipliers();
    this.maxHp = Math.max(10, Math.round((opts.maxHp ?? 45) * diff.enemyHp));
    this.hp = this.maxHp;
    this.damage = opts.damage === 0 ? 0 : Math.max(1, Math.round((opts.damage ?? 12) * diff.enemyDmg));
    this.speed = opts.speed ?? 54;
    this.alive = true;
    this.guarded = Boolean(opts.guarded);
    this.protectedBy = opts.protectedBy || null;
    this.weaknessHint = opts.weaknessHint || '';
    this.isFinalBoss = Boolean(opts.isFinalBoss);
    this.baseTint = opts.tint || null;

    this.state = ENEMY_STATES.WALK;
    this.stateUntil = 0;

    // Status táticos aplicados pelos 7 estudantes
    this.paralyzedUntil = 0; // Marya [X]: PARALISADO por 2s
    this.stunnedUntil = 0;   // Dz [V] Parry / Alves [X]: ATORDOADO
    this.defDownUntil = 0;   // Andrey [V]: Argumentação Lógica (-30% DEF por 8s)

    const frameSize = opts.size || 32;
    this.sprite = scene.physics.add.sprite(x, y, sheetKey, 0);
    this.sprite.setCollideWorldBounds(true);
    configureFootHitbox(this.sprite, {
      frameWidth: frameSize,
      frameHeight: frameSize,
      widthRatio: 0.48,
      heightRatio: 0.44,
      bottomPadding: 2,
      originY: 0.85,
    });
    syncEntityDepth(this.sprite);
    if (this.baseTint) this.sprite.setTint(this.baseTint);
    if (opts.scale) this.sprite.setScale(opts.scale);
    if (scene.anims.exists(`${animPrefix}_idle`)) {
      this.sprite.play(`${animPrefix}_idle`);
    }

    this.telegraphGfx = scene.add.graphics().setDepth(2).setVisible(false);
    this.hpBarGfx = scene.add.graphics().setDepth(8000);
    this.statusTxt = UIBuilder.createText(scene, x, y - 38, '', {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: 8006,
      scrollFactor: 1,
    });
    this.statusTxt.setVisible(false);
  }

  /**
   * Retorna o alvo atual do inimigo: Clone Holográfico de Jason Krueger [V] (se ativo) ou o Jogador.
   */
  getTargetPoint(player) {
    const clone = this.scene.activeHologramClone;
    if (clone && clone.active && this.scene.time.now < clone.expiresAt) {
      return { x: clone.x, y: clone.y, isClone: true };
    }
    return { x: player.sprite.x, y: player.sprite.y, isClone: false };
  }

  applyParalyze(now, durationMs = 2000) {
    if (!this.alive || this.state === 'hidden_in_triad') return;
    this.paralyzedUntil = Math.max(this.paralyzedUntil, now + durationMs);
    this.sprite.body?.setVelocity?.(0, 0);
    this.spawnPopup('PARALISADO!', 0x66f0ff);
  }

  applyStun(now, durationMs = 1300) {
    if (!this.alive || this.state === 'hidden_in_triad') return;
    this.stunnedUntil = Math.max(this.stunnedUntil, now + durationMs);
    this.sprite.body?.setVelocity?.(0, 0);
    this.spawnPopup('ATORDOADO!', PALETTE.BRIGHT_GOLD);
  }

  applyDefenseDown(now, durationMs = 8000) {
    if (!this.alive || this.state === 'hidden_in_triad') return;
    this.defDownUntil = Math.max(this.defDownUntil, now + durationMs);
    this.spawnPopup('DEF -30%!', PALETTE.SKY_HORIZON);
  }

  isDisabledByStatus(time) {
    if (time < this.paralyzedUntil) {
      this.sprite.body?.setVelocity?.(0, 0);
      if (Math.floor(time / 90) % 2 === 0) this.sprite.setTint(0x66f0ff);
      else this.restoreTint();
      return true;
    }
    if (time < this.stunnedUntil) {
      this.sprite.body?.setVelocity?.(0, 0);
      return true;
    }
    return false;
  }

  restoreTint() {
    if (!this.sprite?.active) return;
    if (this.baseTint) this.sprite.setTint(this.baseTint);
    else this.sprite.clearTint();
  }

  refreshHudOverlay() {
    this.hpBarGfx.clear();
    if (!this.alive || this.state === 'hidden_in_triad') {
      this.statusTxt?.setVisible(false);
      return;
    }

    const now = this.scene.time.now;
    const showBar = this.hp < this.maxHp || this.isFinalBoss || this.guarded || now < this.defDownUntil;
    if (showBar) {
      const bw = this.isFinalBoss ? 48 : 26;
      const offsetTop = this.isFinalBoss ? 48 : 30;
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

    let badge = '';
    let color = PALETTE.BRIGHT_GOLD;
    if (now < this.paralyzedUntil) {
      badge = 'PARALISADO';
      color = 0x66f0ff;
    } else if (now < this.stunnedUntil) {
      badge = 'ATORDOADO';
      color = PALETTE.BRIGHT_GOLD;
    } else if (now < this.defDownUntil) {
      badge = 'DEF -30%';
      color = PALETTE.SKY_HORIZON;
    } else if (this.guarded) {
      badge = 'GUARDA [X]';
      color = PALETTE.CYAN;
    } else if (this.weaknessHint && this.isFinalBoss) {
      badge = this.weaknessHint;
    }

    if (badge) {
      this.statusTxt.setText(badge).setTint(color).setVisible(true);
      this.statusTxt.setPosition(this.sprite.x, this.sprite.y - (this.isFinalBoss ? 58 : 40));
    } else {
      this.statusTxt.setVisible(false);
    }
  }

  takeDamage(amount, dirX, dirY, knockback = 110, isCrit = false, isHeavy = false, isUltimate = false) {
    if (!this.alive || this.state === 'hidden_in_triad') return;

    if (typeof this.protectedBy === 'function' && this.protectedBy()) {
      AudioSystem.playParry(this.scene);
      this.spawnPopup('INVULNERÁVEL!', PALETTE.CYAN);
      return;
    }

    if (this.guarded && !isHeavy && !isUltimate) {
      AudioSystem.playParry(this.scene);
      this.spawnPopup('GUARDA! Use [X]', PALETTE.CYAN);
      return;
    }

    if (this.guarded && (isHeavy || isUltimate)) {
      this.guarded = false;
      this.spawnPopup('GUARDA QUEBRADA!', PALETTE.BRIGHT_GOLD);
    }

    const now = this.scene.time.now;
    let finalDmg = amount;
    // Debuff "Argumentação Lógica" de Andrey (-30% de defesa -> recebe ~1.35x dano)
    if (now < this.defDownUntil) {
      finalDmg = Math.round(finalDmg * 1.35);
    }

    // Na Fase 3 final de O Fragmento, segura em 5% HP para a Sinergia Obrigatória (Andrey -> Alves -> Mv)!
    if (this.isFinalBoss && this.mode === 'final' && this.phase === 3 && !isUltimate && this.hp - finalDmg <= 0) {
      this.hp = Math.max(1, Math.round(this.maxHp * 0.04));
      if (!this.awaitingUltimateFinish) {
        this.awaitingUltimateFinish = true;
        this.scene.onBossReadyForUltimate?.(this);
      }
      AudioSystem.playParry(this.scene);
      this.spawnPopup('SINERGIA [R]!', PALETTE.BRIGHT_GOLD);
      return;
    }

    // Medeiros segura em 4% HP até o QTE final de Lima (rasgar a 7ª ponta)
    if (this.isMedeirosBoss && !isUltimate && this.hp - finalDmg <= 0) {
      this.hp = Math.max(1, Math.round(this.maxHp * 0.04));
      if (!this.awaitingCrownQte) {
        this.awaitingCrownQte = true;
        this.scene.onMedeirosReadyForQte?.(this);
      }
      AudioSystem.playParry(this.scene);
      this.spawnPopup('QTE FINAL!', PALETTE.CYAN);
      return;
    }

    this.hp = Math.max(0, this.hp - finalDmg);
    AudioSystem.playHit(this.scene);
    triggerCombatImpact(
      this.scene,
      isUltimate ? 'ultimate' : isCrit ? 'crit' : isHeavy ? 'heavy' : 'light',
      { dirX: safeNum(dirX), dirY: safeNum(dirY) }
    );
    this.spawnPopup(isCrit ? `${finalDmg}!` : `${finalDmg}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);

    if (this.hp <= 0) {
      this.die(isUltimate);
      return;
    }

    const len = Math.max(1, Math.hypot(safeNum(dirX), safeNum(dirY)));
    if (knockback > 0 && this.sprite.body && !this.sprite.body.immovable) {
      this.sprite.body.setVelocity((safeNum(dirX) / len) * knockback, (safeNum(dirY) / len) * knockback);
    }

    if (this.state !== 'primed') {
      this.state = ENEMY_STATES.HURT;
      this.stateUntil = now + 200;
      if (this.scene.anims.exists(`${this.animPrefix}_hurt`)) {
        this.sprite.play(`${this.animPrefix}_hurt`, true);
      }
    }

    this.sprite.setTint(PALETTE.WHITE);
    this.scene.time.delayedCall(95, () => this.restoreTint());
  }

  spawnPopup(text, color) {
    if (!this.sprite?.active) return;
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
      duration: 540,
      onComplete: () => lbl.destroy(),
    });
  }

  die(goldenDisintegration = false) {
    this.alive = false;
    this.state = ENEMY_STATES.DEAD;
    this.telegraphGfx?.destroy();
    this.hpBarGfx?.destroy();
    this.statusTxt?.destroy();
    if (this.sprite.body) this.sprite.body.enable = false;
    this.sprite.setVelocity?.(0, 0);

    const particleCount = this.isFinalBoss || goldenDisintegration ? 18 : 6;
    for (let i = 0; i < particleCount; i += 1) {
      const ang = (i / particleCount) * Math.PI * 2;
      const dist = this.isFinalBoss ? 44 : 20;
      const pColor = this.isFinalBoss || goldenDisintegration
        ? (i % 2 === 0 ? PALETTE.BRIGHT_GOLD : PALETTE.CYAN)
        : (i % 2 === 0 ? PALETTE.NEON_VIOLET : PALETTE.CYAN);
      const sh = this.scene.add
        .rectangle(this.sprite.x, this.sprite.y - 8, 3, 3, pColor)
        .setDepth(8600);
      this.scene.tweens.add({
        targets: sh,
        x: sh.x + Math.cos(ang) * dist,
        y: sh.y + Math.sin(ang) * dist,
        alpha: 0,
        duration: this.isFinalBoss ? 680 : 340,
        onComplete: () => sh.destroy(),
      });
    }

    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      scaleX: 1.35,
      scaleY: 0.35,
      duration: this.isFinalBoss ? 520 : 220,
      onComplete: () => this.sprite.destroy(),
    });

    this.scene.onEnemyDefeated?.(this);
  }

  destroy() {
    this.alive = false;
    this.telegraphGfx?.destroy();
    this.hpBarGfx?.destroy();
    this.statusTxt?.destroy();
    this.sprite?.destroy();
  }
}

// =============================================================================
// 1. ECOS DE TINTA (Perseguem em linha reta; atacam ao entrar no alcance melee)
// =============================================================================
export class EcoTintaEnemy extends BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_eco_tinta', 'eco', {
      maxHp: opts.maxHp ?? 42,
      damage: opts.damage ?? 11,
      speed: opts.speed ?? 66,
      guarded: opts.guarded,
      protectedBy: opts.protectedBy,
      weaknessHint: opts.weaknessHint || '',
      tint: opts.tint,
    });
    this.lungeDir = { x: 0, y: 0 };
    this.didHit = false;
  }

  update(time, player, enemies) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshHudOverlay();

    if (this.isDisabledByStatus(time)) return;

    const target = this.getTargetPoint(player);
    const dx = target.x - this.sprite.x;
    const dy = target.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (this.state === ENEMY_STATES.HURT) {
      if (time >= this.stateUntil) {
        this.state = ENEMY_STATES.RUN;
        this.sprite.play('eco_idle', true);
      }
      return;
    }

    if (this.state === 'windup') {
      this.sprite.body.setVelocity(0, 0);
      this.telegraphGfx.clear().setVisible(true);
      this.telegraphGfx.lineStyle(1, PALETTE.BRIGHT_RED, 0.82);
      this.telegraphGfx.strokeCircle(this.sprite.x, this.sprite.y - 4, 14);
      if (time >= this.stateUntil) {
        this.telegraphGfx.setVisible(false);
        this.state = ENEMY_STATES.ATTACK_LIGHT;
        this.stateUntil = time + 210;
        this.didHit = false;
        this.sprite.body.setVelocity(this.lungeDir.x * 190, this.lungeDir.y * 190);
      }
      return;
    }

    if (this.state === ENEMY_STATES.ATTACK_LIGHT) {
      if (!this.didHit && !target.isClone && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y) < 22) {
        this.didHit = true;
        player.takeDamage(this.damage, false, this, enemies);
      }
      if (time >= this.stateUntil) {
        this.state = ENEMY_STATES.IDLE;
        this.stateUntil = time + 420;
        this.sprite.body.setVelocity(0, 0);
        this.sprite.play('eco_idle', true);
      }
      return;
    }

    if (this.state === ENEMY_STATES.IDLE) {
      this.sprite.body.setVelocity(0, 0);
      if (time >= this.stateUntil) this.state = ENEMY_STATES.RUN;
      return;
    }

    if (dist <= 36) {
      const len = Math.max(1, dist);
      this.lungeDir = { x: dx / len, y: dy / len };
      this.state = 'windup';
      this.stateUntil = time + 380;
      this.sprite.play('eco_attack', true);
      return;
    }

    if (dist > 1) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    }
  }
}

// =============================================================================
// 2. RASCUNHOS INSTÁVEIS (Correm, piscam em vermelho por 1.5s e explodem em área;
//    podem ser empurrados com [X] contra outros inimigos!)
// =============================================================================
export class RascunhoInstavelEnemy extends BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_rascunho', 'rascunho', {
      maxHp: opts.maxHp ?? 36,
      damage: opts.damage ?? 22,
      speed: opts.speed ?? 56,
      weaknessHint: 'Empurre c/ [X]',
    });
  }

  update(time, player, enemies) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshHudOverlay();

    if (this.state === 'primed') {
      // Atrito suave permite que ele deslize longe se empurrado com [X] antes de explodir!
      this.sprite.body.setVelocity(
        this.sprite.body.velocity.x * 0.92,
        this.sprite.body.velocity.y * 0.92
      );
      // Pisca em vermelho por 1.5s!
      const blinkRed = Math.floor(time / 110) % 2 === 0;
      this.sprite.setTint(blinkRed ? PALETTE.BRIGHT_RED : PALETTE.WHITE);
      this.telegraphGfx.clear().setVisible(true);
      this.telegraphGfx.lineStyle(1.5, PALETTE.BRIGHT_RED, blinkRed ? 0.95 : 0.45);
      this.telegraphGfx.strokeCircle(this.sprite.x, this.sprite.y - 4, 38);

      if (time >= this.stateUntil) {
        this.explode(player, enemies);
      }
      return;
    }

    if (this.isDisabledByStatus(time)) return;

    const target = this.getTargetPoint(player);
    const dx = target.x - this.sprite.x;
    const dy = target.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (this.state === ENEMY_STATES.HURT) {
      if (time >= this.stateUntil) {
        this.state = ENEMY_STATES.RUN;
        this.sprite.play('rascunho_idle', true);
      }
      return;
    }

    if (dist <= 36) {
      this.state = 'primed';
      this.stateUntil = time + 1500; // 1.5s piscando em vermelho conforme GDD!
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
    this.scene.tweens.add({ targets: blast, scale: 3.0, alpha: 0, duration: 240, onComplete: () => blast.destroy() });

    const pd = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
    if (pd <= 44) {
      player.takeDamage(this.damage, false, null, enemies);
    }

    // Causa dano explosivo em outros inimigos próximos quando empurrado com [X]!
    (enemies || []).forEach((other) => {
      if (!other || other === this || !other.alive) return;
      const ed = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, other.sprite.x, other.sprite.y);
      if (ed <= 54) {
        other.takeDamage(28, other.sprite.x - this.sprite.x, other.sprite.y - this.sprite.y, 150, true, true);
      }
    });

    this.die();
  }
}

// =============================================================================
// 3. SENTINELAS DE ESTÁTICA (Posições elevadas + projéteis lentos para Parry [V])
// =============================================================================
export class SentinelaEstaticaEnemy extends BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_sentinela', 'sentinela', {
      maxHp: opts.maxHp ?? 44,
      damage: opts.damage ?? 13,
      speed: opts.speed ?? 26,
      protectedBy: opts.protectedBy,
      weaknessHint: opts.weaknessHint || 'Parry [V]',
      tint: opts.tint,
    });
    this.nextShotAt = scene.time.now + 1100;
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshHudOverlay();

    if (this.isDisabledByStatus(time)) return;

    const target = this.getTargetPoint(player);
    const dx = target.x - this.sprite.x;
    const dy = target.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (this.state === ENEMY_STATES.HURT) {
      if (time >= this.stateUntil) {
        this.state = ENEMY_STATES.IDLE;
        this.sprite.play('sentinela_idle', true);
      }
      return;
    }

    // Mantém posição estratégica/elevada e dispara projéteis lentos (vel 105) ideais para Parry [V]!
    if (dist > 145) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else if (dist < 66) {
      this.sprite.body.setVelocity(-(dx / dist) * this.speed, -(dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 2200;
      this.sprite.play('sentinela_attack', true);
      this.scene.time.delayedCall(260, () => {
        if (!this.alive || !player?.sprite?.active || time < this.paralyzedUntil) return;
        const tNow = this.getTargetPoint(player);
        const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y - 8, tNow.x, tNow.y - 6);
        this.scene.spawnEnemyProjectile(
          this.sprite.x,
          this.sprite.y - 8,
          Math.cos(ang) * 105,
          Math.sin(ang) * 105,
          this.damage,
          this
        );
        this.sprite.play('sentinela_idle', true);
      });
    }
  }
}

// =============================================================================
// 4. CHEFE "O FRAGMENTO" (Cena 6 Escaramuça + Cena 12 Batalha Final em 3 Fases)
// =============================================================================
export class FragmentoBoss extends BaseEnemy {
  constructor(scene, x, y, mode = 'skirmish') {
    const isFinal = mode === 'final';
    super(scene, x, y, 'boss_fragmento', 'boss_fragmento', {
      maxHp: isFinal ? 1380 : 280,
      damage: isFinal ? 26 : 16,
      speed: isFinal ? 72 : 52,
      isFinalBoss: true,
      weaknessHint: isFinal ? 'Fase 1: O Colosso' : 'O Fragmento',
      size: 48,
    });
    this.mode = mode;
    this.phase = 1; // 1: 100%-70% | 2: 70%-30% (Voz da Fenda + Reforços) | 3: 30%-0% (Vórtice + Meteoros)
    this.skirmishTriggered = false;
    this.awaitingUltimateFinish = false;
    this.nextActionAt = scene.time.now + 1000;
    this.nextMeteorAt = scene.time.now + 1800;
  }

  update(time, player, enemies) {
    if (!this.alive || !player?.sprite?.active) return;
    if (this.state === 'hidden_in_triad') {
      if (this.sprite.body) this.sprite.body.setVelocity(0, 0);
      return;
    }

    syncEntityDepth(this.sprite);
    this.refreshHudOverlay();

    // Cena 6 (Combate Inicial): ao reduzir 20% da vida (80% HP restante), recua pro telhado!
    if (this.mode === 'skirmish' && !this.skirmishTriggered && this.hp <= this.maxHp * 0.80) {
      this.skirmishTriggered = true;
      this.scene.onSkirmishThresholdReached?.(this);
      return;
    }

    // Cena 11 (O Fragmento v2.4): Transição Fase 1 (100%-70%) -> Fase 2 (70%-30% — Transe de Marya & Provocação de Jason)
    if (this.mode === 'final' && this.phase === 1 && this.hp <= this.maxHp * 0.70) {
      this.phase = 2;
      this.weaknessHint = 'Fase 2: Voz da Fenda';
      this.scene.triggerBossPhase2?.(this);
      return;
    }

    // Cena 11 (O Fragmento v2.4): Transição Fase 2 (70%-30%) -> Fase 3 (30%-0% — Carga de Purga AoE & Sinergia Obrigatória)
    if (this.mode === 'final' && this.phase === 2 && this.hp <= this.maxHp * 0.30) {
      this.phase = 3;
      this.weaknessHint = 'Fase 3: Purga AoE [R]';
      this.scene.triggerBossPhase3?.(this);
      return;
    }

    if (this.isDisabledByStatus(time)) return;

    if (this.state === ENEMY_STATES.HURT) {
      if (time >= this.stateUntil) {
        this.state = ENEMY_STATES.WALK;
        this.sprite.play('boss_fragmento_idle', true);
      }
      return;
    }

    const target = this.getTargetPoint(player);
    const dx = target.x - this.sprite.x;
    const dy = target.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    // FASE 3 (30% - 0% HP): Forma Gigante! Vórtice central forte + Chuva de Meteoros + Rajadas 7-vias!
    if (this.mode === 'final' && this.phase === 3) {
      this.weaknessHint = this.awaitingUltimateFinish ? 'PRESSIONE [R] SINERGIA!' : 'Fase 3: Purga AoE (Leve a 12%)';
      this.sprite.body.setVelocity(0, 0);

      // Atrai o jogador para o centro com um vórtice gravitacional mais forte
      if (!target.isClone && dist > 26 && time > player.dodgeActiveUntil) {
        player.sprite.x -= (dx / dist) * 0.78;
        player.sprite.y -= (dy / dist) * 0.78;
      }

      if (time >= this.nextMeteorAt) {
        this.nextMeteorAt = time + 720;
        this.spawnMeteorAt(player.sprite.x, player.sprite.y, player, enemies);
        if (Math.random() < 0.55) {
          this.spawnMeteorAt(
            player.sprite.x + Phaser.Math.Between(-42, 42),
            player.sprite.y + Phaser.Math.Between(-34, 34),
            player,
            enemies
          );
        }
      }
      if (time >= this.nextActionAt) {
        this.nextActionAt = time + 1120;
        this.fireRadialShards(target, 7);
      }

      // Dispara aviso de Ultimate quando chega <= 12% HP
      if (!this.awaitingUltimateFinish && this.hp <= this.maxHp * 0.12) {
        this.awaitingUltimateFinish = true;
        this.scene.onBossReadyForUltimate?.(this);
      }
      return;
    }

    // FASE 1 (100% - 70%) e FASE 2 (70% - 30%): Pressão constante + Meteoros na Fase 2!
    if (this.mode === 'final' && this.phase === 2 && time >= this.nextMeteorAt) {
      this.nextMeteorAt = time + 2300;
      this.spawnMeteorAt(player.sprite.x, player.sprite.y, player, enemies);
    }

    if (time >= this.nextActionAt) {
      this.nextActionAt = time + (this.mode === 'final' ? (this.phase === 2 ? 960 : 1150) : 1650);
      this.sprite.play('boss_fragmento_attack', true);

      if (dist < 82) {
        // Garras + Onda de choque terrestre rápida
        const ring = this.scene.add
          .circle(this.sprite.x, this.sprite.y - 8, 14, PALETTE.NEON_VIOLET, 0.48)
          .setStrokeStyle(1.5, PALETTE.BRIGHT_GOLD, 0.95)
          .setDepth(3);
        this.scene.tweens.add({
          targets: ring,
          scale: 4.8,
          alpha: 0,
          duration: 360,
          onComplete: () => {
            ring.destroy();
            if (!this.alive || !player?.sprite?.active) return;
            const dNow = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
            if (dNow <= 72) {
              AudioSystem.playHeavy(this.scene);
              player.takeDamage(this.damage, false, this, enemies);
            }
          },
        });
      } else {
        this.fireRadialShards(target, this.phase === 2 ? 5 : 4);
      }

      this.scene.time.delayedCall(340, () => {
        if (this.alive) this.sprite.play('boss_fragmento_idle', true);
      });
    }

    const curSpeed = this.phase === 2 ? this.speed + 12 : this.speed;
    if (dist > 26) {
      this.sprite.body.setVelocity((dx / dist) * curSpeed, (dy / dist) * curSpeed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }
  }

  fireRadialShards(target, count = 5) {
    const baseAng = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y - 12, target.x, target.y - 6);
    const offsets =
      count >= 7
        ? [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72]
        : count >= 5
          ? [-0.52, -0.26, 0, 0.26, 0.52]
          : [-0.36, -0.12, 0.12, 0.36];
    offsets.forEach((offset) => {
      const ang = baseAng + offset;
      this.scene.spawnEnemyProjectile(
        this.sprite.x,
        this.sprite.y - 12,
        Math.cos(ang) * 148,
        Math.sin(ang) * 148,
        18,
        this
      );
    });
  }

  spawnMeteorAt(tx, ty, player, enemies) {
    const warn = this.scene.add.circle(tx, ty, 22, PALETTE.BRIGHT_RED, 0.30).setDepth(3);
    warn.setStrokeStyle(1.5, PALETTE.BRIGHT_RED, 0.95);
    this.scene.tweens.add({
      targets: warn,
      scale: 0.65,
      duration: 680,
      onComplete: () => {
        warn.destroy();
        if (!this.alive) return;
        AudioSystem.playExplosion(this.scene);
        const hit = this.scene.add.circle(tx, ty, 25, PALETTE.NEON_VIOLET, 0.72).setDepth(8000);
        this.scene.tweens.add({ targets: hit, alpha: 0, duration: 220, onComplete: () => hit.destroy() });
        if (player?.sprite?.active && Phaser.Math.Distance.Between(tx, ty, player.sprite.x, player.sprite.y) <= 28) {
          player.takeDamage(23, false, null, enemies);
        }
      },
    });
  }
}

// =============================================================================
// 5. ALIADOS IA DO ESQUADRÃO (Apoiam o jogador em batalhas de grupo!)
// =============================================================================
export class AlliedFighter {
  constructor(scene, x, y, heroId = 'acerola') {
    this.scene = scene;
    this.heroId = heroId;
    const spriteMap = {
      lima: 'marcelo_lima',
      acerola: 'hero_acerola',
      jason: 'hero_jason',
      marya: 'hero_marya',
      alves: 'hero_alves',
      andrey: 'hero_andrey',
      mv: 'hero_mv',
    };
    this.spriteKey = spriteMap[heroId] || 'hero_acerola';
    this.sprite = scene.add.sprite(x, y, this.spriteKey, 0).setOrigin(0.5, 0.85);
    this.nextActionAt = scene.time.now + 750;
  }

  update(time, delta, enemies) {
    if (!this.sprite.active) return;
    syncEntityDepth(this.sprite);

    // Oculta visualmente o aliado IA se o jogador trocou para o mesmo personagem
    const activeHeroId = this.scene.player?.getActiveDef?.()?.id;
    const myNormalized = this.heroId === 'lima' ? 'marcelo_lima' : this.heroId;
    this.sprite.setVisible(activeHeroId !== myNormalized);
    if (!this.sprite.visible) return;

    const target = enemies.find((e) => e.alive && e.state !== 'hidden_in_triad');
    if (!target) return;

    const dx = target.sprite.x - this.sprite.x;
    const dy = target.sprite.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);
    const isRanged = this.heroId === 'andrey' || this.heroId === 'mv' || this.heroId === 'marya';
    const desired = isRanged ? 86 : 28;
    const dt = delta / 1000;

    if (dist > desired) {
      this.sprite.x += (dx / dist) * 70 * dt;
      this.sprite.y += (dy / dist) * 70 * dt;
      this.sprite.setFlipX(dx < 0);
      if (this.scene.anims.exists(`${this.spriteKey}_side_walk`)) {
        this.sprite.play(`${this.spriteKey}_side_walk`, true);
      }
    } else if (this.scene.anims.exists(`${this.spriteKey}_down_idle`)) {
      this.sprite.play(`${this.spriteKey}_down_idle`, true);
    }

    if (time >= this.nextActionAt) {
      this.nextActionAt = time + 1450;
      if (isRanged) {
        const pColor = this.heroId === 'mv' ? PALETTE.NEON_VIOLET : this.heroId === 'marya' ? 0x66f0ff : PALETTE.ORANGE;
        const shot = this.scene.add.circle(this.sprite.x, this.sprite.y - 8, 3, pColor, 0.95).setDepth(8000);
        this.scene.tweens.add({
          targets: shot,
          x: target.sprite.x,
          y: target.sprite.y - 8,
          duration: 210,
          onComplete: () => {
            shot.destroy();
            if (target.alive) {
              target.takeDamage(11, dx, dy, 75, false, false);
              if (this.heroId === 'marya' && Math.random() < 0.35) target.applyParalyze?.(time, 1100);
            }
          },
        });
      } else if (dist <= 42) {
        target.takeDamage(13, dx, dy, 110, false, this.heroId === 'acerola');
      }
    }
  }

  destroy() {
    this.sprite?.destroy();
  }
}

// =============================================================================
// 6. SOLDADO DO VAZIO (Cena 17 — Escolta de Medeiros com Rifle Gravitacional)
// =============================================================================
export class SoldadoVazioEnemy extends BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_soldado_vazio', 'enemy_soldado_vazio_down', {
      maxHp: opts.maxHp ?? 58,
      damage: opts.damage ?? 13,
      speed: opts.speed ?? 58,
      guarded: Boolean(opts.guarded),
      weaknessHint: 'Soldado do Vazio',
      size: 32,
    });
    this.nextShotAt = scene.time.now + 1350;
  }

  update(time, player, enemies) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshHudOverlay();
    if (this.isDisabledByStatus(time)) return;

    const target = this.getTargetPoint(player);
    const dx = target.x - this.sprite.x;
    const dy = target.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (this.state === ENEMY_STATES.HURT) {
      if (time >= this.stateUntil) this.state = ENEMY_STATES.WALK;
      return;
    }

    if (dist > 98) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else if (dist < 48) {
      this.sprite.body.setVelocity(-(dx / dist) * this.speed * 0.65, -(dy / dist) * this.speed * 0.65);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 1900;
      const ang = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y - 8, target.x, target.y - 6);
      this.scene.spawnEnemyProjectile(
        this.sprite.x,
        this.sprite.y - 8,
        Math.cos(ang) * 126,
        Math.sin(ang) * 126,
        this.damage,
        this
      );
      AudioSystem.playShadowSlash(this.scene);
    }
  }
}

// =============================================================================
// 7. CHEFE MEDEIROS (Cena 17 — 3 Segmentos de HP + Coroa Neon de 6 Pontas)
// =============================================================================
export class MedeirosBoss extends BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss_medeiros', 'boss_medeiros_down', {
      maxHp: 1750,
      damage: 28,
      speed: 76,
      isFinalBoss: true,
      weaknessHint: 'Medeiros — Seg. 1/3',
      size: 32,
      scale: 1.25,
    });
    this.isMedeirosBoss = true;
    this.segment = 1; // 1 (100-72%) -> 2 (72-42%) -> 3 (42-0%) -> QTE Final Lima
    this.synergyUsed = { 1: false, 2: false, 3: false };
    this.awaitingCrownQte = false;
    this.nextActionAt = scene.time.now + 1150;

    // Coroa de Neon flutuante (6 pontas acesas + vão vazio na direita)
    this.crownGfx = scene.add.graphics().setDepth(8020);
  }

  drawFloatingCrown() {
    if (!this.crownGfx?.active || !this.sprite?.active || !this.alive) return;
    this.crownGfx.clear();
    const cx = this.sprite.x;
    const cy = this.sprite.y - 36 + Math.sin(this.scene.time.now / 220) * 2;
    this.crownGfx.lineStyle(1.5, PALETTE.CYAN, 0.95);
    this.crownGfx.lineBetween(cx - 10, cy, cx + 6, cy);
    for (let i = 0; i < 6; i += 1) {
      const px = cx - 10 + i * 3;
      this.crownGfx.lineStyle(1.5, i % 2 === 0 ? PALETTE.CYAN : PALETTE.NEON_VIOLET, 1);
      this.crownGfx.lineBetween(px, cy, px, cy - 5);
    }
  }

  update(time, player, enemies) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshHudOverlay();
    this.drawFloatingCrown();

    // Gatilhos dos 3 Segmentos de Batalha Tática por Duplas (Cena 17)
    if (this.segment === 1 && !this.synergyUsed[1] && this.hp <= this.maxHp * 0.72) {
      this.synergyUsed[1] = true;
      this.segment = 2;
      this.weaknessHint = 'Medeiros — Seg. 2/3';
      this.scene.triggerMedeirosSynergyPrompt?.(this, 1);
      return;
    }
    if (this.segment === 2 && !this.synergyUsed[2] && this.hp <= this.maxHp * 0.42) {
      this.synergyUsed[2] = true;
      this.segment = 3;
      this.weaknessHint = 'Medeiros — Seg. 3/3';
      this.scene.triggerMedeirosSynergyPrompt?.(this, 2);
      return;
    }
    if (this.segment === 3 && !this.synergyUsed[3] && this.hp <= this.maxHp * 0.16) {
      this.synergyUsed[3] = true;
      this.weaknessHint = 'Bastão Quebrado!';
      this.scene.triggerMedeirosSynergyPrompt?.(this, 3);
      return;
    }

    if (this.isDisabledByStatus(time)) return;
    if (this.state === ENEMY_STATES.HURT) {
      if (time >= this.stateUntil) this.state = ENEMY_STATES.WALK;
      return;
    }

    const target = this.getTargetPoint(player);
    const dx = target.x - this.sprite.x;
    const dy = target.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    const curSpd = this.speed + (this.segment - 1) * 9;
    if (dist > 34) {
      this.sprite.body.setVelocity((dx / dist) * curSpd, (dy / dist) * curSpd);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    if (time >= this.nextActionAt) {
      this.nextActionAt = time + Math.max(920, 1380 - (this.segment - 1) * 210);
      const baseAng = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y - 10, target.x, target.y - 6);
      const spread =
        this.segment >= 3
          ? [-0.54, -0.36, -0.18, 0, 0.18, 0.36, 0.54]
          : this.segment === 2
            ? [-0.38, -0.19, 0, 0.19, 0.38]
            : [-0.24, 0, 0.24];
      spread.forEach((off) => {
        const ang = baseAng + off;
        this.scene.spawnEnemyProjectile(
          this.sprite.x,
          this.sprite.y - 10,
          Math.cos(ang) * 158,
          Math.sin(ang) * 158,
          this.damage - 5,
          this
        );
      });
      if (this.segment >= 2 && dist < 74) {
        const shock = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 14, PALETTE.CYAN, 0.38).setDepth(8010);
        shock.setStrokeStyle(2, PALETTE.NEON_VIOLET, 0.95);
        this.scene.tweens.add({
          targets: shock,
          scale: 4.2,
          alpha: 0,
          duration: 320,
          onComplete: () => {
            shock.destroy();
            if (!this.alive || !player?.sprite?.active) return;
            if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y) <= 66) {
              player.takeDamage(this.damage, false, this, enemies);
            }
          },
        });
      }
      AudioSystem.playSlash(this.scene);
    }
  }

  die(golden = false) {
    this.crownGfx?.destroy();
    super.die(golden);
  }

  destroy() {
    this.crownGfx?.destroy();
    super.destroy();
  }
}
