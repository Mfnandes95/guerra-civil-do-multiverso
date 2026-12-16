/**
 * MultiverseCameraController.js
 * Sistema de Câmera Dinâmica e Híbrida para "Guerra do Multiverso" (Phaser 3 / ES6+).
 *
 * Modos de Câmera (`CAMERA_MODES`):
 *  - ROOM_LOCKED          (Zelda: A Link to the Past) — Trava nos limites da sala atual e desliza em 450ms (Cubic.easeInOut) ao cruzar portas.
 *  - COMBAT_ADRENALINE    (Hotline Miami)             — Oscilação senoidal + look-ahead direcional + regras por personagem (Acerola, Mv/Andrey, Alves/Dz).
 *  - OPEN_WORLD_FOLLOW    (Exploração & Stealth)      — Follow suave (0.08) + deadzone 40x40 + pan narrativo de O Cronista.
 *  - VEHICLE_DYNAMIC_ZOOM (Grand Theft Auto 2)        — Zoom 1.15 (a pé) -> 0.65 (alta velocidade) com amortecimento assimétrico + direção caótica do Acerola.
 *
 * Toda interpolação usa amortecimento exponencial independente de frame rate:
 *   `alpha = 1 - Math.exp(-smoothSpeed * dt)` (comportamento idêntico em 60Hz, 120Hz e 144Hz).
 */

export const CAMERA_MODES = Object.freeze({
  ROOM_LOCKED: 'ROOM_LOCKED',
  COMBAT_ADRENALINE: 'COMBAT_ADRENALINE',
  OPEN_WORLD_FOLLOW: 'OPEN_WORLD_FOLLOW',
  VEHICLE_DYNAMIC_ZOOM: 'VEHICLE_DYNAMIC_ZOOM',
});

export const IMPACT_TYPES = Object.freeze({
  LIGHT: 'LIGHT',
  HEAVY_ACEROLA: 'HEAVY_ACEROLA',
  LASER_MV: 'LASER_MV',
  PARRY_ALVES_DZ: 'PARRY_ALVES_DZ',
  HURT: 'HURT',
  ULTIMATE: 'ULTIMATE',
});

export const CAMERA_EVENTS = Object.freeze({
  CHARACTER_SWITCHED: 'party:characterSwitched',
  COMBAT_STARTED: 'combat:started',
  COMBAT_ENDED: 'combat:ended',
  COMBAT_IMPACT: 'combat:impact',
  ROOM_ENTER_DOOR: 'room:enterDoor',
  VEHICLE_ENTER: 'vehicle:enter',
  VEHICLE_EXIT: 'vehicle:exit',
  CHRONICLER_FOCUS: 'chronicler:focusTarget',
});

/**
 * Normaliza aliases de personagens entre todos os episódios da campanha.
 * @param {string} rawId
 * @returns {string}
 */
export function normalizeCharacterId(rawId) {
  const id = String(rawId || 'dz').toLowerCase().trim();
  if (id === 'marcelo_lima' || id === 'lima' || id === 'dz') return 'dz';
  if (id === 'marcelo_vitor' || id === 'mv' || id === 'vitor') return 'mv';
  if (id === 'marcelo_alves' || id === 'alves' || id === 'seminarista_alves') return 'alves';
  if (id === 'jason_krueger' || id === 'jason') return 'jason';
  return id; // 'acerola' | 'marya' | 'andrey' | 'boleto' | 'vigia'
}

/**
 * Fator de interpolação exponencial frame-rate independent (60Hz / 120Hz / 144Hz).
 * @param {number} smoothSpeed Taxa de convergência (1/s).
 * @param {number} dt Delta em segundos.
 * @returns {number}
 */
export function expLerpFactor(smoothSpeed, dt) {
  return 1 - Math.exp(-Math.max(0, smoothSpeed) * Math.max(0, dt));
}

const IMPACT_CONFIGS = Object.freeze({
  [IMPACT_TYPES.LIGHT]: {
    shakeMs: 60,
    shakeIntensity: 0.004,
    kickPx: 2.0,
    hitstopMs: 0,
    zoomPulse: 0,
    flash: null,
  },
  [IMPACT_TYPES.HEAVY_ACEROLA]: {
    shakeMs: 145,
    shakeIntensity: 0.0125,
    kickPx: 5.5,
    hitstopMs: 32,
    zoomPulse: 0.02,
    flash: { ms: 70, r: 255, g: 215, b: 140 },
  },
  [IMPACT_TYPES.LASER_MV]: {
    shakeMs: 75,
    shakeIntensity: 0.0055,
    kickPx: 3.0,
    hitstopMs: 0,
    zoomPulse: 0,
    flash: { ms: 45, r: 208, g: 128, b: 255 },
  },
  [IMPACT_TYPES.PARRY_ALVES_DZ]: {
    shakeMs: 110,
    shakeIntensity: 0.0095,
    kickPx: 2.5,
    hitstopMs: 40, // Hit-stop tátil de 40ms
    zoomPulse: 0.04, // Pulso de zoom 1.04x -> 1.0x
    flash: { ms: 90, r: 120, g: 235, b: 255 },
  },
  [IMPACT_TYPES.HURT]: {
    shakeMs: 115,
    shakeIntensity: 0.009,
    kickPx: 3.0,
    hitstopMs: 28,
    zoomPulse: 0,
    flash: { ms: 85, r: 255, g: 75, b: 90 },
  },
  [IMPACT_TYPES.ULTIMATE]: {
    shakeMs: 240,
    shakeIntensity: 0.015,
    kickPx: 6.0,
    hitstopMs: 65,
    zoomPulse: 0.06,
    flash: { ms: 160, r: 255, g: 232, b: 128 },
  },
});

export class MultiverseCameraController {
  /**
   * @param {Phaser.Scene} scene Instância da cena Phaser 3.
   * @param {object} [options]
   * @param {boolean} [options.reduceMotion=false] Acessibilidade: desativa rotação contínua e limita shakes.
   * @param {string} [options.initialMode='OPEN_WORLD_FOLLOW'] Modo inicial de câmera.
   * @param {string} [options.initialCharacterId='dz'] Personagem ativo inicial.
   * @param {boolean} [options.roundPixels=true] Mantém pixel-perfect quando sem zoom/rotação.
   * @param {number} [options.maxReducedShake=0.0035] Teto de intensidade do shake quando reduceMotion === true.
   */
  constructor(scene, options = {}) {
    this.scene = scene;
    this.camera = scene.cameras.main;

    // Acessibilidade e configuração global
    this.reduceMotion = Boolean(options.reduceMotion);
    this.roundPixels = options.roundPixels ?? true;
    this.maxReducedShake = options.maxReducedShake ?? 0.0035;

    // Máquina de estados de contexto
    this.mode = options.initialMode || CAMERA_MODES.OPEN_WORLD_FOLLOW;
    this.baseMode = this.mode; // Modo para o qual retorna ao sair do combate ou de um veículo
    this.worldBounds = null;   // { x, y, width, height }
    this.currentRoom = null;   // { x, y, width, height } (ROOM_LOCKED)

    // Alvo e personagem ativo
    this.activeTarget = null;
    this.activeCharacterId = normalizeCharacterId(options.initialCharacterId || 'dz');
    this.aimVector = { x: 0, y: 0 };

    // Estado COMBAT_ADRENALINE (Hotline Miami)
    this.combatIntensity = 1.0; // 1.0 padrão; 1.4..1.6 para Gauntlet 1v1 e Mv Corrompido
    this._oscPhase = 0;
    this._currentRotation = 0;
    this._lookAheadX = 0;
    this._lookAheadY = 0;
    this._kickX = 0;
    this._kickY = 0;

    // Estado VEHICLE_DYNAMIC_ZOOM (GTA 2)
    this.isDriving = false;
    this.vehicle = null;
    this.driverId = null;
    this.footZoom = options.footZoom ?? 1.15;
    this.minVehicleZoom = options.minVehicleZoom ?? 0.65;
    this.zoomAccelSmooth = options.zoomAccelSmooth ?? 5.2;  // Afastamento rápido ao acelerar
    this.zoomBrakeSmooth = options.zoomBrakeSmooth ?? 1.85; // Retorno lento ao frear (evita efeito sanfona)
    this._currentZoom = 1.0;
    this._zoomPulseBonus = 0;
    this._zoomPulseTween = null;

    // Direção caótica do Acerola (micro-tremor aleatório periódico na rotação)
    this._acerolaJitterAngle = 0;
    this._acerolaNextJitterAt = 0;

    // Transições (Zelda room slide, troca de herói e foco de O Cronista)
    this.isRoomTransitioning = false;
    this.isChroniclerFocusing = false;
    this._activePanTween = null;
    this._chroniclerHoldTimer = null;

    // Hit-stop (pausa física sem congelar timers de diálogo/cutscene)
    this._hitstopTimerId = null;
    this._hitstopActive = false;

    this.destroyed = false;

    if (this.roundPixels) {
      this.camera.setRoundPixels(true);
    }

    this._bindSceneEvents();

    this._boundPostUpdate = () => {
      if (this.destroyed || !this.camera || this.isRoomTransitioning) return;
      const isPixelPerfect =
        this.roundPixels &&
        Math.abs(this.camera.rotation) < 0.0005 &&
        Math.abs(this.camera.zoom - 1.0) < 0.005;
      if (isPixelPerfect) {
        this.camera.scrollX = Math.round(this.camera.scrollX);
        this.camera.scrollY = Math.round(this.camera.scrollY);
      }
    };
    this.scene.events.on('postupdate', this._boundPostUpdate);
  }

  // ===========================================================================
  // EVENTOS GLOBAIS DA CENA (INTEGRAÇÃO COM AS REGRAS DE NEGÓCIO)
  // ===========================================================================
  _bindSceneEvents() {
    const ev = this.scene.events;

    this._handlers = {
      [CAMERA_EVENTS.CHARACTER_SWITCHED]: (payload) => this.onCharacterSwitched(payload),
      [CAMERA_EVENTS.COMBAT_STARTED]: (payload) => this.onCombatStarted(payload),
      [CAMERA_EVENTS.COMBAT_ENDED]: (payload) => this.onCombatEnded(payload),
      [CAMERA_EVENTS.COMBAT_IMPACT]: (payload) => this.onCombatImpact(payload),
      [CAMERA_EVENTS.ROOM_ENTER_DOOR]: (payload) => this.onRoomEnterDoor(payload),
      [CAMERA_EVENTS.VEHICLE_ENTER]: (payload) => this.onVehicleEnter(payload),
      [CAMERA_EVENTS.VEHICLE_EXIT]: (payload) => this.onVehicleExit(payload),
      [CAMERA_EVENTS.CHRONICLER_FOCUS]: (payload) => this.onChroniclerFocusTarget(payload),
    };

    Object.entries(this._handlers).forEach(([eventName, fn]) => {
      ev.on(eventName, fn);
    });

    ev.once('shutdown', () => this.destroy());
    ev.once('destroy', () => this.destroy());
  }

  // ===========================================================================
  // CONFIGURAÇÃO DE ALVO, LIMITES, ACESSIBILIDADE E MODOS
  // ===========================================================================

  /**
   * Alterna acessibilidade (zera rotação em combate/Acerola e limita intensidade do shake).
   * @param {boolean} enabled
   */
  setReduceMotion(enabled) {
    this.reduceMotion = Boolean(enabled);
    if (this.reduceMotion) {
      this._currentRotation = 0;
      this._acerolaJitterAngle = 0;
      this.camera?.setRotation(0);
    }
  }

  /**
   * Define os limites globais do mapa (usado em OPEN_WORLD_FOLLOW, COMBAT e VEHICLE).
   * Mapas menores que o viewport são centralizados automaticamente.
   *
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   */
  setWorldBounds(x, y, width, height) {
    this.worldBounds = { x, y, width, height };
    if (this.mode !== CAMERA_MODES.ROOM_LOCKED) {
      this._applyCenteredBounds(x, y, width, height);
    }
  }

  /**
   * Define o alvo seguido pela câmera e o personagem ativo.
   *
   * @param {Phaser.GameObjects.GameObject} target Sprite/Container do personagem ativo.
   * @param {string} [characterId='dz']
   * @param {boolean} [snap=false] Centraliza imediatamente sem deslize.
   */
  setTarget(target, characterId, snap = false) {
    this.activeTarget = target;
    if (characterId) {
      this.activeCharacterId = normalizeCharacterId(characterId);
    }
    this._applyFollowForCurrentMode(snap);
  }

  /**
   * Atualiza o vetor de mira/cursor (usado para ampliar look-ahead de Mv e Andrey).
   * @param {number} dx
   * @param {number} dy
   */
  setAimVector(dx, dy) {
    const len = Math.hypot(dx || 0, dy || 0);
    if (len > 0.001) {
      this.aimVector.x = dx / len;
      this.aimVector.y = dy / len;
    } else {
      this.aimVector.x = 0;
      this.aimVector.y = 0;
    }
  }

  /**
   * Alterna o modo base da cena (`ROOM_LOCKED`, `OPEN_WORLD_FOLLOW`, `COMBAT_ADRENALINE`, `VEHICLE_DYNAMIC_ZOOM`).
   *
   * @param {string} nextMode Um valor de `CAMERA_MODES`.
   * @param {object} [opts]
   */
  setMode(nextMode, opts = {}) {
    if (!CAMERA_MODES[nextMode]) return;

    this.mode = nextMode;
    if (nextMode === CAMERA_MODES.ROOM_LOCKED || nextMode === CAMERA_MODES.OPEN_WORLD_FOLLOW) {
      this.baseMode = nextMode;
    }

    if (nextMode === CAMERA_MODES.ROOM_LOCKED && opts.room) {
      this.currentRoom = { ...opts.room };
      this._applyCenteredBounds(
        this.currentRoom.x,
        this.currentRoom.y,
        this.currentRoom.width,
        this.currentRoom.height
      );
    } else if (this.worldBounds) {
      this._applyCenteredBounds(
        this.worldBounds.x,
        this.worldBounds.y,
        this.worldBounds.width,
        this.worldBounds.height
      );
    }

    if (nextMode === CAMERA_MODES.COMBAT_ADRENALINE) {
      this.combatIntensity = opts.intensity ?? 1.0;
    }

    if (nextMode !== CAMERA_MODES.VEHICLE_DYNAMIC_ZOOM && !this.isDriving) {
      this._zoomTargetOverride = opts.zoom ?? 1.0;
    }

    this._applyFollowForCurrentMode(Boolean(opts.snap));
  }

  _applyCenteredBounds(x, y, width, height) {
    const cam = this.camera;
    if (!cam) return;
    const vw = cam.width;
    const vh = cam.height;
    const bx = width < vw ? x + Math.floor((width - vw) / 2) : x;
    const by = height < vh ? y + Math.floor((height - vh) / 2) : y;
    cam.setBounds(bx, by, Math.max(width, vw), Math.max(height, vh));
  }

  _applyFollowForCurrentMode(snap = false) {
    const cam = this.camera;
    const target = this.isDriving && this.vehicle ? this.vehicle : this.activeTarget;
    if (!cam || !target || this.isRoomTransitioning || this.isChroniclerFocusing) return;

    if (this.mode === CAMERA_MODES.OPEN_WORLD_FOLLOW) {
      cam.startFollow(target, this.roundPixels, 0.08, 0.08);
      cam.setDeadzone(40, 40);
    } else if (this.mode === CAMERA_MODES.ROOM_LOCKED) {
      cam.startFollow(target, this.roundPixels, 0.14, 0.14);
      cam.setDeadzone(16, 16);
    } else if (this.mode === CAMERA_MODES.COMBAT_ADRENALINE) {
      cam.startFollow(target, false, 0.16, 0.16);
      cam.setDeadzone(0, 0);
    } else if (this.mode === CAMERA_MODES.VEHICLE_DYNAMIC_ZOOM) {
      cam.startFollow(target, false, 0.12, 0.12);
      cam.setDeadzone(0, 0);
    }

    if (snap) {
      cam.centerOn(target.x, target.y);
    }
  }

  // ===========================================================================
  // HANDLERS DE EVENTOS DE NEGÓCIO
  // ===========================================================================

  /**
   * Evento `'party:characterSwitched'`:
   * Transiciona suavemente o alvo de `startFollow` ao trocar entre os 8 heróis [1-8].
   *
   * @param {{ sprite?: Phaser.GameObjects.GameObject, target?: Phaser.GameObjects.GameObject, characterId?: string, id?: string, smoothMs?: number }} payload
   */
  onCharacterSwitched(payload = {}) {
    const nextChar = normalizeCharacterId(payload.characterId || payload.id || this.activeCharacterId);
    const nextTarget = payload.sprite || payload.target || this.activeTarget;
    this.activeCharacterId = nextChar;

    if (!nextTarget) return;
    const prevTarget = this.activeTarget;
    this.activeTarget = nextTarget;

    // Se o sprite mudou de posição (ex.: troca para um aliado em outra posição), faz transição suave
    const dist = prevTarget ? Phaser.Math.Distance.Between(prevTarget.x, prevTarget.y, nextTarget.x, nextTarget.y) : 0;
    if (prevTarget && prevTarget !== nextTarget && dist > 6 && !this.isDriving && !this.isRoomTransitioning) {
      const proxy = { x: prevTarget.x, y: prevTarget.y };
      this.camera.startFollow(proxy, this.roundPixels, 0.25, 0.25);
      this._activePanTween?.stop?.();
      this._activePanTween = this.scene.tweens.add({
        targets: proxy,
        x: nextTarget.x,
        y: nextTarget.y,
        duration: payload.smoothMs ?? 240,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          this._activePanTween = null;
          this._applyFollowForCurrentMode(false);
        },
      });
    } else {
      this._applyFollowForCurrentMode(false);
    }
  }

  /**
   * Evento `'combat:started'`:
   * Ativa o modo `COMBAT_ADRENALINE` (estilo Hotline Miami).
   * Use `{ intensity: 1.5 }` nos 7 Duelos 1v1 do Gauntlet ou contra Mv Corrompido na Forja.
   *
   * @param {{ intensity?: number, isGauntlet?: boolean, isBoss?: boolean }} [payload]
   */
  onCombatStarted(payload = {}) {
    if (this.isDriving) return; // Mantém controle de veículo durante perseguição armada
    const intensity =
      payload.intensity ?? (payload.isGauntlet ? 1.55 : payload.isBoss ? 1.3 : 1.0);
    this.setMode(CAMERA_MODES.COMBAT_ADRENALINE, { intensity });
  }

  /**
   * Evento `'combat:ended'`:
   * Retorna suavemente ao modo base da fase (`ROOM_LOCKED` ou `OPEN_WORLD_FOLLOW`).
   */
  onCombatEnded() {
    if (this.isDriving) return;
    this.combatIntensity = 1.0;
    this.setMode(this.baseMode);
  }

  /**
   * Evento `'combat:impact'`:
   * Dispara feedback tátil parametrizado por tipo de golpe e regras do personagem ativo:
   *  - `LIGHT`          : shake curto e leve.
   *  - `HEAVY_ACEROLA`  : shake direcional pesado (Pedaço de Pau / Manopla de Papelão).
   *  - `LASER_MV`       : kick direcional rápido + flash violeta sutil.
   *  - `PARRY_ALVES_DZ` : hit-stop de 40ms + pulso de zoom `1.04x -> 1.0x`.
   *
   * @param {{ type?: string, dirX?: number, dirY?: number, characterId?: string }} [payload]
   */
  onCombatImpact(payload = {}) {
    const actor = normalizeCharacterId(payload.characterId || this.activeCharacterId);
    let impactType = payload.type || IMPACT_TYPES.LIGHT;

    // Regra de negócio automática: golpes pesados do Acerola sempre usam o perfil HEAVY_ACEROLA
    if (impactType === 'HEAVY' && actor === 'acerola') {
      impactType = IMPACT_TYPES.HEAVY_ACEROLA;
    }

    const cfg = IMPACT_CONFIGS[impactType] || IMPACT_CONFIGS[IMPACT_TYPES.LIGHT];

    // 1. Screen shake respeitando acessibilidade (reduceMotion)
    const shakeIntensity = this.reduceMotion
      ? Math.min(cfg.shakeIntensity, this.maxReducedShake)
      : cfg.shakeIntensity;
    if (shakeIntensity > 0 && cfg.shakeMs > 0) {
      this.camera.shake(cfg.shakeMs, shakeIntensity, impactType !== IMPACT_TYPES.LIGHT);
    }

    // 2. Micro-kick direcional (sentido do golpe)
    const dirX = payload.dirX || 0;
    const dirY = payload.dirY || 0;
    const len = Math.hypot(dirX, dirY);
    if (len > 0.001 && cfg.kickPx > 0) {
      const kickScale = this.reduceMotion ? 0.35 : 1.0;
      this._kickX = -(dirX / len) * cfg.kickPx * kickScale;
      this._kickY = -(dirY / len) * cfg.kickPx * kickScale;
    }

    // 3. Flash curto de impacto
    if (cfg.flash && !this.reduceMotion) {
      this.camera.flash(cfg.flash.ms, cfg.flash.r, cfg.flash.g, cfg.flash.b, false);
    }

    // 4. Hit-stop leve (ex.: 40ms no Golpe da Graça de Alves / Parry de Dz)
    if (cfg.hitstopMs > 0) {
      this.triggerHitStop(cfg.hitstopMs);
    }

    // 5. Pulso sutil de zoom (ex.: 1.04x retornando a 1.0x em PARRY_ALVES_DZ)
    if (cfg.zoomPulse > 0) {
      const pulseAmp = this.reduceMotion ? cfg.zoomPulse * 0.35 : cfg.zoomPulse;
      this._triggerZoomPulse(pulseAmp, 210);
    }
  }

  /**
   * Evento `'room:enterDoor'` (Estilo Zelda: A Link to the Past):
   * Pausa física/IA, desliza a câmera suavemente (Cubic.easeInOut, 450ms) para o novo
   * cômodo e trava novamente os limites estritamente no novo `RoomBounds`.
   *
   * @param {{
   *   targetRoom: { x: number, y: number, width: number, height: number },
   *   nextPlayerPos?: { x: number, y: number },
   *   duration?: number,
   *   onStart?: Function,
   *   onComplete?: Function
   * }} payload
   */
  onRoomEnterDoor(payload) {
    if (!payload?.targetRoom || this.isRoomTransitioning) return;

    const cam = this.camera;
    const nextRoom = { ...payload.targetRoom };
    const prevRoom = this.currentRoom || {
      x: cam.scrollX,
      y: cam.scrollY,
      width: cam.width,
      height: cam.height,
    };
    const duration = payload.duration ?? 450;

    this.isRoomTransitioning = true;
    this.mode = CAMERA_MODES.ROOM_LOCKED;
    this.baseMode = CAMERA_MODES.ROOM_LOCKED;

    // 1. Pausa física, IA e inputs durante o deslize da sala
    this.scene.physics?.pause?.();
    this.scene.events.emit('camera:roomTransitionStart', { from: prevRoom, to: nextRoom });
    payload.onStart?.();

    // Para o follow durante o tween manual de scroll
    cam.stopFollow();

    // 2. Expande temporariamente os limites para a união das duas salas (evita corte durante o slide)
    const minX = Math.min(prevRoom.x, nextRoom.x);
    const minY = Math.min(prevRoom.y, nextRoom.y);
    const maxX = Math.max(prevRoom.x + prevRoom.width, nextRoom.x + nextRoom.width);
    const maxY = Math.max(prevRoom.y + prevRoom.height, nextRoom.y + nextRoom.height);
    cam.setBounds(minX, minY, Math.max(maxX - minX, cam.width), Math.max(maxY - minY, cam.height));

    // Reposiciona o jogador na entrada do próximo cômodo se fornecido
    if (payload.nextPlayerPos && this.activeTarget) {
      this.activeTarget.setPosition(payload.nextPlayerPos.x, payload.nextPlayerPos.y);
      this.activeTarget.body?.setVelocity?.(0, 0);
    }

    // Calcula o scroll alvo centralizado no jogador (preso aos limites do novo cômodo)
    const focusX = payload.nextPlayerPos?.x ?? this.activeTarget?.x ?? (nextRoom.x + nextRoom.width / 2);
    const focusY = payload.nextPlayerPos?.y ?? this.activeTarget?.y ?? (nextRoom.y + nextRoom.height / 2);

    const targetScrollX =
      nextRoom.width <= cam.width
        ? nextRoom.x + Math.floor((nextRoom.width - cam.width) / 2)
        : Phaser.Math.Clamp(focusX - cam.width / 2, nextRoom.x, nextRoom.x + nextRoom.width - cam.width);
    const targetScrollY =
      nextRoom.height <= cam.height
        ? nextRoom.y + Math.floor((nextRoom.height - cam.height) / 2)
        : Phaser.Math.Clamp(focusY - cam.height / 2, nextRoom.y, nextRoom.y + nextRoom.height - cam.height);

    // 3. Deslize clássico de 450ms com Cubic.easeInOut
    this._activePanTween?.stop?.();
    this._activePanTween = this.scene.tweens.add({
      targets: cam,
      scrollX: targetScrollX,
      scrollY: targetScrollY,
      duration,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        this._activePanTween = null;
        this.currentRoom = nextRoom;
        this._applyCenteredBounds(nextRoom.x, nextRoom.y, nextRoom.width, nextRoom.height);
        this.isRoomTransitioning = false;
        this._applyFollowForCurrentMode(false);
        this.scene.physics?.resume?.();
        this.scene.events.emit('camera:roomTransitionEnd', { room: nextRoom });
        payload.onComplete?.();
      },
    });
  }

  /**
   * Evento `'vehicle:enter'` (Estilo Grand Theft Auto 2):
   * Ativa o zoom dinâmico baseado na velocidade (`1.15` -> `0.65`) e identifica o motorista
   * (se for **Acerola**, ativa micro-tremor caótico na rotação).
   *
   * @param {{ vehicle: Phaser.GameObjects.GameObject & { maxSpeed?: number }, driverId?: string }} payload
   */
  onVehicleEnter(payload = {}) {
    if (!payload.vehicle) return;
    this.isDriving = true;
    this.vehicle = payload.vehicle;
    this.driverId = normalizeCharacterId(payload.driverId || this.activeCharacterId);
    this.mode = CAMERA_MODES.VEHICLE_DYNAMIC_ZOOM;
    this._applyFollowForCurrentMode(false);
  }

  /**
   * Evento `'vehicle:exit'`:
   * Sai do veículo e aproxima suavemente o zoom para `1.15` (controle fino a pé)
   * ou retorna ao modo base conforme configurado.
   *
   * @param {{ target?: Phaser.GameObjects.GameObject, keepFootZoom?: boolean }} [payload]
   */
  onVehicleExit(payload = {}) {
    this.isDriving = false;
    this.vehicle = null;
    this.driverId = null;
    this._acerolaJitterAngle = 0;

    if (payload.target) {
      this.activeTarget = payload.target;
    }

    if (payload.keepFootZoom !== false) {
      // Mantém o modo VEHICLE_DYNAMIC_ZOOM com isDriving=false para aproximar suavemente a 1.15x
      this.mode = CAMERA_MODES.VEHICLE_DYNAMIC_ZOOM;
    } else {
      this.mode = this.baseMode;
    }
    this._applyFollowForCurrentMode(false);
  }

  /**
   * Evento `'chronicler:focusTarget'` (Visão de O Cronista):
   * Faz um pan suave até um ponto de interesse narrativo (ex.: civil congelado em Acrelândia,
   * terminal de hack do Andrey), segura o enquadramento e retorna suavemente ao jogador.
   *
   * @param {{
   *   x: number,
   *   y: number,
   *   panMs?: number,
   *   holdMs?: number,
   *   returnMs?: number,
   *   zoom?: number,
   *   onArrive?: Function,
   *   onReturn?: Function
   * }} payload
   */
  onChroniclerFocusTarget(payload) {
    if (!payload || !Number.isFinite(payload.x) || !Number.isFinite(payload.y)) return;
    if (this.isRoomTransitioning) return;

    const cam = this.camera;
    const panMs = payload.panMs ?? 520;
    const holdMs = payload.holdMs ?? 1500;
    const returnMs = payload.returnMs ?? 480;
    const focusZoom = this.reduceMotion ? this._currentZoom : (payload.zoom ?? 1.06);

    // Cancela foco anterior se houver
    this._cancelChroniclerFocus();
    this.isChroniclerFocusing = true;

    const startCenterX = cam.scrollX + cam.width / 2;
    const startCenterY = cam.scrollY + cam.height / 2;
    const focusProxy = { x: startCenterX, y: startCenterY };
    cam.startFollow(focusProxy, this.roundPixels, 1, 1);

    this._activePanTween = this.scene.tweens.add({
      targets: focusProxy,
      x: payload.x,
      y: payload.y,
      duration: panMs,
      ease: 'Cubic.easeInOut',
      onStart: () => {
        if (focusZoom !== this._currentZoom) {
          this.scene.tweens.add({
            targets: this,
            _currentZoom: focusZoom,
            duration: panMs,
            ease: 'Sine.easeOut',
          });
        }
      },
      onComplete: () => {
        payload.onArrive?.();
        this._chroniclerHoldTimer = this.scene.time.delayedCall(holdMs, () => {
          this._chroniclerHoldTimer = null;
          const returnTarget = this.isDriving && this.vehicle ? this.vehicle : this.activeTarget;
          if (!returnTarget || this.destroyed) {
            this.isChroniclerFocusing = false;
            return;
          }
          this._activePanTween = this.scene.tweens.add({
            targets: focusProxy,
            x: returnTarget.x,
            y: returnTarget.y,
            duration: returnMs,
            ease: 'Cubic.easeInOut',
            onStart: () => {
              const backZoom = this.mode === CAMERA_MODES.VEHICLE_DYNAMIC_ZOOM && !this.isDriving ? this.footZoom : 1.0;
              this.scene.tweens.add({
                targets: this,
                _currentZoom: backZoom,
                duration: returnMs,
                ease: 'Sine.easeInOut',
              });
            },
            onComplete: () => {
              this._activePanTween = null;
              this.isChroniclerFocusing = false;
              this._applyFollowForCurrentMode(false);
              payload.onReturn?.();
            },
          });
        });
      },
    });
  }

  _cancelChroniclerFocus() {
    if (this._chroniclerHoldTimer) {
      this._chroniclerHoldTimer.remove(false);
      this._chroniclerHoldTimer = null;
    }
    if (this._activePanTween) {
      this._activePanTween.stop();
      this._activePanTween = null;
    }
    this.isChroniclerFocusing = false;
  }

  // ===========================================================================
  // HIT-STOP E PULSO DE ZOOM (ESTILO HOTLINE MIAMI / PARRY ALVES & DZ)
  // ===========================================================================

  /**
   * Pausa brevemente apenas a simulação física (ex.: 40ms) sem congelar `scene.time`,
   * mantendo intactos cutscenes, diálogos e timers de cooldown.
   *
   * @param {number} [durationMs=40]
   */
  triggerHitStop(durationMs = 40) {
    if (this.destroyed || !this.scene?.physics?.world || this._hitstopActive) return;
    if (this.scene.physics.world.isPaused) return;

    this._hitstopActive = true;
    this.scene.physics.world.pause();

    this._hitstopTimerId = window.setTimeout(() => {
      this._hitstopTimerId = null;
      this._hitstopActive = false;
      if (!this.destroyed && !this.isRoomTransitioning && this.scene?.sys?.isActive?.()) {
        this.scene.physics?.world?.resume?.();
      }
    }, Phaser.Math.Clamp(Math.round(durationMs), 16, 100));
  }

  _triggerZoomPulse(extraZoom = 0.04, durationMs = 210) {
    if (this.destroyed) return;
    this._zoomPulseTween?.stop?.();
    this._zoomPulseBonus = extraZoom;
    this._zoomPulseTween = this.scene.tweens.add({
      targets: this,
      _zoomPulseBonus: 0,
      duration: durationMs,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this._zoomPulseTween = null;
        this._zoomPulseBonus = 0;
      },
    });
  }

  // ===========================================================================
  // LOOP DE ATUALIZAÇÃO FRAME-RATE INDEPENDENT (60Hz / 120Hz / 144Hz)
  // ===========================================================================

  /**
   * Deve ser chamado dentro do `update(time, delta)` da Phaser.Scene.
   *
   * @param {number} time Timestamp em ms fornecido pelo Phaser.
   * @param {number} delta Delta em ms desde o frame anterior.
   */
  update(time, delta) {
    if (this.destroyed || !this.camera) return;
    if (this.isRoomTransitioning) return;

    const dt = Phaser.Math.Clamp((delta || 16.666) / 1000, 0.0005, 0.05);

    // 1. Atualiza direção de mira a partir do movimento do personagem (fallback caso setAimVector não seja chamado)
    const dirVec = this._resolveDirectionalVector();

    // 2. Decaimento suave do micro-kick de impacto
    const kickDecay = expLerpFactor(14, dt);
    this._kickX = Phaser.Math.Linear(this._kickX, 0, kickDecay);
    this._kickY = Phaser.Math.Linear(this._kickY, 0, kickDecay);

    // 3. Máquina de estados por modo de câmera
    let targetRot = 0;
    let targetLookX = 0;
    let targetLookY = 0;
    let targetZoom = 1.0;
    let zoomSmoothSpeed = 4.0;

    if (this.mode === CAMERA_MODES.COMBAT_ADRENALINE) {
      // --- HOTLINE MIAMI: Oscilação senoidal + Look-ahead por personagem ---
      this._oscPhase += dt * (2.6 + 0.8 * this.combatIntensity);

      if (!this.reduceMotion) {
        const baseAmp = 0.011 * this.combatIntensity; // ~0.63° a ~0.95° radianos
        targetRot =
          Math.sin(this._oscPhase) * baseAmp +
          Math.sin(this._oscPhase * 0.47) * (baseAmp * 0.45);
      } else {
        targetRot = 0;
      }

      // Regra de negócio: Mv (Pistola Laser) e Andrey (Pistola de Fogo) têm look-ahead ampliado!
      const isRangedMarksman = this.activeCharacterId === 'mv' || this.activeCharacterId === 'andrey';
      const baseLookDist = isRangedMarksman ? 42 : 20;
      const lookDist = baseLookDist * (this.reduceMotion ? 0.5 : 1.0) * Math.min(1.25, this.combatIntensity);

      targetLookX = -dirVec.x * lookDist;
      targetLookY = -dirVec.y * lookDist;
      targetZoom = 1.0;
      zoomSmoothSpeed = 5.0;
    } else if (this.mode === CAMERA_MODES.VEHICLE_DYNAMIC_ZOOM) {
      // --- GRAND THEFT AUTO 2: Zoom dinâmico assimétrico + Direção caótica do Acerola ---
      if (this.isDriving && this.vehicle?.body) {
        const maxSpeed = Math.max(1, this.vehicle.maxSpeed || 320);
        const currentSpeed =
          typeof this.vehicle.body.speed === 'number'
            ? this.vehicle.body.speed
            : Math.hypot(this.vehicle.body.velocity?.x || 0, this.vehicle.body.velocity?.y || 0);
        const speedRatio = Phaser.Math.Clamp(currentSpeed / maxSpeed, 0, 1);

        // Zoom afasta de 1.15 (parado) até 0.65 (velocidade máxima)
        targetZoom = Phaser.Math.Linear(this.footZoom, this.minVehicleZoom, speedRatio);

        // Amortecimento assimétrico: rápido para acelerar (abrir visão), lento para frear (sem efeito sanfona)
        zoomSmoothSpeed = targetZoom < this._currentZoom ? this.zoomAccelSmooth : this.zoomBrakeSmooth;

        // Look-ahead proporcional à velocidade do veículo
        const vehLook = 34 * speedRatio * (this.reduceMotion ? 0.4 : 1.0);
        targetLookX = -dirVec.x * vehLook;
        targetLookY = -dirVec.y * vehLook;

        // Regra de negócio: Acerola dirigindo -> micro-tremor aleatório periódico na rotação
        if (this.driverId === 'acerola' && !this.reduceMotion && speedRatio > 0.12) {
          if (time >= this._acerolaNextJitterAt) {
            this._acerolaNextJitterAt = time + Phaser.Math.Between(110, 240);
            const maxJitter = 0.022 * speedRatio;
            this._acerolaJitterAngle = Phaser.Math.FloatBetween(-maxJitter, maxJitter);
          }
          targetRot = this._acerolaJitterAngle;
        } else {
          targetRot = 0;
        }
      } else {
        // A pé: aproxima para 1.15x para controle fino de combate
        targetZoom = this.footZoom;
        zoomSmoothSpeed = this.zoomBrakeSmooth;
        targetRot = 0;
      }
    } else if (this.mode === CAMERA_MODES.OPEN_WORLD_FOLLOW) {
      // --- EXPLORAÇÃO ABERTA & FURTIVIDADE ---
      // Mesmo fora de combate, Mv/Andrey mirando recebem leve look-ahead direcional
      const isRanged = this.activeCharacterId === 'mv' || this.activeCharacterId === 'andrey';
      if (isRanged && (this.aimVector.x !== 0 || this.aimVector.y !== 0)) {
        const rangeHint = this.reduceMotion ? 10 : 22;
        targetLookX = -this.aimVector.x * rangeHint;
        targetLookY = -this.aimVector.y * rangeHint;
      }
      targetZoom = 1.0;
      targetRot = 0;
    } else {
      // --- ROOM_LOCKED (Zelda: A Link to the Past) ---
      targetZoom = 1.0;
      targetRot = 0;
    }

    // 4. Interpolações exponenciais frame-rate independent
    if (!this.isChroniclerFocusing) {
      const lookAlpha = expLerpFactor(6.5, dt);
      this._lookAheadX = Phaser.Math.Linear(this._lookAheadX, targetLookX, lookAlpha);
      this._lookAheadY = Phaser.Math.Linear(this._lookAheadY, targetLookY, lookAlpha);

      const zoomAlpha = expLerpFactor(zoomSmoothSpeed, dt);
      this._currentZoom = Phaser.Math.Linear(this._currentZoom, targetZoom, zoomAlpha);

      this.camera.setFollowOffset(
        this._lookAheadX + this._kickX,
        this._lookAheadY + this._kickY
      );
    }

    const rotAlpha = expLerpFactor(8.0, dt);
    this._currentRotation = this.reduceMotion
      ? 0
      : Phaser.Math.Linear(this._currentRotation, targetRot, rotAlpha);

    // 5. Aplica rotação e zoom finais (somando pulso temporário de parry/Golpe da Graça)
    const finalZoom = Phaser.Math.Clamp(this._currentZoom + this._zoomPulseBonus, 0.5, 2.0);
    this.camera.setZoom(finalZoom);
    this.camera.setRotation(Math.abs(this._currentRotation) < 0.0002 ? 0 : this._currentRotation);

    // Mantém roundPixels estrito quando sem rotação e com zoom 1.0 (evita tile bleeding)
    const pixelPerfectNow = this.roundPixels && Math.abs(this._currentRotation) < 0.0005 && Math.abs(finalZoom - 1.0) < 0.005;
    this.camera.setRoundPixels(pixelPerfectNow);
  }

  _resolveDirectionalVector() {
    // 1. Prioriza vetor explícito de mira/cursor (ex.: mouse ou analógico direito para Mv / Andrey)
    if (this.aimVector.x !== 0 || this.aimVector.y !== 0) {
      return this.aimVector;
    }

    // 2. Fallback: direção do ponteiro do mouse para Mv / Andrey em modo de combate
    if (
      (this.activeCharacterId === 'mv' || this.activeCharacterId === 'andrey') &&
      this.activeTarget &&
      this.scene.input?.activePointer?.isDown
    ) {
      const ptr = this.scene.input.activePointer;
      const dx = ptr.worldX - this.activeTarget.x;
      const dy = ptr.worldY - this.activeTarget.y;
      const len = Math.hypot(dx, dy);
      if (len > 4) return { x: dx / len, y: dy / len };
    }

    // 3. Vetor de velocidade física do alvo ativo (veículo ou personagem)
    const subject = this.isDriving && this.vehicle ? this.vehicle : this.activeTarget;
    const vx = subject?.body?.velocity?.x || 0;
    const vy = subject?.body?.velocity?.y || 0;
    const speed = Math.hypot(vx, vy);
    if (speed > 8) {
      return { x: vx / speed, y: vy / speed };
    }

    return { x: 0, y: 0 };
  }

  /**
   * Remove todos os listeners, timers e tweens ao encerrar a cena.
   */
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;

    this._cancelChroniclerFocus();
    this._zoomPulseTween?.stop?.();
    this._zoomPulseTween = null;

    if (this._hitstopTimerId !== null) {
      window.clearTimeout(this._hitstopTimerId);
      this._hitstopTimerId = null;
    }
    if (this._hitstopActive && this.scene?.physics?.world?.isPaused) {
      this.scene.physics.world.resume();
    }
    this._hitstopActive = false;

    if (this._handlers && this.scene?.events) {
      Object.entries(this._handlers).forEach(([eventName, fn]) => {
        this.scene.events.off(eventName, fn);
      });
    }
    if (this._boundPostUpdate && this.scene?.events) {
      this.scene.events.off('postupdate', this._boundPostUpdate);
    }
    this._handlers = null;

    if (this.camera) {
      this.camera.setRotation(0);
      this.camera.setZoom(1);
      this.camera.setFollowOffset(0, 0);
    }
  }
}
