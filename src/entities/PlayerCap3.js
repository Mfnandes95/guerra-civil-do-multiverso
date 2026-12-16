/**
 * PlayerCap3: Controlador Action RPG do Capítulo 3.
 * - Parte 1: Marcelo Alves (Z: Escudo Sagrado, X: Expulsão, C: Bênção, V/R: Bênção Divina)
 * - Parte 2: Troca Dinâmica entre os 5 Heróis [1..5 ou Q] (Dz, Alves, Andrey, Marcos, Felipe)
 *            + Sinergia de Equipe [R / Espaço / RT]
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { computeEntityDepth, syncEntityDepth } from '../rendering/RenderLayers.js';
import { configureFootHitbox } from '../rendering/WorldPhysicsManager.js';
import { triggerCombatImpact } from '../rendering/CameraEffectsController.js';
import { CAMERA_EVENTS } from '../rendering/MultiverseCameraController.js';

export const CAP3_ROSTER = [
  { id: 'lima', name: 'Dz', spriteKey: 'marcelo_lima', atk: 16, spd: 112, defMult: 1.0, color: PALETTE.CYAN },
  { id: 'alves', name: 'M. Alves', spriteKey: 'npc_marcelo_alves', atk: 15, spd: 102, defMult: 0.85, color: PALETTE.BRIGHT_GOLD },
  { id: 'andrey', name: 'Andrey', spriteKey: 'npc_andrey', atk: 15, spd: 110, defMult: 1.0, color: PALETTE.SKY_HORIZON },
  { id: 'marcos', name: 'Marcos', spriteKey: 'npc_marcos', atk: 18, spd: 126, defMult: 1.0, color: PALETTE.BRIGHT_GREEN },
  { id: 'felipe', name: 'Felipe', spriteKey: 'npc_felipe', atk: 13, spd: 96, defMult: 0.60, color: PALETTE.HERO_BLUE_LIGHT },
];

export class PlayerCap3 {
  constructor(scene, x, y, opts = {}) {
    this.scene = scene;
    this.part = opts.part || 1; // 1 = Alves solo | 2 = Troca 5 heróis
    this.rosterIndex = this.part === 1 ? 1 : 0; // 1 = Alves, 0 = Dz
    this.facing = opts.facing || 'up';

    this.maxHp = opts.maxHp ?? 145;
    this.hp = Math.min(this.maxHp, opts.hp ?? this.maxHp);
    this.ultimate = opts.ultimate ?? 0;
    this.potions = opts.potions ?? 3;
    this.salgados = opts.salgados ?? 1;
    this.rosarioBonus = Boolean(opts.rosarioBonus);
    this.caliceBonus = Boolean(opts.caliceBonus);

    this.combatUnlocked = Boolean(opts.combatUnlocked);
    this.invulnerableUntil = 0;
    this.attackCooldownUntil = 0;
    this.shieldActiveUntil = 0;
    this.healCooldownUntil = 0;

    const activeHero = this.getActiveHero();
    this.sprite = scene.physics.add.sprite(x, y, activeHero.spriteKey, 0);
    this.sprite.setCollideWorldBounds(true);
    configureFootHitbox(this.sprite, {
      frameWidth: 32,
      frameHeight: 32,
      widthRatio: 0.42,
      heightRatio: 0.44,
      maxWidth: 12,
      bottomPadding: 2,
      originY: 0.85,
    });
    syncEntityDepth(this.sprite);

    this.shieldGfx = scene.add.circle(x, y - 6, 17, PALETTE.BRIGHT_GOLD, 0.25).setVisible(false).setDepth(8100);
    this.shieldGfx.setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95);
  }

  getActiveHero() {
    return CAP3_ROSTER[this.rosterIndex] || CAP3_ROSTER[1];
  }

  switchHero(index) {
    if (this.part !== 2) return;
    if (index < 0 || index >= CAP3_ROSTER.length || index === this.rosterIndex) return;
    this.rosterIndex = index;
    const h = this.getActiveHero();
    this.sprite.setTexture(h.spriteKey, 0);
    AudioSystem.playConfirm(this.scene);
    this.showFloatingTag(`${h.name}!`, h.color);
    this.scene.events?.emit?.(CAMERA_EVENTS.CHARACTER_SWITCHED, {
      characterId: h.id,
      sprite: this.sprite,
    });
    this.scene.refreshHud?.();
  }

  setDirection(dir) {
    this.facing = dir;
    this.sprite.setFlipX(dir === 'left');
  }

  getFacingVector() {
    switch (this.facing) {
      case 'up': return { x: 0, y: -1 };
      case 'down': return { x: 0, y: 1 };
      case 'left': return { x: -1, y: 0 };
      case 'right':
      default: return { x: 1, y: 0 };
    }
  }

  isShieldActive(now = this.scene.time.now) {
    return now < this.shieldActiveUntil;
  }

  update(time, keys, enemies = [], projectiles = []) {
    if (!this.sprite.active) return;
    const elev = this.sprite.getData?.('elevation') || 0;
    syncEntityDepth(this.sprite, elev);

    if (this.isShieldActive(time)) {
      this.shieldGfx
        .setVisible(true)
        .setPosition(this.sprite.x, this.sprite.y - 6)
        .setDepth(computeEntityDepth(this.sprite.y, elev, 4));
    } else {
      this.shieldGfx.setVisible(false);
    }

    // Troca de heróis na Parte 2 [1..5 ou Q]
    if (this.part === 2) {
      if (Phaser.Input.Keyboard.JustDown(keys.one)) this.switchHero(0);
      else if (Phaser.Input.Keyboard.JustDown(keys.two)) this.switchHero(1);
      else if (Phaser.Input.Keyboard.JustDown(keys.three)) this.switchHero(2);
      else if (Phaser.Input.Keyboard.JustDown(keys.four)) this.switchHero(3);
      else if (Phaser.Input.Keyboard.JustDown(keys.five)) this.switchHero(4);
      else if (Phaser.Input.Keyboard.JustDown(keys.q)) this.switchHero((this.rosterIndex + 1) % CAP3_ROSTER.length);
    }

    let vx = 0;
    let vy = 0;
    if (keys.left.isDown || keys.a.isDown) vx -= 1;
    if (keys.right.isDown || keys.d.isDown) vx += 1;
    if (keys.up.isDown || keys.w.isDown) vy -= 1;
    if (keys.down.isDown || keys.s.isDown) vy += 1;
    if (vx === 0 && vy === 0) {
      const p = GamepadSystem.getMoveVector();
      vx = p.x;
      vy = p.y;
    }

    const hero = this.getActiveHero();
    const spd = (keys.shift?.isDown ? hero.spd * 1.32 : hero.spd);
    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      this.sprite.body.setVelocity((vx / len) * spd, (vy / len) * spd);
      if (Math.abs(vx) > Math.abs(vy)) this.setDirection(vx < 0 ? 'left' : 'right');
      else this.setDirection(vy < 0 ? 'up' : 'down');
      const dirKey = this.facing === 'left' || this.facing === 'right' ? 'side' : this.facing;
      const walkKey = `${hero.spriteKey}_${dirKey}_walk`;
      if (this.scene.anims.exists(walkKey)) this.sprite.play(walkKey, true);
    } else {
      this.sprite.body.setVelocity(0, 0);
      const dirKey = this.facing === 'left' || this.facing === 'right' ? 'side' : this.facing;
      const idleKey = `${hero.spriteKey}_${dirKey}_idle`;
      if (this.scene.anims.exists(idleKey)) this.sprite.play(idleKey, true);
    }

    if (!this.combatUnlocked) return;

    if (Phaser.Input.Keyboard.JustDown(keys.z) || GamepadSystem.justPressed('light')) {
      if (this.part === 1) this.useSacredShield(projectiles);
      else this.performLightAttack(enemies);
    } else if (Phaser.Input.Keyboard.JustDown(keys.x) || GamepadSystem.justPressed('heavy')) {
      this.performSpecialAttack(enemies);
    } else if (Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel')) {
      if (this.part === 1 || hero.id === 'alves') this.useBlessingHeal();
      else this.performDodge(vx, vy);
    } else if (
      Phaser.Input.Keyboard.JustDown(keys.v) ||
      Phaser.Input.Keyboard.JustDown(keys.r) ||
      Phaser.Input.Keyboard.JustDown(keys.space) ||
      GamepadSystem.justPressed('ultimate')
    ) {
      this.performUltimate(enemies);
    }
  }

  useSacredShield(projectiles) {
    const now = this.scene.time.now;
    this.shieldActiveUntil = now + 680;
    AudioSystem.playParry(this.scene);
    this.showFloatingTag('ESCUDO SAGRADO!', PALETTE.BRIGHT_GOLD);
    (projectiles || []).forEach((p) => {
      if (!p.sprite?.active || p.reflected) return;
      if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, p.sprite.x, p.sprite.y) <= 46) {
        p.reflected = true;
        p.sprite.body.setVelocity(-p.sprite.body.velocity.x * 1.6, -p.sprite.body.velocity.y * 1.6);
        p.sprite.setTint(PALETTE.BRIGHT_GOLD);
        this.gainUltimate(18);
      }
    });
  }

  performLightAttack(enemies) {
    const now = this.scene.time.now;
    if (now < this.attackCooldownUntil) return;
    this.attackCooldownUntil = now + 240;
    const hero = this.getActiveHero();
    AudioSystem.playSlash(this.scene);

    const dir = this.getFacingVector();
    const fx = this.scene.add.circle(this.sprite.x + dir.x * 18, this.sprite.y - 6 + dir.y * 18, 12, hero.color, 0.55).setDepth(8100);
    this.scene.tweens.add({ targets: fx, scale: 1.7, alpha: 0, duration: 180, onComplete: () => fx.destroy() });

    const bonus = (hero.id === 'alves' && this.caliceBonus) ? 1.2 : 1.0;
    const dmg = Math.round(hero.atk * bonus);
    enemies.forEach((e) => {
      if (!e?.alive) return;
      const dx = e.sprite.x - this.sprite.x;
      const dy = e.sprite.y - this.sprite.y;
      if (Math.hypot(dx, dy) <= 42) {
        e.takeDamage(dmg, dx, dy, 100, false, '');
        this.gainUltimate(12);
      }
    });
  }

  performSpecialAttack(enemies) {
    const now = this.scene.time.now;
    if (now < this.attackCooldownUntil) return;
    this.attackCooldownUntil = now + 460;
    const hero = this.getActiveHero();
    AudioSystem.playHeavy(this.scene);
    this.scene.cameras.main.shake(90, 0.005);

    const specialTag = hero.id === 'andrey' ? 'andrey_break' : '';
    const color = hero.id === 'andrey' ? PALETTE.CYAN : (this.part === 1 || hero.id === 'alves' ? PALETTE.BRIGHT_GOLD : hero.color);
    const label = hero.id === 'andrey' ? 'PROBABILIDADE ZERO!' : (this.part === 1 || hero.id === 'alves' ? 'EXPULSÃO!' : 'GOLPE ESPECIAL!');
    this.showFloatingTag(label, color);

    const wave = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 14, color, 0.42).setDepth(8100);
    this.scene.tweens.add({ targets: wave, scale: 4.2, alpha: 0, duration: 280, onComplete: () => wave.destroy() });

    const dmg = Math.round(hero.atk * 1.9 * (this.caliceBonus && hero.id === 'alves' ? 1.2 : 1.0));
    enemies.forEach((e) => {
      if (!e?.alive) return;
      const dx = e.sprite.x - this.sprite.x;
      const dy = e.sprite.y - this.sprite.y;
      if (Math.hypot(dx, dy) <= 72) {
        e.takeDamage(dmg, dx, dy, 160, true, specialTag);
        this.gainUltimate(18);
      }
    });
  }

  useBlessingHeal() {
    const now = this.scene.time.now;
    if (now < this.healCooldownUntil) {
      AudioSystem.playCancel(this.scene);
      return;
    }
    this.healCooldownUntil = now + 3800;
    const baseHeal = this.rosarioBonus ? 40 : 30;
    const heal = Math.min(this.maxHp - this.hp, baseHeal);
    this.hp += heal;
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag(`BÊNÇÃO +${heal} HP`, PALETTE.LIME);
  }

  performDodge(vx, vy) {
    const now = this.scene.time.now;
    if (now < this.attackCooldownUntil) return;
    this.invulnerableUntil = now + 320;
    const f = (vx === 0 && vy === 0) ? this.getFacingVector() : { x: vx, y: vy };
    const len = Math.max(1, Math.hypot(f.x, f.y));
    this.sprite.x = Phaser.Math.Clamp(this.sprite.x + (f.x / len) * 32, 24, this.scene.physics.world.bounds.width - 24);
    this.sprite.y = Phaser.Math.Clamp(this.sprite.y + (f.y / len) * 32, 24, this.scene.physics.world.bounds.height - 24);
    AudioSystem.playDodge(this.scene);
  }

  performUltimate(enemies) {
    const bossReady = enemies.some((e) => e.alive && e.isBoss && e.phase === 3);
    if (this.ultimate < 100 && !bossReady) {
      AudioSystem.playCancel(this.scene);
      this.showFloatingTag('ULTIMATE < 100%', PALETTE.LIGHT_SILVER);
      return;
    }
    this.ultimate = 0;
    this.invulnerableUntil = this.scene.time.now + 1200;
    AudioSystem.playDragon(this.scene);
    this.scene.cameras.main.flash(360, 255, 225, 77);
    this.scene.cameras.main.shake(320, 0.014);

    const ultText = this.part === 1 ? 'BÊNÇÃO DIVINA!!' : 'SINERGIA DE EQUIPE!!';
    this.showFloatingTag(ultText, PALETTE.BRIGHT_GOLD);

    const burst = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 18, PALETTE.BRIGHT_GOLD, 0.55).setDepth(8300);
    this.scene.tweens.add({ targets: burst, scale: 8, alpha: 0, duration: 500, onComplete: () => burst.destroy() });

    enemies.forEach((e) => {
      if (!e?.alive) return;
      const dmg = (e.isBoss && e.phase === 3) ? Math.max(120, e.hp + 10) : 110;
      e.takeDamage(dmg, e.sprite.x - this.sprite.x, e.sprite.y - this.sprite.y, 180, true, 'andrey_break');
    });
  }

  usePotion() {
    if (this.potions <= 0 || this.hp >= this.maxHp) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.potions -= 1;
    const heal = Math.min(60, this.maxHp - this.hp);
    this.hp += heal;
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag(`+${heal} HP`, PALETTE.LIME);
    return true;
  }

  useSalgado() {
    if (this.salgados <= 0 || this.hp >= this.maxHp) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.salgados -= 1;
    const heal = Math.min(45, this.maxHp - this.hp);
    this.hp += heal;
    this.gainUltimate(25);
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag(`SALGADO +${heal}HP`, PALETTE.BRIGHT_GOLD);
    return true;
  }

  gainUltimate(val) {
    this.ultimate = Math.min(100, this.ultimate + val);
  }

  takeDamage(amount) {
    const now = this.scene.time.now;
    if (now < this.invulnerableUntil) return false;
    if (this.isShieldActive(now)) {
      AudioSystem.playParry(this.scene);
      this.showFloatingTag('BLOQUEADO!', PALETTE.BRIGHT_GOLD);
      this.gainUltimate(14);
      this.invulnerableUntil = now + 350;
      return false;
    }
    const hero = this.getActiveHero();
    const dmg = Math.max(1, Math.round(amount * hero.defMult));
    this.hp = Math.max(0, this.hp - dmg);
    this.invulnerableUntil = now + 520;
    this.gainUltimate(14);
    AudioSystem.playHit(this.scene);
    this.showFloatingTag(`-${dmg}`, PALETTE.BRIGHT_RED);
    triggerCombatImpact(this.scene, 'hurt');
    return true;
  }

  showFloatingTag(text, color) {
    const lbl = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 30, text, {
      color,
      originX: 0.5,
      depth: 8200,
      scrollFactor: 1,
    });
    this.scene.tweens.add({
      targets: [lbl.main, lbl.shadow].filter(Boolean),
      y: '-=16',
      alpha: 0,
      duration: 720,
      onComplete: () => lbl.destroy(),
    });
  }

  destroy() {
    this.shieldGfx?.destroy();
    this.sprite?.destroy();
  }
}
