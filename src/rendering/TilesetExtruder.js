/**
 * TilesetExtruder: Elimina completamente o "tile bleeding" (linhas/frestas entre blocos)
 * em Phaser 3 (WebGL e Canvas) durante o movimento suave da câmera.
 *
 * Técnica:
 *  - Gera em runtime uma textura extrudada (`margin = 1px`, `spacing = 2px`) a partir
 *    do tileset original 16x16, duplicando 1 pixel de cada borda (topo, base, esquerda,
 *    direita e os 4 cantos) ao redor de cada tile.
 *  - Aplica `Phaser.Textures.FilterMode.NEAREST` em todas as texturas de tileset/sprite
 *    para nitidez absoluta pixel-perfect (SNES / GBA / DS).
 */

/**
 * Garante que uma textura de tileset tenha versão extrudada (1px de borda repetida)
 * pronta para uso em `Phaser.Tilemaps.Tilemap.addTilesetImage`.
 *
 * @param {Phaser.Scene} scene
 * @param {string} sourceKey Chave da textura/spritesheet original já carregada.
 * @param {number} [tileWidth=16]
 * @param {number} [tileHeight=16]
 * @param {number} [extrudePx=1]
 * @returns {{ key: string, tileWidth: number, tileHeight: number, margin: number, spacing: number } | null}
 */
export function ensureExtrudedTileset(
  scene,
  sourceKey,
  tileWidth = 16,
  tileHeight = 16,
  extrudePx = 1
) {
  if (!scene?.textures?.exists(sourceKey)) return null;

  const extrudedKey = `${sourceKey}__extruded_${tileWidth}x${tileHeight}_m${extrudePx}`;
  const margin = extrudePx;
  const spacing = extrudePx * 2;

  if (scene.textures.exists(extrudedKey)) {
    return { key: extrudedKey, tileWidth, tileHeight, margin, spacing };
  }

  const srcTex = scene.textures.get(sourceKey);
  const srcImg = srcTex?.getSourceImage?.();
  if (!srcImg || !srcImg.width || !srcImg.height) return null;

  const cols = Math.floor(srcImg.width / tileWidth);
  const rows = Math.floor(srcImg.height / tileHeight);
  if (cols <= 0 || rows <= 0) return null;

  const cellW = tileWidth + spacing;
  const cellH = tileHeight + spacing;
  const outW = cols * cellW;
  const outH = rows * cellH;

  const canvasTex = scene.textures.createCanvas(extrudedKey, outW, outH);
  const ctx = canvasTex.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, outW, outH);

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const sx = c * tileWidth;
      const sy = r * tileHeight;
      const dx = c * cellW + margin;
      const dy = r * cellH + margin;

      // 1. Corpo central do tile 1:1
      ctx.drawImage(srcImg, sx, sy, tileWidth, tileHeight, dx, dy, tileWidth, tileHeight);

      // 2. Bordas extrudadas (topo, base, esquerda, direita)
      ctx.drawImage(srcImg, sx, sy, tileWidth, 1, dx, dy - margin, tileWidth, margin);
      ctx.drawImage(srcImg, sx, sy + tileHeight - 1, tileWidth, 1, dx, dy + tileHeight, tileWidth, margin);
      ctx.drawImage(srcImg, sx, sy, 1, tileHeight, dx - margin, dy, margin, tileHeight);
      ctx.drawImage(srcImg, sx + tileWidth - 1, sy, 1, tileHeight, dx + tileWidth, dy, margin, tileHeight);

      // 3. Cantos extrudados (evita bleed diagonal em WebGL)
      ctx.drawImage(srcImg, sx, sy, 1, 1, dx - margin, dy - margin, margin, margin);
      ctx.drawImage(srcImg, sx + tileWidth - 1, sy, 1, 1, dx + tileWidth, dy - margin, margin, margin);
      ctx.drawImage(srcImg, sx, sy + tileHeight - 1, 1, 1, dx - margin, dy + tileHeight, margin, margin);
      ctx.drawImage(
        srcImg,
        sx + tileWidth - 1,
        sy + tileHeight - 1,
        1,
        1,
        dx + tileWidth,
        dy + tileHeight,
        margin,
        margin
      );
    }
  }

  canvasTex.refresh();
  if (typeof Phaser !== 'undefined' && Phaser.Textures?.FilterMode) {
    canvasTex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  return { key: extrudedKey, tileWidth, tileHeight, margin, spacing };
}

/**
 * Força filtro NEAREST em todas as texturas já registradas na cena,
 * garantindo pixel art nítido sem interpolação bilinear em GPUs WebGL.
 *
 * @param {Phaser.Scene} scene
 */
export function enforcePixelArtFilters(scene) {
  if (!scene?.textures || typeof Phaser === 'undefined' || !Phaser.Textures?.FilterMode) return;
  const nearest = Phaser.Textures.FilterMode.NEAREST;
  scene.textures.getTextureKeys().forEach((key) => {
    if (key === '__DEFAULT' || key === '__MISSING' || key === '__WHITE') return;
    const tex = scene.textures.get(key);
    if (tex && typeof tex.setFilter === 'function') {
      tex.setFilter(nearest);
    }
  });
}
