/**
 * SescExploreScene: Cena principal Action-RPG / Beat 'em up 2D 16-bit SNES do
 * EPISÓDIO 1: O ÚLTIMO DIA NO SESC.
 * Inclui:
 * - Parallax scrolling em 4 camadas (Céu/Nuvens/Fendas, Horizonte/Árvores, Arquitetura do Sesc, Chão/Props).
 * - Sistema de Narração e Tutorial Onisciente ("O Vigia" — TriggerVigiaTutorial).
 * - Troca rápida em tempo real [Teclas 1 a 7] entre os 7 protagonistas (+ [8] O Vigia no New Game+).
 * - Prólogo completo (Cenas 1 a 5) + Capítulo 1 completo (Cenas 6 a 13 + 3 Missões Secundárias + Pós-Créditos).
 */

import { PALETTE, GAME_WIDTH, GAME_HEIGHT } from '../data/palette.js';
import { EP1_CHARACTERS, getCharacterById } from '../data/characters.js';
import { SESC_MAPS, TILE_SIZE, SOLID_TILES } from '../data/maps/sescMaps.js';
import { RANDOM_NPCS_BY_MAP } from '../data/randomNpcs.js';
import { HUMOR_OBJECTS } from '../data/scriptCap1.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AUDIO_EVENTS } from '../systems/MultiverseAudioManager.js';
import { resolveSescMapTrack } from '../systems/SescEpisode1AudioHooks.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { CutsceneSystem } from '../systems/CutsceneSystem.js';
import { Cap1QuestController } from '../systems/Cap1QuestController.js';
import { SescRoomRenderer } from '../systems/SescRoomRenderer.js';
import { SescEpisode1Renderer } from '../systems/SescEpisode1Renderer.js';
import { AtmosphereSystem } from '../systems/AtmosphereSystem.js';
import { NPCBehaviorSystem } from '../systems/NPCBehaviorSystem.js';
import { ObjectiveCompass } from '../systems/ObjectiveCompass.js';
import { Ep1SpriteGenerator } from '../systems/Ep1SpriteGenerator.js';
import { VigiaSystem, TriggerVigiaTutorial } from '../systems/VigiaSystem.js';
import { BaseCharacter } from '../entities/BaseCharacter.js';
import { PlayerTopDown } from '../entities/PlayerTopDown.js';
import {
  DEPTH_LAYERS,
  computeEntityDepth,
  syncEntityDepth,
  MultiverseCameraController,
  CAMERA_MODES,
  CAMERA_EVENTS,
  WorldPhysicsManager,
  WorldMapRenderer,
} from '../rendering/index.js';

const SESC_OVERHEAD_TILES = new Set([8, 9]); // Telhado topo (R) e Beiral (r) -> Camada 3
const SESC_TREE_TILE_MAP = new Map([
  [12, { trunkTile: 12, canopyTile: 13 }],  // Árvore verde: tronco Camada 1, copa Camada 3
  [-39, { trunkTile: 12, canopyTile: 39 }], // Ipê amarelo: tronco Camada 1, copa amarela Camada 3
]);
const SESC_STAIR_TILES = new Set([42]); // Escadaria ('h') -> suporte a elevação

export class SescExploreScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SescExploreScene' });
  }

  init(data) {
    this.fromContinue = Boolean(data?.fromContinue);
    this.fromNewGame = Boolean(data?.fromNewGame);
    this.returningFromControls = Boolean(data?.fromControls);
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    Ep1SpriteGenerator.ensureAll(this);
    BaseCharacter.ensureAnimations(this, 'marcelo_lima');

    let state = SaveSystem.getActiveState() || SaveSystem.load();
    if (!state || state.activeChapter > 1) {
      state = SaveSystem.createNewSave('marcelo_lima');
    }
    this.saveState = state;
    this.heroData = getCharacterById(state.selectedCharacterId || 'marcelo_lima');

    this.elapsedSessionMs = 0;
    this.isPaused = false;
    this.inMinigame = false;
    this.isInteracting = false;
    this.isTransitioning = false;
    this.inputCooldownUntil = 0;
    this.lastBlockToastAt = 0;
    this.activeHologramClone = null;

    this.parallaxLayers = [];
    this.mapGroup = this.add.group();
    this.multiverseCam = new MultiverseCameraController(this, {
      reduceMotion: Boolean(this.saveState?.settings?.reduceMotion),
      initialMode: CAMERA_MODES.OPEN_WORLD_FOLLOW,
      initialCharacterId: this.heroData?.id || 'dz',
    });
    this.worldPhysics = new WorldPhysicsManager(this);
    this.wallBodies = this.worldPhysics.groundWalls;
    this.worldMap = new WorldMapRenderer(this, this.worldPhysics);
    this.npcs = [];
    this.interactables = [];
    this.entrances = [];
    this.bridgeEntries = [];
    this.waterTiles = [];
    this.nextRippleAt = 0;
    this.wasInWater = false;
    this.enemies = [];
    this.allies = [];
    this.projectiles = [];
    this.pauseModalObjects = [];
    this.endOverlayObjects = [];

    this.inBattle = false;
    this.activeEncounter = null;
    this.currentMap = null;
    this.playerCollider = null;

    this.keys = this.input.keyboard.addKeys({
      up: 'UP',
      down: 'DOWN',
      left: 'LEFT',
      right: 'RIGHT',
      w: 'W',
      a: 'A',
      s: 'S',
      d: 'D',
      shift: 'SHIFT',
      e: 'E',
      enter: 'ENTER',
      q: 'Q',
      r: 'R',
      z: 'Z',
      x: 'X',
      c: 'C',
      v: 'V',
      one: 'ONE',
      two: 'TWO',
      three: 'THREE',
      four: 'FOUR',
      five: 'FIVE',
      six: 'SIX',
      seven: 'SEVEN',
      eight: 'EIGHT',
      tab: 'TAB',
      space: 'SPACE',
    });

    this.createHud();
    this.atmosphere = new AtmosphereSystem(this);
    this.npcBehavior = new NPCBehaviorSystem(this);
    this.objectiveCompass = new ObjectiveCompass(this);
    this.events.once('shutdown', () => {
      this.atmosphere?.destroy?.();
      this.atmosphere = null;
      this.objectiveCompass?.destroy?.();
      this.objectiveCompass = null;
    });

    const startMap = state.areaId && SESC_MAPS[state.areaId] ? state.areaId : 'sesc_patio_central';
    const startX = state.position?.x ?? 248;
    const startY = state.position?.y ?? 222;
    const startFacing = state.facing || 'down';

    this.loadMap(startMap, startX, startY, startFacing, true);

    const onKeyDown = (event) => {
      if (event.code === 'Tab') {
        event.preventDefault();
      }

      if (
        this.isInteracting ||
        DialogSystem.isOpen ||
        DialogSystem.isRecentlyClosed(this) ||
        VigiaSystem.isPausedModal ||
        CutsceneSystem.isPlaying ||
        this.inMinigame ||
        this.isTransitioning
      ) {
        return;
      }
      if (this.time.now < this.inputCooldownUntil) return;

      // Pausar / Inventário / Status: ESC ou TAB (conforme GDD Seção 2)
      if (event.code === 'Escape' || event.code === 'Tab') {
        if (this.endOverlayObjects.length > 0) return;
        if (this.isPaused) {
          this.closePauseMenu();
        } else {
          this.openPauseMenu();
        }
        return;
      }

      if (this.isPaused || this.endOverlayObjects.length > 0) return;

      if (event.code === 'KeyH') {
        if (this.player?.usePotion?.()) {
          this.saveState.potions = this.player.potions;
          this.refreshHud();
          this.showToast(`Poção usada! (+65 HP • Restam ${this.player.potions})`);
        } else {
          this.showToast('Sem poções ou HP já está cheio!');
        }
        return;
      }

      if (event.code === 'KeyE' || event.code === 'Enter') {
        this.handleInteract();
      }
    };

    this.input.keyboard.on('keydown', onKeyDown);
    this.events.once('shutdown', () => {
      this.input?.keyboard?.off('keydown', onKeyDown);
      this.game?.events?.emit(AUDIO_EVENTS.GAME_RESUMED);
    });

    // Inicia Cenas 01 & 02 (Dimensão do Vigia + Estacionamento) + Cena 03 (Hub 5 Nós)
    const fl = this.saveState.flags || {};
    if (!fl.prologueOpeningSeen && startMap === 'sesc_patio_central') {
      this.time.delayedCall(220, async () => {
        if (!this.sys.isActive()) return;
        await CutsceneSystem.playPrologueComicIntro(this, this.player);
        this.saveState.flags.prologueOpeningSeen = true;
        SaveSystem.persist(this.saveState);
        AudioSystem.playMusic(this, 'calm');
        this.refreshHud();

        // Sussurro inicial de O Vigia (Cena 03 — camada HUD exclusiva do jogador)
        await TriggerVigiaTutorial(this, 'intro_exploracao');
        if (this.saveState.newGamePlus && SaveSystem.isVigiaUnlocked()) {
          this.time.delayedCall(600, () => TriggerVigiaTutorial(this, 'ng_plus_vigia'));
        }
      });
    } else if (fl.escadariaReunidaDone && !fl.fragmentoDefeated && startMap === 'sesc_patio_central') {
      this.time.delayedCall(220, () => {
        if (this.sys.isActive() && !this.inBattle) {
          Cap1QuestController.startFragmentoBattle(this);
        }
      });
    } else if (fl.corredorVigiaSeen && !fl.medeirosDefeated && startMap === 'sesc_patio_central') {
      this.time.delayedCall(220, () => {
        if (this.sys.isActive() && !this.inBattle) {
          Cap1QuestController.startMedeirosSequence(this);
        }
      });
    }
  }

  // ===========================================================================
  // HUD 16-BIT SNES (PERSONAGEM ATIVO, BARRAS HP/ULT, ESQUADRÃO [1-7] E OBJETIVO)
  // ===========================================================================
  createHud() {
    const d = 10000;

    this.hudBg = this.add
      .rectangle(0, 0, GAME_WIDTH, 25, PALETTE.DARK_NAVY, 0.72)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d);

    // Caixas de painel (backdrops) dedicadas nos cantos superiores esq/dir para 100% de legibilidade
    this.hudLeftPanel = this.add
      .rectangle(2, 2, 114, 21, 0x070a14, 0.86)
      .setOrigin(0, 0)
      .setStrokeStyle(1, PALETTE.BRIGHT_GOLD, 0.45)
      .setScrollFactor(0)
      .setDepth(d + 1);

    this.hudRightPanel = this.add
      .rectangle(GAME_WIDTH - 2, 2, 186, 21, 0x070a14, 0.86)
      .setOrigin(1, 0)
      .setStrokeStyle(1, PALETTE.CYAN, 0.42)
      .setScrollFactor(0)
      .setDepth(d + 1);

    this.hudLine = this.add
      .rectangle(0, 25, GAME_WIDTH, 1, PALETTE.BRIGHT_GOLD, 0.48)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d);

    this.hudPortrait = this.add
      .sprite(12, 12, 'portraits_ep1', 0)
      .setDisplaySize(19, 19)
      .setScrollFactor(0)
      .setDepth(d + 2);

    this.hudHpTxt = UIBuilder.createText(this, 90, 5, '120', {
      color: PALETTE.WHITE,
      depth: d + 2,
    });

    this.hudBarsGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);

    this.areaTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 2, 'Sesc', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 1,
      depth: d + 2,
    });

    this.objectiveTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 13, '', {
      color: PALETTE.CYAN,
      originX: 1,
      depth: d + 2,
    });

    this.hudObjects = [
      this.hudBg,
      this.hudLeftPanel,
      this.hudRightPanel,
      this.hudLine,
      this.hudPortrait,
      this.hudHpTxt,
      this.areaTxt,
      this.objectiveTxt,
    ];
  }

  setHudVisible(visible) {
    this.hudObjects?.forEach((obj) => obj?.setVisible?.(visible));
  }

  getCurrentObjectiveText() {
    if (this.activeEncounter) {
      if (this.activeEncounter.timerSeconds > 0) {
        const secs = Math.max(0, Math.ceil(this.activeEncounter.timerLeft));
        return `${this.activeEncounter.label} (${secs}s)`;
      }
      return this.activeEncounter.label;
    }

    this.saveState = SaveSystem.getActiveState() || this.saveState;
    const f = this.saveState?.flags || {};
    const hubDone = SaveSystem.getHubQuestsDone();
    if (!f.escadariaReunidaDone) {
      if (hubDone >= 5) return 'Cap. 1 (5/5): Reúna a turma na Praça Central!';
      if (!f.questMvCatDone) return `Hub (${hubDone}/5): Figueira c/ Mv (Norte)`;
      if (!f.questQuadraPenaltyDone) return `Hub (${hubDone}/5): Campo (Acerola/Jason)`;
      if (!f.questClariceDone) return `Hub (${hubDone}/5): Biblioteca (Andrey)`;
      if (!f.questAlvesDone) return `Hub (${hubDone}/5): Capela (Sem. Alves)`;
      if (!f.questMaryaDone) return `Hub (${hubDone}/5): Banco Curvo (Marya)`;
      return 'Cap. 1 (5/5): Reúna a turma na Praça Central!';
    }
    if (!f.fragmentoDefeated) return 'Enfrente O Fragmento na Praça Central!';
    if (!f.subsoloReuniaoDone) return 'Vá ao Vestiário (pela Quadra)';
    if (!f.armarioUpgradesDone) return 'Vá ao Depósito/Armário (Bloco A)';
    if (!f.corredorVigiaSeen) return 'Saia p/ os Corredores do Bloco A';
    if (!f.medeirosDefeated) return 'Volte à Praça Central (Medeiros)!';
    if (!f.chapter1Complete) return 'Fuga do Sesc!';
    return 'Ep. 1 Concluído — Modo Livre!';
  }

  refreshHud() {
    if (!this.player) return;

    const def = this.player.getActiveDef();
    this.hudPortrait.setTexture('portraits_ep1', def.portraitFrame ?? 0).setDisplaySize(19, 19);
    this.hudHpTxt.setText(`${this.player.hp}`);

    this.hudBarsGfx.clear();
    UIBuilder.drawBar(this.hudBarsGfx, 28, 4, 58, 5, this.player.hp / Math.max(1, this.player.maxHp), PALETTE.BRIGHT_GREEN);
    UIBuilder.drawBar(this.hudBarsGfx, 28, 10, 58, 4, this.player.ultimate / 100, PALETTE.BRIGHT_GOLD);

    this.areaTxt.setText(this.currentMap?.title || 'Sesc');
    const bossReady = this.enemies.some((e) => e.alive && e.isFinalBoss && e.awaitingUltimateFinish);
    if (this.inBattle && (this.player.ultimate >= 100 || bossReady)) {
      this.objectiveTxt.setText('ULTIMATE PRONTA! PRESSIONE [R]!').setTint(PALETTE.BRIGHT_GOLD);
    } else {
      this.objectiveTxt.setText(this.getCurrentObjectiveText()).setTint(PALETTE.CYAN);
    }
  }

  updateBottomPrompt() {
    // Instruções de missão removidas da HUD principal - somente no pause menu
  }

  // ===========================================================================
  // SISTEMA DE CÂMERA & PARALLAX EM 4 CAMADAS + CARREGAMENTO DE MAPAS
  // ===========================================================================
  setupParallaxBackdrop(mapData, worldW, flags) {
    this.parallaxLayers = [];
    if (!mapData.isExterior) return;

    const isInvaded = Boolean(flags.prologueCompleted && !flags.chapter1Complete);

    // Camada de Parallax: Céu / Nuvens Alaranjadas-Roxas / Fendas Dimensionais (scrollFactor lento)
    const skyStrip = this.add
      .tileSprite(0, 24, GAME_WIDTH, 42, 'ep1_clouds_sunset')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(isInvaded ? 0.42 : 0.3)
      .setTint(isInvaded ? PALETTE.NEON_VIOLET : 0xffffff)
      .setDepth(DEPTH_LAYERS.GROUND_DETAIL);
    this.mapGroup.add(skyStrip);
    this.parallaxLayers.push({ sprite: skyStrip, factorX: 0.14, autoDrift: 3.5 });

    if (isInvaded) {
      // Fendas verticais sutis no céu durante a invasão
      const skyRift = this.add
        .rectangle(centerX() + 78, 38, 3, 24, PALETTE.NEON_VIOLET, 0.5)
        .setScrollFactor(0)
        .setDepth(DEPTH_LAYERS.GROUND_DETAIL + 1);
      this.tweens.add({ targets: skyRift, alpha: 0.15, scaleX: 2.2, yoyo: true, repeat: -1, duration: 640 });
      this.mapGroup.add(skyRift);
    }

    // Horizonte / Silhueta de Árvores do Sesc (scrollFactor intermediário)
    const horizonStrip = this.add
      .tileSprite(0, 24, GAME_WIDTH, 26, 'ep1_horizon_trees')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setAlpha(0.24)
      .setDepth(DEPTH_LAYERS.GROUND_DETAIL + 2);
    this.mapGroup.add(horizonStrip);
    this.parallaxLayers.push({ sprite: horizonStrip, factorX: 0.32, autoDrift: 0 });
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

  loadMap(mapId, spawnX, spawnY, facing = 'down', isInitialLoad = false, skipEntryEvents = false) {
    const mapData = SESC_MAPS[mapId] || SESC_MAPS.sesc_patio_central;
    this.currentMap = mapData;
    this.entrances = mapData.entrances || [];

    this.mapGroup.clear(true, true);
    this.worldMap.clear();
    this.worldPhysics.clearMapColliders();
    this.clearDynamicEntities();
    this.bridgeEntries = [];
    this.waterTiles = [];
    this.wasInWater = false;

    if (this.activeHologramClone) {
      this.activeHologramClone.sprite?.destroy?.();
      this.activeHologramClone.ring?.destroy?.();
      this.activeHologramClone = null;
    }

    this.enemies.forEach((e) => e.destroy?.());
    this.enemies = [];
    this.allies.forEach((a) => a.destroy?.());
    this.allies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.inBattle = false;
    this.activeEncounter = null;

    const rows = mapData.grid.length;
    const cols = mapData.grid[0].length;
    const worldW = cols * TILE_SIZE;
    const worldH = rows * TILE_SIZE;

    this.saveState = SaveSystem.getActiveState() || this.saveState;
    const flags = this.saveState.flags || {};
    const isInvaded = Boolean(flags.prologueCompleted && !flags.chapter1Complete);

    this.cameras.main.setBackgroundColor(
      mapData.isExterior ? (isInvaded ? PALETTE.DARK_PURPLE : PALETTE.SKY_TOP) : PALETTE.BLACK
    );
    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.multiverseCam.setWorldBounds(0, 0, worldW, worldH);

    // Camada 0: Renderização procedural dedicada de TODOS os cenários do Ep. 1 (sem PNGs pesados)
    const isProceduralEp1 = SescEpisode1Renderer.handles(mapData.id);
    const hasCustomBg = Boolean(mapData.customBgKey && this.textures.exists(mapData.customBgKey)) || isProceduralEp1;
    const isBlocoCGaleria = !hasCustomBg && mapData.id === 'bloco_c_galeria';
    const isCustomRoom = !hasCustomBg && SescRoomRenderer.isCustomRoom(mapData.id);

    if (isProceduralEp1) {
      SescEpisode1Renderer.build(this, this.mapGroup, mapData, { isInvaded, flags });
    } else if (hasCustomBg) {
      const customBg = this.add
        .image(0, 0, mapData.customBgKey)
        .setOrigin(0, 0)
        .setDisplaySize(worldW, worldH)
        .setDepth(DEPTH_LAYERS.GROUND);
      this.mapGroup.add(customBg);
    } else if (isCustomRoom) {
      const roomTexKey = SescRoomRenderer.ensureRoomTexture(this, mapData.id);
      const roomBg = this.add
        .image(0, 0, roomTexKey)
        .setOrigin(0, 0)
        .setDisplaySize(worldW, worldH)
        .setDepth(DEPTH_LAYERS.GROUND);
      this.mapGroup.add(roomBg);
      SescEpisode1Renderer.applyRoomDestructionOverlay(this, this.mapGroup, worldW, worldH, { isInvaded, mapId: mapData.id });
    } else if (isBlocoCGaleria) {
      const galTexKey = SescRoomRenderer.ensureBlocoCGaleriaTexture(this, mapData);
      const galBg = this.add.image(0, 0, galTexKey).setOrigin(0, 0).setDepth(DEPTH_LAYERS.GROUND);
      this.mapGroup.add(galBg);
      SescEpisode1Renderer.applyRoomDestructionOverlay(this, this.mapGroup, worldW, worldH, { isInvaded, mapId: mapData.id });
    }

    // Parallax no topo das áreas externas
    this.setupParallaxBackdrop(mapData, worldW, flags);

    // Renderização multi-camada (Camada 0 Chão, Camada 1 Paredes/Objetos Baixos, Camada 3 Telhados/Copas/Pontes)
    // + Física de cenário com suporte a elevação e zero tile bleeding
    const renderTiles = !hasCustomBg && !isBlocoCGaleria && !isCustomRoom;
    this.worldMap.buildFromGrid({
      grid: mapData.grid,
      tileSize: TILE_SIZE,
      tilesetKey: 'sesc_topdown',
      solidTiles: SOLID_TILES,
      wallBaseTiles: SOLID_TILES,
      overheadTiles: SESC_OVERHEAD_TILES,
      treeTileMap: SESC_TREE_TILE_MAP,
      defaultFloorTile: mapData.isExterior ? 0 : 20,
      renderTiles,
      overpassTiles: mapData.overpassTiles || null,
      elevationZones: mapData.elevationZones || null,
      stairTiles: mapData.elevationZones ? null : SESC_STAIR_TILES,
      transformTile: (tileIdx, _raw, c, r) => {
        const isBridgePos = Boolean(mapData.bridgeTiles?.some((b) => b.rx === c && b.ry === r));
        if (tileIdx === 36 && (!flags.prologueCompleted || flags.ponteDesenhada || flags.lipeIntroDone || flags.chapter1Complete)) {
          return 34;
        }
        if (isBridgePos && flags.ponteDesenhada) {
          return 37;
        }
        return tileIdx;
      },
      onTileVisited: ({ col, row, tileIdx, px, py, wallZone }) => {
        if (mapData.id === 'piscina_sesc' && tileIdx === 24) {
          this.waterTiles.push({ x: px, y: py });
        }
        if (wallZone && mapData.bridgeTiles?.some((b) => b.rx === col && b.ry === row)) {
          this.bridgeEntries.push({ zone: wallZone, col, row });
        }
      },
    });

    // Fenda dimensional pulsante no centro do Pátio durante o Capítulo 1
    if (mapData.id === 'sesc_patio_central' && isInvaded) {
      const aura = this.add.circle(272, 176, 26, PALETTE.NEON_VIOLET, 0.28).setDepth(DEPTH_LAYERS.GROUND_DETAIL);
      aura.setStrokeStyle(1.5, PALETTE.BRIGHT_PURPLE, 0.9);
      this.mapGroup.add(aura);
    }

    // Atmosfera 32-bit (Suikoden II / BoF IV): raios de sol, nuvens, vinheta, luzes locais e partículas (max 60)
    if (this.atmosphere) {
      const preset = isInvaded
        ? 'invasao'
        : mapData.id === 'capela_patio'
          ? 'capela_vitral'
          : mapData.id === 'sesc_patio_central'
            ? 'entardecer'
            : mapData.isExterior
              ? 'manha_ensolarada'
              : 'interior_quente';

      const treeZones = [];
      const waterZones = [];
      const localLights = [];

      if (mapData.id === 'sesc_norte_jardim') {
        treeZones.push({ x: 108, y: 112, radius: 64, yellowOnly: true });
        treeZones.push({ x: 356, y: 64, radius: 52, yellowOnly: true });
        waterZones.push({ x: 344, y: 120, w: 46, h: 36 });
        localLights.push({ x: 344, y: 120, radius: 52, color: [150, 232, 255], alpha: 0.24 });
      } else if (mapData.id === 'sesc_patio_central') {
        treeZones.push({ x: 168, y: 204, radius: 56 });
        treeZones.push({ x: 452, y: 220, radius: 52 });
        localLights.push({ x: 240, y: 176, radius: 48, color: isInvaded ? [192, 132, 252] : [255, 224, 150], alpha: 0.22 });
        if (isInvaded) localLights.push({ x: 272, y: 184, radius: 68, color: [168, 85, 247], alpha: 0.3 });
      } else if (mapData.id === 'piscina_sesc') {
        treeZones.push({ x: 312, y: 40, radius: 48, yellowOnly: true });
        waterZones.push({ x: 216, y: 152, w: 132, h: 86 });
        localLights.push({ x: 216, y: 152, radius: 74, color: [120, 226, 255], alpha: 0.22 });
      } else if (mapData.id === 'horta_sesc') {
        treeZones.push({ x: 328, y: 44, radius: 52, yellowOnly: true });
        waterZones.push({ x: 176, y: 128, w: 36, h: 32 });
        localLights.push({ x: 176, y: 128, radius: 44, color: [150, 232, 255], alpha: 0.22 });
      } else if (mapData.id === 'capela_patio') {
        localLights.push({ x: 160, y: 74, radius: 64, color: [255, 224, 130], alpha: 0.28 });
      }

      this.atmosphere.configure({
        preset,
        worldW,
        worldH,
        treeZones,
        waterZones,
        localLights,
        cloudShadows: Boolean(mapData.isExterior),
      });
    }

    // Placas indicativas do campus (Camada 2 com Y-sorting + proteção contra sobreposição com a HUD superior)
    (mapData.signs || []).forEach((s) => {
      const safeY = Math.max(s.y, 44);
      const signSpr = this.add.sprite(s.x, safeY, 'props_objects', 4).setDepth(computeEntityDepth(safeY));
      const txt = UIBuilder.createText(this, s.x, safeY - 14, s.text, {
        color: PALETTE.CREAM,
        originX: 0.5,
        depth: computeEntityDepth(safeY, 0, 5),
        scrollFactor: 1,
      });
      this.mapGroup.add(signSpr);
      this.mapGroup.add(txt.main);
      if (txt.shadow) this.mapGroup.add(txt.shadow);
    });

    // Garantia de spawn seguro em piso caminhável
    const safePos = this.findSafeWalkablePos(spawnX, spawnY);
    spawnX = safePos.x;
    spawnY = safePos.y;

    if (!this.player) {
      this.player = new PlayerTopDown(this, spawnX, spawnY, this.heroData, {
        activeCharNum: this.saveState.activeCharNum || 1,
        party: this.saveState.party,
        ultimate: this.saveState.ultimate ?? 0,
        potions: this.saveState.potions ?? 2,
        isotonicos: this.saveState.isotonicos ?? 0,
        salgados: this.saveState.salgados ?? 1,
        cafes: this.saveState.cafes ?? 1,
        equipment: this.saveState.equipment || {},
        combatUnlocked: Boolean(flags.prologueCompleted || this.saveState.newGamePlus),
        facing,
      });
      this.playerCollider = this.worldPhysics.registerEntity(this.player.sprite, 0);
    } else {
      this.player.isPerformingAction = false;
      this.player.sprite.setPosition(spawnX, spawnY);
      this.player.sprite.body.setVelocity(0, 0);
      this.worldPhysics.setEntityElevation(this.player.sprite, 0);
      this.player.setDirection(facing);
      this.player.playAction('idle', true);
      this.player.combatUnlocked = Boolean(flags.prologueCompleted || this.saveState.newGamePlus);
    }

    const isInteriorRoom = !mapData.isExterior || mapData.id === 'capela_patio';
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveDef().id, true);
    this.multiverseCam.setMode(
      isInteriorRoom ? CAMERA_MODES.ROOM_LOCKED : CAMERA_MODES.OPEN_WORLD_FOLLOW,
      {
        room: { x: 0, y: 0, width: worldW, height: worldH },
        snap: isInitialLoad,
      }
    );
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
    this.rebuildMapEntitiesOnly();

    this.saveState.areaId = mapData.id;
    this.saveState.facing = facing;
    this.saveState.position = { x: spawnX, y: spawnY };
    if (!isInitialLoad) {
      SaveSystem.persist(this.saveState);
    }

    // Trilha Sonora Dinâmica do Episódio 1 (19 mapas do Sesc: Praça, Interiores, Quadra, Capela, Sesc Corrompido)
    const mapTrackKey = resolveSescMapTrack(mapData.id, flags);
    AudioSystem.playMusic(this, mapTrackKey);
    this.refreshHud();
    this.updateBottomPrompt();

    if (!skipEntryEvents) {
      if (!isInitialLoad || flags.cena6SkirmishDone) {
        Cap1QuestController.checkMapEntryEvents(this, mapData.id);
      }
    }
  }

  clearDynamicEntities() {
    this.npcs.forEach((n) => {
      this.npcBehavior?.cleanupNpc(n);
      n.sprite?.destroy?.();
      n.shadow?.destroy?.();
      n.badge?.destroy?.();
    });
    this.npcs = [];

    this.interactables.forEach((it) => {
      it.sprite?.destroy?.();
      it.glow?.destroy?.();
    });
    this.interactables = [];
  }

  rebuildMapEntitiesOnly() {
    if (!this.currentMap) return;
    this.clearDynamicEntities();

    const mapData = this.currentMap;
    this.saveState = SaveSystem.getActiveState() || this.saveState;
    const flags = this.saveState.flags || {};

    // 1. Props e itens interativos do mapa
    (mapData.interactables || []).forEach((item) => {
      if (item.id === 'nota_grimorio') {
        // Item Coletável #1 cai no chão após conversar com Mv no Encontro 1!
        if (!flags.talkedMv || flags.notaRasgadaColetada) return;
      } else if (item.requiresFlag && !flags[item.requiresFlag]) {
        return;
      }
      if (item.id === 'ponte_rascunho' && (flags.ponteDesenhada || flags.lipeIntroDone || !flags.cena6SkirmishDone)) return;
      if ((item.type === 'potion' || item.type === 'salgado' || item.type === 'cafe') && flags.collectedItems?.includes(item.id)) return;

      this.spawnInteractableProp(item);
    });

    // 3. NPCs da Trama Principal (Episódio 1 v2.4 — Hub 5 Nós + Cap. 2/3)
    if (!flags.escadariaReunidaDone) {
      const hubDone = SaveSystem.getHubQuestsDone();
      if (mapData.id === 'sesc_patio_central') {
        // Cena 08: Marya no Banco Curvo (Praça Central)
        this.spawnStoryNpc('marya_banco', 'Marya (Banco Curvo)', 'hero_marya', 344, 248, !flags.questMaryaDone);

        // Ponto de Encontro na Praça Central — cones/barreira visível até hub_quests_done === 5
        const plazaLabel = hubDone >= 5 ? 'Praça Central (5/5 — Livre!)' : `Praça Central (Bloqueada ${hubDone}/5)`;
        this.spawnStoryNpc('grande_escadaria', plazaLabel, 'npc_boleto', 272, 188, hubDone >= 5);
        if (hubDone < 5) {
          // Cones e faixa de interdição visual no centro da praça
          const coneGfx = this.add.graphics().setDepth(computeEntityDepth(198));
          coneGfx.lineStyle(2, PALETTE.BRIGHT_GOLD, 0.9);
          coneGfx.lineBetween(244, 198, 300, 198);
          coneGfx.fillStyle(PALETTE.ORANGE, 1);
          coneGfx.fillTriangle(244, 192, 239, 202, 249, 202);
          coneGfx.fillTriangle(300, 192, 295, 202, 305, 202);
          this.npcs.push({ id: 'deco_cones_praca', name: '', kind: 'deco', sprite: coneGfx });
        }
      } else if (mapData.id === 'sesc_norte_jardim') {
        // Cena 04: Mv sob a Figueira (Pátio Norte)
        this.spawnStoryNpc('mv_norte', 'Mv (Figueira)', 'hero_mv', 106, 84, !flags.questMvCatDone);
      } else if (mapData.id === 'quadra_sesc') {
        // Cena 05: Acerola & Jason Krueger no Campo Society
        this.spawnStoryNpc('quadra_amigos', 'Acerola & Jason (Campo)', 'hero_acerola', 228, 128, !flags.questQuadraPenaltyDone);
        this.spawnDecorativeNpc('hero_jason', 256, 148);
      } else if (mapData.id === 'biblioteca') {
        // Cena 06: Andrey & Dona Clarice na Biblioteca
        this.spawnStoryNpc('andrey_biblioteca', 'Andrey & Dona Clarice', 'hero_andrey', 192, 134, !flags.questClariceDone);
        this.spawnDecorativeNpc('npc_clarice', 192, 108);
      } else if (mapData.id === 'capela_patio') {
        // Cena 07: Seminarista Alves na Capela
        this.spawnStoryNpc('alves_capela', 'Seminarista Alves', 'hero_alves', 160, 118, !flags.questAlvesDone);
      }
    } else if (!flags.chapter1Complete) {
      // Gatilhos de chefe no Pátio Central (O Fragmento na Cena 11 / Medeiros na Cena 16-17)
      if (mapData.id === 'sesc_patio_central' && !flags.fragmentoDefeated) {
        this.spawnStoryNpc('final_boss_trigger', 'O Fragmento (Cena 11)', 'boss_fragmento', 272, 184, true);
      } else if (mapData.id === 'sesc_patio_central' && flags.corredorVigiaSeen && !flags.medeirosDefeated) {
        this.spawnStoryNpc('final_boss_trigger', 'Medeiros (Cena 16/17)', 'boss_medeiros', 272, 184, true);
      }
    }

    // 4. Calouros protegidos na Capela (Cena 10) e estudantes pelo campus
    if (mapData.id === 'capela_patio' && flags.prologueCompleted && !flags.chapter1Complete) {
      this.spawnDecorativeNpc('npc_random', 96, 174);
      this.spawnDecorativeNpc('npc_random', 224, 174);
    }

    const randomList = RANDOM_NPCS_BY_MAP[mapData.id] || [];
    randomList.forEach((npcCfg) => {
      if (npcCfg.onlyInPrologue && flags.prologueCompleted) return;
      if (npcCfg.onlyInChapter1 && !flags.cena6SkirmishDone) return;
      this.spawnRandomNpc(npcCfg);
    });
  }

  spawnInteractableProp(item) {
    const frame = item.type === 'crystal' ? 5 : (item.frame ?? 0);
    const labelPrompt = item.id === 'nota_grimorio' ? '[E] Nota Rasgada' : item.prompt;
    const sprite = this.add.sprite(item.x, item.y, 'props_objects', frame).setDepth(computeEntityDepth(item.y));
    if (item.type === 'crystal') sprite.setTint(PALETTE.CYAN);
    else if (item.type === 'memory_orb') sprite.setTint(PALETTE.NEON_VIOLET);

    let glow = null;
    if (['crystal', 'memory_orb', 'scratched_page', 'bridge', 'note'].includes(item.type)) {
      const gColor = item.type === 'memory_orb' || item.type === 'note' ? PALETTE.NEON_VIOLET : PALETTE.CYAN;
      glow = this.add.circle(item.x, item.y, 10, gColor, 0.24).setDepth(computeEntityDepth(item.y, 0, -1));
      this.tweens.add({
        targets: [sprite, glow],
        y: '-=2',
        yoyo: true,
        repeat: -1,
        duration: 820,
      });
    }

    this.interactables.push({ ...item, prompt: labelPrompt, sprite, glow });
  }

  findSafeWalkablePos(x, y) {
    const grid = this.currentMap?.grid;
    if (!grid) return { x, y };
    const rows = grid.length;
    const cols = grid[0].length;
    const isWalkable = (c, r) => {
      if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
      const raw = grid[r][c];
      const tid = raw === -39 ? 12 : raw;
      return !SOLID_TILES.has(tid);
    };

    const startCol = Math.max(0, Math.min(cols - 1, Math.floor(x / TILE_SIZE)));
    const startRow = Math.max(0, Math.min(rows - 1, Math.floor(y / TILE_SIZE)));
    if (isWalkable(startCol, startRow)) return { x, y };

    for (let radius = 1; radius <= 12; radius += 1) {
      for (let dr = -radius; dr <= radius; dr += 1) {
        for (let dc = -radius; dc <= radius; dc += 1) {
          if (Math.abs(dr) !== radius && Math.abs(dc) !== radius) continue;
          const nc = startCol + dc;
          const nr = startRow + dr;
          if (isWalkable(nc, nr)) {
            return { x: nc * TILE_SIZE + TILE_SIZE / 2, y: nr * TILE_SIZE + TILE_SIZE / 2 };
          }
        }
      }
    }
    return { x, y };
  }

  spawnStoryNpc(id, name, spriteKey, x, y, showBadge = false) {
    const safe = this.findSafeWalkablePos(x, y);
    const shadow = this.add.ellipse(safe.x, safe.y + 1, 14, 6, 0x000000, 0.28).setDepth(computeEntityDepth(safe.y, 0, -2));
    const sprite = this.add.sprite(safe.x, safe.y, spriteKey, 0).setDepth(computeEntityDepth(safe.y));
    const is32 = (sprite.frame?.height || 32) >= 40;
    sprite.setOrigin(0.5, is32 ? 0.90 : 0.85);
    if (this.anims.exists(`${spriteKey}_down_idle`)) {
      sprite.play(`${spriteKey}_down_idle`);
    } else if (this.anims.exists(`${spriteKey}_idle`)) {
      sprite.play(`${spriteKey}_idle`);
    }

    let badge = null;
    if (showBadge) {
      badge = this.add.sprite(safe.x, safe.y - 38, 'props_objects', 7).setDepth(computeEntityDepth(safe.y, 0, 10));
      this.tweens.add({ targets: badge, y: badge.y - 3, yoyo: true, repeat: -1, duration: 480 });
    }

    const npc = { id, name, kind: 'story', sprite, shadow, badge, lines: null };
    this.npcBehavior?.attach(npc);
    this.npcs.push(npc);
  }

  spawnDecorativeNpc(spriteKey, x, y) {
    const safe = this.findSafeWalkablePos(x, y);
    const shadow = this.add.ellipse(safe.x, safe.y + 1, 14, 6, 0x000000, 0.28).setDepth(computeEntityDepth(safe.y, 0, -2));
    const sprite = this.add.sprite(safe.x, safe.y, spriteKey, 0).setDepth(computeEntityDepth(safe.y));
    const is32 = (sprite.frame?.height || 32) >= 40;
    sprite.setOrigin(0.5, is32 ? 0.90 : 0.85);
    if (this.anims.exists(`${spriteKey}_down_idle`)) {
      sprite.play(`${spriteKey}_down_idle`);
    }
    const npc = { id: `deco_${spriteKey}_${x}`, name: '', kind: 'deco', sprite, shadow };
    this.npcBehavior?.attach(npc);
    this.npcs.push(npc);
  }

  spawnRandomNpc(cfg) {
    const safe = this.findSafeWalkablePos(cfg.x, cfg.y);
    const startFrame = (cfg.variant || 0) * 4;
    const shadow = this.add.ellipse(safe.x, safe.y + 1, 14, 6, 0x000000, 0.28).setDepth(computeEntityDepth(safe.y, 0, -2));
    const sprite = this.add.sprite(safe.x, safe.y, 'npc_random', startFrame).setDepth(computeEntityDepth(safe.y));
    const is32 = (sprite.frame?.height || 32) >= 40;
    sprite.setOrigin(0.5, is32 ? 0.90 : 0.85);
    const idleAnim = `npc_random_${cfg.variant || 0}_down`;
    if (this.anims.exists(idleAnim)) sprite.play(idleAnim);

    const safePatrol = (cfg.patrol || []).map((pt) => this.findSafeWalkablePos(pt.x, pt.y));

    const npc = {
      id: cfg.id,
      name: cfg.name,
      kind: 'random',
      variant: cfg.variant || 0,
      sprite,
      shadow,
      lines: cfg.lines,
      patrol: safePatrol,
      patrolIdx: 0,
      waitUntil: 0,
    };
    this.npcBehavior?.attach(npc, cfg);
    this.npcs.push(npc);
  }

  updatePatrollingNpcs(time, delta) {
    if (this.npcBehavior) {
      this.npcBehavior.update(time, delta, this.npcs, this.player, DialogSystem.isOpen || this.isInteracting);
      return;
    }
    const dt = delta / 1000;
    this.npcs.forEach((n) => {
      if (n.shadow?.active && n.sprite?.active) {
        n.shadow.setPosition(n.sprite.x, n.sprite.y + 1);
        n.shadow.setDepth(computeEntityDepth(n.sprite.y, 0, -2));
      }
      if (n.kind !== 'random' || !n.patrol || n.patrol.length < 2 || !n.sprite?.active) return;
      syncEntityDepth(n.sprite);
      if (time < n.waitUntil) return;

      const target = n.patrol[n.patrolIdx];
      const dx = target.x - n.sprite.x;
      const dy = target.y - n.sprite.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 3) {
        n.patrolIdx = (n.patrolIdx + 1) % n.patrol.length;
        n.waitUntil = time + 1100;
        const downAnim = `npc_random_${n.variant}_down`;
        if (this.anims.exists(downAnim)) n.sprite.play(downAnim, true);
        return;
      }

      const speed = 28;
      n.sprite.x += (dx / dist) * speed * dt;
      n.sprite.y += (dy / dist) * speed * dt;

      if (Math.abs(dx) >= Math.abs(dy)) {
        n.sprite.setFlipX(dx < 0);
        const sideAnim = `npc_random_${n.variant}_side`;
        if (this.anims.exists(sideAnim)) n.sprite.play(sideAnim, true);
      } else {
        n.sprite.setFlipX(false);
        const downAnim = `npc_random_${n.variant}_down`;
        if (this.anims.exists(downAnim)) n.sprite.play(downAnim, true);
      }
    });
  }

  // ===========================================================================
  // INTERAÇÃO [E / ENTER] & PORTAS DE TRANSIÇÃO
  // ===========================================================================
  findNearestInteractTarget() {
    if (!this.player?.sprite) return null;
    const px = this.player.sprite.x;
    const py = this.player.sprite.y - 6;

    let best = null;
    let bestDist = 36;

    this.npcs.forEach((npc) => {
      if (npc.kind === 'deco' || !npc.sprite?.active) return;
      const d = Phaser.Math.Distance.Between(px, py, npc.sprite.x, npc.sprite.y - 8);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'npc', ref: npc };
      }
    });

    this.interactables.forEach((item) => {
      if (!item.sprite?.active) return;
      const d = Phaser.Math.Distance.Between(px, py, item.x, item.y);
      if (d < bestDist) {
        bestDist = d;
        best = { kind: 'item', ref: item };
      }
    });

    return best;
  }

  async handleInteract() {
    if (
      this.isInteracting ||
      DialogSystem.isOpen ||
      DialogSystem.isRecentlyClosed(this) ||
      VigiaSystem.isPausedModal ||
      CutsceneSystem.isPlaying ||
      this.inMinigame ||
      this.isTransitioning
    ) {
      return;
    }

    const target = this.findNearestInteractTarget();
    if (!target) return;

    this.isInteracting = true;
    GamepadSystem.consumeAction('confirm');
    this.player.sprite.body.setVelocity(0, 0);
    this.player.playAction('idle');

    try {
      if (target.kind === 'npc') {
        const npc = target.ref;
        this.npcBehavior?.beginInteraction(npc);
        try {
          if (npc.kind === 'story') {
            await Cap1QuestController.handleStoryNpcInteract(this, npc.id);
            this.refreshHud();
            this.rebuildMapEntitiesOnly();
          } else {
            const dlg = this.npcBehavior ? this.npcBehavior.resolveDialogue(npc, this.saveState) : npc.lines;
            if (dlg && dlg.length > 0) {
              await DialogSystem.show(this, dlg);
            }
            this.refreshHud();
          }
        } finally {
          this.npcBehavior?.endInteraction(npc);
        }
        return;
      }

      const item = target.ref;
      const flags = this.saveState.flags;

      if (item.type === 'humor') {
        await DialogSystem.show(this, HUMOR_OBJECTS[item.dialogKey] || []);
      } else if (item.type === 'shop') {
        this.openCantinaShop();
      } else if (item.type === 'note') {
        await DialogSystem.show(this, HUMOR_OBJECTS.nota_grimorio);
        flags.notaRasgadaColetada = true;
        SaveSystem.persist(this.saveState);
        AudioSystem.playPage(this);
        UIBuilder.showToast(this, 'Coletável #1 registrado: Nota Rasgada!', PALETTE.NEON_VIOLET, 46);
        this.rebuildMapEntitiesOnly();
      } else if (item.type === 'potion') {
        this.player.potions += 1;
        this.saveState.potions = this.player.potions;
        flags.collectedItems = [...(flags.collectedItems || []), item.id];
        SaveSystem.persist(this.saveState);
        AudioSystem.playPotion(this);
        UIBuilder.showToast(this, '+1 Poção de Cura! (Use em [ESC/TAB])', PALETTE.LIME, 48);
        this.rebuildMapEntitiesOnly();
      } else if (item.type === 'salgado') {
        this.player.salgados += 1;
        this.saveState.salgados = this.player.salgados;
        flags.collectedItems = [...(flags.collectedItems || []), item.id];
        SaveSystem.persist(this.saveState);
        AudioSystem.playPotion(this);
        UIBuilder.showToast(this, '+1 Salgado do Sesc!', PALETTE.BRIGHT_GOLD, 48);
        this.rebuildMapEntitiesOnly();
      } else if (item.type === 'cafe') {
        this.player.cafes += 1;
        this.saveState.cafes = this.player.cafes;
        flags.collectedItems = [...(flags.collectedItems || []), item.id];
        SaveSystem.persist(this.saveState);
        AudioSystem.playPotion(this);
        UIBuilder.showToast(this, '+1 Café Energético!', PALETTE.ORANGE, 48);
        this.rebuildMapEntitiesOnly();
      } else if (item.type === 'crystal') {
        this.player.reviveAllParty();
        this.saveCurrentProgress();
      } else if (item.type === 'bridge') {
        this.bridgeEntries.forEach(({ zone, col, row }) => {
          this.worldMap.setTileAt('ground', col, row, 37);
          this.worldMap.setTileAt('wallBase', col, row, -1);
          this.worldPhysics.removeWall(zone);
        });
        this.bridgeEntries = [];
        flags.ponteDesenhada = true;
        SaveSystem.persist(this.saveState);
        AudioSystem.playPage(this);
        this.cameras.main.flash(200, 92, 225, 230);
        UIBuilder.showToast(this, 'Ponte de Grafite desenhada! Caminho livre!', PALETTE.CYAN, 48);
        this.loadMap(this.currentMapId, this.player.sprite.x, this.player.sprite.y, this.player.facing);
      }
      this.refreshHud();
    } finally {
      this.isInteracting = false;
      this.inputCooldownUntil = (this.time?.now || 0) + 150;
      GamepadSystem.consumeAction('confirm');
    }
  }

  checkEntranceOverlap() {
    if (this.isTransitioning || !this.entrances.length) return;
    if (this.time.now < (this.entranceCooldownUntil || 0)) return;
    const px = this.player.sprite.x;
    const py = this.player.sprite.y;

    for (let i = 0; i < this.entrances.length; i += 1) {
      const ent = this.entrances[i];
      if (px >= ent.x && px <= ent.x + ent.w && py >= ent.y && py <= ent.y + ent.h) {
        if (this.inBattle) {
          if (this.time.now - this.lastBlockToastAt > 2000) {
            this.lastBlockToastAt = this.time.now;
            UIBuilder.showToast(this, 'Derrote os inimigos da sala antes de sair!', PALETTE.BRIGHT_RED, 48);
          }
          return;
        }
        this.transitionToEntrance(ent);
        return;
      }
    }
  }

  transitionToEntrance(ent) {
    this.isTransitioning = true;
    this.player.sprite.body.setVelocity(0, 0);
    AudioSystem.playDoor(this);

    this.cameras.main.fadeOut(130, 15, 14, 23);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (!this.sys.isActive()) return;
      this.loadMap(ent.targetMap, ent.targetX, ent.targetY, ent.targetFacing || 'down', false, true);
      this.cameras.main.fadeIn(140, 15, 14, 23);
      this.cameras.main.once('camerafadeincomplete', () => {
        this.isTransitioning = false;
        this.entranceCooldownUntil = this.time.now + 420;
        Cap1QuestController.checkMapEntryEvents(this, ent.targetMap);
      });
    });
  }

  // ===========================================================================
  // ENCONTROS DE COMBATE, PROJÉTEIS & GANCHOS DO CHEFE "O FRAGMENTO"
  // ===========================================================================
  startEncounter(cfg) {
    this.enemies.forEach((e) => e.destroy?.());
    this.allies.forEach((a) => a.destroy?.());
    this.projectiles.forEach((p) => p.sprite?.destroy?.());

    this.enemies = cfg.enemies || [];
    this.allies = cfg.allies || [];
    this.projectiles = [];

    this.enemies.forEach((enemy) => {
      if (enemy?.sprite) {
        this.worldPhysics.registerEntity(enemy.sprite, 0);
      }
    });

    this.activeEncounter = {
      id: cfg.id,
      label: cfg.label || 'Combate',
      timerSeconds: cfg.timerSeconds || 0,
      timerLeft: cfg.timerSeconds || 0,
      pendingTransition: false,
      triadRefs: null,
      bossRef: null,
      onEnemyKilled: cfg.onEnemyKilled || null,
      onVictory: cfg.onVictory || null,
    };

    this.inBattle = true;
    this.player.combatUnlocked = true;
    const isBossFight = this.enemies.some((e) => e.isFinalBoss || e.isMedeirosBoss);
    if (isBossFight) {
      this.stampArenaDamage(272, 184, 'slam');
      this.stampArenaDamage(212, 224, 'rift');
      this.stampArenaDamage(334, 224, 'rift');
    }
    this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { isBoss: isBossFight });
    this.refreshHud();
    this.updateBottomPrompt();
  }

  stampArenaDamage(x, y, type = 'crater') {
    SescEpisode1Renderer.stampBattleDamage(this, this.mapGroup, x, y, type);
  }

  spawnEnemyProjectile(x, y, vx, vy, damage, owner) {
    const sprite = this.add
      .sprite(x, y, 'props_objects', 6)
      .setScale(0.95)
      .setTint(PALETTE.BRIGHT_RED)
      .setDepth(computeEntityDepth(y, 0, 2));

    this.projectiles.push({
      active: true,
      reflected: false,
      x,
      y,
      vx,
      vy,
      damage,
      owner,
      sprite,
      setTint: (c) => sprite.setTint(c),
    });
  }

  updateProjectiles(delta) {
    const dt = delta / 1000;
    const worldBounds = this.physics.world.bounds;

    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      if (!p.active) {
        p.sprite?.destroy?.();
        this.projectiles.splice(i, 1);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.sprite.setPosition(p.x, p.y);
      syncEntityDepth(p.sprite, 0, 2);

      if (p.x < 0 || p.y < 0 || p.x > worldBounds.width || p.y > worldBounds.height) {
        p.active = false;
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
        continue;
      }

      if (!p.reflected && this.player?.sprite?.active) {
        const dist = Phaser.Math.Distance.Between(p.x, p.y, this.player.sprite.x, this.player.sprite.y - 6);
        if (dist <= 16) {
          if (this.player.isParryWindow()) {
            p.reflected = true;
            p.vx *= -1.7;
            p.vy *= -1.7;
            p.setTint(PALETTE.CYAN);
            this.player.triggerParryFeedback(this.enemies);
            this.refreshHud();
          } else {
            this.player.takeDamage(p.damage, true, p.owner, this.enemies);
            p.active = false;
            p.sprite.destroy();
            this.projectiles.splice(i, 1);
            this.refreshHud();
          }
        }
      } else if (p.reflected) {
        for (let j = 0; j < this.enemies.length; j += 1) {
          const enemy = this.enemies[j];
          if (!enemy?.alive || enemy.state === 'hidden_in_triad') continue;
          const dist = Phaser.Math.Distance.Between(p.x, p.y, enemy.sprite.x, enemy.sprite.y - 6);
          if (dist <= 19) {
            enemy.takeDamage(p.damage * 2.4, p.vx, p.vy, 160, true, true);
            p.active = false;
            p.sprite.destroy();
            this.projectiles.splice(i, 1);
            break;
          }
        }
      }
    }
  }

  onSkirmishThresholdReached(boss) {
    Cap1QuestController.handleSkirmishSplit(this, boss);
  }

  triggerBossPhase2(boss) {
    Cap1QuestController.triggerBossPhase2(this, boss);
  }

  triggerBossPhase3(boss) {
    Cap1QuestController.triggerBossPhase3(this, boss);
  }

  onBossReadyForUltimate(boss) {
    Cap1QuestController.onBossReadyForUltimate(this, boss);
  }

  onUltimateExecuted() {
    Cap1QuestController.onBossUltimateSpeech(this);
  }

  triggerMedeirosSynergyPrompt(boss, synNum) {
    Cap1QuestController.triggerMedeirosSynergy(this, boss, synNum);
  }

  onMedeirosReadyForQte(boss) {
    Cap1QuestController.onMedeirosReadyForQte(this, boss);
  }

  async onEnemyDefeated(enemy) {
    if (enemy && enemy.damage > 0) {
      const reward = enemy.isFinalBoss ? 80 : 12;
      this.saveState.coins = (this.saveState.coins ?? 25) + reward;
      SaveSystem.persist(this.saveState);
    }

    const enc = this.activeEncounter;
    if (!enc) return;

    if (enc.onEnemyKilled) {
      enc.pendingTransition = true;
      await enc.onEnemyKilled(enemy);
      if (this.activeEncounter === enc) enc.pendingTransition = false;
    }

    // Fase 2 de O Fragmento: ao derrotar as 3 Cópias Ágeis, retorna à forma principal (Fase 3)!
    if (enc.triadRefs && enc.triadRefs.every((e) => !e.alive)) {
      const boss = enc.bossRef;
      enc.pendingTransition = true;
      enc.triadRefs = null;
      await Cap1QuestController.triggerBossPhase3(this, boss);
    }
  }

  async finishActiveEncounter(isFailure = false) {
    const enc = this.activeEncounter;
    this.activeEncounter = null;
    this.inBattle = false;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);

    this.enemies.forEach((e) => e.destroy?.());
    this.enemies = [];
    this.allies.forEach((a) => a.destroy?.());
    this.allies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];

    if (isFailure) {
      AudioSystem.playCancel(this);
      AudioSystem.playMusic(this, 'corrupted');
      UIBuilder.showToast(this, '45s esgotados! Interaja com o Orbe p/ tentar de novo!', PALETTE.ORANGE, 48);
      this.refreshHud();
      this.updateBottomPrompt();
      return;
    }

    this.refreshHud();
    this.updateBottomPrompt();
    if (enc?.onVictory) {
      await enc.onVictory();
    }
    this.refreshHud();
  }

  showGameOverRetryOverlay() {
    if (this.endOverlayObjects.length > 0) return;

    this.inBattle = false;
    this.activeEncounter = null;
    this.enemies.forEach((e) => e.destroy?.());
    this.enemies = [];
    this.allies.forEach((a) => a.destroy?.());
    this.allies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];

    AudioSystem.playCancel(this);
    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.8)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11600)
      .setInteractive();

    const panel = UIBuilder.drawPanel(this, centerX() - 122, 62, 244, 114, {
      borderColor: PALETTE.BRIGHT_RED,
      depth: 11601,
    });

    const t1 = UIBuilder.createText(this, centerX(), 74, 'ESQUADRÃO DERROTADO!', {
      color: PALETTE.BRIGHT_RED,
      originX: 0.5,
      depth: 11603,
    });
    const t2 = UIBuilder.createText(this, centerX(), 92, 'O Vigia rebobina este fio do tempo...', {
      color: 0xdbeeff,
      originX: 0.5,
      depth: 11603,
    });

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'retry', label: 'TENTAR NOVAMENTE', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 76,
        startY: 116,
        spacingY: 22,
        hitWidth: 160,
        depth: 11605,
        onSelect: (opt) => {
          this.endOverlayObjects.forEach((o) => o?.destroy?.());
          this.endOverlayObjects = [];
          if (opt.id === 'retry') {
            this.player.reviveAllParty();
            this.saveState.party = this.player.party;
            SaveSystem.persist(this.saveState);
            this.loadMap(this.currentMap.id, this.saveState.position.x, this.saveState.position.y, this.player.facing, true);
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );

    this.endOverlayObjects = [backdrop, panel, t1, t2, menu];
  }

  showChapterCompleteOverlay() {
    if (this.endOverlayObjects.length > 0) return;

    const hubDone = SaveSystem.getHubQuestsDone();
    const mvAmmo = SaveSystem.getMvAmmo();
    const vigiaReady = SaveSystem.isVigiaUnlocked();

    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.84)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(11500)
      .setInteractive();

    const panel = UIBuilder.drawPanel(this, centerX() - 146, 32, 292, 176, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: 11501,
    });

    const t1 = UIBuilder.createText(this, centerX(), 42, 'EPISÓDIO 1 CONCLUÍDO!', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: 11503,
    });
    const t2 = UIBuilder.createText(this, centerX(), 58, 'O Último Dia no Sesc — 23 Cenas (Roteiro v2.4)', {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: 11503,
    });
    const t3 = UIBuilder.createText(
      this,
      centerX(),
      74,
      `Hub: ${hubDone}/5 • Munição Mv: ${mvAmmo} • Ep. 2 Liberado!`,
      {
        color: PALETTE.LIME,
        originX: 0.5,
        depth: 11503,
      }
    );

    const options = [
      { id: 'ep2', label: 'IR PARA EP. 2 — ACRELÂNDIA', enabled: true },
      { id: 'explore', label: 'EXPLORAR SESC (MODO LIVRE)', enabled: true },
    ];
    if (vigiaReady) {
      options.push({ id: 'ng_plus', label: 'NEW GAME+ (JOGAR C/ O VIGIA)', enabled: true });
    }
    options.push({ id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true });

    const menu = UIBuilder.createMenu(this, options, {
      startX: centerX() - 114,
      startY: 98,
      spacingY: 20,
      hitWidth: 232,
      depth: 11505,
      onSelect: (opt) => {
        this.endOverlayObjects.forEach((o) => o?.destroy?.());
        this.endOverlayObjects = [];
        if (opt.id === 'ep2') {
          SaveSystem.startEpisode2FromCurrent();
          this.scene.start('Ep2AcrelandiaScene');
        } else if (opt.id === 'explore') {
          this.rebuildMapEntitiesOnly();
          this.refreshHud();
        } else if (opt.id === 'ng_plus') {
          SaveSystem.createNewSave('marcelo_lima', { newGamePlus: true });
          this.scene.restart({ fromNewGame: true });
        } else {
          this.scene.start('TitleScene');
        }
      },
    });

    this.endOverlayObjects = [backdrop, panel, t1, t2, t3, menu];
  }

  // ===========================================================================
  // LOOP PRINCIPAL (60 FPS)
  // ===========================================================================
  update(time, delta) {
    if (this.inMinigame) return;

    this.updateParallax(delta);
    this.multiverseCam?.update(time, delta);
    this.atmosphere?.update(time, delta);
    if (this.objectiveCompass && this.currentMap) {
      const f = this.saveState?.flags || {};
      let targetMapId = null;
      let targetLabel = '';
      if (!f.prologueCompleted) {
        if (!f.questMvCatDone) { targetMapId = 'sesc_norte_jardim'; targetLabel = 'FIGUEIRA (MV)'; }
        else if (!f.questQuadraPenaltyDone) { targetMapId = 'quadra_sesc'; targetLabel = 'QUADRA'; }
        else if (!f.questClariceDone) { targetMapId = 'biblioteca'; targetLabel = 'BIBLIOTECA'; }
        else if (!f.questAlvesDone) { targetMapId = 'capela_patio'; targetLabel = 'CAPELA'; }
        else if (!f.questMaryaDone) { targetMapId = 'sesc_patio_central'; targetLabel = 'MARYA'; }
        else { targetMapId = 'sesc_patio_central'; targetLabel = 'ESCADARIA'; }
      } else if (!f.chapter1Complete) {
        if (!f.lipeIntroDone) { targetMapId = 'sesc_patio_central'; targetLabel = 'FRAGMENTO'; }
        else if (!f.subsoloReuniaoDone) { targetMapId = 'vestiario'; targetLabel = 'VESTIARIO'; }
        else if (!f.armarioUpgradesDone) { targetMapId = 'deposito_materiais'; targetLabel = 'DEPOSITO'; }
        else if (!f.corredorVigiaSeen) { targetMapId = 'corredores_bloco_a'; targetLabel = 'BLOCO A'; }
        else if (!f.medeirosDefeated) { targetMapId = 'sesc_patio_central'; targetLabel = 'MEDEIROS'; }
      }
      const storyNpc = this.npcs?.find((n) => n.kind === 'story' && n.badge && n.sprite?.active);
      this.objectiveCompass.update(delta, {
        hidden: Boolean(this.inBattle || this.inMinigame || this.isPaused || this.inModal || DialogSystem.isOpen || CutsceneSystem.isPlaying),
        maps: SESC_MAPS,
        currentMapId: this.currentMap.id,
        entrances: this.currentMap.entrances || [],
        targetMapId,
        targetLabel,
        localTarget: storyNpc ? { x: storyNpc.sprite.x, y: storyNpc.sprite.y } : null,
      });
    }

    if (
      this.isPaused ||
      this.isTransitioning ||
      DialogSystem.isOpen ||
      VigiaSystem.isPausedModal ||
      CutsceneSystem.isPlaying
    ) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      if (GamepadSystem.justPressed('start') && !DialogSystem.isOpen && !CutsceneSystem.isPlaying && this.isPaused) {
        this.closePauseMenu();
      }
      return;
    }

    if (this.endOverlayObjects.length > 0) return;

    if (GamepadSystem.justPressed('start')) {
      this.openPauseMenu();
      return;
    }

    if (
      !this.isInteracting &&
      !DialogSystem.isOpen &&
      !DialogSystem.isRecentlyClosed(this) &&
      time >= this.inputCooldownUntil &&
      !this.inBattle &&
      GamepadSystem.justPressed('confirm')
    ) {
      this.handleInteract();
      return;
    }

    this.elapsedSessionMs += delta;

    this.player.update(time, this.keys, this.enemies, this.projectiles, () => this.refreshHud());

    // Física da água na Piscina do Sesc (estritamente dentro da lâmina d'água, nunca no deck de pedra!)
    if (this.currentMapId === 'piscina_sesc' && this.player?.sprite?.body) {
      const px = this.player.sprite.x;
      const py = this.player.sprite.y;
      const inWater = px >= 142 && px <= 284 && py >= 118 && py <= 202;
      if (inWater) {
        const b = this.player.sprite.body;
        b.setVelocity(b.velocity.x * 0.62, b.velocity.y * 0.62);
        this.player.sprite.setTint(0x88ddff);
        if (time >= this.nextRippleAt) {
          this.nextRippleAt = time + 260;
          const ripple = this.add.circle(px, py + 2, 4, PALETTE.CYAN, 0).setDepth(py - 2);
          ripple.setStrokeStyle(1, PALETTE.WHITE, 0.75);
          this.tweens.add({ targets: ripple, scale: 2.6, alpha: 0, duration: 400, onComplete: () => ripple.destroy() });
        }
        this.wasInWater = true;
      } else if (this.wasInWater) {
        this.player.sprite.clearTint();
        this.wasInWater = false;
      }
    }

    if (!this.player.hasAnyHeroAlive()) {
      this.showGameOverRetryOverlay();
      return;
    }

    this.updatePatrollingNpcs(time, delta);

    if (this.inBattle) {
      this.allies.forEach((ally) => ally.update(time, delta, this.enemies));
      this.enemies.forEach((enemy) => enemy.update(time, this.player, this.enemies));
      this.updateProjectiles(delta);

      if (this.activeEncounter?.timerSeconds > 0) {
        const prevSec = Math.ceil(this.activeEncounter.timerLeft);
        this.activeEncounter.timerLeft -= delta / 1000;
        const curSec = Math.ceil(this.activeEncounter.timerLeft);
        if (curSec !== prevSec) this.refreshHud();

        if (this.activeEncounter.timerLeft <= 0) {
          this.finishActiveEncounter(true);
          return;
        }
      }

      if (
        this.inBattle &&
        !DialogSystem.isOpen &&
        !VigiaSystem.isPausedModal &&
        !CutsceneSystem.isPlaying &&
        !this.activeEncounter?.pendingTransition
      ) {
        const aliveEnemies = this.enemies.filter((e) => e.alive && e.state !== 'hidden_in_triad');
        if (aliveEnemies.length === 0 && !this.activeEncounter?.triadRefs) {
          this.finishActiveEncounter(false);
          return;
        }
      }
    }

    this.checkEntranceOverlap();
    this.updateBottomPrompt();
  }

  // ===========================================================================
  // SALVAMENTO, MENU DE STATUS / ESQUADRÃO / INVENTÁRIO [ESC / TAB] & CANTINA
  // ===========================================================================
  saveCurrentProgress() {
    const extraSec = Math.floor(this.elapsedSessionMs / 1000);
    this.elapsedSessionMs %= 1000;

    this.saveState = SaveSystem.save({
      areaId: this.currentMap.id,
      facing: this.player.facing,
      activeCharNum: this.player.activeCharNum,
      party: this.player.party,
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      ink: this.player.ink,
      maxInk: this.player.maxInk,
      ultimate: this.player.ultimate,
      potions: this.player.potions,
      isotonicos: this.player.isotonicos,
      salgados: this.player.salgados,
      cafes: this.player.cafes,
      position: this.player.getPosition(),
      equipment: this.saveState.equipment,
      flags: this.saveState.flags,
      playTimeSeconds: (this.saveState.playTimeSeconds || 0) + extraSec,
    });

    AudioSystem.playSave(this);
    this.refreshHud();
    UIBuilder.showToast(this, 'Progresso do Episódio 1 salvo!', PALETTE.BRIGHT_GOLD, 48);
  }

  openPauseMenu() {
    this.isPaused = true;
    this.game?.events?.emit(AUDIO_EVENTS.GAME_PAUSED, { fator: 0.4 });
    if (this.player) this.player.isPerformingAction = false;
    AudioSystem.playConfirm(this);

    const d = 11500;
    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.72)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d)
      .setInteractive();

    const topW = 384;
    const topH = 122;
    const topX = Math.round(centerX() - topW / 2);
    const topY = 18;
    const topPanel = UIBuilder.drawPanel(this, topX, topY, topW, topH, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: d + 1,
    });

    const activeDef = this.player.getActiveDef();
    const activeSlot = this.player.getActiveSlot();
    const titleBanner = UIBuilder.drawPanel(this, centerX() - 108, topY - 11, 216, 17, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: d + 2,
    });
    const title = UIBuilder.createText(this, centerX(), topY - 6, `ESQUADRÃO SESC — ${activeDef.name.toUpperCase()}`, {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 4,
    });

    const statusGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    const midX = topX + 212;
    statusGfx.lineStyle(1, PALETTE.BRIGHT_GOLD, 0.7);
    statusGfx.lineBetween(midX, topY + 10, midX, topY + topH - 8);

    // Retrato e atributos do personagem ativo
    statusGfx.fillStyle(PALETTE.DARK_NAVY, 1);
    statusGfx.fillRect(topX + 8, topY + 12, 36, 36);
    statusGfx.lineStyle(1, activeDef.accentColor, 1);
    statusGfx.strokeRect(topX + 8, topY + 12, 36, 36);

    const portrait = this.add
      .sprite(topX + 26, topY + 30, 'portraits_ep1', activeDef.portraitFrame ?? 0)
      .setDisplaySize(34, 34)
      .setScrollFactor(0)
      .setDepth(d + 3);

    const wpnTxt = UIBuilder.createText(
      this,
      topX + 50,
      topY + 12,
      activeSlot.has_weapon ? activeDef.shortWeapon : 'Desarmado (Prólogo)',
      { color: activeDef.accentColor, depth: d + 3 }
    );
    const hpTxt = UIBuilder.createText(
      this,
      topX + 50,
      topY + 24,
      `HP: ${this.player.hp}/${this.player.maxHp}  IN: ${this.player.ink}/${this.player.maxInk}`,
      { color: PALETTE.WHITE, depth: d + 3 }
    );
    const ultTxt = UIBuilder.createText(
      this,
      topX + 50,
      topY + 36,
      `ULT[R]: ${Math.round(this.player.ultimate)}%  MOEDAS: ${this.saveState.coins ?? 25}`,
      { color: PALETTE.BRIGHT_GOLD, depth: d + 3 }
    );

    // Grade clicável dos 7 Heróis (+ O Vigia se NG+)
    const squadObjs = [];
    const maxRoster = this.player.party[8]?.unlocked ? 8 : 7;
    for (let num = 1; num <= maxRoster; num += 1) {
      const cDef = EP1_CHARACTERS.find((c) => c.numId === num);
      const cSlot = this.player.party[num];
      const col = (num - 1) % 4;
      const row = Math.floor((num - 1) / 4);
      const sx = topX + 8 + col * 50;
      const sy = topY + 54 + row * 24;
      const isCur = num === this.player.activeCharNum;
      const isUnl = Boolean(cSlot?.unlocked);

      statusGfx.fillStyle(isCur ? 0x2b3a6e : 0x131830, 1);
      statusGfx.fillRect(sx, sy, 47, 20);
      statusGfx.lineStyle(1, isCur ? PALETTE.BRIGHT_GOLD : (isUnl ? cDef.accentColor : PALETTE.DARK_SLATE), 1);
      statusGfx.strokeRect(sx, sy, 47, 20);

      const sLbl = UIBuilder.createText(
        this,
        sx + 3,
        sy + 2,
        isUnl ? `${num}.${cDef.shortName.slice(0, 6)}` : `${num}.???`,
        { color: isUnl ? (isCur ? PALETTE.BRIGHT_GOLD : PALETTE.WHITE) : PALETTE.MID_SLATE, depth: d + 3 }
      );
      const sHp = UIBuilder.createText(
        this,
        sx + 3,
        sy + 11,
        isUnl ? `${cSlot.hp}HP` : 'BLOQ',
        { color: isUnl ? PALETTE.LIME : PALETTE.DARK_SLATE, depth: d + 3 }
      );

      if (isUnl && this.player.combatUnlocked) {
        const z = this.add.zone(sx, sy, 47, 20).setOrigin(0, 0).setScrollFactor(0).setDepth(d + 6).setInteractive({ useHandCursor: true });
        z.on('pointerdown', () => {
          if (this.player.switchCharacter(num)) {
            this.closePauseMenu();
            this.openPauseMenu();
          }
        });
        squadObjs.push(z);
      }
      squadObjs.push(sLbl, sHp);
    }

    // Progresso oficial do Episódio 1 v2.4 (Hub, STATE_MV_AMMO e Integridade do Sesc)
    const hubDone = SaveSystem.getHubQuestsDone();
    const mvAmmo = SaveSystem.getMvAmmo();
    const intBar = this.saveState?.sesc_integrity_bar ?? 100;
    const qStr = `HUB: ${hubDone}/5 | MV AMMO: ${mvAmmo} | SESC: ${intBar}%`;
    const questProgTxt = UIBuilder.createText(this, topX + 8, topY + 105, qStr, {
      color: PALETTE.CYAN,
      depth: d + 3,
    });

    // Coluna direita: ITENS USÁVEIS
    const itemsHdr = UIBuilder.createText(this, midX + 8, topY + 12, 'INVENTÁRIO (Clique p/ usar)', {
      color: PALETTE.BRIGHT_GOLD,
      depth: d + 3,
    });
    const itemRows = [
      { id: 'use_potion', label: 'POÇÃO (+65 HP)', qty: this.player.potions },
      { id: 'use_iso', label: 'ISOTÔNICO (+50% TIME)', qty: this.player.isotonicos },
{ id: 'use_salgado', label: 'SALGADO (+45HP/+IN)', qty: this.player.salgados },
  { id: 'use_cafe', label: 'CAFÉ (+IN/+40% ULT)', qty: this.player.cafes },
    ];
    const itemObjs = [];
    itemRows.forEach((it, i) => {
      const iy = topY + 28 + i * 17;
      const enabled = it.qty > 0;
      const lbl = UIBuilder.createText(this, midX + 10, iy, it.label, {
        color: enabled ? PALETTE.WHITE : PALETTE.MID_SLATE,
        depth: d + 3,
      });
      const qtyTxt = UIBuilder.createText(this, topX + topW - 8, iy, `x${it.qty}`, {
        color: enabled ? PALETTE.BRIGHT_GOLD : PALETTE.DARK_SLATE,
        originX: 1,
        depth: d + 3,
      });
      const izone = this.add
        .zone(midX + 6, iy - 2, topW - (midX - topX) - 12, 15)
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: enabled })
        .setDepth(d + 6)
        .setScrollFactor(0);
      izone.on('pointerdown', () => {
        if (enabled) this.handlePauseOption(it.id);
      });
      itemObjs.push(lbl, qtyTxt, izone);
    });

    const eq = this.saveState.equipment || {};
    const eqBadges = [];
    if (eq.dadoSorte) eqBadges.push('Prorr+5%');
    if (eq.jasonLeadGloves) eqBadges.push('Chumbo');
    if (eq.acerolaArmorV2) eqBadges.push('Arm+40%');
    if (eq.andreyJudgeGavel) eqBadges.push('Martelo');
    if (eq.maryaHighVoltageWhip) eqBadges.push('Chicote');
    const eqTxt = UIBuilder.createText(
      this,
      midX + 8,
      topY + 105,
      eqBadges.length ? `UPG: ${eqBadges.slice(0, 3).join(' ')}` : 'UPG: Nenhum',
      { color: PALETTE.LIME, depth: d + 3 }
    );

    const botW = 178;
    const botH = 86;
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
        { id: 'map', label: 'MAPA DO SESC', enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'controls', label: 'CONTROLES', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: botX + 22,
        startY: botY + 7,
        spacingY: 15,
        hitWidth: botW - 30,
        depth: d + 5,
        onSelect: (opt) => this.handlePauseOption(opt.id),
      }
    );

    this.pauseModalObjects = [
      backdrop, topPanel, titleBanner, title, statusGfx, portrait,
      wpnTxt, hpTxt, ultTxt, ...squadObjs, questProgTxt, itemsHdr,
      ...itemObjs, eqTxt, botPanel, menu,
    ];
  }

  openCantinaShop() {
    this.isPaused = true;
    AudioSystem.playConfirm(this);

    const d = 11500;
    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.76)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d)
      .setInteractive();

    const panel = UIBuilder.drawPanel(this, centerX() - 138, 34, 276, 172, {
      borderColor: PALETTE.BRIGHT_GOLD,
      depth: d + 1,
    });

    const coins = this.saveState.coins ?? 25;
    const title = UIBuilder.createText(this, centerX(), 44, 'CANTINA DO SESC', {
      color: PALETTE.BRIGHT_GOLD,
      originX: 0.5,
      depth: d + 3,
    });
    const coinLbl = UIBuilder.createText(this, centerX(), 58, `MOEDAS: ${coins}`, {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: d + 3,
    });

    const items = [
      { id: 'buy_salgado', label: 'SALGADO (+45HP +30EN)', tag: '15$', cost: 15, enabled: coins >= 15 },
      { id: 'buy_cafe', label: 'CAFÉ PRETO (+EN +40%ULT)', tag: '15$', cost: 15, enabled: coins >= 15 },
      { id: 'buy_potion', label: 'POÇÃO DE CURA (+65HP)', tag: '20$', cost: 20, enabled: coins >= 20 },
      { id: 'buy_iso', label: 'ISOTÔNICO (+50% TIME)', tag: '30$', cost: 30, enabled: coins >= 30 },
      { id: 'close', label: 'FECHAR', enabled: true },
    ];

    const menu = UIBuilder.createMenu(this, items, {
      startX: centerX() - 114,
      startY: 78,
      spacingY: 22,
      hitWidth: 234,
      depth: d + 5,
      onSelect: (opt) => {
        if (opt.id === 'close') {
          this.closePauseMenu();
          return;
        }
        const curCoins = this.saveState.coins ?? 25;
        if (curCoins < opt.cost) {
          AudioSystem.playCancel(this);
          return;
        }
        this.saveState.coins = curCoins - opt.cost;
        if (opt.id === 'buy_salgado') this.saveState.salgados = (this.player.salgados += 1);
        else if (opt.id === 'buy_cafe') this.saveState.cafes = (this.player.cafes += 1);
        else if (opt.id === 'buy_potion') this.saveState.potions = (this.player.potions += 1);
        else if (opt.id === 'buy_iso') this.saveState.isotonicos = (this.player.isotonicos += 1);
        SaveSystem.persist(this.saveState);
        AudioSystem.playPotion(this);
        this.closePauseMenu();
        this.openCantinaShop();
      },
    });

    this.pauseModalObjects = [backdrop, panel, title, coinLbl, menu];
  }

  openCampusMapOverlay() {
    this.isPaused = true;
    AudioSystem.playConfirm(this);

    const d = 11500;
    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0c1b36, 1)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(d)
      .setInteractive();

    const objs = [backdrop];

    if (this.textures.exists('bg_mapa_sesc')) {
      const croppedKey = 'bg_mapa_sesc_clean';
      if (!this.textures.exists(croppedKey)) {
        const srcImg = this.textures.get('bg_mapa_sesc').getSourceImage();
        const sw = srcImg.width;
        const sh = Math.round(srcImg.height * 0.94);
        const cTex = this.textures.createCanvas(croppedKey, sw, sh);
        cTex.getContext().drawImage(srcImg, 0, 0, sw, sh, 0, 0, sw, sh);
        cTex.refresh();
      }
      const mapImg = this.add
        .image(0, 0, croppedKey)
        .setOrigin(0, 0)
        .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
        .setScrollFactor(0)
        .setDepth(d + 1);
      objs.push(mapImg);
    }

    const footerMask = this.add
      .rectangle(centerX(), 212, 280, 38, 0x0e203d, 0.96)
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(d + 3);
    objs.push(footerMask);

    const curId = this.currentMap?.id || 'sesc_patio_central';
    const pinCoords = {
      capela_patio: { x: 98, y: 66 },
      sesc_norte_jardim: { x: 88, y: 92 },
      horta_sesc: { x: 142, y: 84 },
      area_coberta: { x: 108, y: 142 },
      cantina: { x: 96, y: 146 },
      atelie_artes: { x: 88, y: 174 },
      sesc_patio_central: { x: 213, y: 122 },
      piscina_sesc: { x: 184, y: 168 },
      corredores_bloco_a: { x: 256, y: 112 },
      deposito_materiais: { x: 242, y: 112 },
      lab_bloco_a: { x: 274, y: 112 },
      biblioteca: { x: 312, y: 92 },
      terraco_sesc: { x: 298, y: 64 },
      quadra_sesc: { x: 304, y: 148 },
      vestiario: { x: 304, y: 148 },
      teatro_sesc: { x: 334, y: 164 },
      bloco_c_galeria: { x: 378, y: 66 },
    };
    const pos = pinCoords[curId] || pinCoords.bloco_c_galeria;

    const pinHalo = this.add.circle(pos.x, pos.y, 10, PALETTE.BRIGHT_GOLD, 0.35).setScrollFactor(0).setDepth(d + 4);
    const pinDot = this.add.circle(pos.x, pos.y, 4.5, PALETTE.BRIGHT_GOLD, 1).setStrokeStyle(1.5, PALETTE.BRIGHT_RED, 1).setScrollFactor(0).setDepth(d + 5);
    this.tweens.add({ targets: [pinHalo, pinDot], scale: { from: 0.9, to: 1.35 }, yoyo: true, repeat: -1, duration: 420 });
    objs.push(pinHalo, pinDot);

    const locTxt = UIBuilder.createText(this, centerX(), 198, `LOCAL ATUAL: ${this.currentMap?.title || 'Sesc'}`, {
      color: PALETTE.CYAN,
      originX: 0.5,
      depth: d + 5,
    });
    const closeMenu = UIBuilder.createMenu(this, [{ id: 'back', label: 'VOLTAR AO MENU', enabled: true }], {
      startX: centerX() - 56,
      startY: 208,
      spacingY: 16,
      hitWidth: 130,
      depth: d + 6,
      onSelect: () => {
        this.closePauseMenu();
        this.openPauseMenu();
      },
    });
    objs.push(locTxt, closeMenu);
    this.pauseModalObjects = objs;
  }

  closePauseMenu() {
    this.pauseModalObjects.forEach((o) => o?.destroy?.());
    this.pauseModalObjects = [];
    this.isPaused = false;
    this.game?.events?.emit(AUDIO_EVENTS.GAME_RESUMED);
    this.refreshHud();
  }

  handlePauseOption(optionId) {
    if (optionId === 'use_potion' && this.player.usePotion()) {
      this.saveState.potions = this.player.potions;
      this.saveState.party = this.player.party;
      SaveSystem.persist(this.saveState);
      this.closePauseMenu();
      this.openPauseMenu();
      return;
    }
    if (optionId === 'use_iso' && this.player.useIsotonico()) {
      this.saveState.isotonicos = this.player.isotonicos;
      this.saveState.party = this.player.party;
      SaveSystem.persist(this.saveState);
      this.closePauseMenu();
      this.openPauseMenu();
      return;
    }
    if (optionId === 'use_salgado' && this.player.useSalgado()) {
      this.saveState.salgados = this.player.salgados;
      this.saveState.party = this.player.party;
      SaveSystem.persist(this.saveState);
      this.closePauseMenu();
      this.openPauseMenu();
      return;
    }
    if (optionId === 'use_cafe' && this.player.useCafe()) {
      this.saveState.cafes = this.player.cafes;
      this.saveState.party = this.player.party;
      this.saveState.ultimate = this.player.ultimate;
      SaveSystem.persist(this.saveState);
      this.closePauseMenu();
      this.openPauseMenu();
      return;
    }

    switch (optionId) {
      case 'map':
        this.closePauseMenu();
        this.openCampusMapOverlay();
        break;
      case 'resume':
        this.closePauseMenu();
        break;
      case 'save':
        this.saveCurrentProgress();
        this.closePauseMenu();
        break;
      case 'controls':
        this.saveCurrentProgress();
        this.closePauseMenu();
        this.scene.start('ControlsScene', { returnTo: 'SescExploreScene' });
        break;
      case 'title':
        this.closePauseMenu();
        this.scene.start('TitleScene');
        break;
      default:
        break;
    }
  }
}
