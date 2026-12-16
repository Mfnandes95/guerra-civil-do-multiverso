import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';

/** Limita a câmera ao mapa; mapas menores que a tela ficam centralizados. */
export function fitCamera(camera, worldW, worldH) {
  const x = Math.min(0, Math.floor((worldW - GAME_WIDTH) / 2));
  const y = Math.min(0, Math.floor((worldH - GAME_HEIGHT) / 2));
  camera.setBounds(x, y, Math.max(worldW, GAME_WIDTH), Math.max(worldH, GAME_HEIGHT));
}
