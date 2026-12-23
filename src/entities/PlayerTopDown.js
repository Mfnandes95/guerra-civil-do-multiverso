/**
 * PlayerTopDown: Controlador Action-RPG / Beat 'em up 2D (16-bit SNES) do Episódio 1.
 * Implementa:
 * - Máquina de Estados limpa:
 *   [IDLE, WALK, RUN, JUMP, ATTACK_LIGHT, ATTACK_HEAVY, DODGE, BLOCK_PARRY, SKILL_ULTIMATE, HURT, DEAD, CUTSCENE_LOCK]
 * - Troca dinâmica instantânea [Teclas 1 a 7] (+ [8] O Vigia no New Game+) e [Q] para ciclar.
 * - Habilidades, armas iniciais e passivas exclusivas de todos os 7 protagonistas + O Vigia.
 */

import { PALETTE, GAME_WIDTH } from '../data/palette.js';
import { EP1_CHARACTERS, getEp1CharacterByNum } from '../data/characters.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder } from '../systems/UIBuilder.js';
import { BaseCharacter } from './BaseCharacter.js';
import { Ep1SpriteGenerator } from '../systems/Ep1SpriteGenerator.js';
import { computeEntityDepth, syncEntityDepth } from '../rendering/RenderLayers.js';
import { triggerCombatImpact } from '../rendering/CameraEffectsController.js';
import { CAMERA_EVENTS } from '../rendering/MultiverseCameraController.js';

export const PLAYER_STATES = {
  IDLE: 'IDLE',
  WALK: 'WALK',
  RUN: 'RUN',
  JUMP: 'JUMP',
  ATTACK_LIGHT: 'ATTACK_LIGHT',
  ATTACK_HEAVY: 'ATTACK_HEAVY',
  DODGE: 'DODGE',
  BLOCK_PARRY: 'BLOCK_PARRY',
  SKILL_ULTIMATE: 'SKILL_ULTIMATE',
  HURT: 'HURT',
  DEAD: 'DEAD',
  CUTSCENE_LOCK: 'CUTSCENE_LOCK',
};

const ALVES_QUOTES = [
  'Fé no Pai que a sombra cai!',
  'A graça tá com a gente!',
  'Receba a bênção, rapaziada!',
];

export class PlayerTopDown extends BaseCharacter {
  constructor(scene, x, y, characterData, initialState = {}) {
    Ep1SpriteGenerator.ensureAll(scene);
    super(scene, x, y, characterData || EP1_CHARACTERS[0]);

    this.state = PLAYER_STATES.IDLE;
    this.activeCharNum = initialState.activeCharNum || 1;
    this.party = initialState.party || {};

    // Garante inicialização de todos os 8 slots na party
    EP1_CHARACTERS.forEach((def) => {
      if (!this.party[def.numId]) {
        this.party[def.numId] = {
          numId: def.numId,
          id: def.id,
          name: def.name,
          unlocked: def.numId === 1 && Boolean(initialState.combatUnlocked),
          has_weapon: def.numId === 1 && Boolean(initialState.combatUnlocked),
          combat_enabled: def.numId === 1 && Boolean(initialState.combatUnlocked),
          weapon: Boolean(initialState.combatUnlocked) ? def.weapon : 'Desarmado',
          hp: def.stats.hp,
          maxHp: def.stats.hp,
          energy: def.stats.energy ?? 100,
          maxEnergy: def.stats.energy ?? 100,
        };
      }
    });

    this.combatUnlocked = Boolean(initialState.combatUnlocked);
    this.ultimate = initialState.ultimate ?? 0;
    this.maxUltimate = initialState.equipment?.memoriaEstabilizada ? 125 : 100;
    this.potions = initialState.potions ?? 2;
    this.isotonicos = initialState.isotonicos ?? 0;
    this.salgados = initialState.salgados ?? 1;
    this.cafes = initialState.cafes ?? 1;
    this.equipment = initialState.equipment || {};

    // Sincroniza status do personagem ativo
    this.syncFromActiveSlot();

    // Timers de combate e estados
    this.invulnerableUntil = 0;
    this.attackCooldownUntil = 0;
    this.comboStep = 0;
    this.comboResetAt = 0;

    this.dodgeCooldownUntil = 0;
    this.dodgeActiveUntil = 0;
    this.dodgeVelocity = { x: 0, y: 0 };

    // Pulo estilo Beat 'em up 16-bit
    this.jumpActiveUntil = 0;
    this.jumpStartAt = 0;
    this.jumpDuration = 340;

    // Defesa / Parry / Buffs de Personagens
    this.shieldActiveUntil = 0;
    this.parryPerfectUntil = 0;
    this.shieldCooldownUntil = 0;
    this.cardboardBlockUntil = 0;      // Acerola [V]: absorve 80% dano frontal
    this.alvesBlessedAttack = false;   // Alves [V]: próximo ataque causa 250% dano
    this.jasonBuff = null;             // Jason passiva: { type: 'spd'|'atk'|'regen', until }
    this.nextRegenTickAt = 0;
    this.maryaStaticUntil = 0;         // Marya [V]: Campo Estático contínuo
    this.nextStaticTickAt = 0;
    this.andreyAmmo = 8;               // Andrey [Z]: 8 tiros + recarga rápida automática
    this.andreyReloadUntil = 0;

    // Sombra oval semitransparente no solo abaixo dos pés (melhora profundidade no Y-sorting)
    this.groundShadow = scene.add
      .ellipse(x, y + 1, 14, 6, 0x000000, 0.28)
      .setDepth(computeEntityDepth(y, 0, -2));

    // Visuais de escudo e campo estático
    this.shieldVisual = scene.add
      .sprite(x, y - 6, 'combat_fx', 4)
      .setVisible(false)
      .setAlpha(0.88)
      .setDepth(y + 2);
    if (scene.anims.exists('fx_shield')) {
      this.shieldVisual.play('fx_shield');
    }

    this.staticFieldGfx = scene.add
      .circle(x, y - 4, 42, 0x66f0ff, 0.16)
      .setStrokeStyle(1.5, 0x66f0ff, 0.85)
      .setVisible(false)
      .setDepth(y - 1);

    this.applyCharacterSprite(this.activeCharNum, false);
    if (initialState.facing) {
      this.setDirection(initialState.facing);
      this.playAction('idle', true);
    }
  }

  // Compatibilidade de propriedades diretas (.hp, .maxHp, .ink, .maxInk)
  get hp() {
    return this.getActiveSlot().hp;
  }
  set hp(val) {
    const slot = this.getActiveSlot();
    slot.hp = Math.max(0, Math.min(slot.maxHp, Math.round(val)));
  }

  get maxHp() {
    return this.getActiveSlot().maxHp;
  }
  set maxHp(val) {
    this.getActiveSlot().maxHp = Math.max(1, Math.round(val));
  }

  get ink() {
    return this.getActiveSlot().energy;
  }
  set ink(val) {
    const slot = this.getActiveSlot();
    slot.energy = Math.max(0, Math.min(slot.maxEnergy, Math.round(val)));
  }

  get maxInk() {
    return this.getActiveSlot().maxEnergy;
  }
  set maxInk(val) {
    this.getActiveSlot().maxEnergy = Math.max(1, Math.round(val));
  }

  setState(nextState) {
    if (this.state === PLAYER_STATES.DEAD && nextState !== PLAYER_STATES.IDLE) return;
    this.state = nextState;
  }

  setCutsceneLock(locked) {
    if (locked) {
      this.state = PLAYER_STATES.CUTSCENE_LOCK;
      this.isPerformingAction = false;
      this.sprite?.body?.setVelocity?.(0, 0);
      this.playAction('idle', true);
    } else if (this.state === PLAYER_STATES.CUTSCENE_LOCK) {
      this.state = PLAYER_STATES.IDLE;
    }
  }

  getActiveDef() {
    return getEp1CharacterByNum(this.activeCharNum);
  }

  getActiveSlot() {
    return this.party[this.activeCharNum] || this.party[1];
  }

  syncFromActiveSlot() {
    this.data = this.getActiveDef();
  }

  getUnlockedSlots() {
    return EP1_CHARACTERS
      .map((c) => this.party[c.numId])
      .filter((slot) => Boolean(slot?.unlocked));
  }

  unlockCharacter(numId) {
    const def = getEp1CharacterByNum(numId);
    const mult = this.equipment?.memoriaEstabilizada ? 1.25 : 1.0;
    const maxEn = Math.round((def.stats.energy ?? 100) * mult);
    this.party[def.numId] = {
      numId: def.numId,
      id: def.id,
      name: def.name,
      unlocked: true,
      has_weapon: true,
      combat_enabled: true,
      weapon: def.weapon,
      hp: def.stats.hp,
      maxHp: def.stats.hp,
      energy: maxEn,
      maxEnergy: maxEn,
    };
    this.combatUnlocked = true;
  }

  applyEnergyUpgrade25() {
    this.equipment.memoriaEstabilizada = true;
    this.maxUltimate = 125;
    Object.values(this.party).forEach((slot) => {
      const def = getEp1CharacterByNum(slot.numId);
      slot.maxEnergy = Math.round((def.stats.energy ?? 100) * 1.25);
      slot.energy = slot.maxEnergy;
    });
  }

  applyCharacterSprite(numId, showFeedback = true) {
    const def = getEp1CharacterByNum(numId);
    this.activeCharNum = def.numId;
    this.data = def;
    this.spriteKey = def.spriteKey;
    BaseCharacter.ensureAnimations(this.scene, this.spriteKey);
    Ep1SpriteGenerator.ensureHeroAnimations(this.scene, this.spriteKey);

    const curX = this.sprite.x;
    const curY = this.sprite.y;
    this.sprite.setTexture(this.spriteKey, 0);
    this.sprite.setPosition(curX, curY);
    this.sprite.clearTint();
    this.isPerformingAction = false;
    this.setDirection(this.facing);
    this.playAction('idle', true);
    this.scene.events?.emit?.(CAMERA_EVENTS.CHARACTER_SWITCHED, {
      characterId: def.id,
      sprite: this.sprite,
    });

    if (showFeedback) {
      AudioSystem.playConfirm(this.scene);
      const ring = this.scene.add.circle(curX, curY - 8, 16, def.accentColor, 0.35).setDepth(curY + 5);
      this.scene.tweens.add({ targets: ring, scale: 1.7, alpha: 0, duration: 240, onComplete: () => ring.destroy() });
      this.showFloatingTag(`${def.shortName}!`, def.accentColor);

      // Passiva de Jason Krueger ("Aleatoriedade"): buff aleatório por 10s a cada troca para ele!
      if (def.numId === 3) {
        const buffs = [
          { type: 'spd', label: 'ALEATÓRIO: +VELOCIDADE (10s)!', color: PALETTE.CYAN },
          { type: 'atk', label: 'ALEATÓRIO: +DANO (10s)!', color: PALETTE.BRIGHT_GOLD },
          { type: 'regen', label: 'ALEATÓRIO: REGENERAÇÃO (10s)!', color: PALETTE.LIME },
        ];
        const chosen = buffs[Math.floor(Math.random() * buffs.length)];
        this.jasonBuff = { type: chosen.type, until: this.scene.time.now + 10000 };
        this.scene.time.delayedCall(180, () => {
          if (this.sprite?.active) this.showFloatingTag(chosen.label, chosen.color);
        });
      }
    }
  }

  switchCharacter(numId) {
    if (!this.combatUnlocked) return false;
    const slot = this.party[numId];
    if (!slot || !slot.unlocked) {
      if (numId >= 1 && numId <= 7) {
        const def = getEp1CharacterByNum(numId);
        AudioSystem.playCancel(this.scene);
        UIBuilder.showToast(this.scene, `${def.shortName} ainda não despertou sua arma!`, PALETTE.ORANGE, 46);
      }
      return false;
    }
    if (slot.hp <= 0) {
      AudioSystem.playCancel(this.scene);
      UIBuilder.showToast(this.scene, `${slot.name} está sem HP! Cure no menu [ESC/TAB]!`, PALETTE.BRIGHT_RED, 46);
      return false;
    }
    if (numId === this.activeCharNum) return false;

    this.applyCharacterSprite(numId, true);
    this.scene.refreshHud?.();
    return true;
  }

  cycleNextCharacter() {
    if (!this.combatUnlocked) return false;
    const unlockedAlive = this.getUnlockedSlots().filter((s) => s.hp > 0);
    if (unlockedAlive.length <= 1) return false;
    const idx = unlockedAlive.findIndex((s) => s.numId === this.activeCharNum);
    const next = unlockedAlive[(idx + 1) % unlockedAlive.length];
    return this.switchCharacter(next.numId);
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
    return now < this.shieldActiveUntil || now < this.cardboardBlockUntil;
  }

  isParryWindow(now = this.scene.time.now) {
    return now < this.parryPerfectUntil;
  }

  isCardboardBlock(now = this.scene.time.now) {
    return this.activeCharNum === 2 && now < this.cardboardBlockUntil;
  }

  getStatusBadgeText(now = this.scene.time.now) {
    const def = this.getActiveDef();
    if (def.numId === 3 && this.jasonBuff && now < this.jasonBuff.until) {
      const map = { spd: '+VEL', atk: '+ATQ', regen: 'REGEN' };
      return map[this.jasonBuff.type] || '';
    }
    if (def.numId === 5 && this.alvesBlessedAttack) return '250% LUZ';
    if (def.numId === 6) {
      return now < this.andreyReloadUntil ? 'RECARGA...' : `BALAS:${this.andreyAmmo}/8`;
    }
    if (def.numId === 7) {
      const ammo = this.scene?.saveState?.STATE_MV_AMMO ?? 1;
      return `SUCATA:${ammo}`;
    }
    if (def.numId === 2) return this.equipment?.acerolaArmorV2 ? 'ARM+40%' : 'TI SUPORTE';
    return '';
  }

  update(time, keys, enemies = [], projectiles = [], onCombatAction = null) {
    if (!this.sprite.active) return;
    const elev = this.sprite.getData?.('elevation') || 0;
    syncEntityDepth(this.sprite, elev);
    if (this.groundShadow?.active) {
      this.groundShadow.setPosition(this.sprite.x, this.sprite.y + 1);
      this.groundShadow.setDepth(computeEntityDepth(this.sprite.y, elev, -2));
      this.groundShadow.setVisible(this.sprite.visible);
    }
    if (this.state === PLAYER_STATES.CUTSCENE_LOCK || this.state === PLAYER_STATES.DEAD) {
      this.sprite.body.setVelocity(0, 0);
      return;
    }

    const def = this.getActiveDef();
    const slot = this.getActiveSlot();

    // Regeneração natural lenta de Energia + Passiva de Jason (Regeneração HP) + Onisciência de O Vigia
    if (time >= this.nextRegenTickAt) {
      this.nextRegenTickAt = time + 900;
      if (slot.energy < slot.maxEnergy) {
        slot.energy = Math.min(slot.maxEnergy, slot.energy + (def.numId === 8 ? 14 : 4));
      }
      if (def.numId === 3 && this.jasonBuff?.type === 'regen' && time < this.jasonBuff.until) {
        this.hp = Math.min(this.maxHp, this.hp + 5);
      }
      if (def.numId === 8 && this.hp < this.maxHp) {
        this.hp = Math.min(this.maxHp, this.hp + 6);
      }
    }

    // Campo Estático contínuo de Marya [V]
    if (time < this.maryaStaticUntil) {
      this.staticFieldGfx
        .setVisible(true)
        .setPosition(this.sprite.x, this.sprite.y - 4)
        .setDepth(computeEntityDepth(this.sprite.y, elev, -1));
      if (time >= this.nextStaticTickAt) {
        this.nextStaticTickAt = time + 450;
        enemies.forEach((enemy) => {
          if (!enemy?.alive) return;
          const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, enemy.sprite.x, enemy.sprite.y);
          if (dist <= 48) {
            enemy.takeDamage(9, enemy.sprite.x - this.sprite.x, enemy.sprite.y - this.sprite.y, 45, false, false);
            enemy.applyParalyze?.(time, 650);
          }
        });
      }
    } else {
      this.staticFieldGfx.setVisible(false);
    }

    // Atualiza visual do Escudo de Papel / Manopla de Papelão / Cruz Dourada
    if (this.isShieldActive(time)) {
      const shieldColor = this.isCardboardBlock(time)
        ? PALETTE.ORANGE
        : this.isParryWindow(time)
          ? PALETTE.BRIGHT_GOLD
          : def.accentColor;
      this.shieldVisual
        .setVisible(true)
        .setTint(shieldColor)
        .setPosition(this.sprite.x, this.sprite.y - 6)
        .setDepth(computeEntityDepth(this.sprite.y, elev, 2));
    } else {
      this.shieldVisual.setVisible(false);
    }

    // Pulo estilo Beat 'em up (JUMP)
    if (time < this.jumpActiveUntil) {
      const progress = Math.min(1, (time - this.jumpStartAt) / this.jumpDuration);
      const lift = Math.sin(progress * Math.PI) * 14;
      this.sprite.setOrigin(0.5, 0.85 + lift / 32);
    } else {
      this.sprite.setOrigin(0.5, 0.85);
    }

    // Troca rápida de personagem (Teclas 1 a 7, 8 p/ O Vigia NG+, ou Q / LT)
    if (this.combatUnlocked) {
      const numKeys = [keys.one, keys.two, keys.three, keys.four, keys.five, keys.six, keys.seven, keys.eight];
      for (let i = 0; i < numKeys.length; i += 1) {
        if (numKeys[i] && Phaser.Input.Keyboard.JustDown(numKeys[i])) {
          if (i === 7 && !this.party[8]?.unlocked) continue;
          this.switchCharacter(i + 1);
        }
      }
      if ((keys.q && Phaser.Input.Keyboard.JustDown(keys.q)) || GamepadSystem.justPressed('potion')) {
        this.cycleNextCharacter();
      }
    }

    if (time < this.dodgeActiveUntil) {
      this.setState(PLAYER_STATES.DODGE);
      this.sprite.body.setVelocity(this.dodgeVelocity.x, this.dodgeVelocity.y);
      return;
    }

    if (this.isPerformingAction) {
      this.sprite.body.setVelocity(0, 0);
      if (this.combatUnlocked && (Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel'))) {
        this.isPerformingAction = false;
        this.performDodge(0, 0, onCombatAction);
      }
      return;
    }

    // Movimentação 8 direções (Setas ou WASD + Shift Esquerdo para correr)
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

    const isRunning = Boolean(keys.shift?.isDown || (!this.combatUnlocked && GamepadSystem.isDown('sword')));
    let baseSpeed = def.stats.spd || 112;
    if (def.numId === 3 && this.jasonBuff?.type === 'spd' && time < this.jasonBuff.until) {
      baseSpeed *= 1.3;
    }
    if (isRunning) baseSpeed *= 1.32;
    if (this.isCardboardBlock(time)) baseSpeed *= 0.55;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      const speed = baseSpeed * Math.min(1, len);
      this.sprite.body.setVelocity((vx / len) * speed, (vy / len) * speed);

      if (Math.abs(vx) > Math.abs(vy)) {
        this.setDirection(vx < 0 ? 'left' : 'right');
      } else {
        this.setDirection(vy < 0 ? 'up' : 'down');
      }
      this.setState(time < this.jumpActiveUntil ? PLAYER_STATES.JUMP : (isRunning ? PLAYER_STATES.RUN : PLAYER_STATES.WALK));
      this.playAction('walk');
    } else {
      this.sprite.body.setVelocity(0, 0);
      this.setState(time < this.jumpActiveUntil ? PLAYER_STATES.JUMP : PLAYER_STATES.IDLE);
      this.playAction('idle');
    }

    // Pulo leve em Space quando não está disparando Ultimate
    if (keys.space && Phaser.Input.Keyboard.JustDown(keys.space) && time >= this.jumpActiveUntil + 80) {
      this.jumpStartAt = time;
      this.jumpActiveUntil = time + this.jumpDuration;
      this.setState(PLAYER_STATES.JUMP);
      AudioSystem.playDodge(this.scene);
    }

    if (!this.combatUnlocked || !slot.has_weapon || !slot.combat_enabled) return;

    if (time > this.comboResetAt) {
      this.comboStep = 0;
    }

    // Comandos de Combate: [Z] Leve, [X] Pesado, [C] Esquiva (0.25s i-frames), [V] Tática/Parry, [R] Ultimate
    if (Phaser.Input.Keyboard.JustDown(keys.z) || GamepadSystem.justPressed('light')) {
      this.performLightAttack(time, enemies, onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.x) || GamepadSystem.justPressed('heavy')) {
      this.performHeavyAttack(time, enemies, onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.c) || GamepadSystem.justPressed('cancel')) {
      this.performDodge(vx, vy, onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.v) || GamepadSystem.justPressed('shield')) {
      this.performTacticalSkill(time, enemies, projectiles, onCombatAction);
    } else if (Phaser.Input.Keyboard.JustDown(keys.r) || GamepadSystem.justPressed('ultimate')) {
      this.performUltimateSkill(enemies, onCombatAction);
    }
  }

  /**
   * Calcula multiplicador de dano considerando passivas, Dado da Sorte (+5% crit),
   * Criatividade Insana de Acerola (15% crit 3x), Aleatoriedade de Jason,
   * Golpe da Graça de Alves (250%) e Narcisismo Supremo de Mv (+20% acima de 80% HP).
   */
  computeAttackPower(baseMult = 1.0) {
    const now = this.scene.time.now;
    const def = this.getActiveDef();
    let atk = def.stats.atk * baseMult;
    let isCrit = false;
    let critTag = null;

    // Passiva Mv: Olho Fotográfico (+20% precisão/dano quando HP > 80%)
    if (def.numId === 7 && this.hp > this.maxHp * 0.8) {
      atk *= 1.2;
    }

    // Upgrades oficiais da Cena 14 (Armário / Almoxarifado)
    if (def.numId === 3 && this.equipment?.jasonLeadGloves) atk *= 1.2;
    if (def.numId === 6 && this.equipment?.andreyJudgeGavel) atk *= 1.18;
    if (def.numId === 4 && this.equipment?.maryaHighVoltageWhip) atk *= 1.18;

    // Passiva Jason: Buff Aleatório de Dano (+30%)
    if (def.numId === 3 && this.jasonBuff?.type === 'atk' && now < this.jasonBuff.until) {
      atk *= 1.3;
    }

    // Golpe da Graça de Alves: Próximo ataque causa 250% de dano!
    if (def.numId === 5 && this.alvesBlessedAttack) {
      atk *= 2.5;
      this.alvesBlessedAttack = false;
      isCrit = true;
      critTag = 'LUZ TEMPLÁRIA 250%!';
    }

    // Passiva Acerola: Criatividade Insana (15% de chance de Crítico Triplo 3x!)
    if (def.numId === 2 && Math.random() < 0.15) {
      atk *= 3.0;
      isCrit = true;
      critTag = 'CRÍTICO INSANO 3X!';
    } else {
      // Crítico padrão (8% + 5% com Dado da Sorte do Andrey)
      const critChance = 0.08 + (this.equipment?.dadoSorte ? 0.05 : 0);
      if (Math.random() < critChance) {
        atk *= 1.5;
        isCrit = true;
      }
    }

    return { dmg: Math.round(atk), isCrit, critTag };
  }

  // ===========================================================================
  // [Z] ATAQUE LEVE (COMBO 3 HITS / DISPAROS POR PERSONAGEM)
  // ===========================================================================
  performLightAttack(time, enemies, onCombatAction) {
    if (time < this.attackCooldownUntil) return;
    const def = this.getActiveDef();
    const dir = this.getFacingVector();

    // [ID 6] ANDREY — Disparos rápidos à distância com a Pistola de Fogo (8 tiros + recarga rápida automática)
    if (def.numId === 6) {
      if (time < this.andreyReloadUntil) {
        AudioSystem.playCancel(this.scene);
        return;
      }
      this.setState(PLAYER_STATES.ATTACK_LIGHT);
      this.attackCooldownUntil = time + 175;
      this.playAction('attack');
      AudioSystem.playSlash(this.scene);

      this.andreyAmmo -= 1;
      const { dmg, isCrit } = this.computeAttackPower(0.95);
      this.spawnHeroProjectile(
        this.sprite.x + dir.x * 14,
        this.sprite.y - 8 + dir.y * 14,
        dir.x * 260,
        dir.y * 260,
        dmg,
        PALETTE.ORANGE,
        enemies,
        { pierce: false, isCrit, radius: 15 }
      );

      if (this.andreyAmmo <= 0) {
        this.andreyReloadUntil = time + 720;
        this.showFloatingTag('RECARGA RÁPIDA!', PALETTE.SKY_HORIZON);
        this.scene.time.delayedCall(720, () => {
          this.andreyAmmo = 8;
          this.scene.refreshHud?.();
        });
      }
      onCombatAction?.('light', true);
      return;
    }

    // [ID 7] MV — Feixes laser de alta velocidade que perfuram alvos em linha reta!
    if (def.numId === 7) {
      this.setState(PLAYER_STATES.ATTACK_LIGHT);
      this.attackCooldownUntil = time + 215;
      this.playAction('attack');
      AudioSystem.playShadowSlash(this.scene);

      const { dmg, isCrit } = this.computeAttackPower(1.05);
      const beamLen = 155;
      const x1 = this.sprite.x + dir.x * 10;
      const y1 = this.sprite.y - 8 + dir.y * 10;
      const x2 = x1 + dir.x * beamLen;
      const y2 = y1 + dir.y * beamLen;

      const beam = this.scene.add.graphics().setDepth(8500);
      beam.lineStyle(4, PALETTE.NEON_VIOLET, 0.45);
      beam.lineBetween(x1, y1, x2, y2);
      beam.lineStyle(1.5, PALETTE.BRIGHT_RED, 1);
      beam.lineBetween(x1, y1, x2, y2);
      this.scene.tweens.add({ targets: beam, alpha: 0, duration: 140, onComplete: () => beam.destroy() });

      let hitAny = false;
      const line = new Phaser.Geom.Line(x1, y1, x2, y2);
      enemies.forEach((enemy) => {
        if (!enemy?.alive) return;
        const circle = new Phaser.Geom.Circle(enemy.sprite.x, enemy.sprite.y - 6, 16);
        if (Phaser.Geom.Intersects.LineToCircle(line, circle)) {
          enemy.takeDamage(dmg, dir.x, dir.y, 70, isCrit, false);
          this.gainUltimate(8);
          hitAny = true;
        }
      });
      onCombatAction?.('light', hitAny);
      return;
    }

    // Combos corpo a corpo / média distância (Dz, Acerola, Jason, Marya, Alves, O Vigia)
    this.setState(PLAYER_STATES.ATTACK_LIGHT);
    this.comboStep = (this.comboStep % 3) + 1;
    this.comboResetAt = time + 650;
    this.attackCooldownUntil = time + (def.numId === 2 ? 270 : (this.comboStep === 3 ? 320 : 195));

    this.playAction('attack');
    AudioSystem.playSlash(this.scene);

    let reach = this.comboStep === 3 ? 40 : 32;
    let arcDot = -0.2;
    let fxTint = def.accentColor;
    let isHeavyHit = false;
    let comboMult = this.comboStep === 3 ? 1.35 : 1.0;

    // [ID 3] JASON KRUEGER — Combo Metamorfo (1: Espada -> 2: Lança longa -> 3: Martelo pesado que derruba!)
    if (def.numId === 3) {
      if (this.comboStep === 1) {
        reach = 32;
        fxTint = PALETTE.CYAN;
      } else if (this.comboStep === 2) {
        reach = 52;
        fxTint = PALETTE.BRIGHT_GREEN;
        this.showFloatingTag('LANÇA HOLO!', PALETTE.BRIGHT_GREEN);
      } else {
        reach = 42;
        isHeavyHit = true;
        comboMult = 1.55;
        fxTint = PALETTE.BRIGHT_GOLD;
        this.showFloatingTag('MARTELO HOLO!', PALETTE.BRIGHT_GOLD);
      }
    } else if (def.numId === 4) {
      // [ID 4] MARYA — Chicotadas rápidas em arco amplo (média distância, múltiplos inimigos!)
      reach = 56;
      arcDot = -0.45;
      fxTint = 0x66f0ff;
    } else if (def.numId === 5) {
      // [ID 5] ALVES — Cortes sagrados (+dano contra criaturas sombrias)
      comboMult *= 1.2;
      fxTint = PALETTE.BRIGHT_GOLD;
    } else if (def.numId === 8) {
      // [ID 8] O VIGIA — Fios do Tempo
      reach = 68;
      arcDot = -0.6;
      fxTint = 0xe8f4ff;
    }

    const fx = this.scene.add
      .sprite(this.sprite.x + dir.x * (reach * 0.48), this.sprite.y - 6 + dir.y * (reach * 0.48), 'combat_fx', 0)
      .setRotation(dir.angle)
      .setScale(def.numId === 4 || def.numId === 8 ? 1.55 : (this.comboStep === 3 ? 1.3 : 1.05))
      .setTint(fxTint)
      .setDepth(this.sprite.y + 8);
    if (this.scene.anims.exists('fx_slash')) fx.play('fx_slash');
    fx.once('animationcomplete', () => fx.destroy());

    const { dmg, isCrit, critTag } = this.computeAttackPower(comboMult);
    if (critTag) this.showFloatingTag(critTag, PALETTE.BRIGHT_GOLD);

    let hitAny = false;
    enemies.forEach((enemy) => {
      if (!enemy?.alive) return;
      const dx = enemy.sprite.x - this.sprite.x;
      const dy = enemy.sprite.y - this.sprite.y;
      const dist = Math.hypot(dx, dy);
      const dot = dist > 0.1 ? (dx * dir.x + dy * dir.y) / dist : 1;
      if (dist <= reach && (dot >= arcDot || dist < 19)) {
        const kb = def.numId === 2 || (def.numId === 3 && this.comboStep === 3) ? 175 : 95;
        enemy.takeDamage(dmg, dx, dy, kb, isCrit, isHeavyHit);
        if (def.numId === 3 && this.comboStep === 3) {
          // Efeito aleatório no 3º hit de Jason!
          if (Math.random() < 0.5) enemy.applyStun?.(time, 900);
          else enemy.applyParalyze?.(time, 1100);
        }
        this.gainInk(10);
        this.gainUltimate(9);
        hitAny = true;
      }
    });

    if (hitAny) {
      this.scene.cameras.main.shake(50, 0.003);
      GamepadSystem.rumble(0.25, 45);
    }
    onCombatAction?.('light', hitAny);
  }

  // ===========================================================================
  // [X] ATAQUE PESADO (QUEBRA-GUARDA / HABILIDADE OFENSIVA POR PERSONAGEM)
  // ===========================================================================
  performHeavyAttack(time, enemies, onCombatAction) {
    if (time < this.attackCooldownUntil) return;
    const def = this.getActiveDef();
    const dir = this.getFacingVector();

    this.setState(PLAYER_STATES.ATTACK_HEAVY);
    this.attackCooldownUntil = time + 450;
    this.comboStep = 0;
    this.playAction('attack');
    AudioSystem.playHeavy(this.scene);

    // [ID 2] ACEROLA — Esmagamento no Chão (onda de choque em área + quebra-guarda!)
    if (def.numId === 2) {
      this.scene.cameras.main.shake(170, 0.009);
      const wave = this.scene.add.circle(this.sprite.x, this.sprite.y - 2, 16, PALETTE.ORANGE, 0.42).setDepth(8200);
      wave.setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 1);
      this.scene.tweens.add({ targets: wave, scale: 3.4, alpha: 0, duration: 260, onComplete: () => wave.destroy() });

      const { dmg, isCrit, critTag } = this.computeAttackPower(1.75);
      if (critTag) this.showFloatingTag(critTag, PALETTE.BRIGHT_GOLD);
      else this.showFloatingTag('ESMAGAMENTO!', PALETTE.ORANGE);

      let hitAny = false;
      enemies.forEach((e) => {
        if (!e?.alive) return;
        const dx = e.sprite.x - this.sprite.x;
        const dy = e.sprite.y - this.sprite.y;
        if (Math.hypot(dx, dy) <= 58) {
          e.takeDamage(dmg, dx, dy, 220, true, true);
          this.gainUltimate(14);
          hitAny = true;
        }
      });
      onCombatAction?.('heavy', hitAny);
      return;
    }

    // [ID 3] JASON KRUEGER — Disco Holográfico Ricocheteante!
    if (def.numId === 3) {
      const { dmg, isCrit } = this.computeAttackPower(1.45);
      this.launchRicochetHologramDisc(dir, dmg, isCrit, enemies);
      onCombatAction?.('heavy', true);
      return;
    }

    // [ID 4] MARYA — Estalo Elétrico (aplica PARALISADO por 2s e salta em cadeia!)
    if (def.numId === 4) {
      const { dmg, isCrit } = this.computeAttackPower(1.4);
      const hitChain = [];
      let originX = this.sprite.x + dir.x * 16;
      let originY = this.sprite.y - 6 + dir.y * 16;

      for (let hop = 0; hop < 4; hop += 1) {
        let nearest = null;
        let bestD = hop === 0 ? 78 : 92;
        enemies.forEach((e) => {
          if (!e?.alive || hitChain.includes(e)) return;
          const d = Phaser.Math.Distance.Between(originX, originY, e.sprite.x, e.sprite.y - 6);
          if (d <= bestD) {
            bestD = d;
            nearest = e;
          }
        });
        if (!nearest) break;

        const bolt = this.scene.add.graphics().setDepth(8600);
        bolt.lineStyle(2, 0x66f0ff, 1);
        bolt.beginPath();
        bolt.moveTo(originX, originY);
        bolt.lineTo((originX + nearest.sprite.x) / 2 + Phaser.Math.Between(-6, 6), (originY + nearest.sprite.y) / 2 + Phaser.Math.Between(-6, 6));
        bolt.lineTo(nearest.sprite.x, nearest.sprite.y - 6);
        bolt.strokePath();
        this.scene.tweens.add({ targets: bolt, alpha: 0, duration: 220, onComplete: () => bolt.destroy() });

        nearest.takeDamage(dmg, dir.x, dir.y, 85, isCrit, true);
        nearest.applyParalyze?.(time, 2000); // PARALISADO por 2s!
        hitChain.push(nearest);
        originX = nearest.sprite.x;
        originY = nearest.sprite.y - 6;
        this.gainUltimate(11);
      }

      if (hitChain.length === 0) {
        const spark = this.scene.add.circle(originX + dir.x * 18, originY + dir.y * 18, 16, 0x66f0ff, 0.35).setDepth(8400);
        this.scene.tweens.add({ targets: spark, scale: 1.5, alpha: 0, duration: 180, onComplete: () => spark.destroy() });
      } else {
        this.showFloatingTag('ESTALO ELÉTRICO!', 0x66f0ff);
      }
      onCombatAction?.('heavy', hitChain.length > 0);
      return;
    }

    // [ID 5] SEMINARISTA ALVES — Investida de Escudo (empurra, quebra guarda e atordoa!)
    if (def.numId === 5) {
      this.dodgeActiveUntil = time + 165;
      this.dodgeVelocity = { x: dir.x * 220, y: dir.y * 220 };
      const { dmg, isCrit } = this.computeAttackPower(1.65);
      this.showFloatingTag('INVESTIDA SAGRADA!', PALETTE.BRIGHT_GOLD);

      let hitAny = false;
      enemies.forEach((e) => {
        if (!e?.alive) return;
        const dx = e.sprite.x - this.sprite.x;
        const dy = e.sprite.y - this.sprite.y;
        if (Math.hypot(dx, dy) <= 52) {
          e.takeDamage(dmg, dir.x, dir.y, 210, isCrit, true);
          e.applyStun?.(time, 1400);
          this.gainUltimate(13);
          hitAny = true;
        }
      });
      onCombatAction?.('heavy', hitAny);
      return;
    }

    // [ID 6] ANDREY — Bola de Fogo / Raio Arcano do Livro de Magias (dano em área!)
    if (def.numId === 6) {
      const { dmg, isCrit } = this.computeAttackPower(1.7);
      this.showFloatingTag('BOLA DE FOGO!', PALETTE.ORANGE);
      this.spawnHeroProjectile(
        this.sprite.x + dir.x * 14,
        this.sprite.y - 8 + dir.y * 14,
        dir.x * 195,
        dir.y * 195,
        dmg,
        PALETTE.BRIGHT_RED,
        enemies,
        { isHeavy: true, isCrit, aoeRadius: 46, scale: 1.45 }
      );
      onCombatAction?.('heavy', true);
      return;
    }

    // [ID 7] MV — Disparo Carregado de Plasma (alto dano de alvo único + quebra guarda!)
    if (def.numId === 7) {
      const { dmg, isCrit } = this.computeAttackPower(2.15);
      this.showFloatingTag('PLASMA CARREGADO!', PALETTE.NEON_VIOLET);
      this.spawnHeroProjectile(
        this.sprite.x + dir.x * 14,
        this.sprite.y - 8 + dir.y * 14,
        dir.x * 285,
        dir.y * 285,
        dmg,
        PALETTE.NEON_VIOLET,
        enemies,
        { isHeavy: true, isCrit, scale: 1.5, radius: 18 }
      );
      onCombatAction?.('heavy', true);
      return;
    }

    // [ID 1] DZ (Golpe Pesado / Lança de Grafite após Missão Sec. 1) & [ID 8] O VIGIA
    const hasLance = Boolean(this.equipment?.lancaGrafite || this.equipment?.lancaPerfurante);
    const reach = def.numId === 8 ? 72 : (hasLance ? 64 : 42);
    if (hasLance && def.numId === 1) {
      this.showFloatingTag('LANÇA DE GRAFITE!', PALETTE.CYAN);
    }

    const fx = this.scene.add
      .sprite(this.sprite.x + dir.x * 22, this.sprite.y - 6 + dir.y * 22, 'combat_fx', 0)
      .setRotation(dir.angle)
      .setScale(hasLance || def.numId === 8 ? 1.65 : 1.35)
      .setTint(hasLance ? PALETTE.BRIGHT_GOLD : def.accentColor)
      .setDepth(this.sprite.y + 8);
    if (this.scene.anims.exists('fx_slash')) fx.play('fx_slash');
    fx.once('animationcomplete', () => fx.destroy());

    const { dmg, isCrit } = this.computeAttackPower(hasLance ? 2.05 : 1.75);
    let hitAny = false;
    enemies.forEach((enemy) => {
      if (!enemy?.alive) return;
      const dx = enemy.sprite.x - this.sprite.x;
      const dy = enemy.sprite.y - this.sprite.y;
      if (Math.hypot(dx, dy) <= reach) {
        enemy.takeDamage(dmg, dx, dy, 210, isCrit || true, true);
        if (def.numId === 8) enemy.applyStun?.(time, 1200);
        this.gainUltimate(15);
        hitAny = true;
      }
    });
    if (hitAny) this.scene.cameras.main.shake(90, 0.005);
    onCombatAction?.('heavy', hitAny);
  }

  // ===========================================================================
  // [C] ESQUIVA / DASH (COM 0.25s DE INVENCIBILIDADE / I-FRAMES)
  // ===========================================================================
  performDodge(inputVx, inputVy, onCombatAction) {
    const now = this.scene.time.now;
    if (now < this.dodgeCooldownUntil) return;

    this.setState(PLAYER_STATES.DODGE);
    this.dodgeCooldownUntil = now + 390;
    this.dodgeActiveUntil = now + 190;
    this.invulnerableUntil = now + 250; // 0.25s exatos de i-frames conforme GDD!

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

    this.dodgeVelocity = { x: dx * 225, y: dy * 225 };
    this.playAction('dodge');
    AudioSystem.playDodge(this.scene);

    const def = this.getActiveDef();
    for (let i = 0; i < 3; i += 1) {
      this.scene.time.delayedCall(i * 42, () => {
        if (!this.sprite.active) return;
        const ghost = this.scene.add
          .sprite(this.sprite.x, this.sprite.y, this.spriteKey, 0)
          .setOrigin(0.5, 0.85)
          .setFlipX(this.sprite.flipX)
          .setTint(def.accentColor)
          .setAlpha(0.42)
          .setDepth(this.sprite.y - 1);
        this.scene.tweens.add({ targets: ghost, alpha: 0, duration: 170, onComplete: () => ghost.destroy() });
      });
    }

    onCombatAction?.('dodge', true);
  }

  // ===========================================================================
  // [V] DEFESA / PARRY / HABILIDADE ESPECIAL TÁTICA POR PERSONAGEM
  // ===========================================================================
  performTacticalSkill(time, enemies, projectiles, onCombatAction) {
    if (time < this.shieldCooldownUntil) return;
    const def = this.getActiveDef();
    this.setState(PLAYER_STATES.BLOCK_PARRY);

    // [ID 2] ACEROLA — Bloqueio Absoluto com a Manopla de Papelão (absorve 80% do dano frontal!)
    if (def.numId === 2) {
      this.shieldCooldownUntil = time + 900;
      this.cardboardBlockUntil = time + 1400;
      AudioSystem.playConfirm(this.scene);
      this.showFloatingTag('MANOPLA PAPELÃO (-80% DANO)!', PALETTE.ORANGE);
      onCombatAction?.('shield', true);
      return;
    }

    // [ID 3] JASON KRUEGER — Clone Holográfico que atrai aggro dos inimigos por 4 segundos!
    if (def.numId === 3) {
      this.shieldCooldownUntil = time + 4500;
      AudioSystem.playIllusion(this.scene);
      const dir = this.getFacingVector();
      const cx = this.sprite.x + dir.x * 24;
      const cy = this.sprite.y + dir.y * 16;

      if (this.scene.activeHologramClone) {
        this.scene.activeHologramClone.sprite?.destroy?.();
        this.scene.activeHologramClone.ring?.destroy?.();
      }

      const cloneSpr = this.scene.add
        .sprite(cx, cy, 'hero_jason', 0)
        .setOrigin(0.5, 0.85)
        .setTint(PALETTE.CYAN)
        .setAlpha(0.75)
        .setDepth(cy);
      const cloneRing = this.scene.add.circle(cx, cy - 4, 16, PALETTE.CYAN, 0.22).setDepth(cy - 1);
      this.scene.tweens.add({ targets: [cloneSpr, cloneRing], alpha: { from: 0.45, to: 0.85 }, yoyo: true, repeat: -1, duration: 220 });

      const cloneObj = {
        active: true,
        x: cx,
        y: cy,
        sprite: cloneSpr,
        ring: cloneRing,
        expiresAt: time + 4000,
      };
      this.scene.activeHologramClone = cloneObj;
      this.showFloatingTag('CLONE HOLOGRÁFICO (4s)!', PALETTE.CYAN);

      this.scene.time.delayedCall(4000, () => {
        if (this.scene.activeHologramClone === cloneObj) {
          cloneObj.active = false;
          cloneSpr?.destroy?.();
          cloneRing?.destroy?.();
          this.scene.activeHologramClone = null;
        }
      });
      onCombatAction?.('shield', true);
      return;
    }

    // [ID 4] MARYA — Campo Estático (zona elétrica ao redor dela causando dano contínuo!)
    if (def.numId === 4) {
      this.shieldCooldownUntil = time + 3600;
      this.maryaStaticUntil = time + 4200;
      this.nextStaticTickAt = time;
      AudioSystem.playUltimate(this.scene);
      this.showFloatingTag('CAMPO ESTÁTICO!', 0x66f0ff);
      onCombatAction?.('shield', true);
      return;
    }

    // [ID 5] SEMINARISTA ALVES — "Golpe da Graça":
    // Cura 25% HP (+20% após Missão Sec. 2 = 45%) de TODOS os aliados ativos, ergue escudo e carrega 250% dano!
    if (def.numId === 5) {
      this.shieldCooldownUntil = time + 5200;
      this.shieldActiveUntil = time + 1200;
      this.alvesBlessedAttack = true;
      AudioSystem.playPotion(this.scene);

      const healRatio = this.equipment?.resenhaAbencoada ? 0.45 : 0.25;
      Object.values(this.party).forEach((member) => {
        if (member.unlocked) {
          const healAmt = Math.round(member.maxHp * healRatio);
          member.hp = Math.min(member.maxHp, Math.max(1, member.hp) + healAmt);
        }
      });

      const halo = this.scene.add.circle(this.sprite.x, this.sprite.y - 6, 18, PALETTE.BRIGHT_GOLD, 0.35).setDepth(8500);
      halo.setStrokeStyle(2, PALETTE.WHITE, 1);
      this.scene.tweens.add({ targets: halo, scale: 3.2, alpha: 0, duration: 420, onComplete: () => halo.destroy() });

      const quote = ALVES_QUOTES[Math.floor(Math.random() * ALVES_QUOTES.length)];
      this.showFloatingTag(`GOLPE DA GRAÇA! +${Math.round(healRatio * 100)}% HP!`, PALETTE.BRIGHT_GOLD);
      UIBuilder.showToast(this.scene, `Alves: "${quote}" (Próx. golpe: 250%!)`, PALETTE.BRIGHT_GOLD, 46);
      this.scene.refreshHud?.();
      onCombatAction?.('shield', true);
      return;
    }

    // [ID 6] ANDREY — "Argumentação Lógica": reduz defesa do inimigo alvo em 30% por 8 segundos!
    if (def.numId === 6) {
      this.shieldCooldownUntil = time + 3200;
      AudioSystem.playConfirm(this.scene);

      let count = 0;
      enemies.forEach((e) => {
        if (!e?.alive) return;
        if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y) <= 135) {
          e.applyDefenseDown?.(time, 8000);
          count += 1;
        }
      });
      this.showFloatingTag(count > 0 ? 'ARGUMENTAÇÃO LÓGICA (-30% DEF)!' : 'ANALISANDO CAMPO...', PALETTE.SKY_HORIZON);
      onCombatAction?.('shield', count > 0);
      return;
    }

    // [ID 7] MV — Passo Sombrio (teleporte curto para trás do inimigo mais próximo!)
    if (def.numId === 7) {
      this.shieldCooldownUntil = time + 1600;
      this.invulnerableUntil = time + 300;
      AudioSystem.playBlink(this.scene);

      let nearest = null;
      let bestDist = 160;
      enemies.forEach((e) => {
        if (!e?.alive || e.state === 'hidden_in_triad') return;
        const d = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, e.sprite.x, e.sprite.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = e;
        }
      });

      const oldShadow = this.scene.add.circle(this.sprite.x, this.sprite.y - 8, 12, PALETTE.NEON_VIOLET, 0.5).setDepth(8400);
      this.scene.tweens.add({ targets: oldShadow, scale: 1.8, alpha: 0, duration: 220, onComplete: () => oldShadow.destroy() });

      if (nearest) {
        const dx = nearest.sprite.x - this.sprite.x;
        const dy = nearest.sprite.y - this.sprite.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const tx = Phaser.Math.Clamp(nearest.sprite.x + (dx / len) * 24, 24, this.scene.physics.world.bounds.width - 24);
        const ty = Phaser.Math.Clamp(nearest.sprite.y + (dy / len) * 24, 36, this.scene.physics.world.bounds.height - 20);
        this.sprite.setPosition(tx, ty);
        this.setDirection(dx >= 0 ? 'left' : 'right');
      } else {
        const dir = this.getFacingVector();
        this.sprite.setPosition(this.sprite.x + dir.x * 48, this.sprite.y + dir.y * 48);
      }
      this.showFloatingTag('PASSO SOMBRIO!', PALETTE.NEON_VIOLET);
      onCombatAction?.('shield', true);
      return;
    }

    // [ID 1] DZ — Escudo de Papel (Parry 0.2s: reflete projéteis e atordoa corpo a corpo!)
    // & [ID 8] O VIGIA — Égide Onisciente
    this.shieldCooldownUntil = time + 560;
    this.shieldActiveUntil = time + 520;
    this.parryPerfectUntil = time + 240; // Janela responsiva de 0.2s p/ Parry perfeito!
    AudioSystem.playConfirm(this.scene);

    if (def.numId === 8) {
      this.hp = Math.min(this.maxHp, this.hp + 45);
    }

    let parriedSomething = false;
    (projectiles || []).forEach((proj) => {
      if (!proj || !proj.active || proj.reflected) return;
      const d = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y - 6, proj.x, proj.y);
      if (d <= 44) {
        proj.reflected = true;
        proj.vx *= -1.65;
        proj.vy *= -1.65;
        proj.setTint?.(PALETTE.CYAN);
        parriedSomething = true;
      }
    });

    if (parriedSomething) {
      this.triggerParryFeedback(enemies);
    }
    onCombatAction?.('shield', parriedSomething);
  }

  triggerParryFeedback(enemies, meleeAttacker = null) {
    AudioSystem.playParry(this.scene);
    this.showFloatingTag('PARRY PERFEITO!', PALETTE.BRIGHT_GOLD);
    this.gainInk(22);
    this.gainUltimate(18);
    GamepadSystem.rumble(0.5, 95);

    const now = this.scene.time.now;
    if (meleeAttacker?.alive) {
      meleeAttacker.applyStun?.(now, 1600);
      meleeAttacker.takeDamage(16, meleeAttacker.sprite.x - this.sprite.x, meleeAttacker.sprite.y - this.sprite.y, 150, true, false);
    }

    const shock = this.scene.add.circle(this.sprite.x, this.sprite.y - 4, 14, PALETTE.CYAN, 0.42).setDepth(8000);
    this.scene.tweens.add({ targets: shock, scale: 3.0, alpha: 0, duration: 220, onComplete: () => shock.destroy() });

    (enemies || []).forEach((enemy) => {
      if (!enemy?.alive) return;
      if (Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, enemy.sprite.x, enemy.sprite.y) <= 48) {
        enemy.applyStun?.(now, 1300);
      }
    });
  }

  // ===========================================================================
  // [R] ULTIMATE COLETIVA / DRAGAOZINHO DE PAPEL AZUL-CIANO (REQUER 100%)
  // ===========================================================================
  performUltimateSkill(enemies, onCombatAction) {
    const bossReady = enemies.some((e) => e?.alive && e.isFinalBoss && e.awaitingUltimateFinish);
    if (this.ultimate < 100 && !bossReady) {
      AudioSystem.playCancel(this.scene);
      UIBuilder.showToast(this.scene, `Energia Ultimate: ${Math.floor(this.ultimate)}/100%`, PALETTE.ORANGE, 46);
      return;
    }

    this.setState(PLAYER_STATES.SKILL_ULTIMATE);
    this.ultimate = 0;
    this.invulnerableUntil = this.scene.time.now + 1100;
    this.playAction('ultimate');

    AudioSystem.playUltimate(this.scene);
    AudioSystem.playDragon(this.scene);
    this.scene.cameras.main.flash(300, 92, 225, 230);
    this.scene.cameras.main.shake(280, 0.012);
    GamepadSystem.rumble(0.85, 280);

    const def = this.getActiveDef();
    if (def.numId === 8) {
      this.showFloatingTag('JULGAMENTO DO MULTIVERSO!', 0xe8f4ff);
    } else {
      this.showFloatingTag('VAI, DRAGAOZINHO!', PALETTE.CYAN);
    }

    // Dragão de papel azul-ciano atravessa toda a tela causando dano massivo em área!
    const dir = this.getFacingVector();
    const goLeft = dir.x < 0;
    const startX = this.scene.cameras.main.scrollX + (goLeft ? GAME_WIDTH + 32 : -32);
    const endX = this.scene.cameras.main.scrollX + (goLeft ? -48 : GAME_WIDTH + 48);
    const flyY = this.sprite.y - 10;

    const dragon = this.scene.add
      .sprite(startX, flyY, 'dragon_ult', 0)
      .setFlipX(goLeft)
      .setScale(1.45)
      .setTint(def.numId === 8 ? 0xe8f4ff : 0x70f5ff)
      .setDepth(9600);
    if (this.scene.anims.exists('dragon_ult_fly')) {
      dragon.play('dragon_ult_fly');
    }

    this.scene.tweens.add({
      targets: dragon,
      x: endX,
      duration: 680,
      ease: 'Sine.easeInOut',
      onComplete: () => dragon.destroy(),
    });

    const ultDamage = def.numId === 8 ? 220 : 125;
    enemies.forEach((enemy) => {
      if (!enemy?.alive) return;
      if (enemy.awaitingUltimateFinish) {
        enemy.awaitingUltimateFinish = false;
        enemy.hp = 1;
      }
      enemy.takeDamage(ultDamage, dir.x, dir.y, 180, true, true, true);
    });

    this.scene.onUltimateExecuted?.();
    onCombatAction?.('ultimate', true);
  }

  // ===========================================================================
  // PROJÉTEIS DOS HERÓIS (ANDREY, MV, JASON DISCO RICOCHETEANTE)
  // ===========================================================================
  spawnHeroProjectile(x, y, vx, vy, dmg, color, enemies, opts = {}) {
    const orb = this.scene.add
      .circle(x, y, opts.aoeRadius ? 5 : 3.5, color, 0.95)
      .setStrokeStyle(1, PALETTE.WHITE, 0.9)
      .setDepth(8500);

    const bornAt = this.scene.time.now;
    const hitRadius = opts.radius || 16;

    const ev = this.scene.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        if (!orb.active || !this.scene.sys.isActive()) {
          ev.remove();
          orb.destroy();
          return;
        }
        if (this.scene.time.now - bornAt > 1200) {
          ev.remove();
          orb.destroy();
          return;
        }
        orb.x += vx * 0.016;
        orb.y += vy * 0.016;

        for (let i = 0; i < enemies.length; i += 1) {
          const e = enemies[i];
          if (!e?.alive || e.state === 'hidden_in_triad') continue;
          if (Phaser.Math.Distance.Between(orb.x, orb.y, e.sprite.x, e.sprite.y - 6) <= hitRadius) {
            if (opts.aoeRadius) {
              AudioSystem.playExplosion(this.scene);
              const blast = this.scene.add.circle(orb.x, orb.y, opts.aoeRadius, color, 0.4).setDepth(8550);
              this.scene.tweens.add({ targets: blast, scale: 1.3, alpha: 0, duration: 220, onComplete: () => blast.destroy() });
              enemies.forEach((other) => {
                if (!other?.alive) return;
                if (Phaser.Math.Distance.Between(orb.x, orb.y, other.sprite.x, other.sprite.y - 6) <= opts.aoeRadius) {
                  other.takeDamage(dmg, vx, vy, 130, opts.isCrit, true);
                }
              });
            } else {
              e.takeDamage(dmg, vx, vy, 90, opts.isCrit, Boolean(opts.isHeavy));
            }
            this.gainUltimate(opts.isHeavy ? 13 : 7);
            ev.remove();
            orb.destroy();
            return;
          }
        }
      },
    });
  }

  launchRicochetHologramDisc(dir, dmg, isCrit, enemies) {
    const disc = this.scene.add
      .circle(this.sprite.x + dir.x * 14, this.sprite.y - 8 + dir.y * 14, 6, PALETTE.CYAN, 0.9)
      .setStrokeStyle(2, PALETTE.BRIGHT_GREEN, 1)
      .setDepth(8550);

    this.showFloatingTag('DISCO HOLOGRÁFICO!', PALETTE.CYAN);
    const visited = [];
    const aliveList = () => enemies.filter((e) => e?.alive && e.state !== 'hidden_in_triad' && !visited.includes(e));

    const bounceNext = (bouncesLeft) => {
      if (!disc.active || bouncesLeft <= 0) {
        disc.destroy();
        return;
      }
      const candidates = aliveList();
      if (candidates.length === 0) {
        this.scene.tweens.add({
          targets: disc,
          x: disc.x + dir.x * 95,
          y: disc.y + dir.y * 95,
          alpha: 0,
          duration: 240,
          onComplete: () => disc.destroy(),
        });
        return;
      }
      candidates.sort((a, b) =>
        Phaser.Math.Distance.Between(disc.x, disc.y, a.sprite.x, a.sprite.y) -
        Phaser.Math.Distance.Between(disc.x, disc.y, b.sprite.x, b.sprite.y)
      );
      const target = candidates[0];
      visited.push(target);

      this.scene.tweens.add({
        targets: disc,
        x: target.sprite.x,
        y: target.sprite.y - 6,
        duration: 145,
        onComplete: () => {
          if (target.alive) {
            target.takeDamage(dmg, dir.x, dir.y, 110, isCrit, true);
            this.gainUltimate(10);
          }
          bounceNext(bouncesLeft - 1);
        },
      });
    };

    bounceNext(4);
  }

  // ===========================================================================
  // RECEBIMENTO DE DANO, PARRY CORPO A CORPO & TROCA AUTOMÁTICA SE CAIR
  // ===========================================================================
  takeDamage(amount, isProjectile = false, attacker = null, enemies = []) {
    const now = this.scene.time.now;
    if (now < this.invulnerableUntil || this.state === PLAYER_STATES.DEAD || this.state === PLAYER_STATES.CUTSCENE_LOCK) {
      return;
    }

    // Parry perfeito de Dz / O Vigia (0.2s antes do impacto!)
    if (this.isParryWindow(now)) {
      triggerCombatImpact(this.scene, 'parry');
      this.triggerParryFeedback(enemies, isProjectile ? null : attacker);
      this.scene.refreshHud?.();
      return;
    }

    // Bloqueio Absoluto da Manopla de Papelão de Acerola (absorve 80% do dano frontal!)
    let finalDmg = amount;
    if (this.isCardboardBlock(now)) {
      finalDmg = Math.max(1, Math.round(amount * 0.2));
      AudioSystem.playParry(this.scene);
      this.showFloatingTag(`PAPELÃO -80%! (-${finalDmg})`, PALETTE.ORANGE);
      this.invulnerableUntil = now + 380;
      this.hp = Math.max(0, this.hp - finalDmg);
      this.scene.refreshHud?.();
      if (this.hp <= 0) this.handleHeroDown();
      return;
    }

    // Escudo ativo fora da janela de parry reduz dano pela metade
    if (this.isShieldActive(now)) {
      finalDmg = Math.max(1, Math.round(amount * 0.45));
      AudioSystem.playParry(this.scene);
    } else {
      AudioSystem.playHit(this.scene);
      this.setState(PLAYER_STATES.HURT);
    }

    const defStat = this.getActiveDef().stats.def || 10;
    const armorBonus = this.activeCharNum === 2 && this.equipment?.acerolaArmorV2 ? 0.6 : 1.0;
    const mitigated = Math.max(1, Math.round(finalDmg * armorBonus * (1 - Math.min(0.45, defStat * 0.015))));
    this.hp = Math.max(0, this.hp - mitigated);
    this.invulnerableUntil = now + 520;

    this.sprite.setTint(PALETTE.BRIGHT_RED);
    this.scene.time.delayedCall(120, () => {
      if (this.sprite?.active) this.sprite.clearTint();
    });

    triggerCombatImpact(this.scene, 'hurt', {
      dirX: attacker?.sprite ? this.sprite.x - attacker.sprite.x : 0,
      dirY: attacker?.sprite ? this.sprite.y - attacker.sprite.y : 0,
    });
    GamepadSystem.rumble(0.4, 90);
    this.showFloatingTag(`-${mitigated}`, PALETTE.BRIGHT_RED);
    this.scene.refreshHud?.();

    if (this.hp <= 0) {
      this.handleHeroDown();
    }
  }

  handleHeroDown() {
    const aliveOther = this.getUnlockedSlots().find((s) => s.numId !== this.activeCharNum && s.hp > 0);
    if (aliveOther) {
      const fallenName = this.getActiveDef().shortName;
      UIBuilder.showToast(this.scene, `${fallenName} recuou! ${aliveOther.name} entrou!`, PALETTE.ORANGE, 46);
      this.applyCharacterSprite(aliveOther.numId, true);
      this.invulnerableUntil = this.scene.time.now + 900;
      this.scene.refreshHud?.();
    } else {
      this.setState(PLAYER_STATES.DEAD);
    }
  }

  hasAnyHeroAlive() {
    if (!this.combatUnlocked) return this.hp > 0;
    return this.getUnlockedSlots().some((s) => s.hp > 0);
  }

  reviveAllParty() {
    this.state = PLAYER_STATES.IDLE;
    Object.values(this.party).forEach((s) => {
      s.hp = s.maxHp;
      s.energy = s.maxEnergy;
    });
  }

  gainInk(amount) {
    const slot = this.getActiveSlot();
    slot.energy = Math.min(slot.maxEnergy, slot.energy + amount);
  }

  gainUltimate(amount) {
    const mult = this.equipment?.memoriaEstabilizada ? 1.25 : 1.0;
    this.ultimate = Math.min(100, this.ultimate + Math.round(amount * mult));
  }

  usePotion() {
    if (this.potions <= 0 || this.hp >= this.maxHp) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.potions -= 1;
    const heal = Math.min(65, this.maxHp - this.hp);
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
    Object.values(this.party).forEach((s) => {
      if (s.unlocked) {
        s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.5));
        s.energy = s.maxEnergy;
      }
    });
    this.gainUltimate(35);
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag('ISOTÔNICO! +50% TIME!', PALETTE.CYAN);
    return true;
  }

  useSalgado() {
    if (this.salgados <= 0 || this.hp >= this.maxHp) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.salgados -= 1;
    this.hp = Math.min(this.maxHp, this.hp + 45);
    this.gainInk(30);
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag('+45 HP / +30 EN', PALETTE.BRIGHT_GOLD);
    return true;
  }

  useCafe() {
    if (this.cafes <= 0) {
      AudioSystem.playCancel(this.scene);
      return false;
    }
    this.cafes -= 1;
    this.ink = this.maxInk;
    this.gainUltimate(40);
    AudioSystem.playPotion(this.scene);
    this.showFloatingTag('+ENERGIA & +40% ULT!', PALETTE.ORANGE);
    return true;
  }

  showFloatingTag(text, color = PALETTE.WHITE) {
    const lbl = UIBuilder.createText(this.scene, this.sprite.x, this.sprite.y - 34, text, {
      color,
      originX: 0.5,
      depth: 9100,
      scrollFactor: 1,
    });
    this.scene.tweens.add({
      targets: [lbl.main, lbl.shadow].filter(Boolean),
      y: '-=14',
      alpha: 0,
      duration: 680,
      onComplete: () => lbl.destroy(),
    });
  }

  destroy() {
    this.shieldVisual?.destroy?.();
    this.staticFieldGfx?.destroy?.();
    this.groundShadow?.destroy?.();
    this.sprite?.destroy?.();
  }
}
