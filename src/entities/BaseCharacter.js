/**
 * Classe base e registro centralizado de animações 16-bit Top-Down (3/4 SNES)
 * para heróis, NPCs aliados, inimigos e efeitos de combate.
 */

export class BaseCharacter {
  constructor(scene, x, y, characterData) {
    this.scene = scene;
    this.data = characterData;
    this.spriteKey = characterData.spriteKey || 'marcelo_lima';
    this.isPerformingAction = false;
    this.facing = 'down'; // 'down' | 'up' | 'left' | 'right'

    this.sprite = scene.physics.add.sprite(x, y, this.spriteKey, 0);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setOrigin(0.5, 0.85);

    // Hitbox compacta nos pés para exploração suave em 3/4 (estilo Zelda: ALTTP)
    this.sprite.body.setSize(10, 10);
    this.sprite.body.setOffset(11, 18);

    BaseCharacter.ensureAnimations(scene, this.spriteKey);
    this.playAction('idle');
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

    if (spriteKey === 'marcelo_lima') {
      // Direcional Top-Down (8x9 = 72 frames)
      create('marcelo_lima_down_idle', 'marcelo_lima', 0, 3, 6, -1);
      create('marcelo_lima_down_walk', 'marcelo_lima', 8, 13, 10, -1);
      create('marcelo_lima_up_idle', 'marcelo_lima', 16, 19, 6, -1);
      create('marcelo_lima_up_walk', 'marcelo_lima', 24, 29, 10, -1);
      create('marcelo_lima_side_idle', 'marcelo_lima', 32, 35, 6, -1);
      create('marcelo_lima_side_walk', 'marcelo_lima', 40, 45, 10, -1);

      create('marcelo_lima_down_attack', 'marcelo_lima', 48, 51, 16, 0);
      create('marcelo_lima_up_attack', 'marcelo_lima', 52, 55, 16, 0);
      create('marcelo_lima_side_attack', 'marcelo_lima', 56, 59, 16, 0);
      create('marcelo_lima_dodge_down', 'marcelo_lima', 60, 61, 14, 0);
      create('marcelo_lima_dodge_side', 'marcelo_lima', 62, 63, 14, 0);
      create('marcelo_lima_ultimate', 'marcelo_lima', 64, 71, 12, 0);

      // Aliases para compatibilidade com Título e Seleção de Personagem
      create('marcelo_lima_idle', 'marcelo_lima', 0, 3, 6, -1);
      create('marcelo_lima_walk', 'marcelo_lima', 8, 13, 10, -1);
      create('marcelo_lima_attack', 'marcelo_lima', 48, 51, 14, 0);
      create('marcelo_lima_dodge', 'marcelo_lima', 60, 61, 12, 0);
    }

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

    // Inimigos Cap. 1 e Chefe O Fragmento
    [
      ['enemy_fragmento', 'fragmento'],
      ['enemy_eco_tinta', 'eco'],
      ['enemy_rascunho', 'rascunho'],
      ['enemy_sentinela', 'sentinela'],
      ['boss_fragmento', 'boss_fragmento'],
    ].forEach(([sheet, prefix]) => {
      if (!scene.textures.exists(sheet)) return;
      create(`${prefix}_idle`, sheet, 0, 3, 7, -1);
      create(`${prefix}_attack`, sheet, 4, 7, 10, -1);
      create(`${prefix}_hurt`, sheet, 8, 11, 12, 0);
    });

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
    if (!this.scene.anims.exists(animKey)) return;
    this.isPerformingAction = true;
    this.sprite.play(animKey, true);
    this.sprite.once(`animationcomplete-${animKey}`, () => {
      this.isPerformingAction = false;
      if (this.sprite.active) {
        const idleKey = `${this.spriteKey}_${this.getAnimFacing()}_idle`;
        if (this.scene.anims.exists(idleKey)) {
          this.sprite.play(idleKey, true);
        }
      }
    });
  }

  getPosition() {
    return {
      x: Math.round(this.sprite.x),
      y: Math.round(this.sprite.y),
    };
  }
}
