/**
 * Ep2AcrelandiaScene: Cena completa do EPISÓDIO 2 — ACRELÂNDIA: CINZAS E ESTÁTICA.
 * Segue exatamente o mesmo padrão visual, HUD, Parallax, Menu de Pausa e Jogabilidade
 * do Episódio 1 (SescExploreScene), utilizando a skin oficial `marcelo_lima`.
 */

import { titleCard } from '../systems/Cinema.js';
import { fitCamera } from '../systems/cameraFit.js';
import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP2_MAPS, TILE_SIZE_EP2, EP2_SOLID_TILES } from '../data/maps/ep2Maps.js';
import {
  EP2_CENA01_PRACA_CAOS,
  EP2_CENA02_BECO_LUTO,
  EP2_CENA03_TELAO_MEDEIROS,
  EP2_CENA05_LIPE_PRACA,
  EP2_CENA06_BOLETO_CHAMADO,
  EP2_CENA06_BOLETO_RESGATE,
  EP2_CENA08_RESISTENCIA,
  EP2_CENA09_TELHADO_CUSTO,
  EP2_CENA10_MEDEIROS_INTRO,
  EP2_CENA10_MEDEIROS_FASE2,
  EP2_CENA10_MEDEIROS_FASE3,
  EP2_CENA10_MEDEIROS_DERROTA,
  EP2_CENA11_FENDA_SESC,
  EP2_CENA12_DESCANSO,
  EP2_CENA14_ESTRADA_FINAL,
  EP2_CENA15_POS_ARQUITETO,
  EP2_CENA16_POS_LIPE,
  EP2_CENA17_POS_BOLETO,
  EP2_EXPAND_BAIRRO_NORTE,
  EP2_EXPAND_ATRIO_TEMPLO,
  EP2_EXPAND_GERADOR_OESTE,
  EP2_EXPAND_GERADOR_LESTE,
  EP2_EXPAND_GERADORES_PRONTOS,
  EP2_EXPAND_ANTECAMARA,
  EP2_PACTO_NOTADO_1,
  EP2_PACTO_NOTADO_2,
  EP2_PACTO_NOTADO_3,
  EP2_SIDE1_CASA_LIMA_INTRO,
  EP2_SIDE1_CASA_LIMA_FIM,
  EP2_SIDE2_HOSPITAL_INTRO,
  EP2_SIDE2_HOSPITAL_FIM,
  EP2_SIDE3_AVENIDA_INTRO,
  EP2_SIDE3_AVENIDA_FIM,
  EP2_SIDE4_POCO_INTRO,
  EP2_SIDE4_POCO_FIM,
  EP2_SIDE5_ARENA_INTRO,
  EP2_SIDE5_ARENA_FIM,
  EP2_SIDE6_DELEGACIA_INTRO,
  EP2_SIDE6_DELEGACIA_FIM,
  EP2_SIDE7_ESTACAO_INTRO,
  EP2_SIDE7_ESTACAO_FIM,
  EP2_SIDE8_SUBESTACAO_INTRO,
  EP2_SIDE8_SUBESTACAO_FIM,
  EP2_SIDE9_ESCOLA_INTRO,
  EP2_SIDE9_ESCOLA_FIM,
  EP2_SIDE10_ESGOTO_INTRO,
  EP2_SIDE10_ESGOTO_FIM,
} from '../data/scriptEp2.js';
import { PlayerEp2 } from '../entities/PlayerEp2.js';
import {
  Bot_Medeiros_Batedor,
  Bot_Medeiros_Atirador,
  Bot_Medeiros_Blindado,
  Rastejador_Estatica,
  Criaturas_Fendas,
  TransmissorFugaTarget,
  MiniBoss_Sentinela_Forja,
  Boss_Medeiros_Forja,
} from '../entities/Ep2Enemies.js';
import {
  AlvesFaithDuelMinigame,
  MvGrimoireChoiceSequence,
  TempleExtractionMinigame,
} from '../systems/Ep2Minigames.js';
import { AcrelandiaRenderer } from '../systems/AcrelandiaRenderer.js';
import { AtmosphereSystem } from '../systems/AtmosphereSystem.js';
import { ObjectiveCompass } from '../systems/ObjectiveCompass.js';
import { AcrelandiaWorldState } from '../systems/AcrelandiaWorldState.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AUDIO_EVENTS, MultiverseAudioManager } from '../systems/MultiverseAudioManager.js';
import { resolveEp2MapTrack } from '../systems/AcrelandiaEp2AudioHooks.js';
import { CutsceneSystem } from '../systems/CutsceneSystem.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { DialogueAndWatcherSystem } from '../systems/DialogueAndWatcherSystem.js';
import { VigiaSystem } from '../systems/VigiaSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { PartyManager } from '../systems/PartyManager.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';
import {
  DEPTH_LAYERS,
  computeEntityDepth,
  MultiverseCameraController,
  CAMERA_MODES,
  CAMERA_EVENTS,
  WorldPhysicsManager,
  WorldMapRenderer,
} from '../rendering/index.js';

const EP2_OVERHEAD_TILES = new Set([8, 9]); // Telhado e Beiral -> Camada 3
const EP2_ROOM_LOCKED_MAPS = new Set([
  'ep2_igreja_abrigo',
  'ep2_poco_caverna',
  'ep2_casa_lima',
  'ep2_delegacia',
  'ep2_escola_velha',
  'ep2_esgoto_mercado',
  'ep2_prefeitura_saguao',
  'ep2_prefeitura_porao',
  'ep2_prefeitura_galeria',
  'ep2_torre_forja',
  'ep2_prefeitura_sala',
]);

const EXTERIOR_EP2_MAPS = new Set([
  'ep2_sesc_patio',
  'ep2_praca_central',
  'ep2_bairro_norte',
  'ep2_avenida_sul',
  'ep2_estacao_onibus',
  'ep2_subestacao',
  'ep2_praca_guerra',
]);

export class Ep2AcrelandiaScene extends Phaser.Scene {
  constructor() {
    super('Ep2AcrelandiaScene');
  }

  preload() {
    // Não bloqueia a entrada do Episódio 2 com 16MB de .wav; o carregamento ocorre em segundo plano no create()
  }

  create() {
    MultiverseAudioManager.preloadBackground(this, 'ep2', '../assets/audio');
    AudioSystem.initGlobalMuteShortcut(this);
    PartyManager.ensureSprites(this);

    let state = SaveSystem.getActiveState() || SaveSystem.load();
    if (!state || state.activeChapter !== 4 || !state.ep2) {
      state = SaveSystem.startEpisode2FromCurrent();
    }
    this.saveState = state;
    this.worldState = new AcrelandiaWorldState(this.saveState);
    this.ep2 = this.worldState.data;

    this.party = new PartyManager({
      boletoUnlocked: false, // No Ep. 2 v2.4, Boleto é aliado NPC (boleto_ally_active); os 7 estudantes são jogáveis!
      acerolaUpgrade: Boolean(this.ep2.sideAvenidaSulDone || this.ep2.acerolaUpgrade),
      maryaUpgrade: Boolean(this.ep2.sideHospitalDone || this.ep2.maryaUpgrade),
      limaUpgrade: Boolean(this.ep2.sideCasaLimaDone),
      alvesFaithUpgrade: Boolean(this.ep2.sidePocoDone),
      jasonAndreyUpgrade: Boolean(this.ep2.sideArenaEliteDone),
      delegaciaUpgrade: Boolean(this.ep2.sideDelegaciaDone),
      estacaoUpgrade: Boolean(this.ep2.sideEstacaoDone),
      subestacaoUpgrade: Boolean(this.ep2.sideSubestacaoDone),
      escolaUpgrade: Boolean(this.ep2.sideEscolaDone),
      esgotoUpgrade: Boolean(this.ep2.sideEsgotoDone),
      mvGrimoirePact: Boolean(this.ep2.mv_grimoire_pact),
      teamEnergy: this.saveState.ultimate ?? 0,
      potions: this.saveState.potions ?? 3,
      savedState: this.ep2.partyState,
    });
    if (this.ep2.mv_grimoire_pact) this.party.unlockMvGrimoirePact();

    this.watcher = new DialogueAndWatcherSystem(this, this.worldState);

    this.inBattle = false;
    this.isPaused = false;
    this.isInteracting = false;
    this.isTransitioning = false;
    this.inCutscene = false;
    this.battleTag = null;
    this.timerEndAt = 0;

    this.parallaxLayers = [];
    this.mapGroup = this.add.group();
    this.multiverseCam = new MultiverseCameraController(this, {
      reduceMotion: Boolean(this.saveState?.settings?.reduceMotion),
      initialMode: CAMERA_MODES.OPEN_WORLD_FOLLOW,
      initialCharacterId: this.party?.getActiveMember?.()?.id || 'dz',
    });
    this.worldPhysics = new WorldPhysicsManager(this);
    this.wallBodies = this.worldPhysics.groundWalls;
    this.worldMap = new WorldMapRenderer(this, this.worldPhysics);
    this.interactables = [];
    this.entrances = [];
    this.enemies = [];
    this.projectiles = [];
    this.ashParticles = [];
    this.pauseObjects = [];
    this.endOverlayObjects = [];

    this.setupKeys();
    this.createHud();
    this.atmosphere = new AtmosphereSystem(this);
    this.objectiveCompass = new ObjectiveCompass(this);
    this.events.once('shutdown', () => {
      this.atmosphere?.destroy?.();
      this.atmosphere = null;
      this.objectiveCompass?.destroy?.();
      this.objectiveCompass = null;
    });
    this.watcher.createPersistentWatcherWidget(() => {
      if (!this.inCutscene && !this.isPaused) {
        UIBuilder.showToast(this, `O Vigia: ${this.worldState.getObjectiveSummary()}`, 0xdbeeff, 54);
        // Visão de O Cronista: pan suave até o próximo civil congelado ou ponto de interesse
        const poi =
          this.interactables.find((it) => it.type === 'civil' && it.sprite?.active) ||
          this.interactables.find((it) => it.sprite?.active);
        if (poi) {
          this.events.emit(CAMERA_EVENTS.CHRONICLER_FOCUS, {
            x: poi.x,
            y: poi.y,
            holdMs: 1300,
          });
        }
      }
    });

    const startMap =
      this.saveState.areaId && EP2_MAPS[this.saveState.areaId] && this.saveState.areaId !== 'ep2_sesc_patio'
        ? this.saveState.areaId
        : 'ep2_praca_central';
    const spawnX = this.saveState.position?.x || 184;
    const spawnY = this.saveState.position?.y || 150;

    this.player = new PlayerEp2(this, spawnX, spawnY, this.party, {
      combatUnlocked: true,
      facing: this.saveState.facing || 'up',
    });
    this.stealthConesGfx = this.add.graphics().setDepth(4200);
    this.stealthAlertCooldownUntil = 0;
    this.medeirosCheckpointPhase = 1;

    this.worldPhysics.registerEntity(this.player.sprite, 0);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);

    this.loadMap(startMap, spawnX, spawnY, this.saveState.facing || 'up');
    this.refreshHud();
    this.cameras.main.fadeIn(400, 0, 0, 0);

    this.events.once('shutdown', () => {
      AudioSystem.setMusicRate(this, 1.0);
      this.game?.events?.emit(AUDIO_EVENTS.GAME_RESUMED);
    });
  }

  setupKeys() {
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = this.input.keyboard.addKeys({
      up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT,
      w: K.W, a: K.A, s: K.S, d: K.D, shift: K.SHIFT, ctrl: K.CTRL,
      z: K.Z, x: K.X, c: K.C, v: K.V, t: K.T, r: K.R, space: K.SPACE,
      e: K.E, enter: K.ENTER, q: K.Q, h: K.H,
      n1: K.ONE, n2: K.TWO, n3: K.THREE, n4: K.FOUR,
      n5: K.FIVE, n6: K.SIX, n7: K.SEVEN, n8: K.EIGHT,
      esc: K.ESC, tab: K.TAB, p: K.P,
    });
    const onPauseKey = (ev) => {
      if (ev.code === 'Tab') ev.preventDefault();
      if (ev.code === 'Escape' || ev.code === 'Tab' || ev.code === 'KeyP') {
        this.togglePause();
      }
    };
    this.input.keyboard.on('keydown', onPauseKey);
    this.events.once('shutdown', () => this.input?.keyboard?.off('keydown', onPauseKey));
  }

  // ===========================================================================
  // HUD 16-BIT SNES (EXATAMENTE NO PADRÃO LIMPO DO EPISÓDIO 1)
  // ===========================================================================
  createHud() {
    const d = 10000;
    this.hudBg = this.add
      .rectangle(0, 0, GAME_WIDTH, 24, PALETTE.DARK_NAVY, 0.88)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d);

    this.hudLine = this.add
      .rectangle(0, 24, GAME_WIDTH, 1, PALETTE.BRIGHT_GOLD, 0.48)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d);

    this.hudPortrait = this.add
      .sprite(12, 12, 'portraits_ep1', 0)
      .setDisplaySize(19, 19)
      .setScrollFactor(0)
      .setDepth(d + 2);

    this.hudHpTxt = UIBuilder.createText(this, 90, 5, '145', {
      color: PALETTE.WHITE,
      depth: d + 2,
    });

    this.hudBarsGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);

    this.areaTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 2, 'Acrelândia', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 1,
      depth: d + 2,
    });

    this.objectiveTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 13, '', {
      color: PALETTE.CYAN,
      originX: 1,
      depth: d + 2,
    });

    this.promptBg = this.add
      .rectangle(centerX(), GAME_HEIGHT - 12, GAME_WIDTH - 14, 16, PALETTE.DARK_NAVY, 0.88)
      .setScrollFactor(0)
      .setDepth(d)
      .setVisible(false);
    this.promptText = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 16, '', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 1,
    }).setScrollFactor(0).setVisible(false);

    this.hudObjects = [
      this.hudBg,
      this.hudLine,
      this.hudPortrait,
      this.hudHpTxt,
      this.hudBarsGfx,
      this.areaTxt,
      this.objectiveTxt,
    ];
  }

  setHudVisible(visible) {
    this.hudObjects?.forEach((obj) => obj?.setVisible?.(visible));
    if (this.watcher?.watcherBadge) {
      const wb = this.watcher.watcherBadge;
      wb.frame?.setVisible(visible);
      wb.portrait?.setVisible(visible);
    }
    if (!visible) {
      this.promptBg?.setVisible(false);
      this.promptText?.setVisible(false);
    }
  }

  refreshHud() {
    if (!this.player) return;
    const h = this.player.getActiveHero();
    this.hudPortrait.setTexture('portraits_ep1', h.portraitFrame ?? 0).setDisplaySize(19, 19);
    this.hudHpTxt.setText(`${h.hp}`);

    this.hudBarsGfx.clear();
    UIBuilder.drawBar(this.hudBarsGfx, 28, 4, 58, 5, h.hp / Math.max(1, h.maxHp), PALETTE.BRIGHT_GREEN);
    UIBuilder.drawBar(
      this.hudBarsGfx,
      28,
      10,
      58,
      4,
      this.party.teamEnergy / 100,
      this.party.teamEnergy >= 100 ? PALETTE.BRIGHT_GOLD : this.party.teamEnergy >= 50 ? PALETTE.CYAN : PALETTE.BRIGHT_PURPLE
    );

    const def = EP2_MAPS[this.currentMapId];
    this.areaTxt.setText(def?.title || 'Acrelândia');

    const medeirosShield = this.enemies.some((e) => e.alive && e.isMedeirosForja && e.armorShielded);
    if (this.battleTag === 'side3_avenida_sabotagem' && this.timerEndAt > 0) {
      const secs = Math.max(0, Math.ceil((this.timerEndAt - this.time.now) / 1000));
      this.objectiveTxt.setText(`SABOTAGEM: ${secs}s — DESTRUA OS 3 REPETIDORES!`).setTint(PALETTE.BRIGHT_RED);
    } else if (this.inBattle && (this.party.teamEnergy >= 100 || medeirosShield)) {
      this.objectiveTxt.setText('ULTIMATE PRONTA! PRESSIONE [R]!').setTint(PALETTE.BRIGHT_GOLD);
    } else {
      const sq = this.worldState.getSideQuestsDone();
      const ger = this.worldState.getGeneratorsDone();
      const ammo = this.ep2.STATE_MV_AMMO ?? 2;
      this.objectiveTxt.setText(`SEC ${sq}/10 • GER ${ger}/2 • MV ${ammo}`).setTint(PALETTE.CYAN);
    }
  }

  // ===========================================================================
  // PARALLAX & ATMOSFERA (MESMO PADRÃO DO EPISÓDIO 1)
  // ===========================================================================
  setupParallaxBackdrop(mapId) {
    this.parallaxLayers = [];
    if (!EXTERIOR_EP2_MAPS.has(mapId)) return;

    const isWar = mapId === 'ep2_praca_guerra';
    const isCollapse = mapId === 'ep2_sesc_patio';
    const skyTint = isWar ? 0xff4455 : isCollapse ? PALETTE.NEON_VIOLET : 0xc4a488;

    const skyStrip = this.add
      .tileSprite(0, 24, GAME_WIDTH, 38, 'ep1_clouds_sunset')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(isWar || isCollapse ? 0.42 : 0.28)
      .setTint(skyTint)
      .setDepth(1.2);
    this.mapGroup.add(skyStrip);
    this.parallaxLayers.push({ sprite: skyStrip, factorX: 0.14, autoDrift: 3.8 });

    const horizonStrip = this.add
      .tileSprite(0, 24, GAME_WIDTH, 24, 'ep1_horizon_trees')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(0.22)
      .setDepth(1.4);
    this.mapGroup.add(horizonStrip);
    this.parallaxLayers.push({ sprite: horizonStrip, factorX: 0.30, autoDrift: 0 });
  }

  updateParallax(delta) {
    if (!this.parallaxLayers?.length) return;
    const camX = this.cameras.main.scrollX;
    const dt = delta / 1000;
    this.parallaxLayers.forEach((layer) => {
      if (!layer.sprite?.active) return;
      layer.driftAcc = (layer.driftAcc || 0) + layer.autoDrift * dt;
      layer.sprite.tilePositionX = camX * layer.factorX + layer.driftAcc;
    });
  }

  clearMap() {
    this.mapGroup.clear(true, true);
    this.customBgSprite = null;
    this.worldMap.clear();
    this.worldPhysics.clearMapColliders();
    this.enemies.forEach((e) => {
      e.cleanupVisuals?.();
      e.tornadoGfx?.destroy?.();
      e.hpBarGfx?.destroy?.();
      e.sprite?.destroy?.();
    });
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.ashParticles.forEach((p) => p.destroy?.());
    this.ashParticles = [];
    this.parallaxLayers = [];
    this.interactables = [];
    this.entrances = [];
    this.inBattle = false;
    this.battleTag = null;
  }

  spawnAtmosphereAsh(color = 0xc580ff, count = 18, rising = false) {
    for (let i = 0; i < count; i += 1) {
      const size = rising ? Phaser.Math.Between(1, 2) : 2;
      const dot = this.add.rectangle(
        Phaser.Math.Between(0, GAME_WIDTH),
        Phaser.Math.Between(24, GAME_HEIGHT),
        size,
        size,
        color,
        Phaser.Math.FloatBetween(0.32, 0.82)
      ).setScrollFactor(0).setDepth(9200);
      dot._vx = rising ? Phaser.Math.FloatBetween(-8, 8) : Phaser.Math.FloatBetween(-16, -4);
      dot._vy = rising ? Phaser.Math.FloatBetween(-26, -10) : Phaser.Math.FloatBetween(10, 26);
      this.ashParticles.push(dot);
    }
  }

  transitionToMap(targetMap, targetX, targetY, targetFacing = 'down') {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    AudioSystem.playDoor(this);

    let completed = false;
    const finishTransition = () => {
      if (completed) return;
      completed = true;
      if (!this.sys?.isActive?.()) {
        this.isTransitioning = false;
        return;
      }
      this.cameras?.main?.fadeEffect?.reset?.();
      this.loadMap(targetMap, targetX, targetY, targetFacing);
      this.cameras?.main?.fadeIn?.(220, 0, 0, 0);
      this.isTransitioning = false;
    };

    // Reseta qualquer fadeIn/fadeOut anterior para evitar que o Phaser ignore fadeOut() e congele isTransitioning!
    this.cameras?.main?.fadeEffect?.reset?.();
    this.cameras.main.once('camerafadeoutcomplete', finishTransition);
    this.cameras.main.fadeOut(180, 0, 0, 0);
    // Fallback de segurança caso o evento de câmera não dispare
    this.time.delayedCall(340, finishTransition);
  }

  /**
   * Resolve a textura de fundo dedicada (`customBgKey`) para o mapa atual do Episódio 2,
   * incluindo a troca dinâmica da Avenida Sul após concluir a Missão Secundária 3.
   */
  resolveCustomBgKey(def) {
    if (!def) return null;
    if (
      def.id === 'ep2_avenida_sul' &&
      this.ep2?.sideAvenidaSulDone &&
      def.customBgKeyCleared &&
      this.textures.exists(def.customBgKeyCleared)
    ) {
      return def.customBgKeyCleared;
    }
    if (def.customBgKey && this.textures.exists(def.customBgKey)) {
      return def.customBgKey;
    }
    return null;
  }

  /**
   * Garante que o jogador NUNCA nasça preso em uma parede sólida ou fora dos limites
   * (protege saves antigos de versões anteriores cujas grades mudaram).
   */
  resolveSafeSpawn(def, rawX, rawY, scale = 1) {
    const rows = def.grid.length;
    const cols = def.grid[0].length;
    const baseW = cols * TILE_SIZE_EP2;
    const baseH = rows * TILE_SIZE_EP2;

    let lx = Number.isFinite(rawX) ? rawX : Math.round(baseW / 2);
    let ly = Number.isFinite(rawY) ? rawY : Math.round(baseH * 0.72);
    // Se vier de um save já escalado em pixels de mundo, normaliza de volta ao espaço base
    if (scale > 1 && (lx >= baseW || ly >= baseH)) {
      lx = Math.round(lx / scale);
      ly = Math.round(ly / scale);
    }
    lx = Math.max(TILE_SIZE_EP2 + 4, Math.min(baseW - TILE_SIZE_EP2 - 4, lx));
    ly = Math.max(TILE_SIZE_EP2 + 4, Math.min(baseH - TILE_SIZE_EP2 - 4, ly));

    const isWalkableTile = (c, r) =>
      r >= 1 && r < rows - 1 && c >= 1 && c < cols - 1 && !EP2_SOLID_TILES.has(def.grid[r][c]);

    const c0 = Math.floor(lx / TILE_SIZE_EP2);
    const r0 = Math.floor(ly / TILE_SIZE_EP2);
    if (isWalkableTile(c0, r0)) {
      return { x: lx, y: ly };
    }

    // Busca BFS pelo tile caminhável mais próximo (fora de zonas de entrada)
    const visited = new Set([`${c0},${r0}`]);
    const queue = [[c0, r0]];
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    while (queue.length > 0) {
      const [c, r] = queue.shift();
      if (isWalkableTile(c, r)) {
        const cx = c * TILE_SIZE_EP2 + TILE_SIZE_EP2 / 2;
        const cy = r * TILE_SIZE_EP2 + TILE_SIZE_EP2 / 2;
        const inEntrance = (def.entrances || []).some(
          (e) => cx >= e.x && cx <= e.x + e.w && cy >= e.y && cy <= e.y + e.h
        );
        if (!inEntrance) return { x: Math.round(cx), y: Math.round(cy) };
      }
      for (const [dc, dr] of dirs) {
        const nc = c + dc;
        const nr = r + dr;
        const key = `${nc},${nr}`;
        if (nc >= 0 && nc < cols && nr >= 0 && nr < rows && !visited.has(key)) {
          visited.add(key);
          queue.push([nc, nr]);
        }
      }
    }
    return { x: Math.round(baseW / 2), y: Math.round(baseH / 2) };
  }

  loadMap(mapId, spawnX, spawnY, facing = 'down') {
    const def = EP2_MAPS[mapId];
    if (!def) return;
    this._mapLoadToken = (this._mapLoadToken || 0) + 1;
    const loadToken = this._mapLoadToken;
    this.isInteracting = false;
    this.inCutscene = false;
    this.isTransitioning = false;
    VigiaSystem.dismissActive();
    this.player?.setCutsceneLock?.(false);
    this.clearMap();
    this.currentMapId = mapId;
    this.saveState.areaId = mapId;
    this.saveState.facing = facing;

    // Camada 0: Arte ilustrada dedicada (mesmo padrão do Episódio 1) ou fallback procedural
    const customBgKey = this.resolveCustomBgKey(def);
    const hasCustomBg = Boolean(customBgKey);

    // Escala de mundo calibrada por cenário: mantém os personagens 32x32 em escala 1:1
    // (100% nítidos, sem perda de pixels) e proporcionais à arquitetura do mapa ilustrado!
    const rows = def.grid.length;
    const cols = def.grid[0].length;
    const mapTileSize = hasCustomBg ? (def.tileSize || TILE_SIZE_EP2) : TILE_SIZE_EP2;
    const s = mapTileSize / TILE_SIZE_EP2;
    this.mapScale = s;
    const worldW = cols * mapTileSize;
    const worldH = rows * mapTileSize;
    const sx = (v) => Math.round(v * s);
    const sy = (v) => Math.round(v * s);

    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.multiverseCam.setWorldBounds(0, 0, worldW, worldH);

    if (hasCustomBg) {
      const customBg = this.add
        .image(0, 0, customBgKey)
        .setOrigin(0, 0)
        .setDisplaySize(worldW, worldH)
        .setDepth(DEPTH_LAYERS.GROUND);
      this.customBgSprite = customBg;
      this.mapGroup.add(customBg);
    }

    // Tilemap multi-camada com tileset extrudado (ZERO tile bleeding) + colisões por elevação
    this.worldMap.buildFromGrid({
      grid: def.grid,
      tileSize: mapTileSize,
      tilesetKey: 'sesc_topdown',
      solidTiles: EP2_SOLID_TILES,
      wallBaseTiles: EP2_SOLID_TILES,
      overheadTiles: EP2_OVERHEAD_TILES,
      defaultFloorTile: 2,
      tint: def.tint || null,
      renderTiles: !hasCustomBg,
      overpassTiles: def.overpassTiles || null,
      elevationZones: def.elevationZones || null,
    });

    // Camada visual 16-bit (sobreposições dinâmicas/atmosféricas quando há arte dedicada, ou desenho procedural completo no fallback)
    const cityObjs = AcrelandiaRenderer.decorateMap(this, mapId, worldW, worldH, { hasCustomBg, scale: s });
    cityObjs.forEach((o) => this.mapGroup.add(o));

    // Parallax nas áreas externas (apenas no modo procedural legado para não sobrepor a arte ilustrada)
    if (!hasCustomBg) {
      this.setupParallaxBackdrop(mapId);
    }

    // Atmosfera e trilha sonora contextual do Episódio 2 (20 mapas de Acrelândia)
    if (mapId === 'ep2_sesc_patio') {
      this.spawnAtmosphereAsh(0xc070ff, 26, false);
    } else if (mapId === 'ep2_praca_guerra') {
      this.spawnAtmosphereAsh(0xff4455, 28, true);
      [96, 184, 272].forEach((rx) => {
        const rift = this.add.ellipse(sx(rx), sy(24), Math.round(32 * s), Math.round(12 * s), PALETTE.BRIGHT_RED, 0.72).setDepth(5200);
        rift.setStrokeStyle(2, PALETTE.BRIGHT_PURPLE, 1);
        this.tweens.add({ targets: rift, scaleX: 1.25, alpha: 0.95, duration: 600, yoyo: true, repeat: -1 });
        this.mapGroup.add(rift);
      });
    } else if (
      mapId === 'ep2_praca_central' ||
      mapId === 'ep2_bairro_norte' ||
      mapId === 'ep2_avenida_sul' ||
      mapId === 'ep2_estacao_onibus'
    ) {
      // Cinzas quentes em suspensão nas áreas urbanas externas
      this.spawnAtmosphereAsh(0xd8cfc4, 16, false);
      this.spawnAtmosphereAsh(0xff9248, 5, true);
    } else if (
      mapId === 'ep2_prefeitura_saguao' ||
      mapId === 'ep2_prefeitura_porao' ||
      mapId === 'ep2_prefeitura_galeria' ||
      mapId === 'ep2_torre_forja' ||
      mapId === 'ep2_prefeitura_sala'
    ) {
      // Brasas da Forja de Medeiros + centelhas violetas subindo no Templo-Pirâmide
      this.spawnAtmosphereAsh(0xff7a2e, 18, true);
      this.spawnAtmosphereAsh(0xc084fc, 8, true);
    } else if (mapId === 'ep2_mercado' || mapId === 'ep2_esgoto_mercado') {
      // Poeira subterrânea + resquícios roxos do Grimório
      this.spawnAtmosphereAsh(0x9ca3af, 10, false);
      this.spawnAtmosphereAsh(0xa855f7, 6, true);
    } else if (mapId === 'ep2_igreja_abrigo') {
      // Motas douradas de poeira atravessando a luz da capela em ruínas
      this.spawnAtmosphereAsh(0xf5dfa0, 12, false);
    } else if (mapId === 'ep2_escola_velha' || mapId === 'ep2_casa_lima') {
      // Poeira nostálgica de memórias / ecos do Sesc
      this.spawnAtmosphereAsh(0xd4c6e8, 12, false);
    } else if (mapId === 'ep2_poco_caverna' || mapId === 'ep2_subestacao') {
      // Centelhas ciano da água antiga / alta tensão
      this.spawnAtmosphereAsh(0x72efdd, 14, true);
    } else {
      // Hospital, Delegacia e demais interiores
      this.spawnAtmosphereAsh(0xb8c8d8, 8, false);
    }
    if (this.atmosphere) {
      const ep2Preset = mapId === 'ep2_sesc_patio' || mapId === 'ep2_prefeitura_sala' || mapId === 'ep2_torre_forja'
        ? 'invasao'
        : mapId === 'ep2_mercado' || mapId === 'ep2_esgoto_mercado' || mapId === 'ep2_poco_caverna'
          ? 'noite'
          : mapId === 'ep2_igreja_abrigo'
            ? 'capela_vitral'
            : ['ep2_praca_central', 'ep2_praca_guerra', 'ep2_bairro_norte', 'ep2_avenida_sul', 'ep2_estacao_onibus'].includes(mapId)
              ? 'cinzas'
              : 'interior_quente';
      const isExt = ['ep2_sesc_patio', 'ep2_praca_central', 'ep2_praca_guerra', 'ep2_bairro_norte', 'ep2_avenida_sul', 'ep2_estacao_onibus'].includes(mapId);
      const localLights = [];
      const waterZones = [];
      if (mapId === 'ep2_praca_central' || mapId === 'ep2_praca_guerra') {
        localLights.push({ x: sx(92), y: sy(44), radius: 52, color: [56, 189, 248], alpha: 0.24 });
        localLights.push({ x: sx(184), y: sy(100), radius: 46, color: [140, 224, 255], alpha: 0.2 });
        waterZones.push({ x: sx(184), y: sy(100), w: sx(44), h: sy(32) });
      } else if (mapId === 'ep2_igreja_abrigo') {
        localLights.push({ x: sx(192), y: sy(82), radius: 64, color: [255, 214, 118], alpha: 0.28 });
      } else if (mapId === 'ep2_prefeitura_sala') {
        localLights.push({ x: sx(192), y: sy(46), radius: 78, color: [168, 85, 247], alpha: 0.3 });
      }
      this.atmosphere.configure({
        preset: ep2Preset,
        worldW,
        worldH,
        localLights,
        waterZones,
        treeZones: isExt ? [{ x: worldW * 0.3, y: worldH * 0.4, radius: 120 }, { x: worldW * 0.7, y: worldH * 0.5, radius: 120 }] : [],
        cloudShadows: isExt,
      });
    }
    AudioSystem.setMusicRate(this, 1.0);
    AudioSystem.playMusic(this, resolveEp2MapTrack(mapId, this.ep2));

    (def.signs || []).forEach((sign) => {
      const txt = UIBuilder.createText(this, sx(sign.x), sy(sign.y), sign.text, {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 5000, scrollFactor: 1,
      });
      this.mapGroup.add(txt.main);
      if (txt.shadow) this.mapGroup.add(txt.shadow);
    });

    this.entrances = (def.entrances || []).map((ent) => ({
      ...ent,
      x: sx(ent.x),
      y: sy(ent.y),
      w: sx(ent.w),
      h: sy(ent.h),
    }));
    this.transitionCooldownUntil = this.time.now + 380;

    // Marcadores visuais 16-bit com seta + rótulo do destino (e barreira visual roxa quando selado!)
    this.entrances.forEach((ent) => {
      const cx = ent.x + ent.w / 2;
      const cy = ent.y + ent.h / 2;
      const sealReason = this.getEntranceSealReason(ent);
      const isSealed = Boolean(sealReason);
      const col = isSealed ? PALETTE.BRIGHT_RED : PALETTE.BRIGHT_GOLD;
      const pad = this.add.rectangle(cx, cy, Math.min(ent.w, 46), Math.min(ent.h, 22), col, isSealed ? 0.32 : 0.16).setDepth(4500);
      pad.setStrokeStyle(isSealed ? 1.5 : 1, isSealed ? PALETTE.NEON_VIOLET : PALETTE.BRIGHT_GOLD, 0.75);
      const arrow = ent.dir === 'up' ? '^' : ent.dir === 'down' ? 'v' : ent.dir === 'left' ? '<' : '>';
      const shortLabel = (ent.label || '').replace(/^Voltar (ao|à) |^Sair para |^Subir (ao|para a) /i, '').split(' (')[0].slice(0, 18);
      const markerText = isSealed ? `[SELADO] ${shortLabel}` : (shortLabel ? `${arrow} ${shortLabel}` : arrow);
      const ox = ent.dir === 'left' ? 0 : ent.dir === 'right' ? 1 : 0.5;
      const tx = ent.dir === 'left' ? ent.x + 4 : ent.dir === 'right' ? ent.x + ent.w - 4 : cx;
      const ty = ent.dir === 'up' ? ent.y + 4 : ent.dir === 'down' ? ent.y + ent.h - 14 : cy - 4;
      const marker = UIBuilder.createText(this, tx, ty, markerText, {
        color: isSealed ? PALETTE.BRIGHT_RED : PALETTE.BRIGHT_GOLD,
        originX: ox,
        depth: 4510,
        scrollFactor: 1,
      });
      this.tweens.add({
        targets: [pad, marker.main],
        alpha: { from: 0.45, to: 0.95 },
        duration: isSealed ? 520 : 850,
        yoyo: true,
        repeat: -1,
      });
      this.mapGroup.add(pad);
      this.mapGroup.add(marker.main);
      if (marker.shadow) this.mapGroup.add(marker.shadow);
    });

    const PAINTED_LANDMARK_TYPES = new Set([
      'telao_medeiros',
      'estatua_medeiros',
      'quadro_missoes',
      'side4_poco_enter',
      'side5_arena_enter',
      'side5_arena_reward',
      'capela_duelo_alves',
      'mercado_hack_boleto',
      'mercado_telhado_cena09',
      'gerador_forja_oeste',
      'gerador_forja_leste',
      'side1_casa_lima_diario',
      'side2_hospital_reward',
      'side4_poco_altar',
      'side6_delegacia_reward',
      'side7_estacao_reward',
      'side8_subestacao_reward',
      'side9_escola_reward',
      'side10_esgoto_reward',
      'lore',
    ]);

    (def.interactables || []).forEach((rawItem) => {
      if (rawItem.type === 'civil' && this.worldState.getCivilState(rawItem.id) === 'FREED') return;
      if (rawItem.type === 'cap3_trigger' && (!this.ep2.cofreDone || this.ep2.ep2Complete)) return;
      if (rawItem.type === 'papel_codigo_cofre' && this.ep2.cofreCodigoEncontrado) return;

      const item = { ...rawItem, x: sx(rawItem.x), y: sy(rawItem.y) };
      let spr;
      if (item.type === 'civil') {
        const sh = this.add.ellipse(item.x, item.y + 1, 12, 5, 0x0f0e17, 0.35).setDepth(computeEntityDepth(item.y, 0, -2));
        this.mapGroup.add(sh);
        spr = this.add.sprite(item.x, item.y, 'npc_random', 0).setOrigin(0.5, 0.85).setTint(0x66ccff).setDepth(computeEntityDepth(item.y));
        const aura = this.add.circle(item.x, item.y - 8, 12, PALETTE.CYAN, 0.28).setDepth(computeEntityDepth(item.y, 0, 1));
        this.mapGroup.add(aura);
        item._aura = aura;
        item._shadow = sh;
      } else if (item.type === 'mercado_boleto' || (item.type === 'boleto_rescue' && !this.ep2.boletoFreed)) {
        spr = this.add.sprite(item.x, item.y, 'npc_boleto', 0).setScale(1.0).setOrigin(0.5, 0.85).setDepth(computeEntityDepth(item.y));
      } else if (item.type === 'side3_avenida_clara') {
        const sh = this.add.ellipse(item.x, item.y + 1, 14, 6, 0x0f0e17, 0.4).setDepth(computeEntityDepth(item.y, 0, -2));
        this.mapGroup.add(sh);
        spr = this.add.sprite(item.x, item.y, 'npc_random', 0).setScale(1.0).setOrigin(0.5, 0.85).setTint(0xffe9c2).setDepth(computeEntityDepth(item.y));
      } else if (hasCustomBg && PAINTED_LANDMARK_TYPES.has(item.type)) {
        // Marco interativo no cenário ilustrado: indicador luminoso sutil que não tampa a arte
        const beaconColor =
          item.type === 'mercado_hack_boleto' || item.type === 'telao_medeiros' || item.type === 'side4_poco_altar' || item.type === 'side4_poco_enter' || item.type === 'side8_subestacao_reward'
            ? PALETTE.CYAN
            : item.type === 'side5_arena_enter'
              ? PALETTE.BRIGHT_RED
              : item.type === 'gerador_forja_oeste' || item.type === 'gerador_forja_leste'
                ? PALETTE.ORANGE
                : PALETTE.BRIGHT_GOLD;
        const ring = this.add.circle(item.x, item.y, 9, beaconColor, 0.16).setDepth(computeEntityDepth(item.y, 0, -1));
        ring.setStrokeStyle(1, beaconColor, 0.78);
        spr = this.add.rectangle(item.x, item.y - 2, 6, 6, beaconColor, 0.94).setAngle(45).setDepth(computeEntityDepth(item.y, 0, 1));
        spr.setStrokeStyle(1, PALETTE.WHITE, 0.88);
        this.tweens.add({ targets: ring, scale: 1.32, alpha: 0.48, duration: 780, yoyo: true, repeat: -1 });
        this.tweens.add({ targets: spr, y: item.y - 6, duration: 720, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.mapGroup.add(ring);
      } else if (item.type === 'estatua_medeiros') {
        spr = this.add.sprite(item.x, item.y, 'boss_medeiros', 0).setScale(1.45).setOrigin(0.5, 0.85).setTint(0x94a3b8).setDepth(computeEntityDepth(item.y));
      } else if (item.type === 'mercado_grimorio_mv') {
        spr = this.add.sprite(item.x, item.y, 'props_objects', item.frame ?? 5).setOrigin(0.5, 0.5).setTint(PALETTE.NEON_VIOLET).setDepth(computeEntityDepth(item.y));
        const aura = this.add.circle(item.x, item.y, 12, PALETTE.NEON_VIOLET, 0.25).setDepth(computeEntityDepth(item.y, 0, -1));
        this.mapGroup.add(aura);
      } else {
        spr = this.add.sprite(item.x, item.y, 'props_objects', item.frame ?? 6).setOrigin(0.5, 0.5).setDepth(computeEntityDepth(item.y));
      }
      this.mapGroup.add(spr);
      this.interactables.push({ ...item, sprite: spr });
    });

    const safe = this.resolveSafeSpawn(def, spawnX, spawnY, s);
    this.saveState.position = { x: safe.x, y: safe.y };
    const px = sx(safe.x);
    const py = sy(safe.y);
    this.player.sprite.setPosition(px, py);
    this.player.groundShadow?.setPosition?.(px, py + 1);
    this.worldPhysics.setEntityElevation(this.player.sprite, 0);
    this.player.setDirection(facing);
    if (this.player.allySprite) {
      this.player.allySprite.setPosition(px - 22, py + 6);
      this.player.allyShadow?.setPosition?.(px - 22, py + 7);
    }
    const isRoomLocked = EP2_ROOM_LOCKED_MAPS.has(mapId);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);
    this.multiverseCam.setMode(
      isRoomLocked ? CAMERA_MODES.ROOM_LOCKED : CAMERA_MODES.OPEN_WORLD_FOLLOW,
      { room: { x: 0, y: 0, width: worldW, height: worldH }, snap: true }
    );
    if (mapId === 'ep2_sesc_patio') {
      // Colapso do Sesc: adrenalina alta desde o início
      this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { intensity: 1.25 });
    } else {
      this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
    }
    this.refreshHud();
    this.triggerMapEntryEvents(mapId, loadToken).catch(() => {
      this.inCutscene = false;
      this.player?.setCutsceneLock?.(false);
    });
  }

  async playScript(lines) {
    const prev = Boolean(this.inCutscene);
    this.inCutscene = true;
    try {
      await this.watcher.playDialogue(lines);
    } finally {
      this.inCutscene = prev;
    }
  }

  // ===========================================================================
  // ABERTURA (CENA 01) & BECO DO LUTO (CENA 02) — EPISÓDIO 2: ACRELÂNDIA EM CAOS
  // ===========================================================================
  async runPrologueCollapseCutscene() {
    this.inCutscene = true;
    this.player.setCutsceneLock(true);
    this.player.setVisible(false);
    const letterbox = CutsceneSystem.createLetterbox(this);
    const fallActors = [];
    const alleyObjs = [];
    let letterboxClosed = false;
    try {
    AudioSystem.playMusic(this, 'ep2_cinzas');

    // Abertura visual: Fenda dimensional se rasga no céu e os 7 amigos despencam direto em Acrelândia!
    const px = this.player.sprite.x;
    const py = this.player.sprite.y;
    const riftOuter = this.add.ellipse(px, py - 92, 10, 4, PALETTE.NEON_VIOLET, 0.85).setDepth(8500);
    riftOuter.setStrokeStyle(2, PALETTE.CYAN, 1);
    const riftCore = this.add.ellipse(px, py - 92, 6, 2, PALETTE.WHITE, 0.95).setDepth(8501);
    AudioSystem.playMirrorBreak(this);
    this.cameras.main.flash(240, 185, 110, 255);
    this.tweens.add({ targets: riftOuter, scaleX: 7.5, scaleY: 4.5, duration: 360, ease: 'Back.easeOut' });
    this.tweens.add({ targets: riftCore, scaleX: 6.0, scaleY: 3.0, duration: 360, ease: 'Back.easeOut' });
    await new Promise((r) => this.time.delayedCall(380, r));

    const fallLayout = [
      { key: 'marcelo_lima', dx: 0, dy: 0 },
      { key: 'hero_acerola', dx: -26, dy: 8 },
      { key: 'hero_jason', dx: 26, dy: 8 },
      { key: 'hero_marya', dx: -44, dy: -6 },
      { key: 'hero_alves', dx: 44, dy: -6 },
      { key: 'hero_andrey', dx: -16, dy: -16 },
      { key: 'hero_mv', dx: 18, dy: -16 },
    ];
    fallLayout.forEach((cfg, idx) => {
      const spr = this.add.sprite(px + cfg.dx * 0.25, py - 92, cfg.key, 0)
        .setOrigin(0.5, 0.85)
        .setDepth(8450 + idx)
        .setAngle(idx % 2 === 0 ? -35 : 35);
      this.tweens.add({
        targets: spr,
        x: px + cfg.dx,
        y: py + cfg.dy,
        angle: 0,
        duration: 540,
        delay: idx * 75,
        ease: 'Bounce.easeOut',
        onComplete: () => {
          AudioSystem.playHit(this);
          this.cameras.main.shake(90, 0.006);
          const dust = this.add.ellipse(px + cfg.dx, py + cfg.dy + 2, 18, 7, 0xd4c3a3, 0.65).setDepth(8440);
          this.tweens.add({ targets: dust, scaleX: 1.8, alpha: 0, duration: 300, onComplete: () => dust.destroy() });
        },
      });
      fallActors.push(spr);
    });

    await new Promise((r) => this.time.delayedCall(1250, r));
    // Fenda se fecha no céu sobre Acrelândia
    this.tweens.add({
      targets: [riftOuter, riftCore],
      scaleX: 0.1,
      scaleY: 0.1,
      alpha: 0,
      duration: 320,
      onComplete: () => { riftOuter.destroy(); riftCore.destroy(); },
    });

    // Estátua metálica de Medeiros + fumaça + Bots patrulhando (Cena 01)
    await this.watcher.triggerWatcher('ep2_prologo_abertura');
    await this.watcher.playDialogue(EP2_CENA01_PRACA_CAOS);
    fallActors.forEach((s) => s.destroy());
    this.player.setVisible(true);
    this.ep2.cena01PracaAberturaDone = true;

    // Transição dramática para o Beco Escuro (Cena 02 — O Luto e a explosão de Mv)
    AudioSystem.playMusic(this, 'ep2_luto');
    const addAlley = (o, d = 10605) => { alleyObjs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    addAlley(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0a0914, 1).setOrigin(0, 0), 10600);
    const alleyGfx = addAlley(this.add.graphics(), 10602);
    // Céu em brasas ao fundo da saída do beco
    alleyGfx.fillStyle(0x2a1426, 1);
    alleyGfx.fillRect(96, 22, GAME_WIDTH - 192, 92);
    alleyGfx.fillStyle(0x6b2218, 0.55);
    alleyGfx.fillRect(96, 68, GAME_WIDTH - 192, 46);
    // Paredes de tijolos dos dois lados do beco
    alleyGfx.fillStyle(0x1a1826, 1);
    alleyGfx.fillRect(0, 22, 98, 128);
    alleyGfx.fillRect(GAME_WIDTH - 98, 22, 98, 128);
    alleyGfx.lineStyle(1, 0x2c2840, 0.7);
    for (let by = 32; by < 142; by += 12) {
      alleyGfx.lineBetween(0, by, 96, by);
      alleyGfx.lineBetween(GAME_WIDTH - 96, by, GAME_WIDTH, by);
    }
    // Chão de concreto rachado + caçamba no canto
    alleyGfx.fillStyle(0x20222f, 1);
    alleyGfx.fillRect(0, 114, GAME_WIDTH, 126);
    alleyGfx.fillStyle(0x2c3b34, 1);
    alleyGfx.fillRect(18, 92, 54, 34);
    alleyGfx.lineStyle(1, 0x111318, 0.9);
    alleyGfx.strokeRect(18, 92, 54, 34);
    // Poste com cone de luz âmbar piscando
    const lampGlow = addAlley(this.add.triangle(centerX(), 94, 0, 112, 46, 0, 92, 112, 0xf5a623, 0.14), 10604);
    this.tweens.add({ targets: lampGlow, alpha: 0.05, duration: 220, yoyo: true, repeat: -1, repeatDelay: 1400 });
    // Cinzas caindo no beco
    for (let c = 0; c < 14; c += 1) {
      const ash = addAlley(this.add.rectangle((c * 31) % GAME_WIDTH, 24 + (c * 13) % 110, 2, 2, 0xcbd5e1, 0.55), 10615);
      this.tweens.add({ targets: ash, y: ash.y + 38, x: ash.x - 10, alpha: 0.1, duration: 1500 + (c % 3) * 300, repeat: -1 });
    }
    // Elenco no beco + pequeno gato siamês junto ao Mv
    const mvActor = addAlley(this.add.sprite(centerX() - 44, 132, 'hero_mv', 0).setScale(1.65), 10610);
    const catGfx = addAlley(this.add.graphics(), 10611);
    catGfx.fillStyle(0xe8dcc4, 1);
    catGfx.fillRect(centerX() - 66, 139, 9, 6);
    catGfx.fillCircle(centerX() - 65, 136, 3);
    catGfx.fillStyle(0x3b2a1e, 1);
    catGfx.fillRect(centerX() - 68, 135, 3, 2);
    addAlley(this.add.sprite(centerX() - 8, 132, 'marcelo_lima', 0).setScale(1.65), 10610);
    addAlley(this.add.sprite(centerX() + 28, 132, 'hero_marya', 0).setScale(1.65), 10610);
    addAlley(this.add.sprite(centerX() + 64, 130, 'hero_jason', 0).setScale(1.5), 10608);
    addAlley(this.add.sprite(centerX() - 82, 130, 'hero_alves', 0).setScale(1.5), 10608);

    await this.watcher.playDialogue(EP2_CENA02_BECO_LUTO.slice(0, 5));
    // Explosão emocional de Mv: tremor + recuo rápido + pulso roxo
    this.cameras.main.shake(180, 0.008);
    this.tweens.add({ targets: mvActor, x: centerX() - 52, duration: 140, yoyo: true });
    await this.watcher.playDialogue(EP2_CENA02_BECO_LUTO.slice(5));

    alleyObjs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    alleyObjs.length = 0;
    await letterbox.close();
    letterboxClosed = true;
    AudioSystem.playMusic(this, resolveEp2MapTrack(this.currentMapId, this.ep2));

    this.ep2.cena02BecoLutoDone = true;
    this.ep2.prologoConcluido = true;
    this.ep2.pracaIntroSeen = true;
    this.player.combatUnlocked = true;
    this.player.setCutsceneLock(false);
    this.inCutscene = false;
    this.syncSaveState();
    SaveSystem.persist(this.saveState);

    await this.watcher.triggerWatcher('ep2_furtividade_praca');
    this.refreshHud();
    } finally {
      fallActors.forEach((s) => s?.destroy?.());
      alleyObjs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
      if (!letterboxClosed) {
        await letterbox.close();
      }
      this.player?.setVisible?.(true);
      this.player?.setCutsceneLock?.(false);
      this.inCutscene = false;
    }
  }

  async triggerMapEntryEvents(mapId, loadToken = this._mapLoadToken) {
    const isStale = () => loadToken !== this._mapLoadToken || !this.sys?.isActive?.();
    // Cenas 01 & 02: Abertura na Praça do Caos + Beco do Luto
    if (mapId === 'ep2_praca_central' && !this.ep2.cena02BecoLutoDone) {
      await this.runPrologueCollapseCutscene();
      return;
    }

    // Cena 05: Encontro com Lipe, o Mago (35 anos, não jogável) perto da estátua de Medeiros
    if (mapId === 'ep2_praca_central' && this.ep2.cena04CapelaAlvesDone && !this.ep2.cena05LipePracaDone) {
      this.inCutscene = true;
      this.player.setCutsceneLock(true);
      const s = this.mapScale || 1;
      const vortex = this.add.circle(Math.round(184 * s), Math.round(92 * s), 22, PALETTE.NEON_VIOLET, 0.55).setDepth(8400);
      vortex.setStrokeStyle(2, 0xe879f9, 0.95);
      const lipe = this.add.sprite(Math.round(184 * s), Math.round(94 * s), 'npc_lipe', 0).setOrigin(0.5, 0.85).setDepth(8410);
      try {
        AudioSystem.playPact(this);
        this.cameras.main.flash(220, 195, 110, 255);

        await this.watcher.playDialogue(EP2_CENA05_LIPE_PRACA);

        AudioSystem.playPact(this);
        this.ep2.cena05LipePracaDone = true;
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        UIBuilder.showToast(this, 'Desça ao Mercado Negro (Oeste da Praça)!', PALETTE.BRIGHT_GOLD, 52);
        this.refreshHud();
      } finally {
        vortex?.destroy?.();
        lipe?.destroy?.();
        this.inCutscene = false;
        this.player?.setCutsceneLock?.(false);
      }
      return;
    }

    // Cena 04: Capela em Ruínas — Alves Solo vs Demônio da Dúvida
    if (mapId === 'ep2_igreja_abrigo' && !this.ep2.cena04CapelaAlvesDone) {
      await AlvesFaithDuelMinigame.run(this);
      this.ep2.cena04CapelaAlvesDone = true;
      this.party.fullHealSquad();
      this.syncSaveState();
      SaveSystem.persist(this.saveState);
      UIBuilder.showToast(this, 'Fé sustentada! Volte para a Praça Central!', PALETTE.BRIGHT_GOLD, 52);
      this.refreshHud();
      return;
    }

    // Cena 06: Mercado Negro Subterrâneo — Resgate de Boleto (4 Guardas de Elite OU Hack do Acerola)
    if (mapId === 'ep2_mercado' && !this.ep2.cena06MercadoBoletoDone) {
      await this.playScript(EP2_CENA06_BOLETO_CHAMADO);
      await this.watcher.triggerWatcher('ep2_mercado_boleto');
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('mercado_guardas_boleto', [
        new Bot_Medeiros_Batedor(this, 232, 62),
        new Bot_Medeiros_Batedor(this, 224, 140),
        new Bot_Medeiros_Atirador(this, 276, 132),
        new Bot_Medeiros_Blindado(this, 268, 72),
      ]);
      return;
    }

    // Expansão Cerco ao Templo — Bairro Norte (Emboscada pesada de 5 Bots)
    if (mapId === 'ep2_bairro_norte' && !this.ep2.bairroNorteCleared) {
      await this.playScript(EP2_EXPAND_BAIRRO_NORTE);
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('bairro_norte_wave', [
        new Bot_Medeiros_Batedor(this, 108, 128),
        new Bot_Medeiros_Batedor(this, 256, 128),
        new Bot_Medeiros_Atirador(this, 118, 166),
        new Bot_Medeiros_Atirador(this, 248, 166),
        new Bot_Medeiros_Blindado(this, 184, 118),
      ]);
      return;
    }

    // Expansão Cerco ao Templo — Átrio do Templo-Pirâmide (2 Ondas consecutivas)
    if (mapId === 'ep2_prefeitura_saguao' && !this.ep2.atrioTemploCleared) {
      await this.playScript(EP2_EXPAND_ATRIO_TEMPLO);
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('atrio_wave_1', [
        new Bot_Medeiros_Batedor(this, 96, 102),
        new Bot_Medeiros_Batedor(this, 284, 102),
        new Bot_Medeiros_Atirador(this, 192, 92),
        new Bot_Medeiros_Blindado(this, 192, 134),
      ]);
      return;
    }

    // Expansão Cerco ao Templo — Gerador da Forja Oeste (Mini-Chefe Sentinela + 2 Atiradores)
    if (mapId === 'ep2_prefeitura_galeria' && !this.ep2.geradorOesteDone && !this.worldState.isSectorCleared('gerador_oeste_wave')) {
      await this.playScript(EP2_EXPAND_GERADOR_OESTE);
      AudioSystem.playMusic(this, 'ep2_boss_forja');
      this.spawnWave('gerador_oeste_wave', [
        new MiniBoss_Sentinela_Forja(this, 178, 120, { name: 'Sentinela da Forja Oeste', maxHp: 580 }),
        new Bot_Medeiros_Atirador(this, 146, 86),
        new Bot_Medeiros_Atirador(this, 146, 158),
      ]);
      return;
    }

    // Expansão Cerco ao Templo — Gerador da Forja Leste (3 Criaturas das Fendas + 2 Blindados)
    if (mapId === 'ep2_prefeitura_porao' && !this.ep2.geradorLesteDone && !this.worldState.isSectorCleared('gerador_leste_wave')) {
      await this.playScript(EP2_EXPAND_GERADOR_LESTE);
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('gerador_leste_wave', [
        new Criaturas_Fendas(this, 212, 86),
        new Criaturas_Fendas(this, 246, 120),
        new Criaturas_Fendas(this, 212, 158),
        new Bot_Medeiros_Blindado(this, 174, 98),
        new Bot_Medeiros_Blindado(this, 174, 148),
      ]);
      return;
    }

    // Missão Secundária 1 — Casa da Variante do Lima
    if (mapId === 'ep2_casa_lima' && !this.ep2.sideCasaLimaDone && !this.worldState.isSectorCleared('side1_casa_lima_wave')) {
      await this.playScript(EP2_SIDE1_CASA_LIMA_INTRO);
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('side1_casa_lima_wave', [
        new Criaturas_Fendas(this, 114, 108),
        new Criaturas_Fendas(this, 268, 108),
        new Criaturas_Fendas(this, 192, 92),
        new Rastejador_Estatica(this, 192, 138),
      ]);
      return;
    }

    // Missão Secundária 2 — Hospital Regional (2 Ondas pesadas)
    if (mapId === 'ep2_hospital' && !this.ep2.sideHospitalDone && !this.worldState.isSectorCleared('side2_hospital_wave2')) {
      await this.playScript(EP2_SIDE2_HOSPITAL_INTRO);
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('side2_hospital_wave1', [
        new Bot_Medeiros_Batedor(this, 146, 92),
        new Bot_Medeiros_Batedor(this, 146, 154),
        new Bot_Medeiros_Atirador(this, 256, 92),
        new Bot_Medeiros_Atirador(this, 256, 154),
      ]);
      return;
    }

    // Missão Secundária 4 — Poço dos Desejos (4 Rastejadores + Guardião Alfa)
    if (mapId === 'ep2_poco_caverna' && !this.ep2.sidePocoDone && !this.worldState.isSectorCleared('side4_poco_wave')) {
      await this.playScript(EP2_SIDE4_POCO_INTRO);
      AudioSystem.playMusic(this, 'ep2_boss_forja');
      this.spawnWave('side4_poco_wave', [
        new Rastejador_Estatica(this, 88, 86),
        new Rastejador_Estatica(this, 292, 86),
        new Rastejador_Estatica(this, 88, 156),
        new Rastejador_Estatica(this, 292, 156),
        new MiniBoss_Sentinela_Forja(this, 192, 126, { name: 'Guardião do Poço Alfa', maxHp: 480, tint: 0x66ccff }),
      ]);
      return;
    }

    // Missão Secundária 5 — Arena de Elite (3 Ondas consecutivas sem pausa)
    if (mapId === 'ep2_praca_guerra' && !this.ep2.sideArenaEliteDone && !this.worldState.isSectorCleared('side5_arena_wave3')) {
      await this.playScript(EP2_SIDE5_ARENA_INTRO);
      AudioSystem.playMusic(this, 'ep2_sabotagem');
      this.spawnWave('side5_arena_wave1', [
        new Bot_Medeiros_Batedor(this, 88, 62),
        new Bot_Medeiros_Batedor(this, 292, 62),
        new Bot_Medeiros_Batedor(this, 184, 52),
        new Bot_Medeiros_Atirador(this, 96, 148),
        new Bot_Medeiros_Atirador(this, 284, 148),
      ]);
      return;
    }

    // Missão Secundária 6 — Delegacia de Acrelândia (2 Ondas + Sargento de Ferro)
    if (mapId === 'ep2_delegacia' && !this.ep2.sideDelegaciaDone && !this.worldState.isSectorCleared('side6_delegacia_wave2')) {
      await this.playScript(EP2_SIDE6_DELEGACIA_INTRO);
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('side6_delegacia_wave1', [
        new Bot_Medeiros_Batedor(this, 96, 102),
        new Bot_Medeiros_Batedor(this, 284, 102),
        new Bot_Medeiros_Batedor(this, 192, 92),
        new Bot_Medeiros_Atirador(this, 124, 138),
        new Bot_Medeiros_Atirador(this, 260, 138),
      ]);
      return;
    }

    // Missão Secundária 7 — Rodoviária / Estação de Ônibus (2 Ondas de Refugiados)
    if (mapId === 'ep2_estacao_onibus' && !this.ep2.sideEstacaoDone && !this.worldState.isSectorCleared('side7_estacao_wave2')) {
      await this.playScript(EP2_SIDE7_ESTACAO_INTRO);
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('side7_estacao_wave1', [
        new Bot_Medeiros_Batedor(this, 148, 86),
        new Bot_Medeiros_Batedor(this, 148, 152),
        new Criaturas_Fendas(this, 232, 86),
        new Criaturas_Fendas(this, 232, 152),
        new Bot_Medeiros_Atirador(this, 294, 118),
      ]);
      return;
    }

    // Missão Secundária 8 — Subestação Elétrica (4 Núcleos + 2 Ondas)
    if (mapId === 'ep2_subestacao' && !this.ep2.sideSubestacaoDone && !this.worldState.isSectorCleared('side8_subestacao_wave2')) {
      await this.playScript(EP2_SIDE8_SUBESTACAO_INTRO);
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('side8_subestacao_wave1', [
        new TransmissorFugaTarget(this, 94, 86),
        new TransmissorFugaTarget(this, 76, 148),
        new TransmissorFugaTarget(this, 290, 86),
        new TransmissorFugaTarget(this, 308, 148),
        new Rastejador_Estatica(this, 192, 108),
        new Bot_Medeiros_Atirador(this, 238, 132),
      ]);
      return;
    }

    // Missão Secundária 9 — Escola Abandonada (Ecos do Sesc + Mini-Chefe Eco do Medo)
    if (mapId === 'ep2_escola_velha' && !this.ep2.sideEscolaDone && !this.worldState.isSectorCleared('side9_escola_wave')) {
      await this.playScript(EP2_SIDE9_ESCOLA_INTRO);
      AudioSystem.playMusic(this, 'ep2_boss_forja');
      this.spawnWave('side9_escola_wave', [
        new MiniBoss_Sentinela_Forja(this, 192, 118, { name: 'Eco do Medo', maxHp: 550, tint: 0xa855f7 }),
        new Criaturas_Fendas(this, 102, 92),
        new Criaturas_Fendas(this, 102, 156),
        new Criaturas_Fendas(this, 256, 92),
        new Criaturas_Fendas(this, 256, 156),
      ]);
      return;
    }

    // Missão Secundária 10 — Túneis de Contrabando / Esgoto (2 Ondas Subterrâneas)
    if (mapId === 'ep2_esgoto_mercado' && !this.ep2.sideEsgotoDone && !this.worldState.isSectorCleared('side10_esgoto_wave2')) {
      await this.playScript(EP2_SIDE10_ESGOTO_INTRO);
      AudioSystem.playMusic(this, 'ep2_bots');
      this.spawnWave('side10_esgoto_wave1', [
        new Rastejador_Estatica(this, 96, 112),
        new Rastejador_Estatica(this, 272, 112),
        new Rastejador_Estatica(this, 184, 88),
        new Criaturas_Fendas(this, 128, 152),
        new Criaturas_Fendas(this, 244, 152),
      ]);
      return;
    }

    // Expansão Cerco ao Templo — Antecâmara da Forja (Guardião Supremo sobre a ponte vulcânica!)
    if (mapId === 'ep2_torre_forja' && !this.ep2.antecamaraCleared) {
      await this.playScript(EP2_EXPAND_ANTECAMARA);
      AudioSystem.playMusic(this, 'ep2_boss_forja');
      this.spawnWave('antecamara_wave', [
        new MiniBoss_Sentinela_Forja(this, 192, 80, { name: 'Guardião Supremo da Forja', maxHp: 680, tint: 0xd946ef }),
        new Bot_Medeiros_Blindado(this, 154, 104),
        new Bot_Medeiros_Blindado(this, 230, 104),
        new Bot_Medeiros_Atirador(this, 154, 138),
        new Bot_Medeiros_Atirador(this, 230, 138),
      ]);
      return;
    }

    // Cena 10: Templo-Pirâmide — Salão do Trono (Chefe Final: Medeiros, Tirano da Forja — 3 Fases, 1850 HP)
    if (mapId === 'ep2_prefeitura_sala' && !this.ep2.medeiros_boss_defeated) {
      await this.startMedeirosTempleBoss(1);
    }
  }

  async startMedeirosTempleBoss(startPhase = 1) {
    this.medeirosCheckpointPhase = startPhase;
    if (startPhase === 1) {
      await this.playScript(EP2_CENA10_MEDEIROS_INTRO);
      await this.watcher.triggerWatcher('ep2_medeiros_forja');
    }
    AudioSystem.playMusic(this, 'ep2_boss_forja');
    AudioSystem.setMusicRate(this, startPhase === 3 ? 1.07 : startPhase === 2 ? 1.03 : 1.0);
    const medeiros = new Boss_Medeiros_Forja(this, 192, 94, { startPhase });
    const list = [medeiros];
    if (startPhase === 1) {
      list.push(new Bot_Medeiros_Blindado(this, 118, 120), new Bot_Medeiros_Atirador(this, 266, 120));
    } else if (startPhase === 3) {
      list.push(new Criaturas_Fendas(this, 118, 120), new Bot_Medeiros_Atirador(this, 266, 120));
    }
    this.spawnWave('cena10_medeiros_boss', list);
    if (startPhase === 2) {
      this.party.teamEnergy = 100;
      this.refreshHud();
      UIBuilder.showToast(this, 'Fase 2: Use [R] Pacto Demoníaco + Canhão de Mv!', PALETTE.NEON_VIOLET, 52);
    } else if (startPhase === 3) {
      UIBuilder.showToast(this, 'Fase 3: Fúria da Forja! Desvie dos meteoros de plasma!', PALETTE.BRIGHT_RED, 52);
    }
  }

  async onMedeirosPhase2Overload(boss) {
    this.medeirosCheckpointPhase = 2;
    this.party.teamEnergy = 100;
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.refreshHud();
    // Eleva sutilmente o ritmo na Fase 2 (Sobrecarga da Forja + Pacto de Mv)
    AudioSystem.setMusicRate(this, 1.03);
    this.inCutscene = true;
    try {
      await this.playScript(EP2_CENA10_MEDEIROS_FASE2);
      await this.watcher.triggerWatcher('ep2_medeiros_fase2', { force: true });
      UIBuilder.showToast(this, 'PRESSIONE [R] ou [7]+[V] (Pacto + Canhão de Mv)!', PALETTE.NEON_VIOLET, 54);
    } finally {
      this.inCutscene = false;
    }
  }

  async onMedeirosPhase3Enrage(boss) {
    this.medeirosCheckpointPhase = 3;
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.cameras.main.shake(300, 0.014);
    this.cameras.main.flash(240, 255, 80, 60);
    // Acelera o andamento da batalha na Fase 3 (Fúria da Forja — estilo SNES final boss!)
    AudioSystem.setMusicRate(this, 1.07);
    this.inCutscene = true;
    try {
      await this.playScript(EP2_CENA10_MEDEIROS_FASE3);
      if (this.currentMapId === 'ep2_prefeitura_sala' && this.inBattle) {
        // Reforço da Fase 3 para manter a pressão alta!
        const s = this.mapScale || 1;
        const extra1 = new Criaturas_Fendas(this, Math.round(108 * s), Math.round(118 * s));
        const extra2 = new Bot_Medeiros_Atirador(this, Math.round(276 * s), Math.round(118 * s));
        [extra1, extra2].forEach((e) => {
          this.worldPhysics.registerEntity(e.sprite, 0);
          this.enemies.push(e);
        });
        UIBuilder.showToast(this, 'FASE 3: FÚRIA DA FORJA! Desvie dos meteoros e espirais!', PALETTE.BRIGHT_RED, 54);
      }
    } finally {
      this.inCutscene = false;
    }
  }

  onMedeirosArmorBreakAttempt(boss) {
    if (!boss || !boss.alive || !boss.armorShielded) return;
    // Gasta 1 carga do Canhão de Sucata (STATE_MV_AMMO: 2 -> 1) e rompe a armadura da forja!
    const nextAmmo = Math.max(1, (this.ep2.STATE_MV_AMMO ?? 2) - 1);
    this.worldState.setMvAmmo(nextAmmo);
    SaveSystem.setMvAmmo(nextAmmo);
    boss.breakForgeArmor();
    AudioSystem.playExplosion(this);
    this.cameras.main.flash(260, 217, 70, 239);
    this.cameras.main.shake(320, 0.016);
    UIBuilder.showToast(this, `Armadura rompida com Pacto + Canhão! (${nextAmmo} carga restante)`, PALETTE.NEON_VIOLET, 52);
    this.syncSaveState();
    this.refreshHud();
  }

  spawnWave(tag, list, opts = {}) {
    this.battleTag = tag;
    this.inBattle = true;
    const s = opts.alreadyScaled ? 1 : (this.mapScale || 1);
    list.forEach((e) => {
      if (s !== 1 && e.sprite) {
        e.sprite.setPosition(Math.round(e.sprite.x * s), Math.round(e.sprite.y * s));
        e.sprite.setDepth(computeEntityDepth(e.sprite.y));
      }
      this.worldPhysics.registerEntity(e.sprite, 0);
      this.enemies.push(e);
    });
    const isBoss = list.some((e) => e.isBoss);
    this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { isBoss });
  }

  onSpecialUsedInWorld(kind, pos) {
    // Cena 06: Acerola hackeia a tranca magnética da cela de Boleto no Mercado Negro!
    if (this.currentMapId === 'ep2_mercado' && !this.ep2.cena06MercadoBoletoDone && kind === 'acerola_hack') {
      const lock = this.interactables.find((i) => i.type === 'mercado_hack_boleto');
      const hackRadius = Math.round(84 * (this.mapScale || 1));
      if (lock && Phaser.Math.Distance.Between(pos.x, pos.y, lock.x, lock.y) <= hackRadius) {
        this.freeBoletoInMercadoNegro();
      }
    }
  }

  async freeBoletoInMercadoNegro() {
    if (this.ep2.cena06MercadoBoletoDone) return;
    // Limpa eventuais guardas restantes se liberado via Hack do Acerola
    this.enemies.forEach((e) => { if (e.alive) { e.alive = false; e.hpBarGfx?.destroy?.(); e.sprite?.destroy?.(); } });
    this.enemies = [];
    this.inBattle = false;
    this.battleTag = null;
    AudioSystem.playMusic(this, 'ep2_mercado');
    AudioSystem.playConfirm(this);
    this.cameras.main.flash(220, 120, 255, 160);

    this.ep2.cena06MercadoBoletoDone = true;
    this.ep2.boletoFreed = true;
    this.worldState.setBoletoAllyActive(true);
    await this.playScript(EP2_CENA06_BOLETO_RESGATE);
    this.syncSaveState();
    SaveSystem.persist(this.saveState);
    UIBuilder.showToast(this, 'Boleto aliado! Explore a Alcova do Mercado Negro (Sudoeste)!', PALETTE.BRIGHT_GOLD, 52);
    this.refreshHud();
  }

  async onWaveCleared(tag) {
    this.inBattle = false;
    this.battleTag = null;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
    this.worldState.markSectorCleared(tag, 1);

    const hasFollowUpWave =
      tag === 'side6_delegacia_wave1' ||
      tag === 'side7_estacao_wave1' ||
      tag === 'side8_subestacao_wave1' ||
      tag === 'side10_esgoto_wave1' ||
      tag === 'atrio_wave_1' ||
      tag === 'side2_hospital_wave1' ||
      tag === 'side5_arena_wave1' ||
      tag === 'side5_arena_wave2' ||
      tag === 'cena10_medeiros_boss';

    if (!hasFollowUpWave) {
      AudioSystem.setMusicRate(this, 1.0);
      AudioSystem.playMusic(this, resolveEp2MapTrack(this.currentMapId, this.ep2));
    }

    if (tag === 'praca_stealth_drones') {
      UIBuilder.showToast(this, 'Patrulha derrubada! Siga até a Capela em Ruínas (Leste).', PALETTE.CYAN, 48);
    } else if (tag === 'mercado_guardas_boleto') {
      await this.freeBoletoInMercadoNegro();
    } else if (tag === 'cena07_pact_ambush') {
      this.ep2.cena07PactAmbushDone = true;
      // Reação inicial 1: o grupo nota a fumaça roxa e o frio estranho vindo do canhão de Mv!
      if (!this.ep2.pactoNotado1Done) {
        this.ep2.pactoNotado1Done = true;
        await this.playScript(EP2_PACTO_NOTADO_1);
      }
      SaveSystem.persist(this.saveState);
      UIBuilder.showToast(this, 'Criaturas dissipadas! Fale com Boleto no Esconderijo da Resistência!', PALETTE.BRIGHT_GOLD, 50);
    } else if (tag === 'bairro_norte_wave') {
      this.ep2.bairroNorteCleared = true;
      // Reação inicial 2: Jason, Andrey e Acerola notam a aura roxa idêntica à Forja de Medeiros!
      if (this.ep2.mv_grimoire_pact && !this.ep2.pactoNotado2Done) {
        this.ep2.pactoNotado2Done = true;
        await this.playScript(EP2_PACTO_NOTADO_2);
      }
      SaveSystem.persist(this.saveState);
      UIBuilder.showToast(this, 'Bairro Norte liberado! Explore a Casa do Lima, Delegacia ou suba ao Templo!', PALETTE.BRIGHT_GOLD, 52);
    } else if (tag === 'antecamara_wave') {
      this.ep2.antecamaraCleared = true;
      // Reação inicial 3: Alves e Lima confrontam Mv suavemente antes de abrir o Salão do Trono!
      if (!this.ep2.pactoNotado3Done) {
        this.ep2.pactoNotado3Done = true;
        await this.playScript(EP2_PACTO_NOTADO_3);
      }
      SaveSystem.persist(this.saveState);
      UIBuilder.showToast(this, 'Guardião Supremo derrotado! Avance ao Norte para enfrentar Medeiros!', PALETTE.BRIGHT_RED, 54);
    } else if (tag === 'side6_delegacia_wave1') {
      AudioSystem.playMusic(this, 'ep2_boss_forja');
      UIBuilder.showToast(this, 'DELEGACIA — ONDA 2/2! Sargento de Ferro + 2 Blindados!', PALETTE.BRIGHT_RED, 48);
      this.spawnWave('side6_delegacia_wave2', [
        new MiniBoss_Sentinela_Forja(this, 192, 100, { name: 'Sargento de Ferro', maxHp: 540, tint: 0x60a5fa }),
        new Bot_Medeiros_Blindado(this, 108, 134),
        new Bot_Medeiros_Blindado(this, 276, 134),
      ]);
      return;
    } else if (tag === 'side6_delegacia_wave2') {
      UIBuilder.showToast(this, 'Delegacia limpa! Abra o Arsenal [E] ao norte para equipar os coletes!', PALETTE.LIME, 50);
    } else if (tag === 'side7_estacao_wave1') {
      AudioSystem.playMusic(this, 'ep2_bots');
      UIBuilder.showToast(this, 'RODOVIÁRIA — ONDA 2/2! Reforço blindado na plataforma!', PALETTE.BRIGHT_RED, 48);
      this.spawnWave('side7_estacao_wave2', [
        new Bot_Medeiros_Blindado(this, 140, 86),
        new Bot_Medeiros_Blindado(this, 140, 152),
        new Bot_Medeiros_Atirador(this, 260, 86),
        new Bot_Medeiros_Atirador(this, 260, 152),
        new Criaturas_Fendas(this, 210, 104),
        new Criaturas_Fendas(this, 196, 138),
      ]);
      return;
    } else if (tag === 'side7_estacao_wave2') {
      UIBuilder.showToast(this, 'Plataforma segura! Pegue os Suprimentos do Comboio [E] junto ao ônibus!', PALETTE.LIME, 50);
    } else if (tag === 'side8_subestacao_wave1') {
      AudioSystem.playMusic(this, 'ep2_bots');
      UIBuilder.showToast(this, 'SUBESTAÇÃO — ONDA 2/2! Núcleos quebrados, derrube os blindados!', PALETTE.BRIGHT_RED, 48);
      this.spawnWave('side8_subestacao_wave2', [
        new Bot_Medeiros_Blindado(this, 138, 92),
        new Bot_Medeiros_Blindado(this, 138, 148),
        new Rastejador_Estatica(this, 232, 92),
        new Rastejador_Estatica(this, 232, 148),
        new Rastejador_Estatica(this, 192, 118),
      ]);
      return;
    } else if (tag === 'side8_subestacao_wave2') {
      UIBuilder.showToast(this, 'Subestação controlada! Use o Console [E] ao norte!', PALETTE.CYAN, 50);
    } else if (tag === 'side9_escola_wave') {
      UIBuilder.showToast(this, 'Eco purificado! Examine o Quadro Escolar [E]!', PALETTE.BRIGHT_GOLD, 50);
    } else if (tag === 'side10_esgoto_wave1') {
      AudioSystem.playMusic(this, 'ep2_bots');
      UIBuilder.showToast(this, 'TÚNEIS — ONDA 2/2! Mais Criaturas das Fendas e Blindados!', PALETTE.BRIGHT_RED, 48);
      this.spawnWave('side10_esgoto_wave2', [
        new Bot_Medeiros_Blindado(this, 116, 128),
        new Bot_Medeiros_Blindado(this, 256, 128),
        new Criaturas_Fendas(this, 96, 86),
        new Criaturas_Fendas(this, 276, 86),
        new Criaturas_Fendas(this, 184, 102),
      ]);
      return;
    } else if (tag === 'side10_esgoto_wave2') {
      UIBuilder.showToast(this, 'Túneis limpos! Fale com o Armeiro da Resistência [E]!', PALETTE.LIME, 50);
    } else if (tag === 'atrio_wave_1') {
      AudioSystem.playMusic(this, 'ep2_bots');
      UIBuilder.showToast(this, 'ONDA 2/2 NO ÁTRIO! Reforços blindados chegando!', PALETTE.BRIGHT_RED, 48);
      this.spawnWave('atrio_wave_2', [
        new Bot_Medeiros_Blindado(this, 106, 98),
        new Bot_Medeiros_Blindado(this, 276, 98),
        new Bot_Medeiros_Atirador(this, 128, 148),
        new Bot_Medeiros_Atirador(this, 254, 148),
        new Criaturas_Fendas(this, 192, 92),
      ]);
      return;
    } else if (tag === 'atrio_wave_2') {
      this.ep2.atrioTemploCleared = true;
      SaveSystem.persist(this.saveState);
      UIBuilder.showToast(this, 'Átrio limpo! Destrua os 2 Geradores (Galeria Oeste e Porão Leste)!', PALETTE.BRIGHT_GOLD, 52);
    } else if (tag === 'gerador_oeste_wave') {
      UIBuilder.showToast(this, 'Sentinela abatida! Interaja com o Gerador Oeste [E] para destruí-lo!', PALETTE.BRIGHT_GOLD, 50);
    } else if (tag === 'gerador_leste_wave') {
      UIBuilder.showToast(this, 'Porão limpo! Interaja com o Gerador Leste [E] para destruí-lo!', PALETTE.BRIGHT_GOLD, 50);
    } else if (tag === 'side1_casa_lima_wave') {
      UIBuilder.showToast(this, 'Sombras derrotadas! Examine o caderno sobre a mesa [E]!', PALETTE.CYAN, 50);
    } else if (tag === 'side2_hospital_wave1') {
      AudioSystem.playMusic(this, 'ep2_bots');
      UIBuilder.showToast(this, 'HOSPITAL — ONDA 2/2! Blindados e Criatura das Fendas!', PALETTE.BRIGHT_RED, 48);
      this.spawnWave('side2_hospital_wave2', [
        new Bot_Medeiros_Blindado(this, 136, 92),
        new Bot_Medeiros_Blindado(this, 248, 92),
        new Bot_Medeiros_Atirador(this, 256, 152),
        new Criaturas_Fendas(this, 184, 150),
      ]);
      return;
    } else if (tag === 'side2_hospital_wave2') {
      UIBuilder.showToast(this, 'Hospital liberado! Pegue o Capacitor e Poções na Farmácia [E]!', PALETTE.LIME, 50);
    } else if (tag === 'side3_avenida_sabotagem') {
      this.timerEndAt = 0;
      this.ep2.sideAvenidaSulDone = true;
      this.ep2.acerolaUpgrade = true;
      // Atualiza o cenário da Avenida Sul em tempo real (remove torres e bloqueio!)
      const avDef = EP2_MAPS.ep2_avenida_sul;
      if (this.customBgSprite?.active && avDef?.customBgKeyCleared && this.textures.exists(avDef.customBgKeyCleared)) {
        this.cameras.main.flash(260, 220, 255, 220);
        this.customBgSprite.setTexture(avDef.customBgKeyCleared);
      }
      this.party.applyAcerolaDefenseUpgrade();
      this.party.addEnergy(20);
      await this.playScript(EP2_SIDE3_AVENIDA_FIM);
      AudioSystem.playConfirm(this);
      UIBuilder.showToast(this, 'Missão Sec. 3 Concluída! Acerola +40 HP & Armadura Reforçada!', PALETTE.LIME, 54);
      SaveSystem.persist(this.saveState);
    } else if (tag === 'side4_poco_wave') {
      UIBuilder.showToast(this, 'Ninho limpo! Examine a Inscrição Antiga [E] no centro da caverna!', PALETTE.BRIGHT_GOLD, 50);
    } else if (tag === 'side5_arena_wave1') {
      AudioSystem.playMusic(this, 'ep2_sabotagem');
      UIBuilder.showToast(this, 'ARENA DE ELITE — ONDA 2/3! Blindados + Criaturas das Fendas!', PALETTE.BRIGHT_RED, 48);
      this.spawnWave('side5_arena_wave2', [
        new Bot_Medeiros_Blindado(this, 108, 66),
        new Bot_Medeiros_Blindado(this, 268, 66),
        new Criaturas_Fendas(this, 96, 138),
        new Criaturas_Fendas(this, 280, 138),
        new Criaturas_Fendas(this, 184, 52),
      ]);
      return;
    } else if (tag === 'side5_arena_wave2') {
      AudioSystem.playMusic(this, 'ep2_boss_forja');
      UIBuilder.showToast(this, 'ARENA DE ELITE — ONDA FINAL 3/3! Comandante da Elite!', PALETTE.BRIGHT_RED, 50);
      this.spawnWave('side5_arena_wave3', [
        new MiniBoss_Sentinela_Forja(this, 184, 62, { name: 'Comandante da Elite', maxHp: 620, tint: 0xff3355 }),
        new Bot_Medeiros_Blindado(this, 104, 126),
        new Bot_Medeiros_Blindado(this, 268, 126),
        new Bot_Medeiros_Atirador(this, 104, 62),
        new Bot_Medeiros_Atirador(this, 268, 62),
      ]);
      return;
    } else if (tag === 'side5_arena_wave3') {
      UIBuilder.showToast(this, 'ARENA CONQUISTADA! Abra o Baú de Elite [E] no centro!', PALETTE.BRIGHT_GOLD, 54);
    } else if (tag === 'cena10_medeiros_boss') {
      AudioSystem.setMusicRate(this, 1.0);
      AudioSystem.playMusic(this, 'ep2_luto');
      // Garante STATE_MV_AMMO = 1 ao concluir a luta contra Medeiros
      this.worldState.setMvAmmo(1);
      SaveSystem.setMvAmmo(1);
      this.worldState.markMedeirosDefeated();
      await this.playScript(EP2_CENA10_MEDEIROS_DERROTA);
      await this.playEndingAndPostCredits();
    }
    this.syncSaveState();
    this.refreshHud();
  }

  // ===========================================================================
  // CENAS 11, 12, 13, 14 E 3 PÓS-CRÉDITOS (CENAS 15, 16 E 17)
  // ===========================================================================
  async playEndingAndPostCredits() {
    this.inCutscene = true;
    const letterbox = CutsceneSystem.createLetterbox(this);
    let letterboxClosed = false;
    let endLetterbox = null;
    let endLetterboxClosed = false;
    try {

    // Cena 11 — A Fenda do Sesc (eco sombrio do Sesc engolido pelo Vazio)
    AudioSystem.playMusic(this, 'ep2_luto');
    AudioSystem.playMirrorBreak(this);
    this.cameras.main.flash(320, 160, 70, 255);
    await this.watcher.playDialogue(EP2_CENA11_FENDA_SESC);
    this.ep2.cena11FendaSescDone = true;

    // Cena 12 — Descanso antes do Colapso
    await this.watcher.playDialogue(EP2_CENA12_DESCANSO);
    this.ep2.cena12DescansoDone = true;

    await letterbox.close();
    letterboxClosed = true;

    // Cena 13 — Corrida de Extração no Templo-Pirâmide & Sacrifício de Boleto
    await TempleExtractionMinigame.run(this);
    this.inCutscene = true;

    endLetterbox = CutsceneSystem.createLetterbox(this);

    // Cena 14 — Estrada para Fora da Cidade (Céu roxo e vermelho -> 6 sobreviventes sem Boleto)
    const roadObjs = [];
    const addRoad = (o, d = 10895) => { roadObjs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    addRoad(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x16091c, 1).setOrigin(0, 0), 10890);
    const roadGfx = addRoad(this.add.graphics(), 10892);
    roadGfx.fillStyle(0x4c1d95, 0.8);
    roadGfx.fillRect(0, 0, GAME_WIDTH, 86);
    roadGfx.fillStyle(0xb91c1c, 0.65);
    roadGfx.fillRect(0, 56, GAME_WIDTH, 48);
    roadGfx.fillStyle(0xf97316, 0.35);
    roadGfx.fillCircle(centerX(), 98, 44); // pôr do sol em brasas
    roadGfx.fillStyle(0x281726, 1);
    roadGfx.fillRect(0, 102, GAME_WIDTH, 138);
    roadGfx.fillStyle(0x6b3524, 1);
    roadGfx.fillTriangle(centerX(), 102, 34, 240, GAME_WIDTH - 34, 240);
    // Os 6 sobreviventes na estrada (a ausência de Boleto fica visível!)
    ['marcelo_lima', 'hero_acerola', 'hero_jason', 'hero_marya', 'hero_alves', 'hero_mv'].forEach((key, idx) => {
      const sp = addRoad(this.add.sprite(centerX() - 75 + idx * 30, 132 + (idx % 2) * 5, key, 0).setScale(1.15), 10896);
      this.tweens.add({ targets: sp, y: sp.y - 2, duration: 480 + idx * 40, yoyo: true, repeat: -1 });
    });
    for (let e = 0; e < 16; e += 1) {
      const ember = addRoad(this.add.rectangle((e * 29) % GAME_WIDTH, 32 + (e * 17) % 120, 2, 2, 0xff7b3a, 0.8), 10898);
      this.tweens.add({ targets: ember, x: ember.x - 24, y: ember.y - 18, alpha: 0.1, duration: 1400 + (e % 4) * 260, repeat: -1 });
    }

    // Continua o tema emocional do Sacrifício de Boleto sem corte na Estrada Final
    AudioSystem.playMusic(this, 'ep2_sacrificio');
    await this.watcher.playDialogue(EP2_CENA14_ESTRADA_FINAL);
    this.ep2.cena14EstradaFinalDone = true;
    roadObjs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });

    await endLetterbox.close();
    endLetterboxClosed = true;

    // Consolida o estado da Parte 1 de Acrelândia e segue direto para o Ato Final do Episódio 2 (A Frota do Arquiteto)!
    this.ep2.STATE_MV_AMMO = 1;
    this.ep2.mv_grimoire_pact = true;
    this.ep2.mv_corruption_seed = 2;
    this.ep2.boleto_ally_active = false;
    this.ep2.medeiros_boss_defeated = true;
    this.ep2.NEXT_LOCATION = 'Estrada de Fronteira — A Frota do Arquiteto';
    this.ep2.ep2Part1Complete = true;
    this.worldState.syncGlobalsToSave();
    SaveSystem.setMvAmmo(1);
    this.syncSaveState();
    SaveSystem.persist(this.saveState);

    // Cena de transição cinematográfica 16-bit (Estrada de Acrelândia -> Chegada da Frota Orbital, sem corte ao menu)
    AudioSystem.playMusic(this, 'mystery');
    const trObjs = [];
    const addTr = (o, d = 11400) => { trObjs.push(o.setScrollFactor(0).setDepth(d)); return o; };
    addTr(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x07040e, 1).setOrigin(0, 0), 11400);
    const trGfx = addTr(this.add.graphics(), 11402);
    // Céu em brasas + silhueta da Nave-Mãe e 2 caças rasgando o horizonte
    trGfx.fillStyle(0x3b0f2c, 0.78);
    trGfx.fillRect(0, 20, GAME_WIDTH, 112);
    trGfx.fillStyle(0x991b1b, 0.45);
    trGfx.fillRect(0, 86, GAME_WIDTH, 48);
    const mothership = addTr(this.add.triangle(centerX(), 28, 0, 56, 62, 0, 124, 56, 0x110c1f, 0.96).setStrokeStyle(2, PALETTE.BRIGHT_RED, 0.95), 11404);
    const jetL = addTr(this.add.triangle(centerX() - 96, 64, 0, 16, 18, 0, 36, 16, 0x1e293b, 0.95).setStrokeStyle(1.5, PALETTE.NEON_VIOLET, 0.9), 11405);
    const jetR = addTr(this.add.triangle(centerX() + 96, 64, 0, 16, 18, 0, 36, 16, 0x1e293b, 0.95).setStrokeStyle(1.5, PALETTE.NEON_VIOLET, 0.9), 11405);
    this.tweens.add({ targets: mothership, y: 68, duration: 1900, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: jetL, x: centerX() - 62, y: 92, duration: 1700, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: jetR, x: centerX() + 62, y: 92, duration: 1700, ease: 'Quad.easeOut' });
    AudioSystem.playExplosion(this);
    this.cameras.main.shake(320, 0.01);
    const tMain = addTr(UIBuilder.createText(this, centerX(), 156, 'ACRELÂNDIA — ESTRADA DE FRONTEIRA', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 11410,
    }), 11410);
    const tSub = addTr(UIBuilder.createText(this, centerX(), 174, 'A FROTA DO ARQUITETO ROMPE AS NUVENS...', {
      color: PALETTE.BRIGHT_RED, originX: 0.5, depth: 11410,
    }), 11410);
    await new Promise((r) => this.time.delayedCall(2500, r));
    this.cameras.main.fadeOut(380, 0, 0, 0);
    await new Promise((r) => this.time.delayedCall(420, r));
    trObjs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
    SaveSystem.startEpisode3FromCurrent();
    this.scene.start('Ep3AranhaversoScene', { fromEp2Part1: true });
    } finally {
      if (!letterboxClosed) await letterbox.close();
      if (endLetterbox && !endLetterboxClosed) await endLetterbox.close();
      this.inCutscene = false;
    }
  }

  findNearestInteract() {
    let best = null;
    let bestDist = Math.round(34 * Math.min(1.3, this.mapScale || 1));
    this.interactables.forEach((it) => {
      if (!it.sprite?.active) return;
      const d = Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, it.x, it.y);
      if (d < bestDist) {
        bestDist = d;
        best = it;
      }
    });
    return best;
  }

  async handleInteract(item) {
    // Permite Acerola hackear a tranca magnética da cela mesmo durante a luta contra os 2 guardas (Cena 06)!
    if (this.inBattle && item.type !== 'mercado_hack_boleto') {
      UIBuilder.showToast(this, 'Derrote os inimigos do setor primeiro!', PALETTE.BRIGHT_RED, 48);
      return;
    }

    switch (item.type) {
      case 'telao_medeiros':
        this.ep2.cena03TelaoSeen = true;
        await this.playScript(EP2_CENA03_TELAO_MEDEIROS);
        this.syncSaveState();
        this.refreshHud();
        break;

      case 'estatua_medeiros':
        if (!this.ep2.cena04CapelaAlvesDone) {
          UIBuilder.showToast(this, 'Estátua colossal de Medeiros. Cruze a praça até a Capela em Ruínas (Leste).', PALETTE.CYAN, 48);
        } else if (!this.ep2.cena09TelhadoCustoDone) {
          UIBuilder.showToast(this, 'Desça ao Mercado Negro (Oeste) para libertar Boleto e preparar o ataque!', PALETTE.BRIGHT_GOLD, 48);
        } else {
          UIBuilder.showToast(this, 'Siga ao Norte da Praça para invadir o Templo-Pirâmide!', PALETTE.BRIGHT_RED, 48);
        }
        break;

      case 'capela_duelo_alves':
        if (!this.ep2.cena04CapelaAlvesDone) {
          await AlvesFaithDuelMinigame.run(this);
          this.ep2.cena04CapelaAlvesDone = true;
          this.party.fullHealSquad();
          this.syncSaveState();
          SaveSystem.persist(this.saveState);
          this.refreshHud();
        } else {
          this.party.fullHealSquad();
          AudioSystem.playPotion(this);
          UIBuilder.showToast(this, 'Esquadrão recuperou 100% do HP na Capela!', PALETTE.BRIGHT_GOLD, 48);
          this.refreshHud();
        }
        break;

      case 'mercado_hack_boleto':
        if (this.ep2.cena06MercadoBoletoDone) {
          UIBuilder.showToast(this, 'Tranca magnética já desativada!', PALETTE.LIME, 46);
          return;
        }
        if (this.player.getActiveHero().id === 'acerola') {
          await this.freeBoletoInMercadoNegro();
        } else {
          UIBuilder.showToast(this, 'Troque para Acerola [2] para hackear a tranca ou derrote os 4 guardas!', PALETTE.ORANGE, 50);
        }
        break;

      case 'mercado_boleto':
        if (!this.ep2.cena06MercadoBoletoDone) {
          await this.playScript(EP2_CENA06_BOLETO_CHAMADO);
        } else if (!this.ep2.cena07GrimorioMvDone) {
          UIBuilder.showToast(this, 'Mv sentiu algo na Alcova de Contrabando (Sudoeste do Mercado Negro)!', PALETTE.NEON_VIOLET, 50);
        } else if (!this.ep2.cena08ResistenciaDone) {
          await this.playScript(EP2_CENA08_RESISTENCIA);
          this.ep2.cena08ResistenciaDone = true;
          this.syncSaveState();
          SaveSystem.persist(this.saveState);
          UIBuilder.showToast(this, 'Suba ao Telhado do Mercado Negro (Nordeste)!', PALETTE.BRIGHT_GOLD, 50);
          this.refreshHud();
        } else {
          UIBuilder.showToast(this, 'Boleto: "Quando estiver pronto, suba pro Telhado e depois pro Templo!"', PALETTE.BRIGHT_GOLD, 48);
        }
        break;

      case 'mercado_grimorio_mv':
        if (!this.ep2.cena06MercadoBoletoDone) {
          UIBuilder.showToast(this, 'Liberte Boleto da cela primeiro!', PALETTE.ORANGE, 48);
          return;
        }
        if (!this.ep2.cena07GrimorioMvDone) {
          await MvGrimoireChoiceSequence.run(this);
          this.ep2.cena07GrimorioMvDone = true;
          this.syncSaveState();
          SaveSystem.persist(this.saveState);
          if (!this.ep2.cena07PactAmbushDone) {
            // Emboscada imediata para testar o Pacto Demoníaco de Mv em combate!
            this.player.switchHero(6, { force: true });
            AudioSystem.playMusic(this, 'ep2_bots');
            UIBuilder.showToast(this, 'O Pacto atraiu 4 Criaturas das Fendas! Use Mv [7]+[V]!', PALETTE.NEON_VIOLET, 52);
            this.spawnWave('cena07_pact_ambush', [
              new Criaturas_Fendas(this, 168, 96),
              new Criaturas_Fendas(this, 212, 134),
              new Criaturas_Fendas(this, 134, 118),
              new Criaturas_Fendas(this, 246, 98),
            ]);
          } else {
            AudioSystem.playMusic(this, resolveEp2MapTrack(this.currentMapId, this.ep2));
            UIBuilder.showToast(this, 'Fale com Boleto no Esconderijo da Resistência!', PALETTE.BRIGHT_GOLD, 50);
          }
          this.refreshHud();
        } else {
          UIBuilder.showToast(this, 'O Pacto Demoníaco já está selado com Mv.', PALETTE.NEON_VIOLET, 46);
        }
        break;

      case 'mercado_telhado_cena09':
        if (!this.ep2.cena08ResistenciaDone) {
          UIBuilder.showToast(this, 'Fale com Boleto no Esconderijo da Resistência antes de subir ao Telhado!', PALETTE.ORANGE, 50);
          return;
        }
        if (!this.ep2.cena09TelhadoCustoDone) {
          this.inCutscene = true;
          const roofLb = CutsceneSystem.createLetterbox(this);
          const roofObjs = [];
          try {
            AudioSystem.playMusic(this, 'ep2_pacto');
            const addRoof = (o, d = 10605) => { roofObjs.push(o.setScrollFactor(0).setDepth(d)); return o; };
            addRoof(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x100718, 1).setOrigin(0, 0), 10600);
            const roofGfx = addRoof(this.add.graphics(), 10602);
            // Céu noturno incendiado + Pirâmide de Medeiros no horizonte
            roofGfx.fillStyle(0x3b102b, 0.85);
            roofGfx.fillRect(0, 22, GAME_WIDTH, 88);
            roofGfx.fillStyle(0x161124, 1);
            roofGfx.fillTriangle(centerX() + 86, 42, centerX() + 34, 110, centerX() + 138, 110);
            roofGfx.lineStyle(2, 0xff3355, 0.85);
            roofGfx.strokeTriangle(centerX() + 86, 42, centerX() + 34, 110, centerX() + 138, 110);
            // Mureta e piso do telhado
            roofGfx.fillStyle(0x1e2030, 1);
            roofGfx.fillRect(0, 110, GAME_WIDTH, 130);
            roofGfx.lineStyle(2, 0x475569, 0.9);
            roofGfx.lineBetween(0, 110, GAME_WIDTH, 110);
            // Aura roxa corrompida pulsando ao redor de Mv
            const mvAura = addRoof(this.add.circle(centerX() - 12, 114, 34, PALETTE.NEON_VIOLET, 0.28), 10606);
            this.tweens.add({ targets: mvAura, scale: 1.35, alpha: 0.12, yoyo: true, repeat: -1, duration: 540 });
            for (let s = 0; s < 10; s += 1) {
              const wisp = addRoof(this.add.rectangle(centerX() - 36 + s * 6, 132, 3, 5, 0xc084fc, 0.75), 10608);
              this.tweens.add({ targets: wisp, y: 68 + (s % 3) * 10, alpha: 0, duration: 1100 + (s % 4) * 220, repeat: -1 });
            }
            addRoof(this.add.sprite(centerX() - 12, 118, 'hero_mv', 0).setScale(1.85), 10610);
            await this.watcher.playDialogue(EP2_CENA09_TELHADO_CUSTO);
            this.worldState.setCorruptionSeed(2);
            this.ep2.cena09TelhadoCustoDone = true;
            AudioSystem.playMusic(this, resolveEp2MapTrack(this.currentMapId, this.ep2));
            this.syncSaveState();
            SaveSystem.persist(this.saveState);
            UIBuilder.showToast(this, 'Volte à Praça e invada o Bairro Norte rumo ao Templo-Pirâmide!', PALETTE.BRIGHT_RED, 52);
            this.refreshHud();
          } finally {
            roofObjs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
            await roofLb.close();
            this.inCutscene = false;
          }
        } else {
          UIBuilder.showToast(this, 'Saia para a Praça e siga ao Norte (Bairro Norte -> Templo-Pirâmide)!', PALETTE.BRIGHT_RED, 48);
        }
        break;

      case 'gerador_forja_oeste':
        if (this.ep2.geradorOesteDone) {
          UIBuilder.showToast(this, 'Gerador Oeste já foi destruído!', PALETTE.LIME, 46);
          return;
        }
        this.ep2.geradorOesteDone = true;
        AudioSystem.playExplosion(this);
        this.cameras.main.shake(220, 0.012);
        this.cameras.main.flash(200, 255, 160, 80);
        if (this.worldState.getGeneratorsDone() >= 2) {
          await this.playScript(EP2_EXPAND_GERADORES_PRONTOS);
        } else {
          UIBuilder.showToast(this, 'Gerador Oeste destruído (1/2)! Falta o Gerador Leste no Porão!', PALETTE.BRIGHT_GOLD, 52);
        }
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'gerador_forja_leste':
        if (this.ep2.geradorLesteDone) {
          UIBuilder.showToast(this, 'Gerador Leste já foi destruído!', PALETTE.LIME, 46);
          return;
        }
        this.ep2.geradorLesteDone = true;
        AudioSystem.playExplosion(this);
        this.cameras.main.shake(220, 0.012);
        this.cameras.main.flash(200, 255, 160, 80);
        if (this.worldState.getGeneratorsDone() >= 2) {
          await this.playScript(EP2_EXPAND_GERADORES_PRONTOS);
        } else {
          UIBuilder.showToast(this, 'Gerador Leste destruído (1/2)! Falta o Gerador Oeste na Galeria!', PALETTE.BRIGHT_GOLD, 52);
        }
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'side1_casa_lima_diario':
        if (this.ep2.sideCasaLimaDone) {
          UIBuilder.showToast(this, 'Você já recuperou as anotações da variante do Lima.', PALETTE.CYAN, 46);
          return;
        }
        await this.playScript(EP2_SIDE1_CASA_LIMA_FIM);
        this.ep2.sideCasaLimaDone = true;
        this.party.applyLimaCasaUpgrade();
        this.worldState.grantPotions(2, this.party);
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 1 Concluída! Lima +25 HP, +4 ATQ e +2 Poções!', PALETTE.LIME, 54);
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'side2_hospital_reward':
        if (this.ep2.sideHospitalDone) {
          UIBuilder.showToast(this, 'Suprimentos e capacitor do Hospital já coletados!', PALETTE.CYAN, 46);
          return;
        }
        await this.playScript(EP2_SIDE2_HOSPITAL_FIM);
        this.ep2.sideHospitalDone = true;
        this.ep2.maryaUpgrade = true;
        this.party.applyMaryaElectricUpgrade();
        this.worldState.grantPotions(3, this.party);
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 2 Concluída! Marya +35% Dano Elétrico e +3 Poções!', PALETTE.LIME, 54);
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'side3_avenida_clara':
        if (this.ep2.sideAvenidaSulDone) {
          UIBuilder.showToast(this, 'Professora Clara: "A Avenida Sul está em silêncio graças a vocês!"', PALETTE.LIME, 48);
          return;
        }
        await this.playScript(EP2_SIDE3_AVENIDA_INTRO);
        this.timerEndAt = this.time.now + 55000;
        AudioSystem.playMusic(this, 'ep2_sabotagem');
        UIBuilder.showToast(this, '55 SEGUNDOS! Destrua os 3 Repetidores e os guardas!', PALETTE.BRIGHT_RED, 50);
        this.spawnWave('side3_avenida_sabotagem', [
          new TransmissorFugaTarget(this, 92, 92),
          new TransmissorFugaTarget(this, 282, 82),
          new TransmissorFugaTarget(this, 204, 152),
          new Bot_Medeiros_Atirador(this, 134, 118),
          new Bot_Medeiros_Atirador(this, 250, 118),
          new Bot_Medeiros_Batedor(this, 184, 102),
        ]);
        break;

      case 'side4_poco_enter':
        if (!this.ep2.cena04CapelaAlvesDone) {
          UIBuilder.showToast(this, 'Cruze a Praça até a Capela em Ruínas (Leste) primeiro!', PALETTE.ORANGE, 48);
          return;
        }
        this.transitionToMap('ep2_poco_caverna', 192, 46, 'down');
        break;

      case 'side4_poco_altar':
        if (this.ep2.sidePocoDone) {
          this.party.fullHealSquad();
          AudioSystem.playPotion(this);
          UIBuilder.showToast(this, 'A inscrição do Poço restaurou o HP do esquadrão!', PALETTE.BRIGHT_GOLD, 48);
          this.refreshHud();
          return;
        }
        await this.playScript(EP2_SIDE4_POCO_FIM);
        this.ep2.sidePocoDone = true;
        this.party.applyAlvesFaithUpgrade();
        this.worldState.grantPotions(2, this.party);
        this.party.fullHealSquad();
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 4 Concluída! Cura do Alves aumentada para 40% + 2 Poções!', PALETTE.BRIGHT_GOLD, 54);
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'side5_arena_enter':
        if (!this.ep2.cena08ResistenciaDone) {
          UIBuilder.showToast(this, 'Arena de Elite libera após falar com Boleto na Resistência (Cap. 2)!', PALETTE.ORANGE, 50);
          return;
        }
        this.transitionToMap('ep2_praca_guerra', 184, 152, 'up');
        break;

      case 'side5_arena_reward':
        if (this.ep2.sideArenaEliteDone) {
          UIBuilder.showToast(this, 'Você já venceu todas as 3 ondas da Arena de Elite!', PALETTE.BRIGHT_GOLD, 48);
          return;
        }
        await this.playScript(EP2_SIDE5_ARENA_FIM);
        this.ep2.sideArenaEliteDone = true;
        this.party.applyJasonAndreyEliteUpgrade();
        this.worldState.grantPotions(3, this.party);
        this.party.fullHealSquad();
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 5 Concluída! Jason +30 HP/+5 ATQ, Andrey +5 ATQ e +3 Poções!', PALETTE.BRIGHT_GOLD, 54);
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'quadro_missoes': {
        const list = [
          `1. Casa do Lima (Bairro Norte): ${this.ep2.sideCasaLimaDone ? 'OK' : 'Aberta'}`,
          `2. Hospital Regional (Leste Praça): ${this.ep2.sideHospitalDone ? 'OK' : 'Aberta'}`,
          `3. Sabotagem Av. Sul (Sul Praça): ${this.ep2.sideAvenidaSulDone ? 'OK' : 'Aberta'}`,
          `4. Poço dos Desejos (Sudoeste Praça): ${this.ep2.sidePocoDone ? 'OK' : 'Aberta'}`,
          `5. Arena de Elite (Leste Praça): ${this.ep2.sideArenaEliteDone ? 'OK' : 'Aberta'}`,
        ];
        const list2 = [
          `6. Delegacia (Bairro Norte Leste): ${this.ep2.sideDelegaciaDone ? 'OK' : 'Aberta'}`,
          `7. Rodoviária (Leste do Hospital): ${this.ep2.sideEstacaoDone ? 'OK' : 'Aberta'}`,
          `8. Subestação (Leste da Av. Sul): ${this.ep2.sideSubestacaoDone ? 'OK' : 'Aberta'}`,
          `9. Escola Abandonada (Oeste Av. Sul): ${this.ep2.sideEscolaDone ? 'OK' : 'Aberta'}`,
          `10. Túneis/Esgoto (Sul do Mercado): ${this.ep2.sideEsgotoDone ? 'OK' : 'Aberta'}`,
        ];
        await this.playScript([
          { speaker: 'Quadro da Resistência', text: `Missões Secundárias (${this.worldState.getSideQuestsDone()}/10) — Setores Centrais: ${list.slice(0, 2).join(' | ')}` },
          { speaker: 'Quadro da Resistência', text: `${list.slice(2, 5).join(' | ')}` },
          { speaker: 'Quadro da Resistência', text: `Novos Setores Urbanos: ${list2.slice(0, 3).join(' | ')}` },
          { speaker: 'Quadro da Resistência', text: `${list2.slice(3, 5).join(' | ')}` },
        ]);
        break;
      }

      case 'side6_delegacia_reward':
        if (this.ep2.sideDelegaciaDone) {
          UIBuilder.showToast(this, 'Os coletes da Delegacia já foram equipados pelo esquadrão!', PALETTE.CYAN, 46);
          return;
        }
        await this.playScript(EP2_SIDE6_DELEGACIA_FIM);
        this.ep2.sideDelegaciaDone = true;
        this.party.applyDelegaciaVestUpgrade();
        this.worldState.grantPotions(2, this.party);
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 6 Concluída! +20 HP Máx. para TODOS + 2 Poções!', PALETTE.LIME, 54);
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'side7_estacao_reward':
        if (this.ep2.sideEstacaoDone) {
          UIBuilder.showToast(this, 'Comboio de refugiados já está a salvo!', PALETTE.CYAN, 46);
          return;
        }
        await this.playScript(EP2_SIDE7_ESTACAO_FIM);
        this.ep2.sideEstacaoDone = true;
        this.party.applyEstacaoSpeedUpgrade();
        this.party.addEnergy(40);
        this.worldState.grantPotions(2, this.party);
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 7 Concluída! +Velocidade TODOS, +40% Energia e +2 Poções!', PALETTE.LIME, 54);
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'side8_subestacao_reward':
        if (this.ep2.sideSubestacaoDone) {
          UIBuilder.showToast(this, 'Subestação Elétrica já foi sobrecarregada!', PALETTE.CYAN, 46);
          return;
        }
        await this.playScript(EP2_SIDE8_SUBESTACAO_FIM);
        this.ep2.sideSubestacaoDone = true;
        this.party.applySubestacaoPowerUpgrade();
        this.party.addEnergy(30);
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 8 Concluída! Mv e Marya +4 ATQ e +30% Energia!', PALETTE.CYAN, 54);
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'side9_escola_reward':
        if (this.ep2.sideEscolaDone) {
          UIBuilder.showToast(this, 'A sala de aula da escola abandonada está em paz.', PALETTE.CYAN, 46);
          return;
        }
        await this.playScript(EP2_SIDE9_ESCOLA_FIM);
        this.ep2.sideEscolaDone = true;
        this.party.applyEscolaMemoryUpgrade();
        this.worldState.grantPotions(3, this.party);
        this.party.fullHealSquad();
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 9 Concluída! Lima & Alves +3 ATQ, Cura Total e +3 Poções!', PALETTE.BRIGHT_GOLD, 54);
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'side10_esgoto_reward':
        if (this.ep2.sideEsgotoDone) {
          this.party.fullHealSquad();
          AudioSystem.playPotion(this);
          UIBuilder.showToast(this, 'Armeiro da Resistência recuperou 100% do HP do esquadrão!', PALETTE.LIME, 48);
          this.refreshHud();
          return;
        }
        await this.playScript(EP2_SIDE10_ESGOTO_FIM);
        this.ep2.sideEsgotoDone = true;
        this.party.applyEsgotoArsenalUpgrade();
        this.worldState.grantPotions(4, this.party);
        this.party.fullHealSquad();
        AudioSystem.playConfirm(this);
        UIBuilder.showToast(this, 'Missão Sec. 10 Concluída! +3 ATQ TODOS, Cura Total e +4 Poções!', PALETTE.BRIGHT_GOLD, 54);
        this.syncSaveState();
        SaveSystem.persist(this.saveState);
        this.refreshHud();
        break;

      case 'lore':
        if (item.text) {
          UIBuilder.showToast(this, item.text, PALETTE.CYAN, 52);
        }
        break;

      default:
        break;
    }
  }

  syncSaveState() {
    const active = this.player.getActiveHero();
    this.ep2.partyState = this.party.serialize();
    this.worldState.syncGlobalsToSave();
    this.saveState.hp = active.hp;
    this.saveState.maxHp = active.maxHp;
    this.saveState.potions = this.party.potions;
    this.saveState.ultimate = Math.floor(this.party.teamEnergy);
    const invScale = 1 / (this.mapScale || 1);
    this.saveState.position = {
      x: Math.round(this.player.sprite.x * invScale),
      y: Math.round(this.player.sprite.y * invScale),
    };
  }

  showEpisodeCompleteOverlay() {
    SaveSystem.unlockGoodEndingAndVigia?.();
    const d = 11500;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.88).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 146, 36, 292, 166, { borderColor: PALETTE.BRIGHT_GOLD, depth: d + 1 });
    panel.setScrollFactor?.(0);
    const t1 = UIBuilder.createText(this, centerX(), 48, 'FIM DO EPISÓDIO 2', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 64, 'ACRELÂNDIA EM CAOS — EDIÇÃO EXPANDIDA', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 84, `Munição Mv: ${this.ep2.STATE_MV_AMMO ?? 1}  •  Secundárias: ${this.worldState.getSideQuestsDone()}/10`, { color: PALETTE.NEON_VIOLET, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t4 = UIBuilder.createText(this, centerX(), 100, `Geradores: ${this.worldState.getGeneratorsDone()}/2  •  Conflito Mv: ${this.ep2.mv_corruption_seed ?? 2}/2`, { color: PALETTE.ORANGE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t5 = UIBuilder.createText(this, centerX(), 118, `PRÓXIMO DESTINO: ${(this.ep2.NEXT_LOCATION || 'Cânion das Teias').toUpperCase()}`, { color: PALETTE.LIME, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t6 = UIBuilder.createText(this, centerX(), 134, 'CONTINUA NO EPISÓDIO 3', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'ep3', label: 'JOGAR EPISÓDIO 3', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 68,
        startY: 156,
        spacingY: 17,
        hitWidth: 136,
        depth: d + 3,
        onSelect: (opt) => {
          if (opt.id === 'ep3') {
            SaveSystem.startEpisode3FromCurrent();
            this.scene.start('Ep3AranhaversoScene');
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );
    this.endOverlayObjects = [bg, panel, t1, t2, t3, t4, t5, t6, menu];
  }

  // ===========================================================================
  // MENU DE PAUSA 16-BIT (IDÊNTICO AO PADRÃO DE 2 COLUNAS DO EPISÓDIO 1)
  // ===========================================================================
  togglePause() {
    if (this.inCutscene || this.watcher.isBusy() || this.endOverlayObjects.length > 0) return;
    if (this.isPaused) {
      this.pauseObjects.forEach((o) => o?.destroy?.());
      this.pauseObjects = [];
      this.isPaused = false;
      this.game?.events?.emit(AUDIO_EVENTS.GAME_RESUMED);
      return;
    }
    this.isPaused = true;
    this.game?.events?.emit(AUDIO_EVENTS.GAME_PAUSED, { fator: 0.4 });
    AudioSystem.playConfirm(this);
    const d = 11500;

    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.74)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d)
      .setInteractive();

    const topW = 396;
    const topH = 122;
    const topX = Math.round(centerX() - topW / 2);
    const topY = 14;
    const midX = topX + 206;

    const topPanel = UIBuilder.drawPanel(this, topX, topY, topW, topH, {
      borderColor: PALETTE.CYAN,
      depth: d + 1,
    });
    const title = UIBuilder.createText(this, centerX(), topY + 3, 'EPISÓDIO 2 — ESQUADRÃO & DIÁRIO', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 3,
    });

    const hero = this.player.getActiveHero();
    const portrait = this.add
      .sprite(topX + 22, topY + 32, 'portraits_ep1', hero.portraitFrame ?? 0)
      .setDisplaySize(32, 32)
      .setScrollFactor(0)
      .setDepth(d + 3);

    const wpnTxt = UIBuilder.createText(this, topX + 44, topY + 18, `[${hero.slot}] ${hero.name}`, {
      color: hero.color,
      depth: d + 3,
    });
    const hpTxt = UIBuilder.createText(this, topX + 44, topY + 30, `HP ${hero.hp}/${hero.maxHp}  EN ${Math.floor(this.party.teamEnergy)}%`, {
      color: PALETTE.WHITE,
      depth: d + 3,
    });
    const spTxt = UIBuilder.createText(this, topX + 44, topY + 42, `[V] ${hero.specialName}`, {
      color: PALETTE.BRIGHT_GOLD,
      depth: d + 3,
    });

    // Grade clicável dos 8 personagens [1..8] (mesmo padrão do Episódio 1)
    const squadObjs = [];
    this.party.members.forEach((m, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const sx = topX + 8 + col * 48;
      const sy = topY + 58 + row * 24;
      const isActive = idx === this.party.activeIndex;
      const box = this.add.rectangle(sx, sy, 45, 21, isActive ? 0x1e3a5f : 0x0d1326, 0.92)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(d + 2);
      box.setStrokeStyle(1, isActive ? PALETTE.BRIGHT_GOLD : m.unlocked ? PALETTE.CYAN : PALETTE.DARK_SLATE, 0.9);
      const lbl = UIBuilder.createText(this, sx + 3, sy + 2, `[${m.slot}]${m.shortName.slice(0, 5)}`, {
        color: m.unlocked ? (isActive ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE) : PALETTE.DARK_SLATE,
        depth: d + 3,
      });
      const hpMini = UIBuilder.createText(this, sx + 3, sy + 11, m.unlocked ? `${m.hp}HP` : 'LOCK', {
        color: m.unlocked ? PALETTE.LIME : PALETTE.DARK_SLATE,
        depth: d + 3,
      });
      if (m.unlocked) {
        const z = this.add.zone(sx, sy, 45, 21).setOrigin(0, 0).setScrollFactor(0).setDepth(d + 6).setInteractive({ useHandCursor: true });
        z.on('pointerdown', () => {
          this.player.switchHero(idx);
          this.togglePause();
          this.togglePause();
        });
        squadObjs.push(z);
      }
      squadObjs.push(box, lbl, hpMini);
    });

    const objLine = UIBuilder.createText(this, topX + 8, topY + 108, this.worldState.getObjectiveSummary(), {
      color: 0xdbeeff,
      depth: d + 3,
    });

    // Coluna Direita: Inventário, Coletáveis & Upgrades
    const rightHdr = UIBuilder.createText(this, midX + 6, topY + 16, 'INVENTÁRIO & PROGRESSO', {
      color: PALETTE.BRIGHT_GOLD,
      depth: d + 3,
    });
    const potLbl = UIBuilder.createText(this, midX + 8, topY + 32, `POÇÃO (+50% HP)   x${this.party.potions}`, {
      color: this.party.potions > 0 ? PALETTE.LIME : PALETTE.MID_SLATE,
      depth: d + 3,
    });
    const potZone = this.add.zone(midX + 6, topY + 30, 175, 14).setOrigin(0, 0).setScrollFactor(0).setDepth(d + 6).setInteractive({ useHandCursor: this.party.potions > 0 });
    potZone.on('pointerdown', () => {
      if (this.player.usePotion()) {
        this.togglePause();
        this.togglePause();
      }
    });

    const prog1 = UIBuilder.createText(this, midX + 8, topY + 46, `Munição Mv: ${this.ep2.STATE_MV_AMMO ?? 2}  •  Pacto: ${this.ep2.mv_grimoire_pact ? 'SIM' : 'Não'}`, { color: PALETTE.NEON_VIOLET, depth: d + 3 });
    const prog2 = UIBuilder.createText(this, midX + 8, topY + 59, `Missões Secundárias: ${this.worldState.getSideQuestsDone()}/10`, { color: PALETTE.BRIGHT_GOLD, depth: d + 3 });
    const prog3 = UIBuilder.createText(this, midX + 8, topY + 72, `Geradores da Forja: ${this.worldState.getGeneratorsDone()}/2`, { color: PALETTE.ORANGE, depth: d + 3 });
    const prog4 = UIBuilder.createText(this, midX + 8, topY + 86, `Aliado Boleto: ${this.ep2.boleto_ally_active ? 'ATIVO' : 'Fora'}`, {
      color: this.ep2.boleto_ally_active ? PALETTE.LIME : PALETTE.MID_SLATE,
      depth: d + 3,
    });

    const botW = 196;
    const botH = 88;
    const botX = Math.round(centerX() - botW / 2);
    const botY = topY + topH + 5;
    const botPanel = UIBuilder.drawPanel(this, botX, botY, botW, botH, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: d + 1,
    });

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'resume', label: 'CONTINUAR [ESC/TAB]', enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'controls', label: 'CONTROLES', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: botX + 18,
        startY: botY + 10,
        spacingY: 18,
        hitWidth: botW - 26,
        depth: d + 5,
        onSelect: (opt) => {
          if (opt.id === 'save') {
            this.syncSaveState();
            SaveSystem.persist(this.saveState);
            AudioSystem.playSave(this);
            UIBuilder.showToast(this, 'Episódio 2 salvo!', PALETTE.LIME, 48);
            this.togglePause();
          } else if (opt.id === 'controls') {
            this.syncSaveState();
            SaveSystem.persist(this.saveState);
            this.togglePause();
            this.scene.start('ControlsScene', { returnTo: 'Ep2AcrelandiaScene' });
          } else if (opt.id === 'title') {
            this.scene.start('TitleScene');
          } else {
            this.togglePause();
          }
        },
      }
    );

    this.pauseObjects = [
      backdrop, topPanel, title, portrait, wpnTxt, hpTxt, spTxt,
      ...squadObjs, objLine, rightHdr, potLbl, potZone, prog1, prog2, prog3, prog4,
      botPanel, menu,
    ];
  }

  update(time, delta) {
    if (GamepadSystem.justPressed('start') || (this.isPaused && GamepadSystem.justPressed('cancel'))) {
      GamepadSystem.consumeAction('cancel');
      this.togglePause();
    }
    const dtSec = delta / 1000;
    this.updateParallax(delta);
    this.multiverseCam?.update(time, delta);
    this.atmosphere?.update(time, delta);
    if (this.objectiveCompass && this.currentMapId) {
      const e2 = this.ep2 || {};
      let targetMapId = null;
      let targetLabel = '';
      if (!e2.cena04CapelaAlvesDone) { targetMapId = 'ep2_igreja_abrigo'; targetLabel = 'CAPELA'; }
      else if (!e2.cena05LipePracaDone) { targetMapId = 'ep2_praca_central'; targetLabel = 'LIPE PRACA'; }
      else if (!e2.cena06MercadoBoletoDone || !e2.cena09TelhadoCustoDone) { targetMapId = 'ep2_mercado'; targetLabel = 'MERCADO'; }
      else if (!e2.genWestDestroyed) { targetMapId = 'ep2_prefeitura_galeria'; targetLabel = 'GER. OESTE'; }
      else if (!e2.genEastDestroyed) { targetMapId = 'ep2_prefeitura_porao'; targetLabel = 'GER. LESTE'; }
      else if (!e2.antecamaraCleared) { targetMapId = 'ep2_torre_forja'; targetLabel = 'ANTECAMARA'; }
      else if (!e2.medeirosForjaDefeated) { targetMapId = 'ep2_prefeitura_sala'; targetLabel = 'MEDEIROS'; }
      this.objectiveCompass.update(delta, {
        hidden: Boolean(this.inBattle || this.inCutscene || this.isPaused || this.inModal || DialogSystem.isOpen),
        maps: EP2_MAPS,
        currentMapId: this.currentMapId,
        entrances: this.entrances || [],
        targetMapId,
        targetLabel,
      });
    }

    this.ashParticles.forEach((p) => {
      p.x += p._vx * dtSec;
      p.y += p._vy * dtSec;
      if (p.y > GAME_HEIGHT) { p.y = 24; p.x = Phaser.Math.Between(0, GAME_WIDTH); }
      if (p.y < 24) { p.y = GAME_HEIGHT; p.x = Phaser.Math.Between(0, GAME_WIDTH); }
      if (p.x < 0) p.x = GAME_WIDTH;
      if (p.x > GAME_WIDTH) p.x = 0;
    });

    if (this.isPaused || this.inCutscene || this.isTransitioning || this.watcher.isBusy() || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      return;
    }

    // Cronômetro da Missão Secundária 3 (Sabotagem na Avenida Sul — 55s)
    if (this.battleTag === 'side3_avenida_sabotagem' && this.timerEndAt > 0) {
      this.refreshHud();
      if (time >= this.timerEndAt) {
        this.timerEndAt = 0;
        this.enemies.forEach((e) => { e.cleanupVisuals?.(); e.hpBarGfx?.destroy?.(); e.sprite?.destroy?.(); });
        this.enemies = [];
        this.inBattle = false;
        this.battleTag = null;
        AudioSystem.playCancel(this);
        AudioSystem.playMusic(this, resolveEp2MapTrack(this.currentMapId, this.ep2));
        UIBuilder.showToast(this, 'Tempo esgotado! Fale com a Professora Clara [E] para tentar de novo!', PALETTE.BRIGHT_RED, 52);
        this.refreshHud();
        return;
      }
    }

    const allDown = this.party.members.filter((m) => m.unlocked).every((m) => m.hp <= 0);
    if (allDown) {
      if (this.battleTag === 'cena10_medeiros_boss') {
        // Checkpoint de Fase do chefe Medeiros (conforme PDF v2.4: reinicia na Fase atual!)
        this.party.fullHealSquad();
        this.enemies.forEach((e) => { e.cleanupVisuals?.(); e.hpBarGfx?.destroy?.(); e.sprite?.destroy?.(); });
        this.enemies = [];
        this.inBattle = false;
        this.battleTag = null;
        UIBuilder.showToast(this, `Reiniciando Fase ${this.medeirosCheckpointPhase} contra Medeiros!`, PALETTE.BRIGHT_GOLD, 50);
        this.startMedeirosTempleBoss(this.medeirosCheckpointPhase);
        return;
      }
      // Fora do chefe final: penalidade real — recua à Praça Central / Capela com 50% de HP!
      this.timerEndAt = 0;
      this.party.members.forEach((m) => {
        if (m.unlocked) m.hp = Math.max(1, Math.round(m.maxHp * 0.5));
      });
      AudioSystem.playCancel(this);
      UIBuilder.showToast(this, 'Esquadrão derrotado! Recuando com 50% HP — recupere-se na Capela ou use Poções!', PALETTE.BRIGHT_RED, 54);
      const fallbackMap = this.ep2.cena04CapelaAlvesDone ? 'ep2_praca_central' : 'ep2_praca_central';
      this.transitionToMap(fallbackMap, 184, 150, 'up');
      return;
    }

    // Cena 03 — 4 cones de visão rápidos dos Bots de Medeiros na Praça do Caos (antes da Capela)
    if (this.stealthConesGfx) {
      this.stealthConesGfx.clear();
      const stealthActive =
        this.currentMapId === 'ep2_praca_central' &&
        this.ep2.cena02BecoLutoDone &&
        !this.ep2.cena04CapelaAlvesDone &&
        !this.inBattle;
      if (stealthActive) {
        const s = this.mapScale || 1;
        const cones = [
          { x: (110 + Math.sin(time / 720) * 42) * s, y: 74 * s, r: 28 * s },
          { x: (256 + Math.cos(time / 680) * 42) * s, y: 84 * s, r: 28 * s },
          { x: (126 + Math.cos(time / 640) * 38) * s, y: 138 * s, r: 28 * s },
          { x: (264 + Math.sin(time / 610) * 38) * s, y: 146 * s, r: 28 * s },
        ];
        cones.forEach((c) => {
          this.stealthConesGfx.fillStyle(PALETTE.BRIGHT_RED, 0.25);
          this.stealthConesGfx.fillCircle(c.x, c.y, c.r);
          this.stealthConesGfx.lineStyle(1, PALETTE.BRIGHT_RED, 0.78);
          this.stealthConesGfx.strokeCircle(c.x, c.y, c.r);

          const dPlayer = Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, c.x, c.y);
          if (dPlayer < c.r && !this.player.isCrouching && time >= this.stealthAlertCooldownUntil) {
            this.stealthAlertCooldownUntil = time + 9500;
            AudioSystem.playCancel(this);
            UIBuilder.showToast(this, 'Detectado pela patrulha! Emboscada pesada de 3 bots!', PALETTE.BRIGHT_RED, 50);
            AudioSystem.playMusic(this, 'ep2_bots');
            this.spawnWave('praca_stealth_drones', [
              new Bot_Medeiros_Batedor(this, c.x - 24, c.y),
              new Bot_Medeiros_Atirador(this, c.x + 24, c.y),
              new Bot_Medeiros_Blindado(this, c.x, Math.max(Math.round(40 * s), c.y - 24)),
            ], { alreadyScaled: true });
          }
        });
      }
    }

    const activeEnemies = this.enemies.filter((e) => e.alive);
    this.player.update(time, this.keys, activeEnemies, this.projectiles);
    activeEnemies.forEach((e) => e.update(time, this.player));

    if (this.inBattle && activeEnemies.length === 0 && this.battleTag) {
      this.onWaveCleared(this.battleTag);
    }

    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      if (!p.sprite?.active || time - p.bornAt > 2600) {
        p.sprite?.destroy?.();
        this.projectiles.splice(i, 1);
        continue;
      }
      p.sprite.x += p.vx * dtSec;
      p.sprite.y += p.vy * dtSec;

      if (!p.fromPlayer && !p.reflected) {
        if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.sprite.x, this.player.sprite.y - 6) <= 14) {
          this.player.takeDamage(p.damage);
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      } else {
        const hit = activeEnemies.find((e) => Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.sprite.x, e.sprite.y - 6) <= 22);
        if (hit) {
          const mult = p.reflected ? 2 : 1;
          hit.takeDamage(p.damage * mult, 0, 0, 80, p.reflected, p.reflected ? 'heavy_break' : (p.tag || 'ranged'));
          if (p.applyMagicDebuff) hit.applyMagicDebuff(8000);
          this.party.addEnergy(6);
          this.refreshHud();
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      }
    }

    if (!this.inBattle && time >= (this.transitionCooldownUntil || 0)) {
      const hitDoor = this.entrances.find((d) =>
        this.player.sprite.x >= d.x && this.player.sprite.x <= d.x + d.w &&
        this.player.sprite.y >= d.y && this.player.sprite.y <= d.y + d.h
      );
      if (hitDoor) {
        const sealReason = this.getEntranceSealReason(hitDoor);
        if (sealReason) {
          if (!this._lastDoorWarnAt || time > this._lastDoorWarnAt) {
            this._lastDoorWarnAt = time + 2000;
            UIBuilder.showToast(this, sealReason, PALETTE.ORANGE, 52);
          }
          if (hitDoor.dir === 'right') this.player.sprite.x = Math.min(this.player.sprite.x, hitDoor.x - 6);
          if (hitDoor.dir === 'left') this.player.sprite.x = Math.max(this.player.sprite.x, hitDoor.x + hitDoor.w + 4);
          if (hitDoor.dir === 'down') this.player.sprite.y = Math.min(this.player.sprite.y, hitDoor.y - 6);
          if (hitDoor.dir === 'up') this.player.sprite.y = Math.max(this.player.sprite.y, hitDoor.y + hitDoor.h + 4);
          return;
        }
        this.transitionToMap(hitDoor.targetMap, hitDoor.targetX, hitDoor.targetY, hitDoor.targetFacing);
        return;
      }
    }

    const near = this.findNearestInteract();
    if (near) {
      this.promptBg.setVisible(true);
      this.promptText.setText(near.prompt).setVisible(true);
    } else if (this.battleTag === 'cena10_medeiros_boss' && activeEnemies.some((e) => e.isMedeirosForja && e.armorShielded)) {
      this.promptBg.setVisible(true);
      this.promptText.setText('SOBRECARGA! USE [R] PACTO + CANHÃO DE MV!').setVisible(true);
    } else {
      this.promptBg.setVisible(false);
      this.promptText.setVisible(false);
    }

    const interact = Phaser.Input.Keyboard.JustDown(this.keys.e)
      || Phaser.Input.Keyboard.JustDown(this.keys.enter)
      || GamepadSystem.justPressed('confirm');

    if (interact && near && !this.isInteracting && !DialogSystem.isRecentlyClosed(this)) {
      this.isInteracting = true;
      this.handleInteract(near).finally(() => { this.isInteracting = false; });
    }
  }

  /**
   * Centraliza as travas narrativas do Episódio 2 (libera exploração da cidade cedo,
   * mantendo selos visuais apenas nos marcos essenciais da história).
   */
  getEntranceSealReason(ent) {
    if (!ent) return null;
    const t = ent.targetMap;
    if (t === 'ep2_mercado' && !this.ep2.cena05LipePracaDone) {
      return 'Mercado selado! Passe pela Capela em Ruínas e fale com Lipe na Praça!';
    }
    if (t === 'ep2_prefeitura_saguao' && !this.ep2.cena09TelhadoCustoDone) {
      return 'Templo-Pirâmide selado! Conclua o Mercado Negro e o Telhado primeiro!';
    }
    if (t === 'ep2_torre_forja' && this.worldState.getGeneratorsDone() < 2) {
      return `Antecâmara selada! Destrua os 2 Geradores da Forja (${this.worldState.getGeneratorsDone()}/2 — Oeste e Leste)!`;
    }
    if (t === 'ep2_prefeitura_sala' && !this.ep2.antecamaraCleared) {
      return 'Derrote o Guardião Supremo da Antecâmara antes de enfrentar Medeiros!';
    }
    return null;
  }
}
