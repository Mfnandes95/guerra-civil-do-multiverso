/**
 * AudioSystem: Gerenciador de áudio chiptune 16-bit (SFX + música procedural SNES).
 * Suporta temas dinâmicos para Título, Prólogo calmo, Sesc corrompido, Combate e Chefe,
 * respeitando a tecla M de mudo e políticas de autoplay do navegador.
 */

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

  playMusic(scene, themeKey) {
    if (this.currentTheme === themeKey && this.bgmTimer) return;
    this.stopMusic();
    if (!themeKey || !THEMES[themeKey]) return;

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

  stopMusic() {
    this.currentTheme = null;
    if (this.bgmTimer) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  toggleMute(scene) {
    this.muted = !this.muted;
    if (scene?.sound) {
      scene.sound.mute = this.muted;
    }
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }
}

export const AudioSystem = new AudioSystemClass();
