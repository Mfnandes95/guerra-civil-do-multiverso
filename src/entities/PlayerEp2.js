/**
 * PlayerEp2: Controlador Action RPG do EPISÓDIO 2 — ACRELÂNDIA.
 * Suporta troca instantânea [1..7 ou Q] entre os 7 heróis:
 *   1: Marcos (Líder Tático)
 *   2: Marcelo Lima (Escudo de Papel / Desenho)
 *   3: Marcelo Vitor (Grimório Controlado — Área Sombria)
 *   4: Marcelo Alves (Fé / Purificação & Cura)
 *   5: Vitor (Punho Sísmico — Quebra Blindagem)
 *   6: Felipe (Escudo Pesado — Alta Defesa)
 *   7: Boleto (Desbloqueado no Cap. 2 — Chicote Elástico & Escudo de Borracha)
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';

export const EP2_ROSTER = [
  { id: 'marcos', name: 'Marcos', spriteKey: 'npc_marcos', atk: 18, spd: 126, defMult: 0.95, range: 34, color: PALETTE.BRIGHT_GREEN },
  { id: 'lima', name: 'M. Lima', spriteKey: 'marcelo_lima', atk: 16, spd: 116, defMult: 0.95, range: 32, color: PALETTE.CYAN },
  { id: 'm_vitor', name: 'M. Vitor', spriteKey: 'marcelo_vitor', atk: 20, spd: 114, defMult: 1.0, range: 40, color: PALETTE.BRIGHT_PURPLE },
  { id: 'alves', name: 'M. Alves', spriteKey: 'npc_marcelo_alves', atk: 15, spd: 106, defMult: 0.85, range: 34, color: PALETTE.BRIGHT_GOLD },
  { id: 'vitor', name: 'Vitor', spriteKey: 'npc_vitor', atk: 21, spd: 100, defMult: 0.85, range: 32, color: PALETTE.ORANGE },
  { id: 'felipe', name: 'Felipe', spriteKey: 'npc_felipe', atk: 14, spd: 98, defMult: 0.60, range: 30, color: PALETTE.HERO_BLUE_LIGHT },
  { id: 'boleto', name: 'Boleto', spriteKey: 'npc_random', atk: 17, spd: 122, defMult: 0.90, range: 58, color: PALETTE.LIME },
];

export class PlayerEp2 {
  constructor(scene, x, y, opts = {}) {
    this.scene = scene;
    this.rosterIndex = 0; // Marcos começa como líder tático
    this.boletoUnlocked = Boolean(opts.boletoUnlocked);
    this.facing = opts.facing || 'down';

    this.maxHp = opts.maxHp ?? 160;
    this.hp = Math.min(this.maxHp, opts.hp ?? this.maxHp);
    this.ultimate = opts.ultimate ?? 0;
    this.potions = opts.potions ?? 4;

    this.felipeArmor = Boolean(opts.felipeArmor);
    this.marcosOverload = Boolean(opts.marcosOverload);
    this.amuletoVisao = Boolean(opts.amuletoVisao);

    this.combatUnlocked = Boolean(opts.combatUnlocked);
    this.invulnerableUntil = 0;
    this.attackCooldownUntil = 0;
    this.shieldActiveUntil = 0;
    this.healCooldownUntil = 0;

    const active = this.getActiveHero();
    this.sprite = scene.physics.add.sprite(x, y, active.spriteKey, 0);
    this.sprite.setScale(0.85);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setOrigin(0.5, 0.85);
    this.sprite.body.setSize(10, 10);
    this.sprite.body.setOffset(11, 18);

    this.shieldGfx = scene.add.circle(x, y - 6, 18, PALETTE.CYAN, 0.25).setVisible(false).setDepth(8100);
    this.shieldGfx.setStrokeStyle(2, PALETTE.CYAN, 0.95);
  }

  getUnlockedCount() {
    return this.boletoUnlocked ? 7 : 6;
  }

  getActiveHero() {
    return EP2_ROSTER[this.rosterIndex] || EP2_ROSTER[0];
  }

  switchHero(index) {
    const maxIdx = this.getUnlockedCount();
    if (index < 0 || index >= maxIdx || index === this.rosterIndex) return;
    this.rosterIndex = index;
    const h = this.getActiveHero();
    this.sprite.setTexture(h.spriteKey, 0);
    this.sprite.clearTint();
    if (h.id === 'boleto') this.sprite.setTint(0x98ff98);
    AudioSystem.playConfirm(this.scene);
    this.showFloatingTag(`${h.name}!`, h.color);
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
    this.sprite.setDepth(this.sprite.y);
    const hero = this.getActiveHero();

    // Troca de heróis 1..7 ou Q
    for (let i = 0; i < 7; i += 1) {
      const k = keys[`n${i + 1}`];
      if (k && Phaser.Input.Keyboard.JustDown(k)) {
        if (i === 6 && !this.boletoUnlocked) {
          UIBuilder.showToast(this.scene, 'Liberte Boleto no Porão da Prefeitura!', PALETTE.ORANGE, 48);
        } else {
          this.switchHero(i);
        }
      }
    }
    if (keys.q && Phaser.Input.Keyboard.JustDown(keys.q)) {
      this.switchHero((this.rosterIndex + 1) % this.getUnlockedCount());
    }

    // Movimento 8 direções
    let vx = 0;
    let vy = 0;
    const padMove = GamepadSystem.getMoveVector?.() || { x: 0, y: 0 };
    if (keys.left.isDown || keys.a.isDown || padMove.x < -0.25) vx = -1;
    else if (keys.right.isDown || keys.d.isDown || padMove.x > 0.25) vx = 1;
    if (keys.up.isDown || keys.w.isDown || padMove.y < -0.25) vy = -1;
    else if (keys.down.isDown || keys.s.isDown || padMove.y > 0.25) vy = 1;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      this.sprite.body.setVelocity((vx / len) * hero.spd, (vy / len) * hero.spd);
      if (Math.abs(vx) >= Math.abs(vy)) this.setDirection(vx < 0 ? 'left' : 'right');
      else this.setDirection(vy < 0 ? 'up' : 'down');
    } else {
      this.sprite.body.setVelocity(0, 0);
    }

    // Escudo / Passo Tático visual
    const shieldOn = this.isShieldActive(time);
    this.shieldGfx.setVisible(shieldOn);
    if (shieldOn) {
      this.shieldGfx.setPosition(this.sprite.x, this.sprite.y - 6);
      this.shieldGfx.setStrokeStyle(2, hero.color, 0.95);
      // Refletir projéteis de plasma (especialmente com Boleto / Lima / Felipe)
      projectiles.forEach((p) => {
        if (!p.reflected && p.sprite?.active) {
          const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y - 4, p.sprite.x, p.sprite.y);
          if (dist <= 24) {
            p.reflected = true;
            p.vx = -p.vx * 1.35;
            p.vy = -p.vy * 1.35;
            p.sprite.setTint(PALETTE.LIME);
            AudioSystem.playParry(this.scene);
            this.showFloatingTag(hero.id === 'boleto' ? 'BORRACHA!' : 'APARADO!', PALETTE.LIME);
          }
        }
      });
    }

    if (!this.combatUnlocked) return;

    // [H] Poção de Cura rápida
    if (keys.h && Phaser.Input.Keyboard.JustDown(keys.h)) {
      this.usePotion();
    }

    // [Z] Corte Veloz / Chicote Elástico
    if ((Phaser.Input.Keyboard.JustDown(keys.z) || GamepadSystem.justPressed('attack')) && time >= this.attackCooldownUntil) {
      this.performLightAttack(time, enemies);
    }

    // [X] Impacto Sísmico (quebra blindagem / dano pesado)
    if ((Phaser.Input.Keyboard.JustDown(keys.x) || GamepadSystem.justPressed('heavy')) && time >= this.attackCooldownUntil) {
      this.performHeavyAttack(time, enemies);
    }

    // [C] Passo Tático / Escudo de Borracha / Escudo de Papel / Bênção
    if ((Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('dodge')) && time >= this.shieldActiveUntil) {
      this.performDefenseOrDodge(time);
    }

    // [R / Space] Ultimate Coletiva / Elasticidade Estratégica
    if ((Phaser.Input.Keyboard.JustDown(keys.r) || Phaser.Input.Keyboard.JustDown(keys.space)) && this.ultimate >= 100) {
      this.performUltimate(enemies);
    }
  }

  performLightAttack(time, enemies) {
    const hero = this.getActiveHero();
    this.attackCooldownUntil = time + (hero.id === 'marcos' ? 220 : 260);
    AudioSystem.playSlash(this.scene);

    const dir = this.getFacingVector();
    const cx = this.sprite.x + dir.x * (hero.range * 0.55);
    const cy = this.sprite.y - 6 + dir.y * (hero.range * 0.55);

    const arc = this.scene.add.circle(cx, cy, hero.id === 'boleto' ? 22 : 16, hero.color, 0.35).setDepth(8200);
    this.scene.tweens.add({ targets: arc, alpha: 0, scale: 1.4, duration: 150, onComplete: () => arc.destroy() });

    const critMult = hero.id === 'marcos' && this.marcosOverload ? 1.35 : 1.0;
    enemies.forEach((e) => {
      if (!e.alive) return;
      const dist = Phaser.Math.Distance.Between(cx, cy, e.sprite.x, e.sprite.y - 4);
      if (dist <= hero.range) {
        const dmg = Math.round(hero.atk * critMult);
        e.takeDamage(dmg, dir.x, dir.y, hero.id === 'boleto' ? -70 : 80, critMult > 1, hero.id);
        this.addUltimate(this.amuletoVisao ? 12 : 8);
      }
    });
  }

  performHeavyAttack(time, enemies) {
    const hero = this.getActiveHero();
    this.attackCooldownUntil = time + 460;
    AudioSystem.playHeavy(this.scene);

    const radius = hero.id === 'm_vitor' || hero.id === 'alves' ? 56 : 44;
    const wave = this.scene.add.circle(this.sprite.x, this.sprite.y - 4, radius, hero.color, 0.32).setDepth(8200);
    wave.setStrokeStyle(2, PALETTE.WHITE, 0.9);
    this.scene.tweens.add({ targets: wave, alpha: 0, scale: 1.25, duration: 240, onComplete: () => wave.destroy() });

    const dir = this.getFacingVector();
    enemies.forEach((e) => {
      if (!e.alive) return;
      const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y);
      if (dist <= radius + 12) {
        const dmg = Math.round(hero.atk * 1.55);
        e.takeDamage(dmg, dir.x, dir.y, 130, true, 'heavy_break');
        this.addUltimate(this.amuletoVisao ? 16 : 12);
      }
    });
  }

  performDefenseOrDodge(time) {
    const hero = this.getActiveHero();
    AudioSystem.playDodge(this.scene);
    this.shieldActiveUntil = time + 650;
    this.invulnerableUntil = time + 420;

    if (hero.id === 'alves' && time >= this.healCooldownUntil) {
      this.healCooldownUntil = time + 6000;
      this.hp = Math.min(this.maxHp, this.hp + 28);
      this.showFloatingTag('+28 FÉ!', PALETTE.BRIGHT_GOLD);
      this.scene.refreshHud?.();
    } else if (hero.id === 'boleto') {
      this.showFloatingTag('ESCUDO BORRACHA!', PALETTE.LIME);
    } else if (hero.id === 'lima') {
      this.showFloatingTag('ESCUDO PAPEL!', PALETTE.CYAN);
    } else {
      const dir = this.getFacingVector();
      this.sprite.body.setVelocity(dir.x * 240, dir.y * 240);
      this.showFloatingTag('PASSO TÁTICO!', hero.color);
    }
  }

  performUltimate(enemies) {
    this.ultimate = 0;
    AudioSystem.playUltimate(this.scene);
    this.scene.cameras.main.flash(260, 120, 220, 255);
    const label = this.boletoUnlocked ? 'ELASTICIDADE ESTRATÉGICA!' : 'ULTIMATE COLETIVA!';
    this.showFloatingTag(label, PALETTE.BRIGHT_GOLD);

    const ring = this.scene.add.circle(this.sprite.x, this.sprite.y, 90, PALETTE.CYAN, 0.35).setDepth(8300);
    ring.setStrokeStyle(3, PALETTE.BRIGHT_GOLD, 1);
    this.scene.tweens.add({ targets: ring, alpha: 0, scale: 1.5, duration: 420, onComplete: () => ring.destroy() });

    enemies.forEach((e) => {
      if (!e.alive) return;
      e.takeDamage(72, 0, 0, 140, true, 'ultimate');
    });
    this.scene.refreshHud?.();
  }

  addUltimate(amount) {
    this.ultimate = Math.min(100, this.ultimate + amount);
    this.scene.refreshHud?.();
  }

  takeDamage(amount) {
    const now = this.scene.time.now;
    if (now < this.invulnerableUntil) return;
    if (this.isShieldActive(now)) {
      AudioSystem.playParry(this.scene);
      this.showFloatingTag('BLOQUEADO!', PALETTE.CYAN);
      return;
    }
    const hero = this.getActiveHero();
    let mult = hero.defMult;
    if (hero.id === 'felipe' && this.felipeArmor) mult *= 0.75;
    const dmg = Math.max(1, Math.round(amount * mult));
    this.hp = Math.max(0, this.hp - dmg);
    this.invulnerableUntil = now + 520;
    AudioSystem.playHit(this.scene);
    this.scene.cameras.main.shake(100, 0.008);
    this.showFloatingTag(`-${dmg}`, PALETTE.BRIGHT_RED);
    this.scene.refreshHud?.();
  }

  usePotion() {
    if (this.potions <= 0 || this.hp >= this.maxHp) return false;
    this.potions -= 1;
    this.hp = Math.min(this.maxHp, this.hp + 70);
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag('+70 HP!', PALETTE.LIME);
    this.scene.refreshHud?.();
    return true;
  }

  showFloatingTag(text, color = PALETTE.WHITE) {
    const t = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 24, text, {
      color,
      originX: 0.5,
      depth: 9000,
    });
    this.scene.tweens.add({
      targets: t,
      y: t.y - 16,
      alpha: 0,
      duration: 620,
      onComplete: () => t.destroy(),
    });
  }
}
