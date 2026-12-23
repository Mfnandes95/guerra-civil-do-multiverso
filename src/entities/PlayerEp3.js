/**
 * PlayerEp3: Controlador Dual-Mode (SNES 16-bit) do EPISÓDIO 3 — O ESPELHO DO ARANHAVERSO.
 *
 * MODO A — EXPLORAÇÃO & FURTIVIDADE (Capítulos 1 e 2):
 * - Setas/WASD: Mover | Shift: Correr | Ctrl (ou S nas sombras): Agachar (-75% detecção)
 * - E / Enter: Ação Contextual (Stealth Takedown, Chicote-Gancho de Marya, Hack de Andrey, Holograma de Jason)
 * - 1..8 (ou Q): Troca de personagem (todos os 8 heróis ativos, incluindo Boleto)
 * - Z / X / C / V / T / R / H: Combate completo + Sinergia + Poções
 *
 * MODO B — GAUNTLET DE DUELOS 1v1 (Capítulo 3 — GAUNTLET_MODE = true):
 * - Inventário e Poções BLOQUEADOS (canUseItems = false)
 * - Troca manual (1..8 / Q) DESATIVADA
 * - Suporte a física alterada (LOW_GRAVITY, SLIPPERY_FLOOR, INVERTED_CONTROLS),
 *   plataformas de tinta (Dz), pendurar em vigas (Marya), Parry de Julgamento (Alves),
 *   arremesso de escombros (Jason) e Argumentação Lógica (Andrey).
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

export class PlayerEp3 {
  constructor(scene, x, y, partyManager, opts = {}) {
    this.scene = scene;
    this.party = partyManager;
    this.facing = opts.facing || 'right';

    // Modo de jogo: 'STEALTH' (Modo A) ou 'GAUNTLET' (Modo B)
    this.gauntletMode = Boolean(opts.gauntletMode);
    this.canUseItems = !this.gauntletMode;

    // Estados de furtividade e combate
    this.isCrouching = false;
    this.inShadowZone = false;
    this.stunnedUntil = 0;
    this.invulnerableUntil = 0;
    this.attackCooldownUntil = 0;
    this.dodgeCooldownUntil = 0;
    this.specialCooldownUntil = 0;
    this.parryWindowUntil = 0;
    this.shieldActiveUntil = 0;
    this.isGrappling = false;

    // Estados especiais de duelos 1v1
    this.isElevatedUntil = 0;      // Dz em plataforma aérea de tinta / Marya pendurada em viga
    this.hangingBeamPos = null;    // { x, y } quando Marya está na viga isolada
    this.physicsMode = 'NORMAL';   // NORMAL | LOW_GRAVITY | SLIPPERY_FLOOR | INVERTED_CONTROLS
    this._slipVx = 0;
    this._slipVy = 0;

    // Combo 3 hits [Z]
    this.comboStep = 0;
    this.comboResetAt = 0;

    PartyManager.ensureSprites(scene);
    const active = this.party.getActiveMember();
    this.sprite = scene.physics.add.sprite(x, y, active.spriteKey, 0);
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

    this.groundShadow = scene.add.ellipse(x, y + 1, 14, 6, 0x0f0e17, 0.45).setDepth(computeEntityDepth(y, 0, -2));
    this.shieldGfx = scene.add.circle(x, y - 6, 18, PALETTE.CYAN, 0.25).setVisible(false).setDepth(8100);
    this.shieldGfx.setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.95);

    this.stealthBadge = UIBuilder.createText(scene, x, y - 28, 'FURTIVO', {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: 8500,
    }).setVisible(false);

    this.playAnim('idle');
  }

  getActiveHero() {
    return this.party.getActiveMember();
  }

  get hp() {
    return this.getActiveHero().hp;
  }

  get maxHp() {
    return this.getActiveHero().maxHp;
  }

  setGauntletMode(enabled) {
    this.gauntletMode = Boolean(enabled);
    this.canUseItems = !this.gauntletMode;
    this.isCrouching = false;
    this.stealthBadge.setVisible(false);
    this.physicsMode = 'NORMAL';
    this.isElevatedUntil = 0;
    this.hangingBeamPos = null;
  }

  /**
   * Impõe o herói obrigatório de um duelo 1v1 do Gauntlet com HP cheio.
   */
  setGauntletHero(heroId) {
    const idx = this.party.members.findIndex((m) => m.id === heroId);
    if (idx >= 0) {
      this.party.activeIndex = idx;
      const m = this.party.members[idx];
      m.hp = m.maxHp;
      this.sprite.setTexture(m.spriteKey, 0);
      this.sprite.clearTint();
      this.sprite.setAlpha(1);
      this.playAnim('idle');
      this.scene.events?.emit?.(CAMERA_EVENTS.CHARACTER_SWITCHED, {
        characterId: m.id,
        sprite: this.sprite,
      });
    }
    this.stunnedUntil = 0;
    this.invulnerableUntil = 0;
    this.isElevatedUntil = 0;
    this.hangingBeamPos = null;
    this.physicsMode = 'NORMAL';
    this._slipVx = 0;
    this._slipVy = 0;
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

  getDetectionMultiplier() {
    // Segurar Ctrl ou S (agachar/esconder nas sombras) reduz raio de detecção em 75% (multiplicador 0.25)
    if (this.isCrouching || this.inShadowZone) return 0.25;
    return 1.0;
  }

  isElevated(now) {
    return now < this.isElevatedUntil;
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
    if (this.gauntletMode) {
      AudioSystem.playCancel(this.scene);
      UIBuilder.showToast(this.scene, 'GAUNTLET 1v1: Troca de personagem desativada!', PALETTE.BRIGHT_RED, 48);
      return false;
    }
    const res = this.party.switchToIndex(index, opts);
    if (res.reason === 'down') {
      UIBuilder.showToast(this.scene, `${res.member.shortName} está caído! Volta em ${res.secondsLeft}s (ou use poção).`, PALETTE.ORANGE, 48);
    }
    if (!res.ok) return false;
    const h = res.member;
    this.sprite.setTexture(h.spriteKey, 0);
    this.sprite.clearTint();
    this.playAnim('idle');

    const ring = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 16, h.color, 0.45).setDepth(8350);
    this.scene.tweens.add({ targets: ring, scale: 1.8, alpha: 0, duration: 220, onComplete: () => ring.destroy() });
    AudioSystem.playCursor(this.scene);
    this.scene.events?.emit?.(CAMERA_EVENTS.CHARACTER_SWITCHED, {
      characterId: h.id,
      sprite: this.sprite,
    });
    this.scene.refreshHud?.();
    return true;
  }

  applyStun(durationMs = 2000, label = 'PRESO NA TEIA! (2s)') {
    const now = this.scene.time.now;
    if (now < this.invulnerableUntil) return;
    this.stunnedUntil = Math.max(this.stunnedUntil, now + durationMs);
    this.sprite.body?.setVelocity(0, 0);
    this.sprite.setTint(PALETTE.CYAN);
    AudioSystem.playChains(this.scene);
    this.spawnFloatingText(label, PALETTE.CYAN);
  }

  takeDamage(amount, sourceEnemy = null, opts = {}) {
    const now = this.scene.time.now;
    if (now < this.invulnerableUntil || this.isGrappling) return false;

    // Checa Parry perfeito [V] (especialmente Alves contra "Julgamento")
    if (now < this.parryWindowUntil) {
      AudioSystem.playParry(this.scene);
      triggerCombatImpact(this.scene, 'parry');
      this.invulnerableUntil = now + 500;
      this.spawnFloatingText('PARRY PERFEITO!', PALETTE.BRIGHT_GOLD);
      if (sourceEnemy && typeof sourceEnemy.onParried === 'function') {
        sourceEnemy.onParried(opts.isJulgamento ? 3.2 : 1.6);
      } else if (sourceEnemy && sourceEnemy.alive) {
        sourceEnemy.takeDamage(Math.round(amount * 1.8), 0, 0, 90, true, 'parry_counter');
      }
      return false;
    }

    const hero = this.getActiveHero();
    let dmg = Math.max(1, Math.round(amount * (hero.defMult || 1)));
    if (opts.percentOfMaxHp) {
      dmg = Math.round(hero.maxHp * opts.percentOfMaxHp);
    }

    hero.hp = Math.max(0, hero.hp - dmg);
    if (hero.hp <= 0) hero.downedAt = Date.now();
    this.invulnerableUntil = now + 520;
    AudioSystem.playHit(this.scene);
    triggerCombatImpact(this.scene, 'hurt', {
      dirX: sourceEnemy?.sprite ? this.sprite.x - sourceEnemy.sprite.x : 0,
      dirY: sourceEnemy?.sprite ? this.sprite.y - sourceEnemy.sprite.y : 0,
    });
    this.sprite.setTint(PALETTE.BRIGHT_RED);
    this.scene.time.delayedCall(150, () => {
      if (this.sprite?.active && this.scene.time.now >= this.stunnedUntil) this.sprite.clearTint();
    });

    this.spawnFloatingText(`-${dmg}`, PALETTE.BRIGHT_RED);

    // Se o herói ativo chegar a 0 HP, cai e alterna automaticamente para o próximo aliado vivo (igual Ep. 1/2)
    if (hero.hp <= 0 && !this.gauntletMode) {
      const aliveIdx = this.party.members.findIndex(
        (m, idx) => idx !== this.party.activeIndex && m.unlocked && m.hp > 0
      );
      if (aliveIdx >= 0) {
        const fallenName = hero.shortName || hero.name;
        this.switchHero(aliveIdx);
        this.invulnerableUntil = now + 900;
        UIBuilder.showToast(
          this.scene,
          `${fallenName} caiu! ${this.getActiveHero().shortName} entrou em campo!`,
          PALETTE.ORANGE,
          48
        );
      }
    }

    this.scene.refreshHud?.();
    return true;
  }

  grappleTo(tx, ty, onDone) {
    if (this.isGrappling) return;
    this.isGrappling = true;
    this.sprite.body?.setVelocity(0, 0);
    AudioSystem.playDodge(this.scene);

    const line = this.scene.add.graphics().setDepth(8400);
    line.lineStyle(2, 0x66f0ff, 1);
    line.lineBetween(this.sprite.x, this.sprite.y - 8, tx, ty);

    this.scene.tweens.add({
      targets: this.sprite,
      x: tx,
      y: ty,
      duration: 240,
      ease: 'Quad.easeOut',
      onComplete: () => {
        line.destroy();
        this.isGrappling = false;
        if (onDone) onDone();
      },
    });
  }

  /**
   * Duelo 1 (Dz): Desenha plataforma aérea de tinta [E] para alcançar Dz-Aranha no teto.
   */
  summonInkPlatform(now) {
    this.isElevatedUntil = now + 2600;
    AudioSystem.playPage(this.scene);
    const plat = this.scene.add.ellipse(this.sprite.x, this.sprite.y + 4, 34, 12, PALETTE.CYAN, 0.82).setDepth(8050);
    plat.setStrokeStyle(2, PALETTE.WHITE, 0.9);
    this.spawnFloatingText('PLATAFORMA DE TINTA!', PALETTE.CYAN);
    this.scene.time.delayedCall(2600, () => plat.destroy());
  }

  /**
   * Duelo 3 (Marya): Pendura-se na viga isolada do teto [E] (imune ao piso eletrificado) e desfere golpe aéreo!
   */
  hangOnBeam(beam, now, enemies) {
    this.isElevatedUntil = now + 3000;
    this.hangingBeamPos = { x: beam.x, y: beam.y };
    this.grappleTo(beam.x, beam.y + 8, () => {
      this.spawnFloatingText('VIGA ISOLADA! ATAQUE AÉREO!', 0x66f0ff);
      // Ataque aéreo com chicote em área
      const boss = enemies.find((e) => e.alive);
      if (boss && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, boss.sprite.x, boss.sprite.y) <= 135) {
        const whip = this.scene.add.graphics().setDepth(8450);
        whip.lineStyle(3, 0x66f0ff, 1);
        whip.lineBetween(this.sprite.x, this.sprite.y - 6, boss.sprite.x, boss.sprite.y - 6);
        this.scene.time.delayedCall(180, () => whip.destroy());
        boss.takeDamage(28, 0, 0, 60, true, 'aerial_whip');
        AudioSystem.playHeavy(this.scene);
      }
    });
  }

  update(time, keys, enemies, projectiles, shadowZones = []) {
    if (!this.sprite?.body || this.isGrappling) return;

    const elev = (time < this.isElevatedUntil || this.hangingBeamPos) ? 1 : (this.sprite.getData?.('elevation') || 0);
    syncEntityDepth(this.sprite, elev);
    this.groundShadow.setPosition(this.sprite.x, this.sprite.y + 1).setDepth(computeEntityDepth(this.sprite.y, elev, -2));
    this.shieldGfx.setPosition(this.sprite.x, this.sprite.y - 6);
    this.shieldGfx.setVisible(time < this.shieldActiveUntil || time < this.parryWindowUntil);

    // Verifica se está em sombra
    this.inShadowZone = shadowZones.some(
      (s) => this.sprite.x >= s.x && this.sprite.x <= s.x + s.w && this.sprite.y >= s.y && this.sprite.y <= s.y + s.h
    );

    // Troca de personagem [1..8] ou [Q] (desativada no Gauntlet)
    const numKeys = [keys.n1, keys.n2, keys.n3, keys.n4, keys.n5, keys.n6, keys.n7, keys.n8];
    numKeys.forEach((k, idx) => {
      if (k && Phaser.Input.Keyboard.JustDown(k)) this.switchHero(idx);
    });
    if ((keys.q && Phaser.Input.Keyboard.JustDown(keys.q)) || GamepadSystem.justPressed('back')) {
      if (this.gauntletMode) {
        this.switchHero(0); // dispara aviso de bloqueio
      } else {
        const nextIdx = this.party.getNextAliveIndex();
        this.switchHero(nextIdx);
      }
    }

    // Poção [H] (bloqueada no Gauntlet!)
    if ((keys.h && Phaser.Input.Keyboard.JustDown(keys.h)) || GamepadSystem.justPressed('potion')) {
      if (!this.canUseItems || this.gauntletMode) {
        AudioSystem.playCancel(this.scene);
        UIBuilder.showToast(this.scene, 'GAUNTLET 1v1: Poções e itens bloqueados!', PALETTE.BRIGHT_RED, 48);
      } else {
        const res = this.party.usePotion();
        if (res.ok) {
          AudioSystem.playPotion(this.scene);
          this.spawnFloatingText(`+${res.healed} HP`, PALETTE.LIME);
          this.scene.refreshHud?.();
        } else {
          AudioSystem.playCancel(this.scene);
          UIBuilder.showToast(this.scene, res.reason === 'full' ? 'HP já está cheio!' : 'Sem poções!', PALETTE.ORANGE, 48);
        }
      }
    }

    // Stun (ex: Teia do Dz-Aranha)
    if (time < this.stunnedUntil) {
      this.sprite.body.setVelocity(0, 0);
      return;
    } else if (this.sprite.tintTopLeft === PALETTE.CYAN) {
      this.sprite.clearTint();
    }

    // Agachar / Furtividade (Modo A): segurar Ctrl, ou S quando dentro de sombra / usando setas
    const ctrlDown = Boolean(keys.ctrl?.isDown || GamepadSystem.isDown('crouch'));
    const sCrouch = !this.gauntletMode && Boolean(keys.s?.isDown) && (this.inShadowZone || keys.up?.isDown || keys.left?.isDown || keys.right?.isDown);
    this.isCrouching = !this.gauntletMode && (ctrlDown || sCrouch);

    if (this.isCrouching || (!this.gauntletMode && this.inShadowZone)) {
      this.sprite.setAlpha(0.58);
      this.stealthBadge.setPosition(this.sprite.x, this.sprite.y - 26).setVisible(true);
    } else {
      this.sprite.setAlpha(1.0);
      this.stealthBadge.setVisible(false);
    }

    // Movimentação
    let mx = 0;
    let my = 0;
    if (keys.left?.isDown || keys.a?.isDown) mx -= 1;
    if (keys.right?.isDown || keys.d?.isDown) mx += 1;
    if (keys.up?.isDown || keys.w?.isDown) my -= 1;
    if (keys.down?.isDown || (keys.s?.isDown && !sCrouch)) my += 1;

    const padVec = GamepadSystem.getMoveVector();
    if (Math.abs(padVec.x) > 0.2) mx = padVec.x;
    if (Math.abs(padVec.y) > 0.2) my = padVec.y;

    // Física alterada do Duelo 7 (Andrey-Livro)
    if (this.physicsMode === 'INVERTED_CONTROLS') {
      mx = -mx;
      my = -my;
    }

    const hero = this.getActiveHero();
    const isRunning = Boolean(keys.shift?.isDown || GamepadSystem.isDown('sword')) && !this.isCrouching;
    let spd = isRunning ? hero.runSpd : hero.spd;
    if (this.isCrouching) spd = Math.round(spd * 0.58);
    if (this.physicsMode === 'LOW_GRAVITY') spd = Math.round(spd * 1.18);

    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my) || 1;
      const nx = (mx / len) * spd;
      const ny = (my / len) * spd;

      if (this.physicsMode === 'SLIPPERY_FLOOR') {
        this._slipVx = Phaser.Math.Linear(this._slipVx, nx, 0.11);
        this._slipVy = Phaser.Math.Linear(this._slipVy, ny, 0.11);
        this.sprite.body.setVelocity(this._slipVx, this._slipVy);
      } else {
        this.sprite.body.setVelocity(nx, ny);
      }

      if (Math.abs(mx) >= Math.abs(my)) {
        this.setDirection(mx < 0 ? 'left' : 'right');
      } else {
        this.setDirection(my < 0 ? 'up' : 'down');
      }
      this.playAnim('walk');
    } else {
      if (this.physicsMode === 'SLIPPERY_FLOOR') {
        this._slipVx *= 0.92;
        this._slipVy *= 0.92;
        this.sprite.body.setVelocity(this._slipVx, this._slipVy);
      } else {
        this.sprite.body.setVelocity(0, 0);
      }
      this.playAnim('idle');
    }

    // Visual elevado (Dz na plataforma de tinta / Marya na viga)
    if (time < this.isElevatedUntil) {
      this.sprite.setScale(1.08);
    } else {
      this.sprite.setScale(1.0);
      this.hangingBeamPos = null;
    }

    // Ações de Combate (no Duelo contra Mv, [Espaço] também esquiva conforme o roteiro v2.7!)
    if (Phaser.Input.Keyboard.JustDown(keys.z) || GamepadSystem.justPressed('light')) {
      this.performBasicAttack(time, enemies, projectiles);
    } else if (Phaser.Input.Keyboard.JustDown(keys.x) || GamepadSystem.justPressed('heavy')) {
      this.performHeavyAttack(time, enemies, projectiles);
    } else if (
      Phaser.Input.Keyboard.JustDown(keys.c) ||
      (this.gauntletMode && keys.space && Phaser.Input.Keyboard.JustDown(keys.space)) ||
      GamepadSystem.justPressed('cancel')
    ) {
      this.performDodge(time);
    } else if (Phaser.Input.Keyboard.JustDown(keys.v) || GamepadSystem.justPressed('shield')) {
      this.performSpecial(time, enemies, projectiles);
    } else if ((keys.t && Phaser.Input.Keyboard.JustDown(keys.t)) || GamepadSystem.justPressed('synergy')) {
      this.performSynergy(time, enemies);
    } else if ((keys.r && Phaser.Input.Keyboard.JustDown(keys.r)) || GamepadSystem.justPressed('ultimate')) {
      this.performUltimate(time, enemies);
    }
  }

  performBasicAttack(time, enemies, projectiles) {
    if (time < this.attackCooldownUntil) return;
    const hero = this.getActiveHero();
    if (time > this.comboResetAt) this.comboStep = 0;
    this.comboStep = (this.comboStep % 3) + 1;
    this.comboResetAt = time + 720;
    this.attackCooldownUntil = time + (this.comboStep === 3 ? 310 : 185);

    this.playAnim('attack');
    AudioSystem.playSlash(this.scene);

    const vec = this.getFacingVector();
    const dmg = Math.round(hero.atk * (this.comboStep === 3 ? 1.35 : 1.0));

    // Heróis de longo alcance (Mv, Andrey) disparam projétil!
    if (hero.id === 'mv' || hero.id === 'andrey') {
      this.spawnPlayerProjectile(projectiles, vec, dmg, hero.id === 'mv' ? PALETTE.BRIGHT_PURPLE : PALETTE.SKY_HORIZON, hero.id);
      return;
    }

    // Ataque corpo-a-corpo (ou aéreo se elevado)
    const range = (hero.range || 38) + (this.isElevated(time) ? 28 : 8);
    const hitX = this.sprite.x + vec.x * 20;
    const hitY = this.sprite.y - 6 + vec.y * 20;

    const arcColor =
      hero.id === 'jason' && this.party.jasonHologramPower
        ? 0x38bdf8
        : this.party.elementalForgeActive
          ? (hero.id === 'acerola' || hero.id === 'alves' ? PALETTE.NEON_VIOLET : PALETTE.ORANGE)
          : hero.color;
    const arc = this.scene.add.circle(hitX, hitY, range * 0.45, arcColor, 0.42).setDepth(8200);
    if (hero.id === 'jason' && this.party.jasonHologramPower) {
      arc.setStrokeStyle(2, PALETTE.WHITE, 0.9);
    }
    this.scene.tweens.add({ targets: arc, scale: 1.5, alpha: 0, duration: 140, onComplete: () => arc.destroy() });

    const tag = this.isElevated(time)
      ? 'aerial_attack'
      : hero.id === 'acerola' && this.party.elementalForgeActive
        ? 'acerola_vortex_fire'
        : hero.id === 'jason' && this.party.jasonHologramPower
          ? 'jason_hologram'
          : 'basic';
    enemies.forEach((e) => {
      if (!e.alive) return;
      if (Phaser.Math.Distance.Between(hitX, hitY, e.sprite.x, e.sprite.y - 6) <= range) {
        e.takeDamage(dmg, vec.x, vec.y, 65, this.comboStep === 3, tag);
        this.party.addEnergy(7);
        this.scene.refreshHud?.();
      }
    });
  }

  performHeavyAttack(time, enemies, projectiles) {
    if (time < this.attackCooldownUntil) return;
    const hero = this.getActiveHero();
    this.attackCooldownUntil = time + 460;
    this.playAnim('attack');
    AudioSystem.playHeavy(this.scene);

    const vec = this.getFacingVector();
    const dmg = Math.round(hero.atk * 1.65);

    // Dz dispara Tinta Carregada (derruba Dz-Aranha do teto!) / Lipe dispara Rajada de Fogo & Vortex!
    if (hero.id === 'lima' || hero.id === 'mv' || hero.id === 'andrey' || hero.id === 'lipe') {
      this.spawnPlayerProjectile(
        projectiles,
        vec,
        dmg,
        hero.id === 'lima' ? PALETTE.CYAN : hero.id === 'lipe' ? PALETTE.ORANGE : hero.color,
        hero.id === 'lima' ? 'charged_ink' : hero.id === 'lipe' ? 'lipe_fire_vortex' : 'heavy_ranged'
      );
      return;
    }

    const hitX = this.sprite.x + vec.x * 24;
    const hitY = this.sprite.y - 6 + vec.y * 24;
    const ring = this.scene.add.circle(hitX, hitY, 26, hero.color, 0.48).setDepth(8250);
    this.scene.tweens.add({ targets: ring, scale: 1.6, alpha: 0, duration: 190, onComplete: () => ring.destroy() });

    enemies.forEach((e) => {
      if (!e.alive) return;
      if (Phaser.Math.Distance.Between(hitX, hitY, e.sprite.x, e.sprite.y - 6) <= 46) {
        e.takeDamage(dmg, vec.x, vec.y, 110, true, 'heavy_break');
        this.party.addEnergy(11);
        this.scene.refreshHud?.();
      }
    });
  }

  performDodge(time) {
    if (time < this.dodgeCooldownUntil) return;
    this.dodgeCooldownUntil = time + 560;
    this.invulnerableUntil = Math.max(this.invulnerableUntil, time + 340);
    AudioSystem.playDodge(this.scene);

    const vec = this.getFacingVector();
    const dist = this.physicsMode === 'LOW_GRAVITY' ? 68 : 48;
    const ghost = this.scene.add.sprite(this.sprite.x, this.sprite.y, this.sprite.texture.key, 0)
      .setOrigin(0.5, 0.85)
      .setAlpha(0.55)
      .setTint(PALETTE.CYAN)
      .setDepth(8000);
    this.scene.tweens.add({ targets: ghost, alpha: 0, duration: 200, onComplete: () => ghost.destroy() });

    const targetX = Phaser.Math.Clamp(this.sprite.x + vec.x * dist, 24, this.scene.worldW - 24);
    const targetY = Phaser.Math.Clamp(this.sprite.y + vec.y * dist, 24, this.scene.worldH - 24);
    this.sprite.setPosition(targetX, targetY);
  }

  performSpecial(time, enemies, projectiles) {
    if (time < this.specialCooldownUntil) return;
    const hero = this.getActiveHero();
    this.specialCooldownUntil = time + 950;

    // Andrey: [V] Barreira Jurídica (bloqueia estilhaços orbitais na Cena 03 e reflete projéteis!)
    if (hero.id === 'andrey') {
      if (this.gauntletMode && this.scene.onAndreyLogicSpecial) {
        this.scene.onAndreyLogicSpecial();
        return;
      }
      this.parryWindowUntil = time + 650;
      this.shieldActiveUntil = time + 1250;
      AudioSystem.playParry(this.scene);
      this.spawnFloatingText(
        this.party.elementalForgeActive ? 'BARREIRA JURÍDICA FLAMEJANTE!' : 'BARREIRA JURÍDICA!',
        PALETTE.SKY_HORIZON
      );
      return;
    }

    // Jason Renascido: [V] Construto Holográfico Azul (Escudo Sólido + Onda de Luz!)
    if (hero.id === 'jason' && this.party.jasonHologramPower) {
      this.parryWindowUntil = time + 600;
      this.shieldActiveUntil = time + 1150;
      AudioSystem.playParry(this.scene);
      this.spawnFloatingText('CONSTRUTO HOLOGRÁFICO!', 0x38bdf8);
      const holo = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 48, 0x38bdf8, 0.38).setDepth(8310);
      holo.setStrokeStyle(2, PALETTE.WHITE, 0.95);
      this.scene.tweens.add({ targets: holo, scale: 1.55, alpha: 0, duration: 260, onComplete: () => holo.destroy() });
      enemies.forEach((e) => {
        if (e.alive && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= 68) {
          e.takeDamage(Math.round(hero.atk * 1.45), 0, 0, 125, true, 'jason_hologram');
        }
      });
      return;
    }

    // Alves / Lima / Boleto: [V] Escudo de Vortex / Parry perfeito!
    if (hero.id === 'alves' || hero.id === 'lima' || hero.id === 'boleto') {
      this.parryWindowUntil = time + 520;
      this.shieldActiveUntil = time + 560;
      AudioSystem.playParry(this.scene);
      const shieldLbl =
        hero.id === 'alves'
          ? (this.party.elementalForgeActive ? 'ESCUDO DE VORTEX (PARRY)!' : 'ESCUDO DA CRUZ (PARRY)!')
          : 'DEFESA / PARRY!';
      this.spawnFloatingText(shieldLbl, this.party.elementalForgeActive ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_GOLD);
      if (hero.id === 'lima') {
        this.spawnPlayerProjectile(
          projectiles,
          this.getFacingVector(),
          this.party.elementalForgeActive ? 24 : 18,
          this.party.elementalForgeActive ? PALETTE.ORANGE : PALETTE.CYAN,
          'charged_ink'
        );
      }
      return;
    }

    // Marya: Descarga Voltaica / Fios de Fogo em área
    if (hero.id === 'marya') {
      AudioSystem.playExplosion(this.scene);
      const ringColor = this.party.elementalForgeActive ? PALETTE.ORANGE : 0x66f0ff;
      const ring = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 52, ringColor, 0.38).setDepth(8300);
      this.scene.tweens.add({ targets: ring, scale: 1.45, alpha: 0, duration: 240, onComplete: () => ring.destroy() });
      enemies.forEach((e) => {
        if (e.alive && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= 72) {
          e.takeDamage(this.party.elementalForgeActive ? 32 : 24, 0, 0, 45, this.party.elementalForgeActive, 'electric');
        }
      });
      return;
    }

    // Lipe, o Mago [7]: Passo Dimensional + Explosão de Fogo & Vortex!
    if (hero.id === 'lipe') {
      AudioSystem.playPact(this.scene);
      const vec = this.getFacingVector();
      const targetX = Phaser.Math.Clamp(this.sprite.x + vec.x * 58, 24, (this.scene.worldW || 384) - 24);
      const targetY = Phaser.Math.Clamp(this.sprite.y + vec.y * 58, 28, (this.scene.worldH || 224) - 24);
      const portalOut = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 20, PALETTE.NEON_VIOLET, 0.55).setDepth(8300);
      this.scene.tweens.add({ targets: portalOut, scale: 1.5, alpha: 0, duration: 220, onComplete: () => portalOut.destroy() });
      this.sprite.setPosition(targetX, targetY);
      this.invulnerableUntil = Math.max(this.invulnerableUntil, time + 420);

      const vortex = this.scene.add.circle(targetX, targetY - 6, 48, PALETTE.ORANGE, 0.42).setDepth(8310);
      vortex.setStrokeStyle(2, PALETTE.NEON_VIOLET, 0.95);
      this.scene.tweens.add({ targets: vortex, scale: 1.6, alpha: 0, duration: 280, onComplete: () => vortex.destroy() });
      this.spawnFloatingText('FOGO & VORTEX!', PALETTE.NEON_VIOLET);

      enemies.forEach((e) => {
        if (e.alive && Phaser.Math.Distance.Between(targetX, targetY, e.sprite.x, e.sprite.y) <= 72) {
          e.takeDamage(36, 0, 0, 90, true, 'lipe_vortex');
          this.party.addEnergy(10);
        }
      });
      this.scene.refreshHud?.();
      return;
    }

    // Mv: Disparo Perfurante Laser
    if (hero.id === 'mv') {
      AudioSystem.playHeavy(this.scene);
      this.spawnPlayerProjectile(projectiles, this.getFacingVector(), 28, PALETTE.BRIGHT_PURPLE, 'mv_laser');
      return;
    }

    // Acerola (Manopla Flamejante + Bastão de Vortex) / Jason pré-renascimento
    AudioSystem.playHeavy(this.scene);
    const fxColor = this.party.elementalForgeActive ? PALETTE.ORANGE : hero.color;
    const wave = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 46, fxColor, 0.44).setDepth(8300);
    if (this.party.elementalForgeActive) wave.setStrokeStyle(2, PALETTE.NEON_VIOLET, 0.95);
    this.scene.tweens.add({ targets: wave, scale: 1.55, alpha: 0, duration: 230, onComplete: () => wave.destroy() });
    if (hero.id === 'acerola' && this.party.elementalForgeActive) {
      this.spawnFloatingText('MANOPLA FOGO & VORTEX!', PALETTE.ORANGE);
    }
    enemies.forEach((e) => {
      if (e.alive && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= 64) {
        e.takeDamage(this.party.elementalForgeActive ? 34 : 26, 0, 0, 95, true, 'acerola_vortex_fire');
      }
    });
  }

  performSynergy(time, enemies) {
    if (this.gauntletMode) {
      AudioSystem.playCancel(this.scene);
      UIBuilder.showToast(this.scene, 'GAUNTLET 1v1: Sinergia de dupla desativada!', PALETTE.BRIGHT_RED, 48);
      return;
    }
    if (!this.party.consumeSynergy()) {
      AudioSystem.playCancel(this.scene);
      UIBuilder.showToast(this.scene, 'Precisa de 50% de Energia para Sinergia [T]!', PALETTE.ORANGE, 48);
      return;
    }
    AudioSystem.playUltimate(this.scene);
    this.scene.cameras.main.shake(180, 0.012);
    this.spawnFloatingText('SINERGIA: ACEROLA + BOLETO!', PALETTE.LIME);

    const blast = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 110, PALETTE.ORANGE, 0.35).setDepth(8400);
    this.scene.tweens.add({ targets: blast, scale: 1.5, alpha: 0, duration: 320, onComplete: () => blast.destroy() });

    enemies.forEach((e) => {
      if (e.alive && Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= 160) {
        e.takeDamage(75, 0, 0, 120, true, 'synergy');
      }
    });
    this.scene.refreshHud?.();
  }

  performUltimate(time, enemies) {
    if (!this.party.consumeUltimate()) {
      AudioSystem.playCancel(this.scene);
      UIBuilder.showToast(this.scene, 'Carregue 100% da Energia para Ultimate [R]!', PALETTE.ORANGE, 48);
      return;
    }
    AudioSystem.playUltimate(this.scene);
    this.scene.cameras.main.flash(220, 160, 220, 255);
    this.scene.cameras.main.shake(220, 0.015);
    this.spawnFloatingText('ULTIMATE!', PALETTE.BRIGHT_GOLD);

    enemies.forEach((e) => {
      if (e.alive) {
        e.takeDamage(68, 0, 0, 80, true, 'ultimate');
      }
    });
    this.scene.refreshHud?.();
  }

  spawnPlayerProjectile(projectiles, vec, damage, color, tag = 'ranged') {
    const pSprite = this.scene.add.circle(this.sprite.x + vec.x * 12, this.sprite.y - 6 + vec.y * 12, 4, color, 1).setDepth(8300);
    projectiles.push({
      sprite: pSprite,
      vx: vec.x * 235,
      vy: vec.y * 235,
      damage,
      fromPlayer: true,
      tag,
      bornAt: this.scene.time.now,
    });
  }

  spawnFloatingText(text, color = PALETTE.WHITE) {
    const t = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 24, text, {
      color,
      originX: 0.5,
      depth: 9000,
    });
    this.scene.tweens.add({
      targets: t,
      y: t.y - 18,
      alpha: 0,
      duration: 700,
      onComplete: () => t.destroy(),
    });
  }
}
