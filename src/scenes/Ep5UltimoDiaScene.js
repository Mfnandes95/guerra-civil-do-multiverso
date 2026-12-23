/**
 * Ep5UltimoDiaScene: O GRANDE FINAL DA SAGA — EPISÓDIO 5: O ÚLTIMO DIA DO MULTIVERSO (v3.0 — 22 Cenas).
 * - Sesc Convergente flutuando no espaço (5 Mapas + 3 Selos da Memória)
 * - Intervenção de O Vigia + Chefe Penúltimo: O Arquiteto Supremo (4800 HP)
 * - CHEFE FINAL SUPREMO: Mv, Administrador Central do Multiverso (7200 HP, 6 Fases!)
 * - Finalização [R]: Decapitação de Mv por Dz + Reescrita do LegoVerso + Despedida + Rádios de Lipe
 * - 4 Epílogos Ilustrados 16-bit (Acerola & Ashe, Alves, Andrey/Marco/Marya, Dz/Bolota/Jason)
 * - Pós-Créditos: Alma de Mv no Grimório ("Mv voltará em Guerra Civil no multiverso, parte II")
 */

import { GAME_WIDTH, GAME_HEIGHT, PALETTE } from '../data/palette.js';
import { EP5_SESC_MAPS, TILE_SIZE_EP5, EP5_SOLID_TILES } from '../data/maps/ep5SescConvergenteMaps.js';
import {
  EP5_VIGIA_PRESETS,
  EP5_CENA01_SOM_CATRACA,
  EP5_CENA02_VOLTA_COMECO,
  EP5_CENA03_QUADRA,
  EP5_CENA04_BIBLIOTECA,
  EP5_CENA05_FIGUEIRA,
  EP5_CENA06_INTERVENCAO_VIGIA,
  EP5_CENA07_ARQUITETO_DERROTA,
  EP5_CENA08_ABSORCAO_MV,
  EP5_CENA09_MV_ADMIN_CENTRAL,
  EP5_CENA10_FASE6_DUELO_DZ,
  EP5_CENA11_DECAPITACAO_POS,
  EP5_CENA12_REESCRITA_LEGOVERSO,
  EP5_CENA13_ULTIMA_REUNIAO,
  EP5_CENA14_RADIOS_LIPE,
  EP5_CENA15_ACEROLA_JORNAL,
  EP5_CENA16_ACEROLA_ASHE,
  EP5_CENA17_ALVES_CAPELA,
  EP5_CENA18_ANDREY_MARCO,
  EP5_CENA19_MARYA_MAE,
  EP5_CENA20_ESQUADRAO_JURIDICO,
  EP5_CENA21_SENADORES_ESPACO,
  EP5_CENA22_POS_ALMA_GRIMORIO,
} from '../data/scriptEp5Final.js';
import { PlayerEp3 } from '../entities/PlayerEp3.js';
import {
  Sentinela_Omega,
  Espectro_Reset,
  Boss_Arquiteto_Supremo,
  Boss_Mv_Admin_Central,
} from '../entities/Ep5FinalEnemies.js';
import { AranhaversoRenderer } from '../systems/AranhaversoRenderer.js';
import { AtmosphereSystem } from '../systems/AtmosphereSystem.js';
import { ObjectiveCompass } from '../systems/ObjectiveCompass.js';
import { Ep5EpilogueSpriteGenerator } from '../systems/Ep5EpilogueSpriteGenerator.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { AUDIO_EVENTS } from '../systems/MultiverseAudioManager.js';
import {
  preloadEpisode5Background,
  resolveEp5MapTrack,
} from '../systems/Ep5FinalAudioHooks.js';
import { CutsceneSystem } from '../systems/CutsceneSystem.js';
import { DialogSystem } from '../systems/DialogSystem.js';
import { DialogueAndWatcherSystem } from '../systems/DialogueAndWatcherSystem.js';
import { Ep5FinalWorldState } from '../systems/Ep5FinalWorldState.js';
import { GamepadSystem } from '../systems/GamepadSystem.js';
import { PartyManager } from '../systems/PartyManager.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { UIBuilder, centerX } from '../systems/UIBuilder.js';
import { VIGIA_TUTORIALS } from '../systems/VigiaSystem.js';
import {
  MultiverseCameraController,
  CAMERA_MODES,
  CAMERA_EVENTS,
  WorldPhysicsManager,
  computeEntityDepth,
} from '../rendering/index.js';

Object.assign(VIGIA_TUTORIALS, EP5_VIGIA_PRESETS);

export class Ep5UltimoDiaScene extends Phaser.Scene {
  constructor() {
    super('Ep5UltimoDiaScene');
  }

  create() {
    AudioSystem.initGlobalMuteShortcut(this);
    preloadEpisode5Background(this, '../assets/audio');
    PartyManager.ensureSprites(this);
    AranhaversoRenderer.ensureEp3Sprites(this);
    Ep5EpilogueSpriteGenerator.ensureAll(this);

    let state = SaveSystem.getActiveState() || SaveSystem.load();
    if (!state || state.activeChapter !== 8) {
      state = SaveSystem.startEpisode5FinalFromCurrent();
    }
    this.saveState = state;
    this.worldState = new Ep5FinalWorldState(this.saveState);
    this.ep5 = this.worldState.data;

    // Os 8 Heróis Jogáveis no ápice do poder ([1]..[6] Originais + [7] Lipe + [8] Boleto/Bolota)!
    this.party = new PartyManager({
      boletoUnlocked: true,
      acerolaUpgrade: true,
      maryaUpgrade: true,
      elementalForge: true,
      jasonHologramPower: true,
      lipePlayable: true,
      teamEnergy: this.saveState.ultimate ?? 60,
      potions: this.saveState.potions ?? 8,
      savedState: this.ep5.partyState,
    });

    this.watcher = new DialogueAndWatcherSystem(this, this.worldState);

    this.isPaused = false;
    this.inCutscene = false;
    this.isInteracting = false;
    this.isTransitioning = false;
    this.inBattle = false;
    this.battleTag = null;
    this.worldW = 384;
    this.worldH = 224;
    this._mapLoadToken = 0;

    this.mapGroup = this.add.group();
    this.multiverseCam = new MultiverseCameraController(this, {
      reduceMotion: Boolean(this.saveState?.settings?.reduceMotion),
      initialMode: CAMERA_MODES.OPEN_WORLD_FOLLOW,
      initialCharacterId: this.party.getActiveMember().id,
    });
    this.worldPhysics = new WorldPhysicsManager(this);
    this.interactables = [];
    this.entrances = [];
    this.enemies = [];
    this.projectiles = [];
    this.petals = [];
    this.pauseObjects = [];
    this.endOverlayObjects = [];

    this.setupKeys();
    this.createHud();
    this.atmosphere = new AtmosphereSystem(this);
    this.objectiveCompass = new ObjectiveCompass(this);
    this.watcher.createPersistentWatcherWidget(() => {
      if (!this.inCutscene && !this.isPaused) {
        UIBuilder.showToast(this, `O Vigia: ${this.worldState.getObjectiveSummary()}`, 0xdbeeff, 54);
      }
    });

    const startMap =
      this.saveState.areaId && EP5_SESC_MAPS[this.saveState.areaId]
        ? this.saveState.areaId
        : 'ep5_sesc_catraca';
    const spawnX = this.saveState.position?.x || 192;
    const spawnY = this.saveState.position?.y || 170;

    this.player = new PlayerEp3(this, spawnX, spawnY, this.party, {
      facing: this.saveState.facing || 'up',
    });
    this.worldPhysics.registerEntity(this.player.sprite, 0);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);

    this.loadMap(startMap, spawnX, spawnY, this.saveState.facing || 'up');
    this.refreshHud();
    this.cameras.main.fadeIn(360, 0, 0, 0);

    this.events.once('shutdown', () => {
      this.events.emit(AUDIO_EVENTS.GAME_RESUMED);
      AudioSystem.setMusicRate(this, 1.0);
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

  createHud() {
    const d = 10000;
    this.hudBg = this.add.rectangle(0, 0, GAME_WIDTH, 24, PALETTE.DARK_NAVY, 0.90)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudLine = this.add.rectangle(0, 24, GAME_WIDTH, 1, PALETTE.BRIGHT_GOLD, 0.72)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    this.hudPortrait = this.add.sprite(12, 12, 'portraits_ep1', 0)
      .setDisplaySize(20, 20).setScrollFactor(0).setDepth(d + 2);
    this.hudHpTxt = UIBuilder.createText(this, 90, 5, '210', { color: PALETTE.WHITE, depth: d + 2 });
    this.hudBarsGfx = this.add.graphics().setScrollFactor(0).setDepth(d + 2);
    this.areaTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 2, 'Sesc Convergente', {
      color: PALETTE.BRIGHT_GOLD, originX: 1, depth: d + 2,
    });
    this.objectiveTxt = UIBuilder.createText(this, GAME_WIDTH - 6, 13, '', {
      color: PALETTE.CYAN, originX: 1, depth: d + 2,
    });
    this.promptBg = this.add.rectangle(centerX(), GAME_HEIGHT - 12, GAME_WIDTH - 14, 16, PALETTE.DARK_NAVY, 0.90)
      .setScrollFactor(0).setDepth(d).setVisible(false);
    this.promptText = UIBuilder.createText(this, centerX(), GAME_HEIGHT - 16, '', {
      color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 1,
    }).setScrollFactor(0).setVisible(false);

    this.hudObjects = [
      this.hudBg, this.hudLine, this.hudPortrait, this.hudHpTxt,
      this.hudBarsGfx, this.areaTxt, this.objectiveTxt,
    ];
  }

  setHudVisible(visible) {
    this.hudObjects?.forEach((o) => o?.setVisible?.(visible));
    if (this.watcher?.watcherBadge) {
      this.watcher.watcherBadge.frame?.setVisible(visible);
      this.watcher.watcherBadge.portrait?.setVisible(visible);
    }
    if (!visible) {
      this.promptBg?.setVisible(false);
      this.promptText?.setVisible(false);
    }
  }

  refreshHud() {
    if (!this.player) return;
    const h = this.player.getActiveHero();
    this.hudPortrait.setTexture('portraits_ep1', h.portraitFrame ?? 0);
    this.hudHpTxt.setText(`${h.hp}`);
    this.hudBarsGfx.clear();
    UIBuilder.drawBar(this.hudBarsGfx, 28, 4, 58, 5, h.hp / Math.max(1, h.maxHp), PALETTE.BRIGHT_GREEN);
    UIBuilder.drawBar(
      this.hudBarsGfx, 28, 10, 58, 4, this.party.teamEnergy / 100,
      this.party.teamEnergy >= 100 ? PALETTE.BRIGHT_GOLD : PALETTE.CYAN
    );
    const def = EP5_SESC_MAPS[this.currentMapId];
    this.areaTxt.setText(def?.title || 'Sesc Convergente');
    const selos = this.worldState.getSelosDone();
    this.objectiveTxt.setText(`SELOS ${selos}/3 • POÇ ${this.party.potions}`).setTint(PALETTE.BRIGHT_GOLD);
  }

  persistGame() {
    const active = this.player.getActiveHero();
    this.ep5.partyState = this.party.serialize();
    this.saveState.activeChapter = 8;
    this.saveState.chapter = 8;
    this.saveState.areaId = this.currentMapId;
    this.saveState.hp = active.hp;
    this.saveState.maxHp = active.maxHp;
    this.saveState.potions = this.party.potions;
    this.saveState.ultimate = Math.floor(this.party.teamEnergy);
    this.saveState.position = { x: Math.round(this.player.sprite.x), y: Math.round(this.player.sprite.y) };
    SaveSystem.persist(this.saveState);
  }

  clearMap() {
    this.mapGroup.clear(true, true);
    this.worldPhysics.clearMapColliders();
    this.enemies.forEach((e) => { e.cleanupVisuals?.(); e.sprite?.destroy?.(); });
    this.enemies = [];
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.petals.forEach((p) => p.destroy?.());
    this.petals = [];
    this.interactables = [];
    this.entrances = [];
    this.inBattle = false;
    this.battleTag = null;
  }

  transitionToMap(targetMap, targetX, targetY, targetFacing = 'down') {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    AudioSystem.playDoor(this);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (!this.sys?.isActive?.()) { this.isTransitioning = false; return; }
      this.cameras?.main?.fadeEffect?.reset?.();
      this.loadMap(targetMap, targetX, targetY, targetFacing);
      this.cameras?.main?.fadeIn?.(220, 0, 0, 0);
      this.isTransitioning = false;
    };
    this.cameras?.main?.fadeEffect?.reset?.();
    this.cameras.main.once('camerafadeoutcomplete', finish);
    this.cameras.main.fadeOut(180, 0, 0, 0);
    this.time.delayedCall(340, finish);
  }

  decorateConvergentSesc(mapId, w, h) {
    const theme = EP5_SESC_MAPS[mapId]?.theme || 'catraca';
    const artKey = `bg_${mapId}`;

    if (this.textures.exists(artKey)) {
      const bg = this.add.image(0, 0, artKey)
        .setOrigin(0, 0)
        .setDisplaySize(w, h)
        .setDepth(1);
      this.mapGroup.add(bg);
    } else {
      const g = this.add.graphics().setDepth(2);
      g.fillStyle(0x130b24, 1);
      g.fillRect(0, 0, w, h);
      const floorCol = theme === 'quadra' ? 0x1e3a5f : theme === 'biblioteca' ? 0x3b2c22 : theme === 'figueira' ? 0x1f3d2b : 0x332d42;
      g.fillStyle(floorCol, 1);
      g.fillRect(16, 16, w - 32, h - 32);
      g.lineStyle(2, PALETTE.BRIGHT_GOLD, 0.65);
      g.strokeRect(16, 16, w - 32, h - 32);
      this.mapGroup.add(g);
    }

    if (this.atmosphere) {
      const lights = [];
      let preset = 'entardecer';
      if (theme === 'patio_final') {
        preset = 'entardecer';
        lights.push({ x: 192, y: 58, radius: 92, color: 'rgba(255,215,70,0.38)' });
      } else if (theme === 'catraca') {
        preset = 'noite';
        lights.push({ x: 192, y: 122, radius: 56, color: 'rgba(190,140,255,0.28)' });
      } else if (theme === 'quadra') {
        preset = 'noite';
        lights.push({ x: 96, y: 112, radius: 58, color: 'rgba(56,189,248,0.32)' });
      } else if (theme === 'biblioteca') {
        lights.push({ x: 288, y: 112, radius: 58, color: 'rgba(255,195,90,0.34)' });
      } else if (theme === 'figueira') {
        lights.push({ x: 192, y: 146, radius: 64, color: 'rgba(255,220,90,0.34)' });
      }
      this.atmosphere.configure({
        preset,
        worldW: w,
        worldH: h,
        lights,
        enableLeaves: theme === 'patio_final' || theme === 'figueira',
        enableDust: true,
        enableClouds: false,
      });
    }

    // Folhas douradas do Ipê Amarelo subindo ao contrário no vento!
    for (let i = 0; i < 16; i += 1) {
      const leaf = this.add.rectangle(
        Phaser.Math.Between(8, GAME_WIDTH - 8),
        Phaser.Math.Between(26, GAME_HEIGHT - 8),
        3, 2,
        i % 3 === 0 ? PALETTE.WHITE : PALETTE.BRIGHT_GOLD,
        0.72
      ).setScrollFactor(0).setDepth(9200);
      leaf._vx = Phaser.Math.FloatBetween(-8, 8);
      leaf._vy = Phaser.Math.FloatBetween(-24, -10);
      this.petals.push(leaf);
    }
  }

  loadMap(mapId, spawnX, spawnY, facing = 'down') {
    const def = EP5_SESC_MAPS[mapId];
    if (!def) return;
    this._mapLoadToken += 1;
    const token = this._mapLoadToken;
    this.isInteracting = false;
    this.inCutscene = false;
    this.clearMap();
    this.currentMapId = mapId;

    const rows = def.grid.length;
    const cols = def.grid[0].length;
    this.worldW = cols * TILE_SIZE_EP5;
    this.worldH = rows * TILE_SIZE_EP5;
    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);
    this.multiverseCam.setWorldBounds(0, 0, this.worldW, this.worldH);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (EP5_SOLID_TILES.has(def.grid[r][c])) {
          const wall = this.add.rectangle(c * TILE_SIZE_EP5 + 8, r * TILE_SIZE_EP5 + 8, TILE_SIZE_EP5, TILE_SIZE_EP5, 0x000000, 0);
          this.physics.add.existing(wall, true);
          this.worldPhysics.groundWalls.add(wall);
          this.mapGroup.add(wall);
        }
      }
    }

    (def.obstacles || []).forEach((ob) => {
      const box = this.add.rectangle(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w, ob.h, 0x000000, 0);
      this.physics.add.existing(box, true);
      this.worldPhysics.groundWalls.add(box);
      this.mapGroup.add(box);
    });

    this.decorateConvergentSesc(mapId, this.worldW, this.worldH);
    AudioSystem.setMusicRate(this, 1.0);
    AudioSystem.playMusic(this, resolveEp5MapTrack(mapId, this.ep5));

    (def.signs || []).forEach((s) => {
      const txt = UIBuilder.createText(this, s.x, s.y, s.text, {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 5000, scrollFactor: 1,
      });
      this.mapGroup.add(txt.main);
      if (txt.shadow) this.mapGroup.add(txt.shadow);
    });

    this.entrances = def.entrances || [];
    this.transitionCooldownUntil = this.time.now + 380;
    this.entrances.forEach((ent) => {
      const pad = this.add.rectangle(ent.x + ent.w / 2, ent.y + ent.h / 2, Math.min(ent.w, 34), Math.min(ent.h, 16), PALETTE.BRIGHT_GOLD, 0.22).setDepth(4500);
      pad.setStrokeStyle(1, PALETTE.WHITE, 0.7);
      this.mapGroup.add(pad);
    });

    (def.interactables || []).forEach((item) => {
      if (item.type === 'selo_memoria' && this.ep5[item.seloKey]) return;
      const spr = this.add.sprite(item.x, item.y, 'props_objects', item.frame ?? 6)
        .setOrigin(0.5, 0.5).setTint(item.type === 'selo_memoria' ? PALETTE.CYAN : 0xffffff)
        .setDepth(computeEntityDepth(item.y));
      this.mapGroup.add(spr);
      this.interactables.push({ ...item, sprite: spr });
    });

    this.player.sprite.setPosition(spawnX, spawnY);
    this.player.setDirection(facing);
    this.multiverseCam.setTarget(this.player.sprite, this.player.getActiveHero().id, true);
    this.multiverseCam.setMode(CAMERA_MODES.ROOM_LOCKED, {
      room: { x: 0, y: 0, width: this.worldW, height: this.worldH }, snap: true,
    });
    this.refreshHud();
    this.triggerMapEntryEvents(mapId, token);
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

  spawnWave(tag, list) {
    this.battleTag = tag;
    this.inBattle = true;
    list.forEach((e) => {
      this.worldPhysics.registerEntity(e.sprite, 0);
      this.enemies.push(e);
    });
    this.events.emit(CAMERA_EVENTS.COMBAT_STARTED, { isBoss: list.some((e) => e.isBoss) });
  }

  async triggerMapEntryEvents(mapId, token) {
    const isStale = () => token !== this._mapLoadToken || !this.sys?.isActive?.();

    if (mapId === 'ep5_sesc_catraca' && !this.ep5.cena01_02AberturaDone) {
      this.ep5.cena01_02AberturaDone = true;
      await this.watcher.triggerWatcher('ep5_abertura');
      await this.playScript(EP5_CENA01_SOM_CATRACA);
      await this.playScript(EP5_CENA02_VOLTA_COMECO);
      this.persistGame();
      return;
    }

    if (mapId === 'ep5_sesc_quadra' && !this.ep5.quadraCleared) {
      await this.playScript(EP5_CENA03_QUADRA);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'ep5_sentinelas');
      this.spawnWave('setor1_quadra', [
        new Sentinela_Omega(this, 108, 66),
        new Sentinela_Omega(this, 108, 152),
        new Sentinela_Omega(this, 192, 112),
        new Espectro_Reset(this, 160, 72),
      ]);
      return;
    }

    if (mapId === 'ep5_sesc_biblioteca' && !this.ep5.bibliotecaCleared) {
      await this.playScript(EP5_CENA04_BIBLIOTECA);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'ep5_sentinelas');
      this.spawnWave('setor2_biblioteca', [
        new Espectro_Reset(this, 268, 66),
        new Espectro_Reset(this, 268, 152),
        new Sentinela_Omega(this, 192, 112),
        new Espectro_Reset(this, 212, 72),
      ]);
      return;
    }

    if (mapId === 'ep5_sesc_patio_norte' && !this.ep5.figueiraCleared) {
      await this.playScript(EP5_CENA05_FIGUEIRA);
      if (isStale()) return;
      AudioSystem.playMusic(this, 'ep5_sentinelas');
      this.spawnWave('setor3_figueira', [
        new Sentinela_Omega(this, 112, 134),
        new Sentinela_Omega(this, 272, 134),
        new Espectro_Reset(this, 192, 156),
        new Espectro_Reset(this, 192, 96),
      ]);
    }
  }

  async onWaveCleared(tag) {
    this.inBattle = false;
    this.battleTag = null;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
    AudioSystem.setMusicRate(this, 1.0);

    if (tag !== 'cena07_arquiteto_supremo') {
      AudioSystem.playMusic(this, resolveEp5MapTrack(this.currentMapId, this.ep5));
    }

    if (tag === 'setor1_quadra') {
      this.ep5.quadraCleared = true;
      UIBuilder.showToast(this, 'Quadra limpa! Quebre o Selo 1 da Memória [E]!', PALETTE.CYAN, 50);
    } else if (tag === 'setor2_biblioteca') {
      this.ep5.bibliotecaCleared = true;
      UIBuilder.showToast(this, 'Biblioteca & Capela purificadas! Quebre o Selo 2 [E]!', PALETTE.CYAN, 50);
    } else if (tag === 'setor3_figueira') {
      this.ep5.figueiraCleared = true;
      UIBuilder.showToast(this, 'Figueira livre! Quebre o Selo 3 da Memória [E]!', PALETTE.CYAN, 50);
    } else if (tag === 'cena07_arquiteto_supremo') {
      await this.onArquitetoSupremoDefeated();
    }
    this.persistGame();
    this.refreshHud();
  }

  // ===========================================================================
  // ATO II & III: INTERVENÇÃO DO VIGIA -> ARQUITETO SUPREMO -> MV ADMIN. CENTRAL (6 FASES)
  // ===========================================================================
  async startGrandFinaleSequence() {
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    const objs = [];
    try {
      AudioSystem.playPact(this);
      this.cameras.main.flash(360, 219, 238, 255);
      this.cameras.main.shake(260, 0.012);
      // Pilar de luz prateado descendo do céu + O Vigia de corpo inteiro pousando no Pátio pela primeira vez!
      const beam = this.add.rectangle(192, 64, 34, 150, 0xdbeeff, 0.5).setDepth(8400);
      const ring = this.add.circle(192, 114, 12, 0xdbeeff, 0).setStrokeStyle(2.5, 0xffffff, 0.95).setDepth(8405);
      const vigiaKey = this.textures.exists('hero_vigia') ? 'hero_vigia' : 'portraits_ep1';
      const vigiaSpr = this.add.sprite(192, 22, vigiaKey, vigiaKey === 'hero_vigia' ? 0 : 12).setScale(1.45).setTint(0xe8f4ff).setDepth(8410);
      objs.push(beam, ring, vigiaSpr);
      this.tweens.add({ targets: vigiaSpr, y: 104, duration: 680, ease: 'Sine.easeOut' });
      this.tweens.add({ targets: beam, scaleX: 0.15, alpha: 0, duration: 760 });
      this.tweens.add({ targets: ring, scale: 5.5, alpha: 0, duration: 680 });
      await new Promise((r) => this.time.delayedCall(720, r));
      await this.playScript(EP5_CENA06_INTERVENCAO_VIGIA);
      await this.watcher.triggerWatcher('ep5_arquiteto_supremo');
    } finally {
      objs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
      await lb.close();
      this.inCutscene = false;
    }
    AudioSystem.setMusicRate(this, 1.0);
    AudioSystem.playMusic(this, 'ep5_boss_arquiteto');
    this.spawnWave('cena07_arquiteto_supremo', [
      new Boss_Arquiteto_Supremo(this, 192, 74),
      new Sentinela_Omega(this, 92, 98),
      new Sentinela_Omega(this, 292, 98),
    ]);
  }

  async onArquitetoSupremoDefeated() {
    this.ep5.arquitetoSupremoDefeated = true;
    this.inCutscene = true;
    const lb = CutsceneSystem.createLetterbox(this);
    const objs = [];
    try {
      AudioSystem.playExplosion(this);
      AudioSystem.playMusic(this, 'mystery');
      this.cameras.main.flash(360, 255, 255, 255);
      // Desintegração geométrica do Arquiteto Supremo
      const arqFall = this.add.sprite(192, 76, 'arquiteto_vision', 0).setScale(1.5).setDepth(8400);
      objs.push(arqFall);
      await this.playScript(EP5_CENA07_ARQUITETO_DERROTA);

      // Mv mergulha, estilhaça o Arquiteto e absorve 100% do poder divino do Trono!
      AudioSystem.playMirrorBreak(this);
      AudioSystem.playPact(this);
      this.cameras.main.shake(520, 0.024);
      this.cameras.main.flash(380, 217, 70, 239);
      arqFall.destroy();

      const mvKey = this.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv';
      const mvAsc = this.add.sprite(192, 108, mvKey, 0).setScale(1.4).setTint(0xd946ef).setDepth(8412);
      const pillar = this.add.rectangle(192, 74, 48, 160, 0xd946ef, 0.45).setDepth(8406);
      const pillarCore = this.add.rectangle(192, 74, 16, 160, PALETTE.BRIGHT_GOLD, 0.75).setDepth(8407);
      objs.push(mvAsc, pillar, pillarCore);
      for (let i = 0; i < 16; i += 1) {
        const ang = (i / 16) * Math.PI * 2;
        const orb = this.add.circle(192 + Math.cos(ang) * 76, 76 + Math.sin(ang) * 46, 4, i % 2 ? PALETTE.BRIGHT_GOLD : 0xe879f9, 1).setDepth(8415);
        objs.push(orb);
        this.tweens.add({ targets: orb, x: 192, y: 74, scale: 0.15, alpha: 0, duration: 720, ease: 'Cubic.easeIn' });
      }
      this.tweens.add({ targets: mvAsc, y: 74, scale: 1.75, duration: 760, ease: 'Back.easeOut' });
      this.tweens.add({ targets: [pillar, pillarCore], scaleX: 0.25, alpha: 0, duration: 860 });
      await new Promise((r) => this.time.delayedCall(820, r));

      await this.playScript(EP5_CENA08_ABSORCAO_MV);
      await this.playScript(EP5_CENA09_MV_ADMIN_CENTRAL);
      await this.watcher.triggerWatcher('ep5_mv_admin_central');
      this.party.fullHealSquad();
      this.party.teamEnergy = 100;
      this.refreshHud();
    } finally {
      objs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
      await lb.close();
      this.inCutscene = false;
    }

    AudioSystem.setMusicRate(this, 1.0);
    AudioSystem.playMusic(this, 'ep5_boss_mv_admin');
    this.spawnWave('cena10_mv_admin_6fases', [
      new Boss_Mv_Admin_Central(this, 192, 74),
    ]);
  }

  async onMvAdminPhaseChanged(boss, phase) {
    this.cameras.main.shake(240, 0.014);
    this.cameras.main.flash(200, phase === 6 ? 92 : 217, phase === 6 ? 225 : 70, 255);
    const banners = {
      2: 'FASE 2/6 — O GRIMÓRIO ABSOLUTO! Lipe limpa a escuridão!',
      3: 'FASE 3/6 — A GEOMETRIA DO ARQUITETO! Andrey & Alves seguram!',
      4: 'FASE 4/6 — O COLAPSO DAS VARIANTES! Quebrem o pulso mental!',
      5: 'FASE 5/6 — EXCLUSÃO DO SISTEMA! Acerola & Jason sustentam a arena!',
      6: 'FASE 6/6 — O GUARDIÃO CONTRA O ADMINISTRADOR! Troque para Dz [1]!',
    };
    const phaseRates = { 2: 1.02, 3: 1.04, 4: 1.06, 5: 1.08 };
    if (phase === 6) {
      AudioSystem.setMusicRate(this, 1.0);
      AudioSystem.playMusic(this, 'ep5_duelo_dz_mv');
      this.player.switchHero(0); // Marcelo Lima (Dz) assume o duelo final!
      await this.playScript(EP5_CENA10_FASE6_DUELO_DZ);
    } else if (phaseRates[phase]) {
      AudioSystem.setMusicRate(this, phaseRates[phase]);
    }
    UIBuilder.showToast(this, banners[phase] || `FASE ${phase}/6!`, PALETTE.BRIGHT_GOLD, 54);
  }

  onMvAdminReadyForFinisher() {
    this.party.teamEnergy = 100;
    this.refreshHud();
    UIBuilder.showToast(this, 'BRECHA FINAL! PRESSIONE [R] — GOLPE DA COROA DE 7 PONTAS!', PALETTE.CYAN, 56);
  }

  // ===========================================================================
  // CENAS 11 A 22 — DECAPITAÇÃO DE MV -> LEGOVERSO -> DESPEDIDA -> 4 EPÍLOGOS -> PÓS-CRÉDITOS
  // ===========================================================================
  async onMvAdminDecapitationFinish(boss) {
    this.inBattle = false;
    this.battleTag = null;
    this.inCutscene = true;
    this.events.emit(CAMERA_EVENTS.COMBAT_ENDED);
    this.projectiles.forEach((p) => p.sprite?.destroy?.());
    this.projectiles = [];
    this.enemies.forEach((e) => { e.alive = false; e.cleanupVisuals?.(); e.sprite?.destroy?.(); });
    this.enemies = [];
    AudioSystem.setMusicRate(this, 1.0);

    const lb = CutsceneSystem.createLetterbox(this);
    const stageObjs = [];
    const clearStage = () => {
      stageObjs.forEach((o) => { this.tweens?.killTweensOf?.(o); o?.destroy?.(); });
      stageObjs.length = 0;
    };
    const addS = (o, d = 10905) => { stageObjs.push(o.setScrollFactor(0).setDepth(d)); return o; };

    try {
      // CENA 11 — CORTE HORIZONTAL EM ALTO CONTRASTE P&B (DECAPITAÇÃO DE MV)
      // Hard cut imediato (40ms) para silêncio absoluto durante o corte!
      AudioSystem.stopMusic(this, 40);
      AudioSystem.playMirrorBreak(this);
      AudioSystem.playHeavy(this);
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xffffff, 1).setOrigin(0, 0), 10900);
      // Silhuetas negras de Dz avançando e Mv no instante exato do corte!
      const mvKey11 = this.textures.exists('ep3_boss_mv_traidor') ? 'ep3_boss_mv_traidor' : 'hero_mv';
      const dzSil = addS(this.add.sprite(centerX() - 96, 114, 'marcelo_lima', 0).setScale(2.0).setTint(0x000000), 10904);
      const mvSil = addS(this.add.sprite(centerX() + 26, 112, mvKey11, 0).setScale(2.0).setTint(0x000000), 10904);
      const slash = addS(this.add.rectangle(0, 102, 16, 8, 0x000000, 1).setOrigin(0, 0.5), 10906);
      const slashEdge = addS(this.add.rectangle(0, 102, 16, 2, 0x38bdf8, 1).setOrigin(0, 0.5), 10907);
      this.tweens.add({ targets: dzSil, x: centerX() + 92, duration: 240, ease: 'Cubic.easeOut' });
      this.tweens.add({ targets: [slash, slashEdge], width: GAME_WIDTH, duration: 220, ease: 'Cubic.easeOut' });
      this.tweens.add({ targets: mvSil, alpha: 0.35, angle: 12, x: centerX() + 34, duration: 380, delay: 180 });
      // Estilhaços escuros e gotas sombrias do impacto
      for (let d = 0; d < 12; d += 1) {
        const drop = addS(this.add.rectangle(centerX() + 26, 102, 5, 3, d % 3 === 0 ? 0xdc2626 : 0x000000, 1), 10908);
        this.tweens.add({
          targets: drop,
          x: centerX() + 26 + (d - 6) * 22,
          y: 102 + ((d % 5) - 2) * 16,
          alpha: 0,
          duration: 540,
          delay: 140,
        });
      }
      this.cameras.main.shake(520, 0.028);
      await new Promise((r) => this.time.delayedCall(780, r));
      clearStage();

      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0b0a14, 1).setOrigin(0, 0), 10900);
      const c11Gfx = addS(this.add.graphics(), 10902);
      c11Gfx.fillStyle(0x161624, 1);
      c11Gfx.fillRect(0, 122, GAME_WIDTH, 118);
      // Cinzas caindo em silêncio no pátio escuro
      for (let a = 0; a < 14; a += 1) {
        const ash = addS(this.add.rectangle((a * 31) % GAME_WIDTH, 24 + (a * 17) % 110, 2, 2, 0x94a3b8, 0.45), 10909);
        this.tweens.add({ targets: ash, y: ash.y + 40, alpha: 0.05, duration: 1800 + (a % 3) * 350, repeat: -1 });
      }
      addS(this.add.sprite(centerX() - 28, 116, 'marcelo_lima', 0).setScale(1.85), 10908);
      // Grimório intacto no canto escuro puxando fios de fumaça roxa!
      addS(this.add.rectangle(centerX() + 94, 134, 15, 19, PALETTE.NEON_VIOLET, 0.95).setStrokeStyle(1, PALETTE.BRIGHT_GOLD, 1), 10908);
      for (let w = 0; w < 3; w += 1) {
        const wisp = addS(this.add.circle(centerX() + 90 + w * 4, 108 - w * 8, 5, PALETTE.NEON_VIOLET, 0.65), 10909);
        this.tweens.add({ targets: wisp, y: 132, x: centerX() + 94, scale: 0.15, duration: 920 + w * 180, repeat: -1 });
      }
      AudioSystem.playMusic(this, 'ep2_luto');
      await this.playScript(EP5_CENA11_DECAPITACAO_POS);
      clearStage();

      // CENA 12–21 — O VIGIA DESCE NOVAMENTE, REESCRITA DO LEGOVERSO, IPÊ AMARELO & 4 PORTAIS (SUÍTE DE 3 MOVIMENTOS!)
      AudioSystem.playMusic(this, 'ep5_grand_finale');
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x0b1328, 1).setOrigin(0, 0), 10900);
      const crownRing = addS(this.add.circle(centerX(), 98, 42, 0x38bdf8, 0.14).setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 0.9), 10905);
      this.tweens.add({ targets: crownRing, scale: 1.2, alpha: 0.3, yoyo: true, repeat: -1, duration: 760 });
      const vigiaKey12 = this.textures.exists('hero_vigia') ? 'hero_vigia' : 'portraits_ep1';
      addS(this.add.sprite(centerX() - 48, 108, vigiaKey12, vigiaKey12 === 'hero_vigia' ? 0 : 12).setScale(2.0).setTint(0xe8f4ff), 10908);
      addS(this.add.sprite(centerX() + 48, 110, 'marcelo_lima', 0).setScale(2.0), 10908);
      await this.playScript(EP5_CENA12_REESCRITA_LEGOVERSO);
      // Explosão luminosa de bloquinhos dourados/coloridos reconstruindo o LegoVerso!
      this.cameras.main.flash(520, 255, 245, 195);
      for (let b = 0; b < 18; b += 1) {
        const ang = (b / 18) * Math.PI * 2;
        const brick = addS(this.add.rectangle(centerX(), 98, 7, 5, [0xffd24d, 0x38bdf8, 0x22c55e, 0xf43f5e][b % 4], 1), 10912);
        this.tweens.add({ targets: brick, x: centerX() + Math.cos(ang) * 140, y: 98 + Math.sin(ang) * 84, alpha: 0, duration: 720 });
      }
      await new Promise((r) => this.time.delayedCall(540, r));
      this.ep5.mvAdminDefeated = true;
      this.ep5.legoversoCreated = true;
      clearStage();

      // CENAS 13 & 14 — A ÚLTIMA REUNIÃO SOB O IPÊ AMARELO + RÁDIOS DE LIPE (com arte ilustrada HD + pôr do sol + pétalas!)
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x24162e, 1).setOrigin(0, 0), 10900);
      if (this.textures.exists('bg_ep5_sesc_patio_central')) {
        const ipeBg = addS(
          this.add.image(centerX(), GAME_HEIGHT / 2 - 4, 'bg_ep5_sesc_patio_central')
            .setDisplaySize(GAME_WIDTH + 16, GAME_HEIGHT + 12)
            .setTint(0xffdca8),
          10901
        );
        this.tweens.add({ targets: ipeBg, scaleX: ipeBg.scaleX * 1.04, scaleY: ipeBg.scaleY * 1.04, duration: 10000, yoyo: true, repeat: -1 });
      }
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0xf59e0b, 0.14).setOrigin(0, 0), 10902);
      for (let p = 0; p < 16; p += 1) {
        const petal = addS(this.add.rectangle(centerX() - 80 + p * 11, 44 + (p % 4) * 14, 3, 2, PALETTE.BRIGHT_GOLD, 0.9), 10909);
        this.tweens.add({ targets: petal, y: 152, x: petal.x + 16, alpha: 0.2, duration: 1700 + (p % 4) * 260, repeat: -1 });
      }
      ['marcelo_lima', 'hero_acerola', 'hero_jason', 'hero_marya', 'hero_alves', 'hero_andrey', 'npc_lipe', 'npc_boleto'].forEach((k, i) => {
        const sx = 54 + i * 44;
        addS(this.add.ellipse(sx, 146, 26, 7, 0x000000, 0.42), 10907);
        addS(this.add.sprite(sx, 126, k, 0).setScale(1.5), 10908);
      });
      await this.playScript(EP5_CENA13_ULTIMA_REUNIAO);
      await this.playScript(EP5_CENA14_RADIOS_LIPE);
      clearStage();

      // CENAS 15 & 16 — PORTAL 1: ACEROLA NOS ANOS 50 (JORNAL + PRAÇA ARBORIZADA COM ASHE)
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x2b2118, 1).setOrigin(0, 0), 10900);
      addS(UIBuilder.createText(this, centerX(), 28, 'PORTAL 1 — ANOS 1950: O HERÓI DA MANOPLA', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 10912 }), 10912);
      addS(this.add.rectangle(centerX(), 100, 192, 92, 0xf3ead8, 1).setStrokeStyle(2, 0x2b2118, 1), 10906);
      const newsGfx = addS(this.add.graphics(), 10907);
      newsGfx.lineStyle(1, 0x78716c, 0.8);
      newsGfx.lineBetween(centerX() - 86, 78, centerX() + 86, 78);
      newsGfx.fillStyle(0xd6cfc0, 1);
      newsGfx.fillRect(centerX() - 82, 84, 54, 48);
      newsGfx.fillRect(centerX() + 28, 84, 54, 48);
      addS(UIBuilder.createText(this, centerX(), 64, 'GAZETA DOS ANOS 50', { color: 0x1e293b, originX: 0.5, depth: 10908 }), 10908);
      addS(this.add.sprite(centerX(), 110, 'ep5_acerola_50s', 0).setScale(1.7), 10908);
      await this.playScript(EP5_CENA15_ACEROLA_JORNAL);
      clearStage();

      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x173128, 1).setOrigin(0, 0), 10900);
      const parkGfx = addS(this.add.graphics(), 10902);
      parkGfx.fillStyle(0xf59e0b, 0.25);
      parkGfx.fillRect(0, 22, GAME_WIDTH, 76);
      parkGfx.fillStyle(0x1f4d3a, 1);
      parkGfx.fillRect(0, 98, GAME_WIDTH, 142);
      // Árvores e banco da praça anos 50
      parkGfx.fillStyle(0x14532d, 1);
      parkGfx.fillCircle(66, 78, 28);
      parkGfx.fillCircle(GAME_WIDTH - 66, 78, 28);
      parkGfx.fillStyle(0x78350f, 1);
      parkGfx.fillRect(centerX() - 38, 114, 76, 12);
      addS(UIBuilder.createText(this, centerX(), 28, 'ACEROLA & ASHE — PAZ NA PRAÇA', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 10912 }), 10912);
      addS(this.add.sprite(centerX() - 22, 114, 'ep5_acerola_50s', 0).setScale(1.8), 10908);
      addS(this.add.sprite(centerX() + 22, 114, 'ep5_ashe_50s', 0).setScale(1.8), 10908);
      await this.playScript(EP5_CENA16_ACEROLA_ASHE);
      clearStage();

      // CENA 17 — PORTAL 2: MARCELO ALVES (BARBUDO E CABELUDO NA CAPELA DE PEDRA)
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x101526, 1).setOrigin(0, 0), 10900);
      const chapGfx = addS(this.add.graphics(), 10902);
      for (let st = 0; st < 20; st += 1) {
        chapGfx.fillStyle(0xffffff, 0.65);
        chapGfx.fillRect(18 + (st * 41) % (GAME_WIDTH - 36), 28 + (st * 19) % 72, 2, 2);
      }
      // Arco do vitral e feixe de luz celestial sobre Alves
      chapGfx.fillStyle(0x1e2438, 1);
      chapGfx.fillRect(0, 118, GAME_WIDTH, 122);
      chapGfx.lineStyle(2, PALETTE.BRIGHT_GOLD, 0.75);
      chapGfx.strokeEllipse(centerX(), 88, 66, 84);
      const lightRay = addS(this.add.triangle(centerX(), 98, 0, 110, 42, 0, 84, 110, PALETTE.BRIGHT_GOLD, 0.16), 10905);
      this.tweens.add({ targets: lightRay, alpha: 0.08, yoyo: true, repeat: -1, duration: 1200 });
      addS(UIBuilder.createText(this, centerX(), 28, 'PORTAL 2 — CAPELA NAS ESTRELAS: MARCELO ALVES', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 10912 }), 10912);
      addS(this.add.sprite(centerX(), 114, 'ep5_alves_ermitao', 0).setScale(1.9), 10908);
      await this.playScript(EP5_CENA17_ALVES_CAPELA);
      clearStage();

      // CENAS 18, 19 & 20 — PORTAL 3: DR. ANDREY, DR. MARCO (4 ELEMENTOS) & MARYA (PORTO + ESQUADRÃO JURÍDICO)
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x1a2236, 1).setOrigin(0, 0), 10900);
      const offGfx = addS(this.add.graphics(), 10902);
      // Estantes de livros jurídicos ao fundo + mesa de madeira
      offGfx.fillStyle(0x3f2414, 1);
      offGfx.fillRect(34, 48, 62, 68);
      offGfx.fillRect(GAME_WIDTH - 96, 48, 62, 68);
      offGfx.fillStyle(0x78350f, 1);
      offGfx.fillRect(centerX() - 56, 122, 112, 14);
      addS(UIBuilder.createText(this, centerX(), 28, 'PORTAL 3 — DR. ANDREY & DR. MARCO (ADVOCACIA)', { color: PALETTE.CYAN, originX: 0.5, depth: 10912 }), 10912);
      addS(this.add.sprite(centerX() - 28, 112, 'ep5_andrey_adv', 0).setScale(1.8), 10908);
      addS(this.add.sprite(centerX() + 28, 112, 'ep5_marco_adv', 0).setScale(1.8), 10908);
      await this.playScript(EP5_CENA18_ANDREY_MARCO);
      clearStage();

      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x162d47, 1).setOrigin(0, 0), 10900);
      const portGfx = addS(this.add.graphics(), 10902);
      // Pôr do sol no porto + mar azul + contêineres coloridos + cais
      portGfx.fillStyle(0xd97706, 0.35);
      portGfx.fillRect(0, 22, GAME_WIDTH, 68);
      portGfx.fillStyle(0x0284c7, 0.65);
      portGfx.fillRect(0, 86, GAME_WIDTH, 34);
      portGfx.fillStyle(0xb91c1c, 1);
      portGfx.fillRect(28, 68, 42, 22);
      portGfx.fillStyle(0x1d4ed8, 1);
      portGfx.fillRect(GAME_WIDTH - 76, 68, 44, 22);
      portGfx.fillStyle(0x334155, 1);
      portGfx.fillRect(0, 114, GAME_WIDTH, 126);
      addS(UIBuilder.createText(this, centerX(), 28, 'MARYA & SUA MÃE — DE VOLTA AO PORTO', { color: 0x66f0ff, originX: 0.5, depth: 10912 }), 10912);
      addS(this.add.sprite(centerX() - 24, 112, 'ep5_marya_porto', 0).setScale(1.8), 10908);
      addS(this.add.sprite(centerX() + 24, 112, 'ep5_mae_marya', 0).setScale(1.8), 10908);
      await this.playScript(EP5_CENA19_MARYA_MAE);
      clearStage();

      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x140f26, 1).setOrigin(0, 0), 10900);
      addS(UIBuilder.createText(this, centerX(), 28, 'ESQUADRÃO DE COMBATE JURÍDICO EM AÇÃO!', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 10912 }), 10912);
      // 4 Elementos pulsando ao redor do Dr. Marco (Fogo, Água, Terra, Ar)
      [
        { r: 24, col: PALETTE.ORANGE },
        { r: 32, col: 0x38bdf8 },
        { r: 40, col: PALETTE.LIME },
        { r: 48, col: 0xf8fafc },
      ].forEach((el, idx) => {
        const ring = addS(this.add.circle(centerX(), 110, el.r, el.col, 0.06).setStrokeStyle(2, el.col, 0.9), 10906);
        this.tweens.add({ targets: ring, scale: 1.12, alpha: 0.35, yoyo: true, repeat: -1, duration: 520 + idx * 110 });
      });
      addS(this.add.sprite(centerX() - 62, 114, 'ep5_andrey_adv', 0).setScale(1.75), 10908);
      addS(this.add.sprite(centerX(), 114, 'ep5_marco_adv', 0).setScale(1.75), 10908);
      addS(this.add.sprite(centerX() + 62, 114, 'ep5_marya_tatico', 0).setScale(1.75), 10908);
      await this.playScript(EP5_CENA20_ESQUADRAO_JURIDICO);
      clearStage();

      // CENA 21 — PORTAL 4: DZ, BOLETO, JASON & O GATO SIAMÊS (OS SENADORES DO ESPAÇO — STAR WARS + GUARDIÕES!)
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x050818, 1).setOrigin(0, 0), 10900);
      const spGfx = addS(this.add.graphics(), 10902);
      for (let st = 0; st < 32; st += 1) {
        spGfx.fillStyle(st % 4 === 0 ? 0x38bdf8 : 0xffffff, 0.75);
        spGfx.fillRect(10 + (st * 43) % (GAME_WIDTH - 20), 24 + (st * 23) % 126, 2, 2);
      }
      // Planeta anelado + planeta de fogo + silhueta da nave espacial ao fundo
      addS(this.add.circle(centerX() - 96, 74, 18, 0x38bdf8, 0.8), 10904);
      spGfx.lineStyle(2, 0xe2e8f0, 0.7);
      spGfx.strokeEllipse(centerX() - 96, 74, 52, 12);
      addS(this.add.circle(centerX() + 96, 74, 18, PALETTE.ORANGE, 0.8), 10904);
      addS(UIBuilder.createText(this, centerX(), 28, 'PORTAL 4 — OS SENADORES DO ESPAÇO', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 10912 }), 10912);
      addS(this.add.sprite(centerX() - 44, 116, 'ep5_dz_senador', 0).setScale(1.8), 10908);
      addS(this.add.sprite(centerX(), 116, 'ep5_boleto_senador', 0).setScale(1.8), 10908);
      // Pequeno gato siamês vivo e salvo ao lado de Boleto!
      const catSp = addS(this.add.graphics(), 10909);
      catSp.fillStyle(0xe8dcc4, 1);
      catSp.fillRect(centerX() - 18, 125, 9, 6);
      catSp.fillCircle(centerX() - 17, 122, 3);
      catSp.fillStyle(0x3b2a1e, 1);
      catSp.fillRect(centerX() - 20, 121, 3, 2);
      addS(this.add.sprite(centerX() + 44, 116, 'ep5_jason_senador', 0).setScale(1.8), 10908);
      await this.playScript(EP5_CENA21_SENADORES_ESPACO);
      clearStage();

      // CENA 22 — PÓS-CRÉDITOS: A ALMA DE MV NO GRIMÓRIO!
      AudioSystem.playMusic(this, 'mystery');
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x030208, 1).setOrigin(0, 0), 10900);
      const bookGlow = addS(this.add.circle(centerX(), 126, 36, PALETTE.NEON_VIOLET, 0.25), 10904);
      this.tweens.add({ targets: bookGlow, scale: 1.35, alpha: 0.1, yoyo: true, repeat: -1, duration: 640 });
      addS(this.add.rectangle(centerX(), 126, 28, 34, PALETTE.NEON_VIOLET, 0.95).setStrokeStyle(2, PALETTE.BRIGHT_GOLD, 1), 10906);
      for (let f = 0; f < 10; f += 1) {
        const fume = addS(this.add.circle(centerX() - 18 + f * 4, 116, 4, PALETTE.NEON_VIOLET, 0.55), 10907);
        this.tweens.add({ targets: fume, y: 54 - (f % 3) * 10, alpha: 0, duration: 1100 + (f % 4) * 200, repeat: -1 });
      }
      const ghost = addS(this.add.sprite(centerX(), 86, 'hero_mv', 0).setScale(1.85).setTint(PALETTE.NEON_VIOLET).setAlpha(0.78), 10908);
      this.tweens.add({ targets: ghost, y: 78, alpha: 0.45, yoyo: true, repeat: -1, duration: 700 });
      await this.playScript(EP5_CENA22_POS_ALMA_GRIMORIO);
      clearStage();

      // Cartão Final Dourado 16-bit: "Mv voltará em Guerra Civil no multiverso, parte II"
      AudioSystem.playPact(this);
      addS(this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 1).setOrigin(0, 0), 10900);
      addS(UIBuilder.drawPanel(this, centerX() - 196, 86, 392, 52, { borderColor: PALETTE.BRIGHT_GOLD, depth: 10910 }), 10910);
      addS(UIBuilder.createText(this, centerX(), 108, 'Mv voltará em Guerra Civil no multiverso, parte II', {
        color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: 10912,
      }), 10912);
      await new Promise((r) => this.time.delayedCall(3400, r));
      clearStage();

      this.ep5.ep5FinalComplete = true;
      SaveSystem.markEpisodeComplete(5);
      this.persistGame();
      this.showSagaCompleteOverlay();
    } finally {
      clearStage();
      await lb.close();
      this.inCutscene = false;
    }
  }

  async handleInteract(item) {
    if (this.inBattle) {
      UIBuilder.showToast(this, 'Derrote os inimigos do setor primeiro!', PALETTE.BRIGHT_RED, 48);
      return;
    }

    if (item.type === 'catraca_cura') {
      this.party.fullHealSquad();
      AudioSystem.playPotion(this);
      UIBuilder.showToast(this, 'Esquadrão recuperou 100% HP na Catraca do Vazio!', PALETTE.LIME, 48);
      this.refreshHud();
    } else if (item.type === 'selo_memoria') {
      this.ep5[item.seloKey] = true;
      item.sprite?.destroy?.();
      AudioSystem.playMirrorBreak(this);
      this.cameras.main.flash(220, 92, 225, 230);
      const count = this.worldState.getSelosDone();
      UIBuilder.showToast(
        this,
        count >= 3 ? '3/3 SELOS QUEBRADOS! Volte à Catraca e suba ao Pátio Central!' : `Selo da Memória quebrado (${count}/3)!`,
        PALETTE.BRIGHT_GOLD, 54
      );
      this.persistGame();
      this.refreshHud();
    } else if (item.type === 'patio_climax_trigger') {
      if (!this.ep5.ep5FinalComplete) {
        await this.startGrandFinaleSequence();
      }
    }
  }

  showSagaCompleteOverlay() {
    const d = 11600;
    const bg = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.94).setOrigin(0, 0).setScrollFactor(0).setDepth(d);
    const panel = UIBuilder.drawPanel(this, centerX() - 166, 24, 332, 190, { borderColor: PALETTE.BRIGHT_GOLD, depth: d + 1 });
    const t1 = UIBuilder.createText(this, centerX(), 38, 'FIM DA SAGA — GUERRA CIVIL DO MULTIVERSO', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t2 = UIBuilder.createText(this, centerX(), 56, 'EPISÓDIO 5: O ÚLTIMO DIA DO MULTIVERSO', { color: PALETTE.CYAN, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t3 = UIBuilder.createText(this, centerX(), 78, 'O LegoVerso foi criado • Os Rádios de Lipe seguem acesos', { color: PALETTE.LIME, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t4 = UIBuilder.createText(this, centerX(), 98, 'Acerola & Ashe • Alves • Andrey, Marco & Marya • Senadores', { color: PALETTE.WHITE, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t5 = UIBuilder.createText(this, centerX(), 120, 'Mv voltará em Guerra Civil no multiverso, parte II', { color: PALETTE.NEON_VIOLET, originX: 0.5, depth: d + 2 }).setScrollFactor(0);
    const t6 = UIBuilder.createText(this, centerX(), 138, 'OBRIGADO POR JOGAR! © 2026 RESENHEX', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 2 }).setScrollFactor(0);

    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'replay', label: 'REJOGAR EPISÓDIO 5', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 84, startY: 162, spacingY: 18, hitWidth: 168, depth: d + 3,
        onSelect: (opt) => {
          if (opt.id === 'replay') {
            SaveSystem.startEpisode5FinalFromCurrent();
            this.scene.restart();
          } else {
            this.scene.start('TitleScene');
          }
        },
      }
    );
    this.endOverlayObjects = [bg, panel, t1, t2, t3, t4, t5, t6, menu];
  }

  togglePause() {
    if (this.inCutscene || this.watcher.isBusy() || this.endOverlayObjects.length > 0) return;
    if (this.isPaused) {
      this.pauseObjects.forEach((o) => o?.destroy?.());
      this.pauseObjects = [];
      this.isPaused = false;
      this.events.emit(AUDIO_EVENTS.GAME_RESUMED);
      return;
    }
    this.isPaused = true;
    this.events.emit(AUDIO_EVENTS.GAME_PAUSED);
    AudioSystem.playConfirm(this);
    const d = 11500;
    const backdrop = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, PALETTE.BLACK, 0.78).setOrigin(0, 0).setScrollFactor(0).setDepth(d).setInteractive();
    const panel = UIBuilder.drawPanel(this, centerX() - 166, 20, 332, 198, { borderColor: PALETTE.BRIGHT_GOLD, depth: d + 1 });
    const title = UIBuilder.createText(this, centerX(), 28, 'EPISÓDIO 5 — O ÚLTIMO DIA DO MULTIVERSO', { color: PALETTE.BRIGHT_GOLD, originX: 0.5, depth: d + 3 });
    const hero = this.player.getActiveHero();
    const hInfo = UIBuilder.createText(this, centerX(), 46, `[${hero.slot}] ${hero.name} • ${hero.weapon}`, { color: hero.color, originX: 0.5, depth: d + 3 });
    const status = UIBuilder.createText(this, centerX(), 62, `Selos da Memória: ${this.worldState.getSelosDone()}/3  •  Poções: ${this.party.potions}`, { color: PALETTE.CYAN, originX: 0.5, depth: d + 3 });
    const obj = UIBuilder.createText(this, centerX(), 78, this.worldState.getObjectiveSummary(), { color: PALETTE.WHITE, originX: 0.5, depth: d + 3 });
    const menu = UIBuilder.createMenu(
      this,
      [
        { id: 'resume', label: 'CONTINUAR [ESC/TAB]', enabled: true },
        { id: 'save', label: 'SALVAR PROGRESSO', enabled: true },
        { id: 'controls', label: 'CONTROLES', enabled: true },
        { id: 'title', label: 'VOLTAR AO TÍTULO', enabled: true },
      ],
      {
        startX: centerX() - 80, startY: 106, spacingY: 20, hitWidth: 160, depth: d + 5,
        onSelect: (opt) => {
          if (opt.id === 'save') {
            this.persistGame();
            AudioSystem.playSave(this);
            UIBuilder.showToast(this, 'Episódio 5 salvo!', PALETTE.LIME, 48);
            this.togglePause();
          } else if (opt.id === 'controls') {
            this.persistGame();
            this.togglePause();
            this.scene.start('ControlsScene', { returnTo: 'Ep5UltimoDiaScene' });
          } else if (opt.id === 'title') {
            this.scene.start('TitleScene');
          } else {
            this.togglePause();
          }
        },
      }
    );
    this.pauseObjects = [backdrop, panel, title, hInfo, status, obj, menu];
  }

  findNearestInteract() {
    let best = null;
    let bestDist = 36;
    this.interactables.forEach((it) => {
      if (!it.sprite?.active) return;
      const d = Phaser.Math.Distance.Between(this.player.sprite.x, this.player.sprite.y, it.x, it.y);
      if (d < bestDist) { bestDist = d; best = it; }
    });
    return best;
  }

  update(time, delta) {
    if (GamepadSystem.justPressed('start') || (this.isPaused && GamepadSystem.justPressed('cancel'))) {
      GamepadSystem.consumeAction('cancel');
      this.togglePause();
    }
    const dtSec = delta / 1000;
    this.multiverseCam?.update(time, delta);
    this.atmosphere?.update(time, delta);
    if (this.objectiveCompass && this.currentMapId) {
      const e5 = this.ep5 || {};
      let targetMapId = null;
      let targetLabel = '';
      let localTarget = null;
      if (!e5.selo1QuadraDone) { targetMapId = 'ep5_sesc_quadra'; targetLabel = 'SELO QUADRA'; localTarget = { x: 96, y: 112 }; }
      else if (!e5.selo2BibliotecaDone) { targetMapId = 'ep5_sesc_biblioteca'; targetLabel = 'SELO BIBLIO'; localTarget = { x: 288, y: 112 }; }
      else if (!e5.selo3FigueiraDone) { targetMapId = 'ep5_sesc_patio_norte'; targetLabel = 'SELO FIGUEIRA'; localTarget = { x: 192, y: 146 }; }
      else if (!e5.mvAdminDefeated) { targetMapId = 'ep5_sesc_patio_central'; targetLabel = 'IPE AMARELO'; localTarget = { x: 192, y: 74 }; }
      this.objectiveCompass.update(delta, {
        hidden: Boolean(this.inBattle || this.inCutscene || this.isPaused || this.watcher?.isBusy?.() || this.endOverlayObjects.length > 0),
        maps: EP5_SESC_MAPS,
        currentMapId: this.currentMapId,
        entrances: this.entrances || [],
        targetMapId,
        targetLabel,
        localTarget,
      });
    }

    this.petals.forEach((p) => {
      p.x += p._vx * dtSec;
      p.y += p._vy * dtSec;
      if (p.y < 24) { p.y = GAME_HEIGHT; p.x = Phaser.Math.Between(8, GAME_WIDTH - 8); }
    });

    if (this.isPaused || this.inCutscene || this.isTransitioning || this.watcher.isBusy() || this.endOverlayObjects.length > 0) {
      if (this.player?.sprite?.body) this.player.sprite.body.setVelocity(0, 0);
      return;
    }

    const allDown = this.party.members.filter((m) => m.unlocked).every((m) => m.hp <= 0);
    if (allDown) {
      this.party.members.forEach((m) => { if (m.unlocked) m.hp = Math.max(1, Math.round(m.maxHp * 0.7)); });
      AudioSystem.setMusicRate(this, 1.0);
      AudioSystem.playCancel(this);
      UIBuilder.showToast(this, 'O Vigia sustentou a equipe! Retomando setor com 70% HP!', 0xdbeeff, 50);
      this.transitionToMap(this.currentMapId, 192, 178, 'up');
      return;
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
        const hit = activeEnemies.find((e) => Phaser.Math.Distance.Between(p.sprite.x, p.sprite.y, e.sprite.x, e.sprite.y - 6) <= 24);
        if (hit) {
          hit.takeDamage(p.damage, 0, 0, 45, p.reflected);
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
        if (hitDoor.targetMap === 'ep5_sesc_patio_central' && this.worldState.getSelosDone() < 3) {
          UIBuilder.showToast(this, `Pátio Central selado! Quebre os 3 Selos da Memória (${this.worldState.getSelosDone()}/3)!`, PALETTE.ORANGE, 52);
          this.player.sprite.y = Math.max(this.player.sprite.y, hitDoor.y + hitDoor.h + 4);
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
}
