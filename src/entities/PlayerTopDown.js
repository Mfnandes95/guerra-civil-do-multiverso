/**
 * PlayerTopDown: Controlador Action RPG Top-Down (Zelda ALTTP / Chrono Trigger)
 * para Marcelo Lima, preservando fielmente todas as mecânicas do roteiro:
 * - Exploração com Shift para correr (e Xbox LB)
 * - Z (Xbox X): Combo 3 golpes com Espada Desenhada
 * - X (Xbox Y): Golpe Pesado / Lança Perfurante (após Missão Sec. 1)
 * - C (Xbox B): Esquiva com rastro de tinta (i-frames)
 * - V (Xbox RB): Escudo de Papel / Parry (rebate projéteis + Contra-Ataque de Tinta)
 * - Barra de Tinta (Mana) + Barra de Imaginação -> Dragaozinho [R / Q+E / Espaço / RT]
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { BaseCharacter } from './BaseCharacter.js';

export class PlayerTopDown extends BaseCharacter {
  constructor(scene, x, y, characterData, initialState = {}) {
    super(scene, x, y, characterData);

    this.hp = initialState.hp ?? characterData.stats.hp;
    this.maxHp = initialState.maxHp ?? characterData.stats.hp;
    this.ink = initialState.ink ?? 100;
    this.maxInk = initialState.maxInk ?? 100;
    this.ultimate = initialState.ultimate ?? 0;
    this.potions = initialState.potions ?? 2;
    this.isotonicos = initialState.isotonicos ?? 1;
    this.salgados = initialState.salgados ?? 1;
    this.cafes = initialState.cafes ?? 1;
    this.equipment = initialState.equipment || {};

    this.combatUnlocked = Boolean(initialState.combatUnlocked);
    this.invulnerableUntil = 0;
    this.attackCooldownUntil = 0;
    this.comboStep = 0;
    this.comboResetAt = 0;

    this.dodgeCooldownUntil = 0;
    this.dodgeActiveUntil = 0;
    this.dodgeVelocity = { x: 0, y: 0 };

    // Escudo de Papel / Parry
    this.shieldActiveUntil = 0;
    this.parryPerfectUntil = 0;
    this.shieldCooldownUntil = 0;

    this.shieldVisual = scene.add
      .sprite(x, y - 6, 'combat_fx', 4)
      .setVisible(false)
      .setAlpha(0.88)
      .setDepth(y + 2);
    if (scene.anims.exists('fx_shield')) {
      this.shieldVisual.play('fx_shield');
    }

    if (initialState.facing) {
      this.setDirection(initialState.facing);
      this.playAction('idle', true);
    }
  }

  getFacingVector() {
    switch (this.facing) {
      case 'up': return { x: 0, y: -1, angle: -Math.PI / 2 };
      case 'down': return { x: 0, y: 1, angle: Math.PI / 2 };
      case 'left': return { x: -1, y: 0, angle: Math.PI };
      case 'right':
      default: return { x: 1, y: 0, angle: 0 };
    }
  }

  isShieldActive(now = this.scene.time.now) {
    return now < this.shieldActiveUntil;
  }

  isParryWindow(now = this.scene.time.now) {
    return now < this.parryPerfectUntil;
  }

  update(time, keys, enemies = [], projectiles = [], onCombatAction = null) {
    if (!this.sprite.active) return;

    this.sprite.setDepth(this.sprite.y);

    // Atualiza visual do Escudo de Papel
    if (this.isShieldActive(time)) {
      this.shieldVisual
        .setVisible(true)
        .setTint(this.isParryWindow(time) ? PALETTE.BRIGHT_GOLD : PALETTE.CYAN)
        .setPosition(this.sprite.x, this.sprite.y - 6)
        .setDepth(this.sprite.y + 2);
    } else {
      this.shieldVisual.setVisible(false);
    }

    if (time < this.dodgeActiveUntil) {
      this.sprite.body.setVelocity(this.dodgeVelocity.x, this.dodgeVelocity.y);
      return;
    }

    if (this.isPerformingAction) {
      this.sprite.body.setVelocity(0, 0);
      // Permite cancelar animação de ataque com Esquiva [C] para maior fluidez!
      if (this.combatUnlocked && (Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel'))) {
        this.isPerformingAction = false;
        this.performDodge(0, 0, onCombatAction);
      }
      return;
    }

    // Movimento 8 direções + Shift para correr (ou LB no Xbox quando em exploração)
    let vx = 0;
    let vy = 0;
    if (keys.left.isDown || keys.a.isDown) vx -= 1;
    if (keys.right.isDown || keys.d.isDown) vx += 1;
    if (keys.up.isDown || keys.w.isDown) vy -= 1;
    if (keys.down.isDown || keys.s.isDown) vy += 1;

    if (vx === 0 && vy === 0) {
      const padVec = GamepadSystem.getMoveVector();
      vx = padVec.x;
      vy = padVec.y;
    }

    const isRunning = keys.shift?.isDown || (!this.combatUnlocked && GamepadSystem.isDown('sword'));
    const baseSpeed = isRunning ? 142 : 102;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const speed = baseSpeed * Math.min(1, len);
      this.sprite.body.setVelocity((vx / len) * speed, (vy / len) * speed);

      if (Math.abs(vx) > Math.abs(vy)) {
        this.setDirection(vx < 0 ? 'left' : 'right');
      } else {
        this.setDirection(vy < 0 ? 'up' : 'down');
      }
      this.playAction('walk');
    } else {
      this.sprite.body.setVelocity(0, 0);
      this.playAction('idle');
    }

    // Se combate ainda não despertou (Prólogo), permite apenas esquiva/itens rápidos se houver
    if (!this.combatUnlocked) return;

    // Reset de combo após janela
    if (time > this.comboResetAt) {
      this.comboStep = 0;
    }

    // Combate fiel ao roteiro: Z combo, X pesado/lança, C esquiva, V escudo/parry, 1 poção, 2 isotônico, R/Q+E/Espaço Dragaozinho
    const qePressed = (keys.q?.isDown && Phaser.Input.Keyboard.JustDown(keys.e))
      || (keys.e?.isDown && Phaser.Input.Keyboard.JustDown(keys.q));

    if (Phaser.Input.Keyboard.JustDown(keys.z) || GamepadSystem.justPressed('light')) {
      this.performComboAttack(enemies, onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.x) || GamepadSystem.justPressed('heavy')) {
      this.performHeavyOrLance(enemies, onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel')) {
      this.performDodge(vx, vy, onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.v) || GamepadSystem.justPressed('shield')) {
      this.performPaperShield(enemies, projectiles, onCombatAction);
    } else if (
      Phaser.Input.Keyboard.JustDown(keys.r) ||
      Phaser.Input.Keyboard.JustDown(keys.space) ||
      qePressed ||
      GamepadSystem.justPressed('ultimate')
    ) {
      this.performDragonUltimate(enemies, onCombatAction);
    }
  }

  performComboAttack(enemies, onCombatAction) {
    const now = this.scene.time.now;
    if (now < this.attackCooldownUntil) return;

    this.comboStep = (this.comboStep % 3) + 1;
    this.comboResetAt = now + 620;
    this.attackCooldownUntil = now + (this.comboStep === 3 ? 340 : 210);

    this.playAction('attack');
    AudioSystem.playSlash(this.scene);

    const dir = this.getFacingVector();
    const reach = this.comboStep === 3 ? 38 : 30;
    const fx = this.scene.add
      .sprite(this.sprite.x + dir.x * 16, this.sprite.y - 6 + dir.y * 16, 'combat_fx', 0)
      .setRotation(dir.angle)
      .setScale(this.comboStep === 3 ? 1.3 : 1.0)
      .setTint(this.comboStep === 3 ? PALETTE.BRIGHT_GOLD : PALETTE.CYAN)
      .setDepth(this.sprite.y + 8);
    fx.play('fx_slash');
    fx.once('animationcomplete', () => fx.destroy());

    const critChance = this.equipment?.luckyD20 ? 0.22 : 0.10;
    const isCrit = Math.random() < critChance;
    const mult = (this.comboStep === 3 ? 1.35 : 1.0) * (isCrit ? 1.5 : 1.0);
    const dmg = Math.round(this.data.stats.atk * mult);

    let hitAny = false;
    enemies.forEach((enemy) => {
      if (!enemy || !enemy.alive) return;
      const dx = enemy.sprite.x - this.sprite.x;
      const dy = enemy.sprite.y - this.sprite.y;
      const dist = Math.hypot(dx, dy);
      const dot = dist > 0.1 ? (dx * dir.x + dy * dir.y) / dist : 1;
      if (dist <= reach && (dot >= -0.2 || dist < 18)) {
        enemy.takeDamage(dmg, dx, dy, this.comboStep === 3 ? 150 : 95, isCrit, false);
        this.gainInk(12);
        this.gainUltimate(10);
        hitAny = true;
      }
    });

    if (hitAny) {
      this.scene.cameras.main.shake(55, 0.003);
      GamepadSystem.rumble(0.25, 45);
    }

    onCombatAction?.('light', hitAny);
  }

  performHeavyOrLance(enemies, onCombatAction) {
    const now = this.scene.time.now;
    if (now < this.attackCooldownUntil) return;

    const hasLance = Boolean(this.equipment?.lancaPerfurante);
    const useInk = this.ink >= 15;
    if (useInk) this.ink = Math.max(0, this.ink - 15);

    this.attackCooldownUntil = now + 460;
    this.comboStep = 0;
    this.playAction('attack');
    AudioSystem.playHeavy(this.scene);
    this.scene.cameras.main.shake(90, 0.005);

    const dir = this.getFacingVector();
    const reach = hasLance && useInk ? 56 : 40;
    const fx = this.scene.add
      .sprite(this.sprite.x + dir.x * 20, this.sprite.y - 6 + dir.y * 20, 'combat_fx', 0)
      .setRotation(dir.angle)
      .setScale(hasLance ? 1.55 : 1.35)
      .setTint(hasLance ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE)
      .setDepth(this.sprite.y + 8);
    fx.play('fx_slash');
    fx.once('animationcomplete', () => fx.destroy());

    const critChance = this.equipment?.luckyD20 ? 0.25 : 0.12;
    const isCrit = Math.random() < critChance;
    const dmg = Math.round(this.data.stats.atk * (hasLance ? 2.0 : 1.75) * (isCrit ? 1.5 : 1.0));

    let hitAny = false;
    enemies.forEach((enemy) => {
      if (!enemy || !enemy.alive) return;
      const dx = enemy.sprite.x - this.sprite.x;
      const dy = enemy.sprite.y - this.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= reach) {
        enemy.takeDamage(dmg, dx, dy, 210, true, true);
        this.gainUltimate(16);
        hitAny = true;
      }
    });

    if (hitAny) {
      GamepadSystem.rumble(0.55, 110);
    }

    onCombatAction?.('heavy', hitAny);
  }

  performDodge(inputVx, inputVy, onCombatAction) {
    const now = this.scene.time.now;
    if (now < this.dodgeCooldownUntil) return;

    this.dodgeCooldownUntil = now + 400;
    this.dodgeActiveUntil = now + 185;
    this.invulnerableUntil = now + 295;

    let dx = inputVx;
    let dy = inputVy;
    if (dx === 0 && dy === 0) {
      const f = this.getFacingVector();
      dx = f.x;
      dy = f.y;
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    this.dodgeVelocity = { x: dx * 215, y: dy * 215 };
    this.playAction('dodge');
    AudioSystem.playDodge(this.scene);

    for (let i = 0; i < 3; i += 1) {
      this.scene.time.delayedCall(i * 42, () => {
        if (!this.sprite.active) return;
        const ghost = this.scene.add
          .sprite(this.sprite.x, this.sprite.y, this.spriteKey, this.sprite.frame.name)
          .setOrigin(0.5, 0.85)
          .setFlipX(this.sprite.flipX)
          .setTint(PALETTE.CYAN)
          .setAlpha(0.45)
          .setDepth(this.sprite.y - 1);
        this.scene.tweens.add({
          targets: ghost,
          alpha: 0,
          duration: 180,
          onComplete: () => ghost.destroy(),
        });
      });
    }

    onCombatAction?.('dodge', true);
  }

  performPaperShield(enemies, projectiles, onCombatAction) {
    const now = this.scene.time.now;
    if (now < this.shieldCooldownUntil) return;

    this.shieldCooldownUntil = now + 620;
    this.shieldActiveUntil = now + 560;
    this.parryPerfectUntil = now + 300;
    AudioSystem.playConfirm(this.scene);

    // Rebater projéteis próximos imediatamente na ativação (Parry!)
    let parriedSomething = false;
    (projectiles || []).forEach((proj) => {
      if (!proj || !proj.active || proj.reflected) return;
      const d = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y - 6, proj.x, proj.y);
      if (d <= 44) {
        proj.reflected = true;
        proj.vx *= -1.6;
        proj.vy *= -1.6;
        proj.setTint?.(PALETTE.CYAN);
        parriedSomething = true;
      }
    });

    if (parriedSomething) {
      this.triggerParryFeedback(enemies);
    }

    onCombatAction?.('shield', parriedSomething);
  }

  triggerParryFeedback(enemies) {
    AudioSystem.playParry(this.scene);
    this.showFloatingTag('PARRY!', PALETTE.BRIGHT_GOLD);
    this.gainInk(20);
    this.gainUltimate(18);
    GamepadSystem.rumble(0.5, 95);

    if (this.equipment?.contraAtaqueTinta) {
      const shock = this.scene.add
        .circle(this.sprite.x, this.sprite.y - 4, 12, PALETTE.CYAN, 0.45)
        .setDepth(8000);
      this.scene.tweens.add({
        targets: shock,
        scale: 3.4,
        alpha: 0,
        duration: 240,
        onComplete: () => shock.destroy(),
      });
      enemies.forEach((enemy) => {
        if (!enemy || !enemy.alive) return;
        const dx = enemy.sprite.x - this.sprite.x;
        const dy = enemy.sprite.y - this.sprite.y;
        if (Math.hypot(dx, dy) <= 56) {
          enemy.takeDamage(18, dx, dy, 170, true, false);
          if (typeof enemy.stunUntil === 'number' || enemy.state) {
            enemy.state = 'hurt';
            enemy.stateUntil = this.scene.time.now + 700;
          }
        }
      });
    }
  }

  usePotion() {
    if (this.potions <= 0 || this.hp >= this.maxHp) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.potions -= 1;
    const heal = Math.min(55, this.maxHp - this.hp);
    this.hp += heal;
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag(`+${heal} HP`, PALETTE.LIME);
    return true;
  }

  useIsotonico() {
    if (this.isotonicos <= 0) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.isotonicos -= 1;
    const heal = Math.round(this.maxHp * 0.5);
    this.hp = Math.min(this.maxHp, this.hp + heal);
    this.ink = this.maxInk;
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag(`ISOTÔNICO! +${heal}HP`, PALETTE.CYAN);
    return true;
  }

  useSalgado() {
    if (this.salgados <= 0 || (this.hp >= this.maxHp && this.ink >= this.maxInk)) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.salgados -= 1;
    const heal = Math.min(40, this.maxHp - this.hp);
    this.hp += heal;
    this.ink = Math.min(this.maxInk, this.ink + 25);
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag(`SALGADO +${heal}HP`, PALETTE.BRIGHT_GOLD);
    return true;
  }

  useCafe() {
    if (this.cafes <= 0 || (this.ink >= this.maxInk && this.ultimate >= 100)) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.cafes -= 1;
    this.ink = Math.min(this.maxInk, this.ink + 60);
    this.gainUltimate(25);
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag('CAFÉ! +TINTA +IM', PALETTE.ORANGE);
    return true;
  }

  performDragonUltimate(enemies, onCombatAction) {
    // Permite invocar se Ultimate == 100 OU se um chefe final estiver em <= 12% HP (clímax do Ato IV!)
    const bossLowHp = enemies.some((e) => e.alive && e.isFinalBoss && e.hp <= e.maxHp * 0.14);
    if (this.ultimate < 100 && !bossLowHp) {
      if (enemies.some((e) => e.alive)) {
        AudioSystem.playCancel(this.scene);
        this.showFloatingTag('IMAGINAÇÃO < 100%', PALETTE.LIGHT_SILVER);
      }
      return false;
    }

    this.ultimate = 0;
    this.invulnerableUntil = this.scene.time.now + 1100;
    this.playAction('ultimate');
    AudioSystem.playDragon(this.scene);
    this.scene.cameras.main.flash(350, 92, 225, 230);
    this.scene.cameras.main.shake(320, 0.015);
    GamepadSystem.rumble(0.9, 260);

    // Dragão Oriental de Papel e Tinta Ciano atravessando a tela!
    const dragon = this.scene.add
      .sprite(this.sprite.x - 140, this.sprite.y - 12, 'dragon_ult', 0)
      .setScale(1.6)
      .setDepth(8500);
    if (this.scene.anims.exists('dragon_ult_fly')) {
      dragon.play('dragon_ult_fly');
    }

    this.scene.tweens.add({
      targets: dragon,
      x: this.sprite.x + 180,
      y: this.sprite.y - 26,
      duration: 900,
      ease: 'Cubic.easeInOut',
      onComplete: () => dragon.destroy(),
    });

    this.showFloatingTag('VAI, DRAGAOZINHO!', PALETTE.BRIGHT_GOLD);

    enemies.forEach((enemy) => {
      if (!enemy || !enemy.alive) return;
      const dx = enemy.sprite.x - this.sprite.x;
      const dy = enemy.sprite.y - this.sprite.y;
      if (Math.hypot(dx, dy) <= 185) {
        enemy.takeDamage(80, dx, dy, 240, true, true);
      }
    });

    onCombatAction?.('ultimate', true);
    return true;
  }

  gainInk(amount) {
    this.ink = Math.min(this.maxInk, this.ink + amount);
  }

  gainUltimate(amount) {
    this.ultimate = Math.min(100, this.ultimate + amount);
  }

  takeDamage(amount, isProjectile = false, attacker = null, enemies = []) {
    const now = this.scene.time.now;
    if (now < this.invulnerableUntil) return false;

    if (this.isShieldActive(now)) {
      if (this.isParryWindow(now)) {
        this.triggerParryFeedback(enemies);
        this.invulnerableUntil = now + 350;
        if (attacker?.alive && !isProjectile) {
          attacker.takeDamage(12, attacker.sprite.x - this.sprite.x, attacker.sprite.y - this.sprite.y, 140, false, false);
        }
        return false;
      }
      // Bloqueio normal reduz 75% do dano
      const reduced = Math.max(1, Math.round(amount * 0.25));
      this.hp = Math.max(0, this.hp - reduced);
      this.invulnerableUntil = now + 320;
      AudioSystem.playParry(this.scene);
      this.showFloatingTag(`BLOQ -${reduced}`, PALETTE.CYAN);
      return true;
    }

    // Aplica bônus de Defesa (Medalha do Sesc) & Terço do Alves (-15% dano sombrio)
    let finalDmg = amount;
    if (this.equipment?.tercoAlves) finalDmg *= 0.85;
    if (this.equipment?.medalSesc) finalDmg = Math.max(2, finalDmg - 3);
    finalDmg = Math.max(1, Math.round(finalDmg));

    this.invulnerableUntil = now + 520;
    this.hp = Math.max(0, this.hp - finalDmg);
    this.gainUltimate(12);
    AudioSystem.playHit(this.scene);
    this.showFloatingTag(`-${finalDmg}`, PALETTE.BRIGHT_RED);
    this.scene.cameras.main.shake(110, 0.006);
    GamepadSystem.rumble(0.65, 140);

    this.sprite.setTint(PALETTE.BRIGHT_RED);
    this.scene.time.delayedCall(140, () => {
      if (this.sprite.active) this.sprite.clearTint();
    });

    return true;
  }

  showFloatingTag(text, color) {
    const label = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 30, text, {
      color,
      originX: 0.5,
      depth: 8200,
      scrollFactor: 1,
    });
    this.scene.tweens.add({
      targets: [label.main, label.shadow].filter(Boolean),
      y: '-=16',
      alpha: 0,
      duration: 750,
      onComplete: () => label.destroy(),
    });
  }

  destroy() {
    this.shieldVisual?.destroy();
    this.sprite?.destroy();
  }
}
