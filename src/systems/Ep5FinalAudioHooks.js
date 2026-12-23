/**
 * Ep5FinalAudioHooks.js
 * ============================================================================
 * Integração da Trilha Sonora Dinâmica do EPISÓDIO 5 — O ÚLTIMO DIA DO MULTIVERSO
 * (Versão 3.0 — O Grande Final | 5 Mapas do Sesc Convergente & 22 Cenas Canônicas)
 * Projeto: Guerra Civil do Multiverso (Phaser 3 / JavaScript ES6+)
 */

import {
  MultiverseAudioManager,
  TRACK_KEYS,
} from './MultiverseAudioManager.js';

/**
 * Inicia o streaming em segundo plano das 6 faixas `.wav` 16-bit SNES do Episódio 5
 * (além de garantir `ep2_luto_sobreviventes.wav` em cache para a Cena 11 pós-decapitação).
 *
 * @param {Phaser.Scene} scene
 * @param {string} [basePath='../assets/audio']
 */
export function preloadEpisode5Background(scene, basePath = '../assets/audio') {
  MultiverseAudioManager.preloadBackground(scene, 'ep5', basePath);
}

/**
 * Resolve qual trilha da OST do Episódio 5 deve tocar para cada mapa de `ep5SescConvergenteMaps.js`.
 *
 * @param {string} mapId
 * @param {object} [ep5State]
 * @returns {string}
 */
export function resolveEp5MapTrack(mapId, ep5State = {}) {
  if (mapId === 'ep5_sesc_patio_central') {
    return ep5State?.ep5FinalComplete
      ? TRACK_KEYS.EP5_GRAND_FINALE_EPILOGO
      : TRACK_KEYS.EP5_IPE_AMARELO_CLIMAX;
  }

  if (
    mapId === 'ep5_sesc_catraca' ||
    mapId === 'ep5_sesc_quadra' ||
    mapId === 'ep5_sesc_biblioteca' ||
    mapId === 'ep5_sesc_patio_norte'
  ) {
    return TRACK_KEYS.EP5_SESC_CONVERGENTE;
  }

  return TRACK_KEYS.EP5_SESC_CONVERGENTE;
}
