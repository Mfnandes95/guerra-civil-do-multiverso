/**
 * RenderLayers: Definição centralizada de níveis de profundidade (Z-Ordering)
 * para perspectiva Top-Down 3/4 estilo "A Link to the Past" (SNES) + nitidez GBA/DS.
 *
 * Hierarquia explícita de camadas:
 *  - Parallax / Céu:      -30 .. -10
 *  - Camada 0 (GROUND):     0 ..   9   Chão, água, gramado, detalhes planos de piso.
 *  - Camada 1 (WALL_BASE): 10 ..  99   Bases de paredes, muretas, objetos baixos.
 *  - Camada 2 (ENTITIES): 100 .. 4999  Entidades dinâmicas (Jogador, NPCs, inimigos,
 *                                      projéteis, itens) com depth dinâmico por Y.
 *  - Camada 3 (OVERHEAD): 5000 .. 5499 Topos de paredes, telhados, copas de árvores
 *                                      e pontes superiores (jogador passa por baixo).
 *  - Andar Superior:      5500 .. 7999 Entidades em elevação >= 1 (passam POR CIMA
 *                                      de pontes/passarelas) e seus topos/copas.
 *  - Efeitos / Atmosfera: 8000 .. 9999 VFX de alta prioridade, chuva, vinhetas.
 *  - HUD / UI:           10000+        Interface fixa em scrollFactor(0).
 */

export const DEPTH_LAYERS = Object.freeze({
  PARALLAX_SKY: -30,
  PARALLAX_MID: -20,
  PARALLAX_FORE: -10,

  // Camada 0: Chão, água, detalhes de piso
  GROUND: 0,
  GROUND_WATER: 2,
  GROUND_DETAIL: 5,

  // Camada 1: Bases de paredes e objetos baixos
  WALL_BASE: 10,
  LOW_PROPS: 20,

  // Camada 2: Entidades dinâmicas (Y-sorting contínuo: ENTITY_BASE + Math.round(y))
  ENTITY_BASE: 100,

  // Camada 3: Topos de paredes, telhados, copas de árvores e pontes superiores
  OVERHEAD: 5000,
  OVERHEAD_ROOF: 5050,
  OVERHEAD_CANOPY: 5100,
  OVERHEAD_BRIDGE: 5200,

  // Elevação superior (andar 1: sobre pontes, passarelas e escadarias elevadas)
  UPPER_ENTITY_BASE: 5500,
  UPPER_OVERHEAD: 7500,

  // Efeitos acima do cenário e interface fixa
  COMBAT_FX: 8200,
  ATMOSPHERE: 9200,
  HUD: 10000,
});

/**
 * Calcula a profundidade (depth) dinâmica de uma entidade a partir da sua coordenada Y
 * e do seu nível de elevação atual (0 = térreo / Camada 2, >=1 = andar superior / acima da Camada 3).
 *
 * @param {number} y Coordenada Y no mundo (preferencialmente na linha dos pés).
 * @param {number} [elevation=0] Andar atual da entidade (0 = térreo, 1+ = elevado).
 * @param {number} [subOffset=0] Pequeno deslocamento relativo (ex.: -2 para sombra no chão, +2 para escudo).
 * @returns {number}
 */
export function computeEntityDepth(y, elevation = 0, subOffset = 0) {
  const safeY = Number.isFinite(y) ? Math.round(y) : 0;
  const clampedY = Math.max(0, Math.min(4300, safeY));
  const base = elevation >= 1 ? DEPTH_LAYERS.UPPER_ENTITY_BASE : DEPTH_LAYERS.ENTITY_BASE;
  return base + clampedY + subOffset;
}

/**
 * Atualiza o depth de um GameObject dinâmico conforme sua posição Y e elevação.
 * Lê automaticamente `gameObject.getData('elevation')` quando `elevation` não é passado.
 *
 * @param {Phaser.GameObjects.GameObject} gameObject
 * @param {number} [elevation]
 * @param {number} [subOffset=0]
 * @returns {number}
 */
export function syncEntityDepth(gameObject, elevation, subOffset = 0) {
  if (!gameObject || !gameObject.active) return DEPTH_LAYERS.ENTITY_BASE;
  const level =
    typeof elevation === 'number'
      ? elevation
      : (typeof gameObject.getData === 'function' ? (gameObject.getData('elevation') || 0) : 0);
  const depth = computeEntityDepth(gameObject.y, level, subOffset);
  gameObject.setDepth(depth);
  return depth;
}
