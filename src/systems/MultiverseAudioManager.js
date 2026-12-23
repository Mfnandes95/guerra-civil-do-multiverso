/**
 * MultiverseAudioManager.js
 * ============================================================================
 * Sistema de Trilha Sonora Dinâmica (Web Audio API / Phaser 3 — ES6 Modules)
 * Projeto: Guerra do Multiverso — Episódio 1: O Último Dia no Sesc (16-bit SNES)
 *
 * Funcionalidades principais:
 * - Singleton persistente via `scene.game.registry.get('audioManager')`
 *   (zero cortes de música ao atravessar salas internas ou trocar de Cena).
 * - Desbloqueio automático do Web Audio Context (`this.sound.locked`).
 * - Suporte nativo a Audio Markers do Phaser 3 (`sound.addMarker`) para
 *   `Beneath_a_Dying_Star.ogg` (`misterio_loop` 0–64s e `batalha_epica_loop` 65–180s)
 *   e loop contínuo com `loopStart` ajustável para `Midday_at_the_Plaza.ogg`.
 * - Crossfade simultâneo (fade-out + fade-in via `scene.tweens.add`),
 *   destruindo a instância anterior somente ao atingir volume 0.
 * - Memória de estado pós-combate (`previousKey` + `previousSeek`) conectada
 *   aos eventos `'combat:started'` e `'combat:ended'`.
 * - Ducking automático de 40% em 250ms (`setDucking(ativo, fator = 0.4)`)
 *   para `'chronicler:tutorial'`, `'dialogue:started'` e `'game:paused'`.
 */

/** Chaves dos arquivos de áudio (`.ogg` e `.wav`) no cache do Phaser 3 */
export const AUDIO_ASSET_KEYS = Object.freeze({
  MIDDAY_PLAZA: 'ogg_midday_at_the_plaza',
  DYING_STAR: 'ogg_beneath_a_dying_star',
  EP1_INTERIORES: 'wav_ep1_sesc_interiores',
  EP1_QUADRA: 'wav_ep1_quadra_energia',
  EP1_CAPELA: 'wav_ep1_capela_sagrada',
  EP1_CORROMPIDO: 'wav_ep1_sesc_corrompido',
  EP1_ESCARAMUCA: 'wav_ep1_combate_escaramuca',
  EP1_GRIMORIO: 'wav_ep1_grimorio_mv',
  EP1_DUELO: 'wav_ep1_duelo_interno',
  EP1_COLAPSO: 'wav_ep1_colapso_fuga',
  EP1_EPILOGO: 'wav_ep1_vitoria_epilogo',
  // Episódio 2 — Acrelândia: Cinzas e Estática
  EP2_PRACA_CINZAS: 'wav_ep2_praca_cinzas',
  EP2_LUTO_SOBREVIVENTES: 'wav_ep2_luto_sobreviventes',
  EP2_MERCADO_RESISTENCIA: 'wav_ep2_mercado_resistencia',
  EP2_ESCOLA_ECOS: 'wav_ep2_escola_ecos',
  EP2_PACTO_MV: 'wav_ep2_pacto_mv',
  EP2_COMBATE_BOTS: 'wav_ep2_combate_bots',
  EP2_SABOTAGEM_URGENCIA: 'wav_ep2_sabotagem_urgencia',
  EP2_TEMPLO_FORJA: 'wav_ep2_templo_forja',
  EP2_BOSS_MEDEIROS_FORJA: 'wav_ep2_boss_medeiros_forja',
  EP2_SACRIFICIO_ESTRADA: 'wav_ep2_sacrificio_estrada',
  // Episódio 3 — A Frota do Arquiteto (v2.7 — Renascimento)
  EP3_FRONTEIRA_FROTA: 'wav_ep3_fronteira_frota',
  EP3_BOMBARDEIO_ORBITAL: 'wav_ep3_bombardeio_orbital',
  EP3_PORTO_FORJA_LIPE: 'wav_ep3_porto_forja_lipe',
  EP3_TRAICAO_CONFISSAO: 'wav_ep3_traicao_confissao',
  EP3_DUELO_ACEROLA_MV: 'wav_ep3_duelo_acerola_mv',
  EP3_RENASCIMENTO_JASON: 'wav_ep3_renascimento_jason',
  EP3_PONTE_CANION: 'wav_ep3_ponte_canion',
  EP3_CANION_TEIAS: 'wav_ep3_canion_teias',
  EP3C_FENDA_FOGUEIRA: 'ogg_ep3c_fenda_fogueira',
  EP3C_PILARES_MEDO: 'ogg_ep3c_pilares_medo',
  EP3C_BOSS_MV_CANION: 'ogg_ep3c_boss_mv_canion',
  // Episódio 4 — A Guerra Civil em Santina (v2.0)
  EP4_SANTINA_GUERRA: 'wav_ep4_santina_guerra',
  EP4_CATACUMBAS_EXECUCAO: 'wav_ep4_catacumbas_execucao',
  EP4_BATALHA_COALIZAO: 'wav_ep4_batalha_coalizao',
  EP4_BOSS_MV_USURPADOR: 'wav_ep4_boss_mv_usurpador',
  EP4_BOSS_ARQUITETO_TRONO: 'wav_ep4_boss_arquiteto_trono',
  EP4_PALACIO_TRONO: 'ogg_ep4_palacio_trono',
  // Episódio 5 — O Último Dia do Multiverso: O Grande Final (v3.0)
  EP5_SESC_CONVERGENTE: 'wav_ep5_sesc_convergente',
  EP5_SENTINELAS_OMEGA: 'wav_ep5_sentinelas_omega',
  EP5_BOSS_ARQUITETO_SUPREMO: 'wav_ep5_boss_arquiteto_supremo',
  EP5_BOSS_MV_ADMIN_SUPREMO: 'wav_ep5_boss_mv_admin_supremo',
  EP5_DUELO_FINAL_DZ_MV: 'wav_ep5_duelo_final_dz_mv',
  EP5_GRAND_FINALE_EPILOGO: 'wav_ep5_grand_finale_epilogo',
  EP5_IPE_AMARELO_CLIMAX: 'ogg_ep5_ipe_amarelo_climax',
});

/** Mapeamento de cada asset do Episódio 1 para seu arquivo em `assets/audio/` */
export const EP1_AUDIO_MANIFEST = Object.freeze([
  { key: AUDIO_ASSET_KEYS.MIDDAY_PLAZA, file: 'Midday_at_the_Plaza.ogg' },
  { key: AUDIO_ASSET_KEYS.DYING_STAR, file: 'Beneath_a_Dying_Star.ogg' },
  { key: AUDIO_ASSET_KEYS.EP1_INTERIORES, file: 'ep1_sesc_interiores.ogg' },
  { key: AUDIO_ASSET_KEYS.EP1_QUADRA, file: 'ep1_quadra_energia.ogg' },
  { key: AUDIO_ASSET_KEYS.EP1_CAPELA, file: 'ep1_capela_sagrada.ogg' },
  { key: AUDIO_ASSET_KEYS.EP1_CORROMPIDO, file: 'ep1_sesc_corrompido.ogg' },
  { key: AUDIO_ASSET_KEYS.EP1_ESCARAMUCA, file: 'ep1_combate_escaramuca.ogg' },
  { key: AUDIO_ASSET_KEYS.EP1_GRIMORIO, file: 'ep1_grimorio_mv.ogg' },
  { key: AUDIO_ASSET_KEYS.EP1_DUELO, file: 'ep1_duelo_interno.ogg' },
  { key: AUDIO_ASSET_KEYS.EP1_COLAPSO, file: 'ep1_colapso_fuga.ogg' },
  { key: AUDIO_ASSET_KEYS.EP1_EPILOGO, file: 'ep1_vitoria_epilogo.ogg' },
]);

/** Mapeamento de cada asset do Episódio 2 (Acrelândia) para seu arquivo em `assets/audio/` */
export const EP2_AUDIO_MANIFEST = Object.freeze([
  { key: AUDIO_ASSET_KEYS.EP2_PRACA_CINZAS, file: 'ep2_praca_cinzas.ogg' },
  { key: AUDIO_ASSET_KEYS.EP2_LUTO_SOBREVIVENTES, file: 'ep2_luto_sobreviventes.ogg' },
  { key: AUDIO_ASSET_KEYS.EP2_MERCADO_RESISTENCIA, file: 'ep2_mercado_resistencia.ogg' },
  { key: AUDIO_ASSET_KEYS.EP2_ESCOLA_ECOS, file: 'ep2_escola_ecos.ogg' },
  { key: AUDIO_ASSET_KEYS.EP2_PACTO_MV, file: 'ep2_pacto_mv.ogg' },
  { key: AUDIO_ASSET_KEYS.EP2_COMBATE_BOTS, file: 'ep2_combate_bots.ogg' },
  { key: AUDIO_ASSET_KEYS.EP2_SABOTAGEM_URGENCIA, file: 'ep2_sabotagem_urgencia.ogg' },
  { key: AUDIO_ASSET_KEYS.EP2_TEMPLO_FORJA, file: 'ep2_templo_forja.ogg' },
  { key: AUDIO_ASSET_KEYS.EP2_BOSS_MEDEIROS_FORJA, file: 'ep2_boss_medeiros_forja.ogg' },
  { key: AUDIO_ASSET_KEYS.EP2_SACRIFICIO_ESTRADA, file: 'ep2_sacrificio_estrada.ogg' },
]);

/** Mapeamento de cada asset do Episódio 3 (Frota + Cânion das Teias) para `assets/audio/` */
export const EP3_AUDIO_MANIFEST = Object.freeze([
  { key: AUDIO_ASSET_KEYS.EP3_FRONTEIRA_FROTA, file: 'ep3_fronteira_frota.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3_BOMBARDEIO_ORBITAL, file: 'ep3_bombardeio_orbital.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3_PORTO_FORJA_LIPE, file: 'ep3_porto_forja_lipe.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3_TRAICAO_CONFISSAO, file: 'ep3_traicao_confissao.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3_DUELO_ACEROLA_MV, file: 'ep3_duelo_acerola_mv.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3_RENASCIMENTO_JASON, file: 'ep3_renascimento_jason.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3_PONTE_CANION, file: 'ep3_ponte_canion.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3_CANION_TEIAS, file: 'ep3_canion_teias.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3C_FENDA_FOGUEIRA, file: 'ep3c_fenda_fogueira.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3C_PILARES_MEDO, file: 'ep3c_pilares_medo.ogg' },
  { key: AUDIO_ASSET_KEYS.EP3C_BOSS_MV_CANION, file: 'ep3c_boss_mv_canion.ogg' },
]);

/** Mapeamento de cada asset do Episódio 4 (A Guerra Civil em Santina) para `assets/audio/` */
export const EP4_AUDIO_MANIFEST = Object.freeze([
  { key: AUDIO_ASSET_KEYS.EP4_SANTINA_GUERRA, file: 'ep4_santina_guerra.ogg' },
  { key: AUDIO_ASSET_KEYS.EP4_CATACUMBAS_EXECUCAO, file: 'ep4_catacumbas_execucao.ogg' },
  { key: AUDIO_ASSET_KEYS.EP4_BATALHA_COALIZAO, file: 'ep4_batalha_coalizao.ogg' },
  { key: AUDIO_ASSET_KEYS.EP4_BOSS_MV_USURPADOR, file: 'ep4_boss_mv_usurpador.ogg' },
  { key: AUDIO_ASSET_KEYS.EP4_BOSS_ARQUITETO_TRONO, file: 'ep4_boss_arquiteto_trono.ogg' },
  { key: AUDIO_ASSET_KEYS.EP4_PALACIO_TRONO, file: 'ep4_palacio_trono.ogg' },
]);

/** Mapeamento de cada asset do Episódio 5 (O Último Dia do Multiverso) para `assets/audio/` */
export const EP5_AUDIO_MANIFEST = Object.freeze([
  { key: AUDIO_ASSET_KEYS.EP5_SESC_CONVERGENTE, file: 'ep5_sesc_convergente.ogg' },
  { key: AUDIO_ASSET_KEYS.EP5_SENTINELAS_OMEGA, file: 'ep5_sentinelas_omega.ogg' },
  { key: AUDIO_ASSET_KEYS.EP5_BOSS_ARQUITETO_SUPREMO, file: 'ep5_boss_arquiteto_supremo.ogg' },
  { key: AUDIO_ASSET_KEYS.EP5_BOSS_MV_ADMIN_SUPREMO, file: 'ep5_boss_mv_admin_supremo.ogg' },
  { key: AUDIO_ASSET_KEYS.EP5_DUELO_FINAL_DZ_MV, file: 'ep5_duelo_final_dz_mv.ogg' },
  { key: AUDIO_ASSET_KEYS.EP5_GRAND_FINALE_EPILOGO, file: 'ep5_grand_finale_epilogo.ogg' },
  { key: AUDIO_ASSET_KEYS.EP5_IPE_AMARELO_CLIMAX, file: 'ep5_ipe_amarelo_climax.ogg' },
]);

/** Índice reverso assetKey -> nome de arquivo para streaming/recarregamento automático sob demanda */
const AUDIO_FILE_BY_KEY = Object.freeze(
  Object.fromEntries(
    [
      ...EP1_AUDIO_MANIFEST,
      ...EP2_AUDIO_MANIFEST,
      ...EP3_AUDIO_MANIFEST,
      ...EP4_AUDIO_MANIFEST,
      ...EP5_AUDIO_MANIFEST,
    ].map(({ key, file }) => [key, file])
  )
);

/** Chaves lógicas de trilha sonora usadas pela narrativa e gameplay */
export const TRACK_KEYS = Object.freeze({
  SESC_COTIDIANO: 'bgm_sesc_cotidiano',
  MISTERIO: 'bgm_misterio',
  BATALHA_EPICA: 'bgm_batalha_epica',
  SESC_INTERIORES: 'bgm_sesc_interiores',
  QUADRA_MINIGAME: 'bgm_quadra_minigame',
  CAPELA_SAGRADA: 'bgm_capela_sagrada',
  SESC_CORROMPIDO: 'bgm_sesc_corrompido',
  COMBATE_ESCARAMUCA: 'bgm_combate_escaramuca',
  GRIMORIO_MV: 'bgm_grimorio_mv',
  DUELO_INTERNO: 'bgm_duelo_interno',
  COLAPSO_FUGA: 'bgm_colapso_fuga',
  VITORIA_EPILOGO: 'bgm_vitoria_epilogo',
  // Episódio 2 — Acrelândia: Cinzas e Estática
  EP2_PRACA_CINZAS: 'bgm_ep2_praca_cinzas',
  EP2_LUTO_SOBREVIVENTES: 'bgm_ep2_luto_sobreviventes',
  EP2_MERCADO_RESISTENCIA: 'bgm_ep2_mercado_resistencia',
  EP2_ESCOLA_ECOS: 'bgm_ep2_escola_ecos',
  EP2_PACTO_MV: 'bgm_ep2_pacto_mv',
  EP2_COMBATE_BOTS: 'bgm_ep2_combate_bots',
  EP2_SABOTAGEM_URGENCIA: 'bgm_ep2_sabotagem_urgencia',
  EP2_TEMPLO_FORJA: 'bgm_ep2_templo_forja',
  EP2_BOSS_MEDEIROS_FORJA: 'bgm_ep2_boss_medeiros_forja',
  EP2_SACRIFICIO_ESTRADA: 'bgm_ep2_sacrificio_estrada',
  // Episódio 3 — A Frota do Arquiteto (v2.7 — Renascimento)
  EP3_FRONTEIRA_FROTA: 'bgm_ep3_fronteira_frota',
  EP3_BOMBARDEIO_ORBITAL: 'bgm_ep3_bombardeio_orbital',
  EP3_PORTO_FORJA_LIPE: 'bgm_ep3_porto_forja_lipe',
  EP3_TRAICAO_CONFISSAO: 'bgm_ep3_traicao_confissao',
  EP3_DUELO_ACEROLA_MV: 'bgm_ep3_duelo_acerola_mv',
  EP3_RENASCIMENTO_JASON: 'bgm_ep3_renascimento_jason',
  EP3_PONTE_CANION: 'bgm_ep3_ponte_canion',
  EP3_CANION_TEIAS: 'bgm_ep3_canion_teias',
  EP3C_FENDA_FOGUEIRA: 'bgm_ep3c_fenda_fogueira',
  EP3C_PILARES_MEDO: 'bgm_ep3c_pilares_medo',
  EP3C_BOSS_MV_CANION: 'bgm_ep3c_boss_mv_canion',
  // Episódio 4 — A Guerra Civil em Santina (v2.0)
  EP4_SANTINA_GUERRA: 'bgm_ep4_santina_guerra',
  EP4_CATACUMBAS_EXECUCAO: 'bgm_ep4_catacumbas_execucao',
  EP4_BATALHA_COALIZAO: 'bgm_ep4_batalha_coalizao',
  EP4_BOSS_MV_USURPADOR: 'bgm_ep4_boss_mv_usurpador',
  EP4_BOSS_ARQUITETO_TRONO: 'bgm_ep4_boss_arquiteto_trono',
  EP4_PALACIO_TRONO: 'bgm_ep4_palacio_trono',
  // Episódio 5 — O Último Dia do Multiverso: O Grande Final (v3.0)
  EP5_SESC_CONVERGENTE: 'bgm_ep5_sesc_convergente',
  EP5_SENTINELAS_OMEGA: 'bgm_ep5_sentinelas_omega',
  EP5_BOSS_ARQUITETO_SUPREMO: 'bgm_ep5_boss_arquiteto_supremo',
  EP5_BOSS_MV_ADMIN_SUPREMO: 'bgm_ep5_boss_mv_admin_supremo',
  EP5_DUELO_FINAL_DZ_MV: 'bgm_ep5_duelo_final_dz_mv',
  EP5_GRAND_FINALE_EPILOGO: 'bgm_ep5_grand_finale_epilogo',
  EP5_IPE_AMARELO_CLIMAX: 'bgm_ep5_ipe_amarelo_climax',
});

/** Nomes dos marcadores nativos (`sound.addMarker`) */
export const AUDIO_MARKERS = Object.freeze({
  PLAZA_INTRO_ONCE: 'plaza_intro_once',
  PLAZA_LOOP: 'plaza_loop',
  MISTERIO_LOOP: 'misterio_loop',
  BATALHA_EPICA_LOOP: 'batalha_epica_loop',
});

/** Eventos globais / de cena escutados automaticamente pelo gerenciador */
export const AUDIO_EVENTS = Object.freeze({
  COMBAT_STARTED: 'combat:started',
  COMBAT_ENDED: 'combat:ended',
  CHRONICLER_TUTORIAL: 'chronicler:tutorial',
  CHRONICLER_TUTORIAL_ENDED: 'chronicler:tutorial:ended',
  DIALOGUE_STARTED: 'dialogue:started',
  DIALOGUE_ENDED: 'dialogue:ended',
  GAME_PAUSED: 'game:paused',
  GAME_RESUMED: 'game:resumed',
  MUSIC_CHANGED: 'audio:music-changed',
  AUDIO_UNLOCKED: 'audio:unlocked',
});

/** Registro oficial no `Phaser.Data.DataManager` (`game.registry`) */
export const AUDIO_REGISTRY_KEY = 'audioManager';

/** Definição dos marcadores de `Beneath_a_Dying_Star.ogg` conforme especificação */
const DYING_STAR_MARKERS = Object.freeze({
  [AUDIO_MARKERS.MISTERIO_LOOP]: Object.freeze({
    name: AUDIO_MARKERS.MISTERIO_LOOP,
    start: 0,
    duration: 64,
    config: { loop: true },
  }),
  [AUDIO_MARKERS.BATALHA_EPICA_LOOP]: Object.freeze({
    name: AUDIO_MARKERS.BATALHA_EPICA_LOOP,
    start: 65,
    duration: 115,
    config: { loop: true },
  }),
});

/** Catálogo que mapeia cada chave lógica ao arquivo e estratégia de loop */
export const TRACK_CATALOG = Object.freeze({
  [TRACK_KEYS.SESC_COTIDIANO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.MIDDAY_PLAZA,
    type: 'plaza_loop_start',
    defaultFadeMs: 1200,
  }),
  [TRACK_KEYS.MISTERIO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.DYING_STAR,
    type: 'marker',
    markerName: AUDIO_MARKERS.MISTERIO_LOOP,
    defaultFadeMs: 900,
  }),
  [TRACK_KEYS.BATALHA_EPICA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.DYING_STAR,
    type: 'marker',
    markerName: AUDIO_MARKERS.BATALHA_EPICA_LOOP,
    defaultFadeMs: 650,
  }),
  [TRACK_KEYS.SESC_INTERIORES]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP1_INTERIORES,
    type: 'loop',
    defaultFadeMs: 1000,
  }),
  [TRACK_KEYS.QUADRA_MINIGAME]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP1_QUADRA,
    type: 'loop',
    defaultFadeMs: 700,
  }),
  [TRACK_KEYS.CAPELA_SAGRADA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP1_CAPELA,
    type: 'loop',
    defaultFadeMs: 1200,
  }),
  [TRACK_KEYS.SESC_CORROMPIDO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP1_CORROMPIDO,
    type: 'loop',
    defaultFadeMs: 800,
  }),
  [TRACK_KEYS.COMBATE_ESCARAMUCA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP1_ESCARAMUCA,
    type: 'loop',
    defaultFadeMs: 450,
  }),
  [TRACK_KEYS.GRIMORIO_MV]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP1_GRIMORIO,
    type: 'loop',
    defaultFadeMs: 950,
  }),
  [TRACK_KEYS.DUELO_INTERNO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP1_DUELO,
    type: 'loop',
    defaultFadeMs: 450,
  }),
  [TRACK_KEYS.COLAPSO_FUGA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP1_COLAPSO,
    type: 'loop',
    defaultFadeMs: 400,
  }),
  [TRACK_KEYS.VITORIA_EPILOGO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP1_EPILOGO,
    type: 'loop',
    defaultFadeMs: 1400,
  }),
  // Episódio 2 — Acrelândia: Cinzas e Estática
  [TRACK_KEYS.EP2_PRACA_CINZAS]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_PRACA_CINZAS,
    type: 'loop',
    defaultFadeMs: 1200,
  }),
  [TRACK_KEYS.EP2_LUTO_SOBREVIVENTES]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_LUTO_SOBREVIVENTES,
    type: 'loop',
    defaultFadeMs: 1300,
  }),
  [TRACK_KEYS.EP2_MERCADO_RESISTENCIA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_MERCADO_RESISTENCIA,
    type: 'loop',
    defaultFadeMs: 900,
  }),
  [TRACK_KEYS.EP2_ESCOLA_ECOS]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_ESCOLA_ECOS,
    type: 'loop',
    defaultFadeMs: 1200,
  }),
  [TRACK_KEYS.EP2_PACTO_MV]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_PACTO_MV,
    type: 'loop',
    defaultFadeMs: 850,
  }),
  [TRACK_KEYS.EP2_COMBATE_BOTS]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_COMBATE_BOTS,
    type: 'loop',
    defaultFadeMs: 450,
  }),
  [TRACK_KEYS.EP2_SABOTAGEM_URGENCIA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_SABOTAGEM_URGENCIA,
    type: 'loop',
    defaultFadeMs: 400,
  }),
  [TRACK_KEYS.EP2_TEMPLO_FORJA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_TEMPLO_FORJA,
    type: 'loop',
    defaultFadeMs: 950,
  }),
  [TRACK_KEYS.EP2_BOSS_MEDEIROS_FORJA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_BOSS_MEDEIROS_FORJA,
    type: 'loop',
    defaultFadeMs: 450,
  }),
  [TRACK_KEYS.EP2_SACRIFICIO_ESTRADA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP2_SACRIFICIO_ESTRADA,
    type: 'loop',
    defaultFadeMs: 1400,
  }),
  // Episódio 3 — A Frota do Arquiteto (v2.7 — Renascimento)
  [TRACK_KEYS.EP3_FRONTEIRA_FROTA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3_FRONTEIRA_FROTA,
    type: 'loop',
    defaultFadeMs: 1100,
  }),
  [TRACK_KEYS.EP3_BOMBARDEIO_ORBITAL]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3_BOMBARDEIO_ORBITAL,
    type: 'loop',
    defaultFadeMs: 420,
  }),
  [TRACK_KEYS.EP3_PORTO_FORJA_LIPE]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3_PORTO_FORJA_LIPE,
    type: 'loop',
    defaultFadeMs: 950,
  }),
  [TRACK_KEYS.EP3_TRAICAO_CONFISSAO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3_TRAICAO_CONFISSAO,
    type: 'loop',
    defaultFadeMs: 1200,
  }),
  [TRACK_KEYS.EP3_DUELO_ACEROLA_MV]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3_DUELO_ACEROLA_MV,
    type: 'loop',
    defaultFadeMs: 420,
  }),
  [TRACK_KEYS.EP3_RENASCIMENTO_JASON]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3_RENASCIMENTO_JASON,
    type: 'loop',
    defaultFadeMs: 1100,
  }),
  [TRACK_KEYS.EP3_PONTE_CANION]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3_PONTE_CANION,
    type: 'loop',
    defaultFadeMs: 450,
  }),
  [TRACK_KEYS.EP3_CANION_TEIAS]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3_CANION_TEIAS,
    type: 'loop',
    defaultFadeMs: 1300,
  }),
  // Episódio 4 — A Guerra Civil em Santina (v2.0)
  [TRACK_KEYS.EP4_SANTINA_GUERRA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP4_SANTINA_GUERRA,
    type: 'loop',
    defaultFadeMs: 1100,
  }),
  [TRACK_KEYS.EP4_CATACUMBAS_EXECUCAO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP4_CATACUMBAS_EXECUCAO,
    type: 'loop',
    defaultFadeMs: 1200,
  }),
  [TRACK_KEYS.EP4_BATALHA_COALIZAO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP4_BATALHA_COALIZAO,
    type: 'loop',
    defaultFadeMs: 420,
  }),
  [TRACK_KEYS.EP4_BOSS_MV_USURPADOR]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP4_BOSS_MV_USURPADOR,
    type: 'loop',
    defaultFadeMs: 420,
  }),
  [TRACK_KEYS.EP4_BOSS_ARQUITETO_TRONO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP4_BOSS_ARQUITETO_TRONO,
    type: 'loop',
    defaultFadeMs: 450,
  }),
  // Episódio 5 — O Último Dia do Multiverso: O Grande Final (v3.0)
  [TRACK_KEYS.EP5_SESC_CONVERGENTE]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP5_SESC_CONVERGENTE,
    type: 'loop',
    defaultFadeMs: 1300,
  }),
  [TRACK_KEYS.EP5_SENTINELAS_OMEGA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP5_SENTINELAS_OMEGA,
    type: 'loop',
    defaultFadeMs: 420,
  }),
  [TRACK_KEYS.EP5_BOSS_ARQUITETO_SUPREMO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP5_BOSS_ARQUITETO_SUPREMO,
    type: 'loop',
    defaultFadeMs: 450,
  }),
  [TRACK_KEYS.EP5_BOSS_MV_ADMIN_SUPREMO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP5_BOSS_MV_ADMIN_SUPREMO,
    type: 'loop',
    defaultFadeMs: 450,
  }),
  [TRACK_KEYS.EP5_DUELO_FINAL_DZ_MV]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP5_DUELO_FINAL_DZ_MV,
    type: 'loop',
    defaultFadeMs: 500,
  }),
  [TRACK_KEYS.EP5_GRAND_FINALE_EPILOGO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP5_GRAND_FINALE_EPILOGO,
    type: 'loop',
    defaultFadeMs: 1500,
  }),
  // Novas faixas originais (Ep. 3 Cânion, Ep. 4 Trono, Ep. 5 Ipê Amarelo)
  [TRACK_KEYS.EP3C_FENDA_FOGUEIRA]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3C_FENDA_FOGUEIRA,
    type: 'loop',
    defaultFadeMs: 1200,
  }),
  [TRACK_KEYS.EP3C_PILARES_MEDO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3C_PILARES_MEDO,
    type: 'loop',
    defaultFadeMs: 650,
  }),
  [TRACK_KEYS.EP3C_BOSS_MV_CANION]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP3C_BOSS_MV_CANION,
    type: 'loop',
    defaultFadeMs: 420,
  }),
  [TRACK_KEYS.EP4_PALACIO_TRONO]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP4_PALACIO_TRONO,
    type: 'loop',
    defaultFadeMs: 1200,
  }),
  [TRACK_KEYS.EP5_IPE_AMARELO_CLIMAX]: Object.freeze({
    assetKey: AUDIO_ASSET_KEYS.EP5_IPE_AMARELO_CLIMAX,
    type: 'loop',
    defaultFadeMs: 1300,
  }),
});

const DEFAULT_OPTIONS = Object.freeze({
  baseVolume: 0.75,
  plazaLoopStart: 8.0, // Pula a pequena introdução nas repetições de Midday_at_the_Plaza.ogg
  duckDurationMs: 250,
  defaultDuckFactor: 0.4,
});

export class MultiverseAudioManager {
  /**
   * Pré-carrega toda a trilha sonora oficial do Episódio 1 (2 `.ogg` de estúdio +
   * 9 faixas `.wav` 16-bit SNES) no cache do Phaser.
   *
   * @param {Phaser.Scene} scene - Cena ativa no estágio `preload`.
   * @param {string} [basePath='assets/audio'] - Caminho relativo até a pasta dos áudios.
   */
  static preload(scene, basePath = 'assets/audio') {
    if (!scene?.load) return;
    const cleanBase = basePath.replace(/\/+$/, '');

    EP1_AUDIO_MANIFEST.forEach(({ key, file }) => {
      if (!scene.cache?.audio?.exists(key)) {
        scene.load.audio(key, `${cleanBase}/${file}`);
      }
    });
  }

  /**
   * Pré-carrega sob demanda a trilha sonora completa do Episódio 2 (Acrelândia)
   * sem sobrecarregar o boot inicial do Episódio 1.
   *
   * @param {Phaser.Scene} scene - Cena ativa no estágio `preload`.
   * @param {string} [basePath='assets/audio'] - Caminho relativo até a pasta dos áudios.
   */
  static preloadEpisode2(scene, basePath = 'assets/audio') {
    if (!scene?.load) return;
    const cleanBase = basePath.replace(/\/+$/, '');

    EP2_AUDIO_MANIFEST.forEach(({ key, file }) => {
      if (!scene.cache?.audio?.exists(key)) {
        scene.load.audio(key, `${cleanBase}/${file}`);
      }
    });
  }

  /**
   * Pré-carrega sob demanda a trilha sonora completa do Episódio 3 (v2.7 — Renascimento).
   *
   * @param {Phaser.Scene} scene - Cena ativa no estágio `preload`.
   * @param {string} [basePath='assets/audio'] - Caminho relativo até a pasta dos áudios.
   */
  static preloadEpisode3(scene, basePath = 'assets/audio') {
    if (!scene?.load) return;
    const cleanBase = basePath.replace(/\/+$/, '');

    EP3_AUDIO_MANIFEST.forEach(({ key, file }) => {
      if (!scene.cache?.audio?.exists(key)) {
        scene.load.audio(key, `${cleanBase}/${file}`);
      }
    });
  }

  /**
   * Pré-carrega sob demanda a trilha sonora completa do Episódio 4 (A Guerra Civil em Santina).
   *
   * @param {Phaser.Scene} scene - Cena ativa no estágio `preload`.
   * @param {string} [basePath='assets/audio'] - Caminho relativo até a pasta dos áudios.
   */
  static preloadEpisode4(scene, basePath = 'assets/audio') {
    if (!scene?.load) return;
    const cleanBase = basePath.replace(/\/+$/, '');

    EP4_AUDIO_MANIFEST.forEach(({ key, file }) => {
      if (!scene.cache?.audio?.exists(key)) {
        scene.load.audio(key, `${cleanBase}/${file}`);
      }
    });
  }

  /**
   * Pré-carrega sob demanda a trilha sonora completa do Episódio 5 (O Último Dia do Multiverso).
   *
   * @param {Phaser.Scene} scene - Cena ativa no estágio `preload`.
   * @param {string} [basePath='assets/audio'] - Caminho relativo até a pasta dos áudios.
   */
  static preloadEpisode5(scene, basePath = 'assets/audio') {
    if (!scene?.load) return;
    const cleanBase = basePath.replace(/\/+$/, '');

    EP5_AUDIO_MANIFEST.forEach(({ key, file }) => {
      if (!scene.cache?.audio?.exists(key)) {
        scene.load.audio(key, `${cleanBase}/${file}`);
      }
    });
  }

  /**
   * Carrega faixas de áudio em segundo plano (sem bloquear BootScene nem a entrada de episódios).
   * Quando cada faixa termina de decodificar, notifica imediatamente o Singleton para disparar
   * automaticamente qualquer faixa pendente que foi solicitada antes do download terminar.
   *
   * @param {Phaser.Scene} scene
   * @param {'ep1'|'ep2'|'ep3'|'ep4'|'ep5'} episode
   * @param {string} [basePath='../assets/audio']
   */
  static preloadBackground(scene, episode = 'ep1', basePath = '../assets/audio') {
    if (!scene?.load) return;
    const manifestByEpisode = {
      ep1: EP1_AUDIO_MANIFEST,
      ep2: EP2_AUDIO_MANIFEST,
      ep3: EP3_AUDIO_MANIFEST,
      ep4: EP4_AUDIO_MANIFEST,
      ep5: EP5_AUDIO_MANIFEST,
    };
    const manifest = manifestByEpisode[episode] || EP1_AUDIO_MANIFEST;
    const cleanBase = basePath.replace(/\/+$/, '');
    const instance = scene.game?.registry?.get(AUDIO_REGISTRY_KEY);
    if (instance instanceof MultiverseAudioManager) {
      instance.audioBasePath = cleanBase;
      instance._bindLoaderListener(scene);
    }

    let queued = 0;
    manifest.forEach(({ key, file }) => {
      if (!scene.cache?.audio?.exists(key)) {
        scene.load.audio(key, `${cleanBase}/${file}`);
        queued += 1;
      }
    });

    // No Episódio 5, garante também `ep2_luto_sobreviventes.ogg` em cache para a Cena 11 (pós-decapitação)
    if (episode === 'ep5' && !scene.cache?.audio?.exists(AUDIO_ASSET_KEYS.EP2_LUTO_SOBREVIVENTES)) {
      scene.load.audio(
        AUDIO_ASSET_KEYS.EP2_LUTO_SOBREVIVENTES,
        `${cleanBase}/ep2_luto_sobreviventes.ogg`
      );
      queued += 1;
    }

    if (queued > 0 && !scene.load.isLoading()) {
      scene.load.start();
    }
  }

  /**
   * Obtém ou inicializa o Singleton persistente em `scene.game.registry`.
   * Mantém a música tocando sem interrupções ao trocar de sala ou de `Phaser.Scene`.
   *
   * @param {Phaser.Scene} scene - Cena Phaser atual.
   * @param {object} [options] - Opções de inicialização (usadas apenas na criação).
   * @returns {MultiverseAudioManager}
   */
  static getInstance(scene, options = {}) {
    if (!scene?.game?.registry) {
      throw new Error(
        '[MultiverseAudioManager] É necessário informar uma Phaser.Scene válida.'
      );
    }

    const existing = scene.game.registry.get(AUDIO_REGISTRY_KEY);
    if (existing instanceof MultiverseAudioManager) {
      existing.attachScene(scene);
      return existing;
    }

    const instance = new MultiverseAudioManager(scene, options);
    scene.game.registry.set(AUDIO_REGISTRY_KEY, instance);
    return instance;
  }

  /**
   * @param {Phaser.Scene} scene
   * @param {object} [options]
   */
  constructor(scene, options = {}) {
    if (!scene?.game) {
      throw new Error(
        '[MultiverseAudioManager] Construtor exige uma Phaser.Scene válida.'
      );
    }

    // Proteção de Singleton mesmo se chamado diretamente via `new`
    const existing = scene.game.registry?.get(AUDIO_REGISTRY_KEY);
    if (existing instanceof MultiverseAudioManager) {
      existing.attachScene(scene);
      return existing;
    }

    const cfg = { ...DEFAULT_OPTIONS, ...options };

    /** @type {Phaser.Game} */
    this.game = scene.game;
    /** @type {Phaser.Sound.BaseSoundManager} */
    this.sound = scene.game.sound;
    /** @type {Phaser.Scene} */
    this.scene = scene;

    // Configuração de volume e loop
    this.baseVolume = this._clamp(cfg.baseVolume, 0, 1);
    this.plazaLoopStart = Math.max(0, Number(cfg.plazaLoopStart) || 0);
    this.duckDurationMs = Math.max(0, Number(cfg.duckDurationMs) || 250);
    this.defaultDuckFactor = this._clamp(cfg.defaultDuckFactor, 0, 0.95);

    // Estado da faixa ativa
    /** @type {Phaser.Sound.BaseSound | null} */
    this.currentSound = null;
    /** @type {string | null} */
    this.currentTrackKey = null;
    /** @type {Phaser.Tweens.Tween | null} */
    this.activeFadeInTween = null;
    /** @type {Phaser.Tweens.Tween | null} */
    this.activeDuckTween = null;
    /** @type {Set<{ sound: Phaser.Sound.BaseSound, tween: Phaser.Tweens.Tween | null }>} */
    this._fadingOutEntries = new Set();

    // Memória de estado pré-combate
    this.inCombat = false;
    /** @type {string | null} */
    this.previousKey = null;
    /** @type {number} */
    this.previousSeek = 0;

    // Estado de Ducking (suporta fontes simultâneas: diálogo + pausa + O Cronista)
    /** @type {Map<string, number>} */
    this._duckSources = new Map();
    this.isDucked = false;
    this._duckMultiplier = 1.0;

    // Fila de desbloqueio de áudio do navegador (`this.sound.locked`)
    /** @type {{ trackKey: string, fadeMs: number, options: object } | null} */
    this._pendingRequest = null;
    this._unlockListenerRegistered = false;

    // Fila de streaming em segundo plano (resolve race condition quando `preloadBackground` ainda está decodificando)
    /** @type {{ trackKey: string, assetKey: string, fadeMs: number, options: object } | null} */
    this._pendingAssetRequest = null;
    this.audioBasePath = cfg.audioBasePath || '../assets/audio';
    /** @type {WeakSet<object>} */
    this._boundLoaders = new WeakSet();

    // Registro de cenas já conectadas para evitar listeners duplicados
    /** @type {WeakSet<Phaser.Scene>} */
    this._boundScenes = new WeakSet();
    this._isDestroyed = false;

    this._setupUnlockHandler();
    this._bindGlobalEvents();
    this.attachScene(scene);

    // Registra no registry caso tenha sido instanciado via `new`
    this.game.registry.set(AUDIO_REGISTRY_KEY, this);

    // Limpeza automática quando a instância do Phaser.Game for destruída
    this.game.events.once('destroy', () => this.destroy());
  }

  // ==========================================================================
  // GERENCIAMENTO DE CENA E DESBLOQUEIO DO BROWSER (`this.sound.locked`)
  // ==========================================================================

  /**
   * Atualiza a referência de cena ativa (usada para `scene.tweens.add`) e
   * vincula os eventos de combate/narrativa/pausa emitidos no escopo da cena,
   * sem interromper a faixa atualmente em reprodução.
   *
   * @param {Phaser.Scene} scene
   */
  attachScene(scene) {
    if (!scene || this._isDestroyed) return;
    this.scene = scene;
    this._bindLoaderListener(scene);

    if (this._boundScenes.has(scene)) return;
    this._boundScenes.add(scene);

    const events = scene.events;
    if (!events) return;

    // Encaminha eventos locais da cena para os mesmos handlers globais
    const onCombatStarted = (payload) => this._handleCombatStarted(payload);
    const onCombatEnded = (payload) => this._handleCombatEnded(payload);
    const onChronicler = (payload) => this._handleChroniclerTutorial(payload);
    const onChroniclerEnded = () => this.setDucking(false, this.defaultDuckFactor, 'chronicler');
    const onDialogueStarted = (payload) =>
      this.setDucking(true, payload?.fator ?? this.defaultDuckFactor, 'dialogue');
    const onDialogueEnded = () =>
      this.setDucking(false, this.defaultDuckFactor, 'dialogue');
    const onGamePaused = (payload) =>
      this.setDucking(true, payload?.fator ?? this.defaultDuckFactor, 'pause');
    const onGameResumed = () =>
      this.setDucking(false, this.defaultDuckFactor, 'pause');

    events.on(AUDIO_EVENTS.COMBAT_STARTED, onCombatStarted);
    events.on(AUDIO_EVENTS.COMBAT_ENDED, onCombatEnded);
    events.on(AUDIO_EVENTS.CHRONICLER_TUTORIAL, onChronicler);
    events.on(AUDIO_EVENTS.CHRONICLER_TUTORIAL_ENDED, onChroniclerEnded);
    events.on(AUDIO_EVENTS.DIALOGUE_STARTED, onDialogueStarted);
    events.on(AUDIO_EVENTS.DIALOGUE_ENDED, onDialogueEnded);
    events.on(AUDIO_EVENTS.GAME_PAUSED, onGamePaused);
    events.on(AUDIO_EVENTS.GAME_RESUMED, onGameResumed);

    // Ao desligar a cena, limpa apenas listeners desta cena e finaliza fades órfãos
    events.once('shutdown', () => {
      events.off(AUDIO_EVENTS.COMBAT_STARTED, onCombatStarted);
      events.off(AUDIO_EVENTS.COMBAT_ENDED, onCombatEnded);
      events.off(AUDIO_EVENTS.CHRONICLER_TUTORIAL, onChronicler);
      events.off(AUDIO_EVENTS.CHRONICLER_TUTORIAL_ENDED, onChroniclerEnded);
      events.off(AUDIO_EVENTS.DIALOGUE_STARTED, onDialogueStarted);
      events.off(AUDIO_EVENTS.DIALOGUE_ENDED, onDialogueEnded);
      events.off(AUDIO_EVENTS.GAME_PAUSED, onGamePaused);
      events.off(AUDIO_EVENTS.GAME_RESUMED, onGameResumed);
      this._boundScenes.delete(scene);

      // Garante que sons em fade-out criados no TweenManager desta cena não fiquem órfãos
      this._flushOrphanedFadeOuts();
      if (this.currentSound?.isPlaying) {
        this.currentSound.setVolume(this.getEffectiveVolume());
      }
      this.activeFadeInTween = null;
      this.activeDuckTween = null;
    });

    // Auxilia o desbloqueio do AudioContext em navegadores restritivos / mobile
    if (this.sound?.locked && scene.input) {
      const tryUnlock = () => {
        const ctx = this.sound?.context;
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
      };
      scene.input.once('pointerdown', tryUnlock);
      scene.input.keyboard?.once('keydown', tryUnlock);
    }
  }

  /**
   * Trata o desbloqueio automático do contexto Web Audio do navegador (`this.sound.locked`).
   * Quando desbloqueado, executa imediatamente a última faixa solicitada na fila.
   *
   * @private
   */
  _setupUnlockHandler() {
    if (!this.sound || this._unlockListenerRegistered) return;

    if (this.sound.locked) {
      this._unlockListenerRegistered = true;
      this.sound.once(Phaser.Sound.Events.UNLOCKED, () => {
        this._unlockListenerRegistered = false;

        const ctx = this.sound?.context;
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }

        this.game?.events?.emit(AUDIO_EVENTS.AUDIO_UNLOCKED);

        if (this._pendingRequest && !this._isDestroyed) {
          const { trackKey, fadeMs, options } = this._pendingRequest;
          this._pendingRequest = null;
          this.tocarMusica(trackKey, fadeMs, options);
        }
      });
    }
  }

  /**
   * Registra ouvintes no barramento global `game.events` para que qualquer sistema
   * desacoplado possa disparar eventos de combate, diálogo, O Cronista ou pausa.
   *
   * @private
   */
  _bindGlobalEvents() {
    const bus = this.game?.events;
    if (!bus) return;

    this._globalHandlers = {
      [AUDIO_EVENTS.COMBAT_STARTED]: (p) => this._handleCombatStarted(p),
      [AUDIO_EVENTS.COMBAT_ENDED]: (p) => this._handleCombatEnded(p),
      [AUDIO_EVENTS.CHRONICLER_TUTORIAL]: (p) => this._handleChroniclerTutorial(p),
      [AUDIO_EVENTS.CHRONICLER_TUTORIAL_ENDED]: () =>
        this.setDucking(false, this.defaultDuckFactor, 'chronicler'),
      [AUDIO_EVENTS.DIALOGUE_STARTED]: (p) =>
        this.setDucking(true, p?.fator ?? this.defaultDuckFactor, 'dialogue'),
      [AUDIO_EVENTS.DIALOGUE_ENDED]: () =>
        this.setDucking(false, this.defaultDuckFactor, 'dialogue'),
      [AUDIO_EVENTS.GAME_PAUSED]: (p) =>
        this.setDucking(true, p?.fator ?? this.defaultDuckFactor, 'pause'),
      [AUDIO_EVENTS.GAME_RESUMED]: () =>
        this.setDucking(false, this.defaultDuckFactor, 'pause'),
    };

    Object.entries(this._globalHandlers).forEach(([eventName, handler]) => {
      bus.on(eventName, handler);
    });
  }

  // ==========================================================================
  // REPRODUÇÃO, MARCADORES E CROSSFADE (`tocarMusica`)
  // ==========================================================================

  /**
   * Toca uma faixa/marcador do Episódio 1 com crossfade simultâneo (fade-out da
   * instância anterior + fade-in da nova via `scene.tweens.add`).
   * A instância anterior só é destruída ao chegar exatamente a volume `0`.
   *
   * @param {string} trackKey - `'bgm_sesc_cotidiano' | 'bgm_misterio' | 'bgm_batalha_epica'`
   * @param {number} [fadeMs] - Duração do crossfade em milissegundos.
   * @param {object} [options] - Opções adicionais: `{ seek?: number, forceRestart?: boolean }`
   * @returns {boolean} `true` se a reprodução iniciou, `false` se enfileirada ou ignorada.
   */
  tocarMusica(trackKey, fadeMs, options = {}) {
    if (this._isDestroyed) return false;

    const spec = TRACK_CATALOG[trackKey];
    if (!spec) {
      console.warn(`[MultiverseAudioManager] Faixa desconhecida: "${trackKey}".`);
      return false;
    }

    const durationMs =
      typeof fadeMs === 'number' && !Number.isNaN(fadeMs)
        ? Math.max(0, fadeMs)
        : spec.defaultFadeMs;

    const { seek = 0, forceRestart = false } = options;

    // Evita reiniciar a mesma música ao atravessar salas internas do Sesc
    if (
      !forceRestart &&
      this.currentTrackKey === trackKey &&
      this.currentSound &&
      this.currentSound.isPlaying
    ) {
      this._pendingAssetRequest = null;
      return false;
    }

    // Se o navegador ainda bloqueia Web Audio, agenda para tocar no desbloqueio
    if (this.sound?.locked) {
      this._pendingRequest = { trackKey, fadeMs: durationMs, options: { seek, forceRestart } };
      this._setupUnlockHandler();
      return false;
    }

    // Garante que o AudioContext suspenso seja retomado
    if (this.sound?.context?.state === 'suspended') {
      this.sound.context.resume().catch(() => {});
    }

    // Se o arquivo ainda está carregando em segundo plano (`preloadBackground`),
    // agenda reprodução automática imediata no evento `filecomplete` sem deixar a cena muda!
    if (!this.game?.cache?.audio?.exists(spec.assetKey)) {
      this._pendingAssetRequest = {
        trackKey,
        assetKey: spec.assetKey,
        fadeMs: durationMs,
        options: { seek, forceRestart },
      };
      this._ensureAssetQueuedForLoad(spec.assetKey);
      return false;
    }

    this._pendingAssetRequest = null;

    const previousSound = this.currentSound;
    const previousTrackKey = this.currentTrackKey;

    // Interrompe tweens pendentes na faixa atual antes de iniciar o fade-out
    this._stopTween(this.activeFadeInTween);
    this.activeFadeInTween = null;
    this._stopTween(this.activeDuckTween);
    this.activeDuckTween = null;

    // Cria uma instância dedicada para permitir crossfade simultâneo inclusive
    // entre marcadores diferentes do mesmo arquivo (`Beneath_a_Dying_Star.ogg`)
    const newSound = this._createAndStartTrackSound(trackKey, spec, {
      initialVolume: durationMs > 0 ? 0 : this.getEffectiveVolume(),
      seek,
    });

    if (!newSound) return false;

    this.currentSound = newSound;
    this.currentTrackKey = trackKey;

    const tweenScene = this._getActiveTweenScene();
    const targetVolume = this.getEffectiveVolume();

    // 1. Fade-out simultâneo da faixa anterior (destrói somente ao chegar a volume 0)
    if (previousSound) {
      this._fadeOutAndDestroy(previousSound, durationMs, tweenScene);
    }

    // 2. Fade-in simultâneo da nova faixa/marcador
    if (durationMs > 0 && tweenScene?.tweens) {
      this.activeFadeInTween = tweenScene.tweens.add({
        targets: newSound,
        volume: targetVolume,
        duration: durationMs,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          this.activeFadeInTween = null;
          // Sincroniza caso o ducking tenha mudado durante o fade-in
          if (this.currentSound === newSound && newSound.isPlaying) {
            newSound.setVolume(this.getEffectiveVolume());
          }
        },
      });
    } else {
      newSound.setVolume(targetVolume);
    }

    this.game?.events?.emit(AUDIO_EVENTS.MUSIC_CHANGED, {
      trackKey,
      previousTrackKey,
      fadeMs: durationMs,
      seek,
    });

    return true;
  }

  /**
   * Para a trilha atual com fade-out suave e destrói a instância ao chegar a volume 0.
   *
   * @param {number} [fadeMs=400]
   */
  pararMusica(fadeMs = 400) {
    this._pendingRequest = null;
    this._pendingAssetRequest = null;
    this._stopTween(this.activeFadeInTween);
    this.activeFadeInTween = null;
    this._stopTween(this.activeDuckTween);
    this.activeDuckTween = null;

    if (!this.currentSound) {
      this.currentTrackKey = null;
      return;
    }

    const outgoing = this.currentSound;
    this.currentSound = null;
    this.currentTrackKey = null;

    this._fadeOutAndDestroy(outgoing, Math.max(0, fadeMs), this._getActiveTweenScene());
  }

  /**
   * Cria uma instância `Phaser.Sound.BaseSound`, configura os Audio Markers nativos
   * e inicia a reprodução no ponto `seek` desejado.
   *
   * @private
   */
  _createAndStartTrackSound(trackKey, spec, { initialVolume, seek = 0 }) {
    const sound = this.sound.add(spec.assetKey, { volume: initialVolume });
    if (!sound) return null;

    const totalDuration = Number(sound.totalDuration) || 0;

    // Estratégia A: Marcadores nativos em `Beneath_a_Dying_Star.ogg`
    if (spec.type === 'marker') {
      Object.values(DYING_STAR_MARKERS).forEach((markerDef) => {
        const safeDuration =
          totalDuration > markerDef.start
            ? Math.min(markerDef.duration, totalDuration - markerDef.start)
            : markerDef.duration;

        sound.addMarker({
          name: markerDef.name,
          start: markerDef.start,
          duration: Math.max(0.1, safeDuration),
          config: { ...markerDef.config },
        });
      });

      const activeMarker = sound.markers[spec.markerName];
      const markerDuration = activeMarker?.duration || 1;
      const safeSeek = seek > 0 ? seek % markerDuration : 0;

      sound.play(spec.markerName, {
        volume: initialVolume,
        loop: true,
        seek: safeSeek,
      });

      return sound;
    }

    // Estratégia B: `Midday_at_the_Plaza.ogg` com `loopStart` ajustável
    if (spec.type === 'plaza_loop_start') {
      const loopStart =
        totalDuration > 0
          ? this._clamp(this.plazaLoopStart, 0, Math.max(0, totalDuration - 1))
          : this.plazaLoopStart;

      const fullDuration = totalDuration > 0 ? totalDuration : 180;
      const loopDuration = Math.max(0.1, fullDuration - loopStart);

      // Marker da primeira passagem completa (inclui a pequena introdução)
      sound.addMarker({
        name: AUDIO_MARKERS.PLAZA_INTRO_ONCE,
        start: 0,
        duration: fullDuration,
        config: { loop: false },
      });

      // Marker do loop contínuo que pula a introdução nas repetições
      sound.addMarker({
        name: AUDIO_MARKERS.PLAZA_LOOP,
        start: loopStart,
        duration: loopDuration,
        config: { loop: true },
      });

      const normalizedSeek = seek > 0 && fullDuration > 0 ? seek % fullDuration : 0;

      if (loopStart > 0 && normalizedSeek < loopStart) {
        sound.play(AUDIO_MARKERS.PLAZA_INTRO_ONCE, {
          volume: initialVolume,
          loop: false,
          seek: normalizedSeek,
        });

        // Ao concluir a primeira execução, entra no loop contínuo pulando a intro
        const onIntroComplete = () => {
          sound._plazaIntroCompleteHandler = null;
          if (this.currentSound !== sound || sound.pendingRemove) return;
          sound.play(AUDIO_MARKERS.PLAZA_LOOP, {
            volume: this.getEffectiveVolume(),
            loop: true,
            seek: 0,
          });
        };
        sound._plazaIntroCompleteHandler = onIntroComplete;
        sound.once('complete', onIntroComplete);
      } else {
        const relativeLoopSeek =
          loopDuration > 0 ? Math.max(0, normalizedSeek - loopStart) % loopDuration : 0;

        sound.play(AUDIO_MARKERS.PLAZA_LOOP, {
          volume: initialVolume,
          loop: true,
          seek: relativeLoopSeek,
        });
      }

      return sound;
    }

    // Estratégia C: Faixas 16-bit SNES com loop contínuo integral (sem clique)
    if (spec.type === 'loop') {
      const safeSeek =
        seek > 0 && totalDuration > 0 ? seek % totalDuration : 0;

      sound.play({
        volume: initialVolume,
        loop: true,
        seek: safeSeek,
      });

      return sound;
    }

    return null;
  }

  /**
   * Executa o fade-out de uma instância de som e a destrói apenas quando atingir volume 0.
   *
   * @private
   */
  _fadeOutAndDestroy(outgoingSound, fadeMs, tweenScene) {
    if (!outgoingSound || outgoingSound.pendingRemove) return;

    // Impede que o callback `'complete'` de `plaza_intro_once` reinicie um som em fade-out
    this._detachPlazaCompleteHandler(outgoingSound);

    if (fadeMs <= 0 || !tweenScene?.tweens || outgoingSound.volume <= 0.001) {
      this._stopAndDestroySound(outgoingSound);
      return;
    }

    const entry = { sound: outgoingSound, tween: null };
    this._fadingOutEntries.add(entry);

    entry.tween = tweenScene.tweens.add({
      targets: outgoingSound,
      volume: 0,
      duration: fadeMs,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this._fadingOutEntries.delete(entry);
        this._stopAndDestroySound(outgoingSound);
      },
    });
  }

  /** @private */
  _detachPlazaCompleteHandler(soundInstance) {
    if (!soundInstance?._plazaIntroCompleteHandler) return;
    soundInstance.off('complete', soundInstance._plazaIntroCompleteHandler);
    soundInstance._plazaIntroCompleteHandler = null;
  }

  /** @private */
  _stopAndDestroySound(soundInstance) {
    if (!soundInstance || soundInstance.pendingRemove) return;
    try {
      this._detachPlazaCompleteHandler(soundInstance);
      if (soundInstance.isPlaying || soundInstance.isPaused) {
        soundInstance.stop();
      }
      soundInstance.destroy();
    } catch (_err) {
      // Evita erro caso a instância já tenha sido removida pelo SoundManager
    }
  }

  /** @private */
  _flushOrphanedFadeOuts() {
    this._fadingOutEntries.forEach((entry) => {
      this._stopTween(entry.tween);
      this._stopAndDestroySound(entry.sound);
    });
    this._fadingOutEntries.clear();
  }

  // ==========================================================================
  // MEMÓRIA DE ESTADO PÓS-COMBATE (`combat:started` / `combat:ended`)
  // ==========================================================================

  /**
   * Retorna o segundo exato atual de reprodução da faixa/marcador ativo.
   * - Em `Midday_at_the_Plaza.ogg`, retorna o tempo absoluto na faixa (para
   *   retomar perfeitamente esteja na 1ª passagem ou no loop).
   * - Nos marcadores de `Beneath_a_Dying_Star.ogg`, retorna o deslocamento
   *   dentro do marcador ativo (`0..64s` ou `0..115s`).
   *
   * @returns {number} Posição atual em segundos.
   */
  getCurrentTrackSeek() {
    if (!this.currentSound || !this.currentTrackKey) return 0;

    const rawSeek = Number(this.currentSound.seek) || 0;
    const spec = TRACK_CATALOG[this.currentTrackKey];

    if (spec?.type === 'plaza_loop_start') {
      const markerOffset = this.currentSound.currentMarker?.start || 0;
      return Math.max(0, markerOffset + rawSeek);
    }

    return Math.max(0, rawSeek);
  }

  /**
   * Salva a faixa atual e o segundo exato antes de entrar em combate.
   *
   * @param {object} [payload] - `{ trackKey?: string, fadeMs?: number }`
   * @private
   */
  _handleCombatStarted(payload = {}) {
    if (!this.inCombat) {
      this.previousKey =
        this.currentTrackKey ||
        this._pendingAssetRequest?.trackKey ||
        this._pendingRequest?.trackKey ||
        null;
      this.previousSeek = this.getCurrentTrackSeek();
      this.inCombat = true;
    }

    const battleTrack = payload?.trackKey || TRACK_KEYS.BATALHA_EPICA;
    const fadeMs = typeof payload?.fadeMs === 'number' ? payload.fadeMs : 600;

    this.tocarMusica(battleTrack, fadeMs, { forceRestart: true });
  }

  /**
   * Retorna suavemente com crossfade para `previousKey` retomando do ponto exato
   * (`previousSeek`) salvo ao iniciar o combate.
   *
   * @param {object} [payload] - `{ fadeMs?: number, fallbackTrack?: string }`
   * @private
   */
  _handleCombatEnded(payload = {}) {
    if (!this.inCombat && !this.previousKey) return;

    const resumeKey = this.previousKey || payload?.fallbackTrack || null;
    const resumeSeek = this.previousSeek || 0;
    const fadeMs = typeof payload?.fadeMs === 'number' ? payload.fadeMs : 1200;

    this.inCombat = false;
    this.previousKey = null;
    this.previousSeek = 0;

    if (resumeKey) {
      this.tocarMusica(resumeKey, fadeMs, {
        seek: resumeSeek,
        forceRestart: true,
      });
    }
  }

  // ==========================================================================
  // DUCKING AUTOMÁTICO (`setDucking(ativo, fator = 0.4)`)
  // ==========================================================================

  /**
   * Trata o evento `'chronicler:tutorial'` tanto no formato booleano
   * (`emit('chronicler:tutorial', true/false)`) quanto com objeto
   * (`emit('chronicler:tutorial', { ativo: true, fator: 0.4 })`) ou sem payload.
   *
   * @private
   */
  _handleChroniclerTutorial(payload) {
    if (typeof payload === 'boolean') {
      this.setDucking(payload, this.defaultDuckFactor, 'chronicler');
      return;
    }

    const isActive =
      payload?.ativo ?? payload?.active ?? true;
    const factor =
      typeof payload?.fator === 'number' ? payload.fator : this.defaultDuckFactor;

    this.setDucking(Boolean(isActive), factor, 'chronicler');
  }

  /**
   * Reduz ou restaura o volume da trilha sonora via tween de `250ms`.
   * Exemplo: `setDucking(true, 0.4)` reduz o volume em 40% (mantendo 60% do volume base).
   *
   * @param {boolean} ativo - `true` para atenuar a trilha, `false` para restaurar.
   * @param {number} [fator=0.4] - Fração de redução (0.4 = reduz 40% do volume).
   * @param {string} [source='manual'] - Origem do ducking (`'manual' | 'dialogue' | 'chronicler' | 'pause' | 'all'`).
   */
  setDucking(ativo, fator = 0.4, source = 'manual') {
    if (this._isDestroyed) return;

    const clampedFactor = this._clamp(Number(fator) || 0, 0, 0.95);

    if (ativo) {
      this._duckSources.set(source, clampedFactor);
    } else if (source === 'all') {
      this._duckSources.clear();
    } else {
      this._duckSources.delete(source);
    }

    // Usa a maior redução entre todas as fontes de ducking ativas simultaneamente
    let strongestReduction = 0;
    this._duckSources.forEach((reduction) => {
      if (reduction > strongestReduction) strongestReduction = reduction;
    });

    this.isDucked = strongestReduction > 0;
    this._duckMultiplier = 1 - strongestReduction;

    const targetVolume = this.getEffectiveVolume();
    if (!this.currentSound || !this.currentSound.isPlaying) return;

    // Cancela tweens conflitantes na faixa ativa antes de aplicar o tween de 250ms
    this._stopTween(this.activeFadeInTween);
    this.activeFadeInTween = null;
    this._stopTween(this.activeDuckTween);
    this.activeDuckTween = null;

    const tweenScene = this._getActiveTweenScene();
    if (tweenScene?.tweens && this.duckDurationMs > 0) {
      this.activeDuckTween = tweenScene.tweens.add({
        targets: this.currentSound,
        volume: targetVolume,
        duration: this.duckDurationMs,
        ease: 'Quad.easeOut',
        onComplete: () => {
          this.activeDuckTween = null;
        },
      });
    } else {
      this.currentSound.setVolume(targetVolume);
    }
  }

  // ==========================================================================
  // CONTROLES AUXILIARES E DIAGNÓSTICO
  // ==========================================================================

  /**
   * Ajusta dinamicamente o ponto de repetição (`loopStart`, em segundos) de
   * `Midday_at_the_Plaza.ogg` para pular a introdução nas repetições.
   *
   * @param {number} seconds
   */
  setPlazaLoopStart(seconds) {
    this.plazaLoopStart = Math.max(0, Number(seconds) || 0);
  }

  /**
   * Define o volume base da trilha sonora (0.0 a 1.0), respeitando o ducking ativo.
   *
   * @param {number} volume
   */
  setBaseVolume(volume) {
    this.baseVolume = this._clamp(Number(volume), 0, 1);
    if (this.currentSound?.isPlaying && !this.activeFadeInTween && !this.activeDuckTween) {
      this.currentSound.setVolume(this.getEffectiveVolume());
    }
  }

  /**
   * Volume efetivo considerando o volume base e o fator de ducking atual.
   *
   * @returns {number}
   */
  getEffectiveVolume() {
    return this._clamp(this.baseVolume * this._duckMultiplier, 0, 1);
  }

  /**
   * Ajusta a velocidade de reprodução (`rate`) da faixa atual (ex.: `1.07` na
   * Fase 3 Enrage de chefes finais estilo SNES).
   *
   * @param {number} [rate=1.0]
   */
  setPlaybackRate(rate = 1.0) {
    const safeRate = this._clamp(Number(rate) || 1.0, 0.5, 1.5);
    if (this.currentSound && typeof this.currentSound.setRate === 'function') {
      this.currentSound.setRate(safeRate);
    }
  }

  /**
   * Alterna o estado de mudo global do SoundManager do Phaser.
   *
   * @returns {boolean} Novo estado `mute`.
   */
  toggleMute() {
    if (!this.sound) return false;
    this.sound.mute = !this.sound.mute;
    return this.sound.mute;
  }

  /**
   * Retorna um resumo do estado atual (útil para HUD de debug ou testes).
   */
  getStatus() {
    return {
      currentTrackKey: this.currentTrackKey,
      isPlaying: Boolean(this.currentSound?.isPlaying),
      seek: Number(this.getCurrentTrackSeek().toFixed(2)),
      baseVolume: this.baseVolume,
      effectiveVolume: Number(this.getEffectiveVolume().toFixed(3)),
      isDucked: this.isDucked,
      duckSources: Array.from(this._duckSources.keys()),
      inCombat: this.inCombat,
      previousKey: this.previousKey,
      previousSeek: Number((this.previousSeek || 0).toFixed(2)),
      locked: Boolean(this.sound?.locked),
      plazaLoopStart: this.plazaLoopStart,
    };
  }

  /**
   * Destrói completamente o gerenciador e libera todos os recursos de áudio.
   */
  destroy() {
    if (this._isDestroyed) return;
    this._isDestroyed = true;

    const bus = this.game?.events;
    if (bus && this._globalHandlers) {
      Object.entries(this._globalHandlers).forEach(([eventName, handler]) => {
        bus.off(eventName, handler);
      });
    }

    this._stopTween(this.activeFadeInTween);
    this._stopTween(this.activeDuckTween);
    this._flushOrphanedFadeOuts();
    this._stopAndDestroySound(this.currentSound);

    this.currentSound = null;
    this.currentTrackKey = null;
    this._pendingRequest = null;
    this._pendingAssetRequest = null;
    this._duckSources.clear();

    if (this.game?.registry?.get(AUDIO_REGISTRY_KEY) === this) {
      this.game.registry.remove(AUDIO_REGISTRY_KEY);
    }
  }

  // ==========================================================================
  // UTILITÁRIOS INTERNOS
  // ==========================================================================

  /**
   * Conecta um listener único ao `Phaser.Loader.LoaderPlugin` da cena para
   * disparar automaticamente faixas que estavam aguardando streaming em segundo plano.
   *
   * @private
   */
  _bindLoaderListener(scene) {
    const loader = scene?.load;
    if (!loader || typeof loader.on !== 'function' || this._boundLoaders.has(loader)) {
      return;
    }
    this._boundLoaders.add(loader);

    const onFileComplete = (key, type) => {
      if (type && type !== 'audio') return;
      this._onAudioAssetLoaded(key);
    };

    loader.on('filecomplete', onFileComplete);
    scene.events?.once('shutdown', () => {
      loader.off?.('filecomplete', onFileComplete);
      this._boundLoaders.delete(loader);
    });
  }

  /**
   * Garante que o asset de áudio faltante esteja na fila do Loader ativo (ou inicia
   * carregamento pontual sob demanda) e escuta sua conclusão.
   *
   * @private
   */
  _ensureAssetQueuedForLoad(assetKey) {
    const file = AUDIO_FILE_BY_KEY[assetKey];
    const targetScene = this._getActiveTweenScene() || this.scene;
    const loader = targetScene?.load;
    if (!file || !loader || typeof loader.audio !== 'function') return;

    this._bindLoaderListener(targetScene);

    // Evita duplicar se já estiver na fila ativa do Loader
    const alreadyQueued = Boolean(
      loader.list?.entries?.some((item) => item?.key === assetKey) ||
      loader.inflight?.entries?.some((item) => item?.key === assetKey)
    );

    if (!alreadyQueued) {
      const cleanBase = (this.audioBasePath || '../assets/audio').replace(/\/+$/, '');
      loader.audio(assetKey, `${cleanBase}/${file}`);
      if (typeof loader.isLoading === 'function' && !loader.isLoading()) {
        loader.start();
      }
    }
  }

  /**
   * Callback disparado assim que uma faixa carregada em segundo plano entra no cache.
   *
   * @private
   */
  _onAudioAssetLoaded(assetKey) {
    if (this._isDestroyed || !this._pendingAssetRequest) return;
    if (this._pendingAssetRequest.assetKey !== assetKey) return;

    const { trackKey, fadeMs, options } = this._pendingAssetRequest;
    this._pendingAssetRequest = null;
    this.tocarMusica(trackKey, fadeMs, options);
  }

  /**
   * Retorna uma cena ativa capaz de executar tweens mesmo durante transições
   * entre cenas do Phaser.
   *
   * @private
   * @returns {Phaser.Scene | null}
   */
  _getActiveTweenScene() {
    if (this.scene?.sys?.isActive() && this.scene.tweens) {
      return this.scene;
    }
    const activeScenes = this.game?.scene?.getScenes(true) || [];
    const fallback = activeScenes.find((s) => s?.tweens);
    if (fallback) {
      this.scene = fallback;
      return fallback;
    }
    return null;
  }

  /** @private */
  _stopTween(tween) {
    if (tween && typeof tween.stop === 'function') {
      try {
        tween.stop();
      } catch (_err) {
        // Ignora tween já finalizado
      }
    }
  }

  /** @private */
  _clamp(value, min, max) {
    if (Number.isNaN(value)) return min;
    return Math.min(max, Math.max(min, value));
  }
}

export default MultiverseAudioManager;
