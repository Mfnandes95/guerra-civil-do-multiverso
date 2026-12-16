/**
 * SescEpisode1AudioHooks.js
 * ============================================================================
 * Integração da Trilha Sonora Dinâmica no EPISÓDIO 1: O ÚLTIMO DIA NO SESC
 * Projeto: Guerra do Multiverso (Phaser 3 / JavaScript ES6+)
 *
 * Demonstra:
 * 1. `preload()` dos arquivos `.ogg` (`Midday_at_the_Plaza.ogg` e `Beneath_a_Dying_Star.ogg`).
 * 2. Acesso ao Singleton persistente via `scene.game.registry.get('audioManager')`.
 * 3. Gatilhos exatos do Episódio 1:
 *    - Tela de Título & Abertura Cósmica de O Cronista
 *    - Prólogo no Pátio/Quadra e transições sem corte entre salas internas do Sesc
 *    - O Céu se Parte (Chegada de O Arquiteto)
 *    - Despertar das armas de Dz (Espada de Grafite / Dragaozinho de Papel) e Acerola
 *    - Batalha contra O Fragmento (3 Fases) e retorno pós-combate no mesmo segundo
 *    - Ato II: Escolha de memória de Mv (Grimório) e Duelo contra o Reflexo Sombrio
 *    - Ato II: O Silêncio da Capela (Seminarista Alves vs. Demônio da Dúvida)
 *    - Ato III: A Primeira Incursão (Tropas de Santina) & Colapso do Sesc
 */

import {
  MultiverseAudioManager,
  TRACK_KEYS,
  AUDIO_EVENTS,
  AUDIO_REGISTRY_KEY,
} from './MultiverseAudioManager.js';

/**
 * Salas internas do Sesc conectadas estilo *Zelda: A Link to the Past*.
 * Cruzar portas entre salas que compartilham a mesma atmosfera NÃO corta a música.
 */
export const SESC_ROOMS = Object.freeze({
  PATIO: 'sesc_patio_central',
  PATIO_NORTE: 'sesc_norte_jardim',
  AREA_COBERTA: 'area_coberta',
  CANTINA: 'cantina',
  QUADRA: 'quadra_sesc',
  VESTIARIO: 'vestiario',
  CORREDORES_A: 'corredores_bloco_a',
  BIBLIOTECA: 'biblioteca',
  PISCINA: 'piscina_sesc',
  ATELIE: 'atelie_artes',
  HORTA: 'horta_sesc',
  SALA_101: 'sala_aula_1',
  SALA_102: 'sala_aula_2',
  TEATRO: 'teatro_sesc',
  CAPELA: 'capela_patio',
  TERRACO: 'terraco_sesc',
  DEPOSITO: 'deposito_materiais',
  LABORATORIO: 'lab_bloco_a',
  BLOCO_C: 'bloco_c_galeria',
  // Aliases curtos mantidos para compatibilidade
  SALA_DE_AULA: 'sala_aula_1',
});

/** Salas internas calmas do Sesc (tocam `ep1_sesc_interiores.wav` antes da invasão) */
const CALM_INTERIOR_MAPS = new Set([
  SESC_ROOMS.BIBLIOTECA,
  SESC_ROOMS.SALA_101,
  SESC_ROOMS.SALA_102,
  SESC_ROOMS.ATELIE,
  SESC_ROOMS.CORREDORES_A,
  SESC_ROOMS.LABORATORIO,
  SESC_ROOMS.TEATRO,
  SESC_ROOMS.BLOCO_C,
  SESC_ROOMS.VESTIARIO,
  SESC_ROOMS.DEPOSITO,
]);

/**
 * Resolve qual trilha da OST do Episódio 1 deve tocar para qualquer um dos 19 mapas
 * de `sescMaps.js`, levando em conta o estado narrativo atual (`flags`).
 *
 * @param {string} mapId
 * @param {object} [flags]
 * @returns {string} Chave de rota compatível com `AudioSystem.playMusic` / `MultiverseAudioManager`
 */
export function resolveSescMapTrack(mapId, flags = {}) {
  const isInvaded = Boolean(
    flags.skyTorn ||
      flags.cena6SkirmishDone ||
      flags.fragmentoDefeated ||
      flags.escadariaReunidaDone
  );

  // Capela do Sesc mantém atmosfera sacra própria antes de qualquer combate
  if (mapId === SESC_ROOMS.CAPELA) {
    return TRACK_KEYS.CAPELA_SAGRADA;
  }

  // Ato II — Sala de Aula com Mv (Tentação do Grimório)
  if ((mapId === SESC_ROOMS.SALA_101 || mapId === SESC_ROOMS.SALA_102) && flags.act2GrimorioActive) {
    return TRACK_KEYS.GRIMORIO_MV;
  }

  // Ato III — Colapso / Fuga ativa
  if (flags.act3IncursionActive) {
    return TRACK_KEYS.COLAPSO_FUGA;
  }

  // Após o céu se partir: exploração sombria/tensa pelo Sesc invadido
  if (isInvaded) {
    if (mapId === SESC_ROOMS.PATIO && !flags.fragmentoDefeated) {
      return TRACK_KEYS.MISTERIO;
    }
    return TRACK_KEYS.SESC_CORROMPIDO;
  }

  // Prólogo pacífico (Hub 5 Nós)
  if (mapId === SESC_ROOMS.QUADRA) {
    return TRACK_KEYS.QUADRA_MINIGAME;
  }
  if (CALM_INTERIOR_MAPS.has(mapId)) {
    return TRACK_KEYS.SESC_INTERIORES;
  }

  // Áreas externas e sociais (Praça Central, Pátio Norte, Jardim, Horta, Piscina, Cantina, Área Coberta, Terraço)
  return TRACK_KEYS.SESC_COTIDIANO;
}

/**
 * Carrega toda a trilha sonora oficial do Episódio 1 (2 `.ogg` de estúdio +
 * 9 faixas `.wav` 16-bit SNES) no estágio `preload()` do Phaser.
 *
 * Observação de caminho:
 * - Use `basePath = 'assets/audio'` se o `index.html` estiver na raiz do projeto.
 * - Use `basePath = '../assets/audio'` se a página rodar dentro de `src/index.html` (como na `BootScene`).
 *
 * @param {Phaser.Scene} scene
 * @param {string} [basePath='assets/audio']
 */
export function preloadEpisode1Audio(scene, basePath = 'assets/audio') {
  MultiverseAudioManager.preload(scene, basePath);
}

/**
 * Recupera o Singleton `MultiverseAudioManager` do `game.registry` (ou inicializa
 * na primeira cena) garantindo persistência contínua entre salas e cenas.
 *
 * @param {Phaser.Scene} scene
 * @param {object} [options]
 * @returns {MultiverseAudioManager}
 */
export function getEpisode1AudioManager(scene, options = {}) {
  const existing = scene.game.registry.get(AUDIO_REGISTRY_KEY);
  if (existing) {
    existing.attachScene(scene);
    return existing;
  }

  return MultiverseAudioManager.getInstance(scene, {
    baseVolume: 0.75,
    plazaLoopStart: 8.0, // Pula a introdução suave de Midday_at_the_Plaza.ogg nos loops
    ...options,
  });
}

/**
 * Controlador de gatilhos narrativos e de combate do Episódio 1.
 * Pode ser importado em `TitleScene`, `SescExploreScene`, `Cap1QuestController`,
 * `Cap2GrimorioScene` e `Cap3FeScene`.
 */
export const SescEpisode1AudioHooks = {
  // --------------------------------------------------------------------------
  // ABERTURA & TELA DE TÍTULO
  // --------------------------------------------------------------------------

  /**
   * Tela de Título & Abertura Cósmica de O Cronista apresentando os fios das
   * linhas do tempo. Toca o Marker 1 (`misterio_loop`: 0s–64s) em loop contínuo.
   */
  onTitleAndChroniclerOpening(scene) {
    const audio = getEpisode1AudioManager(scene);
    audio.tocarMusica(TRACK_KEYS.MISTERIO, 1200);
  },

  /**
   * Quando O Cronista intervém com narração/tutorial, ativa ducking (-40% em 250ms).
   */
  onChroniclerTutorial(scene, ativo = true) {
    scene.game.events.emit(AUDIO_EVENTS.CHRONICLER_TUTORIAL, {
      ativo,
      fator: 0.4,
    });
  },

  // --------------------------------------------------------------------------
  // PRÓLOGO: EXPLORAÇÃO LIVRE NO SESC
  // --------------------------------------------------------------------------

  /**
   * Prólogo (Pátio e Quadra do Sesc): Dz desenha no banco, Acerola erra chutes,
   * Jason Krueger faz piadas, Andrey lê o manual da torradeira e Seminarista Alves
   * puxa resenha antes de o céu rasgar.
   */
  onPrologueExploreSesc(scene, fadeMs = 1400) {
    const audio = getEpisode1AudioManager(scene);
    audio.tocarMusica(TRACK_KEYS.SESC_COTIDIANO, fadeMs);
  },

  /**
   * Transição de porta estilo *Zelda: A Link to the Past*
   * (Pátio -> Depósito -> Quadra -> Laboratório -> Capela -> Sala de Aula).
   * Como `MultiverseAudioManager` é Singleton no `game.registry`, apenas redefine
   * o tema se o ato narrativo da sala realmente exigir mudança de atmosfera.
   *
   * @param {Phaser.Scene} scene
   * @param {string} targetRoom - Valor de `SESC_ROOMS`
   * @param {object} [storyFlags] - Estado atual do Episódio 1
   */
  onCrossSescDoor(scene, targetRoom, storyFlags = {}) {
    const audio = getEpisode1AudioManager(scene);
    const trackKey = resolveSescMapTrack(targetRoom, storyFlags);
    audio.tocarMusica(trackKey, 850);
  },

  // --------------------------------------------------------------------------
  // O CÉU SE PARTE — CHEGADA DE O ARQUITETO
  // --------------------------------------------------------------------------

  /**
   * As nuvens sobre o Sesc ficam roxas e O Arquiteto emerge da fenda dimensional.
   * Crossfade brusco (350ms) cortando o clima alegre do pátio para tensão cósmica.
   */
  onArchitectArrivalSkyTears(scene) {
    const audio = getEpisode1AudioManager(scene);
    audio.tocarMusica(TRACK_KEYS.MISTERIO, 350);
  },

  // --------------------------------------------------------------------------
  // ATO I — DESPERTAR DAS ARMAS (DZ & ACEROLA) + BATALHA CONTRA O FRAGMENTO
  // --------------------------------------------------------------------------

  /**
   * Gatilho exato quando o caderno de Dz brilha, materializa a *Espada de Grafite*
   * e Acerola entra em posição de combate contra O Fragmento (3 Fases, culminando
   * na invocação do *Dragaozinho de Papel*).
   *
   * Emite `'combat:started'`: o Singleton salva `previousKey` + `previousSeek`
   * e dispara o Marker 2 (`batalha_epica_loop`, a partir de 65.0s) com crossfade rápido.
   */
  onDzAndAcerolaAwakenFragmentoBoss(scene) {
    getEpisode1AudioManager(scene);
    scene.game.events.emit(AUDIO_EVENTS.COMBAT_STARTED, {
      trackKey: TRACK_KEYS.BATALHA_EPICA,
      fadeMs: 450,
    });
  },

  /**
   * Encerramento do Ato I (Pós-Fragmento): o pátio acalma antes de Mv se isolar
   * na sala de aula. Emite `'combat:ended'`, restaurando suavemente a trilha
   * anterior do ponto exato salvo (ou retornando para `bgm_sesc_cotidiano`).
   */
  onFragmentoDefeatedCalmPatio(scene) {
    const audio = getEpisode1AudioManager(scene);

    // Se o combate começou diretamente após O Arquiteto (`bgm_misterio`),
    // garantimos que o pós-Fragmento retome o tema calmo do pátio (`bgm_sesc_cotidiano`)
    if (audio.previousKey !== TRACK_KEYS.SESC_COTIDIANO) {
      audio.previousKey = TRACK_KEYS.SESC_COTIDIANO;
      audio.previousSeek = 0;
    }

    scene.game.events.emit(AUDIO_EVENTS.COMBAT_ENDED, {
      fadeMs: 1600,
      fallbackTrack: TRACK_KEYS.SESC_COTIDIANO,
    });
  },

  // --------------------------------------------------------------------------
  // ATO II — A TENTAÇÃO DO GRIMÓRIO (MV) & ESCOLHA DE MEMÓRIA
  // --------------------------------------------------------------------------

  /**
   * Mv encontra o livro preto na Sala de Aula. Inicia o tema de suspense cósmico
   * (`bgm_misterio`) e aplica ducking automático (-40% em 250ms) enquanto o jogador
   * lê o diálogo e decide qual memória real sacrificar.
   */
  onMvGrimorioMemoryChoiceStart(scene) {
    const audio = getEpisode1AudioManager(scene);
    audio.tocarMusica(TRACK_KEYS.MISTERIO, 800);
    scene.game.events.emit(AUDIO_EVENTS.DIALOGUE_STARTED, {
      speaker: 'Grimório / Mv',
      fator: 0.4,
    });
  },

  /**
   * Fim da escolha de memória de Mv: remove ducking e entra no duelo interno
   * contra o *Reflexo Sombrio* (usando a *Pistola de Raios Laser*).
   */
  onMvShadowReflectionDuelStart(scene) {
    scene.game.events.emit(AUDIO_EVENTS.DIALOGUE_ENDED);
    scene.game.events.emit(AUDIO_EVENTS.COMBAT_STARTED, {
      trackKey: TRACK_KEYS.BATALHA_EPICA,
      fadeMs: 400,
    });
  },

  // --------------------------------------------------------------------------
  // ATO II — O SILÊNCIO DA CAPELA (SEMINARISTA ALVES)
  // --------------------------------------------------------------------------

  /**
   * Atmosfera tensa na Capela antes do surgimento do *Demônio da Dúvida*.
   */
  onAlvesChapelSilence(scene) {
    const audio = getEpisode1AudioManager(scene);
    audio.tocarMusica(TRACK_KEYS.MISTERIO, 1000);
  },

  /**
   * Seminarista Alves enfrenta o *Demônio da Dúvida* (ativando o *Golpe da Graça*).
   */
  onAlvesDoubtDemonCombatStart(scene) {
    scene.game.events.emit(AUDIO_EVENTS.COMBAT_STARTED, {
      trackKey: TRACK_KEYS.BATALHA_EPICA,
      fadeMs: 450,
    });
  },

  /**
   * Vitória em qualquer duelo interno do Ato II: retorna com crossfade suave
   * para a faixa e o segundo exato salvos antes da luta.
   */
  onDuelEnded(scene, fadeMs = 1200) {
    scene.game.events.emit(AUDIO_EVENTS.COMBAT_ENDED, { fadeMs });
  },

  // --------------------------------------------------------------------------
  // ATO III — A PRIMEIRA INCURSÃO & COLAPSO DO SESC
  // --------------------------------------------------------------------------

  /**
   * Tropas de Santina invadem o Pátio Central e o Sesc começa a desmoronar
   * durante a fuga final pela fenda.
   */
  onAct3SantinaIncursionAndCollapse(scene) {
    const audio = getEpisode1AudioManager(scene);
    audio.tocarMusica(TRACK_KEYS.BATALHA_EPICA, 500);
  },

  // --------------------------------------------------------------------------
  // DIÁLOGOS COTIDIANOS & PAUSA (DUCKING AUTOMÁTICO -40% / 250ms)
  // --------------------------------------------------------------------------

  onDialogueStart(scene, speaker = '') {
    scene.game.events.emit(AUDIO_EVENTS.DIALOGUE_STARTED, {
      speaker,
      fator: 0.4,
    });
  },

  onDialogueEnd(scene) {
    scene.game.events.emit(AUDIO_EVENTS.DIALOGUE_ENDED);
  },

  onPauseToggle(scene, paused) {
    scene.game.events.emit(
      paused ? AUDIO_EVENTS.GAME_PAUSED : AUDIO_EVENTS.GAME_RESUMED,
      { fator: 0.4 }
    );
  },
};

// ============================================================================
// EXEMPLO PRÁTICO COMPLETO DE CENA PHASER 3 (BOOT + EPISÓDIO 1)
// ============================================================================

/**
 * Exemplo pronto de cena demonstrando o `preload()` dos dois `.ogg`, o registro
 * do Singleton no `game.registry` e o fluxo completo dos gatilhos do Episódio 1.
 */
export class SescEpisode1AudioSceneExample extends Phaser.Scene {
  constructor() {
    super({ key: 'SescEpisode1AudioSceneExample' });
  }

  preload() {
    // Carrega assets/audio/Midday_at_the_Plaza.ogg e assets/audio/Beneath_a_Dying_Star.ogg
    preloadEpisode1Audio(this, 'assets/audio');
  }

  create() {
    // 1. Inicializa/recupera o Singleton persistente em `this.game.registry.get('audioManager')`
    const audioManager = getEpisode1AudioManager(this, {
      baseVolume: 0.75,
      plazaLoopStart: 8.0,
    });

    // Também acessível de qualquer cena/sistema via:
    // const audio = this.game.registry.get('audioManager');

    // 2. Prólogo: Exploração livre no Pátio do Sesc (`Midday_at_the_Plaza.ogg`)
    SescEpisode1AudioHooks.onPrologueExploreSesc(this);

    // 3. Exemplo: Resenha do Seminarista Alves (ativa ducking -40% em 250ms)
    this.events.on('npc:alves:resenha:start', () => {
      SescEpisode1AudioHooks.onDialogueStart(this, 'Seminarista Alves');
    });
    this.events.on('npc:alves:resenha:end', () => {
      SescEpisode1AudioHooks.onDialogueEnd(this);
    });

    // 4. Exemplo: Jogador cruza porta Pátio -> Quadra (música continua sem corte!)
    this.events.on('door:entered', ({ targetRoom, flags }) => {
      SescEpisode1AudioHooks.onCrossSescDoor(this, targetRoom, flags);
    });

    // 5. Exemplo: O Céu se Parte — Chegada de O Arquiteto (crossfade brusco 350ms -> Marker 1)
    this.events.on('cutscene:arquiteto:arrival', () => {
      SescEpisode1AudioHooks.onArchitectArrivalSkyTears(this);
    });

    // 6. Exemplo: Caderno de Dz brilha (Espada de Grafite + Acerola) -> O Fragmento (Marker 2: 65s)
    this.events.on('boss:fragmento:start', () => {
      SescEpisode1AudioHooks.onDzAndAcerolaAwakenFragmentoBoss(this);
    });

    // 7. Exemplo: Derrota de O Fragmento -> retorna suavemente para o Pátio calmo
    this.events.on('boss:fragmento:defeated', () => {
      SescEpisode1AudioHooks.onFragmentoDefeatedCalmPatio(this);
    });

    // 8. Exemplo: Ato II — Escolha de memória de Mv (Marker 1 + ducking -40%)
    this.events.on('act2:mv:grimorio:choice', () => {
      SescEpisode1AudioHooks.onMvGrimorioMemoryChoiceStart(this);
    });
    this.events.on('act2:mv:reflexo:duel', () => {
      SescEpisode1AudioHooks.onMvShadowReflectionDuelStart(this);
    });

    // 9. Exemplo: Pausa com ESC (ducking automático -40% em 250ms)
    this.isPaused = false;
    this.input.keyboard?.on('keydown-ESC', () => {
      this.isPaused = !this.isPaused;
      SescEpisode1AudioHooks.onPauseToggle(this, this.isPaused);
    });

    // Atalho opcional de mudo [M]
    this.input.keyboard?.on('keydown-M', () => {
      audioManager.toggleMute();
    });
  }
}

export default SescEpisode1AudioHooks;
