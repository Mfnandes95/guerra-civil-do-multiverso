/**
 * Cap2GrimorioScene: Cena principal Top-Down Action RPG do CAPÍTULO 2 — O GRIMÓRIO.
 * Controla exploração do Bloco B em 4 camadas parallax, puzzles espaciais, missões
 * secundárias, combate com Marcelo Vitor e o confronto de 3 fases contra O Guardião.
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { getCharacterById } from '../data/characters.js';
import {
  TILE_SIZE_C2,
  C2_SOLID_TILES,
  C2_ETHEREAL_GAPS,
  CAP2_MAPS,
} from '../data/maps/cap2Maps.js';
import { PlayerVitor } from '../entities/PlayerVitor.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AUDIO_EVENTS } from '../systems/MultiverseAudioManager.js';
import { Cap2CutsceneSystem } from '../systems/Cap2CutsceneSystem.js';
import { Cap2QuestController } from '../systems/Cap2QuestController.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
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

const C2_WALL_BASE_TILES = new Set([...C2_SOLID_TILES, ...C2_ETHEREAL_GAPS]);

export class Cap2GrimorioScene extends Phaser.Scene {
  constructor() {
    super('Cap2GrimorioScene');
  }

  init(data = {}) {
    this.launchData = data;
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);

    let saveState = SaveSystem.getActiveState() || SaveSystem.load();
    if (!saveState || saveState.activeChapter !== 2) {
      saveState = SaveSystem.startChapter2FromCurrent();
    }
    this.saveState = saveState;

    this.inBattle = false;
    this.isPaused = false;
    this.isTransitioning = false;
    this.isInteracting = false;
    this.inModal = false;

    this.parallaxObjects = [];
    this.interactables = [];
    this.enemies = [];
    this.projectiles = [];
    this.acidTiles = [];
    this.floorTileSprites = new Map();
    this.pauseObjects = [];
    this.endOverlayObjects = [];
    this.hudObjects = [];
    this.nextAcidTickAt = 0;

    this.mapGroup = this.add.group();
    this.multiverseCam = new MultiverseCameraController(this, {
      reduceMotion: Boolean(this.saveState?.settings?.reduceMotion),
      initialMode: CAMERA_MODES.ROOM_LOCKED,
      initialCharacterId: 'mv',
    });
    this.worldPhysics = new WorldPhysicsManager(this);
    this.wallBodies = this.worldPhysics.groundWalls;
    this.worldMap = new WorldMapRenderer(this, this.worldPhysics);
    this.beamGfx = this.add.graphics().setDepth(DEPTH_LAYERS.COMBAT_FX);
    this.darknessOverlay = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(7500);

    this.questCtrl = new Cap2QuestController(this);

    const charData = getCharacterById('marcelo_vitor');
    const c2 = this.saveState.cap2;
    const startMapId = CAP2_MAPS[this.saveState.areaId] ? this.saveState.areaId : 'bloco_b_corredor';
    const spawnPos = this.saveState.position || { x: 48, y: 112 };

    this.player = new PlayerVitor(this, spawnPos.x, spawnPos.y, charData, {
      hp: this.saveState.hp,
      maxHp: charData.stats.hp,
      maxHpBonus: c2.c2_maxHpBonus || 0,
      atkBonusPct: c2.c2_atkBonusPct || 0,
      ultimate: this.saveState.ultimate || 0,
      elixirs: c2.c2_elixirs ?? 2,
      tonicos: c2.c2_tonicos ?? 1,
combatUnlocked: Boolean(c2.c2_pactAwakened),
  bloodThirst: Boolean(c2.c2_bloodThirst),
  drainUnlocked: Boolean(c2.c2_drainUnlocked),
  etherealUnlocked: Boolean(c2.c2_etherealUnlocked),
  sacrificedMemory: c2.c2_sacrificedMemory || null,
      facing: this.saveState.facing || 'right',
    });

    this.worldPhysics.registerEntity(this.player.sprite, 0);

    this.multiverseCam.setTarget(this.player.sprite, 'mv', true);
    this.cameras.main.fadeIn(500, 0, 0, 0);

    this.setupKeys();
    this.createHud();

    this.loadMap(startMapId, spawnPos.x, spawnPos.y, this.saveState.facing || 'right', true);

    if (GamepadSystem.isConnected()) {
      UIBuilder.showToast(this, `Xbox 360: ${GamepadSystem.getPadLabel()}`, PALETTE.LIME, 204);
    }
    GamepadSystem.onConnectionChange = (connected, label) => {
      if (!this.sys.isActive()) return;
      UIBuilder.showToast(
        this,
        connected ? `Controle ativo: ${label}` : 'Controle desconectado',
        connected ? PALETTE.LIME : PALETTE.ORANGE,
        204
      );
      this.refreshHud();
      this.updateBottomPrompt();
    };
  }

  setupKeys() {
    const kb = this.input.keyboard;
    this.keys = {
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      interact: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      enter: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      z: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      x: kb.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      c: kb.addKey(Phaser.Input.Keyboard.KeyCodes.C),
      v: kb.addKey(Phaser.Input.Keyboard.KeyCodes.V),
      f: kb.addKey(Phaser.Input.Keyboard.KeyCodes.F),
      one: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      r: kb.addKey(Phaser.Input.Keyboard.KeyCodes.R),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      esc: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
    };

    kb.on('keydown-ESC', () => {
      if (Cap2CutsceneSystem.isPlaying || DialogSystem.isOpen || this.inModal || this.endOverlayObjects.length > 0) return;
      if (this.isPaused) this.closePauseMenu();
      else this.openPauseMenu();
    });
  }

  setHudVisible(visible) {
    this.hudObjects.forEach((obj) => obj?.setVisible?.(visible));
  }

  setDarknessTint(alpha) {
    this.tweens.add({ targets: this.darknessOverlay, fillAlpha: alpha, duration: 400 });
  }

  createHud() {
    const d = 10000;
    this.hudBg = this.add.rectangle(0, 0, GAME_WIDTH, 14, PALETTE.DARK_NAVY, 0.78).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudLine = this.add.rectangle(0, 14, GAME_WIDTH, 1, PALETTE.NEON_VIOLET, 0.45).setOrigin(0, 0).setScrollFactor(0).setDepth(d);

    this.areaTxt = UIBuilder.createText(this, 6, 3, 'Bloco B', { color: PALETTE.BRIGHT_GOLD, originX: 0, depth: d + 2 });
    this.objectiveTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 3, '', { color: PALETTE.CYAN, originX: 1, depth: d + 2 });

    this.promptBg = this.add.rectangle(0, GAME_HEIGHT - 14, GAME_WIDTH, 14, PALETTE.BLACK, 0.76).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setVisible(false);
    this.promptTxt = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 11, '', { color: PALETTE.WHITE, originX: 0.5, depth: d + 2 });
    this.promptTxt.setVisible(false);

    this.hudObjects = [
      this.hudBg,
      this.hudLine,
      this.areaTxt,
      this.objectiveTxt,
      this.promptBg,
      this.promptTxt,
    ];
  }

  getCurrentObjectiveText() {
    const c2 = this.saveState.cap2;
    if (!c2.c2_doorUnlocked) return 'Entre na Sala 04';
    if (!c2.c2_pactAwakened) return 'Investigue a Sala 04';
    if (!c2.c2_setor1WavesDone) return 'Derrote os Sussurros';
    if (!c2.c2_lousaPuzzleDone) return 'Lousa + Selos 1>2>3 [C]';
    if (!c2.c2_pagina1) return 'Pegue a Página 1 (Centro)';
    if (!c2.c2_pagina2) return 'Lab (Leste): Espelhos/Pag2';
    if (!c2.c2_pagina3) return 'Arquivo (Leste): Pag 3';
    if (!c2.c2_reflexoDefeated) return 'Vença Reflexo (Use [V]!)';
    if (!c2.c2_sacrificedMemory) return 'Sala 04: Sacrificar Memória';
    if (!c2.c2_guardiaoDefeated) return 'Auditório: Guardião';
    return 'Cap. 2 Concluído!';
  }

  refreshHud() {
    if (!this.player) return;
    const bossLow = this.enemies.some((e) => e.alive && e.isGuardiaoBoss && e.phase === 3 && e.hp <= e.maxHp * 0.15);
    const ultReady = this.player.ultimate >= 100 || bossLow;

    this.areaTxt.setText(this.currentMap?.title || 'Bloco B');
    if (this.inBattle && ultReady) {
      this.objectiveTxt.setText('PACTO SUPREMO! [R / RT]').setTint(PALETTE.BRIGHT_RED);
    } else {
      this.objectiveTxt.setText(this.getCurrentObjectiveText()).setTint(PALETTE.CYAN);
    }
  }

  updateBottomPrompt() {
    const nearest = this.findNearestInteractTarget();
    if (nearest && !this.inBattle) {
      this.promptBg.setVisible(true);
      this.promptTxt.setVisible(true);
      const btn = GamepadSystem.isConnected() ? '[A]' : '[E]';
      this.promptTxt.setText(`${btn} ${nearest.ref.prompt.replace('[E]', '').trim()}`);
      this.promptTxt.setTint(PALETTE.CYAN);
      return;
    }

    if (this.inBattle) {
      this.promptBg.setVisible(true);
      this.promptTxt.setVisible(true);
      const hasDrain = this.player?.drainUnlocked;
      if (GamepadSystem.isConnected()) {
        this.promptTxt.setText(hasDrain ? '[X]Cor [Y]Pac [B]Eté [RB]Ilu [LT]Dre [Start]Menu' : '[X]Cor [Y]Pac [B]Eté [RB]Ilu [Start]Menu');
      } else {
        this.promptTxt.setText(hasDrain ? '[Z]Cor [X]Pac [C]Eté [V]Ilu [F]Dre [Esc]Menu' : '[Z]Cor [X]Pac [C]Eté [V]Ilu [Esc]Menu');
      }
      this.promptTxt.setTint(PALETTE.BRIGHT_GOLD);
    } else {
      this.promptBg.setVisible(false);
      this.promptTxt.setVisible(false);
    }
  }

  // ===========================================================================
  // CONSTRUÇÃO DOS MAPAS + 4 CAMADAS PARALLAX + FEIXES DE LUZ + ABISMO FASE 3
  // ===========================================================================
  clearParallax() {
    this.parallaxObjects.forEach((p) => p?.destroy?.());
    this.parallaxObjects = [];
  }

  buildParallaxBackground(hasWindow) {
    this.clearParallax();
    if (!hasWindow) {
      this.cameras.main.setBackgroundColor(PALETTE.BLACK);
      return;
    }

    this.cameras.main.setBackgroundColor(PALETTE.DARK_NAVY);
    // Camada 1: Céu estrelado & Fenda Violeta distante visível através das janelas
    const l1 = this.add.tileSprite(0, -18, GAME_WIDTH * 2, 128, 'bg_cap2_sky').setOrigin(0, 0).setScrollFactor(0.12, 0).setDepth(-30);
    // Camada 2: Bruma roxa flutuante
    const l2 = this.add.rectangle(0, 12, GAME_WIDTH * 2, 48, PALETTE.BRIGHT_PURPLE, 0.16).setOrigin(0, 0).setScrollFactor(0.24, 0).setDepth(-25);
    // Camada 3: Silhueta urbana e nuvens médias (Sesc noturno)
    const l3 = this.add.tileSprite(0, -32, GAME_WIDTH * 2, 128, 'bg_cap2_mid').setOrigin(0, 0).setScrollFactor(0.42, 0).setDepth(-20);
    this.parallaxObjects.push(l1, l2, l3);
    // Camada 4: Os próprios tiles e janelas do Bloco B (scrollFactor 1.0, depth 0+)
  }

  loadMap(mapId, spawnX, spawnY, facing = 'right', isInitialLoad = false, skipEntryEvents = false) {
    const mapData = CAP2_MAPS[mapId] || CAP2_MAPS.bloco_b_corredor;
    this.currentMap = mapData;
    this.entrances = mapData.entrances || [];

    this.mapGroup.clear(true, true);
    this.worldMap.clear();
    this.worldPhysics.clearMapColliders();
    this.clearInteractables();
    this.enemies.forEach((e) => e.destroy?.());
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.acidTiles = [];
    this.floorTileSprites.clear();
    this.beamGfx.clear();
    this.inBattle = false;
    this.darknessOverlay.setFillStyle(PALETTE.BLACK, 0);

    const rows = mapData.grid.length;
    const cols = mapData.grid[0].length;
    const worldW = cols * TILE_SIZE_C2;
    const worldH = rows * TILE_SIZE_C2;

    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.multiverseCam.setWorldBounds(0, 0, worldW, worldH);
    this.buildParallaxBackground(mapData.hasParallaxWindow);

    const c2 = this.saveState.cap2;
    this.worldMap.buildFromGrid({
      grid: mapData.grid,
      tileSize: TILE_SIZE_C2,
      tilesetKey: 'sesc_cap2_tiles',
      solidTiles: C2_SOLID_TILES,
      wallBaseTiles: C2_WALL_BASE_TILES,
      overheadTiles: new Set(),
      defaultFloorTile: 0,
      renderTiles: true,
      overpassTiles: mapData.overpassTiles || null,
      elevationZones: mapData.elevationZones || null,
      transformTile: (tileIdx, _raw, c, r) => {
        // Destranca visualmente a porta da Sala 04 se aberta
        if (mapId === 'bloco_b_corredor' && tileIdx === 6 && r === 1 && c === 12 && c2.c2_doorUnlocked) {
          return 7;
        }
        return tileIdx;
      },
      isSolidCheck: (tileIdx) =>
        C2_SOLID_TILES.has(tileIdx) || (C2_ETHEREAL_GAPS.has(tileIdx) && !this.player.etherealUnlocked),
      onTileVisited: ({ tileIdx, px, py }) => {
        if (tileIdx === 14) {
          this.acidTiles.push({ x: px, y: py });
        }
      },
    });

    (mapData.signs || []).forEach((s) => {
      const txt = UIBuilder.createText(this, s.x, s.y, s.text, {
        color: PALETTE.CREAM,
        originX: 0.5,
        depth: computeEntityDepth(s.y, 0, 5),
        scrollFactor: 1,
      });
      this.mapGroup.add(txt.main);
      if (txt.shadow) this.mapGroup.add(txt.shadow);
    });

    this.rebuildInteractablesOnly();
    this.redrawMirrorBeams();

    this.player.sprite.setPosition(spawnX, spawnY);
    this.player.sprite.body.setVelocity(0, 0);
    this.worldPhysics.setEntityElevation(this.player.sprite, 0);
    this.player.setDirection(facing);
    this.player.playAction('idle', true);
    this.player.destroyIllusionClone();

    const isExterior = mapId === 'terraco_bloco_b';
    this.multiverseCam.setTarget(this.player.sprite, 'mv', isInitialLoad);
    this.multiverseCam.setMode(
      isExterior ? CAMERA_MODES.OPEN_WORLD_FOLLOW : CAMERA_MODES.ROOM_LOCKED,
      { room: { x: 0, y: 0, width: worldW, height: worldH }, snap: isInitialLoad }
    );
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);

    this.refreshHud();
    this.updateBottomPrompt();
    this.questCtrl.onMapEntered(mapData, skipEntryEvents);
  }

  clearInteractables() {
    this.interactables.forEach((it) => {
      it.sprite?.destroy?.();
      it.glow?.destroy?.();
    });
    this.interactables = [];
  }

  rebuildInteractablesOnly() {
    this.clearInteractables();
    const mapData = this.currentMap;
    if (!mapData) return;

    const c2 = this.saveState.cap2;
    const allRefs = [...(mapData.interactables || []), ...this.questCtrl.getDynamicInteractables(mapData.id)];

    allRefs.forEach((ref) => {
      if (ref.type === 'page_1' && c2.c2_pagina1) return;
      if (ref.type === 'page_3' && c2.c2_pagina3) return;
      if ((ref.type === 'tonico' || ref.type === 'elixir_pickup') && c2.c2_collectedItems?.includes(ref.id)) return;

      let frame = ref.frame ?? 0;
      let tint = ref.tint ?? null;
      if (ref.type === 'seal_switch') {
        const active = c2.c2_lousaSeq.includes(ref.order);
        frame = active ? 6 : 5;
        tint = active ? PALETTE.CYAN : null;
      } else if (ref.type === 'lab_vault') {
        tint = c2.c2_vaultOpened ? PALETTE.BRIGHT_GOLD : null;
      }

      const sprite = this.add.sprite(ref.x, ref.y, 'cap2_props', frame).setDepth(computeEntityDepth(ref.y));
      if (tint) sprite.setTint(tint);

      let glow = null;
      if (ref.type === 'mirror') {
        const rot = c2.c2_mirrors[ref.idx] || 0;
        sprite.setAngle(rot * 45);
      } else if (ref.type === 'memory_orb') {
        const gColor =
          ref.memoryId === 'memoria_1'
            ? PALETTE.BRIGHT_RED
            : ref.memoryId === 'memoria_2'
            ? PALETTE.SKY_HORIZON
            : PALETTE.NEON_VIOLET;
        glow = this.add.circle(ref.x, ref.y, 13, gColor, 0.25).setDepth(computeEntityDepth(ref.y, 0, -1));
      }

      this.interactables.push({ ref, sprite, glow });
    });
  }

  redrawMirrorBeams() {
    this.beamGfx.clear();
    if (this.currentMap?.id !== 'lab_ciencias') return;

    const m = this.saveState.cap2.c2_mirrors || [1, 2, 1];
    this.beamGfx.lineStyle(3, PALETTE.NEON_VIOLET, 0.78);
    // Emissor oeste -> Espelho 1
    this.beamGfx.lineBetween(24, 84, 112, 84);

    if (m[0] === 0) {
      this.beamGfx.lineBetween(112, 84, 208, 84);
      if (m[1] === 0) {
        this.beamGfx.lineBetween(208, 84, 304, 84);
        if (m[2] === 0) {
          this.beamGfx.lineStyle(4, PALETTE.BRIGHT_GOLD, 0.95);
          this.beamGfx.lineBetween(304, 84, 356, 84);
        } else {
          this.drawDeflectedRay(304, 84, m[2]);
        }
      } else {
        this.drawDeflectedRay(208, 84, m[1]);
      }
    } else {
      this.drawDeflectedRay(112, 84, m[0]);
    }
  }

  drawDeflectedRay(x, y, state) {
    const offsets = {
      1: [0, -48],
      2: [-48, 36],
      3: [0, 56],
    };
    const [dx, dy] = offsets[state] || [0, 48];
    this.beamGfx.lineStyle(2, PALETTE.BRIGHT_PURPLE, 0.65);
    this.beamGfx.lineBetween(x, y, x + dx, y + dy);
  }

  collapseAuditorioFloor() {
    const spots = this.currentMap?.phase3CollapseTiles || [];
    spots.forEach(({ rx, ry }) => {
      this.worldMap.setTileAt('ground', rx, ry, 20);
      this.worldMap.setTileAt('wallBase', rx, ry, -1);
      const px = rx * TILE_SIZE_C2 + TILE_SIZE_C2 / 2;
      const py = ry * TILE_SIZE_C2 + TILE_SIZE_C2 / 2;
      this.worldPhysics.addWallRect(px, py, TILE_SIZE_C2, TILE_SIZE_C2, 0);
    });
    this.worldPhysics.refreshAll();
  }

  transitionToMap(targetMapId, targetX, targetY, targetFacing = 'right') {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    this.syncSaveFromPlayer();
    AudioSystem.playDoor(this);

    this.cameras.main.fadeOut(130, 15, 14, 23);
    this.time.delayedCall(140, () => {
      this.loadMap(targetMapId, targetX, targetY, targetFacing, false);
      this.cameras.main.fadeIn(140, 15, 14, 23);
      this.isTransitioning = false;
    });
  }

  syncSaveFromPlayer() {
    if (!this.saveState || !this.player) return;
    this.saveState.activeChapter = 2;
    this.saveState.selectedCharacterId = 'marcelo_vitor';
    this.saveState.areaId = this.currentMap?.id || 'bloco_b_corredor';
    this.saveState.position = {
      x: Math.round(this.player.sprite.x),
      y: Math.round(this.player.sprite.y),
    };
    this.saveState.facing = this.player.facing;
    this.saveState.hp = this.player.hp;
    this.saveState.maxHp = this.player.maxHp;
    this.saveState.ultimate = this.player.ultimate;
    this.saveState.cap2.c2_elixirs = this.player.elixirs;
    this.saveState.cap2.c2_tonicos = this.player.tonicos;
    this.saveState.cap2.c2_etherealUnlocked = this.player.etherealUnlocked;
    SaveSystem.persist(this.saveState);
  }

  // ===========================================================================
  // COMBATE, PROJÉTEIS & HOOKS DE CHEFE
  // ===========================================================================
  spawnCap2EnemyWave(enemyList) {
    enemyList.forEach((enemy) => {
      this.worldPhysics.registerEntity(enemy.sprite, 0);
      this.enemies.push(enemy);
    });
    this.inBattle = this.enemies.some((e) => e.alive);
    if (this.inBattle) {
      const isBoss = this.enemies.some((e) => e.isGuardiaoBoss);
      this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { isBoss });
    }
    this.refreshHud();
    this.updateBottomPrompt();
  }

  addExtraEnemies(enemyList) {
    enemyList.forEach((enemy) => {
      this.worldPhysics.registerEntity(enemy.sprite, 0);
      this.enemies.push(enemy);
    });
    this.inBattle = true;
  }

  spawnEnemyProjectile(x, y, vx, vy, damage, tint = PALETTE.NEON_VIOLET) {
    const sprite = this.physics.add.sprite(x, y, 'cap2_fx', 1).setTint(tint).setDepth(8050);
    sprite.body.setAllowGravity(false);
    sprite.body.setVelocity(vx, vy);
    this.projectiles.push({ sprite, damage, bornAt: this.time.now });
  }

  onEnemyDefeated(enemy) {
    this.player?.onKillEnemy?.();
    if (enemy && !enemy.isIllusionCopy) {
      const reward = enemy.isGuardiaoBoss ? 60 : 12;
      this.saveState.coins = (this.saveState.coins ?? 25) + reward;
      SaveSystem.persist(this.saveState);
      this.player?.showFloatingTag(`+${reward} MOEDAS`, PALETTE.BRIGHT_GOLD);
    }
    if (enemy?.isGuardiaoBoss) {
      this.inBattle = false;
      this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
      this.questCtrl.onGuardiaoDefeated(enemy);
      return;
    }

    const remaining = this.enemies.filter((e) => e.alive && !e.isIllusionCopy);
    if (remaining.length === 0) {
      this.inBattle = false;
      this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
      this.questCtrl.onWaveCleared(this.currentMap?.id);
    }
    this.refreshHud();
  }

  triggerCap2BossPhase2(boss) {
    this.questCtrl.onGuardiaoPhase2(boss);
  }

  triggerCap2BossPhase2MidDialog() {
    this.questCtrl.onGuardiaoPhase2Mid();
  }

  triggerCap2BossPhase3(boss) {
    this.questCtrl.onGuardiaoPhase3(boss);
  }

  triggerPactoSupremoReady() {
    this.questCtrl.onPactoSupremoReady();
  }

  triggerGuardiaoCataclysm(boss) {
    this.questCtrl.triggerCataclysm(boss);
  }

  findNearestInteractTarget() {
    if (!this.player) return null;
    const px = this.player.sprite.x;
    const py = this.player.sprite.y;
    let best = null;
    let bestDist = 34;

    this.interactables.forEach((it) => {
      const d = Phaser.Math.Distance.Between(px, py, it.ref.x, it.ref.y);
      if (d <= bestDist) {
        bestDist = d;
        best = { kind: 'prop', ref: it.ref };
      }
    });
    return best;
  }

  // ===========================================================================
  // MENU DE PAUSA, GAME OVER E CONCLUSÃO DO CAPÍTULO 2
  // ===========================================================================
  openPauseMenu() {
    this.isPaused = true;
    this.game?.events?.emit(AUDIO_EVENTS.GAME_PAUSED, { fator: 0.4 });
    AudioSystem.playConfirm(this);
    const d = 11600;
    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.74).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setInteractive();
    const ox = Math.round((GAME_WIDTH - 288) / 2) - 16;
    const panel = UIBuilder.drawPanel(this, 16 + ox, 16, 288, 206, { borderColor: PALETTE.NEON_VIOLET, depth: d + 1 });
    const title = UIBuilder.createText(this, centerX(), 24, 'MENU — MARCELO VITOR', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 3 });

    const statusGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    const hpLbl = UIBuilder.createText(this, 28 + ox, 38, 'HP', { color: PALETTE.BRIGHT_GREEN, depth: d + 3 });
    const hpVal = UIBuilder.createText(this, 146 + ox, 38, `${this.player.hp}/${this.player.maxHp}`, { color: PALETTE.WHITE, depth: d + 3 });

    const fren = this.player.getFrenesiInfo();
    const frenTxt = UIBuilder.createText(this, 292 + ox, 52, `FRENESI: ${fren.frenesiPct}%`, { color: PALETTE.BRIGHT_RED, originX: 1, depth: d + 3 });

    const abLbl = UIBuilder.createText(this, 28 + ox, 64, 'ULT', { color: PALETTE.NEON_VIOLET, depth: d + 3 });
    const abVal = UIBuilder.createText(this, 146 + ox, 64, `${Math.round(this.player.ultimate)}%`, { color: PALETTE.NEON_VIOLET, depth: d + 3 });

    const c2 = this.saveState.cap2;
    const memTag = c2.c2_sacrificedMemory === 'memoria_1' ? '+15%ATK' : c2.c2_sacrificedMemory === 'memoria_2' ? '-20%CD' : c2.c2_sacrificedMemory === 'memoria_3' ? '+25%VID' : 'Sem Pacto';
    const memTxt = UIBuilder.createText(this, 292 + ox, 76, `${memTag} | $${this.saveState.coins ?? 25}`, { color: PALETTE.LIME, originX: 1, depth: d + 3 });

    UIBuilder.drawBar(statusGfx, 46 + ox, 41, 94, 6, this.player.hp / Math.max(1, this.player.maxHp), PALETTE.BRIGHT_GREEN);
    UIBuilder.drawBar(statusGfx, 46 + ox, 65, 94, 5, this.player.ultimate / 100, PALETTE.NEON_VIOLET);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'use_elixir', label: 'ELIXIR CARMESIM (+65% HP)', tag: `x${this.player.elixirs}`, enabled: this.player.elixirs > 0 },
        { id: 'use_tonico', label: 'TÔNICO SOMBRIO (+45HP +AB)', tag: `x${this.player.tonicos}`, enabled: this.player.tonicos > 0 },
        { id: 'resume', label: 'CONTINUAR', enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'controls', label: 'VER CONTROLES', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: 40 + ox,
        startY: 72,
        spacingY: 20,
        hitWidth: 248,
        depth: d + 4,
        onSelect: (opt) => {
          if (opt.id === 'use_elixir') {
            if (this.player.useElixir()) {
              this.syncSaveFromPlayer();
              this.closePauseMenu();
              this.openPauseMenu();
            }
          } else if (opt.id === 'use_tonico') {
            if (this.player.useTonico()) {
              this.syncSaveFromPlayer();
              this.closePauseMenu();
              this.openPauseMenu();
            }
          } else if (opt.id === 'resume') {
            this.closePauseMenu();
          } else if (opt.id === 'save') {
            this.syncSaveFromPlayer();
            AudioSystem.playSave(this);
            UIBuilder.showToast(this, 'Progresso salvo!', PALETTE.BRIGHT_GREEN, 204);
            this.closePauseMenu();
          } else if (opt.id === 'controls') {
            this.closePauseMenu();
            this.scene.start('ControlsScene', { returnTo: 'Cap2GrimorioScene' });
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );

    this.pauseObjects = [backdrop, panel, title, statusGfx, hpLbl, hpVal, abLbl, abVal, frenTxt, memTxt, menu];
  }

  closePauseMenu() {
    this.pauseObjects.forEach((o) => o?.destroy?.());
    this.pauseObjects = [];
    this.isPaused = false;
    this.game?.events?.emit(AUDIO_EVENTS.GAME_RESUMED);
  }

  showGameOverOverlay() {
    if (this.endOverlayObjects.length > 0) return;
    this.syncSaveFromPlayer();
    AudioSystem.playCancel(this);

    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.80).setOrigin(0, 0).setScrollFactor(0).setDepth(11600).setInteractive();
    const panel = UIBuilder.drawPanel(this, centerX() - 116, 62, 232, 114, { borderColor: PALETTE.BRIGHT_RED, depth: 11601 });
    const t1 = UIBuilder.createText(this, centerX(), 74, 'MARCELO VITOR CAIU!', { color: PALETTE.BRIGHT_RED, originX: 0.5, depth: 11603 });
    const t2 = UIBuilder.createText(this, centerX(), 92, 'As sombras cobraram o preço...', { color: PALETTE.CREAM, originX: 0.5, depth: 11603 });

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'retry', label: 'TENTAR NOVAMENTE', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: 84,
        startY: 116,
        spacingY: 22,
        hitWidth: 160,
        depth: 11605,
        onSelect: (opt) => {
          this.endOverlayObjects.forEach((o) => o?.destroy?.());
          this.endOverlayObjects = [];
          if (opt.id === 'retry') {
            this.player.hp = this.player.maxHp;
            this.saveState.hp = this.player.hp;
            const mapId = this.currentMap?.id || 'bloco_b_corredor';
            const rx = mapId === 'auditorio_sombrio' ? 208 : this.player.sprite.x;
            const ry = mapId === 'auditorio_sombrio' ? 224 : this.player.sprite.y;
            this.loadMap(mapId, rx, ry, 'up', true, mapId !== 'auditorio_sombrio');
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );

    this.endOverlayObjects = [backdrop, panel, t1, t2, menu];
  }

  showChapter2CompleteOverlay() {
    if (this.endOverlayObjects.length > 0) return;

    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.78).setOrigin(0, 0).setScrollFactor(0).setDepth(11500).setInteractive();
    const panel = UIBuilder.drawPanel(this, centerX() - 130, 50, 260, 138, { borderColor: PALETTE.BRIGHT_GOLD, depth: 11501 });
    const t1 = UIBuilder.createText(this, centerX(), 62, 'CAPÍTULO 2 CONCLUÍDO!', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 11503 });
    const t2 = UIBuilder.createText(this, centerX(), 78, 'O Grimório — Poder e Sacrifício', { color: PALETTE.NEON_VIOLET, originX: 0.5, depth: 11503 });
    const t3 = UIBuilder.createText(this, centerX(), 94, 'O Arquiteto agora observa Marcelo Vitor...', { color: PALETTE.CREAM, originX: 0.5, depth: 11503 });

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'explore', label: 'EXPLORAR BLOCO B', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: 82,
        startY: 120,
        spacingY: 22,
        hitWidth: 168,
        depth: 11505,
        onSelect: (opt) => {
          this.endOverlayObjects.forEach((o) => o?.destroy?.());
          this.endOverlayObjects = [];
          if (opt.id === 'explore') {
            this.loadMap('bloco_b_corredor', 192, 54, 'down', true, true);
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );

    this.endOverlayObjects = [backdrop, panel, t1, t2, t3, menu];
  }

  // ===========================================================================
  // LOOP PRINCIPAL (60 FPS)
  // ===========================================================================
  update(time, delta) {
    this.multiverseCam?.update(time, delta);
    if (this.isPaused || this.isTransitioning || this.inModal || DialogSystem.isOpen || Cap2CutsceneSystem.isPlaying || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      if (GamepadSystem.justPressed('start') && !DialogSystem.isOpen && !Cap2CutsceneSystem.isPlaying && this.isPaused) {
        this.closePauseMenu();
      }
      return;
    }

    if (GamepadSystem.justPressed('start')) {
      this.openPauseMenu();
      return;
    }

    if (this.player.hp <= 0) {
      this.showGameOverOverlay();
      return;
    }

    // Intercepta [R / Space / RT] quando o Guardião está em Fase 3 <= 15% HP para clímax cinematográfico!
    const guardiaoReady = this.enemies.find((e) => e.alive && e.isGuardiaoBoss && e.phase === 3 && e.hp <= e.maxHp * 0.15);
    const ultInput =
      Phaser.Input.Keyboard.JustDown(this.keys.r) ||
      Phaser.Input.Keyboard.JustDown(this.keys.space) ||
      GamepadSystem.justPressed('ultimate');
    if (guardiaoReady && ultInput) {
      this.questCtrl.onGuardiaoDefeated(guardiaoReady);
      return;
    }

    const activeEnemies = this.enemies.filter((e) => e.alive);
    this.player.update(time, this.keys, activeEnemies, this.projectiles, this.currentMap, (kind, hit) => {
      if (kind === 'heavy' || kind === 'light') {
        const dir = this.player.getFacingVector();
        this.questCtrl.tryBreakNearbyLocker(this.player.sprite.x + dir.x * 24, this.player.sprite.y + dir.y * 24);
      }
      if (hit || kind === 'elixir') this.refreshHud();
    });

    // Atualiza inimigos vivos
    activeEnemies.forEach((enemy) => enemy.update(time, this.player));

    // Atualiza projéteis inimigos
    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      if (!p.sprite?.active || time - p.bornAt > 2400) {
        p.sprite?.destroy?.();
        this.projectiles.splice(i, 1);
        continue;
      }
      if (Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.sprite.x, this.player.sprite.y) <= 14) {
        this.player.takeDamage(p.damage);
        this.refreshHud();
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      }
    }

    // Dano periódico nas poças de ácido do Laboratório (evitável com Passo Etéreo [C])
    if (this.acidTiles.length > 0 && time >= this.nextAcidTickAt && time >= this.player.invulnerableUntil) {
      const px = this.player.sprite.x;
      const py = this.player.sprite.y;
      const onAcid = this.acidTiles.some((t) => Math.abs(px - t.x) < 10 && Math.abs(py - t.y) < 10);
      if (onAcid) {
        this.nextAcidTickAt = time + 850;
        AudioSystem.playAcid(this);
        this.player.takeDamage(5);
        this.player.showFloatingTag('ÁCIDO!', PALETTE.BRIGHT_GREEN);
        this.refreshHud();
      }
    }

    // Checa entrada nas portas (Batalhas trancam portas da sala ativa até vencer!)
    if (!this.inBattle) {
      const px = this.player.sprite.x;
      const py = this.player.sprite.y;
      const hitDoor = this.entrances.find((d) => px >= d.x && px <= d.x + d.w && py >= d.y && py <= d.y + d.h);
      if (hitDoor) {
        const c2 = this.saveState.cap2;
        if (hitDoor.requiresDoorOpen && !c2.c2_doorUnlocked) {
          this.player.sprite.y += 8;
          UIBuilder.showToast(this, 'Porta trancada! Pressione [E/A] na porta!', PALETTE.NEON_VIOLET, 204);
          return;
        }
        if (hitDoor.requiresPactAwakened && !c2.c2_pactAwakened) {
          this.player.sprite.x -= 10;
          UIBuilder.showToast(this, 'Selo ativo! Entre na Sala 04 primeiro!', PALETTE.NEON_VIOLET, 204);
          return;
        }
        this.transitionToMap(hitDoor.targetMap, hitDoor.targetX, hitDoor.targetY, hitDoor.targetFacing);
        return;
      }
    }

    // Interação contextual [E / Enter / Botão A Xbox 360]
    const interactPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.interact) ||
      Phaser.Input.Keyboard.JustDown(this.keys.enter) ||
      GamepadSystem.justPressed('confirm');

    if (interactPressed && !this.isInteracting && !DialogSystem.isRecentlyClosed(this)) {
      const target = this.findNearestInteractTarget();
      if (target) {
        GamepadSystem.consumeAction('confirm');
        this.isInteracting = true;
        this.questCtrl.handleInteract(target).finally(() => {
          this.isInteracting = false;
        });
      }
    }

    this.refreshHud();
    this.updateBottomPrompt();
  }
}
