/**
 * WorldPhysicsManager: Física de cenário Arcade Physics (gravidade zero) estilo
 * "The Legend of Zelda: A Link to the Past" (SNES).
 *
 * Responsabilidades:
 *  1. Padronizar hitboxes (bounding boxes) nos pés/base dos sprites (40% a 50%
 *     inferiores), permitindo que cabeça e tronco sobreponham bases de paredes
 *     em perspectiva top-down 3/4.
 *  2. Gerenciar múltiplos níveis de elevação/andares (nível 0 = térreo, nível 1 =
 *     ponte/passarela/andar superior), alternando grupos de colisão (`groundWalls`
 *     vs `upperWalls`) e o depth da entidade automaticamente ao cruzar escadas,
 *     rampas ou zonas de transição.
 */

import { syncEntityDepth } from './RenderLayers.js';

/**
 * Configura a hitbox Arcade Physics na base/pés do sprite (~40% a 50% inferiores),
 * preservando a sobreposição visual da parte superior do corpo sobre bases de paredes.
 *
 * @param {Phaser.Physics.Arcade.Sprite} sprite
 * @param {object} [opts]
 * @param {number} [opts.frameWidth] Largura do frame do sprite (auto-detectada se omitida).
 * @param {number} [opts.frameHeight] Altura do frame do sprite (auto-detectada se omitida).
 * @param {number} [opts.widthRatio=0.44] Proporção da largura da hitbox (0.35..0.55).
 * @param {number} [opts.heightRatio=0.44] Proporção inferior da altura coberta (0.40..0.50).
 * @param {number} [opts.maxWidth] Largura máxima (ex.: 12px para passar suave em corredores 16px).
 * @param {number} [opts.bottomPadding=2] Recuo em pixels da borda inferior do frame.
 * @param {number} [opts.originY=0.85] Origem vertical padrão nos pés.
 */
export function configureFootHitbox(sprite, opts = {}) {
  if (!sprite?.body) return;

  const fw = opts.frameWidth || sprite.frame?.width || sprite.width || 32;
  const fh = opts.frameHeight || sprite.frame?.height || sprite.height || 32;
  const widthRatio = opts.widthRatio ?? 0.44;
  const heightRatio = Math.max(0.4, Math.min(0.5, opts.heightRatio ?? 0.44));
  const bottomPadding = opts.bottomPadding ?? 2;

  let bodyW = Math.max(8, Math.round(fw * widthRatio));
  if (Number.isFinite(opts.maxWidth)) {
    bodyW = Math.min(bodyW, opts.maxWidth);
  }
  const bodyH = Math.max(10, Math.round(fh * heightRatio));
  const offsetX = Math.round((fw - bodyW) / 2);
  const offsetY = Math.max(0, Math.round(fh - bodyH - bottomPadding));

  sprite.setOrigin(0.5, opts.originY ?? 0.85);
  sprite.body.setSize(bodyW, bodyH);
  sprite.body.setOffset(offsetX, offsetY);

  if (typeof sprite.getData === 'function' && sprite.getData('elevation') === undefined) {
    sprite.setData('elevation', 0);
  }
}

export class WorldPhysicsManager {
  /**
   * @param {Phaser.Scene} scene
   */
  constructor(scene) {
    this.scene = scene;

    // Garante gravidade zero em X e Y (top-down 3/4)
    if (scene.physics?.world?.gravity) {
      scene.physics.world.gravity.x = 0;
      scene.physics.world.gravity.y = 0;
    }

    // Grupos estáticos separados por nível de elevação
    this.sharedWalls = scene.physics.add.staticGroup(); // Paredes de todos os andares
    this.groundWalls = scene.physics.add.staticGroup(); // Colisão apenas no Nível 0 (térreo)
    this.upperWalls = scene.physics.add.staticGroup();  // Colisão apenas no Nível 1 (pontes/2º andar)

    // Zonas de transição de elevação (escadas, rampas, acessos de ponte)
    this.elevationTriggers = scene.physics.add.staticGroup();
    this._triggerMeta = new Map();

    // Registro de entidades gerenciadas: sprite -> { elevation, sharedCol, groundCol, upperCol, triggerOv }
    this._entities = new Map();

    scene.events.once('shutdown', () => this.destroy());
  }

  /**
   * Adiciona um bloco sólido de colisão no nível especificado.
   *
   * @param {number} centerX
   * @param {number} centerY
   * @param {number} width
   * @param {number} height
   * @param {'shared'|0|1} [level=0]
   * @returns {Phaser.GameObjects.Zone}
   */
  addWallRect(centerX, centerY, width, height, level = 0) {
    const zone = this.scene.add.zone(centerX, centerY, width, height);
    const group =
      level === 'shared'
        ? this.sharedWalls
        : level === 1
          ? this.upperWalls
          : this.groundWalls;

    group.add(zone);
    if (zone.body) {
      zone.body.setSize(width, height);
      zone.body.updateFromGameObject();
    }
    return zone;
  }

  /**
   * Remove uma parede estática de qualquer nível (ex.: ponte desenhada / porta aberta).
   *
   * @param {Phaser.GameObjects.GameObject} zone
   */
  removeWall(zone) {
    if (!zone) return;
    if (this.groundWalls.contains(zone)) this.groundWalls.remove(zone, true, true);
    if (this.upperWalls.contains(zone)) this.upperWalls.remove(zone, true, true);
    if (this.sharedWalls.contains(zone)) this.sharedWalls.remove(zone, true, true);
  }

  /**
   * Atualiza os corpos estáticos após criação em lote no carregamento do mapa.
   */
  refreshAll() {
    this.sharedWalls.refresh();
    this.groundWalls.refresh();
    this.upperWalls.refresh();
    this.elevationTriggers.refresh();
  }

  /**
   * Adiciona uma zona de mudança de elevação (escada, rampa ou acesso de ponte).
   *
   * Modos suportados:
   *  - `targetLevel: 0 | 1`: define diretamente a elevação ao entrar na zona.
   *  - `axis: 'y' | 'x'` com `lowLevel` e `highLevel`: escada contínua onde cruzar
   *    para cima/esquerda sobe de andar e descer/direita retorna ao andar inferior.
   *
   * @param {object} cfg
   * @returns {Phaser.GameObjects.Zone}
   */
  addElevationTrigger(cfg) {
    const w = cfg.w ?? 16;
    const h = cfg.h ?? 16;
    const cx = cfg.centered ? cfg.x : cfg.x + w / 2;
    const cy = cfg.centered ? cfg.y : cfg.y + h / 2;

    const zone = this.scene.add.zone(cx, cy, w, h);
    this.elevationTriggers.add(zone);
    if (zone.body) {
      zone.body.setSize(w, h);
      zone.body.updateFromGameObject();
    }
    this._triggerMeta.set(zone, {
      id: cfg.id || `elev_${cx}_${cy}`,
      targetLevel: typeof cfg.targetLevel === 'number' ? cfg.targetLevel : null,
      axis: cfg.axis || null, // 'y' | 'x'
      upperSide: cfg.upperSide || 'min', // 'min' = topo/esquerda é nível 1; 'max' = base/direita é nível 1
      cx,
      cy,
      onChange: cfg.onChange || null,
    });
    return zone;
  }

  /**
   * Registra uma entidade dinâmica (jogador, inimigo, aliado) nos grupos de colisão
   * sensíveis à elevação, alternando automaticamente entre `groundWalls` e `upperWalls`.
   *
   * @param {Phaser.Physics.Arcade.Sprite} sprite
   * @param {number} [initialLevel=0]
   * @returns {object|null}
   */
  registerEntity(sprite, initialLevel = 0) {
    if (!sprite?.body) return null;

    // Se já registrada, apenas garante elevação atual
    if (this._entities.has(sprite)) {
      this.setEntityElevation(sprite, initialLevel);
      return this._entities.get(sprite);
    }

    const sharedCol = this.scene.physics.add.collider(sprite, this.sharedWalls);
    const groundCol = this.scene.physics.add.collider(sprite, this.groundWalls);
    const upperCol = this.scene.physics.add.collider(sprite, this.upperWalls);
    const triggerOv = this.scene.physics.add.overlap(
      sprite,
      this.elevationTriggers,
      (_ent, triggerZone) => this._handleElevationOverlap(sprite, triggerZone)
    );

    const record = {
      elevation: initialLevel,
      sharedCol,
      groundCol,
      upperCol,
      triggerOv,
    };
    this._entities.set(sprite, record);
    this.setEntityElevation(sprite, initialLevel);

    sprite.once('destroy', () => this.unregisterEntity(sprite));
    return record;
  }

  /**
   * Remove os colliders de uma entidade destruída.
   *
   * @param {Phaser.Physics.Arcade.Sprite} sprite
   */
  unregisterEntity(sprite) {
    const rec = this._entities.get(sprite);
    if (!rec) return;
    rec.sharedCol?.destroy?.();
    rec.groundCol?.destroy?.();
    rec.upperCol?.destroy?.();
    rec.triggerOv?.destroy?.();
    this._entities.delete(sprite);
  }

  /**
   * Alterna a elevação/andar atual de uma entidade (0 = térreo, 1 = elevado/ponte),
   * ativando o grupo de colisão correspondente e atualizando seu Z-Order imediatamente.
   *
   * @param {Phaser.Physics.Arcade.Sprite} sprite
   * @param {number} level 0 | 1
   */
  setEntityElevation(sprite, level) {
    if (!sprite) return;
    const normalized = level >= 1 ? 1 : 0;
    const rec = this._entities.get(sprite);
    const prev = rec ? rec.elevation : (sprite.getData?.('elevation') || 0);

    if (rec) {
      rec.elevation = normalized;
      rec.groundCol.active = normalized === 0;
      rec.upperCol.active = normalized === 1;
    }

    if (typeof sprite.setData === 'function') {
      sprite.setData('elevation', normalized);
    }

    if (sprite.active) {
      syncEntityDepth(sprite, normalized);
    }

    if (prev !== normalized && sprite.active) {
      sprite.emit('elevationchange', normalized, prev);
    }
  }

  /**
   * Retorna o nível de elevação atual de uma entidade.
   *
   * @param {Phaser.Physics.Arcade.Sprite} sprite
   * @returns {number}
   */
  getEntityElevation(sprite) {
    const rec = this._entities.get(sprite);
    if (rec) return rec.elevation;
    return sprite?.getData?.('elevation') || 0;
  }

  _handleElevationOverlap(sprite, triggerZone) {
    const meta = this._triggerMeta.get(triggerZone);
    if (!meta || !sprite?.active) return;

    let nextLevel = meta.targetLevel;
    if (nextLevel === null) {
      if (meta.axis === 'x') {
        const isUpper = meta.upperSide === 'min' ? sprite.x < meta.cx : sprite.x > meta.cx;
        nextLevel = isUpper ? 1 : 0;
      } else {
        const isUpper = meta.upperSide === 'min' ? sprite.y < meta.cy : sprite.y > meta.cy;
        nextLevel = isUpper ? 1 : 0;
      }
    }

    const prev = this.getEntityElevation(sprite);
    if (prev !== nextLevel) {
      this.setEntityElevation(sprite, nextLevel);
      meta.onChange?.(sprite, nextLevel, prev);
    }
  }

  /**
   * Limpa todas as paredes e gatilhos de elevação (ao trocar de mapa),
   * preservando os colliders das entidades persistentes (como o jogador).
   */
  clearMapColliders() {
    this.sharedWalls.clear(true, true);
    this.groundWalls.clear(true, true);
    this.upperWalls.clear(true, true);
    this.elevationTriggers.clear(true, true);
    this._triggerMeta.clear();

    // Reseta entidades persistentes (ex.: jogador) para o nível térreo 0 ao entrar em novo mapa
    this._entities.forEach((_rec, sprite) => {
      if (sprite?.active) {
        this.setEntityElevation(sprite, 0);
      }
    });
  }

  destroy() {
    this._entities.forEach((rec) => {
      rec.sharedCol?.destroy?.();
      rec.groundCol?.destroy?.();
      rec.upperCol?.destroy?.();
      rec.triggerOv?.destroy?.();
    });
    this._entities.clear();
    this._triggerMeta.clear();
  }
}
