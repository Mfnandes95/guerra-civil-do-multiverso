/**
 * CameraEffectsController: Camada dedicada de câmera pixel-perfect e impacto visual
 * combinando a nitidez top-down de "A Link to the Past" (SNES/GBA) com o feedback
 * visceral e responsivo de combate de "Hotline Miami".
 *
 * Recursos:
 *  - Seguimento suave com amortecimento (lerp), limites de mapa (setBounds) e
 *    centralização automática de mapas menores que o viewport.
 *  - Arredondamento estrito de pixels (roundPixels + snap no postupdate) para
 *    eliminar subpixel shimmer e tile bleeding durante o movimento da câmera.
 *  - Utilitários prontos para combate: screen shake curto, micro-punch direcional,
 *    flash de tela/sprite e hitstop leve (que pausa apenas física sem congelar
 *    timers de diálogo/cutscene nem quebrar async/await).
 */

import { GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { CAMERA_EVENTS, IMPACT_TYPES, normalizeCharacterId } from './MultiverseCameraController.js';

const IMPACT_PRESETS = Object.freeze({
  light: {
    shakeMs: 55,
    shakeIntensity: 0.0038,
    hitstopMs: 26,
    punchPx: 1.5,
    flash: null,
  },
  heavy: {
    shakeMs: 105,
    shakeIntensity: 0.0085,
    hitstopMs: 46,
    punchPx: 3.0,
    flash: { ms: 65, r: 255, g: 245, b: 220 },
  },
  crit: {
    shakeMs: 120,
    shakeIntensity: 0.0105,
    hitstopMs: 56,
    punchPx: 3.5,
    flash: { ms: 85, r: 255, g: 225, b: 96 },
  },
  parry: {
    shakeMs: 130,
    shakeIntensity: 0.0115,
    hitstopMs: 64,
    punchPx: 2.5,
    flash: { ms: 110, r: 92, g: 225, b: 230 },
  },
  hurt: {
    shakeMs: 115,
    shakeIntensity: 0.009,
    hitstopMs: 36,
    punchPx: 2.5,
    flash: { ms: 90, r: 255, g: 72, b: 90 },
  },
  ultimate: {
    shakeMs: 240,
    shakeIntensity: 0.015,
    hitstopMs: 74,
    punchPx: 4.5,
    flash: { ms: 180, r: 255, g: 235, b: 140 },
  },
});

export class CameraEffectsController {
  /**
   * @param {Phaser.Scene} scene
   * @param {object} [opts]
   */
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.camera = scene.cameras.main;
    this.lerpX = opts.lerpX ?? 0.14;
    this.lerpY = opts.lerpY ?? 0.14;
    this.lookAheadPx = opts.lookAheadPx ?? 0;

    this._followTarget = null;
    this._baseOffsetX = 0;
    this._baseOffsetY = 0;
    this._punchOffsetX = 0;
    this._punchOffsetY = 0;
    this._punchTween = null;

    this._hitstopTimerId = null;
    this._hitstopActive = false;
    this._lastHitstopEndAt = -Infinity;
    this._boundPostUpdate = this._onPostUpdate.bind(this);

    this.camera.setRoundPixels(true);
    this.scene.events.on('postupdate', this._boundPostUpdate);
    this.scene.events.once('shutdown', () => this.destroy());
    this.scene.events.once('destroy', () => this.destroy());
  }

  /**
   * Garante ou retorna a instância do CameraEffectsController anexada à cena.
   *
   * @param {Phaser.Scene} scene
   * @param {object} [opts]
   * @returns {CameraEffectsController}
   */
  static attach(scene, opts = {}) {
    if (scene.cameraFX && !scene.cameraFX._destroyed) {
      return scene.cameraFX;
    }
    const ctrl = new CameraEffectsController(scene, opts);
    scene.cameraFX = ctrl;
    return ctrl;
  }

  /**
   * Define os limites do mapa na câmera, centralizando mapas menores que o viewport.
   *
   * @param {number} worldW
   * @param {number} worldH
   */
  setWorldBounds(worldW, worldH) {
    const cam = this.camera;
    if (!cam) return;
    const vw = cam.width || GAME_WIDTH;
    const vh = cam.height || GAME_HEIGHT;
    const bx = Math.min(0, Math.floor((worldW - vw) / 2));
    const by = Math.min(0, Math.floor((worldH - vh) / 2));
    cam.setBounds(bx, by, Math.max(worldW, vw), Math.max(worldH, vh));
    cam.setRoundPixels(true);
  }

  /**
   * Configura seguimento suave com amortecimento (lerp) e limites presos ao mapa.
   *
   * @param {Phaser.GameObjects.GameObject} target
   * @param {number} [worldW]
   * @param {number} [worldH]
   * @param {object} [opts]
   */
  follow(target, worldW, worldH, opts = {}) {
    if (Number.isFinite(worldW) && Number.isFinite(worldH)) {
      this.setWorldBounds(worldW, worldH);
    }

    const lerpX = opts.lerpX ?? this.lerpX;
    const lerpY = opts.lerpY ?? this.lerpY;
    this.lerpX = lerpX;
    this.lerpY = lerpY;
    this._followTarget = target;
    this._baseOffsetX = opts.offsetX ?? 0;
    this._baseOffsetY = opts.offsetY ?? 0;

    if (target) {
      this.camera.startFollow(target, true, lerpX, lerpY, this._baseOffsetX, this._baseOffsetY);
      if (opts.deadzoneW && opts.deadzoneH) {
        this.camera.setDeadzone(opts.deadzoneW, opts.deadzoneH);
      }
      if (opts.snapImmediately) {
        this.camera.centerOn(Math.round(target.x), Math.round(target.y));
      }
    }
    this.camera.setRoundPixels(true);
  }

  /**
   * Snapping inteiro do scroll da câmera ao final de cada frame para evitar
   * subpixel jitter e linhas de tile bleeding em qualquer resolução de janela.
   */
  _onPostUpdate() {
    const cam = this.camera;
    if (!cam || this._destroyed) return;
    cam.setRoundPixels(true);
    cam.scrollX = Math.round(cam.scrollX);
    cam.scrollY = Math.round(cam.scrollY);
  }

  /**
   * Screen shake curto e responsivo (estilo Hotline Miami).
   *
   * @param {number} [durationMs=85]
   * @param {number} [intensity=0.007]
   * @param {boolean} [force=false]
   */
  shake(durationMs = 85, intensity = 0.007, force = false) {
    if (!this.camera || this._destroyed) return;
    this.camera.shake(durationMs, intensity, force);
  }

  shakeLight() {
    this.shake(IMPACT_PRESETS.light.shakeMs, IMPACT_PRESETS.light.shakeIntensity, false);
  }

  shakeMedium() {
    this.shake(IMPACT_PRESETS.heavy.shakeMs, IMPACT_PRESETS.heavy.shakeIntensity, true);
  }

  shakeHeavy() {
    this.shake(IMPACT_PRESETS.ultimate.shakeMs, IMPACT_PRESETS.ultimate.shakeIntensity, true);
  }

  /**
   * Flash de tela curto e nítido para impactos, parries e golpes críticos.
   *
   * @param {number} [durationMs=80]
   * @param {number} [r=255]
   * @param {number} [g=255]
   * @param {number} [b=255]
   * @param {boolean} [force=false]
   */
  flash(durationMs = 80, r = 255, g = 255, b = 255, force = false) {
    if (!this.camera || this._destroyed) return;
    this.camera.flash(durationMs, r, g, b, force);
  }

  /**
   * Clarão branco instantâneo no sprite atingido (hit flash tátil SNES/GBA).
   *
   * @param {Phaser.GameObjects.Sprite} sprite
   * @param {number} [durationMs=75]
   * @param {number} [tintColor=0xffffff]
   * @param {number|null} [restoreTint=null]
   */
  flashSprite(sprite, durationMs = 75, tintColor = 0xffffff, restoreTint = null) {
    if (!sprite?.active || !this.scene?.time) return;
    sprite.setTintFill(tintColor);
    this.scene.time.delayedCall(durationMs, () => {
      if (!sprite?.active) return;
      sprite.clearTint();
      if (restoreTint) sprite.setTint(restoreTint);
    });
  }

  /**
   * Micro-recuo direcional na câmera (estilo Hotline Miami) ao desferir golpes.
   *
   * @param {number} dirX
   * @param {number} dirY
   * @param {number} [distancePx=2.5]
   * @param {number} [durationMs=90]
   */
  punch(dirX = 0, dirY = 0, distancePx = 2.5, durationMs = 90) {
    if (!this.camera || this._destroyed || !this._followTarget) return;
    const len = Math.hypot(dirX, dirY);
    if (len < 0.001) return;

    const nx = (dirX / len) * distancePx;
    const ny = (dirY / len) * distancePx;

    if (this._punchTween) {
      this._punchTween.stop();
      this._punchTween = null;
    }

    this._punchOffsetX = -nx;
    this._punchOffsetY = -ny;
    this.camera.setFollowOffset(
      Math.round(this._baseOffsetX + this._punchOffsetX),
      Math.round(this._baseOffsetY + this._punchOffsetY)
    );

    const state = { ox: this._punchOffsetX, oy: this._punchOffsetY };
    this._punchTween = this.scene.tweens.add({
      targets: state,
      ox: 0,
      oy: 0,
      duration: durationMs,
      ease: 'Quad.easeOut',
      onUpdate: () => {
        if (this._destroyed || !this.camera) return;
        this._punchOffsetX = state.ox;
        this._punchOffsetY = state.oy;
        this.camera.setFollowOffset(
          Math.round(this._baseOffsetX + state.ox),
          Math.round(this._baseOffsetY + state.oy)
        );
      },
      onComplete: () => {
        this._punchTween = null;
        this._punchOffsetX = 0;
        this._punchOffsetY = 0;
        if (!this._destroyed && this.camera) {
          this.camera.setFollowOffset(this._baseOffsetX, this._baseOffsetY);
        }
      },
    });
  }

  /**
   * Hitstop leve (freeze-frame tátil de 25ms-75ms) sem congelar `scene.time`,
   * mantendo 100% intactos diálogos, cutscenes, cooldowns e promises async/await.
   *
   * @param {number} [durationMs=40]
   */
  hitstop(durationMs = 40) {
    if (this._destroyed || !this.scene?.physics?.world) return;
    const now = performance.now();
    // Cooldown mínimo entre hitstops para manter fluidez 60fps em combos rápidos
    if (this._hitstopActive || now < this._lastHitstopEndAt + 70) return;

    const clampedMs = Math.max(16, Math.min(90, Math.round(durationMs)));
    const world = this.scene.physics.world;
    if (world.isPaused) return;

    this._hitstopActive = true;
    world.pause();

    this._hitstopTimerId = window.setTimeout(() => {
      this._hitstopTimerId = null;
      this._hitstopActive = false;
      this._lastHitstopEndAt = performance.now();
      if (!this._destroyed && this.scene?.sys?.isActive?.() && this.scene.physics?.world) {
        this.scene.physics.world.resume();
      }
    }, clampedMs);
  }

  /**
   * Dispara feedback completo de impacto de combate combinando shake + hitstop +
   * flash curto + micro-punch direcional.
   *
   * @param {'light'|'heavy'|'crit'|'parry'|'hurt'|'ultimate'} [level='light']
   * @param {{ dirX?: number, dirY?: number, skipHitstop?: boolean, skipFlash?: boolean }} [opts]
   */
  combatImpact(level = 'light', opts = {}) {
    const preset = IMPACT_PRESETS[level] || IMPACT_PRESETS.light;

    this.shake(preset.shakeMs, preset.shakeIntensity, level !== 'light');

    if (!opts.skipHitstop && preset.hitstopMs > 0) {
      this.hitstop(preset.hitstopMs);
    }

    if (!opts.skipFlash && preset.flash) {
      this.flash(preset.flash.ms, preset.flash.r, preset.flash.g, preset.flash.b, false);
    }

    if (preset.punchPx > 0 && (opts.dirX || opts.dirY)) {
      this.punch(opts.dirX || 0, opts.dirY || 0, preset.punchPx, 85);
    }
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;

    if (this._hitstopTimerId !== null) {
      window.clearTimeout(this._hitstopTimerId);
      this._hitstopTimerId = null;
    }
    if (this._hitstopActive && this.scene?.physics?.world?.isPaused) {
      this.scene.physics.world.resume();
    }
    this._hitstopActive = false;

    if (this._punchTween) {
      this._punchTween.stop();
      this._punchTween = null;
    }

    this.scene?.events?.off?.('postupdate', this._boundPostUpdate);
  }
}

/**
 * Helper seguro para disparar impacto de combate em qualquer cena.
 * Quando `scene.multiverseCam` está ativo, roteia automaticamente para o evento
 * `'combat:impact'` aplicando as regras de negócio do personagem ativo
 * (Acerola -> HEAVY_ACEROLA, Mv -> LASER_MV, Alves/Dz -> PARRY_ALVES_DZ).
 */
export function triggerCombatImpact(scene, level = 'light', opts = {}) {
  if (!scene?.cameras?.main) return;

  if (scene.multiverseCam && !scene.multiverseCam.destroyed) {
    const rawActor =
      opts.characterId ||
      scene.multiverseCam.activeCharacterId ||
      scene.player?.getActiveDef?.()?.id ||
      scene.player?.getActiveHero?.()?.id ||
      'dz';
    const actor = normalizeCharacterId(rawActor);

    let type = IMPACT_TYPES.LIGHT;
    if (level === 'parry') {
      type = IMPACT_TYPES.PARRY_ALVES_DZ;
    } else if (level === 'hurt') {
      type = IMPACT_TYPES.HURT;
    } else if (level === 'ultimate') {
      type = IMPACT_TYPES.ULTIMATE;
    } else if (level === 'heavy' || level === 'crit') {
      if (actor === 'acerola') type = IMPACT_TYPES.HEAVY_ACEROLA;
      else if (actor === 'alves' && level === 'crit') type = IMPACT_TYPES.PARRY_ALVES_DZ;
      else if (actor === 'mv') type = IMPACT_TYPES.LASER_MV;
      else type = IMPACT_TYPES.HEAVY_ACEROLA;
    } else if (actor === 'mv') {
      type = IMPACT_TYPES.LASER_MV;
    }

    scene.events.emit(CAMERA_EVENTS.COMBAT_IMPACT, {
      type,
      characterId: actor,
      dirX: opts.dirX || 0,
      dirY: opts.dirY || 0,
    });
    return;
  }

  const fx = scene.cameraFX || CameraEffectsController.attach(scene);
  fx.combatImpact(level, opts);
}
