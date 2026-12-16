/**
 * WorldMapRenderer: Camada desacoplada de renderização de cenários Top-Down 3/4
 * em Phaser 3 (estilo "A Link to the Past" + nitidez GBA/DS).
 *
 * Características:
 *  - Suporta tanto mapas Tiled JSON (`buildFromTiled`) quanto os grids 16x16
 *    e mapas com arte dedicada existentes no projeto (`buildFromGrid`).
 *  - Separação explícita de profundidade com `.setDepth()`:
 *      * Camada 0 (DEPTH_LAYERS.GROUND):    Chão, água, detalhes de piso.
 *      * Camada 1 (DEPTH_LAYERS.WALL_BASE): Bases de paredes e objetos baixos.
 *      * Camada 2 (DEPTH_LAYERS.ENTITY_BASE + y): Entidades dinâmicas (atualizadas por Y).
 *      * Camada 3 (DEPTH_LAYERS.OVERHEAD):  Topos de paredes, telhados, copas de
 *                                           árvores e pontes superiores.
 *  - Elimina 100% o tile bleeding via `ensureExtrudedTileset` (margin=1, spacing=2)
 *    + `Phaser.Tilemaps.TilemapLayer` batcheado em WebGL/Canvas.
 *  - Integra-se ao `WorldPhysicsManager` para colisões por elevação (térreo vs
 *    pontes/andares superiores) e gatilhos de escadas/rampas.
 */

import { DEPTH_LAYERS } from './RenderLayers.js';
import { ensureExtrudedTileset } from './TilesetExtruder.js';

function createEmptyMatrix(rows, cols, fill = -1) {
  return Array.from({ length: rows }, () => Array(cols).fill(fill));
}

function resolveFallbackFloor(grid, r, c, solidSet, defaultFloor = 0) {
  const rows = grid.length;
  const cols = grid[0].length;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let i = 0; i < dirs.length; i += 1) {
    const nr = r + dirs[i][0];
    const nc = c + dirs[i][1];
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      const candidate = grid[nr][nc];
      if (candidate >= 0 && !solidSet.has(candidate)) {
        return candidate;
      }
    }
  }
  return defaultFloor;
}

export class WorldMapRenderer {
  /**
   * @param {Phaser.Scene} scene
   * @param {import('./WorldPhysicsManager.js').WorldPhysicsManager} physicsManager
   */
  constructor(scene, physicsManager) {
    this.scene = scene;
    this.physicsManager = physicsManager;

    this.tilemaps = [];
    this.layers = {
      ground: null,
      wallBase: null,
      overhead: null,
    };
    this.extraObjects = [];
    this.worldW = 0;
    this.worldH = 0;
    this.tileSize = 16;

    scene.events.once('shutdown', () => this.clear());
  }

  /**
   * Destrói todas as camadas e objetos gráficos do mapa anterior.
   */
  clear() {
    Object.keys(this.layers).forEach((k) => {
      this.layers[k]?.destroy?.();
      this.layers[k] = null;
    });
    this.tilemaps.forEach((tm) => tm?.destroy?.());
    this.tilemaps = [];
    this.extraObjects.forEach((obj) => obj?.destroy?.());
    this.extraObjects = [];
  }

  /**
   * Registra um objeto visual extra (ex.: imagem de fundo dedicada, overlays)
   * para limpeza automática na troca de mapa.
   */
  trackObject(obj) {
    if (obj) this.extraObjects.push(obj);
    return obj;
  }

  /**
   * Atualiza um tile em tempo real (ex.: ponte desenhada no Bloco A, porta aberta,
   * colapso de chão na Fase 3 do Auditório).
   *
   * @param {'ground'|'wallBase'|'overhead'} layerName
   * @param {number} col
   * @param {number} row
   * @param {number} tileIdx Use -1 para limpar a célula.
   */
  setTileAt(layerName, col, row, tileIdx) {
    const layer = this.layers[layerName];
    if (!layer) return;
    if (tileIdx < 0) {
      layer.removeTileAt(col, row);
    } else {
      layer.putTileAt(tileIdx, col, row);
    }
  }

  /**
   * Constrói um mapa de grid 2D existente separando explicitamente:
   *  - Camada 0 (GROUND): chão, água, detalhes de piso.
   *  - Camada 1 (WALL_BASE): bases de paredes e objetos baixos.
   *  - Camada 3 (OVERHEAD): telhados, copas de árvores, topos de paredes e pontes superiores.
   *
   * Também constrói os colisores estáticos na `WorldPhysicsManager`, suportando
   * níveis de elevação (`groundWalls`, `upperWalls`, `sharedWalls`) e zonas de
   * transição de elevação (`elevationZones` / escadas / pontes).
   *
   * @param {object} opts
   * @returns {{ worldW: number, worldH: number, layers: object, bridgeWallZones: Array, waterTiles: Array }}
   */
  buildFromGrid(opts) {
    this.clear();

    const {
      grid,
      tileSize = 16,
      tilesetKey = 'sesc_topdown',
      solidTiles = new Set(),
      wallBaseTiles = solidTiles,
      overheadTiles = new Set(),
      treeTileMap = null, // Map<rawTile, { trunkTile, canopyTile }>
      defaultFloorTile = 0,
      tint = null,
      renderTiles = true,
      transformTile = null, // (rawTile, col, row) => number
      isSolidCheck = null,  // (tileIdx, rawTile, col, row) => boolean
      wallLevelCheck = null, // (tileIdx, rawTile, col, row) => 'shared' | 0 | 1
      overpassTiles = null, // Array<{ col, row, tileIdx }> (pontes onde o jogador passa por baixo no nível 0 e por cima no nível 1)
      elevationZones = null, // Array<{ x, y, w, h, targetLevel?, axis?, upperSide? }>
      stairTiles = null, // Set<number> (ex.: tile 42 'h' para suporte automático a escadas quando elevationZones não explícito)
      onTileVisited = null, // (info) => void
    } = opts;

    const rows = grid.length;
    const cols = grid[0].length;
    this.tileSize = tileSize;
    this.worldW = cols * tileSize;
    this.worldH = rows * tileSize;

    const groundMatrix = createEmptyMatrix(rows, cols, -1);
    const wallBaseMatrix = createEmptyMatrix(rows, cols, -1);
    const overheadMatrix = createEmptyMatrix(rows, cols, -1);
    const resolvedGrid = createEmptyMatrix(rows, cols, 0);

    // 1. Pré-resolução dos índices finais de tiles (aplicando estados dinâmicos do mapa)
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const raw = grid[r][c];
        let tileIdx = raw;
        if (treeTileMap && treeTileMap.has(raw)) {
          tileIdx = treeTileMap.get(raw).trunkTile;
        }
        if (transformTile) {
          tileIdx = transformTile(tileIdx, raw, c, r);
        }
        resolvedGrid[r][c] = tileIdx;
      }
    }

    const overpassLookup = new Map();
    if (Array.isArray(overpassTiles)) {
      overpassTiles.forEach((op) => {
        overpassLookup.set(`${op.col},${op.row}`, op);
      });
    }

    // 2. Separação explícita por camada de profundidade (0, 1, 3) + construção da física
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const raw = grid[r][c];
        const tileIdx = resolvedGrid[r][c];
        const px = c * tileSize + tileSize / 2;
        const py = r * tileSize + tileSize / 2;

        const isTree = Boolean(treeTileMap && treeTileMap.has(raw));
        const isOverhead = overheadTiles.has(tileIdx);
        const isWallBase = !isOverhead && wallBaseTiles.has(tileIdx);

        if (renderTiles) {
          if (isOverhead) {
            // Camada 0 recebe piso subjacente (evita transparência) e Camada 3 recebe telhado/topo
            groundMatrix[r][c] = resolveFallbackFloor(resolvedGrid, r, c, solidTiles, defaultFloorTile);
            overheadMatrix[r][c] = tileIdx;
          } else if (isWallBase) {
            // Camada 0 recebe o piso base sob a parede/objeto; Camada 1 recebe a base da parede/objeto
            groundMatrix[r][c] = resolveFallbackFloor(resolvedGrid, r, c, solidTiles, defaultFloorTile);
            wallBaseMatrix[r][c] = tileIdx;

            // Árvores: tronco na Camada 1, copa na Camada 3 (célula imediatamente acima)
            if (isTree && r > 0) {
              overheadMatrix[r - 1][c] = treeTileMap.get(raw).canopyTile;
            }
          } else {
            // Camada 0: chão, água, pisos e detalhes planos
            groundMatrix[r][c] = tileIdx;
          }

          // Pontes superiores explícitas vão para a Camada 3 (jogador no nível 0 passa por baixo!)
          const op = overpassLookup.get(`${c},${r}`);
          if (op) {
            overheadMatrix[r][c] = op.tileIdx;
          }
        }

        // Colisão estática por elevação
        const isSolid = isSolidCheck ? isSolidCheck(tileIdx, raw, c, r) : solidTiles.has(tileIdx);
        let wallZone = null;
        if (isSolid && this.physicsManager) {
          const level = wallLevelCheck ? wallLevelCheck(tileIdx, raw, c, r) : 0;
          wallZone = this.physicsManager.addWallRect(px, py, tileSize, tileSize, level);
        }

        if (onTileVisited) {
          onTileVisited({ col: c, row: r, rawTile: raw, tileIdx, px, py, wallZone });
        }
      }
    }

    // 3. Cria Tilemaps + TilemapLayers com Tileset Extrudado (ZERO tile bleeding)
    if (renderTiles && tilesetKey && this.scene.textures.exists(tilesetKey)) {
      const extruded = ensureExtrudedTileset(this.scene, tilesetKey, tileSize, tileSize, 1);
      const texKey = extruded ? extruded.key : tilesetKey;
      const margin = extruded ? extruded.margin : 0;
      const spacing = extruded ? extruded.spacing : 0;

      const buildLayer = (matrix, depth, name) => {
        const tm = this.scene.make.tilemap({
          data: matrix,
          tileWidth: tileSize,
          tileHeight: tileSize,
        });
        const ts = tm.addTilesetImage(
          `${tilesetKey}_${name}`,
          texKey,
          tileSize,
          tileSize,
          margin,
          spacing
        );
        const layer = tm.createLayer(0, ts, 0, 0);
        layer.setDepth(depth);
        if (tint) layer.setTint(tint);
        this.tilemaps.push(tm);
        return layer;
      };

      this.layers.ground = buildLayer(groundMatrix, DEPTH_LAYERS.GROUND, 'ground');
      this.layers.wallBase = buildLayer(wallBaseMatrix, DEPTH_LAYERS.WALL_BASE, 'wall_base');
      this.layers.overhead = buildLayer(overheadMatrix, DEPTH_LAYERS.OVERHEAD, 'overhead');
    }

    // 4. Registra gatilhos de elevação (escadas, rampas, acessos de ponte)
    if (this.physicsManager) {
      if (Array.isArray(elevationZones)) {
        elevationZones.forEach((ez) => this.physicsManager.addElevationTrigger(ez));
      } else if (stairTiles && stairTiles.size > 0) {
        // Detecção automática opcional de tiles de escada declarados no mapa
        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols; c += 1) {
            if (stairTiles.has(resolvedGrid[r][c])) {
              this.physicsManager.addElevationTrigger({
                x: c * tileSize,
                y: r * tileSize,
                w: tileSize,
                h: tileSize,
                axis: 'y',
                upperSide: 'min',
              });
            }
          }
        }
      }
      this.physicsManager.refreshAll();
    }

    return {
      worldW: this.worldW,
      worldH: this.worldH,
      layers: this.layers,
    };
  }

  /**
   * Carrega e renderiza um mapa no formato **Tiled JSON** (`this.load.tilemapTiledJSON`),
   * aplicando automaticamente extrusão anti-bleeding aos tilesets e separando os
   * níveis de profundidade (Camadas 0, 1 e 3) e grupos de colisão por elevação.
   *
   * Convenção de nomes de camadas no Tiled:
   *  - Camada 0 (GROUND):    'ground' | 'chao' | 'floor' | 'water'
   *  - Camada 1 (WALL_BASE): 'wall_base' | 'paredes_base' | 'walls' | 'low_objects'
   *  - Camada 3 (OVERHEAD):  'overhead' | 'topos' | 'roofs' | 'telhados' | 'canopy' | 'bridges'
   *  - Object Layers:        'collisions_ground', 'collisions_upper', 'collisions_shared', 'elevation_triggers'
   *
   * @param {object} opts
   * @param {string} opts.mapKey Chave do JSON carregado em `BootScene`.
   * @param {Array<{ tiledName: string, textureKey: string, tileWidth?: number, tileHeight?: number }>} opts.tilesets
   */
  buildFromTiled(opts) {
    this.clear();

    const { mapKey, tilesets = [] } = opts;
    const map = this.scene.make.tilemap({ key: mapKey });
    this.tilemaps.push(map);
    this.tileSize = map.tileWidth;
    this.worldW = map.widthInPixels;
    this.worldH = map.heightInPixels;

    const addedTilesets = tilesets
      .map((tsCfg) => {
        const tw = tsCfg.tileWidth || map.tileWidth;
        const th = tsCfg.tileHeight || map.tileHeight;
        const ext = ensureExtrudedTileset(this.scene, tsCfg.textureKey, tw, th, 1);
        const key = ext ? ext.key : tsCfg.textureKey;
        const margin = ext ? ext.margin : 0;
        const spacing = ext ? ext.spacing : 0;
        return map.addTilesetImage(tsCfg.tiledName, key, tw, th, margin, spacing);
      })
      .filter(Boolean);

    const resolveDepthForLayer = (name) => {
      const lower = (name || '').toLowerCase();
      if (/(overhead|topo|roof|telhado|canopy|copa|bridge|ponte)/.test(lower)) {
        return DEPTH_LAYERS.OVERHEAD;
      }
      if (/(wall|parede|base|low|objeto|prop)/.test(lower)) {
        return DEPTH_LAYERS.WALL_BASE;
      }
      return DEPTH_LAYERS.GROUND;
    };

    map.layers.forEach((layerData) => {
      const layer = map.createLayer(layerData.name, addedTilesets, 0, 0);
      if (!layer) return;
      const depth = resolveDepthForLayer(layerData.name);
      layer.setDepth(depth);
      if (depth === DEPTH_LAYERS.GROUND && !this.layers.ground) this.layers.ground = layer;
      else if (depth === DEPTH_LAYERS.WALL_BASE && !this.layers.wallBase) this.layers.wallBase = layer;
      else if (depth === DEPTH_LAYERS.OVERHEAD && !this.layers.overhead) this.layers.overhead = layer;
      else this.trackObject(layer);
    });

    // Colisões por elevação e gatilhos de escadas vindos de Object Layers do Tiled
    if (this.physicsManager) {
      const loadCollisionObjects = (layerName, level) => {
        const objLayer = map.getObjectLayer(layerName);
        if (!objLayer?.objects) return;
        objLayer.objects.forEach((o) => {
          const w = o.width || map.tileWidth;
          const h = o.height || map.tileHeight;
          this.physicsManager.addWallRect(o.x + w / 2, o.y + h / 2, w, h, level);
        });
      };

      loadCollisionObjects('collisions_shared', 'shared');
      loadCollisionObjects('collisions_ground', 0);
      loadCollisionObjects('collisions_upper', 1);

      const elevLayer = map.getObjectLayer('elevation_triggers') || map.getObjectLayer('stairs');
      if (elevLayer?.objects) {
        elevLayer.objects.forEach((o) => {
          const props = {};
          (o.properties || []).forEach((p) => {
            props[p.name] = p.value;
          });
          this.physicsManager.addElevationTrigger({
            id: o.name || `tiled_elev_${o.id}`,
            x: o.x,
            y: o.y,
            w: o.width || map.tileWidth,
            h: o.height || map.tileHeight,
            targetLevel: typeof props.targetLevel === 'number' ? props.targetLevel : null,
            axis: props.axis || 'y',
            upperSide: props.upperSide || 'min',
          });
        });
      }

      this.physicsManager.refreshAll();
    }

    return {
      worldW: this.worldW,
      worldH: this.worldH,
      layers: this.layers,
      tilemap: map,
    };
  }
}
