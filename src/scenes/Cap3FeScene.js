/**
 * Cap3FeScene: Cena completa do CAPÍTULO 3 — A FÉ DO SEMINARISTA (Parte 1)
 * e A PRIMEIRA INCURSÃO (Parte 2), com General Aurisdete, troca dinâmica de 5 heróis,
 * 3 missões secundárias, cutscene de transição P1 -> P2 e cena pós-créditos de Medeiros.
 */

import { wrapCutscenes } from '../systems/Cinema.js';
import { fitCamera } from '../systems/cameraFit.js';
import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { CAP3_MAPS, TILE_SIZE_C3, C3_SOLID_TILES } from '../data/maps/cap3Maps.js';
import {
  C3P1_ALUNO_CORREDOR,
  C3P1_CAPELA_ORACAO,
  C3P1_DEMONIO_SURGE,
  C3P1_DEMONIO_FASE1_BARK,
  C3P1_DEMONIO_FASE2,
  C3P1_DEMONIO_FASE3,
  C3P1_POS_DEMONIO,
  C3P1_ROSARIO_COMPLETO,
  C3P1_VISAO_ABISMO,
  TRANSICAO_P1_P2,
  C3P2_ABERTURA_PATIO,
  C3P2_ONDA1_BARK,
  C3P2_ONDA2_INTRO,
  C3P2_DILEMA_MORAL,
  C3P2_AURISDETE_INTRO,
  C3P2_AURISDETE_FASE2,
  C3P2_AURISDETE_FASE3,
  C3P2_AURISDETE_DERROTA,
  C3P2_RESGATE_VITOR_TWIST,
  C3P2_INTERROGATORIO,
  C3P2_RESCALDO_E_FINAL,
  C3P2_POS_CREDITOS_MEDEIROS,
} from '../data/scriptCap3.js';
import { BaseCharacter } from '../entities/BaseCharacter.js';
import { PlayerCap3 } from '../entities/PlayerCap3.js';
import {
  DemonioDuvidaBoss,
  IlusaoAmigoEnemy,
  SoldadoSantinaEnemy,
  GeneralAurisdeteBoss,
} from '../entities/Cap3Enemies.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AUDIO_EVENTS } from '../systems/MultiverseAudioManager.js';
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

const C3_OVERHEAD_TILES = new Set([8, 9]); // Telhado e Beiral -> Camada 3

export class Cap3FeScene extends Phaser.Scene {
  constructor() {
    super('Cap3FeScene');
  }

  init(data = {}) {
    this.launchPart = data.part || 1;
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    BaseCharacter.ensureAnimations(this, 'marcelo_lima');

    let state = SaveSystem.getActiveState() || SaveSystem.load();
    if (!state || state.activeChapter !== 3) {
      state = SaveSystem.startChapter3FromCurrent();
    }
    this.saveState = state;
    this.c3 = this.saveState.cap3;

    this.inBattle = false;
    this.isPaused = false;
    this.isTransitioning = false;
    this.isInteracting = false;
    this.inCutscene = false;

    this.mapGroup = this.add.group();
    this.multiverseCam = new MultiverseCameraController(this, {
      reduceMotion: Boolean(this.saveState?.settings?.reduceMotion),
      initialMode: CAMERA_MODES.ROOM_LOCKED,
      initialCharacterId: 'alves',
    });
    this.worldPhysics = new WorldPhysicsManager(this);
    this.wallBodies = this.worldPhysics.groundWalls;
    this.worldMap = new WorldMapRenderer(this, this.worldPhysics);
    this.interactables = [];
    this.enemies = [];
    this.projectiles = [];
    this.pauseObjects = [];
    this.endOverlayObjects = [];

    this.p2Stage = 0; // 0: intro, 1: onda1, 2: onda2, 3: aurisdete, 4: pos-chefe
    this.demonioRef = null;
    this.aurisdeteRef = null;

    this.setupKeys();
    this.createHud();

    const startPart = this.c3.c3_part2Started ? 2 : this.launchPart;
    const startMap = startPart === 2 ? 'patio_incursao' : (CAP3_MAPS[this.saveState.areaId] ? this.saveState.areaId : 'corredor_vitrais');
    const spawnX = startPart === 2 ? 224 : 46;
    const spawnY = startPart === 2 ? 224 : 84;

    this.player = new PlayerCap3(this, spawnX, spawnY, {
      part: startPart,
      hp: this.saveState.hp || 145,
      maxHp: 145,
      potions: this.saveState.potions ?? 3,
      salgados: this.saveState.salgados ?? 1,
      rosarioBonus: Boolean(this.c3.c3_rosarioDone),
      caliceBonus: Boolean(this.c3.c3_caliceBonus),
      combatUnlocked: startPart === 2,
      facing: startPart === 2 ? 'up' : 'right',
    });

    this.worldPhysics.registerEntity(this.player.sprite, 0);
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);

    this.loadMap(startMap, spawnX, spawnY, startPart === 2 ? 'up' : 'right');
  }

  setupKeys() {
    const kb = this.input.keyboard;
    this.keys = {
      w: kb.addKey('W'), s: kb.addKey('S'), a: kb.addKey('A'), d: kb.addKey('D'),
      up: kb.addKey('UP'), down: kb.addKey('DOWN'), left: kb.addKey('LEFT'), right: kb.addKey('RIGHT'),
      shift: kb.addKey('SHIFT'), e: kb.addKey('E'), enter: kb.addKey('ENTER'),
      z: kb.addKey('Z'), x: kb.addKey('X'), c: kb.addKey('C'), v: kb.addKey('V'),
      r: kb.addKey('R'), q: kb.addKey('Q'), space: kb.addKey('SPACE'),
      one: kb.addKey('ONE'), two: kb.addKey('TWO'), three: kb.addKey('THREE'),
      four: kb.addKey('FOUR'), five: kb.addKey('FIVE'),
    };
    kb.on('keydown-ESC', () => {
      if (this.inCutscene || DialogSystem.isOpen || this.endOverlayObjects.length > 0) return;
      if (this.isPaused) this.closePauseMenu();
      else this.openPauseMenu();
    });
  }

  // ===========================================================================
  // HUD MINIMALISTA (HP E ITENS NO MENU [ESC / START])
  // ===========================================================================
  createHud() {
    const d = 10000;
    this.hudBg = this.add.rectangle(0, 0, GAME_WIDTH, 14, PALETTE.DARK_NAVY, 0.8).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudLine = this.add.rectangle(0, 14, GAME_WIDTH, 1, PALETTE.BRIGHT_GOLD, 0.45).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.areaTxt = UIBuilder.createText(this, 6, 3, 'Cap. 3', { color: PALETTE.BRIGHT_GOLD, depth: d + 2 });
    this.objectiveTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 3, '', { color: PALETTE.CYAN, originX: 1, depth: d + 2 });

    this.promptBg = this.add.rectangle(0, GAME_HEIGHT - 14, GAME_WIDTH, 14, PALETTE.BLACK, 0.78).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setVisible(false);
    this.promptTxt = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 11, '', { color: PALETTE.WHITE, originX: 0.5, depth: d + 2 });
    this.promptTxt.setVisible(false);
  }

  getObjectiveText() {
    if (this.player.part === 1) {
      if (this.currentMap?.id === 'corredor_vitrais') return 'Siga para a Capela >>';
      if (!this.c3.c3_demonioDefeated) return 'Vença o Demônio da Dúvida';
      return 'Rosário (Opc.) ou Altar [E]';
    }
    const h = this.player.getActiveHero();
    if (this.inBattle) return `${h.name} | [1-5] Trocar`;
    if (this.p2Stage >= 4) return 'Oficial (Opc.) ou Vitor [E]';
    return 'Defenda o Pátio!';
  }

  refreshHud() {
    if (!this.player) return;
    this.areaTxt.setText(this.currentMap?.title || 'Capítulo 3');
    this.objectiveTxt.setText(this.getObjectiveText());
  }

  updateBottomPrompt() {
    const near = this.findNearestInteract();
    if (near && !this.inBattle) {
      this.promptBg.setVisible(true);
      this.promptTxt.setVisible(true).setText(`[E] ${near.prompt.replace('[E]', '').trim()}`).setTint(PALETTE.CYAN);
      return;
    }
    if (this.inBattle) {
      this.promptBg.setVisible(true);
      this.promptTxt.setVisible(true);
      const txt = this.player.part === 1
        ? '[Z]Escudo [X]Expulsão [C]Cura [V/R]Ult [Esc]Menu'
        : '[1-5]Herói [Z]Atq [X]Esp [C]Esq [R]Sinergia [Esc]Menu';
      this.promptTxt.setText(txt).setTint(PALETTE.BRIGHT_GOLD);
    } else {
      this.promptBg.setVisible(false);
      this.promptTxt.setVisible(false);
    }
  }

  // ===========================================================================
  // CARREGAMENTO DE MAPAS
  // ===========================================================================
  loadMap(mapId, spawnX, spawnY, facing = 'up') {
    const mapData = CAP3_MAPS[mapId] || CAP3_MAPS.corredor_vitrais;
    this.currentMap = mapData;
    this.entrances = mapData.entrances || [];

    this.mapGroup.clear(true, true);
    this.worldMap.clear();
    this.worldPhysics.clearMapColliders();
    this.interactables.forEach((it) => { it.sprite?.destroy?.(); it.glow?.destroy?.(); });
    this.interactables = [];
    this.enemies.forEach((e) => e.destroy?.());
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.inBattle = false;

    const rows = mapData.grid.length;
    const cols = mapData.grid[0].length;
    const worldW = cols * TILE_SIZE_C3;
    const worldH = rows * TILE_SIZE_C3;
    this.physics.world.setBounds(0, 0, worldW, worldH);
    this.multiverseCam.setWorldBounds(0, 0, worldW, worldH);
    if (mapId === 'corredor_vitrais') {
      const colors = [0x5ce1e6, 0xd080ff, 0xffd24d, 0xff6b7a];
      colors.forEach((color, i) => {
        const x = 56 + i * 82;
        const beam = this.add.graphics().setDepth(DEPTH_LAYERS.GROUND_DETAIL);
        beam.fillStyle(color, 0.22);
        beam.fillPoints([{ x, y: 24 }, { x: x + 14, y: 24 }, { x: x + 46, y: 136 }, { x: x + 14, y: 136 }], true);
        this.mapGroup.add(beam);
        this.tweens.add({ targets: beam, alpha: 0.45, duration: 1600 + i * 250, yoyo: true, repeat: -1 });
      });
    }
    this.cameras.main.setBackgroundColor(mapId === 'patio_incursao' ? PALETTE.DARK_RED : PALETTE.BLACK);

    this.worldMap.buildFromGrid({
      grid: mapData.grid,
      tileSize: TILE_SIZE_C3,
      tilesetKey: 'sesc_topdown',
      solidTiles: C3_SOLID_TILES,
      wallBaseTiles: C3_SOLID_TILES,
      overheadTiles: C3_OVERHEAD_TILES,
      defaultFloorTile: mapId === 'patio_incursao' ? 0 : 20,
      renderTiles: true,
      overpassTiles: mapData.overpassTiles || null,
      elevationZones: mapData.elevationZones || null,
    });

    (mapData.signs || []).forEach((s) => {
      const t = UIBuilder.createText(this, s.x, s.y, s.text, {
        color: PALETTE.CREAM,
        originX: 0.5,
        depth: computeEntityDepth(s.y, 0, 5),
        scrollFactor: 1,
      });
      this.mapGroup.add(t.main);
      if (t.shadow) this.mapGroup.add(t.shadow);
    });

    this.player.sprite.setPosition(spawnX, spawnY);
    this.player.sprite.body.setVelocity(0, 0);
    this.worldPhysics.setEntityElevation(this.player.sprite, 0);
    this.player.setDirection(facing);
    const isInterior = mapId !== 'patio_incursao';
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);
    this.multiverseCam.setMode(
      isInterior ? CAMERA_MODES.ROOM_LOCKED : CAMERA_MODES.OPEN_WORLD_FOLLOW,
      { room: { x: 0, y: 0, width: worldW, height: worldH }, snap: true }
    );
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);

    this.rebuildInteractables();
    this.refreshHud();
    this.onMapEntered(mapId);
  }

  rebuildInteractables() {
    this.interactables.forEach((it) => { it.sprite?.destroy?.(); it.glow?.destroy?.(); });
    this.interactables = [];

    const mapData = this.currentMap;
    const items = [...(mapData.interactables || [])];

    if (mapData.id === 'corredor_vitrais') {
      items.push({ id: 'aluno_assustado', type: 'aluno_corredor', spriteKey: 'npc_random', frame: 4, x: 148, y: 72, prompt: '[E] Acalmar Aluno' });
    }

    if (mapData.id === 'capela_sesc' && this.c3.c3_demonioDefeated && !this.c3.c3_rosarioDone) {
      const contas = [
        { id: 'conta_1', x: 76, y: 120 },
        { id: 'conta_2', x: 308, y: 120 },
        { id: 'conta_3', x: 192, y: 176 },
      ];
      contas.forEach((ct) => {
        if (!this.c3.c3_rosarioContas.includes(ct.id)) {
          items.push({ ...ct, type: 'rosario_conta', frame: 6, prompt: '[E] Conta do Rosário' });
        }
      });
    }

    if (mapData.id === 'patio_incursao') {
      // Fenda vermelha e Vitor flutuando no centro
      const fenda = this.add.circle(224, 152, 30, PALETTE.BRIGHT_RED, 0.25).setDepth(2);
      fenda.setStrokeStyle(2, PALETTE.NEON_VIOLET, 0.85);
      this.mapGroup.add(fenda);

      if (this.p2Stage >= 4) {
        if (!this.c3.c3_interrogatorioDone) {
          items.push({ id: 'oficial_santina', type: 'interrogatorio', spriteKey: 'enemy_eco_tinta', frame: 0, x: 112, y: 124, prompt: '[E] Interrogar Oficial' });
        }
        items.push({ id: 'finalizar_cap3', type: 'finish_cap3', spriteKey: 'npc_marcelo_vitor', frame: 0, x: 224, y: 162, prompt: '[E] Falar com o Grupo (Final)' });
      }
    }

    items.forEach((ref) => {
      if (ref.type === 'potion' && this.c3.c3_collectedItems?.includes(ref.id)) return;
      const spr = this.add.sprite(ref.x, ref.y, ref.spriteKey || 'props_objects', ref.frame ?? 0).setDepth(computeEntityDepth(ref.y));
      if (ref.type === 'rosario_conta') spr.setTint(PALETTE.BRIGHT_GOLD);
      this.interactables.push({ ...ref, sprite: spr });
    });
  }

  async onMapEntered(mapId) {
    if (mapId === 'corredor_vitrais') {
      AudioSystem.playMusic(this, 'chapel');
      return;
    }

    if (mapId === 'capela_sesc' && !this.c3.c3_demonioDefeated) {
      AudioSystem.playMusic(this, 'chapel');
      this.inCutscene = true;
      await DialogSystem.show(this, C3P1_CAPELA_ORACAO);
      this.cameras.main.shake(260, 0.01);
      AudioSystem.playExplosion(this);
      this.demonioRef = new DemonioDuvidaBoss(this, 192, 108);
      this.worldPhysics.registerEntity(this.demonioRef.sprite, 0);
      await DialogSystem.show(this, C3P1_DEMONIO_SURGE);
      await DialogSystem.show(this, C3P1_DEMONIO_FASE1_BARK);
      this.inCutscene = false;

      this.player.combatUnlocked = true;
      this.enemies = [this.demonioRef];
      this.inBattle = true;
      this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { isBoss: true });
      AudioSystem.playMusic(this, 'duel');
      this.refreshHud();
      return;
    }

    if (mapId === 'patio_incursao' && this.p2Stage === 0) {
      this.p2Stage = 1;
      this.inCutscene = true;
      AudioSystem.playMusic(this, 'boss');
      await DialogSystem.show(this, C3P2_ABERTURA_PATIO);
      await DialogSystem.show(this, C3P2_ONDA1_BARK);
      this.inCutscene = false;
      this.startPart2Wave1();
    }
  }

  // ===========================================================================
  // EVENTOS DE COMBATE PARTE 1 E PARTE 2
  // ===========================================================================
  async triggerDemonioPhase2(boss) {
    this.inCutscene = true;
    await DialogSystem.show(this, C3P1_DEMONIO_FASE2);
    this.inCutscene = false;
    const spots = [
      { x: 112, y: 120, key: 'marcelo_lima' },
      { x: 272, y: 120, key: 'npc_marcos' },
      { x: 112, y: 184, key: 'npc_felipe' },
      { x: 272, y: 184, key: 'npc_marcelo_vitor' },
    ];
    spots.forEach((s) => {
      const il = new IlusaoAmigoEnemy(this, s.x, s.y, s.key, boss);
      this.worldPhysics.registerEntity(il.sprite, 0);
      this.enemies.push(il);
    });
  }

  async triggerDemonioPhase3() {
    this.inCutscene = true;
    await DialogSystem.show(this, C3P1_DEMONIO_FASE3);
    this.inCutscene = false;
  }

  startPart2Wave1() {
    this.player.combatUnlocked = true;
    const wave = [
      new SoldadoSantinaEnemy(this, 130, 120),
      new SoldadoSantinaEnemy(this, 310, 120),
      new SoldadoSantinaEnemy(this, 224, 108, { ranged: true }),
    ];
    wave.forEach((e) => this.worldPhysics.registerEntity(e.sprite, 0));
    this.enemies = wave;
    this.inBattle = true;
    this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { intensity: 1.1 });
    this.refreshHud();
  }

  async startPart2Wave2() {
    this.p2Stage = 2;
    this.inCutscene = true;
    await DialogSystem.show(this, C3P2_ONDA2_INTRO);

    // Missão Secundária 2: Dilema Moral em Tempo Real!
    const choice = await DialogSystem.askChoice(this, C3P2_DILEMA_MORAL.prompt, [
      { id: 'aluno', label: 'Salvar o Aluno (+3 Poções)' },
      { id: 'calice', label: 'Salvar o Cálice (+20% Luz)' },
    ]);
    if (choice === 'aluno') {
      this.player.potions += 3;
      this.saveState.potions = this.player.potions;
      await DialogSystem.show(this, C3P2_DILEMA_MORAL.aluno);
    } else {
      this.c3.c3_caliceBonus = true;
      this.player.caliceBonus = true;
      await DialogSystem.show(this, C3P2_DILEMA_MORAL.calice);
    }
    this.inCutscene = false;

    const wave = [
      new SoldadoSantinaEnemy(this, 120, 140, { maxHp: 54 }),
      new SoldadoSantinaEnemy(this, 324, 140, { maxHp: 54 }),
      new SoldadoSantinaEnemy(this, 180, 108, { ranged: true }),
      new SoldadoSantinaEnemy(this, 268, 108, { ranged: true }),
    ];
    wave.forEach((e) => this.worldPhysics.registerEntity(e.sprite, 0));
    this.enemies = wave;
    this.inBattle = true;
    this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { intensity: 1.1 });
    this.refreshHud();
  }

  async startGeneralAurisdeteBattle() {
    this.p2Stage = 3;
    this.inCutscene = true;
    await DialogSystem.show(this, C3P2_AURISDETE_INTRO);
    this.inCutscene = false;

    this.aurisdeteRef = new GeneralAurisdeteBoss(this, 224, 128);
    this.worldPhysics.registerEntity(this.aurisdeteRef.sprite, 0);
    this.enemies = [this.aurisdeteRef];
    this.inBattle = true;
    this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { isBoss: true, intensity: 1.3 });
    this.refreshHud();
  }

  async triggerAurisdetePhase2() {
    this.inCutscene = true;
    await DialogSystem.show(this, C3P2_AURISDETE_FASE2);
    this.inCutscene = false;
  }

  async triggerAurisdetePhase3() {
    this.inCutscene = true;
    await DialogSystem.show(this, C3P2_AURISDETE_FASE3);
    this.inCutscene = false;
  }

  async onCap3EnemyDefeated(enemy) {
    const reward = enemy.isBoss ? 60 : 12;
    this.saveState.coins = (this.saveState.coins ?? 25) + reward;
    SaveSystem.persist(this.saveState);
    this.player?.showFloatingTag(`+${reward} MOEDAS`, PALETTE.BRIGHT_GOLD);

    if (enemy.isIllusion && enemy.bossRef?.alive) {
      enemy.bossRef.takeDamage(24, 0, 0, 0, true, '');
    }

    // Se o Demônio da Dúvida caiu, dissipa todas as ilusões restantes imediatamente!
    if (enemy.isDemonioBoss) {
      this.enemies.forEach((e) => {
        if (e !== enemy && e.alive && e.isIllusion) {
          e.alive = false;
          e.hpBarGfx?.destroy?.();
          e.sprite?.destroy?.();
        }
      });
    }

    const alive = this.enemies.filter((e) => e.alive);
    if (alive.length > 0) return;
    this.inBattle = false;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);

    if (this.player.part === 1 && !this.c3.c3_demonioDefeated) {
      this.c3.c3_demonioDefeated = true;
      SaveSystem.persist(this.saveState);
      AudioSystem.playMusic(this, 'calm');
      this.inCutscene = true;
      await DialogSystem.show(this, C3P1_POS_DEMONIO);
      this.inCutscene = false;
      this.rebuildInteractables();
      this.refreshHud();
      return;
    }

    if (this.player.part === 2) {
      if (this.p2Stage === 1) {
        this.startPart2Wave2();
      } else if (this.p2Stage === 2) {
        this.startGeneralAurisdeteBattle();
      } else if (this.p2Stage === 3) {
        this.p2Stage = 4;
        this.c3.c3_aurisdeteDefeated = true;
        SaveSystem.persist(this.saveState);
        AudioSystem.playMusic(this, 'calm');
        this.inCutscene = true;
        await DialogSystem.show(this, C3P2_AURISDETE_DERROTA);
        await DialogSystem.show(this, C3P2_RESGATE_VITOR_TWIST);
        this.inCutscene = false;
        this.rebuildInteractables();
        this.refreshHud();
      }
    }
  }

  // ===========================================================================
  // CUTSCENE DE TRANSIÇÃO PARTE 1 -> PARTE 2
  // ===========================================================================
  async playPart1ToPart2Cutscene() {
    this.inCutscene = true;
    await DialogSystem.show(this, C3P1_VISAO_ABISMO);

    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0).setOrigin(0, 0).setScrollFactor(0).setDepth(11200);
    this.tweens.add({ targets: bg, fillAlpha: 1, duration: 550 });
    await new Promise((r) => this.time.delayedCall(600, r));

    await DialogSystem.show(this, TRANSICAO_P1_P2);

    const t1 = UIBuilder.createText(this, centerX(), 94, 'CAPÍTULO 3 — PARTE 2', { size: 16, color: PALETTE.BRIGHT_RED, originX: 0.5, depth: 11220 });
    const t2 = UIBuilder.createText(this, centerX(), 118, 'A PRIMEIRA INCURSÃO', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 11220 });
    AudioSystem.playExplosion(this);
    await new Promise((r) => this.time.delayedCall(2000, r));

    t1.destroy();
    t2.destroy();
    bg.destroy();

    this.c3.c3_part2Started = true;
    this.player.part = 2;
    this.player.rosterIndex = 0;
    this.player.hp = this.player.maxHp;
    this.player.sprite.setTexture('marcelo_lima', 0);
    SaveSystem.persist(this.saveState);
    this.inCutscene = false;

    this.loadMap('patio_incursao', 224, 224, 'up');
  }

  // ===========================================================================
  // ENCERRAMENTO + CENA PÓS-CRÉDITOS DO SUPREMO TIRANO MEDEIROS
  // ===========================================================================
  async playChapter3FinaleAndPostCredits() {
    this.inCutscene = true;
    await DialogSystem.show(this, C3P2_RESCALDO_E_FINAL);

    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0).setOrigin(0, 0).setScrollFactor(0).setDepth(11200);
    this.tweens.add({ targets: bg, fillAlpha: 1, duration: 700 });
    await new Promise((r) => this.time.delayedCall(800, r));

    const postTag = UIBuilder.createText(this, centerX(), 38, 'UNIVERSO SANTINA — SALA DO TRONO', { color: PALETTE.BRIGHT_RED, originX: 0.5, depth: 11220 });
    const medeiros = this.add.sprite(centerX(), 112, 'marcelo_vitor_pacto', 0).setScale(1.4).setTint(PALETTE.BRIGHT_RED).setScrollFactor(0).setDepth(11220);
    AudioSystem.playMusic(this, 'cap2_dark');

    await DialogSystem.show(this, C3P2_POS_CREDITOS_MEDEIROS);
    postTag.destroy();
    medeiros.destroy();

    this.c3.c3_complete = true;
    SaveSystem.markEpisodeComplete(1);
    SaveSystem.persist(this.saveState);
    SaveSystem.unlockFreeRoam(3);
    this.inCutscene = false;

    const panel = UIBuilder.drawPanel(this, centerX() - 134, 42, 268, 152, { borderColor: PALETTE.BRIGHT_GOLD, depth: 11501 });
    const f1 = UIBuilder.createText(this, centerX(), 54, 'FIM DO EPISÓDIO 1!', { size: 16, color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 11503 });
    const f2 = UIBuilder.createText(this, centerX(), 76, 'O Último Dia no Sesc — Modo Livre Liberado!', { color: PALETTE.CYAN, originX: 0.5, depth: 11503 });
    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'ep2', label: 'CONTINUAR PARA EPISÓDIO 2', enabled: true },
        { id: 'freeroam', label: 'MODO LIVRE — SESC ABERTO', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 88,
        startY: 102,
        spacingY: 22,
        hitWidth: 190,
        depth: 11505,
        onSelect: (opt) => {
          this.cameras.main.fadeOut(400, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            if (opt.id === 'ep2') {
              SaveSystem.startEpisode2FromCurrent();
              this.scene.start('Ep2AcrelandiaScene');
            } else if (opt.id === 'freeroam') {
              const st = SaveSystem.load() || SaveSystem.createNewSave('marcelo_lima');
              st.activeChapter = 1;
              st.areaId = 'sesc_patio_central';
              st.position = { x: 240, y: 210 };
              st.facing = 'down';
              st.flags.prologueCompleted = true;
              st.flags.ato1SkirmishDone = true;
              st.flags.ponteDesenhada = true;
              st.flags.chapter1Complete = true;
              SaveSystem.setActiveState(st);
              this.scene.start('SescExploreScene', { fromContinue: true, freeRoam: true });
            } else {
              this.scene.start('TitleScene');
            }
          });
        },
      }
    );
    this.endOverlayObjects = [bg, panel, f1, f2, menu];
  }

  // ===========================================================================
  // INTERAÇÕES, PROJÉTEIS & MENU DE PAUSA (HP + ITENS)
  // ===========================================================================
  spawnCap3Projectile(x, y, vx, vy, damage, tint) {
    const spr = this.physics.add.sprite(x, y, 'props_objects', 6).setTint(tint).setDepth(8050);
    spr.body.setVelocity(vx, vy);
    this.projectiles.push({ sprite: spr, damage, reflected: false, bornAt: this.time.now });
  }

  findNearestInteract() {
    if (!this.player) return null;
    const px = this.player.sprite.x;
    const py = this.player.sprite.y;
    let best = null;
    let dist = 46;
    this.interactables.forEach((it) => {
      const d = Phaser.Math.Distance.Between(px, py, it.x, it.y);
      if (d < dist) { dist = d; best = it; }
    });
    return best;
  }

  async handleInteract(it) {
    if (!it) return;
    if (it.type === 'aluno_corredor') {
      await DialogSystem.show(this, C3P1_ALUNO_CORREDOR);
    } else if (it.type === 'potion') {
      this.player.potions += 1;
      this.saveState.potions = this.player.potions;
      this.c3.c3_collectedItems.push(it.id);
      SaveSystem.persist(this.saveState);
      AudioSystem.playPotion(this);
      UIBuilder.showToast(this, '+1 Poção! (Use no Menu)', PALETTE.LIME, 48);
      this.rebuildInteractables();
    } else if (it.type === 'rosario_conta') {
      this.c3.c3_rosarioContas.push(it.id);
      AudioSystem.playConfirm(this);
      if (this.c3.c3_rosarioContas.length >= 3) {
        this.c3.c3_rosarioDone = true;
        this.player.rosarioBonus = true;
        await DialogSystem.show(this, C3P1_ROSARIO_COMPLETO);
      } else {
        UIBuilder.showToast(this, `Conta do Rosário (${this.c3.c3_rosarioContas.length}/3)`, PALETTE.BRIGHT_GOLD, 48);
      }
      SaveSystem.persist(this.saveState);
      this.rebuildInteractables();
    } else if (it.type === 'altar') {
      if (!this.c3.c3_demonioDefeated && this.inBattle) {
        UIBuilder.showToast(this, 'Derrote o Demônio da Dúvida primeiro!', PALETTE.BRIGHT_RED, 48);
        return;
      }
      this.c3.c3_demonioDefeated = true;
      await this.playPart1ToPart2Cutscene();
    } else if (it.type === 'interrogatorio') {
      this.c3.c3_interrogatorioDone = true;
      SaveSystem.persist(this.saveState);
      await DialogSystem.show(this, C3P2_INTERROGATORIO);
      this.rebuildInteractables();
    } else if (it.type === 'finish_cap3') {
      await this.playChapter3FinaleAndPostCredits();
    }
  }

  openPauseMenu() {
    this.isPaused = true;
    this.game?.events?.emit(AUDIO_EVENTS.GAME_PAUSED, { fator: 0.4 });
    const d = 11600;
    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.74).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setInteractive();
    const ox = Math.round((GAME_WIDTH - 288) / 2) - 16;
    const panel = UIBuilder.drawPanel(this, 16 + ox, 18, 288, 204, { borderColor: PALETTE.BRIGHT_GOLD, depth: d + 1 });
    const title = UIBuilder.createText(this, centerX(), 26, `MENU — ${this.player.getActiveHero().name}`, { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 3 });

    const gfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    const hpLbl = UIBuilder.createText(this, 28 + ox, 38, 'HP', { color: PALETTE.BRIGHT_GREEN, depth: d + 3 });
    const hpVal = UIBuilder.createText(this, 146 + ox, 38, `${this.player.hp}/${this.player.maxHp}`, { color: PALETTE.WHITE, depth: d + 3 });
    const ulLbl = UIBuilder.createText(this, 28 + ox, 58, 'UL', { color: PALETTE.BRIGHT_GOLD, depth: d + 3 });
    const ulVal = UIBuilder.createText(this, 146 + ox, 58, `${Math.round(this.player.ultimate)}%`, { color: PALETTE.BRIGHT_GOLD, depth: d + 3 });
    const coinTxt = UIBuilder.createText(this, 292 + ox, 38, `MOEDAS: ${this.saveState.coins ?? 25}`, { color: PALETTE.BRIGHT_GOLD, originX: 1, depth: d + 3 });

    UIBuilder.drawBar(gfx, 46 + ox, 41, 94, 6, this.player.hp / Math.max(1, this.player.maxHp), PALETTE.BRIGHT_GREEN);
    UIBuilder.drawBar(gfx, 46 + ox, 58, 94, 5, this.player.ultimate / 100, PALETTE.BRIGHT_GOLD);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'use_potion', label: 'POÇÃO DE CURA (+60 HP)', tag: `x${this.player.potions}`, enabled: this.player.potions > 0 },
        { id: 'use_salgado', label: 'SALGADO (+45HP +25%UL)', tag: `x${this.player.salgados}`, enabled: this.player.salgados > 0 },
        { id: 'resume', label: 'CONTINUAR', enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: 40 + ox, startY: 76, spacingY: 22, hitWidth: 248, depth: d + 4,
        onSelect: (opt) => {
          if (opt.id === 'use_potion') {
            if (this.player.usePotion()) { this.closePauseMenu(); this.openPauseMenu(); }
          } else if (opt.id === 'use_salgado') {
            if (this.player.useSalgado()) { this.closePauseMenu(); this.openPauseMenu(); }
          } else if (opt.id === 'resume') {
            this.closePauseMenu();
          } else if (opt.id === 'save') {
            this.saveState.hp = this.player.hp;
            this.saveState.potions = this.player.potions;
            this.saveState.salgados = this.player.salgados;
            SaveSystem.persist(this.saveState);
            AudioSystem.playSave(this);
            UIBuilder.showToast(this, 'Progresso salvo!', PALETTE.LIME, 20);
            this.closePauseMenu();
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );
    this.pauseObjects = [backdrop, panel, title, gfx, hpLbl, hpVal, ulLbl, ulVal, coinTxt, menu];
  }

  closePauseMenu() {
    this.pauseObjects.forEach((o) => o?.destroy?.());
    this.pauseObjects = [];
    this.isPaused = false;
    this.game?.events?.emit(AUDIO_EVENTS.GAME_RESUMED);
  }

  update(time, delta) {
    this.multiverseCam?.update(time, delta);
    if (this.isPaused || this.inCutscene || DialogSystem.isOpen || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      return;
    }

    if (this.player.hp <= 0) {
      this.player.hp = this.player.maxHp;
      UIBuilder.showToast(this, 'Alves se reergue pela fé!', PALETTE.BRIGHT_GOLD, 48);
    }

    const activeEnemies = this.enemies.filter((e) => e.alive);
    this.player.update(time, this.keys, activeEnemies, this.projectiles);
    activeEnemies.forEach((e) => e.update(time, this.player));

    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i];
      if (!p.sprite?.active || time - p.bornAt > 2500) {
        p.sprite?.destroy?.();
        this.projectiles.splice(i, 1);
        continue;
      }
      if (!p.reflected && Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.sprite.x, this.player.sprite.y) <= 16) {
        this.player.takeDamage(p.damage);
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      } else if (p.reflected) {
        const hit = activeEnemies.find((e) => Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.sprite.x, e.sprite.y) <= 22);
        if (hit) {
          hit.takeDamage(p.damage * 2, 0, 0, 120, true, '');
          p.sprite.destroy();
          this.projectiles.splice(i, 1);
        }
      }
    }

    if (!this.inBattle) {
      const hitDoor = this.entrances.find((d) =>
        this.player.sprite.x >= d.x && this.player.sprite.x <= d.x + d.w &&
        this.player.sprite.y >= d.y && this.player.sprite.y <= d.y + d.h
      );
      if (hitDoor) {
        AudioSystem.playDoor(this);
        this.loadMap(hitDoor.targetMap, hitDoor.targetX, hitDoor.targetY, hitDoor.targetFacing);
        return;
      }
    }

    const interact = Phaser.Input.Keyboard.JustDown(this.keys.e) || Phaser.Input.Keyboard.JustDown(this.keys.enter) || GamepadSystem.justPressed('confirm');
    if (interact && !this.isInteracting && !DialogSystem.isRecentlyClosed(this)) {
      const near = this.findNearestInteract();
      if (near) {
        this.isInteracting = true;
        this.handleInteract(near).finally(() => { this.isInteracting = false; });
      }
    }

    this.updateBottomPrompt();
  }
}

wrapCutscenes(Cap3FeScene.prototype, ['playPart1ToPart2Cutscene', 'playChapter3FinaleAndPostCredits']);
