/**
 * Classe base e registro centralizado de animações 16-bit Top-Down (3/4 SNES)
 * para heróis, NPCs aliados, inimigos e efeitos de combate.
 */

import { computeEntityDepth, syncEntityDepth } from '../rendering/RenderLayers.js';
import { configureFootHitbox } from '../rendering/WorldPhysicsManager.js';

export class BaseCharacter {
  constructor(scene, x, y, characterData) {
    this.scene = scene;
    this.data = characterData;
    this.spriteKey = characterData.spriteKey || 'marcelo_lima';
    this.isPerformingAction = false;
    this.facing = 'down'; // 'down' | 'up' | 'left' | 'right'

    this.sprite = scene.physics.add.sprite(x, y, this.spriteKey, 0);
    this.sprite.setCollideWorldBounds(true);

    const fh = this.sprite.frame?.height || 32;
    const is32Bit = fh >= 40;

    // Hitbox estilo A Link to the Past cobrindo a base dos pés (escala 1:1 nativa, ZERO distorção!)
    configureFootHitbox(this.sprite, {
      frameWidth: this.sprite.frame?.width || 32,
      frameHeight: fh,
      widthRatio: 0.42,
      heightRatio: is32Bit ? 0.30 : 0.44,
      maxWidth: 12,
      bottomPadding: 2,
      originY: is32Bit ? 0.90 : 0.85,
    });
    syncEntityDepth(this.sprite);

    // Sombra elíptica suave nos pés (acabamento 16-bit GBA)
    this.groundShadow = scene.add
      .ellipse(x, y + 1, 14, 6, 0x0f0e17, 0.42)
      .setDepth(computeEntityDepth(y, 0, -2));
    this._nextDustAt = 0;

    scene.events.on('update', this._syncGbaVisuals, this);
    scene.events.once('shutdown', () => {
      scene.events?.off('update', this._syncGbaVisuals, this);
    });

    BaseCharacter.ensureAnimations(scene, this.spriteKey);
    this.playAction('idle');
  }

  _syncGbaVisuals(time) {
    if (!this.sprite?.active) {
      if (this.groundShadow?.active) this.groundShadow.setVisible(false);
      return;
    }
    const elev = this.sprite.getData?.('elevation') || 0;
    if (this.groundShadow?.active) {
      this.groundShadow
        .setPosition(this.sprite.x, this.sprite.y + 1)
        .setDepth(computeEntityDepth(this.sprite.y, elev, -2))
        .setVisible(this.sprite.visible);
    }
    const body = this.sprite.body;
    if (body && Math.hypot(body.velocity.x, body.velocity.y) > 115 && time >= this._nextDustAt) {
      this._nextDustAt = time + 160;
      const dust = this.scene.add
        .circle(this.sprite.x, this.sprite.y, 2, 0xfff3c4, 0.55)
        .setDepth(computeEntityDepth(this.sprite.y, elev, -1));
      this.scene.tweens.add({
        targets: dust,
        y: dust.y - 4,
        scale: 1.8,
        alpha: 0,
        duration: 240,
        onComplete: () => dust.destroy(),
      });
    }
  }

  static ensureAnimations(scene, spriteKey = 'marcelo_lima') {
    const anims = scene.anims;
    const create = (key, sheet, start, end, frameRate, repeat) => {
      if (!anims.exists(key)) {
        anims.create({
          key,
          frames: anims.generateFrameNumbers(sheet, { start, end }),
          frameRate,
          repeat,
        });
      }
    };

    ['marcelo_lima', 'marcelo_vitor', 'marcelo_vitor_pacto', 'reflexo_sombrio'].forEach((sheetKey) => {
      if (!scene.textures.exists(sheetKey)) return;
      create(`${sheetKey}_down_idle`, sheetKey, 0, 3, 6, -1);
      create(`${sheetKey}_down_walk`, sheetKey, 8, 13, 10, -1);
      create(`${sheetKey}_up_idle`, sheetKey, 16, 19, 6, -1);
      create(`${sheetKey}_up_walk`, sheetKey, 24, 29, 10, -1);
      create(`${sheetKey}_side_idle`, sheetKey, 32, 35, 6, -1);
      create(`${sheetKey}_side_walk`, sheetKey, 40, 45, 10, -1);

      create(`${sheetKey}_down_attack`, sheetKey, 48, 51, 16, 0);
      create(`${sheetKey}_up_attack`, sheetKey, 52, 55, 16, 0);
      create(`${sheetKey}_side_attack`, sheetKey, 56, 59, 16, 0);
      create(`${sheetKey}_dodge_down`, sheetKey, 60, 61, 14, 0);
      create(`${sheetKey}_dodge_side`, sheetKey, 62, 63, 14, 0);
      create(`${sheetKey}_ultimate`, sheetKey, 64, 71, 12, 0);

      // Aliases para compatibilidade com Título e Seleção de Personagem
      create(`${sheetKey}_idle`, sheetKey, 0, 3, 6, -1);
      create(`${sheetKey}_walk`, sheetKey, 8, 13, 10, -1);
      create(`${sheetKey}_attack`, sheetKey, 48, 51, 14, 0);
      create(`${sheetKey}_dodge`, sheetKey, 60, 61, 12, 0);
    });

    // NPCs amigos (4x3 = 12 frames: down, up, side)
    [
      'npc_marcelo_vitor',
      'npc_marcelo_alves',
      'npc_andrey',
      'npc_vitor',
      'npc_marcos',
      'npc_felipe',
    ].forEach((npcKey) => {
      if (!scene.textures.exists(npcKey)) return;
      create(`${npcKey}_down_idle`, npcKey, 0, 3, 5, -1);
      create(`${npcKey}_down_walk`, npcKey, 0, 3, 8, -1);
      create(`${npcKey}_up_idle`, npcKey, 4, 7, 5, -1);
      create(`${npcKey}_up_walk`, npcKey, 4, 7, 8, -1);
      create(`${npcKey}_side_idle`, npcKey, 8, 11, 5, -1);
      create(`${npcKey}_side_walk`, npcKey, 8, 11, 8, -1);
    });

    // NPCs aleatórios (4 variantes em 4 linhas de 4 frames)
    if (scene.textures.exists('npc_random')) {
      for (let v = 0; v < 4; v += 1) {
        const base = v * 4;
        create(`npc_random_${v}_down`, 'npc_random', base, base + 1, 4, -1);
        create(`npc_random_${v}_side`, 'npc_random', base + 2, base + 3, 6, -1);
      }
    }

    // Inimigos Cap. 1 e Cap. 2 e Chefes
    [
      ['enemy_fragmento', 'fragmento'],
      ['enemy_eco_tinta', 'eco'],
      ['enemy_rascunho', 'rascunho'],
      ['enemy_sentinela', 'sentinela'],
      ['boss_fragmento', 'boss_fragmento'],
      ['enemy_sussurro', 'sussurro'],
      ['enemy_espectro', 'espectro'],
      ['enemy_papel_cortante', 'papel'],
      ['boss_guardiao', 'guardiao'],
    ].forEach(([sheet, prefix]) => {
      if (!scene.textures.exists(sheet)) return;
      create(`${prefix}_idle`, sheet, 0, 3, 7, -1);
      create(`${prefix}_attack`, sheet, 4, 7, 10, -1);
      create(`${prefix}_hurt`, sheet, 8, 11, 12, 0);
    });

    if (scene.textures.exists('boss_guardiao')) {
      create('guardiao_phase3', 'boss_guardiao', 8, 11, 8, -1);
    }

    if (scene.textures.exists('cap2_fx')) {
      create('c2_slash', 'cap2_fx', 0, 3, 18, 0);
      create('c2_bomb', 'cap2_fx', 4, 5, 10, 0);
      create('c2_chains', 'cap2_fx', 6, 7, 10, -1);
    }

    // Dragaozinho Ultimate (64x32, 4 frames)
    if (scene.textures.exists('dragon_ult')) {
      create('dragon_ult_fly', 'dragon_ult', 0, 3, 12, -1);
    }

    // Visão do Arquiteto (48x48, 4 frames)
    if (scene.textures.exists('arquiteto_vision')) {
      create('arquiteto_vision_idle', 'arquiteto_vision', 0, 3, 6, -1);
    }

    // Efeitos de combate (combat_fx 4x2)
    if (scene.textures.exists('combat_fx')) {
      create('fx_slash', 'combat_fx', 0, 3, 18, 0);
      create('fx_shield', 'combat_fx', 4, 5, 8, -1);
      create('fx_ultimate', 'combat_fx', 6, 7, 10, 0);
    }
  }

  setDirection(dir) {
    this.facing = dir;
    if (dir === 'left') {
      this.sprite.setFlipX(true);
    } else if (dir === 'right') {
      this.sprite.setFlipX(false);
    } else {
      this.sprite.setFlipX(false);
    }
  }

  getAnimFacing() {
    return this.facing === 'left' || this.facing === 'right' ? 'side' : this.facing;
  }

  playAction(action, force = false) {
    const dirKey = this.getAnimFacing();

    if (action === 'attack') {
      const animKey = `${this.spriteKey}_${dirKey}_attack`;
      this.triggerTimedAction(animKey);
      return;
    }

    if (action === 'dodge') {
      const dodgeSuffix = dirKey === 'side' ? 'dodge_side' : 'dodge_down';
      const animKey = `${this.spriteKey}_${dodgeSuffix}`;
      this.triggerTimedAction(animKey);
      return;
    }

    if (action === 'ultimate') {
      const animKey = `${this.spriteKey}_ultimate`;
      this.triggerTimedAction(animKey);
      return;
    }

    if (!this.isPerformingAction || force) {
      const animKey = `${this.spriteKey}_${dirKey}_${action}`;
      if (this.scene.anims.exists(animKey)) {
        this.sprite.play(animKey, true);
      }
    }
  }

  triggerTimedAction(animKey) {
    if (!this.scene.anims.exists(animKey)) {
      this.isPerformingAction = false;
      return;
    }
    this.isPerformingAction = true;
    this._actionTimer?.remove?.();
    this.sprite.play(animKey, true);
    const finish = () => {
      this.isPerformingAction = false;
      this._actionTimer?.remove?.();
      this._actionTimer = null;
      if (this.sprite?.active) {
        const idleKey = `${this.spriteKey}_${this.getAnimFacing()}_idle`;
        if (this.scene?.anims?.exists(idleKey)) {
          this.sprite.play(idleKey, true);
        }
      }
    };
    this.sprite.once(`animationcomplete-${animKey}`, finish);
    // Failsafe para o personagem nunca travar se a animação for interrompida
    this._actionTimer = this.scene.time.delayedCall(450, () => {
      if (this.isPerformingAction) finish();
    });
  }

  getPosition() {
    return {
      x: Math.round(this.sprite.x),
      y: Math.round(this.sprite.y),
    };
  }
}
