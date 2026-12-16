/**
 * AcrelandiaEp2AudioHooks.js
 * ============================================================================
 * Integração da Trilha Sonora Dinâmica do EPISÓDIO 2: ACRELÂNDIA EM CAOS
 * Projeto: Guerra Civil do Multiverso (Phaser 3 / JavaScript ES6+)
 *
 * Mapeia os 20 cenários de `ep2Maps.js`, os 10 tipos de inimigos/chefes de
 * `Ep2Enemies.js`, os 3 minigames de `Ep2Minigames.js` e as 17 cenas de
 * `scriptEp2.js` para a OST do Episódio 2 via `MultiverseAudioManager`.
 */

import {
  MultiverseAudioManager,
  TRACK_KEYS,
} from './MultiverseAudioManager.js';

/** Mapas do Templo-Pirâmide / Cerco à Forja de Medeiros */
const TEMPLE_FORGE_MAPS = new Set([
  'ep2_prefeitura_saguao',
  'ep2_prefeitura_porao',
  'ep2_prefeitura_galeria',
  'ep2_torre_forja',
  'ep2_prefeitura_sala',
]);

/** Mapas do submundo / Resistência do Boleto */
const RESISTANCE_MAPS = new Set([
  'ep2_mercado',
  'ep2_esgoto_mercado',
]);

/** Mapas de ecos assombrados / memórias do Sesc */
const ECHO_MAPS = new Set([
  'ep2_escola_velha',
  'ep2_poco_caverna',
]);

/**
 * Pré-carrega sob demanda as 10 faixas `.wav` 16-bit SNES do Episódio 2.
 *
 * @param {Phaser.Scene} scene
 * @param {string} [basePath='../assets/audio']
 */
export function preloadEpisode2Audio(scene, basePath = '../assets/audio') {
  MultiverseAudioManager.preloadEpisode2(scene, basePath);
}

/**
 * Resolve qual trilha da OST deve tocar para qualquer um dos 20 mapas do
 * Episódio 2 (`ep2Maps.js`), preservando continuidade entre salas do mesmo setor.
 *
 * @param {string} mapId
 * @param {object} [ep2State]
 * @returns {string} Chave de trilha compatível com `AudioSystem.playMusic`
 */
export function resolveEp2MapTrack(mapId, ep2State = {}) {
  // Prólogo — Sesc em colapso (continuidade direta do final do Episódio 1)
  if (mapId === 'ep2_sesc_patio') {
    return TRACK_KEYS.COLAPSO_FUGA;
  }

  // Capela em Ruínas — leitmotiv sacro do Seminarista Alves
  if (mapId === 'ep2_igreja_abrigo') {
    return TRACK_KEYS.CAPELA_SAGRADA;
  }

  // Casa da Variante do Lima — clima íntimo e melancólico
  if (mapId === 'ep2_casa_lima') {
    return TRACK_KEYS.EP2_LUTO_SOBREVIVENTES;
  }

  // Mercado Negro & Túneis de Contrabando — groove rebelde do Boleto
  if (RESISTANCE_MAPS.has(mapId)) {
    return TRACK_KEYS.EP2_MERCADO_RESISTENCIA;
  }

  // Escola Abandonada (Ecos do Sesc) & Poço dos Desejos — caixa de música quebrada
  if (ECHO_MAPS.has(mapId)) {
    return TRACK_KEYS.EP2_ESCOLA_ECOS;
  }

  // Complexo do Templo-Pirâmide / Geradores / Antecâmara / Salão do Trono
  if (TEMPLE_FORGE_MAPS.has(mapId)) {
    return TRACK_KEYS.EP2_TEMPLO_FORJA;
  }

  // Arena de Elite (3 Ondas consecutivas)
  if (mapId === 'ep2_praca_guerra') {
    return ep2State?.sideArenaEliteDone
      ? TRACK_KEYS.EP2_PRACA_CINZAS
      : TRACK_KEYS.EP2_SABOTAGEM_URGENCIA;
  }

  // Demais áreas urbanas de Acrelândia em ruínas
  // (Praça do Caos, Bairro Norte, Av. Sul, Hospital, Delegacia, Rodoviária, Subestação)
  return TRACK_KEYS.EP2_PRACA_CINZAS;
}
