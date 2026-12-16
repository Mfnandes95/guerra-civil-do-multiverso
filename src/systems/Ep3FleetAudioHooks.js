/**
 * Ep3FleetAudioHooks.js
 * ============================================================================
 * Integração da Trilha Sonora Dinâmica do EPISÓDIO 3 — A FROTA DO ARQUITETO
 * (Versão 2.7 — Renascimento | 20 Cenas Canônicas)
 * Projeto: Guerra Civil do Multiverso (Phaser 3 / JavaScript ES6+)
 */

import {
  MultiverseAudioManager,
  TRACK_KEYS,
} from './MultiverseAudioManager.js';

/**
 * Inicia o streaming em segundo plano das 8 faixas `.wav` 16-bit SNES do Episódio 3.
 *
 * @param {Phaser.Scene} scene
 * @param {string} [basePath='../assets/audio']
 */
export function preloadEpisode3Background(scene, basePath = '../assets/audio') {
  MultiverseAudioManager.preloadBackground(scene, 'ep3', basePath);
}

/**
 * Resolve qual trilha da OST do Episódio 3 deve tocar para cada mapa de `ep3Maps.js`.
 *
 * @param {string} mapId
 * @param {object} [ep3State]
 * @returns {string}
 */
export function resolveEp3MapTrack(mapId, ep3State = {}) {
  if (mapId === 'ep3_fronteira_estrada') {
    return TRACK_KEYS.EP3_FRONTEIRA_FROTA;
  }

  if (mapId === 'ep3_perimetro_bombardeio') {
    return ep3State?.cena03BombardeioDone
      ? TRACK_KEYS.EP3_FRONTEIRA_FROTA
      : TRACK_KEYS.EP3_BOMBARDEIO_ORBITAL;
  }

  if (mapId === 'ep3_porto_dimensional') {
    if (ep3State?.cena12DueloMvDone && ep3State?.jason_hologram_power) {
      return TRACK_KEYS.EP3_RENASCIMENTO_JASON;
    }
    return TRACK_KEYS.EP3_PORTO_FORJA_LIPE;
  }

  if (mapId === 'ep3_canion_teias') {
    return TRACK_KEYS.EP3_CANION_TEIAS;
  }

  // Mapas legados de Nova Teia em ep3Maps.js (compatibilidade)
  if (mapId === 'ep3_beco_neon' || mapId === 'ep3_telhados_nova_teia') {
    return TRACK_KEYS.EP3_CANION_TEIAS;
  }
  if (mapId === 'ep3_torre_servidores' || mapId === 'ep3_torre_laboratorio') {
    return TRACK_KEYS.EP3_FRONTEIRA_FROTA;
  }
  if (mapId === 'ep3_praca_espelhos') {
    return TRACK_KEYS.EP3_DUELO_ACEROLA_MV;
  }

  return TRACK_KEYS.EP3_FRONTEIRA_FROTA;
}
