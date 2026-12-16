/**
 * Ponto de exportação unificado da camada de renderização gráfica, câmera e
 * física de cenário em Phaser 3 (SNES 3/4 + GBA/DS + Hotline Miami feel).
 */

export { DEPTH_LAYERS, computeEntityDepth, syncEntityDepth } from './RenderLayers.js';
export { ensureExtrudedTileset, enforcePixelArtFilters } from './TilesetExtruder.js';
export { CameraEffectsController, triggerCombatImpact } from './CameraEffectsController.js';
export {
  MultiverseCameraController,
  CAMERA_MODES,
  IMPACT_TYPES,
  CAMERA_EVENTS,
  normalizeCharacterId,
  expLerpFactor,
} from './MultiverseCameraController.js';
export { WorldPhysicsManager, configureFootHitbox } from './WorldPhysicsManager.js';
export { WorldMapRenderer } from './WorldMapRenderer.js';
