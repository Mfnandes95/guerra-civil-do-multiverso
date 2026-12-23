/**
 * Ep4SantinaAudioHooks.js
 * ============================================================================
 * Integração da Trilha Sonora Dinâmica do EPISÓDIO 4 — A GUERRA CIVIL EM SANTINA
 * (Versão 2.0 — 7 Mapas Monumentais & 20 Cenas Canônicas)
 * Projeto: Guerra Civil do Multiverso (Phaser 3 / JavaScript ES6+)
 */

import {
  MultiverseAudioManager,
  TRACK_KEYS,
} from './MultiverseAudioManager.js';

/**
 * Inicia o streaming em segundo plano das 5 faixas `.wav` 16-bit SNES do Episódio 4.
 *
 * @param {Phaser.Scene} scene
 * @param {string} [basePath='../assets/audio']
 */
export function preloadEpisode4Background(scene, basePath = '../assets/audio') {
  MultiverseAudioManager.preloadBackground(scene, 'ep4', basePath);
}

/**
 * Resolve qual trilha da OST do Episódio 4 deve tocar para cada mapa de `ep4SantinaMaps.js`.
 *
 * @param {string} mapId
 * @param {object} [ep4State]
 * @returns {string}
 */
export function resolveEp4MapTrack(mapId, ep4State = {}) {
  if (mapId === 'ep4_trono_arquiteto') {
    return TRACK_KEYS.EP4_PALACIO_TRONO;
  }

  if (mapId === 'ep4_ponte_catacumbas' || mapId === 'ep4_catacumbas_santina') {
    return TRACK_KEYS.EP4_CATACUMBAS_EXECUCAO;
  }

  if (
    mapId === 'ep4_portoes_santina' ||
    mapId === 'ep4_distrito_central' ||
    mapId === 'ep4_ala_leste' ||
    mapId === 'ep4_palacio_escadaria'
  ) {
    return TRACK_KEYS.EP4_SANTINA_GUERRA;
  }

  return ep4State?.omega_convergence_started
    ? TRACK_KEYS.MISTERIO
    : TRACK_KEYS.EP4_SANTINA_GUERRA;
}
