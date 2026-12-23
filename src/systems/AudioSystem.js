/**
 * AudioSystem: Gerenciador de áudio 16-bit (SFX `.wav` + Trilha Sonora Dinâmica `.ogg`
 * via `MultiverseAudioManager`, com fallback chiptune procedural caso os `.ogg` não estejam no cache).
 * Suporta temas dinâmicos para Título, Prólogo calmo, Sesc corrompido, Combate e Chefe,
 * respeitando a tecla M de mudo, crossfade, ducking e políticas de autoplay do navegador.
 */

import {
  MultiverseAudioManager,
  TRACK_CATALOG,
  TRACK_KEYS,
  AUDIO_EVENTS,
  AUDIO_REGISTRY_KEY,
} from './MultiverseAudioManager.js';

/** Mapeamento completo dos temas do jogo para a OST Híbrida (2 `.ogg` + 9 `.wav` 16-bit SNES) */
const OGG_THEME_ROUTES = Object.freeze({
  // Temas legados e atalhos semânticos
  title: { trackKey: TRACK_KEYS.MISTERIO, fadeMs: 1100, isCombat: false },
  mystery: { trackKey: TRACK_KEYS.MISTERIO, fadeMs: 850, isCombat: false },
  architect: { trackKey: TRACK_KEYS.MISTERIO, fadeMs: 350, isCombat: false },
  calm: { trackKey: TRACK_KEYS.SESC_COTIDIANO, fadeMs: 1200, isCombat: false },
  interiors: { trackKey: TRACK_KEYS.SESC_INTERIORES, fadeMs: 1000, isCombat: false },
  quadra: { trackKey: TRACK_KEYS.QUADRA_MINIGAME, fadeMs: 700, isCombat: false },
  minigame: { trackKey: TRACK_KEYS.QUADRA_MINIGAME, fadeMs: 550, isCombat: false },
  chapel: { trackKey: TRACK_KEYS.CAPELA_SAGRADA, fadeMs: 1100, isCombat: false },
  corrupted: { trackKey: TRACK_KEYS.SESC_CORROMPIDO, fadeMs: 750, isCombat: false },
  cap2_dark: { trackKey: TRACK_KEYS.GRIMORIO_MV, fadeMs: 950, isCombat: false },
  battle: { trackKey: TRACK_KEYS.COMBATE_ESCARAMUCA, fadeMs: 450, isCombat: true },
  boss: { trackKey: TRACK_KEYS.BATALHA_EPICA, fadeMs: 450, isCombat: true },
  cap2_boss: { trackKey: TRACK_KEYS.DUELO_INTERNO, fadeMs: 450, isCombat: true },
  duel: { trackKey: TRACK_KEYS.DUELO_INTERNO, fadeMs: 450, isCombat: true },
  escape: { trackKey: TRACK_KEYS.COLAPSO_FUGA, fadeMs: 400, isCombat: true },
  epilogue: { trackKey: TRACK_KEYS.VITORIA_EPILOGO, fadeMs: 1400, isCombat: false },

  // Episódio 2 — Acrelândia: Cinzas e Estática
  ep2_cinzas: { trackKey: TRACK_KEYS.EP2_PRACA_CINZAS, fadeMs: 1200, isCombat: false },
  ep2_luto: { trackKey: TRACK_KEYS.EP2_LUTO_SOBREVIVENTES, fadeMs: 1300, isCombat: false },
  ep2_mercado: { trackKey: TRACK_KEYS.EP2_MERCADO_RESISTENCIA, fadeMs: 900, isCombat: false },
  ep2_escola: { trackKey: TRACK_KEYS.EP2_ESCOLA_ECOS, fadeMs: 1200, isCombat: false },
  ep2_pacto: { trackKey: TRACK_KEYS.EP2_PACTO_MV, fadeMs: 850, isCombat: false },
  ep2_bots: { trackKey: TRACK_KEYS.EP2_COMBATE_BOTS, fadeMs: 450, isCombat: true },
  ep2_sabotagem: { trackKey: TRACK_KEYS.EP2_SABOTAGEM_URGENCIA, fadeMs: 400, isCombat: true },
  ep2_templo: { trackKey: TRACK_KEYS.EP2_TEMPLO_FORJA, fadeMs: 950, isCombat: false },
  ep2_boss_forja: { trackKey: TRACK_KEYS.EP2_BOSS_MEDEIROS_FORJA, fadeMs: 450, isCombat: true },
  ep2_sacrificio: { trackKey: TRACK_KEYS.EP2_SACRIFICIO_ESTRADA, fadeMs: 1400, isCombat: false },

  // Episódio 3 — A Frota do Arquiteto (v2.7 — Renascimento)
  ep3_fronteira: { trackKey: TRACK_KEYS.EP3_FRONTEIRA_FROTA, fadeMs: 1100, isCombat: false },
  ep3_bombardeio: { trackKey: TRACK_KEYS.EP3_BOMBARDEIO_ORBITAL, fadeMs: 420, isCombat: true },
  ep3_porto_forja: { trackKey: TRACK_KEYS.EP3_PORTO_FORJA_LIPE, fadeMs: 950, isCombat: false },
  ep3_traicao: { trackKey: TRACK_KEYS.EP3_TRAICAO_CONFISSAO, fadeMs: 1200, isCombat: false },
  ep3_duelo_mv: { trackKey: TRACK_KEYS.EP3_DUELO_ACEROLA_MV, fadeMs: 420, isCombat: true },
  ep3_renascimento: { trackKey: TRACK_KEYS.EP3_RENASCIMENTO_JASON, fadeMs: 1100, isCombat: false },
  ep3_ponte: { trackKey: TRACK_KEYS.EP3_PONTE_CANION, fadeMs: 450, isCombat: true },
  ep3_canion: { trackKey: TRACK_KEYS.EP3_CANION_TEIAS, fadeMs: 1300, isCombat: false },
  ep3c_fogueira: { trackKey: TRACK_KEYS.EP3C_FENDA_FOGUEIRA, fadeMs: 1200, isCombat: false },
  ep3c_pilares: { trackKey: TRACK_KEYS.EP3C_PILARES_MEDO, fadeMs: 650, isCombat: false },
  ep3c_boss_mv: { trackKey: TRACK_KEYS.EP3C_BOSS_MV_CANION, fadeMs: 420, isCombat: true },
  ep4_palacio_trono: { trackKey: TRACK_KEYS.EP4_PALACIO_TRONO, fadeMs: 1200, isCombat: false },
  ep5_ipe_amarelo: { trackKey: TRACK_KEYS.EP5_IPE_AMARELO_CLIMAX, fadeMs: 1300, isCombat: false },

  // Episódio 4 — A Guerra Civil em Santina (v2.0)
  ep4_santina: { trackKey: TRACK_KEYS.EP4_SANTINA_GUERRA, fadeMs: 1100, isCombat: false },
  ep4_catacumbas: { trackKey: TRACK_KEYS.EP4_CATACUMBAS_EXECUCAO, fadeMs: 1200, isCombat: false },
  ep4_coalizao: { trackKey: TRACK_KEYS.EP4_BATALHA_COALIZAO, fadeMs: 420, isCombat: true },
  ep4_boss_mv: { trackKey: TRACK_KEYS.EP4_BOSS_MV_USURPADOR, fadeMs: 420, isCombat: true },
  ep4_boss_arquiteto: { trackKey: TRACK_KEYS.EP4_BOSS_ARQUITETO_TRONO, fadeMs: 450, isCombat: true },

  // Episódio 5 — O Último Dia do Multiverso: O Grande Final (v3.0)
  ep5_sesc_espaco: { trackKey: TRACK_KEYS.EP5_SESC_CONVERGENTE, fadeMs: 1300, isCombat: false },
  ep5_sentinelas: { trackKey: TRACK_KEYS.EP5_SENTINELAS_OMEGA, fadeMs: 420, isCombat: true },
  ep5_boss_arquiteto: { trackKey: TRACK_KEYS.EP5_BOSS_ARQUITETO_SUPREMO, fadeMs: 450, isCombat: true },
  ep5_boss_mv_admin: { trackKey: TRACK_KEYS.EP5_BOSS_MV_ADMIN_SUPREMO, fadeMs: 450, isCombat: true },
  ep5_duelo_dz_mv: { trackKey: TRACK_KEYS.EP5_DUELO_FINAL_DZ_MV, fadeMs: 500, isCombat: true },
  ep5_grand_finale: { trackKey: TRACK_KEYS.EP5_GRAND_FINALE_EPILOGO, fadeMs: 1500, isCombat: false },

  // Chaves canônicas diretas do `MultiverseAudioManager`
  [TRACK_KEYS.SESC_COTIDIANO]: { trackKey: TRACK_KEYS.SESC_COTIDIANO, fadeMs: 1200, isCombat: false },
  [TRACK_KEYS.MISTERIO]: { trackKey: TRACK_KEYS.MISTERIO, fadeMs: 900, isCombat: false },
  [TRACK_KEYS.BATALHA_EPICA]: { trackKey: TRACK_KEYS.BATALHA_EPICA, fadeMs: 500, isCombat: true },
  [TRACK_KEYS.SESC_INTERIORES]: { trackKey: TRACK_KEYS.SESC_INTERIORES, fadeMs: 1000, isCombat: false },
  [TRACK_KEYS.QUADRA_MINIGAME]: { trackKey: TRACK_KEYS.QUADRA_MINIGAME, fadeMs: 700, isCombat: false },
  [TRACK_KEYS.CAPELA_SAGRADA]: { trackKey: TRACK_KEYS.CAPELA_SAGRADA, fadeMs: 1100, isCombat: false },
  [TRACK_KEYS.SESC_CORROMPIDO]: { trackKey: TRACK_KEYS.SESC_CORROMPIDO, fadeMs: 750, isCombat: false },
  [TRACK_KEYS.COMBATE_ESCARAMUCA]: { trackKey: TRACK_KEYS.COMBATE_ESCARAMUCA, fadeMs: 450, isCombat: true },
  [TRACK_KEYS.GRIMORIO_MV]: { trackKey: TRACK_KEYS.GRIMORIO_MV, fadeMs: 950, isCombat: false },
  [TRACK_KEYS.DUELO_INTERNO]: { trackKey: TRACK_KEYS.DUELO_INTERNO, fadeMs: 450, isCombat: true },
  [TRACK_KEYS.COLAPSO_FUGA]: { trackKey: TRACK_KEYS.COLAPSO_FUGA, fadeMs: 400, isCombat: true },
  [TRACK_KEYS.VITORIA_EPILOGO]: { trackKey: TRACK_KEYS.VITORIA_EPILOGO, fadeMs: 1400, isCombat: false },
  [TRACK_KEYS.EP2_PRACA_CINZAS]: { trackKey: TRACK_KEYS.EP2_PRACA_CINZAS, fadeMs: 1200, isCombat: false },
  [TRACK_KEYS.EP2_LUTO_SOBREVIVENTES]: { trackKey: TRACK_KEYS.EP2_LUTO_SOBREVIVENTES, fadeMs: 1300, isCombat: false },
  [TRACK_KEYS.EP2_MERCADO_RESISTENCIA]: { trackKey: TRACK_KEYS.EP2_MERCADO_RESISTENCIA, fadeMs: 900, isCombat: false },
  [TRACK_KEYS.EP2_ESCOLA_ECOS]: { trackKey: TRACK_KEYS.EP2_ESCOLA_ECOS, fadeMs: 1200, isCombat: false },
  [TRACK_KEYS.EP2_PACTO_MV]: { trackKey: TRACK_KEYS.EP2_PACTO_MV, fadeMs: 850, isCombat: false },
  [TRACK_KEYS.EP2_COMBATE_BOTS]: { trackKey: TRACK_KEYS.EP2_COMBATE_BOTS, fadeMs: 450, isCombat: true },
  [TRACK_KEYS.EP2_SABOTAGEM_URGENCIA]: { trackKey: TRACK_KEYS.EP2_SABOTAGEM_URGENCIA, fadeMs: 400, isCombat: true },
  [TRACK_KEYS.EP2_TEMPLO_FORJA]: { trackKey: TRACK_KEYS.EP2_TEMPLO_FORJA, fadeMs: 950, isCombat: false },
  [TRACK_KEYS.EP2_BOSS_MEDEIROS_FORJA]: { trackKey: TRACK_KEYS.EP2_BOSS_MEDEIROS_FORJA, fadeMs: 450, isCombat: true },
  [TRACK_KEYS.EP2_SACRIFICIO_ESTRADA]: { trackKey: TRACK_KEYS.EP2_SACRIFICIO_ESTRADA, fadeMs: 1400, isCombat: false },
  [TRACK_KEYS.EP3_FRONTEIRA_FROTA]: { trackKey: TRACK_KEYS.EP3_FRONTEIRA_FROTA, fadeMs: 1100, isCombat: false },
  [TRACK_KEYS.EP3_BOMBARDEIO_ORBITAL]: { trackKey: TRACK_KEYS.EP3_BOMBARDEIO_ORBITAL, fadeMs: 420, isCombat: true },
  [TRACK_KEYS.EP3_PORTO_FORJA_LIPE]: { trackKey: TRACK_KEYS.EP3_PORTO_FORJA_LIPE, fadeMs: 950, isCombat: false },
  [TRACK_KEYS.EP3_TRAICAO_CONFISSAO]: { trackKey: TRACK_KEYS.EP3_TRAICAO_CONFISSAO, fadeMs: 1200, isCombat: false },
  [TRACK_KEYS.EP3_DUELO_ACEROLA_MV]: { trackKey: TRACK_KEYS.EP3_DUELO_ACEROLA_MV, fadeMs: 420, isCombat: true },
  [TRACK_KEYS.EP3_RENASCIMENTO_JASON]: { trackKey: TRACK_KEYS.EP3_RENASCIMENTO_JASON, fadeMs: 1100, isCombat: false },
  [TRACK_KEYS.EP3_PONTE_CANION]: { trackKey: TRACK_KEYS.EP3_PONTE_CANION, fadeMs: 450, isCombat: true },
  [TRACK_KEYS.EP3_CANION_TEIAS]: { trackKey: TRACK_KEYS.EP3_CANION_TEIAS, fadeMs: 1300, isCombat: false },
  [TRACK_KEYS.EP4_SANTINA_GUERRA]: { trackKey: TRACK_KEYS.EP4_SANTINA_GUERRA, fadeMs: 1100, isCombat: false },
  [TRACK_KEYS.EP4_CATACUMBAS_EXECUCAO]: { trackKey: TRACK_KEYS.EP4_CATACUMBAS_EXECUCAO, fadeMs: 1200, isCombat: false },
  [TRACK_KEYS.EP4_BATALHA_COALIZAO]: { trackKey: TRACK_KEYS.EP4_BATALHA_COALIZAO, fadeMs: 420, isCombat: true },
  [TRACK_KEYS.EP4_BOSS_MV_USURPADOR]: { trackKey: TRACK_KEYS.EP4_BOSS_MV_USURPADOR, fadeMs: 420, isCombat: true },
  [TRACK_KEYS.EP4_BOSS_ARQUITETO_TRONO]: { trackKey: TRACK_KEYS.EP4_BOSS_ARQUITETO_TRONO, fadeMs: 450, isCombat: true },
  [TRACK_KEYS.EP5_SESC_CONVERGENTE]: { trackKey: TRACK_KEYS.EP5_SESC_CONVERGENTE, fadeMs: 1300, isCombat: false },
  [TRACK_KEYS.EP5_SENTINELAS_OMEGA]: { trackKey: TRACK_KEYS.EP5_SENTINELAS_OMEGA, fadeMs: 420, isCombat: true },
  [TRACK_KEYS.EP5_BOSS_ARQUITETO_SUPREMO]: { trackKey: TRACK_KEYS.EP5_BOSS_ARQUITETO_SUPREMO, fadeMs: 450, isCombat: true },
  [TRACK_KEYS.EP5_BOSS_MV_ADMIN_SUPREMO]: { trackKey: TRACK_KEYS.EP5_BOSS_MV_ADMIN_SUPREMO, fadeMs: 450, isCombat: true },
  [TRACK_KEYS.EP5_DUELO_FINAL_DZ_MV]: { trackKey: TRACK_KEYS.EP5_DUELO_FINAL_DZ_MV, fadeMs: 500, isCombat: true },
  [TRACK_KEYS.EP5_GRAND_FINALE_EPILOGO]: { trackKey: TRACK_KEYS.EP5_GRAND_FINALE_EPILOGO, fadeMs: 1500, isCombat: false },
  [TRACK_KEYS.EP3C_FENDA_FOGUEIRA]: { trackKey: TRACK_KEYS.EP3C_FENDA_FOGUEIRA, fadeMs: 1200, isCombat: false },
  [TRACK_KEYS.EP3C_PILARES_MEDO]: { trackKey: TRACK_KEYS.EP3C_PILARES_MEDO, fadeMs: 650, isCombat: false },
  [TRACK_KEYS.EP3C_BOSS_MV_CANION]: { trackKey: TRACK_KEYS.EP3C_BOSS_MV_CANION, fadeMs: 420, isCombat: true },
  [TRACK_KEYS.EP4_PALACIO_TRONO]: { trackKey: TRACK_KEYS.EP4_PALACIO_TRONO, fadeMs: 1200, isCombat: false },
  [TRACK_KEYS.EP5_IPE_AMARELO_CLIMAX]: { trackKey: TRACK_KEYS.EP5_IPE_AMARELO_CLIMAX, fadeMs: 1300, isCombat: false },
});

const THEMES = {
  title: {
    tempoMs: 240,
    wave: 'triangle',
    notes: [261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 329.63, 293.66],
  },
  calm: {
    tempoMs: 320,
    wave: 'triangle',
    notes: [329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63, 293.66],
  },
  corrupted: {
    tempoMs: 260,
    wave: 'square',
    notes: [220.0, 233.08, 261.63, 207.65, 196.0, 220.0, 174.61, 196.0],
  },
  battle: {
    tempoMs: 170,
    wave: 'square',
    notes: [329.63, 329.63, 392.0, 440.0, 392.0, 493.88, 523.25, 440.0],
  },
  boss: {
    tempoMs: 145,
    wave: 'square',
    notes: [220.0, 261.63, 329.63, 311.13, 293.66, 261.63, 233.08, 220.0],
  },
  cap2_dark: {
    tempoMs: 280,
    wave: 'triangle',
    notes: [196.0, 233.08, 220.0, 174.61, 185.0, 220.0, 196.0, 146.83],
  },
  cap2_boss: {
    tempoMs: 135,
    wave: 'square',
    notes: [146.83, 174.61, 220.0, 207.65, 196.0, 185.0, 174.61, 146.83],
  },
};

class AudioSystemClass {
  constructor() {
    this.muted = false;
    this.currentTheme = null;
    this.bgmTimer = null;
    this.noteIdx = 0;
    this._lastGame = null;
  }

  _hasTrackAsset(scene, trackKey) {
    const cache = scene?.game?.cache?.audio || scene?.cache?.audio;
    const spec = TRACK_CATALOG[trackKey];
    if (!cache || !spec) return false;
    return cache.exists(spec.assetKey);
  }

  initGlobalMuteShortcut(scene) {
    if (!scene?.input?.keyboard) return;
    const onToggleMute = () => {
      this.toggleMute(scene);
    };
    scene.input.keyboard.on('keydown-M', onToggleMute);
    scene.events.once('shutdown', () => {
      scene.input?.keyboard?.off('keydown-M', onToggleMute);
    });
  }

  playSfx(scene, key, volume = 0.6) {
    if (this.muted || !scene?.sound) return;
    if (scene.cache?.audio?.exists(key)) {
      scene.sound.play(key, { volume });
    }
  }

  playCursor(scene) { this.playSfx(scene, 'sfx_cursor', 0.45); }
  playConfirm(scene) { this.playSfx(scene, 'sfx_confirm', 0.55); }
  playCancel(scene) { this.playSfx(scene, 'sfx_cancel', 0.5); }
  playSave(scene) { this.playSfx(scene, 'sfx_save', 0.65); }
  playSlash(scene) { this.playSfx(scene, 'sfx_slash', 0.52); }
  playHeavy(scene) { this.playSfx(scene, 'sfx_heavy', 0.62); }
  playDodge(scene) { this.playSfx(scene, 'sfx_dodge', 0.48); }
  playHit(scene) { this.playSfx(scene, 'sfx_hit', 0.58); }
  playDoor(scene) { this.playSfx(scene, 'sfx_door', 0.58); }
  playTalk(scene) { this.playSfx(scene, 'sfx_talk', 0.25); }
  playPotion(scene) { this.playSfx(scene, 'sfx_potion', 0.58); }
  playUltimate(scene) { this.playSfx(scene, 'sfx_ultimate', 0.68); }
  playPage(scene) { this.playSfx(scene, 'sfx_page', 0.62); }
  playParry(scene) { this.playSfx(scene, 'sfx_parry', 0.68); }
  playExplosion(scene) { this.playSfx(scene, 'sfx_explosion', 0.68); }
  playWhistle(scene) { this.playSfx(scene, 'sfx_whistle', 0.60); }
  playDice(scene) { this.playSfx(scene, 'sfx_dice', 0.55); }
  playDragon(scene) { this.playSfx(scene, 'sfx_dragon', 0.72); }
  playShadowSlash(scene) { this.playSfx(scene, 'sfx_shadow_slash', 0.54); }
  playPact(scene) { this.playSfx(scene, 'sfx_pact', 0.68); }
  playBlink(scene) { this.playSfx(scene, 'sfx_blink', 0.56); }
  playIllusion(scene) { this.playSfx(scene, 'sfx_illusion', 0.56); }
  playDrain(scene) { this.playSfx(scene, 'sfx_drain', 0.62); }
  playMirrorBreak(scene) { this.playSfx(scene, 'sfx_mirror_break', 0.72); }
  playChains(scene) { this.playSfx(scene, 'sfx_chains', 0.72); }
  playAcid(scene) { this.playSfx(scene, 'sfx_acid', 0.48); }

  playMusic(scene, themeKey, customFadeMs) {
    if (!themeKey) return;
    if (scene?.game) this._lastGame = scene.game;

    // Prioriza a trilha sonora dinâmica (`.ogg` de estúdio + `.wav` 16-bit SNES).
    // Mesmo que o arquivo ainda esteja sendo decodificado via `preloadBackground`,
    // delega ao `MultiverseAudioManager`, que agenda e inicia automaticamente no `filecomplete`!
    const route = OGG_THEME_ROUTES[themeKey];
    const canStreamViaLoader = Boolean(scene?.load && typeof scene.load.audio === 'function');
    if (route && scene?.game && (this._hasTrackAsset(scene, route.trackKey) || canStreamViaLoader)) {
      this._stopChiptuneLoop();
      this.currentTheme = themeKey;

      const audio = MultiverseAudioManager.getInstance(scene);
      const fadeMs = typeof customFadeMs === 'number' ? customFadeMs : route.fadeMs;

      if (route.isCombat) {
        if (!audio.inCombat) {
          scene.game.events.emit(AUDIO_EVENTS.COMBAT_STARTED, {
            trackKey: route.trackKey,
            fadeMs,
          });
        } else {
          audio.tocarMusica(route.trackKey, fadeMs);
        }
        return;
      }

      // Ao sair de combate para uma faixa de exploração/tensão, restaura `previousSeek`
      if (audio.inCombat) {
        if (audio.previousKey !== route.trackKey) {
          audio.previousKey = route.trackKey;
          audio.previousSeek = 0;
        }
        scene.game.events.emit(AUDIO_EVENTS.COMBAT_ENDED, {
          fadeMs,
          fallbackTrack: route.trackKey,
        });
        return;
      }

      audio.tocarMusica(route.trackKey, fadeMs);
      return;
    }

    // Fallback chiptune procedural caso os `.ogg` não estejam disponíveis no cache
    if (this.currentTheme === themeKey && this.bgmTimer) return;
    this._stopChiptuneLoop();
    if (!THEMES[themeKey]) return;

    this.currentTheme = themeKey;
    this.noteIdx = 0;
    const cfg = THEMES[themeKey];

    this.bgmTimer = window.setInterval(() => {
      if (this.muted || document.hidden || !scene?.sound?.context) return;
      const ctx = scene.sound.context;
      if (ctx.state !== 'running') return;

      try {
        const freq = cfg.notes[this.noteIdx % cfg.notes.length];
        this.noteIdx += 1;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = cfg.wave;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.035, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (cfg.tempoMs / 1000) * 0.85);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + (cfg.tempoMs / 1000) * 0.9);
      } catch (_err) {
        // Ignora erro caso Web Audio não tenha sido desbloqueado ainda
      }
    }, cfg.tempoMs);
  }

  _stopChiptuneLoop() {
    if (this.bgmTimer) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  stopMusic(sceneOrFadeMs, fadeMs = 400) {
    this.currentTheme = null;
    this._stopChiptuneLoop();

    const scene = typeof sceneOrFadeMs === 'object' ? sceneOrFadeMs : null;
    const actualFade = typeof sceneOrFadeMs === 'number' ? sceneOrFadeMs : fadeMs;
    const game = scene?.game || this._lastGame;
    const audio = game?.registry?.get(AUDIO_REGISTRY_KEY);
    if (audio && typeof audio.pararMusica === 'function') {
      audio.pararMusica(actualFade);
    }
  }

  setMusicRate(scene, rate = 1.0) {
    const game = scene?.game || this._lastGame;
    const audio = game?.registry?.get(AUDIO_REGISTRY_KEY);
    if (audio && typeof audio.setPlaybackRate === 'function') {
      audio.setPlaybackRate(rate);
    }
  }

  toggleMute(scene) {
    this.muted = !this.muted;
    if (scene?.sound) {
      scene.sound.mute = this.muted;
    } else if (this._lastGame?.sound) {
      this._lastGame.sound.mute = this.muted;
    }
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }
}

export const AudioSystem = new AudioSystemClass();
