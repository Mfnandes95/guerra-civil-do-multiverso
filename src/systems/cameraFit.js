import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';

/**
 * Limita a câmera ao mapa com arredondamento pixel-perfect;
 * mapas menores que o viewport ficam centralizados sem distorção.
 */
export function fitCamera(camera, worldW, worldH) {
  if (!camera) return;
  const vw = camera.width || GAME_WIDTH;
  const vh = camera.height || GAME_HEIGHT;
  const x = Math.min(0, Math.floor((worldW - vw) / 2));
  const y = Math.min(0, Math.floor((worldH - vh) / 2));
  camera.setBounds(x, y, Math.max(worldW, vw), Math.max(worldH, vh));
  camera.setRoundPixels(true);
}
