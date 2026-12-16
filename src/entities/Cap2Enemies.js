/**
 * Inimigos, Mini-Chefe (O Reflexo no Espelho) e Chefe Final em 3 Fases
 * (O Guardião do Grimório) do Capítulo 2.
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { syncEntityDepth } from '../rendering/RenderLayers.js';
import { configureFootHitbox } from '../rendering/WorldPhysicsManager.js';
import { triggerCombatImpact } from '../rendering/CameraEffectsController.js';

function getAgroTarget(player) {
  if (player?.illusionClone?.active && player.scene.time.now < player.illusionClone.until) {
    return { x: player.illusionClone.x, y: player.illusionClone.y, isClone: true };
  }
  return { x: player.sprite.x, y: player.sprite.y, isClone: false };
}

class Cap2BaseEnemy {
  constructor(scene, x, y, sheetKey, animPrefix, opts = {}) {
    this.scene = scene;
    this.animPrefix = animPrefix;
    const diff = SaveSystem.getDifficultyMultipliers();
    this.maxHp = Math.max(10, Math.round((opts.maxHp ?? 44) * diff.enemyHp));
    this.hp = this.maxHp;
    this.damage = Math.max(1, Math.round((opts.damage ?? 12) * diff.enemyDmg));
    this.speed = opts.speed ?? 58;
    this.alive = true;
    this.isGuardiaoBoss = Boolean(opts.isGuardiaoBoss);
    this.isIllusionCopy = Boolean(opts.isIllusionCopy);
    this.weaknessHint = opts.weaknessHint || '';

    this.state = 'chase';
    this.stateUntil = 0;
    this.facingDir = { x: 0, y: 1 };

    const sz = opts.size || 32;
    this.sprite = scene.physics.add.sprite(x, y, sheetKey, 0);
    this.sprite.setCollideWorldBounds(true);
    configureFootHitbox(this.sprite, {
      frameWidth: sz,
      frameHeight: sz,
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
    this.telegraphGfx = scene.add.graphics().setDepth(2).setVisible(false);
    this.hintLabel = null;
    if (this.weaknessHint) {
      this.hintLabel = UIBuilder.createText(scene, x, y - 38, this.weaknessHint, {
        color: PALETTE.BRIGHT_GOLD,
        originX: 0.5,
        depth: 8005,
        scrollFactor: 1,
      });
    }
  }

  refreshBar() {
    this.hpBarGfx.clear();
    if (!this.alive) return;
    if (this.hp < this.maxHp || this.isGuardiaoBoss) {
      const bw = this.isGuardiaoBoss ? 44 : 24;
      const off = this.isGuardiaoBoss ? 48 : 30;
      UIBuilder.drawBar(
        this.hpBarGfx,
        Math.round(this.sprite.x - bw / 2),
        Math.round(this.sprite.y - off),
        bw,
        4,
        this.hp / this.maxHp,
        PALETTE.BRIGHT_RED
      );
    }
    if (this.hintLabel) {
      this.hintLabel.setPosition(this.sprite.x, this.sprite.y - (this.isGuardiaoBoss ? 58 : 38));
    }
  }

  takeDamage(amount, dirX, dirY, knockback = 90, isCrit = false, _isHeavy = false) {
    if (!this.alive || this.state === 'hidden') return 0;

    if (this.isIllusionCopy) {
      this.spawnPopup('ILUSÃO!', PALETTE.NEON_VIOLET);
      this.die(true);
      return 0;
    }

    this.hp = Math.max(0, this.hp - amount);
    AudioSystem.playHit(this.scene);
    triggerCombatImpact(this.scene, isCrit ? 'crit' : _isHeavy ? 'heavy' : 'light', {
      dirX: dirX || 0,
      dirY: dirY || 0,
    });
    this.telegraphGfx.setVisible(false);
    this.spawnPopup(isCrit ? `${amount}!` : `${amount}`, isCrit ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE);

    if (this.isGuardiaoBoss && this.phase === 3 && this.hp <= this.maxHp * 0.15 && !isCrit) {
      this.hp = Math.max(Math.ceil(this.maxHp * 0.10), this.hp);
    }

    if (this.hp <= 0) {
      this.die(false);
      return amount;
    }

    const len = Math.max(1, Math.hypot(dirX || 0, dirY || 1));
    if (knockback > 0 && this.sprite.body && !this.sprite.body.immovable) {
      this.sprite.body.setVelocity((dirX / len) * knockback, (dirY / len) * knockback);
    }
    this.state = 'hurt';
    this.stateUntil = this.scene.time.now + 190;
    if (this.scene.anims.exists(`${this.animPrefix}_hurt`)) {
      this.sprite.play(`${this.animPrefix}_hurt`, true);
    }
    this.sprite.setTint(PALETTE.WHITE);
    this.scene.time.delayedCall(100, () => {
      if (this.sprite?.active) this.sprite.clearTint();
    });

    return amount;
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

  die(silent = false) {
    this.alive = false;
    this.telegraphGfx.destroy();
    this.hpBarGfx.destroy();
    this.hintLabel?.destroy();
    if (this.sprite.body) this.sprite.body.enable = false;
    this.sprite.setVelocity?.(0, 0);

    if (!silent) {
      this.scene.player?.onKillEnemy?.();
    }

    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2;
      const sh = this.scene.add
        .rectangle(this.sprite.x, this.sprite.y - 8, 3, 3, i % 2 === 0 ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_RED)
        .setDepth(8000);
      this.scene.tweens.add({
        targets: sh,
        x: sh.x + Math.cos(ang) * 20,
        y: sh.y + Math.sin(ang) * 20,
        alpha: 0,
        duration: 320,
        onComplete: () => sh.destroy(),
      });
    }

    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0,
      duration: 200,
      onComplete: () => this.sprite.destroy(),
    });

    this.scene.onEnemyDefeated?.(this);
  }

  destroy() {
    this.alive = false;
    this.telegraphGfx?.destroy();
    this.hpBarGfx?.destroy();
    this.hintLabel?.destroy();
    this.sprite?.destroy();
  }
}

// =============================================================================
// 1. SUSSURRO DE TINTA (ÁGIL QUE ATACA DAS SOMBRAS)
// =============================================================================
export class SussurroTintaEnemy extends Cap2BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_sussurro', 'sussurro', {
      maxHp: opts.maxHp ?? 40,
      damage: opts.damage ?? 11,
      speed: opts.speed ?? 78,
    });
    this.nextShadowStepAt = scene.time.now + 2400;
    this.lungeDir = { x: 0, y: 0 };
    this.didHit = false;
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();

    const tgt = getAgroTarget(player);
    const dx = tgt.x - this.sprite.x;
    const dy = tgt.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) {
        this.state = 'chase';
        this.sprite.play('sussurro_idle', true);
      }
      return;
    }

    if (this.state === 'windup') {
      this.sprite.body.setVelocity(0, 0);
      if (time >= this.stateUntil) {
        this.state = 'lunge';
        this.stateUntil = time + 200;
        this.didHit = false;
        this.sprite.body.setVelocity(this.lungeDir.x * 210, this.lungeDir.y * 210);
      }
      return;
    }

    if (this.state === 'lunge') {
      if (!this.didHit && !tgt.isClone && dist < 21) {
        this.didHit = true;
        player.takeDamage(this.damage);
      }
      if (time >= this.stateUntil) {
        this.state = 'recover';
        this.stateUntil = time + 360;
        this.sprite.body.setVelocity(0, 0);
        this.sprite.play('sussurro_idle', true);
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
      this.stateUntil = time + 320;
      this.sprite.play('sussurro_attack', true);
      return;
    }

    // Salto pelas sombras
    if (time >= this.nextShadowStepAt && dist > 68) {
      this.nextShadowStepAt = time + 3400;
      this.sprite.setAlpha(0.35);
      this.scene.time.delayedCall(260, () => {
        if (!this.alive || !player?.sprite?.active) return;
        this.sprite.setAlpha(1);
        const ang = Math.atan2(dy, dx);
        const nx = Phaser.Math.Clamp(tgt.x - Math.cos(ang) * 32, 32, this.scene.physics.world.bounds.width - 32);
        const ny = Phaser.Math.Clamp(tgt.y - Math.sin(ang) * 32, 36, this.scene.physics.world.bounds.height - 32);
        this.sprite.setPosition(nx, ny);
      });
      return;
    }

    if (dist > 1) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
      this.sprite.setFlipX(dx < 0);
    }
  }
}

// =============================================================================
// 2. ESPECTRO DA DÚVIDA (INVULNERÁVEL DE FRENTE; DISTRAIR C/ ILUSÃO [V]!)
// =============================================================================
export class EspectroDuvidaEnemy extends Cap2BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_espectro', 'espectro', {
      maxHp: opts.maxHp ?? 56,
      damage: opts.damage ?? 13,
      speed: opts.speed ?? 44,
      weaknessHint: 'Ataque costas [V]',
    });
    this.nextShotAt = scene.time.now + 2000;
  }

  takeDamage(amount, dirX, dirY, knockback = 90, isCrit = false, isHeavy = false, attackerSprite = null) {
    if (!this.alive) return 0;

    // Verifica se o atacante está na FRENTE do Espectro (mesma direção para onde o Espectro olha)
    if (attackerSprite) {
      const toAttX = attackerSprite.x - this.sprite.x;
      const toAttY = attackerSprite.y - this.sprite.y;
      const len = Math.max(1, Math.hypot(toAttX, toAttY));
      const dot = (toAttX / len) * this.facingDir.x + (toAttY / len) * this.facingDir.y;
      if (dot > 0.25 && !isHeavy) {
        AudioSystem.playParry(this.scene);
        this.spawnPopup('BLINDADO! Use [V]', PALETTE.CYAN);
        return 0;
      }
      if (dot <= -0.1) {
        // Ataque pelas costas: dano dobrado crítico!
        return super.takeDamage(Math.round(amount * 1.8), dirX, dirY, knockback, true, true);
      }
    }

    return super.takeDamage(amount, dirX, dirY, knockback, isCrit, isHeavy);
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();

    const tgt = getAgroTarget(player);
    const dx = tgt.x - this.sprite.x;
    const dy = tgt.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 1) {
      this.facingDir = { x: dx / dist, y: dy / dist };
      this.sprite.setFlipX(dx < 0);
    }

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) {
        this.state = 'chase';
        this.sprite.play('espectro_idle', true);
      }
      return;
    }

    if (dist > 52) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    if (time >= this.nextShotAt) {
      this.nextShotAt = time + 2300;
      this.sprite.play('espectro_attack', true);
      const ang = Math.atan2(dy, dx);
      this.scene.spawnEnemyProjectile(
        this.sprite.x,
        this.sprite.y - 8,
        Math.cos(ang) * 125,
        Math.sin(ang) * 125,
        this.damage,
        PALETTE.CYAN
      );
      this.scene.time.delayedCall(260, () => {
        if (this.alive) this.sprite.play('espectro_idle', true);
      });
    }
  }
}

// =============================================================================
// 3. SENTINELA DE PAPEL CORTANTE (LEQUE DE FOLHAS AFIADAS EM ÁREA)
// =============================================================================
export class SentinelaPapelEnemy extends Cap2BaseEnemy {
  constructor(scene, x, y, opts = {}) {
    super(scene, x, y, 'enemy_papel_cortante', 'papel', {
      maxHp: opts.maxHp ?? 48,
      damage: opts.damage ?? 12,
      speed: opts.speed ?? 36,
    });
    this.nextFanAt = scene.time.now + 1900;
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) {
        this.state = 'chase';
        this.sprite.play('papel_idle', true);
      }
      return;
    }

    const tgt = getAgroTarget(player);
    const dx = tgt.x - this.sprite.x;
    const dy = tgt.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 85) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    if (time >= this.nextFanAt) {
      this.nextFanAt = time + 2400;
      this.sprite.play('papel_attack', true);
      const base = Math.atan2(dy, dx);
      [-0.32, 0, 0.32].forEach((off) => {
        const ang = base + off;
        this.scene.spawnEnemyProjectile(
          this.sprite.x,
          this.sprite.y - 6,
          Math.cos(ang) * 135,
          Math.sin(ang) * 135,
          this.damage,
          PALETTE.WHITE
        );
      });
      this.scene.time.delayedCall(250, () => {
        if (this.alive) this.sprite.play('papel_idle', true);
      });
    }
  }
}

// =============================================================================
// 4. MINI-CHEFE: O REFLEXO NO ESPELHO (COMBOS Z, X E PASSO ETÉREO C DE VITOR!)
// =============================================================================
export class ReflexoSombrioBoss extends Cap2BaseEnemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'reflexo_sombrio', 'reflexo_sombrio', {
      maxHp: 185,
      damage: 14,
      speed: 70,
      weaknessHint: 'Reflexo: Use [V]!',
      size: 32,
    });
    this.sprite.play('reflexo_sombrio_down_idle');
    this.nextActionAt = scene.time.now + 1200;
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) {
        this.state = 'chase';
        this.sprite.play('reflexo_sombrio_down_idle', true);
      }
      return;
    }

    const tgt = getAgroTarget(player);
    const dx = tgt.x - this.sprite.x;
    const dy = tgt.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 28) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
      this.sprite.setFlipX(dx < 0);
      this.sprite.play(Math.abs(dx) > Math.abs(dy) ? 'reflexo_sombrio_side_walk' : 'reflexo_sombrio_down_walk', true);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    if (time >= this.nextActionAt) {
      this.nextActionAt = time + 1450;
      const roll = Math.random();
      if (dist <= 38) {
        // Combo Z espelhado
        this.sprite.play('reflexo_sombrio_down_attack', true);
        AudioSystem.playShadowSlash(this.scene);
        if (!tgt.isClone && dist <= 34) {
          player.takeDamage(14);
        }
      } else if (roll < 0.55) {
        // Pacto Demoníaco X espelhado (longo alcance com aviso!)
        const ang = Math.atan2(dy, dx);
        this.telegraphGfx.clear().setVisible(true);
        this.telegraphGfx.lineStyle(2, PALETTE.BRIGHT_RED, 0.9);
        this.telegraphGfx.lineBetween(this.sprite.x, this.sprite.y - 6, this.sprite.x + Math.cos(ang) * 90, this.sprite.y - 6 + Math.sin(ang) * 90);
        this.scene.time.delayedCall(380, () => {
          this.telegraphGfx.setVisible(false);
          if (!this.alive) return;
          AudioSystem.playPact(this.scene);
          this.scene.spawnEnemyProjectile(this.sprite.x, this.sprite.y - 6, Math.cos(ang) * 175, Math.sin(ang) * 175, 17, PALETTE.BRIGHT_RED);
        });
      } else {
        // Passo Etéreo C + Bomba de Sombra espelhada!
        AudioSystem.playBlink(this.scene);
        const bx = this.sprite.x;
        const by = this.sprite.y;
        const warn = this.scene.add.circle(bx, by, 20, PALETTE.NEON_VIOLET, 0.35).setDepth(3);
        const nx = Phaser.Math.Clamp(tgt.x + (Math.random() > 0.5 ? 44 : -44), 48, 368);
        const ny = Phaser.Math.Clamp(tgt.y, 64, 210);
        this.sprite.setPosition(nx, ny);
        this.scene.time.delayedCall(450, () => {
          warn.destroy();
          if (!this.alive) return;
          AudioSystem.playExplosion(this.scene);
          if (Phaser.Math.Distance.Between(bx, by, player.sprite.x, player.sprite.y) <= 32) {
            player.takeDamage(15);
          }
        });
      }
    }
  }
}

// =============================================================================
// 5. CHEFE PRINCIPAL: O GUARDIÃO DO GRIMÓRIO (3 FASES + CÓPIAS + PILARES FASE 3!)
// =============================================================================
export class GuardiaoGrimorioBoss extends Cap2BaseEnemy {
  constructor(scene, x, y, isIllusionCopy = false) {
    super(scene, x, y, 'boss_guardiao', 'guardiao', {
      maxHp: 410,
      damage: 15,
      speed: isIllusionCopy ? 60 : 52,
      isGuardiaoBoss: !isIllusionCopy,
      isIllusionCopy,
      weaknessHint: isIllusionCopy ? '' : 'Guardião do Grimório',
      size: 48,
    });
    this.phase = 1;
    this.midPhase2Spoken = false;
    this.pactoPromptShown = false;
    this.nextActionAt = scene.time.now + 1300;
    this.nextCataclysmAt = scene.time.now + 7000;

    // Sombra real projetada no chão (única no Verdadeiro durante Fase 2 — O Labirinto das Ilusões!)
    this.realShadow = null;
    if (!isIllusionCopy) {
      this.realShadow = scene.add.ellipse(x, y + 2, 32, 10, PALETTE.BLACK, 0.85).setDepth(3);
      this.realShadow.setStrokeStyle(1, PALETTE.BRIGHT_GOLD, 0.55);
    }
  }

  update(time, player) {
    if (!this.alive || !player?.sprite?.active) return;
    syncEntityDepth(this.sprite);
    this.refreshBar();
    if (this.realShadow) {
      this.realShadow.setPosition(this.sprite.x, this.sprite.y + 2);
      this.realShadow.setVisible(this.state !== 'hidden');
    }

    if (this.state === 'hidden') {
      this.sprite.body.setVelocity(0, 0);
      return;
    }

    // Transições de Fase do Chefe
    if (!this.isIllusionCopy) {
      if (this.phase === 1 && this.hp <= this.maxHp * 0.65) {
        this.phase = 2;
        this.scene.triggerCap2BossPhase2?.(this);
        return;
      }
      if (this.phase === 2 && !this.midPhase2Spoken && this.hp <= this.maxHp * 0.48) {
        this.midPhase2Spoken = true;
        this.scene.triggerCap2BossPhase2MidDialog?.();
        return;
      }
      if (this.phase === 2 && this.hp <= this.maxHp * 0.30) {
        this.phase = 3;
        this.scene.triggerCap2BossPhase3?.(this);
        return;
      }
      if (this.phase === 3 && !this.pactoPromptShown && this.hp <= this.maxHp * 0.15) {
        this.pactoPromptShown = true;
        this.scene.triggerPactoSupremoReady?.();
      }
    }

    if (this.state === 'hurt') {
      if (time >= this.stateUntil) {
        this.state = 'chase';
        this.sprite.play(this.phase === 3 ? 'guardiao_phase3' : 'guardiao_idle', true);
      }
      return;
    }

    const tgt = getAgroTarget(player);
    const dx = tgt.x - this.sprite.x;
    const dy = tgt.y - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 34) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    // Fase 3: Cataclisma de Tela Inteira (exige subir em um Pilar com [C] Passo Etéreo!)
    if (!this.isIllusionCopy && this.phase === 3 && time >= this.nextCataclysmAt) {
      this.nextCataclysmAt = time + 9500;
      this.scene.triggerGuardiaoCataclysm?.(this);
      return;
    }

    if (time >= this.nextActionAt) {
      this.nextActionAt = time + (this.phase === 1 ? 1550 : 1350);
      this.sprite.play('guardiao_attack', true);

      if (dist <= 56) {
        // Golpe amplo com Alabarda de Tinta Sólida
        this.telegraphGfx.clear().setVisible(true);
        this.telegraphGfx.lineStyle(2, PALETTE.BRIGHT_GOLD, 0.9);
        this.telegraphGfx.strokeCircle(this.sprite.x, this.sprite.y - 6, 44);
        this.scene.time.delayedCall(380, () => {
          this.telegraphGfx.setVisible(false);
          if (!this.alive) return;
          AudioSystem.playHeavy(this.scene);
          if (!tgt.isClone && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y) <= 50) {
            player.takeDamage(this.isIllusionCopy ? 10 : this.damage);
          }
          if (this.alive) this.sprite.play(this.phase === 3 ? 'guardiao_phase3' : 'guardiao_idle', true);
        });
      } else if (!this.isIllusionCopy) {
        // Lanças de papel que emergem do chão!
        for (let i = 0; i < (this.phase === 3 ? 3 : 2); i += 1) {
          const sx = Phaser.Math.Clamp(tgt.x + (i - 0.5) * 44, 48, 368);
          const sy = Phaser.Math.Clamp(tgt.y + (i % 2 === 0 ? -12 : 16), 54, 240);
          this.spawnPaperSpike(sx, sy, player);
        }
      }
    }
  }

  spawnPaperSpike(tx, ty, player) {
    const warn = this.scene.add.circle(tx, ty, 16, PALETTE.BRIGHT_RED, 0.30).setDepth(3);
    warn.setStrokeStyle(1, PALETTE.BRIGHT_RED, 0.9);
    this.scene.tweens.add({
      targets: warn,
      scale: 0.72,
      duration: 620,
      onComplete: () => {
        warn.destroy();
        if (!this.alive) return;
        AudioSystem.playPage(this.scene);
        const spike = this.scene.add.sprite(tx, ty - 6, 'cap2_props', 13).setScale(1.7).setDepth(ty + 6);
        this.scene.tweens.add({ targets: spike, alpha: 0, y: '-=10', duration: 260, onComplete: () => spike.destroy() });
        if (player?.sprite?.active && Phaser.Math.Distance.Between(tx, ty, player.sprite.x, player.sprite.y) <= 22) {
          player.takeDamage(15);
        }
      },
    });
  }

  die(silent = false) {
    this.realShadow?.destroy();
    super.die(silent);
  }

  destroy() {
    this.realShadow?.destroy();
    super.destroy();
  }
}
