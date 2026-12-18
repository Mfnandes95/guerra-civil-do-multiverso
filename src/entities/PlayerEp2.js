/**
 * PlayerEp2: Controlador Action-RPG 2D (SNES 16-bit) do EPISÓDIO 2 — ACRELÂNDIA: CINZAS E ESTÁTICA.
 *
 * Controles:
 * - WASD / Setas: Mover | Shift: Correr | E / Enter: Interagir
 * - Z: Combo Básico (3 hits rápidos)
 * - X: Ataque Pesado / Quebra de Guarda
 * - C: Esquiva (i-frames)
 * - V: Habilidade Especial / Defesa / Parry (única por personagem)
 * - T: Sinergia de Dupla (consome 50% da barra de energia da equipe)
 * - R: Ultimate Coletiva (consome 100% da barra de energia da equipe)
 * - 1..8 (ou Q): Troca instantânea entre os 8 heróis
 * - H: Poção de Cura (restaura 50% HP)
 */

import { PALETTE } from '../data/palette.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { PartyManager } from '../systems/PartyManager.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { computeEntityDepth, syncEntityDepth } from '../rendering/RenderLayers.js';
import { configureFootHitbox } from '../rendering/WorldPhysicsManager.js';
import { triggerCombatImpact } from '../rendering/CameraEffectsController.js';
import { CAMERA_EVENTS } from '../rendering/MultiverseCameraController.js';

export class PlayerEp2 {
  constructor(scene, x, y, partyManager, opts = {}) {
    this.scene = scene;
    this.party = partyManager;
    this.facing = opts.facing || 'down';
    this.combatUnlocked = Boolean(opts.combatUnlocked);

    // Timers de combate e estados
    this.invulnerableUntil = 0;
    this.attackCooldownUntil = 0;
    this.dodgeCooldownUntil = 0;
    this.specialCooldownUntil = 0;
    this.shieldActiveUntil = 0;
    this.parryWindowUntil = 0;
    this.guardReductionUntil = 0; // Acerola Bloqueio Improvisado (80% redução)
    this.isCrouching = false;     // Furtividade na Praça do Caos (Cena 03: Ctrl / C)

    // Combo de 3 hits [Z]
    this.comboStep = 0;
    this.comboResetAt = 0;

    // Sprite principal animado (mesmo padrão 1:1 do Episódio 1)
    PartyManager.ensureSprites(scene);
    const active = this.party.getActiveMember();
    this.sprite = scene.physics.add.sprite(x, y, active.spriteKey, 0);
    this.sprite.setScale(1.0);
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

    // Sombra elíptica nos pés (idêntica à BaseCharacter do Episódio 1)
    this.groundShadow = scene.add.ellipse(x, y + 1, 14, 6, 0x0f0e17, 0.44).setDepth(computeEntityDepth(y, 0, -2));
    this._nextDustAt = 0;

    // Aliado tático de apoio (IA básica que acompanha o jogador e auxilia em combate — escala 1:1 sem perda de nitidez)
    const allyMember = this.party.getTacticalAllyMember();
    this.allySprite = scene.add.sprite(x - 18, y + 6, allyMember.spriteKey, 0)
      .setScale(1.0)
      .setOrigin(0.5, 0.85)
      .setAlpha(0.96);
    syncEntityDepth(this.allySprite);
    this.allyShadow = scene.add.ellipse(x - 18, y + 7, 12, 5, 0x0f0e17, 0.36).setDepth(computeEntityDepth(y + 6, 0, -2));
    this.allyNextAttackAt = 0;

    // Efeito visual de escudo/parry (mesmo padrão combat_fx do Episódio 1)
    this.shieldGfx = scene.add.circle(x, y - 6, 18, PALETTE.CYAN, 0.25).setVisible(false).setDepth(8100);
    this.shieldGfx.setStrokeStyle(2, PALETTE.CYAN, 0.95);
    this.playAnim('idle');
  }

  setCutsceneLock(locked) {
    if (locked && this.sprite?.body) {
      this.sprite.body.setVelocity(0, 0);
      this.playAnim('idle');
    }
  }

  setVisible(visible) {
    this.sprite?.setVisible(visible);
    this.groundShadow?.setVisible(visible);
    this.allySprite?.setVisible(visible);
    this.allyShadow?.setVisible(visible);
  }

  getActiveHero() {
    return this.party.getActiveMember();
  }

  getUnlockedCount() {
    return this.party.getUnlockedCount();
  }

  get hp() {
    return this.party.getActiveMember().hp;
  }

  get maxHp() {
    return this.party.getActiveMember().maxHp;
  }

  get teamEnergy() {
    return this.party.teamEnergy;
  }

  get potions() {
    return this.party.potions;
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

  playAnim(action = 'idle') {
    const hero = this.getActiveHero();
    const dirKey = this.facing === 'left' || this.facing === 'right' ? 'side' : this.facing;
    const animKey = `${hero.spriteKey}_${dirKey}_${action}`;
    if (this.scene.anims.exists(animKey)) {
      if (this.sprite.anims.currentAnim?.key !== animKey || action === 'attack') {
        this.sprite.anims.play(animKey, true);
      }
    }
  }

  switchHero(index, opts) {
    const res = this.party.switchToIndex(index, opts);
    if (res.reason === 'down') {
      UIBuilder.showToast(this.scene, `${res.member.shortName} está caído! Volta em ${res.secondsLeft}s (ou use poção).`, PALETTE.ORANGE, 48);
    }
    if (!res.ok) {
      if (res.reason === 'locked' && index === 7) {
        UIBuilder.showToast(this.scene, 'Resgate Boleto no Subsolo da Prefeitura [Cap. 2]!', PALETTE.ORANGE, 48);
      }
      return false;
    }

    const h = res.member;
    this.sprite.setTexture(h.spriteKey, 0);
    this.sprite.clearTint();
    this.playAnim('idle');
    this.scene.events?.emit?.(CAMERA_EVENTS.CHARACTER_SWITCHED, {
      characterId: h.id,
      sprite: this.sprite,
    });

    // Efeito visual de transição na troca de personagem
    const flashRing = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 16, h.color, 0.48).setDepth(8350);
    flashRing.setStrokeStyle(2, PALETTE.WHITE, 0.9);
    this.scene.tweens.add({
      targets: flashRing,
      scale: 1.7,
      alpha: 0,
      duration: 220,
      onComplete: () => flashRing.destroy(),
    });

    // Atualiza aliado tático
    const allyMember = this.party.getTacticalAllyMember();
    if (this.allySprite?.active && allyMember) {
      this.allySprite.setTexture(allyMember.spriteKey, 0);
    }

    AudioSystem.playConfirm(this.scene);
    this.showFloatingTag(`[${h.slot}] ${h.shortName}!`, h.color);
    this.scene.refreshHud?.();
    return true;
  }

  isShieldActive(now = this.scene.time.now) {
    return now < this.shieldActiveUntil;
  }

  isParryActive(now = this.scene.time.now) {
    return now < this.parryWindowUntil;
  }

  update(time, keys, enemies = [], projectiles = []) {
    if (!this.sprite.active) return;
    const elev = this.sprite.getData?.('elevation') || 0;
    syncEntityDepth(this.sprite, elev);
    if (this.groundShadow?.active) {
      this.groundShadow
        .setPosition(this.sprite.x, this.sprite.y + 1)
        .setDepth(computeEntityDepth(this.sprite.y, elev, -2))
        .setVisible(this.sprite.visible);
    }
    const hero = this.getActiveHero();

    // 1. Troca dinâmica de personagens [1..8] ou [Q]
    for (let i = 0; i < 8; i += 1) {
      const k = keys[`n${i + 1}`];
      if (k && Phaser.Input.Keyboard.JustDown(k)) {
        this.switchHero(i);
      }
    }
    if ((keys.q && Phaser.Input.Keyboard.JustDown(keys.q)) || GamepadSystem.justPressed('back')) {
      const next = this.party.getNextAliveIndex();
      this.switchHero(next);
    }

    // 2. Movimentação 8 direções + Correr [Shift]
    let vx = 0;
    let vy = 0;
    const padMove = GamepadSystem.getMoveVector?.() || { x: 0, y: 0 };
    if (keys.left.isDown || keys.a.isDown || padMove.x < -0.25) vx = -1;
    else if (keys.right.isDown || keys.d.isDown || padMove.x > 0.25) vx = 1;
    if (keys.up.isDown || keys.w.isDown || padMove.y < -0.25) vy = -1;
    else if (keys.down.isDown || keys.s.isDown || padMove.y > 0.25) vy = 1;

    const isRunning = Boolean(keys.shift?.isDown || GamepadSystem.isDown('sword'));
    const moveSpd = isRunning ? hero.runSpd : hero.spd;

    // Furtividade / Agachar na exploração urbana (Cena 03: Ctrl ou C)
    this.isCrouching = Boolean(!this.scene.inBattle && (keys.ctrl?.isDown || keys.c?.isDown));
    const effSpd = this.isCrouching ? Math.round(moveSpd * 0.58) : moveSpd;
    this.sprite.setAlpha(this.isCrouching ? 0.68 : 1);

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      this.sprite.body.setVelocity((vx / len) * effSpd, (vy / len) * effSpd);
      if (Math.abs(vx) >= Math.abs(vy)) this.setDirection(vx < 0 ? 'left' : 'right');
      else this.setDirection(vy < 0 ? 'up' : 'down');
      if (time >= this.attackCooldownUntil - 60) this.playAnim('walk');
      // Poeira nos passos ao correr (padrão Episódio 1)
      if (isRunning && time >= this._nextDustAt) {
        this._nextDustAt = time + 150;
        const dust = this.scene.add.circle(this.sprite.x, this.sprite.y, 2, 0xfff3c4, 0.55).setDepth(this.sprite.y - 1);
        this.scene.tweens.add({ targets: dust, y: dust.y - 4, scale: 1.8, alpha: 0, duration: 240, onComplete: () => dust.destroy() });
      }
    } else {
      this.sprite.body.setVelocity(0, 0);
      if (time >= this.attackCooldownUntil - 60) this.playAnim('idle');
    }

    // 3. Atualiza IA tática do aliado de apoio
    this.updateTacticalAlly(time, enemies);

    // 4. Escudo / Parry / Reflexão de Projéteis
    const shieldOn = this.isShieldActive(time) || time < this.guardReductionUntil;
    this.shieldGfx.setVisible(shieldOn);
    if (shieldOn) {
      this.shieldGfx.setPosition(this.sprite.x, this.sprite.y - 6);
      this.shieldGfx.setStrokeStyle(2, hero.color, 0.95);
      if (this.isShieldActive(time) && (hero.id === 'lima' || hero.id === 'boleto' || hero.id === 'alves' || hero.id === 'andrey')) {
        projectiles.forEach((p) => {
          if (!p.fromPlayer && !p.reflected && p.sprite?.active) {
            const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y - 4, p.sprite.x, p.sprite.y);
            if (dist <= 28) {
              p.reflected = true;
              p.fromPlayer = true;
              p.vx = -p.vx * 1.5;
              p.vy = -p.vy * 1.5;
              p.sprite.setTint(hero.id === 'andrey' ? PALETTE.SKY_HORIZON : PALETTE.LIME);
              AudioSystem.playParry(this.scene);
              this.party.addEnergy(12);
              const tag = hero.id === 'andrey' ? 'BARREIRA JURÍDICA!' : (hero.id === 'boleto' ? 'ESCUDO BORRACHA!' : 'PARRY!');
              this.showFloatingTag(tag, hero.id === 'andrey' ? PALETTE.SKY_HORIZON : PALETTE.LIME);
              this.scene.refreshHud?.();
            }
          }
        });
      }
    }

    // [H] Poção de Cura (50% HP)
    if ((keys.h && Phaser.Input.Keyboard.JustDown(keys.h)) || GamepadSystem.justPressed('potion')) {
      this.usePotion();
    }

    if (!this.combatUnlocked) return;

    // [Z] Combo Básico (3 hits rápidos)
    if ((Phaser.Input.Keyboard.JustDown(keys.z) || GamepadSystem.justPressed('light')) && time >= this.attackCooldownUntil) {
      this.performBasicCombo(time, enemies);
    }

    // [X] Ataque Pesado / Quebra de Guarda
    if ((Phaser.Input.Keyboard.JustDown(keys.x) || GamepadSystem.justPressed('heavy')) && time >= this.attackCooldownUntil) {
      this.performHeavyAttack(time, enemies);
    }

    // [C] Esquiva (i-frames)
    if ((Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel')) && time >= this.dodgeCooldownUntil) {
      this.performDodge(time);
    }

    // [V] Habilidade Especial / Defesa / Parry
    if ((Phaser.Input.Keyboard.JustDown(keys.v) || GamepadSystem.justPressed('shield')) && time >= this.specialCooldownUntil) {
      this.performSpecial(time, enemies);
    }

    // [T] Sinergia de Dupla (consome 50% energia)
    if ((keys.t && Phaser.Input.Keyboard.JustDown(keys.t)) || GamepadSystem.justPressed('synergy')) {
      if (this.party.canUseSynergy()) {
        this.performDuoSynergy(time, enemies);
      } else {
        UIBuilder.showToast(this.scene, 'Sinergia [T] requer 50% de Energia da Equipe!', PALETTE.ORANGE, 48);
      }
    }

    // [R / Space] Ultimate Coletiva (consome 100% energia)
    if ((Phaser.Input.Keyboard.JustDown(keys.r) || Phaser.Input.Keyboard.JustDown(keys.space) || GamepadSystem.justPressed('ultimate')) && this.party.canUseUltimate()) {
      this.performCollectiveUltimate(enemies);
    }
  }

  updateTacticalAlly(time, enemies) {
    if (!this.allySprite?.active) return;
    const allyMember = this.party.getTacticalAllyMember();
    if (!allyMember) return;
    const allyElev = this.sprite.getData?.('elevation') || 0;
    syncEntityDepth(this.allySprite, allyElev);
    if (this.allyShadow?.active) {
      this.allyShadow
        .setPosition(this.allySprite.x, this.allySprite.y + 1)
        .setDepth(computeEntityDepth(this.allySprite.y, allyElev, -2))
        .setVisible(this.allySprite.visible);
    }

    // Segue o jogador suavemente com leve deslocamento
    const targetX = this.sprite.x + (this.facing === 'right' ? -20 : 20);
    const targetY = this.sprite.y + 8;
    const dx = targetX - this.allySprite.x;
    const dy = targetY - this.allySprite.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 6) {
      this.allySprite.x += dx * 0.08;
      this.allySprite.y += dy * 0.08;
      this.allySprite.setFlipX(dx < 0);
    }

    // Ataque tático básico contra inimigos próximos em batalha
    if (this.combatUnlocked && enemies.length > 0 && time >= this.allyNextAttackAt) {
      const target = enemies.find(
        (e) => e.alive && !e.isBoss && Phaser.Math.Distance.Between(this.allySprite.x, this.allySprite.y, e.sprite.x, e.sprite.y) <= 58
      );
      if (target) {
        this.allyNextAttackAt = time + 2200;
        const fx = this.scene.add.circle(target.sprite.x, target.sprite.y - 6, 10, allyMember.color, 0.45).setDepth(8200);
        this.scene.tweens.add({ targets: fx, alpha: 0, scale: 1.5, duration: 160, onComplete: () => fx.destroy() });
        target.takeDamage(Math.max(4, Math.round(allyMember.atk * 0.45)), 0, 0, 30, false, allyMember.id);
      }
    }
  }

  /**
   * [Z] Combo Básico de 3 hits rápidos.
   */
  performBasicCombo(time, enemies) {
    const hero = this.getActiveHero();
    if (time > this.comboResetAt) this.comboStep = 0;
    const step = this.comboStep;
    this.comboStep = (this.comboStep + 1) % 3;
    this.comboResetAt = time + 580;

    const hitMult = step === 2 ? 1.38 : step === 1 ? 1.12 : 1.0;
    this.attackCooldownUntil = time + (step === 2 ? 290 : 185);
    this.playAnim('attack');
    AudioSystem.playSlash(this.scene);

    const dir = this.getFacingVector();
    const baseAtk = this.party.getEffectiveAtk(hero);

    // Boleto [8]: ESTICA OS BRAÇOS DE VERDADE para atacar, puxar inimigos e arrancar cristais!
    if (hero.id === 'boleto') {
      const reach = step === 2 ? 86 : step === 1 ? 76 : 72;
      const dual = step === 2;
      const handSide = step === 1 ? -1 : 1;

      // Verifica se há cristal do Prefeito por perto para esticar diretamente nele
      let crystalTarget = null;
      enemies.forEach((e) => {
        if (typeof e.pullCrystal === 'function' && Array.isArray(e.wallCrystals)) {
          const intact = e.wallCrystals
            .filter((c) => c.intact)
            .sort((a, b) => Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, a.x, a.y) - Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, b.x, b.y));
          const found = intact[0];
          if (found && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, found.x, found.y) <= 145) {
            crystalTarget = { x: found.x, y: found.y };
            e.pullCrystal(found, 48);
          }
        }
      });

      if (crystalTarget) {
        this.animateBoletoElasticArmToPoint(crystalTarget.x, crystalTarget.y, { dual: true });
      } else {
        this.animateBoletoElasticArm(dir, reach, { dual, handSide });
      }

      const endX = this.sprite.x + dir.x * reach;
      const endY = this.sprite.y - 8 + dir.y * reach;
      const armLine = new Phaser.Geom.Line(this.sprite.x, this.sprite.y - 8, endX, endY);
      enemies.forEach((e) => {
        if (!e.alive) return;
        const closest = Phaser.Geom.Line.GetNearestPoint(armLine, new Phaser.Geom.Point(e.sprite.x, e.sprite.y - 6));
        const dist = Phaser.Math.Distance.Between(closest.x, closest.y, e.sprite.x, e.sprite.y - 6);
        if (dist <= 24) {
          const dmg = Math.round(baseAtk * hitMult);
          e.takeDamage(dmg, dir.x, dir.y, -110, step === 2, 'boleto');
          // Puxa o inimigo na direção de Boleto junto com a retração do braço!
          if (!e.isBoss && e.sprite?.active && e.speed > 0) {
            const pullX = Phaser.Math.Linear(e.sprite.x, this.sprite.x + dir.x * 22, 0.45);
            const pullY = Phaser.Math.Linear(e.sprite.y, this.sprite.y + dir.y * 22, 0.45);
            this.scene.tweens.add({ targets: e.sprite, x: pullX, y: pullY, duration: 150, ease: 'Quad.easeOut' });
          }
          this.party.addEnergy(8);
        }
      });
      this.scene.refreshHud?.();
      return;
    }

    // Andrey [6] e Mv [7]: disparam projéteis rápidos à distância
    if (hero.id === 'andrey' || hero.id === 'mv') {
      const orbColor = hero.id === 'mv' ? PALETTE.BRIGHT_PURPLE : PALETTE.ORANGE;
      const proj = this.scene.add.circle(this.sprite.x + dir.x * 10, this.sprite.y - 6 + dir.y * 10, 4, orbColor, 1).setDepth(8250);
      this.scene.projectiles.push({
        sprite: proj,
        vx: dir.x * 240,
        vy: dir.y * 240,
        damage: Math.round(baseAtk * hitMult),
        fromPlayer: true,
        reflected: false,
        tag: hero.id,
        bornAt: time,
      });
      return;
    }

    const cx = this.sprite.x + dir.x * (hero.range * 0.58);
    const cy = this.sprite.y - 6 + dir.y * (hero.range * 0.58);
    const radius = hero.id === 'boleto' ? 24 : step === 2 ? 22 : 16;

    const arc = this.scene.add.circle(cx, cy, radius, hero.color, 0.38).setDepth(8200);
    this.scene.tweens.add({ targets: arc, alpha: 0, scale: 1.4, duration: 150, onComplete: () => arc.destroy() });

    let dmgMult = hitMult;
    let specialTag = hero.id;
    let isCrit = step === 2;

    // Alves com espada carregada pelo Golpe da Graça
    if (hero.id === 'alves' && hero.holyCharge) {
      hero.holyCharge = false;
      dmgMult *= 2.0;
      specialTag = 'holy_purify';
      isCrit = true;
      this.showFloatingTag('LUZ TEMPLÁRIA!', PALETTE.BRIGHT_GOLD);
    }

    // Jason Krueger efeitos de forma
    let knockback = hero.id === 'boleto' ? -95 : step === 2 ? 115 : 65;
    if (hero.id === 'jason' && hero.jasonBuff === 'knockback') knockback = 160;
    if (hero.id === 'jason' && hero.jasonBuff === 'crit') { dmgMult *= 1.3; isCrit = true; }

    enemies.forEach((e) => {
      if (!e.alive) return;
      const dist = Phaser.Math.Distance.Between(cx, cy, e.sprite.x, e.sprite.y - 4);
      if (dist <= hero.range) {
        const dmg = Math.round(baseAtk * dmgMult);
        e.takeDamage(dmg, dir.x, dir.y, knockback, isCrit, specialTag);
        if (hero.id === 'jason' && hero.jasonBuff === 'stun' && step === 2) {
          e.applyStun(1200, 'ATORDOADO!', PALETTE.BRIGHT_GREEN);
        }
        this.party.addEnergy(7);
      }
    });
    this.scene.refreshHud?.();
  }

  /**
   * [X] Ataque Pesado / Quebra de Guarda.
   */
  performHeavyAttack(time, enemies) {
    const hero = this.getActiveHero();
    this.attackCooldownUntil = time + 440;
    this.playAnim('attack');
    AudioSystem.playHeavy(this.scene);

    const radius = hero.id === 'marya' || hero.id === 'acerola' ? 54 : 44;
    const wave = this.scene.add.circle(this.sprite.x, this.sprite.y - 4, radius, hero.color, 0.32).setDepth(8200);
    wave.setStrokeStyle(2, PALETTE.WHITE, 0.9);
    this.scene.tweens.add({ targets: wave, alpha: 0, scale: 1.25, duration: 240, onComplete: () => wave.destroy() });

    const dir = this.getFacingVector();
    const baseAtk = this.party.getEffectiveAtk(hero);
    const specialTag = hero.id === 'acerola'
      ? 'acerola_heavy'
      : hero.id === 'alves' && hero.holyCharge
        ? 'holy_purify'
        : hero.id === 'marya'
          ? 'electric'
          : 'heavy_break';

    if (hero.id === 'alves' && hero.holyCharge) hero.holyCharge = false;

    // Boleto [8]: varredura giratória 360° esticando os dois braços!
    if (hero.id === 'boleto') {
      this.animateBoletoHelicopter(68);
      enemies.forEach((e) => {
        if (typeof e.pullCrystal === 'function') e.pullCrystal(this.sprite, 108);
      });
    }

    enemies.forEach((e) => {
      if (!e.alive) return;
      const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y);
      if (dist <= radius + 12) {
        const dmg = Math.round(baseAtk * (hero.id === 'acerola' ? 1.85 : 1.55));
        e.takeDamage(dmg, dir.x, dir.y, 135, true, specialTag);
        this.party.addEnergy(12);
      }
    });
    this.scene.refreshHud?.();
  }

  /**
   * [C] Esquiva com invencibilidade temporária (i-frames).
   */
  performDodge(time) {
    const hero = this.getActiveHero();
    this.dodgeCooldownUntil = time + 520;
    this.invulnerableUntil = time + 380;
    AudioSystem.playDodge(this.scene);

    const dir = this.getFacingVector();
    this.sprite.body.setVelocity(dir.x * 260, dir.y * 260);
    const ghost = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 12, hero.color, 0.45).setDepth(8150);
    this.scene.tweens.add({ targets: ghost, alpha: 0, scale: 0.6, duration: 220, onComplete: () => ghost.destroy() });
    this.showFloatingTag('ESQUIVA!', hero.color);
  }

  /**
   * [V] Habilidade Especial / Defesa / Parry (única para cada um dos 8 heróis).
   */
  performSpecial(time, enemies) {
    const hero = this.getActiveHero();
    const dir = this.getFacingVector();
    this.specialCooldownUntil = time + 1200;

    switch (hero.id) {
      case 'lima': {
        // Escudo de Papel: bloqueia projéteis e reflete no tempo exato (Parry)
        this.shieldActiveUntil = time + 650;
        this.parryWindowUntil = time + 360;
        AudioSystem.playParry(this.scene);
        this.showFloatingTag('ESCUDO DE PAPEL!', PALETTE.CYAN);
        break;
      }
      case 'acerola': {
        // Bloqueio da Manopla v2.0 + Hack de TI (Cena 06)
        this.guardReductionUntil = time + 1200;
        AudioSystem.playParry(this.scene);
        this.showFloatingTag('MANOPLA V2.0 + HACK!', PALETTE.ORANGE);
        this.scene.onSpecialUsedInWorld?.('acerola_hack', this.sprite);
        break;
      }
      case 'jason': {
        // Mutação Aleatória: alterna Espada, Martelo e Lança com efeito imediato
        const mut = this.party.mutateJasonWeapon();
        AudioSystem.playConfirm(this.scene);
        this.showFloatingTag(mut.label, PALETTE.BRIGHT_GREEN);
        const fx = this.scene.add.circle(this.sprite.x + dir.x * 24, this.sprite.y - 6 + dir.y * 24, 34, PALETTE.BRIGHT_GREEN, 0.35).setDepth(8250);
        this.scene.tweens.add({ targets: fx, alpha: 0, scale: 1.4, duration: 240, onComplete: () => fx.destroy() });
        enemies.forEach((e) => {
          if (!e.alive) return;
          if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= 60) {
            const mult = mut.effect === 'crit' ? 1.8 : 1.25;
            e.takeDamage(Math.round(hero.atk * mult), dir.x, dir.y, mut.effect === 'knockback' ? 170 : 80, mut.effect === 'crit', 'jason');
            if (mut.effect === 'stun') e.applyStun(1800, 'HOLO-MARTELO!', PALETTE.BRIGHT_GREEN);
            this.party.addEnergy(10);
          }
        });
        break;
      }
      case 'marya': {
        // Descarga Voltaica: paralisa inimigos em área por 2.5 segundos
        this.specialCooldownUntil = time + 2600;
        AudioSystem.playHeavy(this.scene);
        const radius = this.party.maryaElectricUpgrade ? 96 : 74;
        const bolt = this.scene.add.circle(this.sprite.x, this.sprite.y - 4, radius, 0x66f0ff, 0.35).setDepth(8250);
        bolt.setStrokeStyle(2, PALETTE.WHITE, 1);
        this.scene.tweens.add({ targets: bolt, alpha: 0, scale: 1.2, duration: 300, onComplete: () => bolt.destroy() });
        this.showFloatingTag('DESCARGA VOLTAICA!', 0x66f0ff);
        enemies.forEach((e) => {
          if (!e.alive) return;
          if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= radius + 12) {
            e.takeDamage(Math.round(this.party.getEffectiveAtk(hero) * 1.35), 0, 0, 30, true, 'electric');
            e.applyStun(2500, 'PARALISADO 2.5s!', 0x66f0ff);
            this.party.addEnergy(10);
          }
        });
        // Interação com puzzle da cela de Boleto
        this.scene.onSpecialUsedInWorld?.('marya_electric', this.sprite);
        break;
      }
      case 'alves': {
        // Golpe da Graça: restaura HP do esquadrão (25% base / 40% com bênção do Poço), ergue escudo e carrega espada sagrada
        const healPct = this.party.alvesFaithUpgrade ? 0.40 : 0.25;
        this.specialCooldownUntil = time + 3500;
        this.shieldActiveUntil = time + 1100;
        hero.holyCharge = true;
        this.party.healSquadPercent(healPct);
        AudioSystem.playPotion(this.scene);
        const aura = this.scene.add.circle(this.sprite.x, this.sprite.y - 4, 68, PALETTE.BRIGHT_GOLD, 0.35).setDepth(8250);
        aura.setStrokeStyle(2, PALETTE.WHITE, 1);
        this.scene.tweens.add({ targets: aura, alpha: 0, scale: 1.35, duration: 360, onComplete: () => aura.destroy() });
        this.showFloatingTag(`GOLPE DA GRAÇA! +${Math.round(healPct * 100)}% HP`, PALETTE.BRIGHT_GOLD);
        // Purifica o Prefeito Corrompido (alcance amplo na sala quando PURIFIABLE!)
        enemies.forEach((e) => {
          if (!e.alive) return;
          const maxRange = e.bossState === 'PURIFIABLE' ? 280 : 96;
          if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= maxRange) {
            e.takeDamage(Math.round(hero.atk * 1.4), 0, 0, 50, true, 'holy_purify');
          }
        });
        this.scene.refreshHud?.();
        break;
      }
      case 'andrey': {
        // Barreira Jurídica: reflete projéteis de Medeiros (Fase 1) e reduz defesa inimiga!
        this.specialCooldownUntil = time + 1500;
        this.shieldActiveUntil = time + 900;
        this.parryWindowUntil = time + 540;
        AudioSystem.playParry(this.scene);
        this.showFloatingTag('BARREIRA JURÍDICA!', PALETTE.SKY_HORIZON);
        const rune = this.scene.add.circle(this.sprite.x + dir.x * 12, this.sprite.y - 6 + dir.y * 12, 6, PALETTE.SKY_HORIZON, 0.95).setDepth(8260);
        rune.setStrokeStyle(2, PALETTE.WHITE, 1);
        this.scene.projectiles.push({
          sprite: rune,
          vx: dir.x * 210,
          vy: dir.y * 210,
          damage: Math.round(hero.atk * 1.15),
          fromPlayer: true,
          reflected: false,
          applyMagicDebuff: true,
          tag: 'andrey_rune',
          bornAt: time,
        });
        this.scene.onSpecialUsedInWorld?.('andrey_hack', this.sprite);
        break;
      }
      case 'mv': {
        // Pacto Demoníaco (após Cena 07) ou Disparo de Sucata
        this.specialCooldownUntil = time + 2000;
        const hasPact = Boolean(this.party.mvGrimoirePact);
        AudioSystem.playHeavy(this.scene);
        this.showFloatingTag(hasPact ? 'PACTO DEMONÍACO!' : 'CANHÃO DE SUCATA!', PALETTE.BRIGHT_PURPLE);
        const beamLen = hasPact ? 195 : 165;
        const endX = this.sprite.x + dir.x * beamLen;
        const endY = this.sprite.y - 6 + dir.y * beamLen;
        const gfx = this.scene.add.graphics().setDepth(8270);
        gfx.lineStyle(hasPact ? 7 : 5, hasPact ? 0xd946ef : PALETTE.BRIGHT_PURPLE, 0.94);
        gfx.lineBetween(this.sprite.x, this.sprite.y - 6, endX, endY);
        gfx.lineStyle(2, PALETTE.WHITE, 1);
        gfx.lineBetween(this.sprite.x, this.sprite.y - 6, endX, endY);
        this.scene.tweens.add({ targets: gfx, alpha: 0, duration: 260, onComplete: () => gfx.destroy() });

        const line = new Phaser.Geom.Line(this.sprite.x, this.sprite.y - 6, endX, endY);
        enemies.forEach((e) => {
          if (!e.alive) return;
          const closest = Phaser.Geom.Line.GetNearestPoint(line, new Phaser.Geom.Point(e.sprite.x, e.sprite.y - 6));
          const dist = Phaser.Math.Distance.Between(closest.x, closest.y, e.sprite.x, e.sprite.y - 6);
          if (dist <= (hasPact ? 28 : 22)) {
            const mult = hasPact ? 2.15 : 1.75;
            e.takeDamage(Math.round(hero.atk * mult), dir.x, dir.y, 110, true, hasPact ? 'mv_pact' : 'mv_laser');
            this.party.addEnergy(12);
          }
        });
        break;
      }
      case 'boleto': {
        // Escudo de Borracha: reflete projéteis de plasma de volta ao atacante
        this.shieldActiveUntil = time + 850;
        this.parryWindowUntil = time + 450;
        AudioSystem.playParry(this.scene);
        this.showFloatingTag('ESCUDO DE BORRACHA!', PALETTE.LIME);
        break;
      }
      default:
        break;
    }
    this.scene.refreshHud?.();
  }

  /**
   * [T] Sinergia de Dupla (consome 50% da barra de energia da equipe).
   * Com Boleto desbloqueado: "Elasticidade Caótica" (Boleto lança Acerola como projétil humano!).
   */
  performDuoSynergy(time, enemies) {
    if (!this.party.consumeSynergy()) return;
    AudioSystem.playUltimate(this.scene);
    this.scene.cameras.main.shake(180, 0.012);

    const dir = this.getFacingVector();
    if (this.party.boletoUnlocked) {
      // Sinergia Acerola + Boleto: Elasticidade Caótica (Boleto estica os dois braços como estilingue gigante!)
      this.showFloatingTag('ELASTICIDADE CAÓTICA!', PALETTE.LIME);
      this.animateBoletoSlingshot(dir);
      const proj = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 16, PALETTE.ORANGE, 0.85).setDepth(8320);
      proj.setStrokeStyle(3, PALETTE.LIME, 1);
      const endX = Phaser.Math.Clamp(this.sprite.x + dir.x * 165, 24, this.scene.physics.world.bounds.width - 24);
      const endY = Phaser.Math.Clamp(this.sprite.y + dir.y * 165, 24, this.scene.physics.world.bounds.height - 24);
      this.scene.tweens.add({
        targets: proj,
        x: endX,
        y: endY,
        scale: 1.45,
        alpha: 0,
        duration: 340,
        onComplete: () => proj.destroy(),
      });

      const line = new Phaser.Geom.Line(this.sprite.x, this.sprite.y - 6, endX, endY);
      enemies.forEach((e) => {
        if (!e.alive) return;
        const nearest = Phaser.Geom.Line.GetNearestPoint(line, new Phaser.Geom.Point(e.sprite.x, e.sprite.y - 6));
        if (Phaser.Math.Distance.Between(nearest.x, nearest.y, e.sprite.x, e.sprite.y - 6) <= 44) {
          e.takeDamage(68, dir.x, dir.y, 160, true, 'synergy');
          e.applyStun(1200, 'ESMAGADO!', PALETTE.ORANGE);
        }
      });
    } else {
      // Sinergia de Dupla padrão antes de Boleto
      const hero = this.getActiveHero();
      const ally = this.party.getTacticalAllyMember();
      this.showFloatingTag(`SINERGIA: ${hero.shortName} + ${ally.shortName}!`, PALETTE.BRIGHT_GOLD);
      const ring = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 78, hero.color, 0.4).setDepth(8310);
      ring.setStrokeStyle(2, ally.color, 1);
      this.scene.tweens.add({ targets: ring, scale: 1.35, alpha: 0, duration: 320, onComplete: () => ring.destroy() });
      enemies.forEach((e) => {
        if (!e.alive) return;
        if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= 92) {
          e.takeDamage(54, dir.x, dir.y, 130, true, 'synergy');
        }
      });
    }
    this.scene.refreshHud?.();
  }

  /**
   * [R] Ultimate Coletiva (consome 100% da barra de energia da equipe).
   */
  performCollectiveUltimate(enemies) {
    if (!this.party.consumeUltimate()) return;
    AudioSystem.playUltimate(this.scene);
    this.scene.cameras.main.flash(320, 140, 230, 255);
    this.scene.cameras.main.shake(260, 0.015);

    const count = this.party.getUnlockedCount();
    this.showFloatingTag(`ULTIMATE COLETIVA (${count} HERÓIS)!`, PALETTE.BRIGHT_GOLD);

    const ring = this.scene.add.circle(this.sprite.x, this.sprite.y - 4, 120, PALETTE.CYAN, 0.38).setDepth(8350);
    ring.setStrokeStyle(3, PALETTE.BRIGHT_GOLD, 1);
    this.scene.tweens.add({ targets: ring, alpha: 0, scale: 1.6, duration: 480, onComplete: () => ring.destroy() });

    enemies.forEach((e) => {
      if (!e.alive) return;
      e.takeDamage(96, 0, 0, 140, true, 'ultimate');
    });
    this.scene.refreshHud?.();
  }

  takeDamage(amount, opts = {}) {
    const now = this.scene.time.now;
    if (now < this.invulnerableUntil) return 'invuln';

    const hero = this.getActiveHero();
    // Parry exato de Dz [1] ou Boleto [8] contra investidas corpo a corpo (ex: General Vex)
    if (this.isParryActive(now) && (hero.id === 'lima' || hero.id === 'boleto')) {
      AudioSystem.playParry(this.scene);
      triggerCombatImpact(this.scene, 'parry');
      this.party.addEnergy(16);
      this.showFloatingTag('PARRY PERFEITO!', PALETTE.CYAN);
      this.scene.refreshHud?.();
      if (opts.attacker?.onParried) opts.attacker.onParried();
      return 'parried';
    }

    if (this.isShieldActive(now)) {
      AudioSystem.playParry(this.scene);
      this.showFloatingTag('BLOQUEADO!', PALETTE.CYAN);
      return 'blocked';
    }

    let mult = this.party.getEffectiveDefenseMultiplier(hero);
    if (hero.id === 'acerola' && now < this.guardReductionUntil) {
      mult *= 0.20; // Bloqueio Improvisado: 80% redução de dano!
      this.showFloatingTag('BLOQ. 80%!', PALETTE.ORANGE);
    }

    const dmg = Math.max(1, Math.round(amount * mult));
    hero.hp = Math.max(0, hero.hp - dmg);
    if (hero.hp <= 0) hero.downedAt = Date.now();
    this.invulnerableUntil = now + 480;
    AudioSystem.playHit(this.scene);
    triggerCombatImpact(this.scene, 'hurt', {
      dirX: opts.attacker?.sprite ? this.sprite.x - opts.attacker.sprite.x : 0,
      dirY: opts.attacker?.sprite ? this.sprite.y - opts.attacker.sprite.y : 0,
    });
    this.showFloatingTag(`-${dmg}`, PALETTE.BRIGHT_RED);

    // Se o herói ativo cair, alterna automaticamente para o próximo aliado vivo
    if (hero.hp <= 0) {
      const aliveIdx = this.party.members.findIndex((m) => m.unlocked && m.hp > 0);
      if (aliveIdx >= 0) {
        this.switchHero(aliveIdx);
        UIBuilder.showToast(this.scene, `${hero.shortName} caiu! Trocando para ${this.getActiveHero().shortName}!`, PALETTE.ORANGE, 48);
      }
    }
    this.scene.refreshHud?.();
    return 'hit';
  }

  usePotion() {
    const res = this.party.usePotion();
    if (!res.ok) {
      if (res.reason === 'empty') UIBuilder.showToast(this.scene, 'Sem Poções de Cura!', PALETTE.BRIGHT_RED, 48);
      return false;
    }
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag(`+${res.healed} HP (50%)!`, PALETTE.LIME);
    this.scene.refreshHud?.();
    return true;
  }

  // =========================================================================
  // ANIMAÇÕES REAIS DE ESTICAMENTO ELÁSTICO DOS BRAÇOS DE BOLETO [8]
  // =========================================================================
  animateBoletoElasticArm(dir, reach = 74, opts = {}) {
    const endX = this.sprite.x + dir.x * reach;
    const endY = this.sprite.y - 10 + dir.y * reach;
    this.animateBoletoElasticArmToPoint(endX, endY, opts);
  }

  animateBoletoElasticArmToPoint(targetX, targetY, opts = {}) {
    const dual = Boolean(opts.dual);
    const handSide = opts.handSide ?? 1;
    const gfx = this.scene.add.graphics().setDepth(8290);
    const state = { t: 0 };

    const drawFrame = () => {
      if (!this.sprite?.active) return;
      gfx.clear();
      const baseX = this.sprite.x;
      const baseY = this.sprite.y - 11;
      const dx = targetX - baseX;
      const dy = targetY - baseY;
      const len = Math.max(1, Math.hypot(dx, dy));
      const perpX = -dy / len;
      const perpY = dx / len;

      // Curva elástica: 0->1 estica rápido, 1->0 retrai com leve vibração de borracha
      const p = state.t;
      const ext = p < 0.42 ? (p / 0.42) : Math.max(0, 1 - (p - 0.42) / 0.58);
      const wobble = p > 0.42 ? Math.sin((p - 0.42) * 28) * 5 * ext : 0;

      const arms = dual ? [-1, 1] : [handSide];
      arms.forEach((side) => {
        const sx = baseX + perpX * (side * 5);
        const sy = baseY + perpY * (side * 5);
        const ex = sx + dx * ext;
        const ey = sy + dy * ext;
        const mx = (sx + ex) / 2 + perpX * (wobble + side * 3 * (1 - ext));
        const my = (sy + ey) / 2 + perpY * (wobble + side * 3 * (1 - ext));

        // Contorno elástico verde-limão
        gfx.lineStyle(7, 0x1c7a32, 0.9);
        gfx.beginPath();
        gfx.moveTo(sx, sy);
        gfx.lineTo(mx, my);
        gfx.lineTo(ex, ey);
        gfx.strokePath();

        // Braço elástico (tom de pele + brilho de borracha)
        gfx.lineStyle(4, 0xe8b58a, 1);
        gfx.beginPath();
        gfx.moveTo(sx, sy);
        gfx.lineTo(mx, my);
        gfx.lineTo(ex, ey);
        gfx.strokePath();

        // Manga verde no ombro
        gfx.fillStyle(0x2db84d, 1);
        gfx.fillCircle(sx, sy, 3.5);

        // Punho pixel-art ampliado na ponta do braço esticado!
        const fistR = 5.5 + ext * 2.5;
        gfx.fillStyle(0x1c7a32, 1);
        gfx.fillCircle(ex, ey, fistR + 1.5);
        gfx.fillStyle(0xe8b58a, 1);
        gfx.fillCircle(ex, ey, fistR);
        gfx.fillStyle(0xfff1d6, 0.85);
        gfx.fillCircle(ex - 1.5, ey - 1.5, fistR * 0.4);
      });
    };

    this.scene.tweens.add({
      targets: state,
      t: 1,
      duration: 280,
      ease: 'Linear',
      onUpdate: drawFrame,
      onComplete: () => gfx.destroy(),
    });
  }

  animateBoletoHelicopter(radius = 68) {
    const gfx = this.scene.add.graphics().setDepth(8290);
    const state = { angle: 0, ext: 0.2 };
    this.scene.tweens.add({
      targets: state,
      angle: Math.PI * 2.4,
      ext: 1,
      duration: 320,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        if (!this.sprite?.active) return;
        gfx.clear();
        const cx = this.sprite.x;
        const cy = this.sprite.y - 10;
        const r = radius * (state.angle > Math.PI * 1.8 ? Math.max(0.1, 1 - (state.angle - Math.PI * 1.8) / 1.9) : state.ext);
        [0, Math.PI].forEach((offset) => {
          const a = state.angle + offset;
          const ex = cx + Math.cos(a) * r;
          const ey = cy + Math.sin(a) * r;
          gfx.lineStyle(6, 0x1c7a32, 0.9);
          gfx.lineBetween(cx, cy, ex, ey);
          gfx.lineStyle(3.5, 0xe8b58a, 1);
          gfx.lineBetween(cx, cy, ex, ey);
          gfx.fillStyle(0xe8b58a, 1);
          gfx.fillCircle(ex, ey, 6.5);
          gfx.lineStyle(1.5, 0x98ff66, 1);
          gfx.strokeCircle(ex, ey, 7);
        });
      },
      onComplete: () => gfx.destroy(),
    });
  }

  animateBoletoSlingshot(dir) {
    const gfx = this.scene.add.graphics().setDepth(8315);
    const perpX = -dir.y;
    const perpY = dir.x;
    const state = { t: 0 };
    this.scene.tweens.add({
      targets: state,
      t: 1,
      duration: 320,
      onUpdate: () => {
        if (!this.sprite?.active) return;
        gfx.clear();
        const cx = this.sprite.x;
        const cy = this.sprite.y - 10;
        const leftX = cx + perpX * 26 + dir.x * 16;
        const leftY = cy + perpY * 26 + dir.y * 16;
        const rightX = cx - perpX * 26 + dir.x * 16;
        const rightY = cy - perpY * 26 + dir.y * 16;
        const pullBack = state.t < 0.4 ? -28 * (state.t / 0.4) : -28 + 80 * ((state.t - 0.4) / 0.6);
        const midX = cx + dir.x * pullBack;
        const midY = cy + dir.y * pullBack;

        gfx.lineStyle(6, 0x98ff66, 0.95);
        gfx.lineBetween(leftX, leftY, midX, midY);
        gfx.lineBetween(rightX, rightY, midX, midY);
        gfx.lineStyle(3.5, 0xe8b58a, 1);
        gfx.lineBetween(leftX, leftY, midX, midY);
        gfx.lineBetween(rightX, rightY, midX, midY);
      },
      onComplete: () => gfx.destroy(),
    });
  }

  showFloatingTag(text, color = PALETTE.WHITE) {
    if (!this.sprite?.active) return;
    const t = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 24, text, {
      color,
      originX: 0.5,
      depth: 9000,
    });
    this.scene.tweens.add({
      targets: t,
      y: t.y - 16,
      alpha: 0,
      duration: 640,
      onComplete: () => t.destroy(),
    });
  }
}
